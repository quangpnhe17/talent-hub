namespace TalentHub.API.Models;

public class AssessmentTemplate : MutableEntity
{
    public Guid CycleId { get; set; }
    public AssessmentSource Source { get; set; }
    public ProjectRole? TargetRole { get; set; }
    public int Version { get; set; } = 1;
    public string? SnapshotJson { get; set; }

    public AssessmentCycle Cycle { get; set; } = null!;
    public ICollection<AssessmentCriterion> Criteria { get; set; } = [];
    public ICollection<AssessmentTask> Tasks { get; set; } = [];
}
