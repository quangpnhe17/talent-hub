using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

/// <summary>
/// Bước 1 của Mentoring: HRBP chỉ định nhân sự làm Mentor (lĩnh vực + sức chứa).
/// Chỉ Mentor đã đăng ký và đang hoạt động mới được phân công Mentee (xem MentoringService).
/// </summary>
public class MentorProfileService
{
    public const int MaxMenteesLimit = 20;

    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IAuditService _audit;

    public MentorProfileService(IUnitOfWork uow, IClock clock, ICurrentUser currentUser, IAuditService audit)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _audit = audit;
    }

    public async Task<PagedResult<MentorProfileDto>> ListAsync(
        bool? activeOnly, MentorFocusArea? focusArea, string? search, int? page, int? pageSize, CancellationToken ct)
    {
        // Danh sách Mentor toàn tổ chức chỉ dành cho HRBP / BU Head; nhân sự thường xem Mentor của mình qua mentor-assignments.
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var today = _clock.TodayVn;

        var query = _uow.MentorProfiles.AsNoTracking().Include(m => m.Employee).AsQueryable();
        if (activeOnly == true) query = query.Where(m => m.IsActive);
        if (focusArea.HasValue) query = query.Where(m => m.FocusArea == focusArea.Value);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim();
            query = query.Where(m => m.Employee.FullName.Contains(s) || m.Employee.Code.Contains(s) || m.Expertise.Contains(s));
        }

        var total = await query.CountAsync(ct);
        var rows = await query
            .OrderByDescending(m => m.IsActive)
            .ThenBy(m => m.Employee.FullName)
            .Skip((p - 1) * ps)
            .Take(ps)
            .ToListAsync(ct);

        var mentorIds = rows.Select(r => r.EmployeeId).ToList();
        var mentees = await LoadActiveMenteesAsync(mentorIds, ct);

        return new PagedResult<MentorProfileDto>(
            rows.Select(r => Map(r, mentees.GetValueOrDefault(r.EmployeeId) ?? [])).ToList(), p, ps, total);
    }

    public async Task<MentorProfileDto> CreateAsync(CreateMentorProfileRequest req, CancellationToken ct)
    {
        EnsureHrbp();
        var expertise = ValidateFields(req.Expertise, req.MaxMentees);

        var employee = await _uow.Employees.Query().FirstOrDefaultAsync(e => e.Id == req.EmployeeId, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");
        if (employee.Status != EmployeeStatus.Active)
            throw AppException.Conflict("MENTOR_INACTIVE", "Chỉ nhân sự đang làm việc mới được đăng ký làm Mentor.");

        var existing = await _uow.MentorProfiles.Query().FirstOrDefaultAsync(m => m.EmployeeId == req.EmployeeId, ct);
        if (existing is { IsActive: true })
            throw AppException.Conflict("MENTOR_ALREADY_REGISTERED", "Nhân sự này đã là Mentor. Hãy chỉnh sửa hồ sơ Mentor hiện có.");

        MentorProfile profile;
        if (existing is not null)
        {
            // Đã từng là Mentor và bị ngừng — kích hoạt lại với thông tin mới.
            existing.FocusArea = req.FocusArea;
            existing.Expertise = expertise;
            existing.MaxMentees = req.MaxMentees;
            existing.IsActive = true;
            profile = existing;
        }
        else
        {
            profile = new MentorProfile
            {
                EmployeeId = req.EmployeeId,
                FocusArea = req.FocusArea,
                Expertise = expertise,
                MaxMentees = req.MaxMentees,
                IsActive = true
            };
            _uow.MentorProfiles.Add(profile);
        }

        _audit.Add(_currentUser.EmployeeId, "MENTOR_PROFILE_CREATE", "MentorProfile", profile.Id.ToString(),
            after: new { req.EmployeeId, req.FocusArea, Expertise = expertise, req.MaxMentees });
        await _uow.SaveChangesAsync(ct);

        profile.Employee = employee;
        return Map(profile, (await LoadActiveMenteesAsync([profile.EmployeeId], ct)).GetValueOrDefault(profile.EmployeeId) ?? []);
    }

    public async Task<MentorProfileDto> UpdateAsync(Guid id, UpdateMentorProfileRequest req, string? ifMatch, CancellationToken ct)
    {
        EnsureHrbp();
        var expertise = ValidateFields(req.Expertise, req.MaxMentees);

        var profile = await _uow.MentorProfiles.Query().Include(m => m.Employee).FirstOrDefaultAsync(m => m.Id == id, ct)
            ?? throw AppException.NotFound("MENTOR_PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ Mentor.");
        RowVersionHelper.VerifyIfMatch(profile.RowVersion, ifMatch);

        var today = _clock.TodayVn;
        var openCount = await _uow.MentorAssignments.AsNoTracking().CountAsync(a =>
            a.MentorId == profile.EmployeeId && (a.EndExclusive == null || a.EndExclusive > today), ct);

        if (!req.IsActive && openCount > 0)
            throw AppException.Conflict("MENTOR_HAS_ACTIVE_MENTEES",
                $"Mentor đang hướng dẫn {openCount} Mentee. Hãy kết thúc hoặc đổi Mentor cho các Mentee này trước khi ngừng.");
        if (req.MaxMentees < openCount)
            throw AppException.Validation("maxMentees",
                $"Số Mentee tối đa không thể nhỏ hơn số Mentee đang/ sắp được hướng dẫn ({openCount}).");

        var before = new { profile.FocusArea, profile.Expertise, profile.MaxMentees, profile.IsActive };
        profile.FocusArea = req.FocusArea;
        profile.Expertise = expertise;
        profile.MaxMentees = req.MaxMentees;
        profile.IsActive = req.IsActive;

        _audit.Add(_currentUser.EmployeeId, "MENTOR_PROFILE_UPDATE", "MentorProfile", profile.Id.ToString(),
            before: before, after: new { req.FocusArea, Expertise = expertise, req.MaxMentees, req.IsActive });
        await _uow.SaveChangesAsync(ct);

        return Map(profile, (await LoadActiveMenteesAsync([profile.EmployeeId], ct)).GetValueOrDefault(profile.EmployeeId) ?? []);
    }

    private void EnsureHrbp()
    {
        if (!_currentUser.IsHrbp)
            throw AppException.Forbidden("HRBP_REQUIRED", "Chỉ HRBP được quản lý danh sách Mentor.");
    }

    private static string ValidateFields(string? expertise, int maxMentees)
    {
        if (string.IsNullOrWhiteSpace(expertise))
            throw AppException.Validation("expertise", "Vui lòng nhập chuyên môn hướng dẫn của Mentor.");
        if (expertise.Trim().Length > 300)
            throw AppException.Validation("expertise", "Chuyên môn hướng dẫn tối đa 300 ký tự.");
        if (maxMentees < 1 || maxMentees > MaxMenteesLimit)
            throw AppException.Validation("maxMentees", $"Số Mentee tối đa phải từ 1 đến {MaxMenteesLimit}.");
        return expertise.Trim();
    }

    /// <summary>
    /// Xem nhanh ai đang có Mentor (và là ai), ai chưa có. Chỉ HRBP / BU Head.
    /// </summary>
    public async Task<MentorCoverageDto> CoverageAsync(
        bool? withoutMentorOnly, string? search, int? page, int? pageSize, CancellationToken ct)
    {
        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var today = _clock.TodayVn;

        var activeAssignments = _uow.MentorAssignments.AsNoTracking()
            .Where(a => a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today));
        var employees = _uow.Employees.AsNoTracking().Where(e => e.Status == EmployeeStatus.Active);

        var activeEmployees = await employees.CountAsync(ct);
        var withMentor = await employees.CountAsync(e => activeAssignments.Any(a => a.MenteeId == e.Id), ct);
        var activeMentors = await _uow.MentorProfiles.AsNoTracking().CountAsync(m => m.IsActive, ct);

        var query = employees;
        if (withoutMentorOnly == true)
            query = query.Where(e => !activeAssignments.Any(a => a.MenteeId == e.Id));
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim();
            query = query.Where(e => e.FullName.Contains(s) || e.Code.Contains(s)
                || activeAssignments.Any(a => a.MenteeId == e.Id && (a.Mentor.FullName.Contains(s) || a.Mentor.Code.Contains(s))));
        }

        var total = await query.CountAsync(ct);
        var rows = await query
            // Người chưa có Mentor lên đầu để dễ xử lý.
            .OrderBy(e => activeAssignments.Any(a => a.MenteeId == e.Id))
            .ThenBy(e => e.FullName)
            .Skip((p - 1) * ps)
            .Take(ps)
            .Select(e => new
            {
                e.Id, e.Code, e.FullName, e.Title, e.Grade,
                IsMentor = e.MentorProfile != null && e.MentorProfile.IsActive,
                Current = activeAssignments.Where(a => a.MenteeId == e.Id)
                    .Select(a => new
                    {
                        a.Id, a.MentorId, a.Mentor.Code, a.Mentor.FullName, a.StartOn,
                        Focus = a.Mentor.MentorProfile != null ? (MentorFocusArea?)a.Mentor.MentorProfile.FocusArea : null
                    })
                    .FirstOrDefault()
            })
            .ToListAsync(ct);

        var items = rows.Select(r => new MenteeCoverageDto(
            r.Id, r.Code, r.FullName, r.Title, r.Grade, r.IsMentor,
            r.Current?.Id, r.Current?.MentorId, r.Current?.Code, r.Current?.FullName, r.Current?.Focus, r.Current?.StartOn)).ToList();

        return new MentorCoverageDto(
            activeEmployees, withMentor, activeEmployees - withMentor, activeMentors,
            new PagedResult<MenteeCoverageDto>(items, p, ps, total));
    }

    private async Task<Dictionary<Guid, List<MentorMenteeBriefDto>>> LoadActiveMenteesAsync(IReadOnlyCollection<Guid> mentorIds, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var rows = await _uow.MentorAssignments.AsNoTracking()
            .Where(a => mentorIds.Contains(a.MentorId) && a.StartOn <= today && (a.EndExclusive == null || a.EndExclusive > today))
            .OrderBy(a => a.Mentee.FullName)
            .Select(a => new { a.MentorId, Dto = new MentorMenteeBriefDto(a.Id, a.MenteeId, a.Mentee.Code, a.Mentee.FullName, a.StartOn) })
            .ToListAsync(ct);
        return rows.GroupBy(r => r.MentorId).ToDictionary(g => g.Key, g => g.Select(x => x.Dto).ToList());
    }

    private static MentorProfileDto Map(MentorProfile m, IReadOnlyList<MentorMenteeBriefDto> mentees) => new(
        m.Id, m.EmployeeId, m.Employee.Code, m.Employee.FullName, m.Employee.Title, m.Employee.Grade,
        m.FocusArea, m.Expertise, m.MaxMentees, mentees.Count, m.IsActive,
        RowVersionHelper.ToBase64(m.RowVersion), m.CreatedAt, mentees);
}
