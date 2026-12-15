namespace TalentHub.API.Models;

public class AssessmentTask : MutableEntity
{
    public Guid ParticipantId { get; set; }
    public Guid EvaluatorId { get; set; }
    public Guid TemplateId { get; set; }
    public AssessmentSource Source { get; set; }
    public ProjectRole? EvaluateeRole { get; set; }
    public Guid? ProjectId { get; set; }
    public string AssignmentKey { get; set; } = string.Empty;
    public string? SegmentKey { get; set; }
    public int ObservedDays { get; set; }
    public int AllocationPercent { get; set; } = 100;
    public decimal EffectiveEffortDays { get; set; }
    public DateOnly EffectiveStartOn { get; set; }
    public DateOnly EffectiveEndExclusive { get; set; }
    public AssessmentTaskStatus Status { get; set; } = AssessmentTaskStatus.Pending;
    public string? WaiverReason { get; set; }
    public Guid? ReplacementOfId { get; set; }
    public string? ReplacementReason { get; set; }
    public string? SnapshotJson { get; set; }

    public CycleParticipant Participant { get; set; } = null!;
    public Employee Evaluator { get; set; } = null!;
    public AssessmentTemplate Template { get; set; } = null!;
    public Project? Project { get; set; }
    public AssessmentTask? ReplacementOf { get; set; }
    public AssessmentResponse? Response { get; set; }
}
