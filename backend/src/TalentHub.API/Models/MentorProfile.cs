namespace TalentHub.API.Models;

/// <summary>
/// Đăng ký một nhân sự làm Mentor: phải có hồ sơ Mentor đang hoạt động
/// thì mới được phân công Mentee.
/// </summary>
public class MentorProfile : MutableEntity
{
    public Guid EmployeeId { get; set; }
    public MentorFocusArea FocusArea { get; set; } = MentorFocusArea.Technical;
    public string Expertise { get; set; } = string.Empty;
    public int MaxMentees { get; set; } = 3;
    public bool IsActive { get; set; } = true;
    public DateOnly? RegistrationDate { get; set; }
    public DateOnly? ChangeEffectiveDate { get; set; }

    public Employee Employee { get; set; } = null!;
}
