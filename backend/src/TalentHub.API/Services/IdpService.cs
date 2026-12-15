using System.Data;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class IdpService
{
    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IAuditService _audit;

    public IdpService(IUnitOfWork uow, IClock clock, ICurrentUser currentUser, IAuditService audit)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _audit = audit;
    }

    public async Task<IReadOnlyList<EligibleIdpResultDto>> GetEligibleResultsForMentorAsync(CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var menteeIds = await _uow.MentorAssignments.AsNoTracking()
            .Where(m => m.MentorId == me && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))
            .Select(m => m.MenteeId)
            .ToListAsync(ct);

        if (menteeIds.Count == 0) return [];

        return await _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Employee)
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Include(r => r.DevelopmentPlan)
            .Where(r => menteeIds.Contains(r.Participant.EmployeeId)
                        && (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed)
                        && r.DevelopmentPlan == null)
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart)
            .Select(r => new EligibleIdpResultDto(
                r.Id, r.Participant.CycleId, r.Participant.Cycle.Name,
                r.Participant.EmployeeId, r.Participant.Employee.Code, r.Participant.Employee.FullName,
                r.FinalBox, r.RawBox == null))
            .ToListAsync(ct);
    }

    public async Task<PagedResult<DevelopmentPlanDto>> ListAsync(DevelopmentPlanStatus? status, int? page, int? pageSize, CancellationToken ct)
    {
        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var query = _uow.DevelopmentPlans.AsNoTracking()
            .Include(dp => dp.Result)!.ThenInclude(r => r.Participant).ThenInclude(pt => pt.Cycle)
            .Include(dp => dp.Employee)
            .Include(dp => dp.Mentor)
            .Include(dp => dp.Items).ThenInclude(i => i.LinkedGoal)
            .AsQueryable();

        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
        {
            var menteeIds = await _uow.MentorAssignments.AsNoTracking()
                .Where(m => m.MentorId == me && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))
                .Select(m => m.MenteeId)
                .ToListAsync(ct);

            query = query.Where(dp => dp.EmployeeId == me || menteeIds.Contains(dp.EmployeeId));
        }

        if (status.HasValue) query = query.Where(dp => dp.Status == status.Value);

        var total = await query.CountAsync(ct);
        var items = await query.OrderByDescending(dp => dp.CreatedAt).Skip((p - 1) * ps).Take(ps).ToListAsync(ct);

        var activeMentors = await _uow.MentorAssignments.AsNoTracking()
            .Where(m => m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))
            .ToDictionaryAsync(m => m.MenteeId, m => m.MentorId, ct);

        return new PagedResult<DevelopmentPlanDto>(
            items.Select(dp => Map(dp, me, activeMentors.GetValueOrDefault(dp.EmployeeId) == me)).ToList(),
            p, ps, total);
    }

    public async Task<DevelopmentPlanDto> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var dp = await LoadPlanAsync(id, ct);
        var isCurrentMentor = await IsCurrentMentorOfAsync(me, dp.EmployeeId, today, ct);
        var isOwner = dp.EmployeeId == me;

        if (!isOwner && !isCurrentMentor && !_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        return Map(dp, me, isCurrentMentor);
    }

    public async Task<DevelopmentPlanDto> CreateFromResultAsync(Guid resultId, CreateDevelopmentPlanRequest req, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var res = await _uow.AssessmentResults.Query()
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Include(r => r.Participant).ThenInclude(p => p.Employee)
            .Include(r => r.DevelopmentPlan)
            .FirstOrDefaultAsync(r => r.Id == resultId, ct)
            ?? throw AppException.NotFound("RESULT_NOT_FOUND", "Không tìm thấy kết quả đánh giá.");

        if (res.Participant.Cycle.Status != CycleStatus.Published && res.Participant.Cycle.Status != CycleStatus.Closed)
            throw AppException.Conflict("CYCLE_NOT_PUBLISHED", "Chỉ có thể tạo IDP từ kết quả của kỳ đánh giá đã công bố.");

        if (!await IsCurrentMentorOfAsync(me, res.Participant.EmployeeId, today, ct))
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại của nhân sự được tạo kế hoạch phát triển (IDP).");

        if (res.DevelopmentPlan is not null)
            throw AppException.Conflict("DUPLICATE_IDP", "Kết quả đánh giá này đã có kế hoạch phát triển (IDP).");

        ValidatePlanInput(req.Title, req.DueOn, req.Items);

        var plan = new DevelopmentPlan
        {
            ResultId = res.Id,
            EmployeeId = res.Participant.EmployeeId,
            MentorId = me,
            Title = req.Title.Trim(),
            Status = DevelopmentPlanStatus.Draft,
            DueOn = req.DueOn
        };

        foreach (var item in req.Items)
        {
            plan.Items.Add(new DevelopmentPlanItem
            {
                CompetencyType = item.CompetencyType,
                Competency = item.Competency!.Trim(),
                CurrentLevel = item.CurrentLevel,
                TargetLevel = item.TargetLevel,
                Title = item.Title.Trim(),
                SuccessCriteria = item.SuccessCriteria.Trim(),
                DueOn = item.DueOn
            });
        }

        _uow.DevelopmentPlans.Add(plan);
        _audit.Add(me, "IDP_CREATE", "DevelopmentPlan", plan.Id.ToString(),
            after: new { plan.ResultId, plan.EmployeeId, plan.Title, ItemCount = plan.Items.Count });
        await _uow.SaveChangesAsync(ct);

        return await GetByIdAsync(plan.Id, ct);
    }

    public async Task<DevelopmentPlanDto> UpdateDraftAsync(Guid id, UpdateDevelopmentPlanRequest req, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var plan = await LoadPlanAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(plan.RowVersion, ifMatch);

        if (plan.Status != DevelopmentPlanStatus.Draft)
            throw AppException.Conflict("PLAN_NOT_DRAFT", "Chỉ có thể chỉnh sửa IDP ở trạng thái Nháp (Draft).");

        if (!await IsCurrentMentorOfAsync(me, plan.EmployeeId, today, ct))
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại được chỉnh sửa IDP.");

        ValidatePlanInput(req.Title, req.DueOn, req.Items);

        plan.Title = req.Title.Trim();
        plan.DueOn = req.DueOn;
        plan.MentorId = me;

        foreach (var oldItem in plan.Items.ToList())
        {
            _uow.DevelopmentPlanItems.Remove(oldItem);
        }

        foreach (var item in req.Items)
        {
            _uow.DevelopmentPlanItems.Add(new DevelopmentPlanItem
            {
                PlanId = plan.Id,
                CompetencyType = item.CompetencyType,
                Competency = item.Competency!.Trim(),
                CurrentLevel = item.CurrentLevel,
                TargetLevel = item.TargetLevel,
                Title = item.Title.Trim(),
                SuccessCriteria = item.SuccessCriteria.Trim(),
                DueOn = item.DueOn
            });
        }

        _audit.Add(me, "IDP_UPDATE", "DevelopmentPlan", plan.Id.ToString(), after: new { plan.Title, plan.DueOn });
        await _uow.SaveChangesAsync(ct);

        return await GetByIdAsync(plan.Id, ct);
    }

    public async Task<DevelopmentPlanDto> ActivateAsync(Guid id, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        await _uow.ExecuteInSerializableTransactionAsync(async ct => {

            var plan = await LoadPlanAsync(id, ct);
            RowVersionHelper.VerifyIfMatch(plan.RowVersion, ifMatch);

            if (plan.EmployeeId != me)
                throw AppException.Forbidden("OWNER_REQUIRED", "Chỉ nhân sự sở hữu IDP được xác nhận kích hoạt kế hoạch.");

            if (plan.Status != DevelopmentPlanStatus.Draft)
                throw AppException.Conflict("PLAN_NOT_DRAFT", "Chỉ có thể kích hoạt IDP ở trạng thái Nháp (Draft).");

            if (plan.Items.Count == 0)
                throw AppException.Unprocessable("EMPTY_PLAN_ITEMS", "Kế hoạch IDP cần tối thiểu 1 hạng mục.");

            foreach (var item in plan.Items)
            {
                if (item.LinkedGoal is not null) continue;
                item.ConfirmedByEmployee = true;

                _uow.DevelopmentGoals.Add(new DevelopmentGoal
                {
                    EmployeeId = plan.EmployeeId,
                    CreatedById = plan.MentorId,
                    CompetencyType = item.CompetencyType,
                    Competency = item.Competency,
                    CurrentLevel = item.CurrentLevel,
                    TargetLevel = item.TargetLevel,
                    Title = item.Title,
                    Description = $"Mục tiêu phát triển từ IDP: {plan.Title}",
                    SuccessCriteria = item.SuccessCriteria,
                    StartOn = today,
                    DueOn = item.DueOn >= today ? item.DueOn : today,
                    Progress = 0,
                    Status = GoalStatus.InProgress,
                    PlanItemId = item.Id
                });
            }

            plan.Status = DevelopmentPlanStatus.Active;
            _audit.Add(me, "IDP_ACTIVATE", "DevelopmentPlan", plan.Id.ToString(),
                before: new { Status = "Draft" }, after: new { Status = "Active" });
            await _uow.SaveChangesAsync(ct);
                    });

        return await GetByIdAsync(id, ct);
    }

    public async Task<DevelopmentPlanDto> CancelDraftAsync(Guid id, CancelPlanRequest req, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do hủy IDP.");

        var plan = await LoadPlanAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(plan.RowVersion, ifMatch);

        if (plan.Status != DevelopmentPlanStatus.Draft)
            throw AppException.Conflict("PLAN_NOT_DRAFT", "Chỉ có thể hủy IDP khi đang ở trạng thái Nháp (Draft).");

        if (!await IsCurrentMentorOfAsync(me, plan.EmployeeId, today, ct))
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại được hủy bản nháp IDP.");

        plan.Status = DevelopmentPlanStatus.Cancelled;
        plan.CancelReason = req.Reason.Trim();
        _audit.Add(me, "IDP_CANCEL", "DevelopmentPlan", plan.Id.ToString(),
            before: new { Status = "Draft" }, after: new { Status = "Cancelled" }, reason: plan.CancelReason);
        await _uow.SaveChangesAsync(ct);

        return await GetByIdAsync(plan.Id, ct);
    }

    public async Task<DevelopmentPlanDto> AddReplacementItemAsync(Guid planId, AddReplacementItemRequest req, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var plan = await LoadPlanAsync(planId, ct);
        if (plan.Status != DevelopmentPlanStatus.NeedsAttention)
            throw AppException.Conflict("PLAN_NOT_NEEDS_ATTENTION", "Chỉ có thể thêm hạng mục thay thế khi IDP ở trạng thái Cần chú ý (NeedsAttention).");

        if (!await IsCurrentMentorOfAsync(me, plan.EmployeeId, today, ct))
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại được thêm hạng mục thay thế.");

        var oldItem = plan.Items.FirstOrDefault(i => i.Id == req.ReplacedItemId)
            ?? throw AppException.NotFound("PLAN_ITEM_NOT_FOUND", "Không tìm thấy hạng mục cũ.");

        if (oldItem.LinkedGoal?.Status != GoalStatus.Cancelled)
            throw AppException.Conflict("GOAL_NOT_CANCELLED", "Chỉ có thể thay thế hạng mục có mục tiêu liên kết đã bị hủy.");

        if (string.IsNullOrWhiteSpace(req.Title) || string.IsNullOrWhiteSpace(req.SuccessCriteria))
            throw AppException.Validation("title", "Tiêu đề và tiêu chí hoàn thành là bắt buộc.");
        var replacementCompetency = CompetencyRules.Validate(req.CompetencyType, req.Competency, req.CurrentLevel, req.TargetLevel);

        var replacement = new DevelopmentPlanItem
        {
            PlanId = plan.Id,
            CompetencyType = req.CompetencyType,
            Competency = replacementCompetency,
            CurrentLevel = req.CurrentLevel,
            TargetLevel = req.TargetLevel,
            Title = req.Title.Trim(),
            SuccessCriteria = req.SuccessCriteria.Trim(),
            DueOn = req.DueOn,
            IsReplacement = true,
            ReplacedItemId = oldItem.Id,
            ConfirmedByEmployee = false
        };

        _uow.DevelopmentPlanItems.Add(replacement);
        _audit.Add(me, "IDP_ADD_REPLACEMENT_ITEM", "DevelopmentPlan", plan.Id.ToString(),
            after: new { replacement.Title, replacement.ReplacedItemId });
        await _uow.SaveChangesAsync(ct);

        return await GetByIdAsync(plan.Id, ct);
    }

    public async Task<DevelopmentPlanDto> ConfirmReplacementItemAsync(Guid planId, Guid itemId, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var plan = await LoadPlanAsync(planId, ct);
        if (plan.EmployeeId != me)
            throw AppException.Forbidden("OWNER_REQUIRED", "Chỉ nhân sự sở hữu IDP được xác nhận hạng mục thay thế.");

        var item = plan.Items.FirstOrDefault(i => i.Id == itemId && i.IsReplacement)
            ?? throw AppException.NotFound("REPLACEMENT_ITEM_NOT_FOUND", "Không tìm thấy hạng mục thay thế.");

        if (item.ConfirmedByEmployee || item.LinkedGoal is not null)
            throw AppException.Conflict("ALREADY_CONFIRMED", "Hạng mục thay thế này đã được xác nhận.");

        item.ConfirmedByEmployee = true;
        var newGoal = new DevelopmentGoal
        {
            EmployeeId = plan.EmployeeId,
            CreatedById = plan.MentorId,
            CompetencyType = item.CompetencyType,
            Competency = item.Competency,
            CurrentLevel = item.CurrentLevel,
            TargetLevel = item.TargetLevel,
            Title = item.Title,
            Description = $"Mục tiêu thay thế thuộc IDP: {plan.Title}",
            SuccessCriteria = item.SuccessCriteria,
            StartOn = today,
            DueOn = item.DueOn >= today ? item.DueOn : today,
            Progress = 0,
            Status = GoalStatus.InProgress,
            PlanItemId = item.Id
        };
        _uow.DevelopmentGoals.Add(newGoal);
        item.LinkedGoal = newGoal;

        // Re-evaluate plan status
        var replacedIds = plan.Items
            .Where(i => i.ReplacedItemId.HasValue && i.ConfirmedByEmployee)
            .Select(i => i.ReplacedItemId!.Value)
            .ToHashSet();

        var effectiveGoals = plan.Items
            .Where(i => !replacedIds.Contains(i.Id) && i.LinkedGoal is not null)
            .Select(i => i.LinkedGoal!)
            .ToList();

        if (!effectiveGoals.Any(g => g.Status == GoalStatus.Cancelled))
        {
            plan.Status = effectiveGoals.All(g => g.Status == GoalStatus.Completed)
                ? DevelopmentPlanStatus.Completed
                : DevelopmentPlanStatus.Active;
        }

        _audit.Add(me, "IDP_CONFIRM_REPLACEMENT_ITEM", "DevelopmentPlan", plan.Id.ToString(),
            after: new { itemId, plan.Status });
        await _uow.SaveChangesAsync(ct);

        return await GetByIdAsync(plan.Id, ct);
    }

    private async Task<DevelopmentPlan> LoadPlanAsync(Guid id, CancellationToken ct)
        => await _uow.DevelopmentPlans.Query()
            .Include(dp => dp.Result)!.ThenInclude(r => r.Participant).ThenInclude(pt => pt.Cycle)
            .Include(dp => dp.Employee)
            .Include(dp => dp.Mentor)
            .Include(dp => dp.Items).ThenInclude(i => i.LinkedGoal)
            .FirstOrDefaultAsync(dp => dp.Id == id, ct)
            ?? throw AppException.NotFound("PLAN_NOT_FOUND", "Không tìm thấy kế hoạch phát triển (IDP).");

    private async Task<bool> IsCurrentMentorOfAsync(Guid mentorId, Guid menteeId, DateOnly today, CancellationToken ct)
        => await _uow.MentorAssignments.Query().AnyAsync(
            m => m.MentorId == mentorId && m.MenteeId == menteeId && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today), ct);

    private static void ValidatePlanInput(string title, DateOnly dueOn, IReadOnlyList<PlanItemInput> items)
    {
        if (string.IsNullOrWhiteSpace(title) || title.Trim().Length > 200)
            throw AppException.Validation("title", "Tiêu đề IDP bắt buộc và tối đa 200 ký tự.");
        if (items is null || items.Count == 0)
            throw AppException.Validation("items", "IDP phải có tối thiểu 1 hạng mục phát triển.");
        foreach (var it in items)
        {
            if (string.IsNullOrWhiteSpace(it.Title) || it.Title.Trim().Length > 200)
                throw AppException.Validation("items", "Tiêu đề hạng mục IDP không hợp lệ.");
            if (string.IsNullOrWhiteSpace(it.SuccessCriteria) || it.SuccessCriteria.Trim().Length > 2000)
                throw AppException.Validation("items", "Tiêu chí hoàn thành hạng mục IDP không hợp lệ.");
            CompetencyRules.Validate(it.CompetencyType, it.Competency, it.CurrentLevel, it.TargetLevel, "items.");
        }
    }

    private static DevelopmentPlanDto Map(DevelopmentPlan dp, Guid currentEmpId, bool isCurrentMentor)
    {
        string? boxName = null;
        string? suggestion = null;
        if (dp.Result?.FinalBox.HasValue == true && DefaultTemplates.BoxDefinitions.TryGetValue(dp.Result.FinalBox.Value, out var def))
        {
            boxName = def.Name;
            suggestion = def.IdpSuggestion;
        }

        return new DevelopmentPlanDto(
            dp.Id, dp.ResultId, dp.Result?.Participant?.CycleId, dp.Result?.Participant?.Cycle?.Name,
            dp.Result?.FinalBox, boxName, suggestion,
            dp.EmployeeId, dp.Employee.Code, dp.Employee.FullName,
            dp.MentorId, dp.Mentor.FullName,
            dp.Title, dp.Status, dp.DueOn, dp.CancelReason,
            dp.Items.OrderBy(i => i.CreatedAt).Select(i => new DevelopmentPlanItemDto(
                i.Id, i.Title, i.SuccessCriteria, i.DueOn,
                i.IsReplacement, i.ReplacedItemId, i.ConfirmedByEmployee,
                i.LinkedGoal?.Id, i.LinkedGoal?.Status, i.LinkedGoal?.Progress,
                i.CompetencyType, i.Competency, i.CurrentLevel, i.TargetLevel)).ToList(),
            dp.EmployeeId == currentEmpId,
            isCurrentMentor,
            RowVersionHelper.ToBase64(dp.RowVersion),
            dp.CreatedAt,
            dp.StartOn,
            dp.CareerDirection,
            dp.Reason,
            dp.AttentionReason);
    }
}


