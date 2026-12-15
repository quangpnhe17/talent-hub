namespace TalentHub.API.Models;

public class Project : MutableEntity
{
    public string Code { get; set; } = string.Empty;
    public string NormalizedCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateOnly StartOn { get; set; }
    public DateOnly? EndExclusive { get; set; }
    public ProjectStatus Status { get; set; } = ProjectStatus.Active;
    public ProjectType Type { get; set; }
    public string? CloseReason { get; set; }

    public ICollection<ProjectAssignment> Assignments { get; set; } = [];
    public ICollection<ProjectHeadAssignment> HeadAssignments { get; set; } = [];
}
