namespace TalentHub.API.Models;

public class ProjectHeadAssignment : MutableEntity
{
    public Guid ProjectId { get; set; }
    public Guid HeadEmployeeId { get; set; }
    public DateOnly StartOn { get; set; }
    public DateOnly? EndExclusive { get; set; }
    public string? EndReason { get; set; }

    public Project Project { get; set; } = null!;
    public Employee HeadEmployee { get; set; } = null!;
}
