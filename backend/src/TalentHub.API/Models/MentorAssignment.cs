namespace TalentHub.API.Models;

public class MentorAssignment : MutableEntity
{
    public Guid MentorId { get; set; }
    public Guid MenteeId { get; set; }
    public DateOnly StartOn { get; set; }
    public DateOnly? EndExclusive { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? EndReason { get; set; }
    public string? ExternalKey { get; set; }

    public Employee Mentor { get; set; } = null!;
    public Employee Mentee { get; set; } = null!;
    public ICollection<Feedback> Feedbacks { get; set; } = [];
}
