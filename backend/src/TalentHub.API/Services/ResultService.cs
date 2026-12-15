using System.Data;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class ResultService
{
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private record StoredBreakdownPayload(
        int EligibleDays,
        decimal TotalExpectedPerfEffortDays,
        decimal TotalScorablePerfEffortDays,
        decimal ProjectParticipationRatio,
        decimal PerformanceCoverage,
        List<SegmentCalculationResult>? Segments,
        List<RoleCalculationSummary>? RoleSummaries,
        List<MultiSourceEvaluatorInfo>? MultiSourceEvaluators);

    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IAuditService _audit;

    public ResultService(IUnitOfWork uow, IClock clock, ICurrentUser currentUser, IAuditService audit)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _audit = audit;
    }

    public async Task<IReadOnlyList<ResultSummaryDto>> ListCycleResultsAsync(
        Guid cycleId,
        string? grade,
        Guid? projectId,
        AssessmentResultStatus? status,
        int? box,
        CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var me = _currentUser.EmployeeId;
        var cycleStatus = await _uow.AssessmentCycles.AsNoTracking()
            .Where(c => c.Id == cycleId)
            .Select(c => (CycleStatus?)c.Status)
            .FirstOrDefaultAsync(ct);

        var query = _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Employee)
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Include(r => r.Participant).ThenInclude(p => p.Tasks)
            .Include(r => r.ApprovedBy)
            .Include(r => r.DevelopmentPlan)
            .Where(r => r.Participant.CycleId == cycleId);

        // A1: trước khi công bố, kết quả của chính người xem không xuất hiện ở bất kỳ danh sách/bộ lọc nào
        // (loại ở tầng truy vấn để các bộ lọc box/status không thể dùng để suy ra kết quả của mình).
        if (cycleStatus is null || !ResultVisibility.IsPublished(cycleStatus.Value))
            query = query.Where(r => r.Participant.EmployeeId != me);

        if (!string.IsNullOrWhiteSpace(grade))
        {
            var g = grade.Trim();
            query = query.Where(r => r.Participant.Employee.Grade == g);
        }

        if (projectId.HasValue)
            query = query.Where(r => r.Participant.Tasks.Any(t => t.ProjectId == projectId.Value));

        if (status.HasValue)
            query = query.Where(r => r.Status == status.Value);

        if (box.HasValue)
            query = query.Where(r => r.FinalBox == box.Value);

        var list = await query.OrderBy(r => r.Participant.Employee.Code)
            .Select(r => new { Result = r, HasCalibration = r.CalibrationLogs.Any() })
            .ToListAsync(ct);

        var viewerIsHead = _currentUser.IsHead || _currentUser.IsHrbp; // HRBP xem đủ chi tiết người khác
        return list.Select(r => ResultVisibility.Redact(
            MapSummary(r.Result) with { HasCalibration = r.HasCalibration },
            viewerIsHead,
            r.Result.Participant.EmployeeId == me)).ToList();
    }

    public async Task<NineBoxDto> GetNineBoxAsync(Guid cycleId, Guid? projectId, string? grade, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var cycle = await _uow.AssessmentCycles.AsNoTracking().FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        var results = await ListCycleResultsAsync(cycleId, grade, projectId, null, null, ct);

        var cells = new List<NineBoxCellDto>();
        for (int b = 1; b <= 9; b++)
        {
            var (name, suggestion) = DefaultTemplates.BoxDefinitions[b];
            var emps = results
                .Where(r => !r.IsInsufficientData && r.FinalBox == b)
                .Select(r => new NineBoxEmployeeDto(r.Id, r.EmployeeId, r.EmployeeCode, r.EmployeeName, r.EmployeeGrade, r.FinalPerformance, r.FinalPotential, r.Status))
                .ToList();
            cells.Add(new NineBoxCellDto(b, name, suggestion, emps.Count, emps));
        }

        var insufficient = results
            .Where(r => r.IsInsufficientData)
            .Select(r => new NineBoxEmployeeDto(r.Id, r.EmployeeId, r.EmployeeCode, r.EmployeeName, r.EmployeeGrade, null, null, r.Status))
            .ToList();

        return new NineBoxDto(cycle.Id, cycle.Name, cycle.Status, cells, insufficient.Count, insufficient);
    }

    public async Task<ResultDetailDto> GetResultByIdAsync(Guid resultId, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var res = await _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Employee)
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Include(r => r.Participant).ThenInclude(p => p.Tasks).ThenInclude(t => t.Evaluator)
            .Include(r => r.Participant).ThenInclude(p => p.Tasks).ThenInclude(t => t.Project)
            .Include(r => r.Participant).ThenInclude(p => p.Tasks).ThenInclude(t => t.Response).ThenInclude(rp => rp!.Scores).ThenInclude(s => s.Criterion)
            .Include(r => r.ApprovedBy)
            .Include(r => r.DevelopmentPlan)
            .Include(r => r.CalibrationLogs).ThenInclude(c => c.Actor)
            .FirstOrDefaultAsync(r => r.Id == resultId, ct)
            ?? throw AppException.NotFound("RESULT_NOT_FOUND", "Không tìm thấy kết quả đánh giá.");

        // A1: không xem kết quả của chính mình trước khi công bố
        if (res.Participant.EmployeeId == _currentUser.EmployeeId && !ResultVisibility.IsPublished(res.Participant.Cycle.Status))
            throw AppException.Forbidden("RESULT_NOT_PUBLISHED", "Kết quả kỳ đánh giá chưa được công bố.");

        return BuildResultDetailDto(res, _currentUser.EmployeeId, _currentUser.IsHead, _currentUser.IsHrbp);
    }

    internal static ResultDetailDto BuildResultDetailDto(AssessmentResult res, Guid viewerEmployeeId, bool viewerIsHead, bool viewerIsHrbp)
    {
        var isOwn = res.Participant.EmployeeId == viewerEmployeeId;
        // HRBP và Head xem đủ chi tiết nội bộ của người khác (không phải của chính mình).
        var canViewPrivate = ResultVisibility.CanViewPrivate(viewerIsHead || viewerIsHrbp, isOwn);

        var storedBreakdown = string.IsNullOrWhiteSpace(res.BreakdownJson)
            ? null
            : JsonSerializer.Deserialize<StoredBreakdownPayload>(res.BreakdownJson, JsonOpts);

        var multiSourceIds = storedBreakdown?.MultiSourceEvaluators?.Select(m => m.EvaluatorId).ToHashSet() ?? [];

        List<EvaluatorTaskBreakdownDto> breakdown = [];
        if (canViewPrivate)
        {
            breakdown = res.Participant.Tasks
                .Where(t => t.Status != AssessmentTaskStatus.Superseded)
                .OrderBy(t => t.Source)
                .ThenBy(t => t.Project?.Code)
                .ThenBy(t => t.EffectiveStartOn)
                .Select(t =>
                {
                    decimal? score = null;
                    if (t.Source != AssessmentSource.Self && t.Status == AssessmentTaskStatus.Submitted && t.Response is not null)
                    {
                        score = ScoringCalculator.ComputeTaskScore(t.Response.Scores.Select(s => (s.Score, s.Criterion.Weight)));
                    }
                    var links = string.IsNullOrWhiteSpace(t.Response?.EvidenceLinksJson)
                        ? []
                        : JsonSerializer.Deserialize<List<string>>(t.Response.EvidenceLinksJson, JsonOpts) ?? [];
                    var criterionScores = t.Response?.Scores
                        .OrderBy(s => s.Criterion.DisplayOrder)
                        .Select(s => new CriterionScoreBreakdownDto(
                            s.Criterion.Code,
                            s.Criterion.Label,
                            s.Criterion.Weight,
                            s.Score,
                            s.Comment))
                        .ToList();
                    return new EvaluatorTaskBreakdownDto(
                        t.Id, t.Source, t.Evaluator.FullName, t.Project?.Name,
                        t.ObservedDays, t.Status, score, t.Response?.Comment, links,
                        t.EvaluateeRole, t.AllocationPercent, t.EffectiveEffortDays,
                        t.EvaluatorId, t.EffectiveStartOn, t.EffectiveEndExclusive.AddDays(-1),
                        multiSourceIds.Contains(t.EvaluatorId),
                        criterionScores);
                })
                .ToList();
        }

        // Strict Backend RBAC:
        // - Head (viewing someone else): full segment breakdown with scores + multi-source evaluator info + calibrations
        // - HRBP: calibrations + sanitized segment structure (no individual PM/TL/Head scores)
        // - Employee/Mentor: no private breakdown, no calibrations, no individual source scores
        List<SegmentCalculationResult>? segmentBreakdown = null;
        List<RoleCalculationSummary>? roleSummaries = null;
        List<MultiSourceEvaluatorInfo>? multiSourceEvaluators = null;

        if (storedBreakdown is not null)
        {
            if (canViewPrivate)
            {
                segmentBreakdown = storedBreakdown.Segments;
                roleSummaries = storedBreakdown.RoleSummaries;
                multiSourceEvaluators = storedBreakdown.MultiSourceEvaluators;
            }
            else if (viewerIsHrbp || isOwn)
            {
                // Sanitized segment participation without private evaluator scores
                segmentBreakdown = storedBreakdown.Segments?
                    .Select(s => s with
                    {
                        PmScore = null,
                        TlScore = null,
                        HeadScore = null,
                        SegmentPerformanceScore = null
                    })
                    .ToList();
            }
        }

        var calibrations = canViewPrivate
            ? res.CalibrationLogs
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new CalibrationLogDto(
                    c.Id, c.ActorId, c.Actor.FullName,
                    c.OldPerformance, c.NewPerformance, c.OldPotential, c.NewPotential,
                    c.OldBox, c.NewBox, c.Reason, c.CreatedAt))
                .ToList()
            : [];

        var isInsufficient = res.RawBox is null;
        var isCycleReviewing = res.Participant.Cycle.Status == CycleStatus.Reviewing;
        var isNotApproved = res.Status != AssessmentResultStatus.Approved;

        var canReviewOrApprove = viewerIsHead && !isOwn && isCycleReviewing && isNotApproved;
        var canCalibrate = canReviewOrApprove && !isInsufficient;

        string? boxName = null;
        string? idpSuggestion = null;
        if (res.FinalBox.HasValue && DefaultTemplates.BoxDefinitions.TryGetValue(res.FinalBox.Value, out var def))
        {
            boxName = def.Name;
            idpSuggestion = def.IdpSuggestion;
        }

        // Strict Backend DTO filtering: chỉ Head (xem người khác) thấy điểm từng nguồn và điểm thô;
        // HRBP, chính chủ, Mentor chỉ thấy dữ liệu tổng hợp.
        var summaryDto = ResultVisibility.Redact(
            MapSummary(res) with { HasCalibration = res.CalibrationLogs.Count > 0 },
            viewerIsHead || viewerIsHrbp,
            isOwn);

        return new ResultDetailDto(
            summaryDto,
            calibrations,
            breakdown,
            canViewPrivate,
            canCalibrate,
            canReviewOrApprove,
            boxName,
            idpSuggestion,
            segmentBreakdown,
            roleSummaries,
            multiSourceEvaluators);
    }

    public async Task<IReadOnlyList<CalibrationLogDto>> GetCalibrationsAsync(Guid resultId, CancellationToken ct)
    {
        // Calibration là dữ liệu đánh giá nội bộ: chỉ Head, và không xem của chính mình.
        if (!_currentUser.IsHead)
            throw AppException.Forbidden();

        var ownerId = await _uow.AssessmentResults.AsNoTracking()
            .Where(r => r.Id == resultId)
            .Select(r => (Guid?)r.Participant.EmployeeId)
            .FirstOrDefaultAsync(ct);
        if (ownerId == _currentUser.EmployeeId)
            throw AppException.Forbidden("RESULT_NOT_PUBLISHED", "Không thể xem lịch sử hiệu chỉnh kết quả của chính mình.");

        return await _uow.CalibrationLogs.AsNoTracking()
            .Include(c => c.Actor)
            .Where(c => c.ResultId == resultId)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new CalibrationLogDto(
                c.Id, c.ActorId, c.Actor.FullName,
                c.OldPerformance, c.NewPerformance, c.OldPotential, c.NewPotential,
                c.OldBox, c.NewBox, c.Reason, c.CreatedAt))
            .ToListAsync(ct);
    }

    public async Task<ResultSummaryDto> CalibrateAsync(Guid resultId, CalibrateResultRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHead)
            throw AppException.Forbidden("HEAD_REQUIRED", "Chỉ BU Head được phép hiệu chỉnh (Calibration) kết quả.");

        if (req.Performance < 1m || req.Performance > 5m)
            throw AppException.Validation("performance", "Điểm hiệu suất phải nằm trong khoảng 1 đến 5.");
        if (req.Potential < 1m || req.Potential > 5m)
            throw AppException.Validation("potential", "Điểm tiềm năng phải nằm trong khoảng 1 đến 5.");

        var reason = (req.Reason ?? string.Empty).Trim();
        if (reason.Length < 20 || reason.Length > 2000)
            throw AppException.Validation("reason", "Lý do hiệu chỉnh bắt buộc và phải có từ 20 đến 2000 ký tự.");

        var res = await LoadResultAsync(resultId, ct);
        RowVersionHelper.VerifyIfMatch(res.RowVersion, ifMatch);

        if (res.Participant.Cycle.Status != CycleStatus.Reviewing)
            throw AppException.Conflict("CYCLE_NOT_REVIEWING", "Chỉ có thể hiệu chỉnh khi kỳ đang ở trạng thái Rà soát (Reviewing).");

        if (res.Status == AssessmentResultStatus.Approved)
            throw AppException.Conflict("RESULT_APPROVED_IMMUTABLE", "Kết quả đã phê duyệt không thể hiệu chỉnh.");

        if (res.Participant.EmployeeId == _currentUser.EmployeeId)
            throw AppException.Forbidden("CANNOT_CALIBRATE_OWN_RESULT", "BU Head không được phép hiệu chỉnh kết quả của chính mình.");

        if (res.RawBox is null || res.FinalPerformance is null || res.FinalPotential is null || res.FinalBox is null)
            throw AppException.Unprocessable("INSUFFICIENT_DATA_CANNOT_CALIBRATE", "Không thể hiệu chỉnh kết quả thiếu dữ liệu (INSUFFICIENT_DATA).");

        var newPerf = ScoringCalculator.RoundHalfUp(req.Performance, 4);
        var newPot = ScoringCalculator.RoundHalfUp(req.Potential, 4);
        var newBox = ScoringCalculator.ComputeBox(newPerf, newPot);

        _uow.CalibrationLogs.Add(new CalibrationLog
        {
            ResultId = res.Id,
            ActorId = _currentUser.EmployeeId,
            OldPerformance = res.FinalPerformance.Value,
            NewPerformance = newPerf,
            OldPotential = res.FinalPotential.Value,
            NewPotential = newPot,
            OldBox = res.FinalBox.Value,
            NewBox = newBox,
            Reason = reason
        });

        var before = new { res.FinalPerformance, res.FinalPotential, res.FinalBox };
        res.FinalPerformance = newPerf;
        res.FinalPotential = newPot;
        res.FinalBox = newBox;

        _audit.Add(_currentUser.EmployeeId, "RESULT_CALIBRATE", "AssessmentResult", res.Id.ToString(),
            before: before, after: new { res.FinalPerformance, res.FinalPotential, res.FinalBox }, reason: reason);
        await _uow.SaveChangesAsync(ct);

        return MapSummary(res);
    }

    public async Task<ResultSummaryDto> ReviewAsync(Guid resultId, ReviewResultRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHead)
            throw AppException.Forbidden("HEAD_REQUIRED", "Chỉ BU Head được phép viết nhận xét tổng hợp.");

        var summary = (req.Summary ?? string.Empty).Trim();
        if (summary.Length < 10 || summary.Length > 2000)
            throw AppException.Validation("summary", "Nhận xét tổng hợp phải có từ 10 đến 2000 ký tự.");

        var res = await LoadResultAsync(resultId, ct);
        RowVersionHelper.VerifyIfMatch(res.RowVersion, ifMatch);

        if (res.Participant.Cycle.Status != CycleStatus.Reviewing)
            throw AppException.Conflict("CYCLE_NOT_REVIEWING", "Chỉ có thể rà soát khi kỳ đang ở trạng thái Reviewing.");

        if (res.Status == AssessmentResultStatus.Approved)
            throw AppException.Conflict("RESULT_APPROVED_IMMUTABLE", "Kết quả đã phê duyệt không thể chỉnh sửa.");

        if (res.Participant.EmployeeId == _currentUser.EmployeeId)
            throw AppException.Forbidden("CANNOT_REVIEW_OWN_RESULT", "BU Head không được phép rà soát kết quả của chính mình.");

        res.Summary = summary;
        res.Status = AssessmentResultStatus.Reviewed;

        _audit.Add(_currentUser.EmployeeId, "RESULT_REVIEW", "AssessmentResult", res.Id.ToString(),
            after: new { res.Status });
        await _uow.SaveChangesAsync(ct);

        return MapSummary(res);
    }

    public async Task<ResultSummaryDto> ApproveResultAsync(Guid resultId, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHead)
            throw AppException.Forbidden("HEAD_REQUIRED", "Chỉ BU Head được phép phê duyệt kết quả.");

        var res = await LoadResultAsync(resultId, ct);
        RowVersionHelper.VerifyIfMatch(res.RowVersion, ifMatch);

        if (res.Participant.Cycle.Status != CycleStatus.Reviewing)
            throw AppException.Conflict("CYCLE_NOT_REVIEWING", "Chỉ có thể phê duyệt kết quả khi kỳ đang ở trạng thái Reviewing.");

        if (res.Status == AssessmentResultStatus.Approved)
            throw AppException.Conflict("RESULT_ALREADY_APPROVED", "Kết quả đã được phê duyệt trước đó.");

        if (res.Participant.EmployeeId == _currentUser.EmployeeId)
            throw AppException.Forbidden("CANNOT_APPROVE_OWN_RESULT", "BU Head không được phép phê duyệt kết quả của chính mình.");

        if (string.IsNullOrWhiteSpace(res.Summary) || res.Summary.Length < 10)
            throw AppException.Unprocessable("SUMMARY_REQUIRED", "Bắt buộc nhập nhận xét tổng hợp (tối thiểu 10 ký tự) trước khi phê duyệt.");

        var approver = await _uow.Employees.AsNoTracking().FirstAsync(e => e.Id == _currentUser.EmployeeId, ct);
        res.Status = AssessmentResultStatus.Approved;
        res.ApprovedById = approver.Id;
        res.ApprovedBy = approver;
        res.ApprovedAt = _clock.UtcNow;
        res.ApprovalSnapshotJson = JsonSerializer.Serialize(new
        {
            res.ScoringVersion,
            EmployeeCode = res.Participant.Employee.Code,
            EmployeeName = res.Participant.Employee.FullName,
            EmployeeGrade = res.Participant.Employee.Grade,
            res.RawPerformance,
            res.RawPotential,
            res.RawBox,
            res.FinalPerformance,
            res.FinalPotential,
            res.FinalBox,
            res.PmScore,
            res.TlScore,
            res.HeadScore,
            res.MentorScore,
            res.PerformanceCoverage,
            res.ProjectParticipationRatio,
            IsInsufficientData = res.RawBox is null,
            res.Summary,
            ApprovedBy = approver.FullName,
            res.ApprovedAt,
            Breakdown = string.IsNullOrWhiteSpace(res.BreakdownJson) ? (JsonElement?)null : JsonSerializer.Deserialize<JsonElement>(res.BreakdownJson),
            InsufficientReasons = string.IsNullOrWhiteSpace(res.InsufficientReasonsJson) ? (JsonElement?)null : JsonSerializer.Deserialize<JsonElement>(res.InsufficientReasonsJson)
        }, JsonOpts);

        _audit.Add(_currentUser.EmployeeId, "RESULT_APPROVE", "AssessmentResult", res.Id.ToString(),
            after: new { res.Status, res.FinalBox, res.ApprovedAt });
        await _uow.SaveChangesAsync(ct);

        return MapSummary(res);
    }

    public async Task<CycleDto> ApproveCycleAsync(Guid cycleId, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHead)
            throw AppException.Forbidden("HEAD_REQUIRED", "Chỉ BU Head được phép phê duyệt toàn kỳ đánh giá.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var cycle = await _uow.AssessmentCycles.Query()
                .Include(c => c.Participants).ThenInclude(p => p.Result)
                .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
                ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

            RowVersionHelper.VerifyIfMatch(cycle.RowVersion, ifMatch);

            if (cycle.Status != CycleStatus.Reviewing)
                throw AppException.Conflict("CYCLE_NOT_REVIEWING", "Chỉ có thể phê duyệt kỳ đang ở trạng thái Reviewing.");

            var eligible = cycle.Participants.Where(p => p.EligibilityStatus == EligibilityStatus.Eligible).ToList();
            if (eligible.Any(p => p.Result is null || p.Result.Status != AssessmentResultStatus.Approved))
                throw AppException.Conflict("UNAPPROVED_RESULTS", "Tất cả nhân sự đủ điều kiện phải được rà soát và phê duyệt cá nhân trước khi phê duyệt kỳ.");

            cycle.Status = CycleStatus.Approved;
            _audit.Add(_currentUser.EmployeeId, "CYCLE_APPROVE", "AssessmentCycle", cycle.Id.ToString(),
                before: new { Status = "Reviewing" }, after: new { Status = "Approved" });
            await _uow.SaveChangesAsync(ct);

            return CycleService.MapCycle(cycle);
        }, ct);
    }

    public async Task<CycleDto> PublishCycleAsync(Guid cycleId, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép công bố kết quả kỳ đánh giá.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var cycle = await _uow.AssessmentCycles.Query()
                .Include(c => c.Participants)
                .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
                ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

            RowVersionHelper.VerifyIfMatch(cycle.RowVersion, ifMatch);

            if (cycle.Status != CycleStatus.Approved)
                throw AppException.Conflict("CYCLE_NOT_APPROVED", "Kỳ đánh giá phải được BU Head phê duyệt (Approved) trước khi công bố.");

            cycle.Status = CycleStatus.Published;
            cycle.PublishedAt = _clock.UtcNow;

            _audit.Add(_currentUser.EmployeeId, "CYCLE_PUBLISH", "AssessmentCycle", cycle.Id.ToString(),
                before: new { Status = "Approved" }, after: new { Status = "Published", cycle.PublishedAt });
            await _uow.SaveChangesAsync(ct);

            return CycleService.MapCycle(cycle);
        }, ct);
    }

    public async Task<CycleDto> CloseCycleAsync(Guid cycleId, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép đóng kỳ đánh giá.");

        var cycle = await _uow.AssessmentCycles.Query()
            .Include(c => c.Participants)
            .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        RowVersionHelper.VerifyIfMatch(cycle.RowVersion, ifMatch);

        if (cycle.Status != CycleStatus.Published)
            throw AppException.Conflict("CYCLE_NOT_PUBLISHED", "Chỉ có thể đóng kỳ đánh giá đã công bố (Published).");

        cycle.Status = CycleStatus.Closed;
        _audit.Add(_currentUser.EmployeeId, "CYCLE_CLOSE", "AssessmentCycle", cycle.Id.ToString(),
            before: new { Status = "Published" }, after: new { Status = "Closed" });
        await _uow.SaveChangesAsync(ct);

        return CycleService.MapCycle(cycle);
    }

    public async Task<IReadOnlyList<MyResultDto>> GetMyPublishedResultsAsync(CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var results = await _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Include(r => r.DevelopmentPlan)
            .Where(r => r.Participant.EmployeeId == me
                        && (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart)
            .ToListAsync(ct);

        return results.Select(MapMyResult).ToList();
    }

    public async Task<MyResultDto> GetMyPublishedResultByIdAsync(Guid resultId, CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var res = await _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Include(r => r.DevelopmentPlan)
            .FirstOrDefaultAsync(r => r.Id == resultId, ct)
            ?? throw AppException.NotFound("RESULT_NOT_FOUND", "Không tìm thấy kết quả đánh giá.");

        if (res.Participant.EmployeeId != me)
            throw AppException.Forbidden("RESULT_ACCESS_FORBIDDEN", "Bạn chỉ có thể xem kết quả đánh giá của chính mình.");

        if (res.Participant.Cycle.Status != CycleStatus.Published && res.Participant.Cycle.Status != CycleStatus.Closed)
            throw AppException.Forbidden("RESULT_NOT_PUBLISHED", "Kết quả kỳ đánh giá chưa được công bố.");

        return MapMyResult(res);
    }

    private async Task<AssessmentResult> LoadResultAsync(Guid resultId, CancellationToken ct)
        => await _uow.AssessmentResults.Query()
            .Include(r => r.Participant).ThenInclude(p => p.Employee)
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Include(r => r.ApprovedBy)
            .Include(r => r.DevelopmentPlan)
            .FirstOrDefaultAsync(r => r.Id == resultId, ct)
            ?? throw AppException.NotFound("RESULT_NOT_FOUND", "Không tìm thấy kết quả đánh giá.");

    internal static ResultSummaryDto MapSummary(AssessmentResult r)
    {
        IReadOnlyList<InsufficientReason>? reasons = string.IsNullOrWhiteSpace(r.InsufficientReasonsJson)
            ? null
            : JsonSerializer.Deserialize<List<InsufficientReason>>(r.InsufficientReasonsJson, JsonOpts);

        return new ResultSummaryDto(
            r.Id, r.Participant.CycleId, r.Participant.Cycle.Name, r.Participant.Cycle.Status,
            r.ParticipantId, r.Participant.EmployeeId, r.Participant.Employee.Code,
            r.Participant.Employee.FullName, r.Participant.Employee.Grade,
            r.PmScore, r.TlScore, r.MentorScore,
            r.PmCoverage, r.TlCoverage, r.MentorCoverage,
            r.RawPerformance, r.RawPotential, r.RawBox,
            r.FinalPerformance, r.FinalPotential, r.FinalBox,
            r.RawBox is null,
            r.Status, r.Summary, r.ApprovedBy?.FullName, r.ApprovedAt,
            r.DevelopmentPlan is not null, r.DevelopmentPlan?.Id,
            RowVersionHelper.ToBase64(r.RowVersion),
            false,
            r.ScoringVersion,
            r.HeadScore, r.HeadCoverage, r.PerformanceCoverage, r.ProjectParticipationRatio,
            reasons);
    }

    private static MyResultDto MapMyResult(AssessmentResult r)
    {
        string? boxName = null;
        string? idpSuggestion = null;
        if (r.FinalBox.HasValue && DefaultTemplates.BoxDefinitions.TryGetValue(r.FinalBox.Value, out var def))
        {
            boxName = def.Name;
            idpSuggestion = def.IdpSuggestion;
        }
        return new MyResultDto(
            r.Id, r.Participant.CycleId, r.Participant.Cycle.Name,
            r.Participant.Cycle.ObservationStart, r.Participant.Cycle.ObservationEndExclusive.AddDays(-1),
            r.Participant.Cycle.PublishedAt,
            r.FinalPerformance, r.FinalPotential, r.FinalBox,
            boxName, idpSuggestion, r.RawBox is null, r.Summary, r.DevelopmentPlan?.Id);
    }
}
