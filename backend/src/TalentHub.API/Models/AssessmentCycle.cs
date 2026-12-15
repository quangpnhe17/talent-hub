namespace TalentHub.API.Models;

public class AssessmentCycle : MutableEntity
{
    public string Name { get; set; } = string.Empty;
    public DateOnly ObservationStart { get; set; }
    public DateOnly ObservationEndExclusive { get; set; }
    public DateOnly SubmissionStart { get; set; }
    public DateOnly SubmissionEndExclusive { get; set; }
    public CycleStatus Status { get; set; } = CycleStatus.Draft;
    public DateTime? PublishedAt { get; set; }
    public string? CancellationReason { get; set; }
    public string? OpenIdempotencyKey { get; set; }
    public int ScoringVersion { get; set; } = 2;

    public ICollection<AssessmentTemplate> Templates { get; set; } = [];
    public ICollection<CycleParticipant> Participants { get; set; } = [];
}
