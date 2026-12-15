namespace TalentHub.API.Models;

public class ProjectAssignment : MutableEntity
{
    public Guid ProjectId { get; set; }
    public Guid EmployeeId { get; set; }
    public ProjectRole Role { get; set; }
    public int? AllocationPercent { get; set; } = 100;
    public bool NeedsAllocationReview { get; set; }
    public DateOnly StartOn { get; set; }
    public DateOnly? EndExclusive { get; set; }
    public string? EndReason { get; set; }

    public Project Project { get; set; } = null!;
    public Employee Employee { get; set; } = null!;
}
