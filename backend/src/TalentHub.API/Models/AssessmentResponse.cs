namespace TalentHub.API.Models;

public class AssessmentResponse : MutableEntity
{
    public Guid TaskId { get; set; }
    public string? Comment { get; set; }
    public string? EvidenceLinksJson { get; set; }
    public DateTime? SubmittedAt { get; set; }

    public AssessmentTask Task { get; set; } = null!;
    public ICollection<AssessmentScore> Scores { get; set; } = [];
}
