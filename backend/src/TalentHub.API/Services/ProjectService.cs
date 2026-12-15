using System.Data;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class ProjectService
{
    private const int EndingSoonDays = 14;
    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IAuditService _audit;

    public ProjectService(IUnitOfWork uow, IClock clock, ICurrentUser currentUser, IAuditService audit)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _audit = audit;
    }

    public async Task<PagedResult<ProjectDto>> ListAsync(
        string? search,
        ProjectStatus? status,
        int? page,
        int? pageSize,
        CancellationToken ct,
        ProjectType? type = null,
        bool? endingSoon = null,
        string? sort = null)
    {
        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var today = _clock.TodayVn;

        var query = _uow.Projects.AsNoTracking()
            .Include(pr => pr.Assignments)
            .ThenInclude(a => a.Employee)
            .Include(pr => pr.HeadAssignments)
            .ThenInclude(h => h.HeadEmployee)
            .AsQueryable();

        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
        {
            var empId = _currentUser.EmployeeId;
            query = query.Where(pr => pr.Assignments.Any(a => a.EmployeeId == empId));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(pr => pr.Code.Contains(term) || pr.Name.Contains(term));
        }

        if (status.HasValue)
            query = query.Where(pr => pr.Status == status.Value);
        if (type.HasValue)
            query = query.Where(pr => pr.Type == type.Value);
        if (endingSoon.HasValue)
        {
            var cutoff = today.AddDays(EndingSoonDays + 1);
            query = endingSoon.Value
                ? query.Where(pr => pr.Status == ProjectStatus.Active && pr.EndExclusive > today && pr.EndExclusive <= cutoff)
                : query.Where(pr => pr.Status != ProjectStatus.Active || pr.EndExclusive == null ||
                    pr.EndExclusive <= today || pr.EndExclusive > cutoff);
        }

        var total = await query.CountAsync(ct);
        query = (sort ?? "code").Trim().ToLowerInvariant() switch
        {
            "code_desc" => query.OrderByDescending(pr => pr.Code),
            "name" => query.OrderBy(pr => pr.Name).ThenBy(pr => pr.Code),
            "name_desc" => query.OrderByDescending(pr => pr.Name).ThenBy(pr => pr.Code),
            "starton" => query.OrderBy(pr => pr.StartOn).ThenBy(pr => pr.Code),
            "starton_desc" => query.OrderByDescending(pr => pr.StartOn).ThenBy(pr => pr.Code),
            // Dự án không có ngày kết thúc luôn xếp cuối.
            "endon" => query.OrderBy(pr => pr.EndExclusive == null).ThenBy(pr => pr.EndExclusive).ThenBy(pr => pr.Code),
            "endon_desc" => query.OrderBy(pr => pr.EndExclusive == null).ThenByDescending(pr => pr.EndExclusive).ThenBy(pr => pr.Code),
            _ => query.OrderBy(pr => pr.Code)
        };
        var items = await query.Skip((p - 1) * ps).Take(ps).ToListAsync(ct);

        return new PagedResult<ProjectDto>(items.Select(pr => MapProject(pr, today)).ToList(), p, ps, total);
    }

    public async Task<ProjectDetailDto> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var project = await _uow.Projects.AsNoTracking()
            .Include(pr => pr.Assignments)
            .ThenInclude(a => a.Employee)
            .Include(pr => pr.HeadAssignments)
            .ThenInclude(h => h.HeadEmployee)
            .FirstOrDefaultAsync(pr => pr.Id == id, ct)
            ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

        if (!_currentUser.IsHrbp && !_currentUser.IsHead &&
            !project.Assignments.Any(a => a.EmployeeId == _currentUser.EmployeeId))
        {
            throw AppException.Forbidden();
        }

        var actors = new Dictionary<string, string>();
        if ((_currentUser.IsHrbp || _currentUser.IsHead) && project.Assignments.Count > 0)
        {
            var ids = project.Assignments.Select(a => a.Id.ToString()).ToArray();
            var audit = await (from log in _uow.AuditLogs.AsNoTracking()
                join employee in _uow.Employees.AsNoTracking() on log.ActorId equals (Guid?)employee.Id
                where log.EntityType == "ProjectAssignment" && ids.Contains(log.EntityId) &&
                    (log.Action == "PROJECT_ASSIGNMENT_CREATE" || log.Action == "PROJECT_ROLE_REPLACE" ||
                     log.Action == "PROJECT_ASSIGNMENT_CHANGE" || log.Action == "PROJECT_ASSIGNMENT_BATCH")
                orderby log.CreatedAt, log.Id
                select new { log.EntityId, employee.FullName }).ToListAsync(ct);
            actors = audit.GroupBy(a => a.EntityId).ToDictionary(g => g.Key, g => g.First().FullName);
        }

        var assignments = project.Assignments
            .OrderByDescending(a => a.StartOn)
            .ThenBy(a => a.Role)
            .Select(a => MapAssignment(a, project, today) with { AssignedByName = actors.GetValueOrDefault(a.Id.ToString()) })
            .ToList();

        var headAssignments = project.HeadAssignments
            .OrderByDescending(h => h.StartOn)
            .Select(h => MapHeadAssignment(h, today))
            .ToList();

        return new ProjectDetailDto(MapProject(project, today), assignments, headAssignments);
    }

    public async Task<ProjectDto> CreateAsync(CreateProjectRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép tạo dự án.");

        var code = (req.Code ?? string.Empty).Trim();
        var name = (req.Name ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(code) || code.Length > 30)
            throw AppException.Validation("code", "Mã dự án bắt buộc và tối đa 30 ký tự.");
        if (string.IsNullOrWhiteSpace(name) || name.Length > 150)
            throw AppException.Validation("name", "Tên dự án bắt buộc và tối đa 150 ký tự.");
        if (!Enum.IsDefined(req.Type))
            throw AppException.Validation("type", "Loại dự án không hợp lệ.");

        var endExclusive = PaginationHelper.InclusiveEndToExclusive(req.EndOn);
        if (endExclusive.HasValue && endExclusive.Value <= req.StartOn)
            throw AppException.Validation("endOn", "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");

        var normCode = code.ToUpperInvariant();
        if (await _uow.Projects.Query().AnyAsync(p => p.NormalizedCode == normCode, ct))
            throw AppException.Conflict("DUPLICATE_PROJECT_CODE", $"Mã dự án '{code}' đã tồn tại.");

        var project = new Project
        {
            Code = code,
            NormalizedCode = normCode,
            Name = name,
            Description = req.Description?.Trim(),
            StartOn = req.StartOn,
            EndExclusive = endExclusive,
            Status = ProjectStatus.Active,
            Type = req.Type
        };

        _uow.Projects.Add(project);
        _audit.Add(_currentUser.EmployeeId, "PROJECT_CREATE", "Project", project.Id.ToString(),
            after: new { project.Code, project.Name, project.StartOn, project.EndExclusive, project.Type });
        await _uow.SaveChangesAsync(ct);

        return MapProject(project, _clock.TodayVn);
    }

    public async Task<ProjectDto> UpdateAsync(Guid id, UpdateProjectRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép cập nhật dự án.");

        var project = await _uow.Projects.Query()
            .Include(p => p.Assignments)
            .ThenInclude(a => a.Employee)
            .Include(p => p.HeadAssignments)
            .ThenInclude(h => h.HeadEmployee)
            .FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

        RowVersionHelper.VerifyIfMatch(project.RowVersion, ifMatch);

        if (project.Status == ProjectStatus.Closed)
            throw AppException.Conflict("PROJECT_CLOSED", "Không thể chỉnh sửa dự án đã đóng.");
        if (req.Type.HasValue && !Enum.IsDefined(req.Type.Value))
            throw AppException.Validation("type", "Loại dự án không hợp lệ.");

        var newName = req.Name is not null ? req.Name.Trim() : project.Name;
        if (string.IsNullOrWhiteSpace(newName) || newName.Length > 150)
            throw AppException.Validation("name", "Tên dự án bắt buộc và tối đa 150 ký tự.");

        var newStart = req.StartOn ?? project.StartOn;
        var newEndExclusive = req.EndOn.HasValue
            ? PaginationHelper.InclusiveEndToExclusive(req.EndOn)
            : project.EndExclusive;

        if (newEndExclusive.HasValue && newEndExclusive.Value <= newStart)
            throw AppException.Validation("endOn", "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");

        if (project.Assignments.Any(a => a.StartOn < newStart) || project.HeadAssignments.Any(h => h.StartOn < newStart))
            throw AppException.Conflict("ASSIGNMENT_OUTSIDE_PROJECT_DATES", "Ngày bắt đầu mới không thể sau ngày phân công hiện có.");

        var before = new { project.Name, project.Description, project.StartOn, project.EndExclusive, project.Type };
        project.Name = newName;
        if (req.Description is not null) project.Description = req.Description.Trim();
        project.StartOn = newStart;
        project.EndExclusive = newEndExclusive;
        if (req.Type.HasValue) project.Type = req.Type.Value;

        _audit.Add(_currentUser.EmployeeId, "PROJECT_UPDATE", "Project", project.Id.ToString(),
            before: before, after: new { project.Name, project.Description, project.StartOn, project.EndExclusive, project.Type });
        await _uow.SaveChangesAsync(ct);

        return MapProject(project, _clock.TodayVn);
    }

    public async Task<ProjectDto> CloseAsync(Guid id, CloseProjectRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép đóng dự án.");

        if (string.IsNullOrWhiteSpace(req.Reason) || req.Reason.Trim().Length < 3)
            throw AppException.Validation("reason", "Vui lòng nhập lý do đóng dự án.");

        var project = await _uow.Projects.Query()
            .Include(p => p.Assignments)
            .ThenInclude(a => a.Employee)
            .Include(p => p.HeadAssignments)
            .ThenInclude(h => h.HeadEmployee)
            .FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

        RowVersionHelper.VerifyIfMatch(project.RowVersion, ifMatch);

        if (project.Status == ProjectStatus.Closed)
            throw AppException.Conflict("PROJECT_ALREADY_CLOSED", "Dự án đã được đóng trước đó.");

        var closeEndExclusive = req.EndOn.AddDays(1);
        if (closeEndExclusive <= project.StartOn)
            throw AppException.Validation("endOn", "Ngày đóng dự án phải lớn hơn hoặc bằng ngày bắt đầu dự án.");

        project.Status = ProjectStatus.Closed;
        project.EndExclusive = closeEndExclusive;
        project.CloseReason = req.Reason.Trim();

        foreach (var a in project.Assignments.ToList())
        {
            if (a.StartOn >= closeEndExclusive)
            {
                _uow.ProjectAssignments.Remove(a);
            }
            else if (a.EndExclusive == null || a.EndExclusive > closeEndExclusive)
            {
                a.EndExclusive = closeEndExclusive;
                a.EndReason = $"Đóng dự án: {project.CloseReason}";
            }
        }

        foreach (var h in project.HeadAssignments.ToList())
        {
            if (h.StartOn >= closeEndExclusive)
            {
                _uow.ProjectHeadAssignments.Remove(h);
            }
            else if (h.EndExclusive == null || h.EndExclusive > closeEndExclusive)
            {
                h.EndExclusive = closeEndExclusive;
                h.EndReason = $"Đóng dự án: {project.CloseReason}";
            }
        }

        _audit.Add(_currentUser.EmployeeId, "PROJECT_CLOSE", "Project", project.Id.ToString(),
            after: new { project.Status, project.EndExclusive }, reason: project.CloseReason);
        await _uow.SaveChangesAsync(ct);

        return MapProject(project, _clock.TodayVn);
    }

    public async Task<IReadOnlyList<ProjectAssignmentDto>> ListAssignmentsAsync(Guid projectId, CancellationToken ct)
    {
        var detail = await GetByIdAsync(projectId, ct);
        return detail.Assignments;
    }

    public async Task<ProjectAssignmentDto> AddAssignmentAsync(Guid projectId, CreateProjectAssignmentRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép phân công dự án.");

        ValidateAllocationPercent(req.AllocationPercent, "allocationPercent");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var project = await _uow.Projects.Query().FirstOrDefaultAsync(p => p.Id == projectId, ct)
                ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

            if (project.Status != ProjectStatus.Active)
                throw AppException.Conflict("PROJECT_CLOSED", "Không thể phân công vào dự án đã đóng.");

            var emp = await _uow.Employees.Query().FirstOrDefaultAsync(e => e.Id == req.EmployeeId, ct)
                ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

            if (emp.Status != EmployeeStatus.Active)
                throw AppException.Conflict("EMPLOYEE_INACTIVE", "Không thể phân công nhân sự đã ngừng hoạt động.");

            var endExclusive = PaginationHelper.InclusiveEndToExclusive(req.EndOn);
            ValidateAssignmentInterval(project, emp, req.StartOn, endExclusive);

            await EnsureProjectAssignmentInvariantsAsync(projectId, req.EmployeeId, req.Role, req.AllocationPercent, req.StartOn, endExclusive, null, ct);

            var assignment = new ProjectAssignment
            {
                ProjectId = projectId,
                EmployeeId = req.EmployeeId,
                Role = req.Role,
                AllocationPercent = req.AllocationPercent,
                NeedsAllocationReview = false,
                StartOn = req.StartOn,
                EndExclusive = endExclusive
            };

            _uow.ProjectAssignments.Add(assignment);
            _audit.Add(_currentUser.EmployeeId, "PROJECT_ASSIGNMENT_CREATE", "ProjectAssignment", assignment.Id.ToString(),
                after: new { projectId, req.EmployeeId, req.Role, req.AllocationPercent, req.StartOn, endExclusive });
            await _uow.SaveChangesAsync(ct);

            var warning = await CheckRetroactiveCycleWarningAsync(req.StartOn, endExclusive, ct);
            assignment.Employee = emp;
            return MapAssignment(assignment, project, _clock.TodayVn, warning);
        }, ct);
    }

    public async Task<ProjectAssignmentDto> EndAssignmentAsync(Guid assignmentId, EndProjectAssignmentRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép kết thúc phân công.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do kết thúc phân công.");

        var assignment = await _uow.ProjectAssignments.Query()
            .Include(a => a.Project)
            .Include(a => a.Employee)
            .FirstOrDefaultAsync(a => a.Id == assignmentId, ct)
            ?? throw AppException.NotFound("ASSIGNMENT_NOT_FOUND", "Không tìm thấy phân công dự án.");

        RowVersionHelper.VerifyIfMatch(assignment.RowVersion, ifMatch);

        var newEndExclusive = req.EndOn.AddDays(1);
        if (newEndExclusive <= assignment.StartOn)
            throw AppException.Validation("endOn", "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu phân công.");

        if (assignment.Project.EndExclusive.HasValue && newEndExclusive > assignment.Project.EndExclusive.Value)
            throw AppException.Validation("endOn", "Ngày kết thúc phân công không thể vượt quá ngày kết thúc dự án.");

        var oldEnd = assignment.EndExclusive;
        assignment.EndExclusive = newEndExclusive;
        assignment.EndReason = req.Reason.Trim();

        _audit.Add(_currentUser.EmployeeId, "PROJECT_ASSIGNMENT_END", "ProjectAssignment", assignment.Id.ToString(),
            before: new { EndExclusive = oldEnd }, after: new { assignment.EndExclusive }, reason: assignment.EndReason);
        await _uow.SaveChangesAsync(ct);

        var warning = await CheckRetroactiveCycleWarningAsync(assignment.StartOn, oldEnd ?? newEndExclusive, ct);
        return MapAssignment(assignment, assignment.Project, _clock.TodayVn, warning);
    }

    public async Task<ProjectAssignmentDto> ReplaceRoleAsync(Guid projectId, ReplaceProjectRoleRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép thay thế vai trò dự án.");

        if (req.Role != ProjectRole.PM && req.Role != ProjectRole.TL)
            throw AppException.Validation("role", "Thao tác thay thế chỉ áp dụng cho vai trò PM hoặc TL.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do thay thế.");

        ValidateAllocationPercent(req.AllocationPercent, "allocationPercent");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var project = await _uow.Projects.Query().FirstOrDefaultAsync(p => p.Id == projectId, ct)
                ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

            if (project.Status != ProjectStatus.Active)
                throw AppException.Conflict("PROJECT_CLOSED", "Không thể thay đổi phân công của dự án đã đóng.");

            var newEmp = await _uow.Employees.Query().FirstOrDefaultAsync(e => e.Id == req.NewEmployeeId, ct)
                ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

            if (newEmp.Status != EmployeeStatus.Active)
                throw AppException.Conflict("EMPLOYEE_INACTIVE", "Nhân sự thay thế phải đang hoạt động.");

            var currentHolder = await _uow.ProjectAssignments.Query()
                .Where(a => a.ProjectId == projectId
                            && a.Role == req.Role
                            && a.StartOn < req.EffectiveOn
                            && (a.EndExclusive == null || a.EndExclusive > req.EffectiveOn))
                .FirstOrDefaultAsync(ct)
                ?? throw AppException.Conflict("NO_ACTIVE_ROLE_HOLDER", $"Không tìm thấy {req.Role} đang đảm nhiệm trước ngày {req.EffectiveOn:dd/MM/yyyy}.");

            if (currentHolder.EmployeeId == req.NewEmployeeId)
                throw AppException.Conflict("SAME_EMPLOYEE", "Nhân sự mới trùng với người đang đảm nhiệm.");

            var inheritedEnd = currentHolder.EndExclusive;
            ValidateAssignmentInterval(project, newEmp, req.EffectiveOn, inheritedEnd);

            currentHolder.EndExclusive = req.EffectiveOn;
            currentHolder.EndReason = $"Thay thế bởi {newEmp.FullName}: {req.Reason.Trim()}";

            await EnsureProjectAssignmentInvariantsAsync(projectId, req.NewEmployeeId, req.Role, req.AllocationPercent, req.EffectiveOn, inheritedEnd, currentHolder.Id, ct);

            var replacement = new ProjectAssignment
            {
                ProjectId = projectId,
                EmployeeId = req.NewEmployeeId,
                Role = req.Role,
                AllocationPercent = req.AllocationPercent,
                NeedsAllocationReview = false,
                StartOn = req.EffectiveOn,
                EndExclusive = inheritedEnd
            };

            _uow.ProjectAssignments.Add(replacement);
            _audit.Add(_currentUser.EmployeeId, "PROJECT_ROLE_REPLACE", "ProjectAssignment", replacement.Id.ToString(),
                before: new { OldAssignmentId = currentHolder.Id, OldEmployeeId = currentHolder.EmployeeId },
                after: new { NewEmployeeId = req.NewEmployeeId, req.Role, req.AllocationPercent, req.EffectiveOn, inheritedEnd },
                reason: req.Reason.Trim());
            await _uow.SaveChangesAsync(ct);

            var warning = await CheckRetroactiveCycleWarningAsync(req.EffectiveOn, inheritedEnd, ct);
            replacement.Employee = newEmp;
            return MapAssignment(replacement, project, _clock.TodayVn, warning);
        }, ct);
    }

    public async Task<ProjectAssignmentDto> ChangeAssignmentAsync(Guid assignmentId, ChangeProjectAssignmentRequest req, string? ifMatch, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép thay đổi vai trò hoặc tỷ lệ phân bổ.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do thay đổi phân công.");

        ValidateAllocationPercent(req.NewAllocationPercent, "newAllocationPercent");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var old = await _uow.ProjectAssignments.Query()
                .Include(a => a.Project)
                .Include(a => a.Employee)
                .FirstOrDefaultAsync(a => a.Id == assignmentId, ct)
                ?? throw AppException.NotFound("ASSIGNMENT_NOT_FOUND", "Không tìm thấy phân công dự án.");

            RowVersionHelper.VerifyIfMatch(old.RowVersion, ifMatch);

            if (old.Project.Status != ProjectStatus.Active)
                throw AppException.Conflict("PROJECT_CLOSED", "Không thể thay đổi phân công của dự án đã đóng.");

            if (old.Role == req.NewRole && old.AllocationPercent == req.NewAllocationPercent && !old.NeedsAllocationReview)
                throw AppException.Validation("newRole", "Vai trò và tỷ lệ phân bổ mới không thay đổi so với hiện tại.");

            if (req.EffectiveOn <= old.StartOn)
                throw AppException.Validation("effectiveOn", "Ngày hiệu lực phải sau ngày bắt đầu phân công hiện tại.");

            if (old.EndExclusive.HasValue && req.EffectiveOn >= old.EndExclusive.Value)
                throw AppException.Validation("effectiveOn", "Ngày hiệu lực vượt quá ngày kết thúc phân công hiện tại.");

            var inheritedEnd = old.EndExclusive;
            ValidateAssignmentInterval(old.Project, old.Employee, req.EffectiveOn, inheritedEnd);

            old.EndExclusive = req.EffectiveOn;
            old.EndReason = $"Thay đổi phân công ({old.Role}/{old.AllocationPercent}% -> {req.NewRole}/{req.NewAllocationPercent}%): {req.Reason.Trim()}";

            await EnsureProjectAssignmentInvariantsAsync(
                old.ProjectId, old.EmployeeId, req.NewRole, req.NewAllocationPercent,
                req.EffectiveOn, inheritedEnd, old.Id, ct);

            var next = new ProjectAssignment
            {
                ProjectId = old.ProjectId,
                EmployeeId = old.EmployeeId,
                Role = req.NewRole,
                AllocationPercent = req.NewAllocationPercent,
                NeedsAllocationReview = false,
                StartOn = req.EffectiveOn,
                EndExclusive = inheritedEnd
            };

            _uow.ProjectAssignments.Add(next);
            _audit.Add(_currentUser.EmployeeId, "PROJECT_ASSIGNMENT_CHANGE", "ProjectAssignment", next.Id.ToString(),
                before: new { OldAssignmentId = old.Id, old.Role, old.AllocationPercent },
                after: new { next.Role, next.AllocationPercent, req.EffectiveOn, inheritedEnd },
                reason: req.Reason.Trim());
            await _uow.SaveChangesAsync(ct);

            var warning = await CheckRetroactiveCycleWarningAsync(req.EffectiveOn, inheritedEnd, ct);
            next.Employee = old.Employee;
            return MapAssignment(next, old.Project, _clock.TodayVn, warning);
        }, ct);
    }

    public async Task<BatchTransitionResultDto> BatchTransitionAssignmentsAsync(Guid projectId, BatchTransitionAssignmentsRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép chuyển đổi phân công đồng loạt.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do chuyển đổi phân công.");

        if (req.Operations is null || req.Operations.Count == 0)
            throw AppException.Validation("operations", "Cần ít nhất một thao tác phân công.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var project = await _uow.Projects.Query().FirstOrDefaultAsync(p => p.Id == projectId, ct)
                ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

            if (project.Status != ProjectStatus.Active)
                throw AppException.Conflict("PROJECT_CLOSED", "Không thể thay đổi phân công của dự án đã đóng.");

            var projectAssignments = await _uow.ProjectAssignments.Query()
                .Include(a => a.Employee)
                .Where(a => a.ProjectId == projectId)
                .ToListAsync(ct);

            var byId = projectAssignments.ToDictionary(a => a.Id);
            var affectedEmployees = new HashSet<Guid>();
            var createdOrModified = new List<ProjectAssignment>();
            var newAssignments = new List<ProjectAssignment>();
            var effectiveOn = req.EffectiveOn;
            var reason = req.Reason.Trim();

            // Step 1: Close / End existing assignments first (so role slots & allocation free up at effectiveOn)
            foreach (var op in req.Operations)
            {
                var action = (op.Action ?? string.Empty).Trim().ToLowerInvariant();
                if (action is "end" or "change")
                {
                    if (!op.AssignmentId.HasValue || !byId.TryGetValue(op.AssignmentId.Value, out var existing))
                        throw AppException.NotFound("ASSIGNMENT_NOT_FOUND", "Không tìm thấy phân công cần chuyển đổi trong dự án.");

                    if (effectiveOn <= existing.StartOn)
                        throw AppException.Validation("effectiveOn", "Ngày hiệu lực phải sau ngày bắt đầu phân công cũ.");
                    if (existing.EndExclusive.HasValue && effectiveOn >= existing.EndExclusive.Value)
                        throw AppException.Validation("effectiveOn", "Ngày hiệu lực vượt quá ngày kết thúc phân công cũ.");

                    var inheritedEnd = existing.EndExclusive;
                    existing.EndExclusive = effectiveOn;
                    existing.EndReason = action == "end"
                        ? $"Kết thúc (chuyển đổi đồng loạt): {reason}"
                        : $"Chuyển đổi vai trò/phân bổ: {reason}";

                    affectedEmployees.Add(existing.EmployeeId);
                    createdOrModified.Add(existing);

                    if (action == "change")
                    {
                        if (!op.Role.HasValue)
                            throw AppException.Validation("role", "Thiếu vai trò mới cho thao tác Change.");
                        var alloc = op.AllocationPercent ?? existing.AllocationPercent ?? 100;
                        ValidateAllocationPercent(alloc, "allocationPercent");

                        var targetEnd = op.EndOn.HasValue
                            ? PaginationHelper.InclusiveEndToExclusive(op.EndOn)
                            : inheritedEnd;
                        ValidateAssignmentInterval(project, existing.Employee, effectiveOn, targetEnd);

                        var next = new ProjectAssignment
                        {
                            ProjectId = projectId,
                            EmployeeId = existing.EmployeeId,
                            Role = op.Role.Value,
                            AllocationPercent = alloc,
                            NeedsAllocationReview = false,
                            StartOn = effectiveOn,
                            EndExclusive = targetEnd,
                            Employee = existing.Employee
                        };
                        newAssignments.Add(next);
                        createdOrModified.Add(next);
                    }
                }
                else if (action != "add")
                {
                    throw AppException.Validation("operations", $"Thao tác '{op.Action}' không hợp lệ (chỉ hỗ trợ End, Change, Add).");
                }
            }

            // Step 2: Process Add operations
            foreach (var op in req.Operations.Where(o => (o.Action ?? string.Empty).Trim().Equals("add", StringComparison.OrdinalIgnoreCase)))
            {
                if (!op.EmployeeId.HasValue)
                    throw AppException.Validation("employeeId", "Thiếu nhân sự cho thao tác Add.");
                if (!op.Role.HasValue)
                    throw AppException.Validation("role", "Thiếu vai trò cho thao tác Add.");
                var alloc = op.AllocationPercent ?? 100;
                ValidateAllocationPercent(alloc, "allocationPercent");

                var emp = await _uow.Employees.Query().FirstOrDefaultAsync(e => e.Id == op.EmployeeId.Value, ct)
                    ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");
                if (emp.Status != EmployeeStatus.Active)
                    throw AppException.Conflict("EMPLOYEE_INACTIVE", "Không thể phân công nhân sự đã ngừng hoạt động.");

                var endExcl = PaginationHelper.InclusiveEndToExclusive(op.EndOn);
                ValidateAssignmentInterval(project, emp, effectiveOn, endExcl);

                var added = new ProjectAssignment
                {
                    ProjectId = projectId,
                    EmployeeId = emp.Id,
                    Role = op.Role.Value,
                    AllocationPercent = alloc,
                    NeedsAllocationReview = false,
                    StartOn = effectiveOn,
                    EndExclusive = endExcl,
                    Employee = emp
                };
                newAssignments.Add(added);
                createdOrModified.Add(added);
                affectedEmployees.Add(emp.Id);
            }

            // Step 3: Validate ALL invariants on the complete post-transition project state
            var finalProjectState = projectAssignments.Concat(newAssignments).ToList();
            ValidateProjectStateInvariants(finalProjectState);

            // Step 4: Validate total allocation <= 100% across ALL projects for every affected employee
            foreach (var empId in affectedEmployees)
            {
                var otherProjectAssignments = await _uow.ProjectAssignments.AsNoTracking()
                    .Where(a => a.EmployeeId == empId && a.ProjectId != projectId)
                    .ToListAsync(ct);

                var empAll = otherProjectAssignments
                    .Concat(finalProjectState.Where(a => a.EmployeeId == empId))
                    .ToList();

                ValidateEmployeeTotalAllocation(empAll);
            }

            foreach (var na in newAssignments)
            {
                _uow.ProjectAssignments.Add(na);
                _audit.Add(_currentUser.EmployeeId, "PROJECT_ASSIGNMENT_BATCH", "ProjectAssignment", na.Id.ToString(),
                    after: new { projectId, na.EmployeeId, na.Role, na.AllocationPercent, na.StartOn, na.EndExclusive },
                    reason: reason);
            }

            await _uow.SaveChangesAsync(ct);

            var warning = await CheckRetroactiveCycleWarningAsync(effectiveOn, null, ct);
            var today = _clock.TodayVn;
            return new BatchTransitionResultDto(
                createdOrModified.Select(a => MapAssignment(a, project, today)).ToList(),
                warning);
        }, ct);
    }

    public async Task<ProjectHeadAssignmentDto> AddHeadAssignmentAsync(Guid projectId, CreateProjectHeadAssignmentRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép gán BU Head phụ trách dự án.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var project = await _uow.Projects.Query().FirstOrDefaultAsync(p => p.Id == projectId, ct)
                ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

            if (project.Status != ProjectStatus.Active)
                throw AppException.Conflict("PROJECT_CLOSED", "Không thể gán BU Head cho dự án đã đóng.");

            var headEmp = await ValidateActiveBuHeadAsync(req.HeadEmployeeId, ct);
            var endExclusive = PaginationHelper.InclusiveEndToExclusive(req.EndOn);
            ValidateAssignmentInterval(project, headEmp, req.StartOn, endExclusive);

            var existingHeads = await _uow.ProjectHeadAssignments.Query()
                .Where(h => h.ProjectId == projectId)
                .ToListAsync(ct);

            if (existingHeads.Any(h => IntervalsOverlap(h.StartOn, h.EndExclusive, req.StartOn, endExclusive)))
                throw AppException.Conflict("HEAD_OVERLAP", "Dự án đã có BU Head phụ trách trong khoảng thời gian này.");

            var ha = new ProjectHeadAssignment
            {
                ProjectId = projectId,
                HeadEmployeeId = headEmp.Id,
                StartOn = req.StartOn,
                EndExclusive = endExclusive
            };
            _uow.ProjectHeadAssignments.Add(ha);
            _audit.Add(_currentUser.EmployeeId, "PROJECT_HEAD_ASSIGN", "ProjectHeadAssignment", ha.Id.ToString(),
                after: new { projectId, req.HeadEmployeeId, req.StartOn, endExclusive });
            await _uow.SaveChangesAsync(ct);

            var warning = await CheckRetroactiveCycleWarningAsync(req.StartOn, endExclusive, ct);
            ha.HeadEmployee = headEmp;
            return MapHeadAssignment(ha, _clock.TodayVn, warning);
        }, ct);
    }

    public async Task<ProjectHeadAssignmentDto> ReplaceHeadAssignmentAsync(Guid projectId, ReplaceProjectHeadRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép thay đổi BU Head phụ trách dự án.");

        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do thay đổi BU Head phụ trách.");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var project = await _uow.Projects.Query().FirstOrDefaultAsync(p => p.Id == projectId, ct)
                ?? throw AppException.NotFound("PROJECT_NOT_FOUND", "Không tìm thấy dự án.");

            if (project.Status != ProjectStatus.Active)
                throw AppException.Conflict("PROJECT_CLOSED", "Không thể thay đổi BU Head của dự án đã đóng.");

            var newHead = await ValidateActiveBuHeadAsync(req.NewHeadEmployeeId, ct);

            var current = await _uow.ProjectHeadAssignments.Query()
                .Where(h => h.ProjectId == projectId
                            && h.StartOn < req.EffectiveOn
                            && (h.EndExclusive == null || h.EndExclusive > req.EffectiveOn))
                .FirstOrDefaultAsync(ct)
                ?? throw AppException.Conflict("NO_ACTIVE_HEAD", $"Không tìm thấy BU Head phụ trách trước ngày {req.EffectiveOn:dd/MM/yyyy}.");

            if (current.HeadEmployeeId == newHead.Id)
                throw AppException.Conflict("SAME_HEAD", "BU Head mới trùng với người đang phụ trách.");

            var inheritedEnd = current.EndExclusive;
            ValidateAssignmentInterval(project, newHead, req.EffectiveOn, inheritedEnd);

            current.EndExclusive = req.EffectiveOn;
            current.EndReason = $"Thay thế bởi {newHead.FullName}: {req.Reason.Trim()}";

            var otherHeads = await _uow.ProjectHeadAssignments.Query()
                .Where(h => h.ProjectId == projectId && h.Id != current.Id)
                .ToListAsync(ct);
            if (otherHeads.Any(h => IntervalsOverlap(h.StartOn, h.EndExclusive, req.EffectiveOn, inheritedEnd)))
                throw AppException.Conflict("HEAD_OVERLAP", "Dự án đã có BU Head phụ trách trong khoảng thời gian này.");

            var next = new ProjectHeadAssignment
            {
                ProjectId = projectId,
                HeadEmployeeId = newHead.Id,
                StartOn = req.EffectiveOn,
                EndExclusive = inheritedEnd
            };
            _uow.ProjectHeadAssignments.Add(next);
            _audit.Add(_currentUser.EmployeeId, "PROJECT_HEAD_REPLACE", "ProjectHeadAssignment", next.Id.ToString(),
                before: new { OldHeadId = current.HeadEmployeeId },
                after: new { NewHeadId = newHead.Id, req.EffectiveOn, inheritedEnd },
                reason: req.Reason.Trim());
            await _uow.SaveChangesAsync(ct);

            var warning = await CheckRetroactiveCycleWarningAsync(req.EffectiveOn, inheritedEnd, ct);
            next.HeadEmployee = newHead;
            return MapHeadAssignment(next, _clock.TodayVn, warning);
        }, ct);
    }

    public async Task<EmployeeAllocationSummaryDto> GetEmployeeAllocationSummaryAsync(Guid employeeId, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead && _currentUser.EmployeeId != employeeId)
            throw AppException.Forbidden();

        var today = _clock.TodayVn;
        var assigns = await _uow.ProjectAssignments.AsNoTracking()
            .Include(a => a.Project)
            .Include(a => a.Employee)
            .Where(a => a.EmployeeId == employeeId)
            .OrderByDescending(a => a.StartOn)
            .ToListAsync(ct);

        var active = assigns
            .Where(a => a.Project.Status == ProjectStatus.Active && a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today))
            .ToList();
        var conflicts = assigns.Where(a => a.NeedsAllocationReview || !a.AllocationPercent.HasValue).ToList();

        return new EmployeeAllocationSummaryDto(
            employeeId,
            active.Sum(a => a.AllocationPercent ?? 0),
            conflicts.Count > 0,
            active.Select(a => MapAssignment(a, a.Project, today)).ToList(),
            conflicts.Select(a => MapAssignment(a, a.Project, today)).ToList());
    }

    public async Task<IReadOnlyList<ProjectAssignmentDto>> ResolveAllocationConflictsAsync(ResolveAllocationConflictsRequest req, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được phép xác nhận tỷ lệ phân bổ xung đột.");

        if (req.Items is null || req.Items.Count == 0)
            throw AppException.Validation("items", "Danh sách phân công cần xác nhận không được rỗng.");

        foreach (var item in req.Items)
            ValidateAllocationPercent(item.AllocationPercent, "allocationPercent");

        return await _uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            var ids = req.Items.Select(i => i.AssignmentId).Distinct().ToList();
            var assigns = await _uow.ProjectAssignments.Query()
                .Include(a => a.Project)
                .Include(a => a.Employee)
                .Where(a => ids.Contains(a.Id))
                .ToListAsync(ct);

            if (assigns.Count != ids.Count)
                throw AppException.NotFound("ASSIGNMENT_NOT_FOUND", "Một hoặc nhiều phân công không tồn tại.");

            var byId = assigns.ToDictionary(a => a.Id);
            var affectedEmployees = new HashSet<Guid>();

            foreach (var item in req.Items)
            {
                var a = byId[item.AssignmentId];
                a.AllocationPercent = item.AllocationPercent;
                a.NeedsAllocationReview = false;
                affectedEmployees.Add(a.EmployeeId);
            }

            foreach (var empId in affectedEmployees)
            {
                var empAll = await _uow.ProjectAssignments.Query()
                    .Where(a => a.EmployeeId == empId)
                    .ToListAsync(ct);
                // Ensure no multi-role overlap in same project & total <= 100%
                foreach (var projGroup in empAll.GroupBy(a => a.ProjectId))
                {
                    ValidateProjectStateInvariants(projGroup.ToList());
                }
                ValidateEmployeeTotalAllocation(empAll);
            }

            _audit.Add(_currentUser.EmployeeId, "PROJECT_ALLOCATION_CONFLICT_RESOLVE", "ProjectAssignment", string.Join(",", ids.Take(5)),
                after: req.Items);
            await _uow.SaveChangesAsync(ct);

            var today = _clock.TodayVn;
            return assigns.Select(a => MapAssignment(a, a.Project, today)).ToList();
        }, ct);
    }

    private async Task<Employee> ValidateActiveBuHeadAsync(Guid headEmployeeId, CancellationToken ct)
    {
        var emp = await _uow.Employees.Query()
            .Include(e => e.User)
            .FirstOrDefaultAsync(e => e.Id == headEmployeeId, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy BU Head.");

        if (emp.Status != EmployeeStatus.Active || emp.User is null || !emp.User.Active || !emp.User.HasRole(RolesMask.BUHead))
            throw AppException.Validation("headEmployeeId", "Nhân sự được chọn phải có tài khoản BU Head đang hoạt động.");

        return emp;
    }

    private static void ValidateAllocationPercent(int allocationPercent, string fieldName)
    {
        if (allocationPercent < 1 || allocationPercent > 100)
            throw AppException.Validation(fieldName, "Tỷ lệ phân bổ (Allocation %) phải là số nguyên từ 1 đến 100.");
    }

    private static void ValidateAssignmentInterval(Project project, Employee emp, DateOnly startOn, DateOnly? endExclusive)
    {
        if (endExclusive.HasValue && endExclusive.Value <= startOn)
            throw AppException.Validation("endOn", "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");

        if (startOn < project.StartOn)
            throw AppException.Validation("startOn", "Ngày bắt đầu phân công không được trước ngày bắt đầu dự án.");

        if (startOn < emp.JoinedOn)
            throw AppException.Validation("startOn", "Ngày bắt đầu phân công không được trước ngày vào làm của nhân sự.");

        if (project.EndExclusive.HasValue)
        {
            if (startOn >= project.EndExclusive.Value)
                throw AppException.Validation("startOn", "Ngày bắt đầu phân công vượt quá thời hạn dự án.");
            if (endExclusive == null || endExclusive.Value > project.EndExclusive.Value)
                throw AppException.Validation("endOn", "Ngày kết thúc phân công vượt quá thời hạn dự án.");
        }
    }

    private async Task EnsureProjectAssignmentInvariantsAsync(
        Guid projectId,
        Guid employeeId,
        ProjectRole role,
        int allocationPercent,
        DateOnly startOn,
        DateOnly? endExclusive,
        Guid? excludeId,
        CancellationToken ct)
    {
        var projectQuery = _uow.ProjectAssignments.Query().Where(a => a.ProjectId == projectId);
        if (excludeId.HasValue) projectQuery = projectQuery.Where(a => a.Id != excludeId.Value);
        var existingInProject = await projectQuery.ToListAsync(ct);

        // 1. Single role per employee per project per date (BR-ALLOC-03)
        if (existingInProject.Any(a => a.EmployeeId == employeeId && IntervalsOverlap(a.StartOn, a.EndExclusive, startOn, endExclusive)))
            throw AppException.Conflict("PROJECT_ROLE_OVERLAP", "Nhân sự đã có phân công trong dự án này ở khoảng thời gian chồng lấn (mỗi dự án chỉ giữ 1 vai trò tại một thời điểm).");

        // 2. Unique PM / TL per project per date (BR-ALLOC-04)
        if (role == ProjectRole.PM && existingInProject.Any(a => a.Role == ProjectRole.PM && IntervalsOverlap(a.StartOn, a.EndExclusive, startOn, endExclusive)))
            throw AppException.Conflict("PM_OVERLAP", "Dự án đã có PM trong khoảng thời gian này.");

        if (role == ProjectRole.TL && existingInProject.Any(a => a.Role == ProjectRole.TL && IntervalsOverlap(a.StartOn, a.EndExclusive, startOn, endExclusive)))
            throw AppException.Conflict("TL_OVERLAP", "Dự án đã có TL trong khoảng thời gian này.");

        // 3. Total Allocation <= 100% across all projects at any date (BR-ALLOC-02 Hard-block)
        var empAssigns = await _uow.ProjectAssignments.Query()
            .Where(a => a.EmployeeId == employeeId)
            .ToListAsync(ct);

        var candidate = new ProjectAssignment
        {
            Id = Guid.Empty,
            ProjectId = projectId,
            EmployeeId = employeeId,
            Role = role,
            AllocationPercent = allocationPercent,
            StartOn = startOn,
            EndExclusive = endExclusive
        };

        var checkList = empAssigns
            .Where(a => !excludeId.HasValue || a.Id != excludeId.Value)
            .Append(candidate)
            .ToList();

        ValidateEmployeeTotalAllocation(checkList);
    }

    private static void ValidateProjectStateInvariants(List<ProjectAssignment> assignments)
    {
        for (int i = 0; i < assignments.Count; i++)
        {
            var a = assignments[i];
            for (int j = i + 1; j < assignments.Count; j++)
            {
                var b = assignments[j];
                if (!IntervalsOverlap(a.StartOn, a.EndExclusive, b.StartOn, b.EndExclusive)) continue;

                if (a.EmployeeId == b.EmployeeId)
                    throw AppException.Conflict("PROJECT_ROLE_OVERLAP", "Nhân sự không thể giữ đồng thời nhiều vai trò trong cùng một dự án.");
                if (a.Role == ProjectRole.PM && b.Role == ProjectRole.PM)
                    throw AppException.Conflict("PM_OVERLAP", "Dự án không thể có nhiều hơn một PM trong cùng khoảng thời gian.");
                if (a.Role == ProjectRole.TL && b.Role == ProjectRole.TL)
                    throw AppException.Conflict("TL_OVERLAP", "Dự án không thể có nhiều hơn một TL trong cùng khoảng thời gian.");
            }
        }
    }

    internal static void ValidateEmployeeTotalAllocation(IEnumerable<ProjectAssignment> employeeAssignments)
    {
        // Sweep-line on half-open [StartOn, EndExclusive):
        // On same date, process End (-alloc) BEFORE Start (+alloc).
        var events = new List<(DateOnly Date, int Delta)>();
        foreach (var a in employeeAssignments)
        {
            var alloc = a.AllocationPercent ?? 0;
            if (alloc <= 0) continue;
            var end = a.EndExclusive ?? DateOnly.MaxValue;
            if (end <= a.StartOn) continue;

            events.Add((a.StartOn, alloc));
            if (a.EndExclusive.HasValue)
                events.Add((a.EndExclusive.Value, -alloc));
        }

        events.Sort((x, y) =>
        {
            int cmp = x.Date.CompareTo(y.Date);
            return cmp != 0 ? cmp : x.Delta.CompareTo(y.Delta); // negative (end) before positive (start)
        });

        int running = 0;
        foreach (var (date, delta) in events)
        {
            running += delta;
            if (running > 100)
            {
                throw AppException.Conflict(
                    "ALLOCATION_EXCEEDS_100",
                    $"Tổng tỷ lệ phân bổ của nhân sự vượt quá 100% ({running}%) tại ngày {date:dd/MM/yyyy}.");
            }
        }
    }

    private static bool IntervalsOverlap(DateOnly aStart, DateOnly? aEnd, DateOnly bStart, DateOnly? bEnd)
    {
        var ae = aEnd ?? DateOnly.MaxValue;
        var be = bEnd ?? DateOnly.MaxValue;
        return aStart < be && bStart < ae;
    }

    private async Task<string?> CheckRetroactiveCycleWarningAsync(DateOnly startOn, DateOnly? endExclusive, CancellationToken ct)
    {
        var end = endExclusive ?? DateOnly.MaxValue;
        var overlappingCycle = await _uow.AssessmentCycles.AsNoTracking()
            .Where(c => (c.Status == CycleStatus.Open || c.Status == CycleStatus.Reviewing)
                        && c.ObservationStart < end
                        && startOn < c.ObservationEndExclusive)
            .OrderByDescending(c => c.ObservationStart)
            .Select(c => c.Name)
            .FirstOrDefaultAsync(ct);

        return overlappingCycle is null
            ? null
            : $"Lưu ý: Phân công thay đổi giao với kỳ quan sát của kỳ '{overlappingCycle}' đang mở/rà soát. Snapshot và phiếu đánh giá của kỳ này được giữ nguyên và không tự động sinh lại.";
    }

    private static ProjectDto MapProject(Project p, DateOnly today)
    {
        var active = p.Assignments
            .Where(a => a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today))
            .ToList();
        var pm = active.FirstOrDefault(a => a.Role == ProjectRole.PM)?.Employee?.FullName;
        var tl = active.FirstOrDefault(a => a.Role == ProjectRole.TL)?.Employee?.FullName;
        var activeMembers = active.Select(a => a.EmployeeId).Distinct().Count();
        var activeHead = p.HeadAssignments
            .FirstOrDefault(h => h.StartOn <= today && (h.EndExclusive == null || h.EndExclusive > today));
        var hasConflicts = p.Assignments.Any(a => a.NeedsAllocationReview || !a.AllocationPercent.HasValue);

        return new ProjectDto(
            p.Id, p.Code, p.Name, p.Description, p.StartOn,
            PaginationHelper.ExclusiveEndToInclusive(p.EndExclusive),
            p.Status, p.CloseReason, pm, tl, activeMembers,
            pm is not null && tl is not null,
            RowVersionHelper.ToBase64(p.RowVersion), p.CreatedAt, p.UpdatedAt, p.Type,
            p.Status == ProjectStatus.Active && p.EndExclusive > today && p.EndExclusive <= today.AddDays(EndingSoonDays + 1),
            p.Assignments.Select(a => a.EmployeeId).Distinct().Count(),
            activeHead?.HeadEmployeeId,
            activeHead?.HeadEmployee?.FullName,
            activeHead is not null,
            hasConflicts);
    }

    private static ProjectAssignmentDto MapAssignment(ProjectAssignment a, Project p, DateOnly today, string? warning = null) => new(
        a.Id, a.ProjectId, p.Code, p.Name, a.EmployeeId,
        a.Employee.Code, a.Employee.FullName, a.Employee.Title, a.Role,
        a.StartOn, PaginationHelper.ExclusiveEndToInclusive(a.EndExclusive), a.EndReason,
        a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today),
        RowVersionHelper.ToBase64(a.RowVersion),
        null,
        a.AllocationPercent,
        a.NeedsAllocationReview,
        warning);

    private static ProjectHeadAssignmentDto MapHeadAssignment(ProjectHeadAssignment h, DateOnly today, string? warning = null) => new(
        h.Id, h.ProjectId, h.HeadEmployeeId,
        h.HeadEmployee.Code, h.HeadEmployee.FullName,
        h.StartOn, PaginationHelper.ExclusiveEndToInclusive(h.EndExclusive), h.EndReason,
        h.StartOn <= today && (h.EndExclusive == null || h.EndExclusive > today),
        RowVersionHelper.ToBase64(h.RowVersion),
        warning);
}
