using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class ReportingService
{
    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;

    public ReportingService(IUnitOfWork uow, IClock clock, ICurrentUser currentUser)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
    }

    public async Task<DevelopmentOverviewDto> GetDevelopmentOverviewAsync(Guid? cycleId, CancellationToken ct)
    {
        if (!_currentUser.IsHead)
            throw AppException.Forbidden();

        var today = _clock.TodayVn;
        var employees = await _uow.Employees.AsNoTracking().Where(e => e.Status == EmployeeStatus.Active)
            .OrderBy(e => e.Code).Select(e => new { e.Id, e.FullName, e.Grade }).ToListAsync(ct);
        var planEmployees = (await _uow.DevelopmentPlans.AsNoTracking()
            .Where(p => p.Employee.Status == EmployeeStatus.Active && p.Status != DevelopmentPlanStatus.Cancelled)
            .Select(p => p.EmployeeId).Distinct().ToListAsync(ct)).ToHashSet();
        var mentees = (await _uow.MentorAssignments.AsNoTracking()
            .Where(m => m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))
            .Select(m => m.MenteeId).Distinct().ToListAsync(ct)).ToHashSet();
        var goals = await _uow.DevelopmentGoals.AsNoTracking()
            .Where(g => g.Employee.Status == EmployeeStatus.Active && g.StartOn <= today &&
                g.Status != GoalStatus.Draft && g.Status != GoalStatus.Cancelled)
            .Select(g => new { g.Id, g.EmployeeId, g.Employee.Grade, g.PlanItemId, g.Status, g.Progress, g.DueOn })
            .ToListAsync(ct);
        var overdue = goals.Where(g => g.Status != GoalStatus.Completed && g.DueOn < today).ToLookup(g => g.EmployeeId);
        var progress = goals.Where(g => g.PlanItemId != null).GroupBy(g => g.Grade)
            .OrderByDescending(g => g.Count()).ThenBy(g => g.Key)
            .Select(g => new DevelopmentProgressDto(g.Key, g.Count(), g.Average(goal => (decimal)goal.Progress)))
            .ToList();

        var cycles = await _uow.AssessmentCycles.AsNoTracking().Where(c => c.Status != CycleStatus.Cancelled)
            .OrderByDescending(c => c.ObservationStart).ThenBy(c => c.Id)
            .Select(c => new { c.Id, c.Name, c.Status }).ToListAsync(ct);
        var selectedIndex = cycleId.HasValue ? cycles.FindIndex(c => c.Id == cycleId.Value) : 0;
        var relevantCycles = cycles.Skip(Math.Max(0, selectedIndex)).Where(c =>
            c.Status is CycleStatus.Reviewing or CycleStatus.Approved or CycleStatus.Published or CycleStatus.Closed)
            .Take(3).ToList();
        var decliningPerformance = new HashSet<Guid>();
        var movements = new int[3];
        string? previousCycleName = null;
        if (relevantCycles.Count > 1 && relevantCycles[0].Id == (cycleId ?? cycles.FirstOrDefault()?.Id))
        {
            previousCycleName = relevantCycles[1].Name;
            var ids = relevantCycles.Select(c => c.Id).ToArray();
            var scores = await _uow.AssessmentResults.AsNoTracking()
                .Where(r => ids.Contains(r.Participant.CycleId) && r.FinalBox != null &&
                    r.FinalPerformance != null && r.FinalPotential != null &&
                    // A3: trừ kết quả của chính người xem khi kỳ chưa công bố
                    (r.Participant.EmployeeId != _currentUser.EmployeeId ||
                     r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
                .Select(r => new { r.Participant.CycleId, r.Participant.EmployeeId,
                    Performance = r.FinalPerformance!.Value, Potential = r.FinalPotential!.Value })
                .ToListAsync(ct);
            foreach (var history in scores.GroupBy(r => r.EmployeeId))
            {
                var current = history.FirstOrDefault(r => r.CycleId == ids[0]);
                var previous = history.FirstOrDefault(r => r.CycleId == ids[1]);
                if (current == null || previous == null) continue;
                var change = current.Performance + current.Potential - previous.Performance - previous.Potential;
                movements[change > 0 ? 0 : change < 0 ? 2 : 1]++;
                var earlier = ids.Length > 2 ? history.FirstOrDefault(r => r.CycleId == ids[2]) : null;
                if (earlier != null && current.Performance < previous.Performance && previous.Performance < earlier.Performance)
                    decliningPerformance.Add(history.Key);
            }
        }

        var attention = new List<DevelopmentAttentionDto>();
        var included = new HashSet<Guid>();
        var issues = new (string Reason, IEnumerable<Guid> Ids)[]
        {
            ("DecliningPerformance", employees.Where(e => decliningPerformance.Contains(e.Id)).Select(e => e.Id)),
            ("MissingPlan", employees.Where(e => !planEmployees.Contains(e.Id)).Select(e => e.Id)),
            ("OverdueGoals", overdue.OrderByDescending(g => g.Count()).ThenBy(g => g.Key).Select(g => g.Key)),
            ("MissingMentor", employees.Where(e => !mentees.Contains(e.Id)).Select(e => e.Id))
        };
        var employeeById = employees.ToDictionary(e => e.Id);
        foreach (var (reason, ids) in issues)
        {
            var id = ids.FirstOrDefault(candidate => !included.Contains(candidate));
            if (!employeeById.TryGetValue(id, out var employee)) continue;
            included.Add(id);
            var isOverdue = reason == "OverdueGoals";
            var goalId = isOverdue ? overdue[id].OrderBy(g => g.DueOn).ThenBy(g => g.Id).First().Id : (Guid?)null;
            attention.Add(new(id, employee.FullName, employee.Grade, reason, isOverdue ? overdue[id].Count() : 1, goalId));
        }

        return new(employees.Count, planEmployees.Count, employees.Count(e => !mentees.Contains(e.Id)),
            goals.Count, goals.Count(g => g.Status == GoalStatus.Completed), overdue.Sum(g => g.Count()),
            progress, attention, previousCycleName, movements[0], movements[1], movements[2]);
    }

    public async Task<DashboardDto> GetDashboardAsync(Guid? cycleId, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var myTasks = await _uow.AssessmentTasks.AsNoTracking()
            .Include(t => t.Participant).ThenInclude(p => p.Employee)
            .Include(t => t.Participant).ThenInclude(p => p.Cycle)
            .Where(t => t.EvaluatorId == me
                        && (t.Status == AssessmentTaskStatus.Pending || t.Status == AssessmentTaskStatus.Draft)
                        && t.Participant.Cycle.Status == CycleStatus.Open)
            .OrderBy(t => t.Participant.Cycle.SubmissionEndExclusive)
            .Take(8)
            .ToListAsync(ct);

        var myGoals = await _uow.DevelopmentGoals.AsNoTracking()
            .Where(g => g.EmployeeId == me && g.Status != GoalStatus.Completed && g.Status != GoalStatus.Cancelled)
            .OrderBy(g => g.DueOn)
            .ToListAsync(ct);

        var myPublished = await _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Where(r => r.Participant.EmployeeId == me
                        && (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart)
            .ToListAsync(ct);

        var activePlansCount = await _uow.DevelopmentPlans.Query().CountAsync(
            p => p.EmployeeId == me && (p.Status == DevelopmentPlanStatus.Draft || p.Status == DevelopmentPlanStatus.Active || p.Status == DevelopmentPlanStatus.NeedsAttention), ct);

        int? totalActiveEmployees = null;
        int? activeProjectsCount = null;
        string? activeCycleName = null;
        CycleStatus? activeCycleStatus = null;
        Guid? activeCycleId = null;
        int? activeCycleSubmittedTasks = null;
        int? activeCycleTotalTasks = null;
        int? projectsMissingLeadCount = null;
        int? employeesWithoutMentorCount = null;

        Guid? latestPublishedCycleId = null;
        string? latestPublishedCycleName = null;
        List<DashboardBoxCountDto> nineBoxSummary = [];
        int? insufficientDataCount = null;
        int? pendingApprovalCount = null;
        int? pendingReviewCount = null;
        int? employeesWithoutIdpCount = null;
        List<DashboardGradeCountDto> gradeDistribution = [];
        List<DashboardSourceProgressDto> sourceProgress = [];
        int? activeCycleCompletedParticipants = null;
        int? activeCycleEligibleParticipants = null;
        List<DashboardCycleTrendDto> cycleTrends = [];
        List<DashboardCycleOptionDto> availableCycles = [];

        int? totalAccountsCount = null;
        int? activeAccountsCount = null;
        int? mustChangePasswordCount = null;
        int? recentAuditCount = null;

        if (_currentUser.IsHrbp || _currentUser.IsHead)
        {
            var activeEmployees = await _uow.Employees.AsNoTracking()
                .Where(e => e.Status == EmployeeStatus.Active)
                .Select(e => new { e.Id, e.Grade })
                .ToListAsync(ct);

            totalActiveEmployees = activeEmployees.Count;

            var gradeOrder = new[] { "Fresher", "Junior", "Middle", "Senior", "Lead", "Manager", "Head of Department" };
            gradeDistribution = activeEmployees
                .GroupBy(e => string.IsNullOrWhiteSpace(e.Grade) ? "Khác" : e.Grade)
                .Select(g => new DashboardGradeCountDto(g.Key, g.Count()))
                .OrderBy(x =>
                {
                    var idx = Array.IndexOf(gradeOrder, x.Grade);
                    return idx >= 0 ? idx : 99;
                })
                .ToList();

            var activeProjects = await _uow.Projects.AsNoTracking()
                .Include(p => p.Assignments)
                .Where(p => p.Status == ProjectStatus.Active)
                .ToListAsync(ct);
            activeProjectsCount = activeProjects.Count;

            projectsMissingLeadCount = activeProjects.Count(p =>
            {
                var cur = p.Assignments.Where(a => a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today)).ToList();
                return !cur.Any(a => a.Role == ProjectRole.PM) || !cur.Any(a => a.Role == ProjectRole.TL);
            });

            var activeMenteeIds = await _uow.MentorAssignments.AsNoTracking()
                .Where(m => m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))
                .Select(m => m.MenteeId)
                .Distinct()
                .ToListAsync(ct);
            employeesWithoutMentorCount = activeEmployees.Count(e => !activeMenteeIds.Contains(e.Id));

            var activeIdpEmployeeIds = await _uow.DevelopmentPlans.AsNoTracking()
                .Where(p => p.Status == DevelopmentPlanStatus.Draft
                            || p.Status == DevelopmentPlanStatus.Active
                            || p.Status == DevelopmentPlanStatus.NeedsAttention)
                .Select(p => p.EmployeeId)
                .Distinct()
                .ToListAsync(ct);
            employeesWithoutIdpCount = activeEmployees.Count(e => !activeIdpEmployeeIds.Contains(e.Id));

            var allCycles = await _uow.AssessmentCycles.AsNoTracking()
                .Where(c => c.Status != CycleStatus.Cancelled)
                .OrderByDescending(c => c.ObservationStart)
                .ToListAsync(ct);

            availableCycles = allCycles
                .Select(c => new DashboardCycleOptionDto(c.Id, c.Name, c.Status))
                .ToList();

            var selectedCycle = (cycleId.HasValue ? allCycles.FirstOrDefault(c => c.Id == cycleId.Value) : null)
                                ?? allCycles.FirstOrDefault();

            if (selectedCycle is not null)
            {
                activeCycleId = selectedCycle.Id;
                activeCycleName = selectedCycle.Name;
                activeCycleStatus = selectedCycle.Status;

                var cycleTasks = await _uow.AssessmentTasks.AsNoTracking()
                    .Where(t => t.Participant.CycleId == selectedCycle.Id && t.Status != AssessmentTaskStatus.Superseded)
                    .Select(t => new { t.Source, t.Status, t.ParticipantId, t.Participant.EligibilityStatus })
                    .ToListAsync(ct);

                var reqTasks = cycleTasks.Where(t => t.Source != AssessmentSource.Self).ToList();
                activeCycleTotalTasks = reqTasks.Count;
                activeCycleSubmittedTasks = reqTasks.Count(t => t.Status == AssessmentTaskStatus.Submitted);
                activeCycleEligibleParticipants = await _uow.CycleParticipants.AsNoTracking()
                    .CountAsync(p => p.CycleId == selectedCycle.Id && p.EligibilityStatus == EligibilityStatus.Eligible, ct);
                activeCycleCompletedParticipants = reqTasks
                    .Where(t => t.EligibilityStatus == EligibilityStatus.Eligible)
                    .GroupBy(t => t.ParticipantId)
                    .Count(tasks => tasks.All(t => t.Status == AssessmentTaskStatus.Submitted));

                var sources = new[] { AssessmentSource.PM, AssessmentSource.TL, AssessmentSource.Mentor, AssessmentSource.Self };
                sourceProgress = sources
                    .Select(src =>
                    {
                        var ofSrc = cycleTasks.Where(t => t.Source == src).ToList();
                        return new DashboardSourceProgressDto(
                            src,
                            ofSrc.Count(t => t.Status == AssessmentTaskStatus.Submitted),
                            ofSrc.Count);
                    })
                    .ToList();
            }

            // Pick scored cycle: prefer selectedCycle if it has results, otherwise latest scored cycle
            var scoredCycle = (selectedCycle is not null &&
                               (selectedCycle.Status == CycleStatus.Reviewing || selectedCycle.Status == CycleStatus.Approved ||
                                selectedCycle.Status == CycleStatus.Published || selectedCycle.Status == CycleStatus.Closed))
                ? selectedCycle
                : allCycles.FirstOrDefault(c =>
                    c.Status == CycleStatus.Published || c.Status == CycleStatus.Closed ||
                    c.Status == CycleStatus.Reviewing || c.Status == CycleStatus.Approved);

            if (scoredCycle is not null)
            {
                latestPublishedCycleId = scoredCycle.Id;
                latestPublishedCycleName = scoredCycle.Name;
                var results = await _uow.AssessmentResults.AsNoTracking()
                    // A3: trừ kết quả của chính người xem khi kỳ chưa công bố (không suy ra điểm mình qua số liệu tổng hợp)
                    .Where(r => r.Participant.CycleId == scoredCycle.Id &&
                        (r.Participant.EmployeeId != me ||
                         scoredCycle.Status == CycleStatus.Published || scoredCycle.Status == CycleStatus.Closed))
                    .Select(r => new { r.FinalBox, r.Status, IsInsuff = r.RawBox == null })
                    .ToListAsync(ct);
                insufficientDataCount = results.Count(r => r.IsInsuff);
                pendingApprovalCount = results.Count(r => r.Status != AssessmentResultStatus.Approved);
                pendingReviewCount = results.Count(r =>
                    r.Status == AssessmentResultStatus.Calculated || r.Status == AssessmentResultStatus.InsufficientData);
                nineBoxSummary = Enumerable.Range(1, 9)
                    .Select(b => new DashboardBoxCountDto(b, results.Count(r => !r.IsInsuff && r.FinalBox == b)))
                    .ToList();
            }
            else
            {
                insufficientDataCount = 0;
                pendingApprovalCount = 0;
                pendingReviewCount = 0;
            }

            // Trend across all cycles with scored results (oldest -> newest)
            var trendRows = await _uow.AssessmentResults.AsNoTracking()
                .Include(r => r.Participant).ThenInclude(p => p.Cycle)
                .Where(r => r.FinalPerformance != null && r.FinalPotential != null && r.Participant.Cycle.Status != CycleStatus.Cancelled &&
                    (r.Participant.EmployeeId != me ||
                     r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
                .Select(r => new
                {
                    r.Participant.CycleId,
                    CycleName = r.Participant.Cycle.Name,
                    r.Participant.Cycle.ObservationStart,
                    Perf = r.FinalPerformance!.Value,
                    Pot = r.FinalPotential!.Value
                })
                .ToListAsync(ct);

            cycleTrends = trendRows
                .GroupBy(x => new { x.CycleId, x.CycleName, x.ObservationStart })
                .OrderBy(g => g.Key.ObservationStart)
                .Select(g => new DashboardCycleTrendDto(
                    g.Key.CycleId,
                    g.Key.CycleName,
                    Math.Round(g.Average(x => x.Perf), 2),
                    Math.Round(g.Average(x => x.Pot), 2)))
                .ToList();
        }

        if (_currentUser.IsSysAdmin)
        {
            totalAccountsCount = await _uow.Users.Query().CountAsync(ct);
            activeAccountsCount = await _uow.Users.Query().CountAsync(u => u.Active, ct);
            mustChangePasswordCount = await _uow.Users.Query().CountAsync(u => u.MustChangePassword, ct);
            var since = _clock.UtcNow.AddDays(-7);
            recentAuditCount = await _uow.AuditLogs.Query().CountAsync(a => a.CreatedAt >= since, ct);
        }

        var latestMine = myPublished.FirstOrDefault();

        return new DashboardDto(
            myTasks.Count,
            myGoals.Count,
            myGoals.Count(g => g.DueOn < today),
            myPublished.Count,
            activePlansCount,
            totalActiveEmployees,
            activeProjectsCount,
            activeCycleName,
            activeCycleStatus,
            activeCycleId,
            activeCycleSubmittedTasks,
            activeCycleTotalTasks,
            projectsMissingLeadCount,
            employeesWithoutMentorCount,
            latestPublishedCycleId,
            latestPublishedCycleName,
            nineBoxSummary,
            insufficientDataCount,
            pendingApprovalCount,
            pendingReviewCount,
            employeesWithoutIdpCount,
            gradeDistribution,
            sourceProgress,
            cycleTrends,
            availableCycles,
            totalAccountsCount,
            activeAccountsCount,
            mustChangePasswordCount,
            recentAuditCount,
            latestMine?.FinalBox,
            latestMine?.FinalPerformance,
            latestMine?.FinalPotential,
            latestMine?.Participant.Cycle.Name,
            myTasks.Select(t => new DashboardTaskBriefDto(
                t.Id, t.Participant.Cycle.Name, t.Participant.Employee.FullName,
                t.Source, t.Participant.Cycle.SubmissionEndExclusive.AddDays(-1), t.Status)).ToList(),
            myGoals.Take(6).Select(g => new DashboardGoalBriefDto(
                g.Id, g.Title, g.Progress, g.DueOn, g.Status, g.DueOn < today, g.Competency)).ToList(),
            activeCycleCompletedParticipants,
            activeCycleEligibleParticipants);
    }

    public async Task<PagedResult<AuditLogDto>> ListAuditLogsAsync(string? search, string? entityType, int? page, int? pageSize, CancellationToken ct, string? sort = null)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden();

        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var query = _uow.AuditLogs.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(entityType))
        {
            var et = entityType.Trim();
            query = query.Where(a => a.EntityType == et);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            var matchingActorIds = await _uow.Employees.AsNoTracking()
                .Where(e => e.Code.Contains(term) || e.FullName.Contains(term))
                .Select(e => e.Id)
                .ToListAsync(ct);

            query = query.Where(a =>
                a.Action.Contains(term) ||
                a.EntityType.Contains(term) ||
                (a.Reason != null && a.Reason.Contains(term)) ||
                (a.ActorId.HasValue && matchingActorIds.Contains(a.ActorId.Value)));
        }

        var total = await query.CountAsync(ct);
        var ordered = (sort ?? "").Trim().ToLowerInvariant() == "createdat"
            ? query.OrderBy(a => a.CreatedAt)
            : query.OrderByDescending(a => a.CreatedAt);
        var logs = await ordered.Skip((p - 1) * ps).Take(ps).ToListAsync(ct);

        var actorIds = logs.Where(l => l.ActorId.HasValue).Select(l => l.ActorId!.Value).Distinct().ToList();
        var actors = await _uow.Employees.AsNoTracking()
            .Where(e => actorIds.Contains(e.Id))
            .ToDictionaryAsync(e => e.Id, e => $"{e.Code} — {e.FullName}", ct);

        return new PagedResult<AuditLogDto>(
            logs.Select(l => new AuditLogDto(
                l.Id,
                l.ActorId,
                l.ActorId.HasValue && actors.TryGetValue(l.ActorId.Value, out var name) ? name : "Hệ thống",
                l.Action,
                l.EntityType,
                l.EntityId,
                l.Reason,
                l.CorrelationId,
                l.CreatedAt)).ToList(),
            p, ps, total);
    }

    public async Task<IReadOnlyList<HistoryPointDto>> GetMyHistoryAsync(CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var results = await _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Where(r => r.Participant.EmployeeId == me
                        && (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
            .OrderBy(r => r.Participant.Cycle.ObservationStart)
            .ToListAsync(ct);

        return results.Select(r =>
        {
            string? boxName = r.FinalBox.HasValue && DefaultTemplates.BoxDefinitions.TryGetValue(r.FinalBox.Value, out var d) ? d.Name : null;
            return new HistoryPointDto(
                r.Id, r.Participant.CycleId, r.Participant.Cycle.Name,
                r.Participant.Cycle.ObservationStart, r.Participant.Cycle.ObservationEndExclusive.AddDays(-1),
                r.Participant.Cycle.PublishedAt,
                r.FinalPerformance, r.FinalPotential, r.FinalBox, boxName,
                r.RawBox is null, r.Summary);
        }).ToList();
    }

    public async Task<TalentReportDto> GetTalentReportAsync(Guid cycleId, string? grade, Guid? projectId, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var cycle = await _uow.AssessmentCycles.AsNoTracking()
            .Include(c => c.Participants).ThenInclude(p => p.Employee)
            .Include(c => c.Participants).ThenInclude(p => p.Tasks)
            .Include(c => c.Participants).ThenInclude(p => p.Result)
            .FirstOrDefaultAsync(c => c.Id == cycleId, ct)
            ?? throw AppException.NotFound("CYCLE_NOT_FOUND", "Không tìm thấy kỳ đánh giá.");

        var participants = cycle.Participants.AsEnumerable();
        if (!string.IsNullOrWhiteSpace(grade))
        {
            var g = grade.Trim();
            participants = participants.Where(p => p.Employee.Grade == g);
        }
        if (projectId.HasValue)
        {
            participants = participants.Where(p => p.Tasks.Any(t => t.ProjectId == projectId.Value));
        }

        var list = participants.ToList();
        var eligible = list.Where(p => p.EligibilityStatus == EligibilityStatus.Eligible).ToList();
        var excluded = list.Count(p => p.EligibilityStatus == EligibilityStatus.Excluded);
        // A3: trước khi công bố, số liệu tổng hợp không gồm kết quả của chính người xem.
        var hideOwn = !ResultVisibility.IsPublished(cycle.Status);
        var me = _currentUser.EmployeeId;
        bool Visible(CycleParticipant p) => !hideOwn || p.EmployeeId != me;
        var results = eligible.Where(p => p.Result is not null && Visible(p)).Select(p => p.Result!).ToList();

        var sufficient = results.Where(r => r.RawBox.HasValue).ToList();
        var insufficient = results.Where(r => !r.RawBox.HasValue).ToList();

        decimal avgPm = results.Count > 0 ? ScoringCalculator.RoundHalfUp(results.Average(r => r.PmCoverage), 4) : 0m;
        decimal avgTl = results.Count > 0 ? ScoringCalculator.RoundHalfUp(results.Average(r => r.TlCoverage), 4) : 0m;
        decimal avgMen = results.Count > 0 ? ScoringCalculator.RoundHalfUp(results.Average(r => r.MentorCoverage), 4) : 0m;

        var boxDist = Enumerable.Range(1, 9)
            .Select(b => new BoxDistributionItemDto(
                b,
                DefaultTemplates.BoxDefinitions[b].Name,
                sufficient.Count(r => r.FinalBox == b)))
            .ToList();

        var gradeBreakdown = eligible
            .GroupBy(p => p.Employee.Grade)
            .OrderBy(g => g.Key)
            .Select(g =>
            {
                var gRes = g.Where(p => p.Result is not null && Visible(p)).Select(p => p.Result!).ToList();
                var gSuff = gRes.Where(r => r.RawBox.HasValue).ToList();
                return new GradeBreakdownItemDto(
                    g.Key,
                    g.Count(),
                    gSuff.Count,
                    gRes.Count - gSuff.Count,
                    gSuff.Count > 0 ? ScoringCalculator.RoundHalfUp(gSuff.Average(r => r.FinalPerformance!.Value), 4) : null,
                    gSuff.Count > 0 ? ScoringCalculator.RoundHalfUp(gSuff.Average(r => r.FinalPotential!.Value), 4) : null);
            })
            .ToList();

        return new TalentReportDto(
            cycle.Id, cycle.Name, cycle.Status,
            eligible.Count, excluded, sufficient.Count, insufficient.Count,
            avgPm, avgTl, avgMen, boxDist, gradeBreakdown);
    }
}
