using Microsoft.EntityFrameworkCore;
using TalentHub.API.Models;

namespace TalentHub.API.Data;

/// <summary>
/// Dữ liệu demo: mọi nhân sự đang làm Mentor phải có hồ sơ Mentor (bước 1) trước khi được phân công.
/// Tạo hồ sơ cho các Mentor có trong MentorAssignments mà chưa đăng ký.
/// </summary>
public static class MentorProfileSeed
{
    public static async Task EnsureForAssignedMentorsAsync(AppDbContext db, CancellationToken ct = default)
    {
        var registered = await db.MentorProfiles.Select(p => p.EmployeeId).ToListAsync(ct);
        var assignments = await db.MentorAssignments.AsNoTracking()
            .Where(a => !registered.Contains(a.MentorId))
            .Select(a => new { a.MentorId, a.StartOn, a.EndExclusive, a.CreatedAt })
            .ToListAsync(ct);
        if (assignments.Count == 0) return;

        var mentorIds = assignments.Select(a => a.MentorId).Distinct().ToList();
        var employees = await db.Employees.Where(e => mentorIds.Contains(e.Id)).ToListAsync(ct);

        foreach (var emp in employees)
        {
            var own = assignments.Where(a => a.MentorId == emp.Id).ToList();
            // Sức chứa phải đủ cho số Mentee đồng thời cao nhất trong dữ liệu seed.
            var peak = own.Max(x => own.Count(a => a.StartOn <= x.StartOn && (a.EndExclusive ?? DateOnly.MaxValue) > x.StartOn));
            db.MentorProfiles.Add(new MentorProfile
            {
                EmployeeId = emp.Id,
                FocusArea = GuessFocusArea(emp.Title),
                Expertise = emp.Title,
                MaxMentees = Math.Clamp(Math.Max(3, peak), 1, 20),
                IsActive = true,
                CreatedAt = own.Min(a => a.CreatedAt)
            });
        }

        await db.SaveChangesAsync(ct);
    }

    private static MentorFocusArea GuessFocusArea(string title)
    {
        var t = title.ToLowerInvariant();
        if (t.Contains("pm") || t.Contains("project") || t.Contains("dự án") || t.Contains("delivery")) return MentorFocusArea.ProjectManagement;
        if (t.Contains("nghiệp vụ") || t.Contains("business analyst")) return MentorFocusArea.BusinessDomain;
        if (t.Contains("qa") || t.Contains("test") || t.Contains("kiểm thử") || t.Contains("chất lượng")) return MentorFocusArea.Quality;
        if (t.Contains("lead") || t.Contains("head") || t.Contains("manager") || t.Contains("trưởng") || t.Contains("quản lý")) return MentorFocusArea.Leadership;
        if (t.Contains("hr") || t.Contains("nhân sự")) return MentorFocusArea.Career;
        return MentorFocusArea.Technical;
    }
}
