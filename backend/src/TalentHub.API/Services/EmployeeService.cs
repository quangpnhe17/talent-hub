using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class EmployeeService
{
    private static readonly Regex EmailRegex = new(@"^[^@\s]+@[^@\s]+\.[^@\s]+$", RegexOptions.Compiled);

    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IAuditService _audit;
    private readonly IPasswordHasher<User> _passwordHasher;

    public EmployeeService(
        IUnitOfWork uow,
        IClock clock,
        ICurrentUser currentUser,
        IAuditService audit,
        IPasswordHasher<User> passwordHasher)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _audit = audit;
        _passwordHasher = passwordHasher;
    }

    public async Task<PagedResult<EmployeeDto>> ListAsync(
        string? search,
        EmployeeStatus? status,
        string? grade,
        string? sort,
        int? page,
        int? pageSize,
        CancellationToken ct,
        Guid? projectId = null)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead && !_currentUser.IsSysAdmin)
            throw AppException.Forbidden();

        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var query = _uow.Employees.AsNoTracking().Include(e => e.User).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(e =>
                e.Code.Contains(term) ||
                e.FullName.Contains(term) ||
                e.Email.Contains(term) ||
                e.Title.Contains(term));
        }

        if (status.HasValue)
            query = query.Where(e => e.Status == status.Value);

        if (projectId.HasValue)
        {
            var assignedEmployees = CurrentProjectAssignments()
                .Where(a => a.ProjectId == projectId.Value).Select(a => a.EmployeeId);
            query = query.Where(e => assignedEmployees.Contains(e.Id));
        }

        if (!string.IsNullOrWhiteSpace(grade))
        {
            var g = grade.Trim();
            query = query.Where(e => e.Grade == g);
        }

        query = (sort ?? "code").Trim().ToLowerInvariant() switch
        {
            "code_desc" => query.OrderByDescending(e => e.Code),
            "fullname" => query.OrderBy(e => e.FullName),
            "fullname_desc" => query.OrderByDescending(e => e.FullName),
            "joinedon" => query.OrderBy(e => e.JoinedOn),
            "joinedon_desc" => query.OrderByDescending(e => e.JoinedOn),
            "grade" => query.OrderBy(e => e.Grade).ThenBy(e => e.FullName),
            "status" => query.OrderBy(e => e.Status).ThenBy(e => e.FullName),
            _ => query.OrderBy(e => e.Code)
        };

        var total = await query.CountAsync(ct);
        var items = await query.Skip((p - 1) * ps).Take(ps).ToListAsync(ct);
        return new PagedResult<EmployeeDto>(items.Select(MapEmployee).ToList(), p, ps, total);
    }

    public async Task<PagedResult<HeadEmployeeRowDto>> ListHeadDirectoryAsync(
        string? search, EmployeeStatus? status, string? grade, Guid? projectId,
        int? page, int? pageSize, CancellationToken ct, string? sort = null)
    {
        if (!_currentUser.IsHead && !_currentUser.IsHrbp && !_currentUser.IsSysAdmin)
            throw AppException.Forbidden();

        var employees = await ListAsync(search, status, grade, sort, page, pageSize, ct, projectId);
        if (employees.Items.Count == 0)
            return new([], employees.Page, employees.PageSize, employees.Total);

        var ids = employees.Items.Select(e => e.Id).ToArray();
        var projects = (await CurrentProjectAssignments()
            .Where(a => ids.Contains(a.EmployeeId))
            .OrderBy(a => a.Project.Name)
            .Select(a => new { a.EmployeeId, a.Project.Name })
            .ToListAsync(ct)).ToLookup(a => a.EmployeeId, a => a.Name);

        var today = _clock.TodayVn;
        var mentors = (await _uow.MentorAssignments.AsNoTracking()
            .Where(m => ids.Contains(m.MenteeId) && m.StartOn <= today &&
                (m.EndExclusive == null || m.EndExclusive > today))
            .OrderByDescending(m => m.StartOn).ThenBy(m => m.Id)
            .Select(m => new { m.MenteeId, m.Mentor.FullName })
            .ToListAsync(ct)).ToLookup(m => m.MenteeId, m => m.FullName);

        // D2: SysAdmin thuần (không kiêm HRBP/Head) không xem điểm/9-Box của nhân sự.
        var showScores = _currentUser.IsHrbp || _currentUser.IsHead;
        var results = (await _uow.AssessmentResults.AsNoTracking()
            .Where(r => showScores && ids.Contains(r.Participant.EmployeeId) &&
                (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart).ThenByDescending(r => r.Participant.Cycle.PublishedAt)
            .ThenBy(r => r.Id)
            .Select(r => new { r.Participant.EmployeeId, r.FinalPerformance, r.FinalPotential, r.FinalBox })
            .ToListAsync(ct)).ToLookup(r => r.EmployeeId);

        var rows = employees.Items.Select(employee =>
        {
            var result = results[employee.Id].FirstOrDefault();
            return new HeadEmployeeRowDto(employee.Id, employee.Code, employee.FullName, employee.Grade,
                employee.Status, projects[employee.Id].Distinct().ToList(), mentors[employee.Id].FirstOrDefault(),
                result?.FinalPerformance, result?.FinalPotential, result?.FinalBox);
        }).ToList();
        return new(rows, employees.Page, employees.PageSize, employees.Total);
    }

    private IQueryable<ProjectAssignment> CurrentProjectAssignments()
    {
        var today = _clock.TodayVn;
        return _uow.ProjectAssignments.AsNoTracking().Where(a => a.Project.Status == ProjectStatus.Active &&
            a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today));
    }

    public async Task<EmployeeDetailDto> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var canAccess = _currentUser.IsHrbp || _currentUser.IsHead || _currentUser.IsSysAdmin || _currentUser.EmployeeId == id;
        // D2: SysAdmin chỉ xem hồ sơ hành chính, không xem kết quả đánh giá của người khác với tư cách quản trị viên.
        var canSeeResults = _currentUser.IsHrbp || _currentUser.IsHead || _currentUser.EmployeeId == id;
        if (!canAccess || !canSeeResults)
        {
            // Current mentor can view mentee profile (và kết quả đã công bố của Mentee)
            var isCurrentMentor = await _uow.MentorAssignments.Query().AnyAsync(
                m => m.MentorId == _currentUser.EmployeeId
                     && m.MenteeId == id
                     && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today), ct);
            canAccess |= isCurrentMentor;
            canSeeResults |= isCurrentMentor;
        }

        if (!canAccess)
            throw AppException.Forbidden();

        var emp = await _uow.Employees.AsNoTracking()
            .Include(e => e.User)
            .FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

        var prjAssignments = await _uow.ProjectAssignments.AsNoTracking()
            .Include(a => a.Project)
            .Where(a => a.EmployeeId == id)
            .OrderByDescending(a => a.StartOn)
            .ToListAsync(ct);

        var mentorAssignments = await _uow.MentorAssignments.AsNoTracking()
            .Include(m => m.Mentor)
            .Include(m => m.Mentee)
            .Where(m => m.MenteeId == id || m.MentorId == id)
            .OrderByDescending(m => m.StartOn)
            .ToListAsync(ct);

        // Published results: only visible to Head, HRBP, self or current mentor (SysAdmin thuần: không có kết quả)
        var results = await _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant)
            .ThenInclude(p => p.Cycle)
            .Where(r => canSeeResults && r.Participant.EmployeeId == id
                        && (r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed))
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart)
            .Select(r => new EmployeeResultSummaryDto(
                r.Id,
                r.Participant.CycleId,
                r.Participant.Cycle.Name,
                r.Participant.Cycle.PublishedAt,
                r.FinalPerformance,
                r.FinalPotential,
                r.FinalBox,
                r.Status,
                r.Summary))
            .ToListAsync(ct);

        return new EmployeeDetailDto(
            MapEmployee(emp),
            prjAssignments.Select(a => new EmployeeProjectAssignmentSummaryDto(
                a.Id, a.ProjectId, a.Project.Code, a.Project.Name, a.Role,
                a.StartOn, PaginationHelper.ExclusiveEndToInclusive(a.EndExclusive),
                a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today),
                a.AllocationPercent, a.NeedsAllocationReview)).ToList(),
            mentorAssignments.Select(m => new EmployeeMentorAssignmentSummaryDto(
                m.Id, m.MentorId, m.Mentor.FullName, m.MenteeId, m.Mentee.FullName,
                m.StartOn, PaginationHelper.ExclusiveEndToInclusive(m.EndExclusive), m.Reason,
                m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))).ToList(),
            results);
    }

    public async Task<EmployeeTrackingDto> GetTrackingAsync(Guid id, Guid? cycleId, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var isOwn = _currentUser.EmployeeId == id;
        var isHead = _currentUser.IsHead;
        var isHrbp = _currentUser.IsHrbp;
        var canAccess = isHrbp || isHead || isOwn;
        if (!canAccess)
        {
            canAccess = await _uow.MentorAssignments.AsNoTracking().AnyAsync(
                m => m.MentorId == _currentUser.EmployeeId
                     && m.MenteeId == id
                     && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today), ct);
        }

        if (!canAccess)
            throw AppException.Forbidden();

        var emp = await _uow.Employees.AsNoTracking()
            .Include(e => e.User)
            .FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

        var prjAssignments = await _uow.ProjectAssignments.AsNoTracking()
            .Include(a => a.Project)
            .Where(a => a.EmployeeId == id)
            .OrderByDescending(a => a.StartOn)
            .ToListAsync(ct);

        var activeProjects = prjAssignments
            .Where(a => a.Project.Status == ProjectStatus.Active && a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today))
            .ToList();

        var mentorAssignments = await _uow.MentorAssignments.AsNoTracking()
            .Include(m => m.Mentor)
            .Include(m => m.Mentee)
            .Where(m => m.MenteeId == id || m.MentorId == id)
            .OrderByDescending(m => m.StartOn)
            .ToListAsync(ct);

        // Strict Backend RBAC on visible cycles:
        // - Head/HRBP (when not viewing own unpublished? HRBP/Head can see Reviewing/Approved/Published/Closed;
        //   Head viewing OWN result only sees Published/Closed so Head cannot see own unpublished review)
        var canSeeUnpublished = (isHead || isHrbp) && !isOwn;
        var allResultsQuery = _uow.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Cycle)
            .Where(r => r.Participant.EmployeeId == id);

        if (!canSeeUnpublished)
        {
            allResultsQuery = allResultsQuery.Where(r =>
                r.Participant.Cycle.Status == CycleStatus.Published ||
                r.Participant.Cycle.Status == CycleStatus.Closed);
        }
        else
        {
            allResultsQuery = allResultsQuery.Where(r =>
                r.Participant.Cycle.Status == CycleStatus.Reviewing ||
                r.Participant.Cycle.Status == CycleStatus.Approved ||
                r.Participant.Cycle.Status == CycleStatus.Published ||
                r.Participant.Cycle.Status == CycleStatus.Closed);
        }

        var visibleResults = await allResultsQuery
            .OrderByDescending(r => r.Participant.Cycle.ObservationStart)
            .ToListAsync(ct);

        var availableCycles = visibleResults.Select(r => new TrackingCycleOptionDto(
            r.Participant.CycleId,
            r.Participant.Cycle.Name,
            r.Participant.Cycle.Status,
            r.Participant.Cycle.ObservationStart,
            r.Participant.Cycle.ObservationEndExclusive.AddDays(-1),
            r.Id,
            r.Status,
            r.FinalPerformance,
            r.FinalPotential,
            r.FinalBox,
            r.RawBox is null)).ToList();

        var selectedCycleOption = cycleId.HasValue
            ? availableCycles.FirstOrDefault(c => c.CycleId == cycleId.Value) ?? availableCycles.FirstOrDefault()
            : availableCycles.FirstOrDefault();

        ResultDetailDto? selectedResult = null;
        if (selectedCycleOption is not null)
        {
            var fullRes = await _uow.AssessmentResults.AsNoTracking()
                .Include(r => r.Participant).ThenInclude(p => p.Employee)
                .Include(r => r.Participant).ThenInclude(p => p.Cycle)
                .Include(r => r.Participant).ThenInclude(p => p.Tasks).ThenInclude(t => t.Evaluator)
                .Include(r => r.Participant).ThenInclude(p => p.Tasks).ThenInclude(t => t.Project)
                .Include(r => r.Participant).ThenInclude(p => p.Tasks).ThenInclude(t => t.Response).ThenInclude(rp => rp!.Scores).ThenInclude(s => s.Criterion)
                .Include(r => r.ApprovedBy)
                .Include(r => r.DevelopmentPlan)
                .Include(r => r.CalibrationLogs).ThenInclude(c => c.Actor)
                .FirstOrDefaultAsync(r => r.Id == selectedCycleOption.ResultId, ct);

            if (fullRes is not null)
            {
                selectedResult = ResultService.BuildResultDetailDto(fullRes, _currentUser.EmployeeId, isHead, isHrbp);
            }
        }

        var history = visibleResults
            .Where(r => r.Participant.Cycle.Status == CycleStatus.Published || r.Participant.Cycle.Status == CycleStatus.Closed)
            .Select(r => new EmployeeResultSummaryDto(
                r.Id, r.Participant.CycleId, r.Participant.Cycle.Name, r.Participant.Cycle.PublishedAt,
                r.FinalPerformance, r.FinalPotential, r.FinalBox, r.Status, r.Summary))
            .ToList();

        var goals = await _uow.DevelopmentGoals.AsNoTracking()
            .Where(g => g.EmployeeId == id)
            .OrderByDescending(g => g.CreatedAt)
            .Select(g => new TrackingGoalSummaryDto(
                g.Id, g.Title, g.StartOn, g.DueOn, g.Progress, g.Status,
                today > g.DueOn && g.Status != GoalStatus.Completed && g.Status != GoalStatus.Cancelled, g.Competency))
            .ToListAsync(ct);

        var plans = await _uow.DevelopmentPlans.AsNoTracking()
            .Include(p => p.Result)!.ThenInclude(r => r.Participant).ThenInclude(pt => pt.Cycle)
            .Include(p => p.Mentor)
            .Include(p => p.Items)
            .Where(p => p.EmployeeId == id)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new TrackingPlanSummaryDto(
                p.Id, p.ResultId, p.Result != null ? p.Result.Participant.Cycle.Name : null, p.Title, p.Status,
                p.Mentor != null ? p.Mentor.FullName : null,
                p.Items.Count,
                p.Items.Count(i => i.LinkedGoal != null && i.LinkedGoal.Status == GoalStatus.Completed)))
            .ToListAsync(ct);

        return new EmployeeTrackingDto(
            MapEmployee(emp),
            activeProjects.Sum(a => a.AllocationPercent ?? 0),
            activeProjects.Select(a => a.ProjectId).Distinct().Count(),
            prjAssignments.Any(a => a.NeedsAllocationReview || !a.AllocationPercent.HasValue),
            availableCycles,
            selectedCycleOption?.CycleId,
            selectedResult,
            history,
            goals,
            plans,
            prjAssignments.Select(a => new EmployeeProjectAssignmentSummaryDto(
                a.Id, a.ProjectId, a.Project.Code, a.Project.Name, a.Role,
                a.StartOn, PaginationHelper.ExclusiveEndToInclusive(a.EndExclusive),
                a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today),
                a.AllocationPercent, a.NeedsAllocationReview)).ToList(),
            mentorAssignments.Select(m => new EmployeeMentorAssignmentSummaryDto(
                m.Id, m.MentorId, m.Mentor.FullName, m.MenteeId, m.Mentee.FullName,
                m.StartOn, PaginationHelper.ExclusiveEndToInclusive(m.EndExclusive), m.Reason,
                m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))).ToList());
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden("SYSADMIN_REQUIRED", "Chỉ Quản trị hệ thống được phép tạo hồ sơ nhân sự.");

        var code = (req.Code ?? string.Empty).Trim();
        var fullName = (req.FullName ?? string.Empty).Trim();
        var email = (req.Email ?? string.Empty).Trim();
        var title = (req.Title ?? string.Empty).Trim();
        var grade = (req.Grade ?? string.Empty).Trim();

        ValidateEmployeeFields(code, fullName, email, title, grade, req.JoinedOn);

        var normCode = code.ToUpperInvariant();
        var normEmail = email.ToUpperInvariant();

        if (await _uow.Employees.Query().AnyAsync(e => e.NormalizedCode == normCode, ct))
            throw AppException.Conflict("DUPLICATE_EMPLOYEE_CODE", $"Mã nhân viên '{code}' đã tồn tại.");

        if (await _uow.Employees.Query().AnyAsync(e => e.NormalizedEmail == normEmail, ct))
            throw AppException.Conflict("DUPLICATE_EMPLOYEE_EMAIL", $"Email '{email}' đã tồn tại.");

        var emp = new Employee
        {
            Code = code,
            NormalizedCode = normCode,
            FullName = fullName,
            Email = email,
            NormalizedEmail = normEmail,
            Title = title,
            Grade = grade,
            JoinedOn = req.JoinedOn,
            Skills = SerializeSkills(req.Skills),
            Languages = SerializeSkills(req.Languages, 300),
            OtherSkills = SerializeSkills(req.OtherSkills),
            Certificates = SerializeSkills(req.Certificates),
            Status = EmployeeStatus.Active
        };

        _uow.Employees.Add(emp);
        _audit.Add(_currentUser.EmployeeId, "EMPLOYEE_CREATE", "Employee", emp.Id.ToString(),
            after: new { emp.Code, emp.FullName, emp.Email, emp.Title, emp.Grade, emp.JoinedOn });
        await _uow.SaveChangesAsync(ct);

        return MapEmployee(emp);
    }

    public async Task<EmployeeDto> UpdateAsync(Guid id, UpdateEmployeeRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden("SYSADMIN_REQUIRED", "Chỉ Quản trị hệ thống được phép cập nhật hồ sơ nhân sự.");

        var emp = await _uow.Employees.Query().Include(e => e.User).FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

        RowVersionHelper.VerifyIfMatch(emp.RowVersion, ifMatch);

        var before = new { emp.FullName, emp.Email, emp.Title, emp.Grade, emp.JoinedOn };

        var fullName = req.FullName is not null ? req.FullName.Trim() : emp.FullName;
        var email = req.Email is not null ? req.Email.Trim() : emp.Email;
        var title = req.Title is not null ? req.Title.Trim() : emp.Title;
        var grade = req.Grade is not null ? req.Grade.Trim() : emp.Grade;
        var joinedOn = req.JoinedOn ?? emp.JoinedOn;

        ValidateEmployeeFields(emp.Code, fullName, email, title, grade, joinedOn);

        var normEmail = email.ToUpperInvariant();
        if (normEmail != emp.NormalizedEmail && await _uow.Employees.Query().AnyAsync(e => e.NormalizedEmail == normEmail && e.Id != id, ct))
            throw AppException.Conflict("DUPLICATE_EMPLOYEE_EMAIL", $"Email '{email}' đã tồn tại.");

        emp.FullName = fullName;
        emp.Email = email;
        emp.NormalizedEmail = normEmail;
        emp.Title = title;
        emp.Grade = grade;
        emp.JoinedOn = joinedOn;
        if (req.Skills is not null)
            emp.Skills = SerializeSkills(req.Skills);
        if (req.Languages is not null)
            emp.Languages = SerializeSkills(req.Languages, 300);
        if (req.OtherSkills is not null)
            emp.OtherSkills = SerializeSkills(req.OtherSkills);
        if (req.Certificates is not null)
            emp.Certificates = SerializeSkills(req.Certificates);

        _audit.Add(_currentUser.EmployeeId, "EMPLOYEE_UPDATE", "Employee", emp.Id.ToString(),
            before: before, after: new { emp.FullName, emp.Email, emp.Title, emp.Grade, emp.JoinedOn });
        await _uow.SaveChangesAsync(ct);

        return MapEmployee(emp);
    }

    public async Task<EmployeeDto> DeactivateAsync(Guid id, EmployeeStatusActionRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden("SYSADMIN_REQUIRED", "Chỉ Quản trị hệ thống được phép vô hiệu hóa nhân sự.");

        var emp = await _uow.Employees.Query().Include(e => e.User).FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

        RowVersionHelper.VerifyIfMatch(emp.RowVersion, ifMatch);

        if (emp.Status == EmployeeStatus.Inactive)
            throw AppException.Conflict("ALREADY_INACTIVE", "Nhân sự đã ở trạng thái ngừng hoạt động.");

        // Protect last active BU Head
        if (emp.User is not null && emp.User.Active && emp.User.HasRole(RolesMask.BUHead))
        {
            var otherActiveHeads = await _uow.Users.Query().CountAsync(
                u => u.Id != emp.User.Id && u.Active && u.Employee.Status == EmployeeStatus.Active && (u.RolesMask & (int)RolesMask.BUHead) == (int)RolesMask.BUHead, ct);
            if (otherActiveHeads == 0)
                throw AppException.Conflict("LAST_HEAD_PROTECTED", "Không thể vô hiệu hóa BU Head cuối cùng của hệ thống.");
        }

        // Check unresolved required assessment tasks in Open cycles
        var hasUnresolvedTasks = await _uow.AssessmentTasks.Query().AnyAsync(
            t => t.EvaluatorId == id
                 && t.Source != AssessmentSource.Self
                 && (t.Status == AssessmentTaskStatus.Pending || t.Status == AssessmentTaskStatus.Draft)
                 && t.Participant.Cycle.Status == CycleStatus.Open, ct);

        if (hasUnresolvedTasks)
        {
            throw AppException.Conflict(
                "UNRESOLVED_ASSESSMENT_TASKS",
                "Không thể vô hiệu hóa nhân sự khi còn phiếu đánh giá bắt buộc chưa hoàn thành. Vui lòng thay thế người đánh giá hoặc miễn trừ trước.");
        }

        var today = _clock.TodayVn;
        var now = _clock.UtcNow;

        // Close current project assignments and remove future ones
        var openProjAssignments = await _uow.ProjectAssignments.Query()
            .Where(a => a.EmployeeId == id && (a.EndExclusive == null || a.EndExclusive > today))
            .ToListAsync(ct);
        foreach (var a in openProjAssignments)
        {
            if (a.StartOn >= today)
            {
                _uow.ProjectAssignments.Remove(a);
            }
            else
            {
                a.EndExclusive = today;
                a.EndReason = req.Reason ?? "Nhân sự ngừng hoạt động";
            }
        }

        // Close current mentor assignments (as mentor or mentee) and remove future ones
        var openMentorAssignments = await _uow.MentorAssignments.Query()
            .Where(m => (m.MentorId == id || m.MenteeId == id) && (m.EndExclusive == null || m.EndExclusive > today))
            .ToListAsync(ct);
        foreach (var m in openMentorAssignments)
        {
            if (m.StartOn >= today)
            {
                _uow.MentorAssignments.Remove(m);
            }
            else
            {
                m.EndExclusive = today;
                m.EndReason = req.Reason ?? "Nhân sự ngừng hoạt động";
            }
        }

        emp.Status = EmployeeStatus.Inactive;

        if (emp.User is not null)
        {
            emp.User.Active = false;
            emp.User.TokenVersion += 1;
            var activeTokens = await _uow.RefreshTokens.Query()
                .Where(r => r.UserId == emp.User.Id && r.RevokedAt == null)
                .ToListAsync(ct);
            foreach (var t in activeTokens) t.RevokedAt = now;
        }

        _audit.Add(_currentUser.EmployeeId, "EMPLOYEE_DEACTIVATE", "Employee", emp.Id.ToString(),
            before: new { Status = "Active" }, after: new { Status = "Inactive" }, reason: req.Reason);
        await _uow.SaveChangesAsync(ct);

        return MapEmployee(emp);
    }

    public async Task<EmployeeDto> ActivateAsync(Guid id, EmployeeStatusActionRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden("SYSADMIN_REQUIRED", "Chỉ Quản trị hệ thống được phép kích hoạt lại nhân sự.");

        var emp = await _uow.Employees.Query().Include(e => e.User).FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

        RowVersionHelper.VerifyIfMatch(emp.RowVersion, ifMatch);

        if (emp.Status == EmployeeStatus.Active)
            throw AppException.Conflict("ALREADY_ACTIVE", "Nhân sự đang ở trạng thái hoạt động.");

        emp.Status = EmployeeStatus.Active;
        if (emp.User is not null)
        {
            emp.User.Active = true;
        }

        // Note: Reactivate intentionally does NOT restore old project or mentor assignments.
        _audit.Add(_currentUser.EmployeeId, "EMPLOYEE_ACTIVATE", "Employee", emp.Id.ToString(),
            before: new { Status = "Inactive" }, after: new { Status = "Active" }, reason: req.Reason);
        await _uow.SaveChangesAsync(ct);

        return MapEmployee(emp);
    }

    public async Task<PagedResult<UserAccountDto>> ListUsersAsync(string? search, int? page, int? pageSize, CancellationToken ct, string? sort = null)
    {
        // D4: danh sách tài khoản chỉ dành cho SysAdmin (HRBP/Head chỉ xem trạng thái tài khoản trong hồ sơ nhân sự)
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden();

        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var query = _uow.Users.AsNoTracking().Include(u => u.Employee).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(u =>
                u.Employee.Code.Contains(term) ||
                u.Employee.FullName.Contains(term) ||
                u.Employee.Email.Contains(term));
        }

        var total = await query.CountAsync(ct);
        query = (sort ?? "code").Trim().ToLowerInvariant() switch
        {
            "code_desc" => query.OrderByDescending(u => u.Employee.Code),
            "fullname" => query.OrderBy(u => u.Employee.FullName).ThenBy(u => u.Employee.Code),
            "fullname_desc" => query.OrderByDescending(u => u.Employee.FullName).ThenBy(u => u.Employee.Code),
            _ => query.OrderBy(u => u.Employee.Code)
        };
        var items = await query.Skip((p - 1) * ps).Take(ps).ToListAsync(ct);

        return new PagedResult<UserAccountDto>(items.Select(MapUser).ToList(), p, ps, total);
    }

    public async Task<UserAccountDto> CreateAccountAsync(Guid employeeId, CreateAccountRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden();

        AuthService.ValidatePasswordPolicy(req.TemporaryPassword, "temporaryPassword");

        var emp = await _uow.Employees.Query().Include(e => e.User).FirstOrDefaultAsync(e => e.Id == employeeId, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

        if (emp.Status != EmployeeStatus.Active)
            throw AppException.Conflict("EMPLOYEE_INACTIVE", "Không thể tạo tài khoản cho nhân sự đã ngừng hoạt động.");

        if (emp.User is not null)
            throw AppException.Conflict("ACCOUNT_EXISTS", "Nhân sự đã có tài khoản.");

        int rolesMask = req.RolesMask ?? (int)RolesMask.Employee;
        ValidateRolesMask(rolesMask);

        if (!_currentUser.IsSysAdmin && (rolesMask & (int)RolesMask.SysAdmin) == (int)RolesMask.SysAdmin)
            throw AppException.Forbidden("FORBIDDEN_ROLE_ASSIGNMENT", "Chỉ Quản trị hệ thống mới được phép cấp quyền Quản trị hệ thống.");

        if (!_currentUser.IsSysAdmin && !_currentUser.IsHead && (rolesMask & (int)RolesMask.BUHead) == (int)RolesMask.BUHead)
            throw AppException.Forbidden("FORBIDDEN_ROLE_ASSIGNMENT", "Nhân sự (HRBP) không được phép cấp quyền Trưởng phòng ban.");

        var user = new User
        {
            EmployeeId = emp.Id,
            RolesMask = rolesMask,
            Active = true,
            TokenVersion = 1,
            MustChangePassword = true
        };
        user.PasswordHash = _passwordHasher.HashPassword(user, req.TemporaryPassword);

        _uow.Users.Add(user);
        _audit.Add(_currentUser.EmployeeId, "USER_CREATE", "User", user.Id.ToString(),
            after: new { user.EmployeeId, user.RolesMask, user.MustChangePassword });
        await _uow.SaveChangesAsync(ct);

        user.Employee = emp;
        return MapUser(user);
    }

    public async Task<UserAccountDto> UpdateUserRolesAsync(Guid userId, UpdateUserRolesRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden("SYSADMIN_REQUIRED", "Chỉ Quản trị hệ thống mới được phân quyền.");

        ValidateRolesMask(req.RolesMask);

        var user = await _uow.Users.Query().Include(u => u.Employee).FirstOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw AppException.NotFound("USER_NOT_FOUND", "Không tìm thấy tài khoản.");

        RowVersionHelper.VerifyIfMatch(user.RowVersion, ifMatch);

        var wasSysAdmin = user.HasRole(RolesMask.SysAdmin);
        var willBeSysAdmin = (req.RolesMask & (int)RolesMask.SysAdmin) == (int)RolesMask.SysAdmin;
        if (wasSysAdmin != willBeSysAdmin && !_currentUser.IsSysAdmin)
            throw AppException.Forbidden("FORBIDDEN_ROLE_ASSIGNMENT", "Chỉ Quản trị hệ thống mới được thay đổi quyền Quản trị hệ thống.");

        if (wasSysAdmin && !willBeSysAdmin)
        {
            var otherActiveAdmins = await _uow.Users.Query().CountAsync(
                u => u.Id != user.Id && u.Active && u.Employee.Status == EmployeeStatus.Active && (u.RolesMask & (int)RolesMask.SysAdmin) == (int)RolesMask.SysAdmin, ct);
            if (otherActiveAdmins == 0)
                throw AppException.Conflict("LAST_SYSADMIN_PROTECTED", "Không thể thu hồi quyền của Quản trị hệ thống cuối cùng.");
        }

        var wasHead = user.HasRole(RolesMask.BUHead);
        var willBeHead = (req.RolesMask & (int)RolesMask.BUHead) == (int)RolesMask.BUHead;

        if (wasHead && !willBeHead)
        {
            var otherActiveHeads = await _uow.Users.Query().CountAsync(
                u => u.Id != user.Id && u.Active && u.Employee.Status == EmployeeStatus.Active && (u.RolesMask & (int)RolesMask.BUHead) == (int)RolesMask.BUHead, ct);
            if (otherActiveHeads == 0)
                throw AppException.Conflict("LAST_HEAD_PROTECTED", "Không thể thu hồi quyền Trưởng phòng ban cuối cùng.");
        }

        var oldMask = user.RolesMask;
        user.RolesMask = req.RolesMask;
        user.TokenVersion += 1; // Invalidate existing JWT immediately (AUTH-07)

        _audit.Add(_currentUser.EmployeeId, "USER_ROLES_UPDATE", "User", user.Id.ToString(),
            before: new { RolesMask = oldMask }, after: new { RolesMask = user.RolesMask });
        await _uow.SaveChangesAsync(ct);

        return MapUser(user);
    }

    public async Task<UserAccountDto> ResetPasswordAsync(Guid userId, ResetPasswordRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsSysAdmin)
            throw AppException.Forbidden();

        AuthService.ValidatePasswordPolicy(req.TemporaryPassword, "temporaryPassword");

        var user = await _uow.Users.Query().Include(u => u.Employee).FirstOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw AppException.NotFound("USER_NOT_FOUND", "Không tìm thấy tài khoản.");

        RowVersionHelper.VerifyIfMatch(user.RowVersion, ifMatch);

        if (!_currentUser.IsSysAdmin && user.HasRole(RolesMask.SysAdmin))
            throw AppException.Forbidden("FORBIDDEN_RESET_HEAD", "Không thể đặt lại mật khẩu của Quản trị hệ thống.");

        if (!_currentUser.IsSysAdmin && !_currentUser.IsHead && user.HasRole(RolesMask.BUHead))
            throw AppException.Forbidden("FORBIDDEN_RESET_HEAD", "Nhân sự (HRBP) không được đặt lại mật khẩu của Trưởng phòng ban.");

        var now = _clock.UtcNow;
        user.PasswordHash = _passwordHasher.HashPassword(user, req.TemporaryPassword);
        user.MustChangePassword = true;
        user.TokenVersion += 1;

        var activeTokens = await _uow.RefreshTokens.Query()
            .Where(r => r.UserId == user.Id && r.RevokedAt == null)
            .ToListAsync(ct);
        foreach (var t in activeTokens) t.RevokedAt = now;

        _audit.Add(_currentUser.EmployeeId, "USER_RESET_PASSWORD", "User", user.Id.ToString());
        await _uow.SaveChangesAsync(ct);

        return MapUser(user);
    }

    private void ValidateEmployeeFields(string code, string fullName, string email, string title, string grade, DateOnly joinedOn)
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(code) || code.Length > 30)
            errors["code"] = ["Mã nhân viên bắt buộc và tối đa 30 ký tự."];
        if (string.IsNullOrWhiteSpace(fullName) || fullName.Length > 150)
            errors["fullName"] = ["Họ tên bắt buộc và tối đa 150 ký tự."];
        if (string.IsNullOrWhiteSpace(email) || email.Length > 254 || !EmailRegex.IsMatch(email))
            errors["email"] = ["Email không hợp lệ."];
        if (string.IsNullOrWhiteSpace(title) || title.Length > 100)
            errors["title"] = ["Chức danh bắt buộc và tối đa 100 ký tự."];
        if (string.IsNullOrWhiteSpace(grade) || grade.Length > 30)
            errors["grade"] = ["Cấp bậc bắt buộc và tối đa 30 ký tự."];
        if (joinedOn < new DateOnly(1990, 1, 1) || joinedOn > _clock.TodayVn.AddYears(1))
            errors["joinedOn"] = ["Ngày vào làm không hợp lệ."];

        if (errors.Count > 0)
            throw AppException.BadRequest("VALIDATION_ERROR", "Tháng tin nhân sự không hợp lệ.", errors);
    }

    private static void ValidateRolesMask(int rolesMask)
    {
        if (rolesMask < 1 || rolesMask > 15 || (rolesMask & (int)RolesMask.Employee) != (int)RolesMask.Employee)
            throw AppException.Validation("rolesMask", "RolesMask phải nằm trong 1..15 và luôn bao gồm quyền Nhân viên (bit 1).");
    }

    private static string? SerializeSkills(IReadOnlyList<string>? skills, int maxLen = 500)
    {
        if (skills is null) return null;
        var cleaned = skills
            .Select(s => s?.Trim())
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (cleaned.Count == 0) return null;
        var joined = string.Join(", ", cleaned);
        return joined.Length <= maxLen ? joined : joined[..maxLen];
    }

    private static IReadOnlyList<string> ParseSkills(string? skills) =>
        string.IsNullOrWhiteSpace(skills)
            ? []
            : skills.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    private static EmployeeDto MapEmployee(Employee e) => new(
        e.Id, e.Code, e.FullName, e.Email, e.Title, e.Grade, e.JoinedOn, e.Status,
        e.User is not null, e.User?.Id, e.User?.RolesMask, e.User?.Active,
        RowVersionHelper.ToBase64(e.RowVersion), e.CreatedAt, e.UpdatedAt,
        ParseSkills(e.Skills), ParseSkills(e.Languages), ParseSkills(e.OtherSkills), ParseSkills(e.Certificates));

    private static UserAccountDto MapUser(User u) => new(
        u.Id, u.EmployeeId, u.Employee.Code, u.Employee.FullName, u.Employee.Email,
        u.Employee.Status, u.RolesMask, u.Active, u.MustChangePassword,
        RowVersionHelper.ToBase64(u.RowVersion), u.CreatedAt, u.UpdatedAt);
}


