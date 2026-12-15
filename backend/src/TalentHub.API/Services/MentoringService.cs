using System.Data;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class MentoringService
{
    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IAuditService _audit;

    public MentoringService(IUnitOfWork uow, IClock clock, ICurrentUser currentUser, IAuditService audit)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _audit = audit;
    }

    public async Task<PagedResult<MentorAssignmentDto>> ListAsync(
        bool? activeOnly,
        Guid? mentorId,
        Guid? menteeId,
        int? page,
        int? pageSize,
        CancellationToken ct)
    {
        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var today = _clock.TodayVn;

        var query = _uow.MentorAssignments.AsNoTracking()
            .Include(m => m.Mentor).ThenInclude(e => e.MentorProfile)
            .Include(m => m.Mentee)
            .AsQueryable();

        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
        {
            var empId = _currentUser.EmployeeId;
            query = query.Where(m => m.MentorId == empId || m.MenteeId == empId);
        }

        if (activeOnly == true)
            query = query.Where(m => m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today));

        if (mentorId.HasValue)
            query = query.Where(m => m.MentorId == mentorId.Value);

        if (menteeId.HasValue)
            query = query.Where(m => m.MenteeId == menteeId.Value);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(m => m.StartOn)
            .Skip((p - 1) * ps)
            .Take(ps)
            .ToListAsync(ct);

        return new PagedResult<MentorAssignmentDto>(items.Select(m => Map(m, today)).ToList(), p, ps, total);
    }

    public async Task<IReadOnlyList<MyMenteeRowDto>> MyMenteesAsync(CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var assignments = await _uow.MentorAssignments.AsNoTracking()
            .Include(a => a.Mentee)
            .Where(a => a.MentorId == me && a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today))
            .OrderBy(a => a.Mentee.FullName)
            .ToListAsync(ct);
        var menteeIds = assignments.Select(a => a.MenteeId).ToList();

        var goals = await _uow.DevelopmentGoals.AsNoTracking()
            .Where(g => menteeIds.Contains(g.EmployeeId) && g.Status != GoalStatus.Cancelled)
            .OrderBy(g => g.DueOn)
            .ToListAsync(ct);
        var goalsByEmployee = goals.ToLookup(g => g.EmployeeId);

        var plans = await _uow.DevelopmentPlans.AsNoTracking()
            .Where(p => menteeIds.Contains(p.EmployeeId) && p.Status != DevelopmentPlanStatus.Cancelled
                        && p.CareerDirection != null && p.CareerDirection != "")
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new { p.EmployeeId, p.CareerDirection })
            .ToListAsync(ct);
        var directionByEmployee = plans.GroupBy(p => p.EmployeeId).ToDictionary(g => g.Key, g => g.First().CareerDirection);

        return assignments.Select(a =>
        {
            var list = goalsByEmployee[a.MenteeId].Select(g => new MentoringGoalBriefDto(
                g.Id, g.Title, g.StartOn, g.DueOn, g.Progress, g.Status, IsOverdue(g, today), g.Competency)).ToList();
            var completed = list.Count(g => g.Status == GoalStatus.Completed);
            var overdue = list.Count(g => g.IsOverdue);
            var status = list.Count == 0 ? "NoGoal" : overdue > 0 ? "Overdue" : completed == list.Count ? "Completed" : "InProgress";
            return new MyMenteeRowDto(a.Id, a.MenteeId, a.Mentee.FullName, a.Mentee.Title, a.Mentee.Grade,
                directionByEmployee.GetValueOrDefault(a.MenteeId), list.Count, completed, overdue, status, list);
        }).ToList();
    }

    private static bool IsOverdue(DevelopmentGoal g, DateOnly today)
        => today > g.DueOn && g.Status != GoalStatus.Completed && g.Status != GoalStatus.Cancelled;

    private static IReadOnlyList<string> SplitList(string? v) =>
        string.IsNullOrWhiteSpace(v) ? [] : v.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    public async Task<MentorAssignmentDetailDto> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var assignment = await _uow.MentorAssignments.AsNoTracking()
            .Include(m => m.Mentor).ThenInclude(e => e.MentorProfile)
            .Include(m => m.Mentee)
            .FirstOrDefaultAsync(m => m.Id == id, ct)
            ?? throw AppException.NotFound("MENTOR_ASSIGNMENT_NOT_FOUND", "Không tìm thấy phân công Mentor.");

        var empId = _currentUser.EmployeeId;
        var isParticipant = assignment.MentorId == empId || assignment.MenteeId == empId;
        if (!_currentUser.IsHrbp && !_currentUser.IsHead && !isParticipant)
            throw AppException.Forbidden();

        // D11: Mentor cũ (assignment đã kết thúc) chỉ được xem lịch sử thuộc thời gian mình phụ trách,
        // không xem trạng thái hiện tại của mục tiêu/IDP/năng lực hay dữ liệu phát sinh sau khi kết thúc.
        var assignmentActive = assignment.StartOn <= today && (assignment.EndExclusive == null || assignment.EndExclusive > today);
        if (assignment.MentorId == empId && !assignmentActive && !_currentUser.IsHrbp && !_currentUser.IsHead)
            return await BuildHistoricalViewAsync(assignment, today, ct);

        var goals = await _uow.DevelopmentGoals.AsNoTracking()
            .Where(g => g.EmployeeId == assignment.MenteeId)
            .OrderByDescending(g => g.CreatedAt)
            .Select(g => new MentoringGoalBriefDto(
                g.Id, g.Title, g.StartOn, g.DueOn, g.Progress, g.Status,
                today > g.DueOn && g.Status != GoalStatus.Completed && g.Status != GoalStatus.Cancelled, g.Competency))
            .ToListAsync(ct);

        // Spec Section 2: HRBP does not view private feedback content unless they are mentor/mentee or Head
        var canViewFeedbacks = _currentUser.IsHead || isParticipant;
        var isActive = assignment.StartOn <= today && (assignment.EndExclusive == null || assignment.EndExclusive > today);
        var canWriteFeedback = isActive && assignment.MentorId == empId;

        List<MentoringFeedbackBriefDto> feedbacks = [];
        if (canViewFeedbacks)
        {
            feedbacks = await _uow.Feedbacks.AsNoTracking()
                .Include(f => f.Author)
                .Include(f => f.Goal)
                .Where(f => f.MentorAssignmentId == id)
                .OrderByDescending(f => f.CreatedAt)
                .Select(f => new MentoringFeedbackBriefDto(
                    f.Id, f.GoalId, f.Goal != null ? f.Goal.Title : null,
                    f.AuthorId, f.Author.FullName, f.Content, f.CreatedAt))
                .ToListAsync(ct);
        }

        var mentee = assignment.Mentee;
        var overview = new MenteeOverviewDto(mentee.Title, mentee.Grade,
            SplitList(mentee.Skills), SplitList(mentee.Languages), SplitList(mentee.OtherSkills), SplitList(mentee.Certificates));

        var plans = await _uow.DevelopmentPlans.AsNoTracking()
            .Where(p => p.EmployeeId == assignment.MenteeId && p.Status != DevelopmentPlanStatus.Cancelled)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new MentoringPlanBriefDto(p.Id, p.Title, p.Status, p.CareerDirection, p.StartOn, p.DueOn))
            .ToListAsync(ct);

        // Chỉ kết quả đã công bố, không kèm điểm theo từng nguồn đánh giá.
        var resultRows = await _uow.AssessmentResults.AsNoTracking()
            .Where(r => r.Participant.EmployeeId == assignment.MenteeId
                        && (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart)
            .Select(r => new
            {
                r.Id, r.Participant.Cycle.Name, r.Participant.Cycle.ObservationStart,
                r.FinalPerformance, r.FinalPotential, r.FinalBox, r.Summary
            })
            .ToListAsync(ct);
        var results = resultRows.Select(r => new MentoringResultBriefDto(
            r.Id, r.Name, r.ObservationStart, r.FinalPerformance, r.FinalPotential, r.FinalBox,
            r.FinalBox.HasValue && DefaultTemplates.BoxDefinitions.TryGetValue(r.FinalBox.Value, out var def) ? def.Name : null,
            r.Summary)).ToList();

        return new MentorAssignmentDetailDto(
            Map(assignment, today),
            goals,
            feedbacks,
            canViewFeedbacks,
            canWriteFeedback,
            overview, plans, results);
    }

    /// <summary>
    /// Chế độ lịch sử cho Mentor cũ. Hệ thống không lưu snapshot trạng thái/tiến độ/năng lực theo thời điểm,
    /// nên chỉ trả các sự kiện có dấu thời gian được lưu thật và nằm trong [StartOn, EndExclusive) của phân công.
    /// </summary>
    private async Task<MentorAssignmentDetailDto> BuildHistoricalViewAsync(MentorAssignment assignment, DateOnly today, CancellationToken ct)
    {
        var start = assignment.StartOn;
        var endExclusive = assignment.EndExclusive ?? DateOnly.MaxValue;
        bool InWindow(DateTime t)
        {
            var d = DateOnly.FromDateTime(t.AddHours(7)); // giờ Việt Nam
            return d >= start && d < endExclusive;
        }

        var events = new List<MentoringHistoryEventDto>();

        var goals = await _uow.DevelopmentGoals.AsNoTracking()
            .Where(g => g.EmployeeId == assignment.MenteeId)
            .Select(g => new { g.Id, g.Title, g.CreatedAt, g.SubmittedForAcceptanceAt, g.CompletedAt, g.CancelledAt })
            .ToListAsync(ct);
        foreach (var g in goals)
        {
            if (InWindow(g.CreatedAt)) events.Add(new("GoalCreated", g.CreatedAt, g.Title));
            if (g.SubmittedForAcceptanceAt is { } s && InWindow(s)) events.Add(new("GoalSubmitted", s, g.Title));
            if (g.CompletedAt is { } c && InWindow(c)) events.Add(new("GoalCompleted", c, g.Title));
            if (g.CancelledAt is { } x && InWindow(x)) events.Add(new("GoalCancelled", x, g.Title));
        }

        var goalTitles = goals.ToDictionary(g => g.Id, g => g.Title);
        var goalIds = goalTitles.Keys.ToList();
        var updates = await _uow.GoalUpdates.AsNoTracking()
            .Where(u => goalIds.Contains(u.GoalId))
            .Select(u => new { u.GoalId, u.CreatedAt, u.Progress, u.Note })
            .ToListAsync(ct);
        foreach (var u in updates.Where(u => InWindow(u.CreatedAt)))
            events.Add(new("GoalProgress", u.CreatedAt, goalTitles[u.GoalId],
                string.IsNullOrWhiteSpace(u.Note) ? $"{u.Progress}%" : $"{u.Progress}% – {u.Note}"));

        var plans = await _uow.DevelopmentPlans.AsNoTracking()
            .Where(p => p.EmployeeId == assignment.MenteeId)
            .Select(p => new { p.Title, p.CreatedAt, p.ActivatedAt, p.CompletedAt, p.CancelledAt })
            .ToListAsync(ct);
        foreach (var p in plans)
        {
            if (InWindow(p.CreatedAt)) events.Add(new("PlanCreated", p.CreatedAt, p.Title));
            if (p.ActivatedAt is { } a && InWindow(a)) events.Add(new("PlanActivated", a, p.Title));
            if (p.CompletedAt is { } c && InWindow(c)) events.Add(new("PlanCompleted", c, p.Title));
            if (p.CancelledAt is { } x && InWindow(x)) events.Add(new("PlanCancelled", x, p.Title));
        }

        // Phản hồi thuộc chính phân công này (chỉ ghi được khi phân công còn hiệu lực nên luôn nằm trong cửa sổ).
        var feedbacks = await _uow.Feedbacks.AsNoTracking()
            .Include(f => f.Author)
            .Include(f => f.Goal)
            .Where(f => f.MentorAssignmentId == assignment.Id)
            .OrderByDescending(f => f.CreatedAt)
            .Select(f => new MentoringFeedbackBriefDto(
                f.Id, f.GoalId, f.Goal != null ? f.Goal.Title : null,
                f.AuthorId, f.Author.FullName, f.Content, f.CreatedAt))
            .ToListAsync(ct);

        // Kết quả đã đóng băng sau công bố: chỉ kỳ được công bố trong cửa sổ, không kèm điểm theo từng nguồn.
        var published = await _uow.AssessmentResults.AsNoTracking()
            .Where(r => r.Participant.EmployeeId == assignment.MenteeId
                        && (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed)
                        && r.Participant.Cycle.PublishedAt != null)
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart)
            .Select(r => new
            {
                r.Id, r.Participant.Cycle.Name, r.Participant.Cycle.ObservationStart, r.Participant.Cycle.PublishedAt,
                r.FinalPerformance, r.FinalPotential, r.FinalBox, r.Summary
            })
            .ToListAsync(ct);
        var results = published.Where(r => InWindow(r.PublishedAt!.Value))
            .Select(r => new MentoringResultBriefDto(
                r.Id, r.Name, r.ObservationStart, r.FinalPerformance, r.FinalPotential, r.FinalBox,
                r.FinalBox.HasValue && DefaultTemplates.BoxDefinitions.TryGetValue(r.FinalBox.Value, out var def) ? def.Name : null,
                r.Summary)).ToList();

        var mentee = assignment.Mentee;
        return new MentorAssignmentDetailDto(
            Map(assignment, today),
            [],
            feedbacks,
            CanViewFeedbacks: true,
            CanWriteFeedback: false,
            Overview: new MenteeOverviewDto(mentee.Title, mentee.Grade, [], [], [], []),
            Plans: [],
            Results: results,
            IsHistoricalView: true,
            History: events.OrderByDescending(e => e.At).ToList());
    }

    public async Task<MentorAssignmentDto> CreateAsync(CreateMentorAssignmentRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phân công Mentor.");

        if (req.MentorId == req.MenteeId)
            throw AppException.Validation("mentorId", "Nhân sự không thể tự làm Mentor cho chính mình.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do phân công Mentor.");

        var endExclusive = PaginationHelper.InclusiveEndToExclusive(req.EndOn);
        if (endExclusive.HasValue && endExclusive.Value <= req.StartOn)
            throw AppException.Validation("endOn", "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct => {

            var mentor = await _uow.Employees.Query().Include(e => e.MentorProfile).FirstOrDefaultAsync(e => e.Id == req.MentorId, ct)
                ?? throw AppException.NotFound("MENTOR_NOT_FOUND", "Không tìm thấy Mentor.");
            EnsureRegisteredMentor(mentor, "mentorId");
            var mentee = await _uow.Employees.Query().FirstOrDefaultAsync(e => e.Id == req.MenteeId, ct)
                ?? throw AppException.NotFound("MENTEE_NOT_FOUND", "Không tìm thấy Mentee.");

            if (mentor.Status != EmployeeStatus.Active)
                throw AppException.Conflict("MENTOR_INACTIVE", "Mentor phải đang ở trạng thái hoạt động.");
            if (mentee.Status != EmployeeStatus.Active)
                throw AppException.Conflict("MENTEE_INACTIVE", "Mentee phải đang ở trạng thái hoạt động.");

            if (req.StartOn < mentor.JoinedOn || req.StartOn < mentee.JoinedOn)
                throw AppException.Validation("startOn", "Ngày bắt đầu mentoring không thể trước ngày vào làm của Mentor hoặc Mentee.");

            await EnsureNoMenteeOverlapAndNoCycleAsync(req.MentorId, req.MenteeId, req.StartOn, endExclusive, null, ct);
            await EnsureMentorCapacityAsync(mentor, req.StartOn, endExclusive, null, "mentorId", ct);

            var assignment = new MentorAssignment
            {
                MentorId = req.MentorId,
                MenteeId = req.MenteeId,
                StartOn = req.StartOn,
                EndExclusive = endExclusive,
                Reason = req.Reason.Trim()
            };

            _uow.MentorAssignments.Add(assignment);
            _audit.Add(_currentUser.EmployeeId, "MENTOR_ASSIGNMENT_CREATE", "MentorAssignment", assignment.Id.ToString(),
                after: new { req.MentorId, req.MenteeId, req.StartOn, endExclusive }, reason: assignment.Reason);
            await _uow.SaveChangesAsync(ct);
            
            assignment.Mentor = mentor;
            assignment.Mentee = mentee;
            return Map(assignment, _clock.TodayVn);
        }, ct);
    }

    public async Task<MentorAssignmentDto> ReplaceAsync(Guid id, ReplaceMentorRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được thay đổi Mentor.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do thay đổi Mentor.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct => {

            var old = await _uow.MentorAssignments.Query()
                .Include(m => m.Mentor).ThenInclude(e => e.MentorProfile)
                .Include(m => m.Mentee)
                .FirstOrDefaultAsync(m => m.Id == id, ct)
                ?? throw AppException.NotFound("MENTOR_ASSIGNMENT_NOT_FOUND", "Không tìm thấy phân công Mentor.");

            RowVersionHelper.VerifyIfMatch(old.RowVersion, ifMatch);

            if (req.NewMentorId == old.MenteeId)
                throw AppException.Validation("newMentorId", "Nhân sự không thể tự làm Mentor cho chính mình.");
            if (req.NewMentorId == old.MentorId)
                throw AppException.Conflict("SAME_MENTOR", "Mentor mới trùng với Mentor hiện tại.");

            var newMentor = await _uow.Employees.Query().Include(e => e.MentorProfile).FirstOrDefaultAsync(e => e.Id == req.NewMentorId, ct)
                ?? throw AppException.NotFound("MENTOR_NOT_FOUND", "Không tìm thấy Mentor mới.");
            EnsureRegisteredMentor(newMentor, "newMentorId");

            if (newMentor.Status != EmployeeStatus.Active)
                throw AppException.Conflict("MENTOR_INACTIVE", "Mentor mới phải đang ở trạng thái hoạt động.");

            if (req.EffectiveOn <= old.StartOn)
                throw AppException.Validation("effectiveOn", "Ngày hiệu lực thay thế phải sau ngày bắt đầu phân công cũ.");

            if (old.EndExclusive.HasValue && req.EffectiveOn >= old.EndExclusive.Value)
                throw AppException.Validation("effectiveOn", "Ngày hiệu lực vượt quá ngày kết thúc phân công cũ.");

            if (req.EffectiveOn < newMentor.JoinedOn)
                throw AppException.Validation("effectiveOn", "Ngày hiệu lực không thể trước ngày vào làm của Mentor mới.");

            var inheritedEnd = old.EndExclusive;
            old.EndExclusive = req.EffectiveOn;
            old.EndReason = $"Thay thế bởi {newMentor.FullName}: {req.Reason.Trim()}";

            await EnsureNoMenteeOverlapAndNoCycleAsync(req.NewMentorId, old.MenteeId, req.EffectiveOn, inheritedEnd, old.Id, ct);
            await EnsureMentorCapacityAsync(newMentor, req.EffectiveOn, inheritedEnd, old.Id, "newMentorId", ct);

            var replacement = new MentorAssignment
            {
                MentorId = req.NewMentorId,
                MenteeId = old.MenteeId,
                StartOn = req.EffectiveOn,
                EndExclusive = inheritedEnd,
                Reason = req.Reason.Trim()
            };

            _uow.MentorAssignments.Add(replacement);

            // Also update MentorId on any active/draft DevelopmentPlans for this employee so current mentor manages them
            var openPlans = await _uow.DevelopmentPlans.Query()
                .Where(p => p.EmployeeId == old.MenteeId &&
                            (p.Status == DevelopmentPlanStatus.Draft || p.Status == DevelopmentPlanStatus.Active || p.Status == DevelopmentPlanStatus.NeedsAttention))
                .ToListAsync(ct);
            foreach (var plan in openPlans)
            {
                plan.MentorId = req.NewMentorId;
            }

            _audit.Add(_currentUser.EmployeeId, "MENTOR_ASSIGNMENT_REPLACE", "MentorAssignment", replacement.Id.ToString(),
                before: new { OldAssignmentId = old.Id, OldMentorId = old.MentorId },
                after: new { NewMentorId = req.NewMentorId, old.MenteeId, req.EffectiveOn, inheritedEnd },
                reason: req.Reason.Trim());
            await _uow.SaveChangesAsync(ct);
            
            replacement.Mentor = newMentor;
            replacement.Mentee = old.Mentee;
            return Map(replacement, _clock.TodayVn);
        }, ct);
    }

    public async Task<MentorAssignmentDto> EndAsync(Guid id, EndMentorAssignmentRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được kết thúc phân công Mentor.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do kết thúc.");

        var assignment = await _uow.MentorAssignments.Query()
            .Include(m => m.Mentor).ThenInclude(e => e.MentorProfile)
            .Include(m => m.Mentee)
            .FirstOrDefaultAsync(m => m.Id == id, ct)
            ?? throw AppException.NotFound("MENTOR_ASSIGNMENT_NOT_FOUND", "Không tìm thấy phân công Mentor.");

        RowVersionHelper.VerifyIfMatch(assignment.RowVersion, ifMatch);

        var newEndExclusive = req.EndOn.AddDays(1);
        if (newEndExclusive <= assignment.StartOn)
            throw AppException.Validation("endOn", "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");

        assignment.EndExclusive = newEndExclusive;
        assignment.EndReason = req.Reason.Trim();

        _audit.Add(_currentUser.EmployeeId, "MENTOR_ASSIGNMENT_END", "MentorAssignment", assignment.Id.ToString(),
            after: new { assignment.EndExclusive }, reason: assignment.EndReason);
        await _uow.SaveChangesAsync(ct);

        return Map(assignment, _clock.TodayVn);
    }

    /// <summary>Bước 1 bắt buộc: chỉ nhân sự đã được đăng ký làm Mentor (và đang hoạt động) mới được nhận Mentee.</summary>
    private static void EnsureRegisteredMentor(Employee mentor, string field)
    {
        if (mentor.MentorProfile is null || !mentor.MentorProfile.IsActive)
            throw new AppException(409, "MENTOR_NOT_REGISTERED",
                $"{mentor.FullName} chưa được đăng ký làm Mentor. Hãy thêm vào Danh sách Mentor trước khi phân công.",
                new Dictionary<string, string[]> { [field] = ["Nhân sự chưa được đăng ký làm Mentor."] });
    }

    /// <summary>Mentor không được nhận quá số Mentee tối đa đã đăng ký trong cùng khoảng thời gian.</summary>
    private async Task EnsureMentorCapacityAsync(Employee mentor, DateOnly startOn, DateOnly? endExclusive, Guid? excludeId, string field, CancellationToken ct)
    {
        var max = mentor.MentorProfile!.MaxMentees;
        var bEnd = endExclusive ?? DateOnly.MaxValue;
        var overlapping = await _uow.MentorAssignments.AsNoTracking()
            .Where(a => a.MentorId == mentor.Id && a.Id != excludeId && a.StartOn < bEnd && (a.EndExclusive == null || a.EndExclusive > startOn))
            .Select(a => new { a.StartOn, a.EndExclusive })
            .ToListAsync(ct);

        // Đếm số Mentee đồng thời lớn nhất trong khoảng [startOn, endExclusive) — tại mỗi mốc bắt đầu.
        var checkpoints = overlapping.Select(a => a.StartOn).Where(d => d > startOn).Append(startOn);
        var peak = checkpoints.Max(d => overlapping.Count(a => a.StartOn <= d && (a.EndExclusive ?? DateOnly.MaxValue) > d));
        if (peak >= max)
            throw new AppException(409, "MENTOR_AT_CAPACITY",
                $"{mentor.FullName} đã đủ {max} Mentee trong khoảng thời gian này. Hãy chọn Mentor khác hoặc tăng số Mentee tối đa.",
                new Dictionary<string, string[]> { [field] = ["Mentor đã đủ số Mentee tối đa."] });
    }

    private async Task EnsureNoMenteeOverlapAndNoCycleAsync(
        Guid mentorId,
        Guid menteeId,
        DateOnly startOn,
        DateOnly? endExclusive,
        Guid? excludeId,
        CancellationToken ct)
    {
        var all = await _uow.MentorAssignments.AsNoTracking().ToListAsync(ct);
        var bEnd = endExclusive ?? DateOnly.MaxValue;

        var overlapping = all
            .Where(a => a.Id != excludeId && a.StartOn < bEnd && startOn < (a.EndExclusive ?? DateOnly.MaxValue))
            .ToList();

        // 1. One mentor per mentee on any overlapping date
        if (overlapping.Any(a => a.MenteeId == menteeId))
            throw AppException.Conflict("MENTEE_OVERLAP", "Nhân sự đã có Mentor trong khoảng thời gian này.");

        // 2. Reject cycles in mentoring graph (e.g. A -> B -> A) on overlapping interval
        // Build directed adjacency: mentor -> mentee
        var adj = new Dictionary<Guid, List<Guid>>();
        foreach (var e in overlapping)
        {
            if (!adj.TryGetValue(e.MentorId, out var list))
            {
                list = [];
                adj[e.MentorId] = list;
            }
            list.Add(e.MenteeId);
        }

        // Check if mentorId is reachable from menteeId (adding mentorId -> menteeId would close a cycle)
        var visited = new HashSet<Guid>();
        var queue = new Queue<Guid>();
        queue.Enqueue(menteeId);
        visited.Add(menteeId);

        while (queue.Count > 0)
        {
            var cur = queue.Dequeue();
            if (cur == mentorId)
                throw AppException.Conflict("MENTORING_CYCLE_DETECTED", "Không thể phân công tạo thành vòng lặp mentoring (A → B → A).");

            if (adj.TryGetValue(cur, out var nexts))
            {
                foreach (var n in nexts)
                {
                    if (visited.Add(n)) queue.Enqueue(n);
                }
            }
        }
    }

    private static MentorAssignmentDto Map(MentorAssignment m, DateOnly today) => new(
        m.Id, m.MentorId, m.Mentor.Code, m.Mentor.FullName,
        m.MenteeId, m.Mentee.Code, m.Mentee.FullName, m.Mentee.Grade,
        m.StartOn, PaginationHelper.ExclusiveEndToInclusive(m.EndExclusive),
        m.Reason, m.EndReason,
        m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today),
        RowVersionHelper.ToBase64(m.RowVersion), m.CreatedAt,
        m.Mentor.MentorProfile?.FocusArea, m.Mentor.MentorProfile?.Expertise);
}


