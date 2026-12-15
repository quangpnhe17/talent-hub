using System.Data;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class CycleService
{
    public const int MinEmployedDays = 30;

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IAuditService _audit;

    public CycleService(IUnitOfWork uow, IClock clock, ICurrentUser currentUser, IAuditService audit)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _audit = audit;
    }

    public async Task<PagedResult<CycleDto>> ListCyclesAsync(CycleStatus? status, int? page, int? pageSize,
        CancellationToken ct, bool includeProgress = false, string? sort = null)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var query = _uow.AssessmentCycles.AsNoTracking().Include(c => c.Participants).AsQueryable();
        if (status.HasValue) query = query.Where(c => c.Status == status.Value);

        var total = await query.CountAsync(ct);
        var ordered = (sort ?? "").Trim().ToLowerInvariant() switch
        {
            "name" => query.OrderBy(c => c.Name).ThenBy(c => c.Id),
            "name_desc" => query.OrderByDescending(c => c.Name).ThenBy(c => c.Id),
            "observationstart" => query.OrderBy(c => c.ObservationStart).ThenBy(c => c.Id),
            "submissionstart" => query.OrderBy(c => c.SubmissionStart).ThenBy(c => c.Id),
            "submissionstart_desc" => query.OrderByDescending(c => c.SubmissionStart).ThenBy(c => c.Id),
            _ => query.OrderByDescending(c => c.ObservationStart).ThenBy(c => c.Id)
        };
        var items = await ordered.Skip((p - 1) * ps).Take(ps).ToListAsync(ct);
        var cycles = items.Select(MapCycle).ToList();
        if (!includeProgress || cycles.Count == 0)
            return new(cycles, p, ps, total);

        var cycleIds = cycles.Select(c => c.Id).ToArray();
        var progress = await _uow.AssessmentTasks.AsNoTracking()
            .Where(t => cycleIds.Contains(t.Participant.CycleId) &&
                t.Source != AssessmentSource.Self && t.Status != AssessmentTaskStatus.Superseded)
            .GroupBy(t => t.Participant.CycleId)
            .Select(g => new { CycleId = g.Key, Total = g.Count(), Submitted = g.Count(t => t.Status == AssessmentTaskStatus.Submitted) })
            .ToDictionaryAsync(g => g.CycleId, ct);
        return new(cycles.Select(c =>
        {
            var counts = progress.GetValueOrDefault(c.Id);
            return c with { RequiredTasks = counts?.Total ?? 0, SubmittedRequiredTasks = counts?.Submitted ?? 0 };
        }).ToList(), p, ps, total);
    }

    public async Task<CycleDetailDto> GetCycleByIdAsync(Guid id, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var cycle = await _uow.AssessmentCycles.AsNoTracking()
            .Include(c => c.Participants).ThenInclude(p => p.Employee)
            .Include(c => c.Templates).ThenInclude(t => t.Criteria)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        var previousId = await _uow.AssessmentCycles.AsNoTracking()
            .Where(c => c.ObservationStart < cycle.ObservationStart &&
                (c.Status == CycleStatus.Published || c.Status == CycleStatus.Closed))
            .OrderByDescending(c => c.ObservationStart)
            .Select(c => (Guid?)c.Id)
            .FirstOrDefaultAsync(ct);

        return new CycleDetailDto(
            MapCycle(cycle),
            cycle.Participants.OrderBy(p => p.Employee.Code).Select(MapParticipant).ToList(),
            cycle.Templates.OrderBy(t => t.TargetRole).ThenBy(t => t.Source).Select(MapTemplate).ToList(),
            previousId);
    }

    public async Task<CycleDto> CreateCycleAsync(CreateCycleRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép tạo kỳ đánh giá.");

        var name = (req.Name ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(name) || name.Length > 150)
            throw AppException.Validation("name", "Tên kỳ đánh giá bắt buộc và tối đa 150 ký tự.");

        var obsEndExcl = req.ObservationEnd.AddDays(1);
        var subEndExcl = req.SubmissionEnd.AddDays(1);
        ValidateCycleDates(req.ObservationStart, obsEndExcl, req.SubmissionStart, subEndExcl);
        await EnsureNoOverlappingObservationCycleAsync(req.ObservationStart, obsEndExcl, null, ct);

        var cycle = new AssessmentCycle
        {
            Name = name,
            ObservationStart = req.ObservationStart,
            ObservationEndExclusive = obsEndExcl,
            SubmissionStart = req.SubmissionStart,
            SubmissionEndExclusive = subEndExcl,
            Status = CycleStatus.Draft,
            ScoringVersion = 2
        };

        _uow.AssessmentCycles.Add(cycle);

        // Seed all 6 V2 templates (Source × TargetRole) + criteria with rubrics 1–5
        foreach (var (source, targetRole) in DefaultTemplates.V2TemplateKeys)
        {
            var tpl = new AssessmentTemplate
            {
                Cycle = cycle,
                Source = source,
                TargetRole = targetRole,
                Version = 1
            };
            _uow.AssessmentTemplates.Add(tpl);

            foreach (var def in DefaultTemplates.GetFor(source, targetRole))
            {
                _uow.AssessmentCriteria.Add(new AssessmentCriterion
                {
                    Template = tpl,
                    Code = def.Code,
                    Label = def.Label,
                    Weight = def.Weight,
                    DisplayOrder = def.DisplayOrder,
                    RubricJson = DefaultTemplates.SerializeRubric(def.Anchors)
                });
            }
        }

        _audit.Add(_currentUser.EmployeeId, "CYCLE_CREATE", "AssessmentCycle", cycle.Id.ToString(),
            after: new { cycle.Name, cycle.ObservationStart, cycle.ObservationEndExclusive, cycle.SubmissionStart, cycle.SubmissionEndExclusive, cycle.ScoringVersion });
        await _uow.SaveChangesAsync(ct);

        return MapCycle(cycle);
    }

    public async Task<TemplateDto> UpdateTemplateAsync(Guid cycleId, Guid templateId, UpdateTemplateRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép chỉnh sửa biểu mẫu đánh giá.");

        var cycle = await _uow.AssessmentCycles.Query()
            .Include(c => c.Templates).ThenInclude(t => t.Criteria)
            .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        if (cycle.Status != CycleStatus.Draft)
            throw AppException.Conflict("CYCLE_NOT_DRAFT", "Chỉ có thể chỉnh sửa biểu mẫu khi kỳ đánh giá ở trạng thái Nháp (Draft).");

        var tpl = cycle.Templates.FirstOrDefault(t => t.Id == templateId)
            ?? throw AppException.NotFound("TEMPLATE_NOT_FOUND", "Không tìm thấy biểu mẫu đánh giá.");

        if (tpl.Source == AssessmentSource.Self)
            throw AppException.Validation("templateId", "Biểu mẫu Tự đánh giá không sử dụng tiêu chí chấm điểm.");

        if (req.Criteria is null || req.Criteria.Count == 0)
            throw AppException.Validation("criteria", "Biểu mẫu phải có ít nhất một tiêu chí.");

        var seenCodes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        decimal weightSum = 0m;
        foreach (var c in req.Criteria)
        {
            var code = (c.Code ?? string.Empty).Trim();
            var label = (c.Label ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(code) || code.Length > 50)
                throw AppException.Validation("criteria", "Mã tiêu chí bắt buộc và tối đa 50 ký tự.");
            if (!seenCodes.Add(code))
                throw AppException.Validation("criteria", $"Mã tiêu chí '{code}' bị trùng lặp trong biểu mẫu.");
            if (string.IsNullOrWhiteSpace(label) || label.Length > 150)
                throw AppException.Validation("criteria", "Tên tiêu chí bắt buộc và tối đa 150 ký tự.");
            if (c.Weight <= 0m || c.Weight > 1m)
                throw AppException.Validation("criteria", $"Trọng số tiêu chí '{label}' phải lớn hơn 0 và không quá 1.");
            if (c.Rubric is null || Enumerable.Range(1, 5).Any(lvl => !c.Rubric.TryGetValue(lvl, out var txt) || string.IsNullOrWhiteSpace(txt)))
                throw AppException.Validation("criteria", $"Tiêu chí '{label}' phải có đầy đủ mô tả rubric cho 5 mức điểm (1–5).");

            weightSum += c.Weight;
        }

        if (Math.Abs(weightSum - 1.0000m) > 0.0001m)
            throw AppException.Validation("criteria", $"Tổng trọng số các tiêu chí phải bằng 100% (hiện tại: {weightSum * 100:0.##}%).");

        // Replace criteria
        foreach (var old in tpl.Criteria.ToList())
            _uow.AssessmentCriteria.Remove(old);

        foreach (var c in req.Criteria.OrderBy(x => x.DisplayOrder))
        {
            var normalizedRubric = Enumerable.Range(1, 5).ToDictionary(k => k, k => c.Rubric[k].Trim());
            _uow.AssessmentCriteria.Add(new AssessmentCriterion
            {
                TemplateId = tpl.Id,
                Code = c.Code.Trim(),
                Label = c.Label.Trim(),
                Weight = ScoringCalculator.RoundHalfUp(c.Weight, 4),
                DisplayOrder = c.DisplayOrder,
                RubricJson = DefaultTemplates.SerializeRubric(normalizedRubric)
            });
        }

        tpl.Version += 1;
        _audit.Add(_currentUser.EmployeeId, "TEMPLATE_UPDATE", "AssessmentTemplate", tpl.Id.ToString(),
            after: new { tpl.Source, tpl.TargetRole, tpl.Version, CriteriaCount = req.Criteria.Count });
        await _uow.SaveChangesAsync(ct);

        var reloaded = await _uow.AssessmentTemplates.AsNoTracking()
            .Include(t => t.Criteria)
            .FirstAsync(t => t.Id == tpl.Id, ct);
        return MapTemplate(reloaded);
    }

    public async Task<CycleDto> UpdateCycleAsync(Guid id, UpdateCycleRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép chỉnh sửa kỳ đánh giá.");

        var cycle = await _uow.AssessmentCycles.Query().Include(c => c.Participants).FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        RowVersionHelper.VerifyIfMatch(cycle.RowVersion, ifMatch);

        if (cycle.Status != CycleStatus.Draft)
            throw AppException.Conflict("CYCLE_NOT_DRAFT", "Chỉ có thể chỉnh sửa kỳ đánh giá ở trạng thái Nháp (Draft).");

        var name = req.Name is not null ? req.Name.Trim() : cycle.Name;
        if (string.IsNullOrWhiteSpace(name) || name.Length > 150)
            throw AppException.Validation("name", "Tên kỳ đánh giá không hợp lệ.");

        var obsStart = req.ObservationStart ?? cycle.ObservationStart;
        var obsEndExcl = req.ObservationEnd.HasValue ? req.ObservationEnd.Value.AddDays(1) : cycle.ObservationEndExclusive;
        var subStart = req.SubmissionStart ?? cycle.SubmissionStart;
        var subEndExcl = req.SubmissionEnd.HasValue ? req.SubmissionEnd.Value.AddDays(1) : cycle.SubmissionEndExclusive;

        ValidateCycleDates(obsStart, obsEndExcl, subStart, subEndExcl);
        await EnsureNoOverlappingObservationCycleAsync(obsStart, obsEndExcl, cycle.Id, ct);

        cycle.Name = name;
        cycle.ObservationStart = obsStart;
        cycle.ObservationEndExclusive = obsEndExcl;
        cycle.SubmissionStart = subStart;
        cycle.SubmissionEndExclusive = subEndExcl;

        _audit.Add(_currentUser.EmployeeId, "CYCLE_UPDATE", "AssessmentCycle", cycle.Id.ToString(),
            after: new { cycle.Name, cycle.ObservationStart, cycle.ObservationEndExclusive, cycle.SubmissionStart, cycle.SubmissionEndExclusive });
        await _uow.SaveChangesAsync(ct);

        return MapCycle(cycle);
    }

    public async Task<IReadOnlyList<ParticipantDto>> AddParticipantsAsync(Guid cycleId, AddParticipantsRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép thêm nhân sự vào kỳ đánh giá.");

        var cycle = await _uow.AssessmentCycles.Query()
            .Include(c => c.Participants).ThenInclude(p => p.Employee)
            .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        if (cycle.Status != CycleStatus.Draft)
            throw AppException.Conflict("CYCLE_NOT_DRAFT", "Chỉ có thể thêm nhân sự khi kỳ đánh giá ở trạng thái Nháp (Draft).");

        var empIds = req.EmployeeIds.Distinct().ToList();
        var employees = await _uow.Employees.Query()
            .Include(e => e.User)
            .Where(e => empIds.Contains(e.Id))
            .ToListAsync(ct);

        var existingEmpIds = cycle.Participants.Select(p => p.EmployeeId).ToHashSet();
        var obsWindow = new DateInterval(cycle.ObservationStart, cycle.ObservationEndExclusive);

        foreach (var emp in employees)
        {
            if (existingEmpIds.Contains(emp.Id)) continue;

            var employedInterval = obsWindow.Intersect(new DateInterval(emp.JoinedOn, DateOnly.MaxValue));
            var employedDays = employedInterval?.Days ?? 0;

            var status = employedDays >= MinEmployedDays && emp.Status == EmployeeStatus.Active
                ? EligibilityStatus.Eligible
                : EligibilityStatus.Excluded;

            string? reason = null;
            if (emp.Status != EmployeeStatus.Active)
                reason = "Nhân sự đã ngừng hoạt động";
            else if (employedDays < MinEmployedDays)
                reason = $"Thời gian làm việc trong kỳ quan sát ({employedDays} ngày) dưới ngưỡng tối thiểu 30 ngày";

            var participant = new CycleParticipant
            {
                CycleId = cycleId,
                EmployeeId = emp.Id,
                EligibilityStatus = status,
                Reason = reason,
                Employee = emp
            };
            _uow.CycleParticipants.Add(participant);
            cycle.Participants.Add(participant);
        }

        _audit.Add(_currentUser.EmployeeId, "CYCLE_ADD_PARTICIPANTS", "AssessmentCycle", cycleId.ToString(),
            after: new { AddedCount = empIds.Count });
        await _uow.SaveChangesAsync(ct);

        return cycle.Participants.OrderBy(p => p.Employee.Code).Select(MapParticipant).ToList();
    }

    public async Task RemoveParticipantAsync(Guid cycleId, Guid participantId, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép xóa nhân sự khỏi kỳ đánh giá.");

        var cycle = await _uow.AssessmentCycles.Query().FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        if (cycle.Status != CycleStatus.Draft)
            throw AppException.Conflict("CYCLE_NOT_DRAFT", "Chỉ có thể xóa nhân sự khi kỳ ở trạng thái Nháp.");

        var participant = await _uow.CycleParticipants.Query().FirstOrDefaultAsync(p => p.Id == participantId && p.CycleId == cycleId, ct)
            ?? throw AppException.NotFound("PARTICIPANT_NOT_FOUND", "Không tìm thấy nhân sự trong kỳ.");

        _uow.CycleParticipants.Remove(participant);
        await _uow.SaveChangesAsync(ct);
    }

    public async Task<ParticipantDto> ExcludeParticipantAsync(Guid cycleId, Guid participantId, ExcludeParticipantRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép loại trừ nhân sự khỏi kỳ.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do loại trừ.");

        var cycle = await _uow.AssessmentCycles.Query().FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        if (cycle.Status != CycleStatus.Draft)
            throw AppException.Conflict("CYCLE_NOT_DRAFT", "Chỉ có thể loại trừ nhân sự khi kỳ ở trạng thái Nháp.");

        var participant = await _uow.CycleParticipants.Query().Include(p => p.Employee)
            .FirstOrDefaultAsync(p => p.Id == participantId && p.CycleId == cycleId, ct)
            ?? throw AppException.NotFound("PARTICIPANT_NOT_FOUND", "Không tìm thấy nhân sự trong kỳ.");

        // Tự tham chiếu: HRBP không được tự loại trừ chính mình khỏi kỳ đánh giá (tránh tự quyết việc mình có được đánh giá hay không).
        if (participant.EmployeeId == _currentUser.EmployeeId)
            throw AppException.Forbidden("CANNOT_MODIFY_OWN_PARTICIPATION", "HRBP không được tự loại trừ chính mình khỏi kỳ đánh giá. Vui lòng nhờ HRBP khác thực hiện.");

        participant.EligibilityStatus = EligibilityStatus.Excluded;
        participant.Reason = req.Reason.Trim();

        _audit.Add(_currentUser.EmployeeId, "CYCLE_EXCLUDE_PARTICIPANT", "CycleParticipant", participant.Id.ToString(),
            reason: participant.Reason);
        await _uow.SaveChangesAsync(ct);

        return MapParticipant(participant);
    }

    public async Task<CyclePreviewDto> PreviewCycleAsync(Guid cycleId, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var cycle = await _uow.AssessmentCycles.AsNoTracking()
            .Include(c => c.Participants).ThenInclude(p => p.Employee)
            .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        var allProjAssignments = await _uow.ProjectAssignments.AsNoTracking()
            .Include(a => a.Project)
            .Include(a => a.Employee)
            .ToListAsync(ct);

        var allHeadAssignments = await _uow.ProjectHeadAssignments.AsNoTracking()
            .Include(h => h.HeadEmployee)
            .ToListAsync(ct);

        var allMentorAssignments = await _uow.MentorAssignments.AsNoTracking()
            .Include(m => m.Mentor)
            .ToListAsync(ct);

        var previewParticipants = new List<ParticipantPreviewDto>();
        var previewTasks = new List<TaskPreviewItemDto>();
        int insufficientWarnings = 0;

        foreach (var p in cycle.Participants.OrderBy(x => x.Employee.Code))
        {
            if (p.EligibilityStatus == EligibilityStatus.Excluded)
            {
                previewParticipants.Add(new ParticipantPreviewDto(
                    p.Id, p.EmployeeId, p.Employee.Code, p.Employee.FullName,
                    EligibilityStatus.Excluded, p.Reason, 0, 0, 0, 0, false, null));
                continue;
            }

            var plan = cycle.ScoringVersion >= 2
                ? ComputeParticipantPlanV2(cycle, p.Employee, allProjAssignments, allHeadAssignments, allMentorAssignments)
                : ComputeParticipantPlanV1(cycle, p.Employee, allProjAssignments, allMentorAssignments);

            var warnings = new List<string>();
            decimal participationRatio = plan.EligibleDays > 0
                ? ScoringCalculator.RoundHalfUp(plan.ExpectedPerfEffortDays / plan.EligibleDays, 4)
                : 0m;

            if (cycle.ScoringVersion >= 2)
            {
                if (plan.HasAllocationConflict)
                    warnings.Add("Có phân công dự án chưa xác nhận Allocation (%)");

                // Simulate full submission of all generated tasks through V2 engine to detect structural gaps!
                var simulatedSubmitted = plan.Tasks
                    .Where(t => t.Source != AssessmentSource.Self)
                    .Select(t => new SubmittedTaskV2Input(
                        Guid.Empty, t.SegmentKey, t.Source, t.EvaluateeRole,
                        t.EvaluatorId, t.EvaluatorName, t.StartOn, t.EndExclusive,
                        t.ObservedDays, t.AllocationPercent, t.EffectiveEffortDays, 3.0m))
                    .ToList();

                var sim = ScoringCalculator.ComputeParticipantV2(plan.EligibleDays, plan.Segments, simulatedSubmitted);
                foreach (var r in sim.InsufficientReasons)
                    warnings.Add(r.Message);
            }
            else
            {
                var pmPossibleDays = plan.Tasks.Where(t => t.Source == AssessmentSource.PM).Sum(t => t.ObservedDays);
                var tlPossibleDays = plan.Tasks.Where(t => t.Source == AssessmentSource.TL).Sum(t => t.ObservedDays);
                var mentorPossibleDays = plan.Tasks.Where(t => t.Source == AssessmentSource.Mentor).Sum(t => t.ObservedDays);
                if (plan.ExpectedPmDays == 0 || (decimal)pmPossibleDays / plan.ExpectedPmDays < 0.70m) warnings.Add("Thiếu nguồn PM (<70%)");
                if (plan.ExpectedTlDays == 0 || (decimal)tlPossibleDays / plan.ExpectedTlDays < 0.70m) warnings.Add("Thiếu nguồn TL (<70%)");
                if (plan.ExpectedMentorDays == 0 || (decimal)mentorPossibleDays / plan.ExpectedMentorDays < 0.70m) warnings.Add("Thiếu nguồn Mentor (<70%)");
            }

            bool hasWarning = warnings.Count > 0;
            if (hasWarning) insufficientWarnings++;

            previewParticipants.Add(new ParticipantPreviewDto(
                p.Id, p.EmployeeId, p.Employee.Code, p.Employee.FullName,
                EligibilityStatus.Eligible, p.Reason,
                plan.ExpectedPmDays, plan.ExpectedTlDays, plan.ExpectedMentorDays,
                plan.Tasks.Count, hasWarning, hasWarning ? string.Join("; ", warnings) : null,
                plan.EligibleDays, plan.ExpectedPerfEffortDays, participationRatio,
                plan.ExpectedHeadEffortDays, plan.HasAllocationConflict, warnings));

            foreach (var t in plan.Tasks)
            {
                previewTasks.Add(new TaskPreviewItemDto(
                    p.EmployeeId, p.Employee.FullName, t.Source,
                    t.EvaluatorId, t.EvaluatorName, t.ProjectName,
                    t.StartOn, t.EndExclusive.AddDays(-1), t.ObservedDays,
                    t.EvaluateeRole, t.AllocationPercent, t.EffectiveEffortDays, t.SegmentKey));
            }
        }

        return new CyclePreviewDto(
            previewParticipants.Count(x => x.EligibilityStatus == EligibilityStatus.Eligible),
            insufficientWarnings,
            previewParticipants.Count(x => x.EligibilityStatus == EligibilityStatus.Excluded),
            previewParticipants,
            previewTasks);
    }

    public async Task<CycleDto> OpenCycleAsync(Guid cycleId, string? idempotencyKey, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép mở kỳ đánh giá.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var cycle = await _uow.AssessmentCycles.Query()
                .Include(c => c.Participants).ThenInclude(p => p.Employee).ThenInclude(e => e.User)
                .Include(c => c.Templates).ThenInclude(t => t.Criteria)
                .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
                ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

            if (cycle.Status == CycleStatus.Open && !string.IsNullOrWhiteSpace(idempotencyKey) && cycle.OpenIdempotencyKey == idempotencyKey)
                return MapCycle(cycle);

            RowVersionHelper.VerifyIfMatch(cycle.RowVersion, ifMatch);

            if (cycle.Status != CycleStatus.Draft)
                throw AppException.Conflict("CYCLE_ALREADY_OPEN", "Kỳ đánh giá không ở trạng thái Nháp (Draft).");

            var eligibleParticipants = cycle.Participants.Where(p => p.EligibilityStatus == EligibilityStatus.Eligible).ToList();
            if (eligibleParticipants.Count == 0)
                throw AppException.Unprocessable("NO_ELIGIBLE_PARTICIPANTS", "Cần tối thiểu một nhân sự đủ điều kiện trước khi mở kỳ.");

            var activeHeadEmployeeIds = await _uow.Users.AsNoTracking()
                .Where(u => u.Active && u.Employee.Status == EmployeeStatus.Active && (u.RolesMask & (int)RolesMask.BUHead) == (int)RolesMask.BUHead)
                .Select(u => u.EmployeeId)
                .ToListAsync(ct);

            if (activeHeadEmployeeIds.Count == 1 && eligibleParticipants.Any(p => p.EmployeeId == activeHeadEmployeeIds[0]))
            {
                throw AppException.Unprocessable(
                    "SOLE_HEAD_INCLUDED",
                    "Hệ thống chỉ có 1 BU Head duy nhất nên không thể tự hiệu chỉnh/phê duyệt kết quả bản thân. Vui lòng loại trừ BU Head khỏi kỳ (kèm lý do) trước khi mở.");
            }

            var allProjAssignments = await _uow.ProjectAssignments.AsNoTracking()
                .Include(a => a.Project)
                .Include(a => a.Employee)
                .ToListAsync(ct);

            var allHeadAssignments = await _uow.ProjectHeadAssignments.AsNoTracking()
                .Include(h => h.HeadEmployee)
                .ToListAsync(ct);

            var allMentorAssignments = await _uow.MentorAssignments.AsNoTracking()
                .Include(m => m.Mentor)
                .ToListAsync(ct);

            // Snapshot templates (locked upon Open)
            foreach (var tpl in cycle.Templates)
            {
                tpl.SnapshotJson = JsonSerializer.Serialize(new
                {
                    tpl.Source,
                    tpl.TargetRole,
                    tpl.Version,
                    Criteria = tpl.Criteria.OrderBy(c => c.DisplayOrder).Select(c => new { c.Code, c.Label, c.Weight })
                }, JsonOpts);
            }

            AssessmentTemplate ResolveTemplate(AssessmentSource source, ProjectRole? evaluateeRole)
            {
                if (cycle.ScoringVersion >= 2)
                {
                    var exact = cycle.Templates.FirstOrDefault(t => t.Source == source && t.TargetRole == evaluateeRole);
                    if (exact is not null) return exact;
                }
                return cycle.Templates.First(t => t.Source == source && t.TargetRole == null);
            }

            foreach (var p in cycle.Participants)
            {
                p.SnapshotJson = JsonSerializer.Serialize(new
                {
                    p.Employee.Code,
                    p.Employee.FullName,
                    p.Employee.Title,
                    p.Employee.Grade,
                    p.Employee.JoinedOn
                }, JsonOpts);

                if (p.EligibilityStatus != EligibilityStatus.Eligible) continue;

                var plan = cycle.ScoringVersion >= 2
                    ? ComputeParticipantPlanV2(cycle, p.Employee, allProjAssignments, allHeadAssignments, allMentorAssignments)
                    : ComputeParticipantPlanV1(cycle, p.Employee, allProjAssignments, allMentorAssignments);

                if (cycle.ScoringVersion >= 2 && plan.HasAllocationConflict)
                {
                    throw AppException.Unprocessable(
                        "UNRESOLVED_ALLOCATION_CONFLICTS",
                        $"Nhân sự {p.Employee.Code} ({p.Employee.FullName}) còn phân công dự án chưa xác nhận Allocation (%). Vui lòng xác nhận trước khi mở kỳ.");
                }

                p.ExpectedPmDays = plan.ExpectedPmDays;
                p.ExpectedTlDays = plan.ExpectedTlDays;
                p.ExpectedMentorDays = plan.ExpectedMentorDays;
                p.UncoveredPmDays = plan.UncoveredPmDays;
                p.UncoveredTlDays = plan.UncoveredTlDays;
                p.UncoveredMentorDays = plan.UncoveredMentorDays;
                p.EligibleDays = plan.EligibleDays;
                p.ExpectedPerfEffortDays = plan.ExpectedPerfEffortDays;
                p.ExpectedPmEffortDays = plan.ExpectedPmEffortDays;
                p.ExpectedTlEffortDays = plan.ExpectedTlEffortDays;
                p.ExpectedHeadEffortDays = plan.ExpectedHeadEffortDays;
                p.UncoveredPmEffortDays = plan.UncoveredPmEffortDays;
                p.UncoveredTlEffortDays = plan.UncoveredTlEffortDays;
                p.UncoveredHeadEffortDays = plan.UncoveredHeadEffortDays;
                p.SegmentsSnapshotJson = cycle.ScoringVersion >= 2
                    ? JsonSerializer.Serialize(plan.Segments, JsonOpts)
                    : null;

                foreach (var spec in plan.Tasks)
                {
                    var tpl = ResolveTemplate(spec.Source, spec.EvaluateeRole);
                    var task = new AssessmentTask
                    {
                        ParticipantId = p.Id,
                        EvaluatorId = spec.EvaluatorId,
                        TemplateId = tpl.Id,
                        Source = spec.Source,
                        EvaluateeRole = spec.EvaluateeRole,
                        ProjectId = spec.ProjectId,
                        AssignmentKey = spec.AssignmentKey,
                        SegmentKey = spec.SegmentKey,
                        ObservedDays = spec.ObservedDays,
                        AllocationPercent = spec.AllocationPercent,
                        EffectiveEffortDays = spec.EffectiveEffortDays,
                        EffectiveStartOn = spec.StartOn,
                        EffectiveEndExclusive = spec.EndExclusive,
                        Status = AssessmentTaskStatus.Pending,
                        SnapshotJson = JsonSerializer.Serialize(new
                        {
                            spec.EvaluatorName,
                            spec.ProjectName,
                            spec.EvaluateeRole,
                            spec.AllocationPercent,
                            spec.EffectiveEffortDays,
                            StartOn = spec.StartOn,
                            EndOn = spec.EndExclusive.AddDays(-1),
                            spec.ObservedDays
                        }, JsonOpts)
                    };
                    _uow.AssessmentTasks.Add(task);
                }
            }

            cycle.Status = CycleStatus.Open;
            cycle.OpenIdempotencyKey = string.IsNullOrWhiteSpace(idempotencyKey) ? null : idempotencyKey.Trim();

            _audit.Add(_currentUser.EmployeeId, "CYCLE_OPEN", "AssessmentCycle", cycle.Id.ToString(),
                before: new { Status = "Draft" }, after: new { Status = "Open", EligibleCount = eligibleParticipants.Count, cycle.ScoringVersion });
            await _uow.SaveChangesAsync(ct);

            return MapCycle(cycle);
        }, ct);
    }

    public async Task<CycleDto> CancelCycleAsync(Guid cycleId, CancelCycleRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép hủy kỳ đánh giá.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do hủy kỳ đánh giá.");

        var cycle = await _uow.AssessmentCycles.Query().Include(c => c.Participants).FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        RowVersionHelper.VerifyIfMatch(cycle.RowVersion, ifMatch);

        if (cycle.Status != CycleStatus.Draft && cycle.Status != CycleStatus.Open)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể hủy kỳ đánh giá ở trạng thái Nháp hoặc Đang mở.");

        var oldStatus = cycle.Status;
        cycle.Status = CycleStatus.Cancelled;
        cycle.CancellationReason = req.Reason.Trim();

        _audit.Add(_currentUser.EmployeeId, "CYCLE_CANCEL", "AssessmentCycle", cycle.Id.ToString(),
            before: new { Status = oldStatus.ToString() }, after: new { Status = "Cancelled" }, reason: cycle.CancellationReason);
        await _uow.SaveChangesAsync(ct);

        return MapCycle(cycle);
    }

    public async Task<CycleProgressDto> GetProgressAsync(Guid cycleId, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var cycle = await _uow.AssessmentCycles.AsNoTracking()
            .Include(c => c.Participants).ThenInclude(p => p.Employee)
            .Include(c => c.Participants).ThenInclude(p => p.Tasks).ThenInclude(t => t.Evaluator)
            .Include(c => c.Participants).ThenInclude(p => p.Tasks).ThenInclude(t => t.Project)
            .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        var allTasks = cycle.Participants.SelectMany(p => p.Tasks).ToList();
        var requiredActiveTasks = allTasks.Where(t => t.Source != AssessmentSource.Self && t.Status != AssessmentTaskStatus.Superseded).ToList();
        var submittedRequired = requiredActiveTasks.Count(t => t.Status == AssessmentTaskStatus.Submitted);
        var pendingOrDraftRequired = requiredActiveTasks.Count(t => t.Status == AssessmentTaskStatus.Pending || t.Status == AssessmentTaskStatus.Draft);
        var waived = requiredActiveTasks.Count(t => t.Status == AssessmentTaskStatus.Waived);
        var superseded = allTasks.Count(t => t.Status == AssessmentTaskStatus.Superseded);
        var selfSubmitted = allTasks.Count(t => t.Source == AssessmentSource.Self && t.Status == AssessmentTaskStatus.Submitted);

        var today = _clock.TodayVn;
        bool canStartReview = cycle.Status == CycleStatus.Open && (today >= cycle.SubmissionEndExclusive || pendingOrDraftRequired == 0);

        var participantProgress = cycle.Participants
            .Where(p => p.EligibilityStatus == EligibilityStatus.Eligible)
            .OrderBy(p => p.Employee.Code)
            .Select(p =>
            {
                if (cycle.ScoringVersion >= 2)
                {
                    var segments = DeserializeSegments(p.SegmentsSnapshotJson);
                    var subInputs = p.Tasks
                        .Where(t => t.Source != AssessmentSource.Self && t.Status == AssessmentTaskStatus.Submitted)
                        .Select(t => new SubmittedTaskV2Input(
                            t.Id, t.SegmentKey, t.Source, t.EvaluateeRole,
                            t.EvaluatorId, t.Evaluator.FullName,
                            t.EffectiveStartOn, t.EffectiveEndExclusive,
                            t.ObservedDays, t.AllocationPercent, t.EffectiveEffortDays, 3.0m))
                        .ToList();
                    var calc = ScoringCalculator.ComputeParticipantV2(p.EligibleDays, segments, subInputs);

                    int pmSubDays = p.Tasks.Where(t => t.Source == AssessmentSource.PM && t.Status == AssessmentTaskStatus.Submitted).Sum(t => t.ObservedDays);
                    int tlSubDays = p.Tasks.Where(t => t.Source == AssessmentSource.TL && t.Status == AssessmentTaskStatus.Submitted).Sum(t => t.ObservedDays);
                    int menSubDays = p.Tasks.Where(t => t.Source == AssessmentSource.Mentor && t.Status == AssessmentTaskStatus.Submitted).Sum(t => t.ObservedDays);
                    decimal headSubEffort = p.Tasks.Where(t => t.Source == AssessmentSource.Head && t.Status == AssessmentTaskStatus.Submitted).Sum(t => t.EffectiveEffortDays);

                    return new ParticipantProgressDto(
                        p.Id, p.EmployeeId, p.Employee.Code, p.Employee.FullName,
                        p.ExpectedPmDays, pmSubDays, calc.PmCoverage,
                        p.ExpectedTlDays, tlSubDays, calc.TlCoverage,
                        p.ExpectedMentorDays, menSubDays, calc.MentorCoverage,
                        calc.IsSufficient,
                        p.ExpectedHeadEffortDays, headSubEffort, calc.HeadCoverage,
                        calc.PerformanceCoverage, calc.ProjectParticipationRatio);
                }

                int pmSub = p.Tasks.Where(t => t.Source == AssessmentSource.PM && t.Status == AssessmentTaskStatus.Submitted).Sum(t => t.ObservedDays);
                int tlSub = p.Tasks.Where(t => t.Source == AssessmentSource.TL && t.Status == AssessmentTaskStatus.Submitted).Sum(t => t.ObservedDays);
                int menSub = p.Tasks.Where(t => t.Source == AssessmentSource.Mentor && t.Status == AssessmentTaskStatus.Submitted).Sum(t => t.ObservedDays);

                decimal pmCov = p.ExpectedPmDays > 0 ? ScoringCalculator.RoundHalfUp((decimal)pmSub / p.ExpectedPmDays, 4) : 0m;
                decimal tlCov = p.ExpectedTlDays > 0 ? ScoringCalculator.RoundHalfUp((decimal)tlSub / p.ExpectedTlDays, 4) : 0m;
                decimal menCov = p.ExpectedMentorDays > 0 ? ScoringCalculator.RoundHalfUp((decimal)menSub / p.ExpectedMentorDays, 4) : 0m;

                bool suff = (p.ExpectedPmDays > 0 && (decimal)pmSub / p.ExpectedPmDays >= 0.70m)
                            && (p.ExpectedTlDays > 0 && (decimal)tlSub / p.ExpectedTlDays >= 0.70m)
                            && (p.ExpectedMentorDays > 0 && (decimal)menSub / p.ExpectedMentorDays >= 0.70m);

                return new ParticipantProgressDto(
                    p.Id, p.EmployeeId, p.Employee.Code, p.Employee.FullName,
                    p.ExpectedPmDays, pmSub, pmCov,
                    p.ExpectedTlDays, tlSub, tlCov,
                    p.ExpectedMentorDays, menSub, menCov, suff);
            })
            .ToList();

        var submittedAt = await _uow.AssessmentTasks.Query()
            .Where(t => t.Participant.CycleId == cycleId && t.Response != null && t.Response.SubmittedAt != null)
            .Select(t => new { t.Id, t.Response!.SubmittedAt })
            .ToDictionaryAsync(t => t.Id, t => t.SubmittedAt, ct);

        var taskDtos = allTasks
            .OrderBy(t => t.Participant.Employee.Code)
            .ThenBy(t => t.Source)
            .Select(t => MapTask(t, cycle) with { SubmittedAt = submittedAt.GetValueOrDefault(t.Id) })
            .ToList();

        return new CycleProgressDto(
            MapCycle(cycle),
            requiredActiveTasks.Count,
            submittedRequired,
            pendingOrDraftRequired,
            waived,
            superseded,
            selfSubmitted,
            canStartReview,
            participantProgress,
            taskDtos);
    }

    public async Task<PagedResult<AssessmentTaskDto>> ListTasksAsync(
        bool? mine,
        Guid? cycleId,
        AssessmentSource? source,
        AssessmentTaskStatus? status,
        int? page,
        int? pageSize,
        CancellationToken ct)
    {
        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var query = _uow.AssessmentTasks.AsNoTracking()
            .Include(t => t.Participant).ThenInclude(pt => pt.Employee)
            .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
            .Include(t => t.Evaluator)
            .Include(t => t.Project)
            .AsQueryable();

        if (mine == true || (!_currentUser.IsHrbp && !_currentUser.IsHead))
        {
            var me = _currentUser.EmployeeId;
            query = query.Where(t => t.EvaluatorId == me && t.Status != AssessmentTaskStatus.Superseded);
        }

        if (cycleId.HasValue) query = query.Where(t => t.Participant.CycleId == cycleId.Value);
        if (source.HasValue) query = query.Where(t => t.Source == source.Value);
        if (status.HasValue) query = query.Where(t => t.Status == status.Value);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(t => t.Participant.Cycle.SubmissionStart)
            .ThenBy(t => t.Status)
            .Skip((p - 1) * ps)
            .Take(ps)
            .ToListAsync(ct);

        return new PagedResult<AssessmentTaskDto>(
            items.Select(t => MapTask(t, t.Participant.Cycle)).ToList(), p, ps, total);
    }

    // Mốc thời gian kỳ (không chứa dữ liệu đánh giá) cho thanh chọn Q1–Q4 của mọi nhân viên.
    public async Task<IReadOnlyList<CycleDto>> ListCyclePeriodsAsync(CancellationToken ct)
    {
        var cycles = await _uow.AssessmentCycles.AsNoTracking()
            .Where(c => c.Status != CycleStatus.Cancelled)
            .OrderByDescending(c => c.ObservationStart)
            .ToListAsync(ct);
        return cycles.Select(MapCycle).ToList();
    }

    public async Task<IReadOnlyList<GroupedMyTaskParticipantDto>> ListMyGroupedTasksAsync(
        Guid? cycleId,
        AssessmentSource? source,
        AssessmentTaskStatus? status,
        CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var query = _uow.AssessmentTasks.AsNoTracking()
            .Include(t => t.Participant).ThenInclude(pt => pt.Employee)
            .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
            .Include(t => t.Evaluator)
            .Include(t => t.Project)
            .Where(t => t.EvaluatorId == me && t.Status != AssessmentTaskStatus.Superseded);

        if (cycleId.HasValue) query = query.Where(t => t.Participant.CycleId == cycleId.Value);
        if (source.HasValue) query = query.Where(t => t.Source == source.Value);
        if (status.HasValue) query = query.Where(t => t.Status == status.Value);

        var tasks = await query
            .OrderByDescending(t => t.Participant.Cycle.SubmissionStart)
            .ThenBy(t => t.Participant.Employee.Code)
            .ThenBy(t => t.Source)
            .ThenBy(t => t.EffectiveStartOn)
            .ToListAsync(ct);

        return tasks
            .GroupBy(t => t.ParticipantId)
            .Select(g =>
            {
                var first = g.First();
                var cycle = first.Participant.Cycle;
                var emp = first.Participant.Employee;
                var dtos = g.Select(t => MapTask(t, cycle)).ToList();
                var pending = g.Count(t => t.Status == AssessmentTaskStatus.Pending || t.Status == AssessmentTaskStatus.Draft);
                var submitted = g.Count(t => t.Status == AssessmentTaskStatus.Submitted);

                return new GroupedMyTaskParticipantDto(
                    first.ParticipantId,
                    cycle.Id,
                    cycle.Name,
                    cycle.Status,
                    emp.Id,
                    emp.Code,
                    emp.FullName,
                    emp.Grade,
                    dtos.Count,
                    submitted,
                    pending,
                    cycle.SubmissionEndExclusive.AddDays(-1),
                    g.Select(t => t.Source).Distinct().OrderBy(s => s).ToList(),
                    g.Where(t => t.EvaluateeRole.HasValue).Select(t => t.EvaluateeRole!.Value).Distinct().OrderBy(r => r).ToList(),
                    dtos);
            })
            .ToList();
    }

    public async Task<ParticipantTasksBundleDto> GetMyTasksByParticipantAsync(Guid participantId, CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var participant = await _uow.CycleParticipants.AsNoTracking()
            .Include(p => p.Employee)
            .Include(p => p.Cycle)
            .FirstOrDefaultAsync(p => p.Id == participantId, ct)
            ?? throw AppException.NotFound("PARTICIPANT_NOT_FOUND", "Không tìm thấy nhân sự trong kỳ.");

        var tasks = await _uow.AssessmentTasks.AsNoTracking()
            .Include(t => t.Participant).ThenInclude(pt => pt.Employee)
            .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
            .Include(t => t.Evaluator)
            .Include(t => t.Project)
            .Include(t => t.Template).ThenInclude(tp => tp.Criteria)
            .Include(t => t.Response).ThenInclude(r => r!.Scores)
            .Where(t => t.ParticipantId == participantId && t.EvaluatorId == me && t.Status != AssessmentTaskStatus.Superseded)
            .OrderBy(t => t.Source == AssessmentSource.Self ? 3 : t.Source == AssessmentSource.Mentor ? 2 : 1)
            .ThenBy(t => t.Project != null ? t.Project.Code : "")
            .ThenBy(t => t.EffectiveStartOn)
            .ToListAsync(ct);

        if (tasks.Count == 0)
            throw AppException.Forbidden("TASK_ACCESS_FORBIDDEN", "Bạn không có phiếu đánh giá nào được giao cho nhân sự này.");

        var cycle = participant.Cycle;
        var today = _clock.TodayVn;
        var inWindow = today >= cycle.SubmissionStart && today < cycle.SubmissionEndExclusive;

        var details = tasks.Select(t => BuildTaskDetailDto(t, cycle, isAssignedEvaluator: true, inWindow)).ToList();

        return new ParticipantTasksBundleDto(
            participant.Id,
            cycle.Id,
            cycle.Name,
            cycle.Status,
            participant.EmployeeId,
            participant.Employee.Code,
            participant.Employee.FullName,
            participant.Employee.Grade,
            cycle.SubmissionStart,
            cycle.SubmissionEndExclusive.AddDays(-1),
            details);
    }

    public async Task<AssessmentTaskDetailDto> GetTaskByIdAsync(Guid taskId, CancellationToken ct)
    {
        var task = await _uow.AssessmentTasks.AsNoTracking()
            .Include(t => t.Participant).ThenInclude(pt => pt.Employee)
            .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
            .Include(t => t.Evaluator)
            .Include(t => t.Project)
            .Include(t => t.Template).ThenInclude(tp => tp.Criteria)
            .Include(t => t.Response).ThenInclude(r => r!.Scores)
            .FirstOrDefaultAsync(t => t.Id == taskId, ct)
            ?? throw AppException.NotFound("TASK_NOT_FOUND", "Không tìm thấy phiếu đánh giá.");

        var isAssignedEvaluator = task.EvaluatorId == _currentUser.EmployeeId;
        if (!isAssignedEvaluator && !_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden("TASK_ACCESS_FORBIDDEN", "Bạn không có quyền truy cập phiếu đánh giá này.");

        var cycle = task.Participant.Cycle;
        var today = _clock.TodayVn;
        var inWindow = today >= cycle.SubmissionStart && today < cycle.SubmissionEndExclusive;

        return BuildTaskDetailDto(task, cycle, isAssignedEvaluator, inWindow);
    }

    private AssessmentTaskDetailDto BuildTaskDetailDto(AssessmentTask task, AssessmentCycle cycle, bool isAssignedEvaluator, bool inWindow)
    {
        var canEdit = isAssignedEvaluator
                      && cycle.Status == CycleStatus.Open
                      && inWindow
                      && (task.Status == AssessmentTaskStatus.Pending || task.Status == AssessmentTaskStatus.Draft);

        var isOwnBeingEvaluated = task.Participant.EmployeeId == _currentUser.EmployeeId;
        // HRBP xem đầy đủ phiếu (theo yêu cầu nghiệp vụ), trừ phiếu đánh giá chính mình.
        var canViewPrivate = isAssignedEvaluator || ((_currentUser.IsHead || _currentUser.IsHrbp) && !isOwnBeingEvaluated);

        TaskResponseDto? responseDto = null;
        if (canViewPrivate && task.Response is not null)
        {
            var links = string.IsNullOrWhiteSpace(task.Response.EvidenceLinksJson)
                ? []
                : JsonSerializer.Deserialize<List<string>>(task.Response.EvidenceLinksJson, JsonOpts) ?? [];
            responseDto = new TaskResponseDto(
                task.Response.Comment,
                links,
                task.Response.SubmittedAt,
                task.Response.Scores.Select(s => new ScoreItemDto(s.CriterionId, s.Score, s.Comment)).ToList());
        }

        return new AssessmentTaskDetailDto(
            MapTask(task, cycle),
            MapTemplate(task.Template),
            responseDto,
            canEdit,
            canViewPrivate);
    }

    public async Task<AssessmentTaskDetailDto> SaveTaskDraftAsync(Guid taskId, SaveTaskResponseRequest req, CancellationToken ct)
    {
        var task = await _uow.AssessmentTasks.Query()
            .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
            .Include(t => t.Template).ThenInclude(tp => tp.Criteria)
            .Include(t => t.Response).ThenInclude(r => r!.Scores)
            .FirstOrDefaultAsync(t => t.Id == taskId, ct)
            ?? throw AppException.NotFound("TASK_NOT_FOUND", "Không tìm thấy phiếu đánh giá.");

        EnsureEvaluatorCanWriteTask(task);

        var validCriteriaIds = task.Template.Criteria.Select(c => c.Id).ToHashSet();
        if (req.Scores is not null)
        {
            foreach (var s in req.Scores)
            {
                if (!validCriteriaIds.Contains(s.CriterionId))
                    throw AppException.Validation("scores", "Tiêu chí đánh giá không thuộc biểu mẫu của phiếu này.");
                if (s.Score < 1 || s.Score > 5)
                    throw AppException.Validation("scores", "Điểm tiêu chí phải là số nguyên từ 1 đến 5.");
            }
        }

        var links = ValidateEvidenceLinks(req.EvidenceLinks);

        if (task.Response is null)
        {
            task.Response = new AssessmentResponse { TaskId = task.Id };
            _uow.AssessmentResponses.Add(task.Response);
        }

        task.Response.Comment = req.Comment?.Trim();
        task.Response.EvidenceLinksJson = links.Count > 0 ? JsonSerializer.Serialize(links, JsonOpts) : null;

        if (task.Source != AssessmentSource.Self && req.Scores is not null)
        {
            var existingByCrit = task.Response.Scores.ToDictionary(x => x.CriterionId);
            foreach (var item in req.Scores)
            {
                if (existingByCrit.TryGetValue(item.CriterionId, out var existing))
                {
                    existing.Score = item.Score;
                    existing.Comment = item.Comment?.Trim();
                }
                else
                {
                    _uow.AssessmentScores.Add(new AssessmentScore
                    {
                        Response = task.Response,
                        CriterionId = item.CriterionId,
                        Score = item.Score,
                        Comment = item.Comment?.Trim()
                    });
                }
            }
        }

        task.Status = AssessmentTaskStatus.Draft;
        await _uow.SaveChangesAsync(ct);

        return await GetTaskByIdAsync(taskId, ct);
    }

    public async Task<AssessmentTaskDto> SubmitTaskAsync(Guid taskId, string? ifMatch, CancellationToken ct)
    {
        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var task = await _uow.AssessmentTasks.Query()
                .Include(t => t.Participant).ThenInclude(pt => pt.Employee)
                .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
                .Include(t => t.Evaluator)
                .Include(t => t.Project)
                .Include(t => t.Template).ThenInclude(tp => tp.Criteria)
                .Include(t => t.Response).ThenInclude(r => r!.Scores)
                .FirstOrDefaultAsync(t => t.Id == taskId, ct)
                ?? throw AppException.NotFound("TASK_NOT_FOUND", "Không tìm thấy phiếu đánh giá.");

            RowVersionHelper.VerifyIfMatch(task.RowVersion, ifMatch);
            EnsureEvaluatorCanWriteTask(task);

            if (task.Response is null)
                throw AppException.Validation("response", "Vui lòng lưu nội dung phiếu đánh giá trước khi nộp.");

            if (string.IsNullOrWhiteSpace(task.Response.Comment))
                throw AppException.Validation("comment", "Nhận xét tổng quát là bắt buộc khi nộp phiếu đánh giá.");

            if (task.Source != AssessmentSource.Self)
            {
                var scoresByCrit = task.Response.Scores.ToDictionary(s => s.CriterionId);
                var errors = new Dictionary<string, string[]>();

                foreach (var crit in task.Template.Criteria)
                {
                    if (!scoresByCrit.TryGetValue(crit.Id, out var sc))
                    {
                        errors[$"criterion.{crit.Code}"] = [$"Thiếu điểm cho tiêu chí '{crit.Label}'."];
                        continue;
                    }
                    if (sc.Score < 1 || sc.Score > 5)
                    {
                        errors[$"criterion.{crit.Code}"] = ["Điểm phải từ 1 đến 5."];
                    }
                    if ((sc.Score == 1 || sc.Score == 5) && string.IsNullOrWhiteSpace(sc.Comment))
                    {
                        errors[$"criterion.{crit.Code}"] = [$"Bắt buộc nhập giải trình khi chấm điểm {sc.Score} cho '{crit.Label}'."];
                    }
                }

                if (errors.Count > 0)
                    throw AppException.BadRequest("VALIDATION_ERROR", "Phiếu đánh giá chưa đáp ứng đủ điều kiện nộp.", errors);
            }

            task.Status = AssessmentTaskStatus.Submitted;
            task.Response.SubmittedAt = _clock.UtcNow;

            _audit.Add(_currentUser.EmployeeId, "TASK_SUBMIT", "AssessmentTask", task.Id.ToString(),
                after: new { task.Status, task.Source, task.EvaluateeRole, task.ObservedDays, task.EffectiveEffortDays });
            await _uow.SaveChangesAsync(ct);

            return MapTask(task, task.Participant.Cycle);
        }, ct);
    }

    public async Task<AssessmentTaskDto> ReplaceTaskEvaluatorAsync(Guid taskId, ReplaceTaskEvaluatorRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép thay thế người đánh giá.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do thay thế người đánh giá.");

        var oldTask = await _uow.AssessmentTasks.Query()
            .Include(t => t.Participant).ThenInclude(pt => pt.Employee)
            .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == taskId, ct)
            ?? throw AppException.NotFound("TASK_NOT_FOUND", "Không tìm thấy phiếu đánh giá.");

        RowVersionHelper.VerifyIfMatch(oldTask.RowVersion, ifMatch);

        if (oldTask.Participant.Cycle.Status != CycleStatus.Open)
            throw AppException.Conflict("CYCLE_NOT_OPEN", "Chỉ có thể thay thế người đánh giá khi kỳ đang mở (Open).");

        if (oldTask.Status != AssessmentTaskStatus.Pending && oldTask.Status != AssessmentTaskStatus.Draft)
            throw AppException.Conflict("TASK_RESOLVED", "Chỉ có thể thay thế phiếu đánh giá chưa hoàn thành.");

        if (oldTask.Source == AssessmentSource.Self)
            throw AppException.Conflict("CANNOT_REPLACE_SELF_TASK", "Không thể thay thế người đánh giá của phiếu tự đánh giá.");

        // Tự tham chiếu: HRBP không được chọn người đánh giá cho chính phiếu đánh giá của mình.
        if (oldTask.Participant.EmployeeId == _currentUser.EmployeeId)
            throw AppException.Forbidden("CANNOT_MODIFY_OWN_ASSESSMENT", "HRBP không được thay người đánh giá cho phiếu đánh giá của chính mình. Vui lòng nhờ HRBP khác thực hiện.");

        if (req.EvaluatorId == oldTask.Participant.EmployeeId)
            throw AppException.Validation("evaluatorId", "Nhân sự không thể tự đánh giá chính mình.");

        if (req.EvaluatorId == oldTask.EvaluatorId)
            throw AppException.Conflict("SAME_EVALUATOR", "Người đánh giá mới trùng với người hiện tại.");

        var newEval = await _uow.Employees.Query().Include(e => e.User).FirstOrDefaultAsync(e => e.Id == req.EvaluatorId, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy người đánh giá mới.");

        if (newEval.Status != EmployeeStatus.Active)
            throw AppException.Conflict("EVALUATOR_INACTIVE", "Người đánh giá mới phải đang hoạt động.");

        if (oldTask.Source == AssessmentSource.Head && (newEval.User is null || !newEval.User.Active || !newEval.User.HasRole(RolesMask.BUHead)))
            throw AppException.Validation("evaluatorId", "Người đánh giá thay thế cho nguồn BU Head phải có quyền BU Head đang hoạt động.");

        oldTask.Status = AssessmentTaskStatus.Superseded;

        var replacement = new AssessmentTask
        {
            ParticipantId = oldTask.ParticipantId,
            EvaluatorId = newEval.Id,
            TemplateId = oldTask.TemplateId,
            Source = oldTask.Source,
            EvaluateeRole = oldTask.EvaluateeRole,
            ProjectId = oldTask.ProjectId,
            SegmentKey = oldTask.SegmentKey,
            AssignmentKey = $"{oldTask.AssignmentKey}:R:{Guid.NewGuid():N}"[..Math.Min(260, oldTask.AssignmentKey.Length + 35)],
            ObservedDays = oldTask.ObservedDays, // TASK-09: preserve original observed days, allocation & effective effort!
            AllocationPercent = oldTask.AllocationPercent,
            EffectiveEffortDays = oldTask.EffectiveEffortDays,
            EffectiveStartOn = oldTask.EffectiveStartOn,
            EffectiveEndExclusive = oldTask.EffectiveEndExclusive,
            Status = AssessmentTaskStatus.Pending,
            ReplacementOfId = oldTask.Id,
            ReplacementReason = req.Reason.Trim(),
            SnapshotJson = JsonSerializer.Serialize(new
            {
                EvaluatorName = newEval.FullName,
                ProjectName = oldTask.Project?.Name,
                oldTask.EvaluateeRole,
                oldTask.AllocationPercent,
                oldTask.EffectiveEffortDays,
                StartOn = oldTask.EffectiveStartOn,
                EndOn = oldTask.EffectiveEndExclusive.AddDays(-1),
                oldTask.ObservedDays,
                ReplacedFromTaskId = oldTask.Id
            }, JsonOpts)
        };

        _uow.AssessmentTasks.Add(replacement);
        _audit.Add(_currentUser.EmployeeId, "TASK_REPLACE_EVALUATOR", "AssessmentTask", replacement.Id.ToString(),
            before: new { OldTaskId = oldTask.Id, OldEvaluatorId = oldTask.EvaluatorId },
            after: new { NewEvaluatorId = newEval.Id, replacement.ObservedDays, replacement.AllocationPercent, replacement.EffectiveEffortDays },
            reason: replacement.ReplacementReason);
        await _uow.SaveChangesAsync(ct);

        replacement.Participant = oldTask.Participant;
        replacement.Evaluator = newEval;
        replacement.Project = oldTask.Project;
        return MapTask(replacement, oldTask.Participant.Cycle);
    }

    public async Task<AssessmentTaskDto> WaiveTaskAsync(Guid taskId, WaiveTaskRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép miễn trừ phiếu đánh giá.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do miễn trừ.");

        var task = await _uow.AssessmentTasks.Query()
            .Include(t => t.Participant).ThenInclude(pt => pt.Employee)
            .Include(t => t.Participant).ThenInclude(pt => pt.Cycle)
            .Include(t => t.Evaluator)
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == taskId, ct)
            ?? throw AppException.NotFound("TASK_NOT_FOUND", "Không tìm thấy phiếu đánh giá.");

        RowVersionHelper.VerifyIfMatch(task.RowVersion, ifMatch);

        if (task.Participant.Cycle.Status != CycleStatus.Open)
            throw AppException.Conflict("CYCLE_NOT_OPEN", "Chỉ có thể miễn trừ khi kỳ đang mở (Open).");

        if (task.Status != AssessmentTaskStatus.Pending && task.Status != AssessmentTaskStatus.Draft)
            throw AppException.Conflict("TASK_RESOLVED", "Chỉ có thể miễn trừ phiếu chưa hoàn thành.");

        // Đồng nhất với Replace: không miễn trừ phiếu tự đánh giá.
        if (task.Source == AssessmentSource.Self)
            throw AppException.Conflict("CANNOT_WAIVE_SELF_TASK", "Không thể miễn trừ phiếu tự đánh giá.");

        // Tự tham chiếu: HRBP không được miễn trừ phiếu đánh giá của chính mình.
        if (task.Participant.EmployeeId == _currentUser.EmployeeId)
            throw AppException.Forbidden("CANNOT_MODIFY_OWN_ASSESSMENT", "HRBP không được miễn trừ phiếu đánh giá của chính mình. Vui lòng nhờ HRBP khác thực hiện.");

        // TASK-10: Waived does NOT reduce expected denominator!
        task.Status = AssessmentTaskStatus.Waived;
        task.WaiverReason = req.Reason.Trim();

        _audit.Add(_currentUser.EmployeeId, "TASK_WAIVE", "AssessmentTask", task.Id.ToString(),
            after: new { task.Status }, reason: task.WaiverReason);
        await _uow.SaveChangesAsync(ct);

        return MapTask(task, task.Participant.Cycle);
    }

    public async Task<CycleDto> StartReviewAsync(Guid cycleId, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép chuyển kỳ sang giai đoạn Rà soát (Reviewing).");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var cycle = await _uow.AssessmentCycles.Query()
                .Include(c => c.Participants).ThenInclude(p => p.Tasks).ThenInclude(t => t.Evaluator)
                .Include(c => c.Participants).ThenInclude(p => p.Tasks).ThenInclude(t => t.Response).ThenInclude(r => r!.Scores).ThenInclude(s => s.Criterion)
                .Include(c => c.Participants).ThenInclude(p => p.Result)
                .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
                ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

            RowVersionHelper.VerifyIfMatch(cycle.RowVersion, ifMatch);

            if (cycle.Status != CycleStatus.Open)
                throw AppException.Conflict("CYCLE_NOT_OPEN", "Chỉ có thể bắt đầu rà soát khi kỳ đang mở (Open).");

            var today = _clock.TodayVn;
            var allTasks = cycle.Participants.SelectMany(p => p.Tasks).ToList();
            var unresolvedRequired = allTasks.Any(t =>
                t.Source != AssessmentSource.Self &&
                (t.Status == AssessmentTaskStatus.Pending || t.Status == AssessmentTaskStatus.Draft));

            if (today < cycle.SubmissionEndExclusive && unresolvedRequired)
            {
                throw AppException.Conflict(
                    "SUBMISSION_INCOMPLETE",
                    "Chưa hết hạn nộp phiếu và vẫn còn phiếu đánh giá bắt buộc chưa hoàn thành (hoặc chưa miễn trừ).");
            }

            // REVIEW-01: Expire remaining pending/draft tasks
            foreach (var t in allTasks.Where(t => t.Status == AssessmentTaskStatus.Pending || t.Status == AssessmentTaskStatus.Draft))
            {
                t.Status = AssessmentTaskStatus.Expired;
            }

            // Atomically calculate AssessmentResults for every Eligible participant
            foreach (var p in cycle.Participants.Where(x => x.EligibilityStatus == EligibilityStatus.Eligible))
            {
                if (cycle.ScoringVersion >= 2)
                {
                    var segments = DeserializeSegments(p.SegmentsSnapshotJson);
                    var submittedV2 = BuildSubmittedMetricsV2(p.Tasks);
                    var calc = ScoringCalculator.ComputeParticipantV2(p.EligibleDays, segments, submittedV2);

                    var breakdownPayload = new
                    {
                        calc.EligibleDays,
                        calc.TotalExpectedPerfEffortDays,
                        calc.TotalScorablePerfEffortDays,
                        calc.ProjectParticipationRatio,
                        calc.PerformanceCoverage,
                        calc.Segments,
                        calc.RoleSummaries,
                        calc.MultiSourceEvaluators
                    };

                    var result = new AssessmentResult
                    {
                        ParticipantId = p.Id,
                        ScoringVersion = 2,
                        PmScore = calc.PmScore,
                        TlScore = calc.TlScore,
                        HeadScore = calc.HeadScore,
                        MentorScore = calc.MentorScore,
                        PmCoverage = calc.PmCoverage,
                        TlCoverage = calc.TlCoverage,
                        HeadCoverage = calc.HeadCoverage,
                        MentorCoverage = calc.MentorCoverage,
                        PerformanceCoverage = calc.PerformanceCoverage,
                        ProjectParticipationRatio = calc.ProjectParticipationRatio,
                        RawPerformance = calc.RawPerformance,
                        RawPotential = calc.RawPotential,
                        FinalPerformance = calc.RawPerformance,
                        FinalPotential = calc.RawPotential,
                        RawBox = calc.RawBox,
                        FinalBox = calc.RawBox,
                        Status = calc.IsSufficient ? AssessmentResultStatus.Calculated : AssessmentResultStatus.InsufficientData,
                        BreakdownJson = JsonSerializer.Serialize(breakdownPayload, JsonOpts),
                        InsufficientReasonsJson = calc.InsufficientReasons.Count > 0
                            ? JsonSerializer.Serialize(calc.InsufficientReasons, JsonOpts)
                            : null
                    };
                    _uow.AssessmentResults.Add(result);
                }
                else
                {
                    var pmMetrics = BuildSubmittedMetrics(p.Tasks, AssessmentSource.PM);
                    var tlMetrics = BuildSubmittedMetrics(p.Tasks, AssessmentSource.TL);
                    var mentorMetrics = BuildSubmittedMetrics(p.Tasks, AssessmentSource.Mentor);

                    var calc = ScoringCalculator.ComputeParticipant(
                        pmMetrics, p.ExpectedPmDays,
                        tlMetrics, p.ExpectedTlDays,
                        mentorMetrics, p.ExpectedMentorDays);

                    var result = new AssessmentResult
                    {
                        ParticipantId = p.Id,
                        ScoringVersion = 1,
                        PmScore = calc.Pm.Score,
                        TlScore = calc.Tl.Score,
                        MentorScore = calc.Mentor.Score,
                        PmCoverage = calc.Pm.Coverage,
                        TlCoverage = calc.Tl.Coverage,
                        MentorCoverage = calc.Mentor.Coverage,
                        RawPerformance = calc.RawPerformance,
                        RawPotential = calc.RawPotential,
                        FinalPerformance = calc.RawPerformance,
                        FinalPotential = calc.RawPotential,
                        RawBox = calc.RawBox,
                        FinalBox = calc.RawBox,
                        Status = calc.IsSufficient ? AssessmentResultStatus.Calculated : AssessmentResultStatus.InsufficientData
                    };
                    _uow.AssessmentResults.Add(result);
                }
            }

            cycle.Status = CycleStatus.Reviewing;
            _audit.Add(_currentUser.EmployeeId, "CYCLE_START_REVIEW", "AssessmentCycle", cycle.Id.ToString(),
                before: new { Status = "Open" }, after: new { Status = "Reviewing", cycle.ScoringVersion });
            await _uow.SaveChangesAsync(ct);

            return MapCycle(cycle);
        }, ct);
    }

    private static List<AssessmentSegmentInput> DeserializeSegments(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return [];
        return JsonSerializer.Deserialize<List<AssessmentSegmentInput>>(json, JsonOpts) ?? [];
    }

    private static List<SubmittedTaskMetric> BuildSubmittedMetrics(IEnumerable<AssessmentTask> tasks, AssessmentSource source)
    {
        var list = new List<SubmittedTaskMetric>();
        foreach (var t in tasks.Where(x => x.Source == source && x.Status == AssessmentTaskStatus.Submitted && x.Response is not null))
        {
            var score = ScoringCalculator.ComputeTaskScore(
                t.Response!.Scores.Select(s => (s.Score, s.Criterion.Weight)));
            list.Add(new SubmittedTaskMetric(score, t.ObservedDays));
        }
        return list;
    }

    private static List<SubmittedTaskV2Input> BuildSubmittedMetricsV2(IEnumerable<AssessmentTask> tasks)
    {
        var list = new List<SubmittedTaskV2Input>();
        foreach (var t in tasks.Where(x => x.Source != AssessmentSource.Self && x.Status == AssessmentTaskStatus.Submitted && x.Response is not null))
        {
            var score = ScoringCalculator.ComputeTaskScore(
                t.Response!.Scores.Select(s => (s.Score, s.Criterion.Weight)));
            list.Add(new SubmittedTaskV2Input(
                t.Id, t.SegmentKey, t.Source, t.EvaluateeRole,
                t.EvaluatorId, t.Evaluator.FullName,
                t.EffectiveStartOn, t.EffectiveEndExclusive,
                t.ObservedDays, t.AllocationPercent, t.EffectiveEffortDays, score));
        }
        return list;
    }

    private void EnsureEvaluatorCanWriteTask(AssessmentTask task)
    {
        if (task.EvaluatorId != _currentUser.EmployeeId)
            throw AppException.Forbidden("NOT_ASSIGNED_EVALUATOR", "Chỉ người đánh giá được phân công mới được điền phiếu này.");

        var cycle = task.Participant.Cycle;
        if (cycle.Status != CycleStatus.Open)
            throw AppException.Conflict("CYCLE_NOT_OPEN", "Kỳ đánh giá không còn mở để nộp phiếu.");

        var today = _clock.TodayVn;
        if (today < cycle.SubmissionStart || today >= cycle.SubmissionEndExclusive)
            throw AppException.Conflict("OUTSIDE_SUBMISSION_WINDOW", "Ngoài thời gian nộp phiếu đánh giá của kỳ.");

        if (task.Status != AssessmentTaskStatus.Pending && task.Status != AssessmentTaskStatus.Draft)
            throw AppException.Conflict("TASK_IMMUTABLE", "Phiếu đánh giá đã nộp, hết hạn hoặc đã được thay thế/miễn trừ.");
    }

    private static List<string> ValidateEvidenceLinks(IReadOnlyList<string>? links)
    {
        if (links is null || links.Count == 0) return [];
        var clean = new List<string>();
        foreach (var raw in links)
        {
            var s = (raw ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(s)) continue;
            if (!Uri.TryCreate(s, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)
                throw AppException.Validation("evidenceLinks", $"Liên kết '{s}' phải sử dụng giao thức HTTPS hợp lệ.");
            clean.Add(s);
        }
        return clean;
    }

    private static ParticipantPlan ComputeParticipantPlanV2(
        AssessmentCycle cycle,
        Employee emp,
        List<ProjectAssignment> allProjAssignments,
        List<ProjectHeadAssignment> allHeadAssignments,
        List<MentorAssignment> allMentorAssignments)
    {
        var obsWindow = new DateInterval(cycle.ObservationStart, cycle.ObservationEndExclusive);
        var empInterval = obsWindow.Intersect(new DateInterval(emp.JoinedOn, DateOnly.MaxValue));
        if (empInterval is null || empInterval.Days <= 0)
            return new ParticipantPlan(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, false, [], []);

        int eligibleDays = empInterval.Days;
        var tasks = new List<GeneratedTaskSpec>();
        var segments = new List<AssessmentSegmentInput>();

        // 1. Mentor source (Potential — independent of project allocation)
        int expectedMentorDays = eligibleDays;
        int coveredMentorDays = 0;
        var mentorAssigns = allMentorAssignments
            .Where(m => m.MenteeId == emp.Id)
            .OrderBy(m => m.StartOn)
            .ToList();

        foreach (var ma in mentorAssigns)
        {
            var maInterval = new DateInterval(ma.StartOn, ma.EndExclusive ?? DateOnly.MaxValue);
            var seg = empInterval.Intersect(maInterval);
            if (seg is null || seg.Days <= 0) continue;
            if (ma.MentorId == emp.Id) continue;

            coveredMentorDays += seg.Days;
            tasks.Add(new GeneratedTaskSpec(
                AssessmentSource.Mentor,
                null,
                ma.MentorId,
                ma.Mentor.FullName,
                null,
                null,
                $"MENTOR:{ma.MentorId:N}:{seg.Start:yyyyMMdd}:{seg.EndExclusive:yyyyMMdd}",
                null,
                seg.Start,
                seg.EndExclusive,
                seg.Days,
                100,
                seg.Days));
        }
        int uncoveredMentorDays = Math.Max(0, expectedMentorDays - coveredMentorDays);

        // 2. Project Performance Segments (PM / TL / Head based on EvaluateeRole)
        int expectedPmDays = 0, expectedTlDays = 0;
        int uncoveredPmDays = 0, uncoveredTlDays = 0;
        decimal expectedPerfEffort = 0m;
        decimal expectedPmEffort = 0m, expectedTlEffort = 0m, expectedHeadEffort = 0m;
        decimal uncoveredPmEffort = 0m, uncoveredTlEffort = 0m, uncoveredHeadEffort = 0m;
        bool hasAllocationConflict = false;

        var empProjAssigns = allProjAssignments
            .Where(a => a.EmployeeId == emp.Id)
            .OrderBy(a => a.ProjectId)
            .ThenBy(a => a.StartOn)
            .ToList();

        foreach (var pa in empProjAssigns)
        {
            var segBase = empInterval.Intersect(new DateInterval(pa.StartOn, pa.EndExclusive ?? DateOnly.MaxValue));
            if (segBase is null || segBase.Days <= 0) continue;

            if (pa.NeedsAllocationReview || !pa.AllocationPercent.HasValue)
            {
                hasAllocationConflict = true;
                continue;
            }

            int alloc = pa.AllocationPercent.Value;
            decimal segExpectedEffort = ScoringCalculator.ComputeEffectiveEffortDays(segBase.Days, alloc);
            string segKey = $"{pa.ProjectId:N}:{pa.Role}:{segBase.Start:yyyyMMdd}:{segBase.EndExclusive:yyyyMMdd}:{alloc}";

            segments.Add(new AssessmentSegmentInput(
                segKey, pa.ProjectId, pa.Project.Code, pa.Project.Name,
                pa.Role, alloc, segBase.Start, segBase.EndExclusive, segBase.Days, segExpectedEffort));

            expectedPerfEffort += segExpectedEffort;

            if (pa.Role == ProjectRole.Member)
            {
                expectedPmDays += segBase.Days;
                expectedTlDays += segBase.Days;
                expectedPmEffort += segExpectedEffort;
                expectedTlEffort += segExpectedEffort;

                var (covPmDays, covPmEff) = GenerateProjectEvaluatorTasks(
                    tasks, segBase, segKey, pa.Project, ProjectRole.Member, alloc,
                    AssessmentSource.PM,
                    allProjAssignments.Where(x => x.ProjectId == pa.ProjectId && x.Role == ProjectRole.PM).OrderBy(x => x.StartOn),
                    emp.Id);
                uncoveredPmDays += Math.Max(0, segBase.Days - covPmDays);
                uncoveredPmEffort += Math.Max(0m, segExpectedEffort - covPmEff);

                var (covTlDays, covTlEff) = GenerateProjectEvaluatorTasks(
                    tasks, segBase, segKey, pa.Project, ProjectRole.Member, alloc,
                    AssessmentSource.TL,
                    allProjAssignments.Where(x => x.ProjectId == pa.ProjectId && x.Role == ProjectRole.TL).OrderBy(x => x.StartOn),
                    emp.Id);
                uncoveredTlDays += Math.Max(0, segBase.Days - covTlDays);
                uncoveredTlEffort += Math.Max(0m, segExpectedEffort - covTlEff);
            }
            else if (pa.Role == ProjectRole.TL)
            {
                expectedPmDays += segBase.Days;
                expectedPmEffort += segExpectedEffort;

                var (covPmDays, covPmEff) = GenerateProjectEvaluatorTasks(
                    tasks, segBase, segKey, pa.Project, ProjectRole.TL, alloc,
                    AssessmentSource.PM,
                    allProjAssignments.Where(x => x.ProjectId == pa.ProjectId && x.Role == ProjectRole.PM).OrderBy(x => x.StartOn),
                    emp.Id);
                uncoveredPmDays += Math.Max(0, segBase.Days - covPmDays);
                uncoveredPmEffort += Math.Max(0m, segExpectedEffort - covPmEff);
            }
            else if (pa.Role == ProjectRole.PM)
            {
                expectedHeadEffort += segExpectedEffort;

                var heads = allHeadAssignments
                    .Where(h => h.ProjectId == pa.ProjectId)
                    .OrderBy(h => h.StartOn);
                decimal covHeadEff = 0m;
                foreach (var ha in heads)
                {
                    var sub = segBase.Intersect(new DateInterval(ha.StartOn, ha.EndExclusive ?? DateOnly.MaxValue));
                    if (sub is null || sub.Days <= 0) continue;
                    if (ha.HeadEmployeeId == emp.Id) continue; // No self-evaluation

                    decimal eff = ScoringCalculator.ComputeEffectiveEffortDays(sub.Days, alloc);
                    covHeadEff += eff;
                    tasks.Add(new GeneratedTaskSpec(
                        AssessmentSource.Head,
                        ProjectRole.PM,
                        ha.HeadEmployeeId,
                        ha.HeadEmployee.FullName,
                        pa.ProjectId,
                        pa.Project.Name,
                        $"HEAD:{pa.ProjectId:N}:PM:{ha.HeadEmployeeId:N}:{sub.Start:yyyyMMdd}:{sub.EndExclusive:yyyyMMdd}:{alloc}",
                        segKey,
                        sub.Start,
                        sub.EndExclusive,
                        sub.Days,
                        alloc,
                        eff));
                }
                uncoveredHeadEffort += Math.Max(0m, segExpectedEffort - covHeadEff);
            }
        }

        // 3. Optional Self task (weight 0)
        tasks.Add(new GeneratedTaskSpec(
            AssessmentSource.Self,
            null,
            emp.Id,
            emp.FullName,
            null,
            null,
            $"SELF:{emp.Id:N}",
            null,
            empInterval.Start,
            empInterval.EndExclusive,
            empInterval.Days,
            100,
            0m));

        return new ParticipantPlan(
            eligibleDays,
            expectedPmDays, expectedTlDays, expectedMentorDays,
            uncoveredPmDays, uncoveredTlDays, uncoveredMentorDays,
            ScoringCalculator.RoundHalfUp(expectedPerfEffort, 4),
            ScoringCalculator.RoundHalfUp(expectedPmEffort, 4),
            ScoringCalculator.RoundHalfUp(expectedTlEffort, 4),
            ScoringCalculator.RoundHalfUp(expectedHeadEffort, 4),
            ScoringCalculator.RoundHalfUp(uncoveredPmEffort, 4),
            ScoringCalculator.RoundHalfUp(uncoveredTlEffort, 4),
            ScoringCalculator.RoundHalfUp(uncoveredHeadEffort, 4),
            hasAllocationConflict,
            segments,
            tasks);
    }

    private static (int Days, decimal Effort) GenerateProjectEvaluatorTasks(
        List<GeneratedTaskSpec> tasks,
        DateInterval segBase,
        string segKey,
        Project project,
        ProjectRole evaluateeRole,
        int alloc,
        AssessmentSource source,
        IEnumerable<ProjectAssignment> candidates,
        Guid evaluateeEmployeeId)
    {
        int coveredDays = 0;
        decimal coveredEffort = 0m;
        foreach (var ev in candidates)
        {
            var sub = segBase.Intersect(new DateInterval(ev.StartOn, ev.EndExclusive ?? DateOnly.MaxValue));
            if (sub is null || sub.Days <= 0) continue;
            if (ev.EmployeeId == evaluateeEmployeeId) continue; // Anti-self

            decimal eff = ScoringCalculator.ComputeEffectiveEffortDays(sub.Days, alloc);
            coveredDays += sub.Days;
            coveredEffort += eff;
            tasks.Add(new GeneratedTaskSpec(
                source,
                evaluateeRole,
                ev.EmployeeId,
                ev.Employee.FullName,
                project.Id,
                project.Name,
                $"{source}:{project.Id:N}:{evaluateeRole}:{ev.EmployeeId:N}:{sub.Start:yyyyMMdd}:{sub.EndExclusive:yyyyMMdd}:{alloc}",
                segKey,
                sub.Start,
                sub.EndExclusive,
                sub.Days,
                alloc,
                eff));
        }
        return (coveredDays, coveredEffort);
    }

    private static ParticipantPlan ComputeParticipantPlanV1(
        AssessmentCycle cycle,
        Employee emp,
        List<ProjectAssignment> allProjAssignments,
        List<MentorAssignment> allMentorAssignments)
    {
        var obsWindow = new DateInterval(cycle.ObservationStart, cycle.ObservationEndExclusive);
        var empInterval = obsWindow.Intersect(new DateInterval(emp.JoinedOn, DateOnly.MaxValue));
        if (empInterval is null || empInterval.Days <= 0)
            return new ParticipantPlan(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, false, [], []);

        var tasks = new List<GeneratedTaskSpec>();
        int expectedMentorDays = empInterval.Days;
        int coveredMentorDays = 0;
        foreach (var ma in allMentorAssignments.Where(m => m.MenteeId == emp.Id).OrderBy(m => m.StartOn))
        {
            var seg = empInterval.Intersect(new DateInterval(ma.StartOn, ma.EndExclusive ?? DateOnly.MaxValue));
            if (seg is null || seg.Days <= 0 || ma.MentorId == emp.Id) continue;
            coveredMentorDays += seg.Days;
            tasks.Add(new GeneratedTaskSpec(
                AssessmentSource.Mentor, null, ma.MentorId, ma.Mentor.FullName, null, null,
                $"MENTOR:{ma.MentorId:N}:{seg.Start:yyyyMMdd}:{seg.EndExclusive:yyyyMMdd}", null,
                seg.Start, seg.EndExclusive, seg.Days, 100, seg.Days));
        }
        int uncoveredMentorDays = Math.Max(0, expectedMentorDays - coveredMentorDays);

        int expectedPmDays = 0, expectedTlDays = 0, uncoveredPmDays = 0, uncoveredTlDays = 0;
        foreach (var group in allProjAssignments.Where(a => a.EmployeeId == emp.Id).GroupBy(a => a.ProjectId))
        {
            var projectId = group.Key;
            var projectName = group.First().Project.Name;
            var merged = DateInterval.MergeOverlapping(
                group.Select(a => empInterval.Intersect(new DateInterval(a.StartOn, a.EndExclusive ?? DateOnly.MaxValue)))
                     .Where(i => i is not null).Select(i => i!));
            int projDays = merged.Sum(i => i.Days);
            if (projDays <= 0) continue;

            expectedPmDays += projDays;
            expectedTlDays += projDays;

            int covPm = 0;
            foreach (var m in merged)
                foreach (var pm in allProjAssignments.Where(a => a.ProjectId == projectId && a.Role == ProjectRole.PM).OrderBy(a => a.StartOn))
                {
                    var seg = m.Intersect(new DateInterval(pm.StartOn, pm.EndExclusive ?? DateOnly.MaxValue));
                    if (seg is null || seg.Days <= 0 || pm.EmployeeId == emp.Id) continue;
                    covPm += seg.Days;
                    tasks.Add(new GeneratedTaskSpec(
                        AssessmentSource.PM, null, pm.EmployeeId, pm.Employee.FullName, projectId, projectName,
                        $"PM:{projectId:N}:{pm.EmployeeId:N}:{seg.Start:yyyyMMdd}:{seg.EndExclusive:yyyyMMdd}", null,
                        seg.Start, seg.EndExclusive, seg.Days, 100, seg.Days));
                }
            uncoveredPmDays += Math.Max(0, projDays - covPm);

            int covTl = 0;
            foreach (var m in merged)
                foreach (var tl in allProjAssignments.Where(a => a.ProjectId == projectId && a.Role == ProjectRole.TL).OrderBy(a => a.StartOn))
                {
                    var seg = m.Intersect(new DateInterval(tl.StartOn, tl.EndExclusive ?? DateOnly.MaxValue));
                    if (seg is null || seg.Days <= 0 || tl.EmployeeId == emp.Id) continue;
                    covTl += seg.Days;
                    tasks.Add(new GeneratedTaskSpec(
                        AssessmentSource.TL, null, tl.EmployeeId, tl.Employee.FullName, projectId, projectName,
                        $"TL:{projectId:N}:{tl.EmployeeId:N}:{seg.Start:yyyyMMdd}:{seg.EndExclusive:yyyyMMdd}", null,
                        seg.Start, seg.EndExclusive, seg.Days, 100, seg.Days));
                }
            uncoveredTlDays += Math.Max(0, projDays - covTl);
        }

        tasks.Add(new GeneratedTaskSpec(
            AssessmentSource.Self, null, emp.Id, emp.FullName, null, null,
            $"SELF:{emp.Id:N}", null, empInterval.Start, empInterval.EndExclusive, empInterval.Days, 100, 0m));

        return new ParticipantPlan(
            empInterval.Days, expectedPmDays, expectedTlDays, expectedMentorDays,
            uncoveredPmDays, uncoveredTlDays, uncoveredMentorDays,
            0, 0, 0, 0, 0, 0, 0, false, [], tasks);
    }

    private static void ValidateCycleDates(DateOnly obsStart, DateOnly obsEndExcl, DateOnly subStart, DateOnly subEndExcl)
    {
        var errors = new Dictionary<string, string[]>();
        if (obsEndExcl <= obsStart)
            errors["observationEnd"] = ["Ngày kết thúc quan sát phải lớn hơn hoặc bằng ngày bắt đầu."];
        if (subStart < obsEndExcl)
            errors["submissionStart"] = ["Ngày bắt đầu nộp đánh giá phải sau ngày kết thúc quan sát."];
        if (subEndExcl <= subStart)
            errors["submissionEnd"] = ["Ngày kết thúc nộp đánh giá phải lớn hơn hoặc bằng ngày bắt đầu nộp."];

        if (errors.Count > 0)
            throw AppException.BadRequest("VALIDATION_ERROR", "Khoảng thời gian kỳ đánh giá không hợp lệ.", errors);
    }

    private async Task EnsureNoOverlappingObservationCycleAsync(DateOnly obsStart, DateOnly obsEndExcl, Guid? excludeCycleId, CancellationToken ct)
    {
        var overlaps = await _uow.AssessmentCycles.Query().AnyAsync(
            c => c.Status != CycleStatus.Cancelled
                 && c.Id != excludeCycleId
                 && c.ObservationStart < obsEndExcl
                 && obsStart < c.ObservationEndExclusive, ct);

        if (overlaps)
            throw AppException.Conflict("CYCLE_OBSERVATION_OVERLAP", "Kỳ quan sát bị chồng lấn với một kỳ đánh giá khác.");
    }

    public static CycleDto MapCycle(AssessmentCycle c) => new(
        c.Id, c.Name, c.ObservationStart, c.ObservationEndExclusive.AddDays(-1),
        c.SubmissionStart, c.SubmissionEndExclusive.AddDays(-1),
        c.Status, c.PublishedAt, c.CancellationReason,
        c.Participants.Count(p => p.EligibilityStatus == EligibilityStatus.Eligible),
        c.Participants.Count(p => p.EligibilityStatus == EligibilityStatus.Excluded),
        RowVersionHelper.ToBase64(c.RowVersion), c.CreatedAt,
        null, null, c.ScoringVersion);

    private static ParticipantDto MapParticipant(CycleParticipant p) => new(
        p.Id, p.EmployeeId, p.Employee.Code, p.Employee.FullName, p.Employee.Grade,
        p.EligibilityStatus, p.Reason,
        p.ExpectedPmDays, p.ExpectedTlDays, p.ExpectedMentorDays,
        p.UncoveredPmDays, p.UncoveredTlDays, p.UncoveredMentorDays, p.Employee.Title,
        p.EligibleDays, p.ExpectedPerfEffortDays, p.ExpectedHeadEffortDays);

    private static TemplateDto MapTemplate(AssessmentTemplate t) => new(
        t.Id, t.Source, t.Version,
        t.Criteria.OrderBy(c => c.DisplayOrder).Select(c => new CriterionDto(
            c.Id, c.Code, c.Label, c.Weight, c.DisplayOrder,
            JsonSerializer.Deserialize<Dictionary<int, string>>(c.RubricJson) ?? new Dictionary<int, string>())).ToList(),
        t.TargetRole);

    private static AssessmentTaskDto MapTask(AssessmentTask t, AssessmentCycle cycle) => new(
        t.Id, cycle.Id, cycle.Name, cycle.Status,
        cycle.SubmissionStart, cycle.SubmissionEndExclusive.AddDays(-1),
        t.ParticipantId, t.Participant.EmployeeId, t.Participant.Employee.Code,
        t.Participant.Employee.FullName, t.Participant.Employee.Grade,
        t.EvaluatorId, t.Evaluator.FullName, t.Source,
        t.ProjectId, t.Project?.Name,
        t.EffectiveStartOn, t.EffectiveEndExclusive.AddDays(-1),
        t.ObservedDays, t.Status, t.WaiverReason, t.ReplacementOfId, t.ReplacementReason,
        RowVersionHelper.ToBase64(t.RowVersion),
        null, t.EvaluateeRole, t.AllocationPercent, t.EffectiveEffortDays, t.SegmentKey);
}
