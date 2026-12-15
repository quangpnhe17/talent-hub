namespace TalentHub.API.Models;

public class DevelopmentPlan : MutableEntity
{
    public Guid? ResultId { get; set; }
    public Guid EmployeeId { get; set; }
    public Guid MentorId { get; set; }
    public string Title { get; set; } = string.Empty;
    public DevelopmentPlanStatus Status { get; set; } = DevelopmentPlanStatus.Draft;
    public DateOnly? StartOn { get; set; }
    public DateOnly DueOn { get; set; }
    public string? CancelReason { get; set; }
    public string? ExternalKey { get; set; }
    public string? CareerDirection { get; set; }
    public string? Reason { get; set; }
    public string? AttentionReason { get; set; }
    public DateTime? ActivatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public DateTime? CancelledAt { get; set; }
    public Guid? PreviousPlanId { get; set; }

    public AssessmentResult? Result { get; set; }
    public DevelopmentPlan? PreviousPlan { get; set; }
    public Employee Employee { get; set; } = null!;
    public Employee Mentor { get; set; } = null!;
    public ICollection<DevelopmentPlanItem> Items { get; set; } = [];
}
