namespace TalentHub.API.Models;

public class AssessmentScore : MutableEntity
{
    public Guid ResponseId { get; set; }
    public Guid CriterionId { get; set; }
    public int Score { get; set; }
    public string? Comment { get; set; }

    public AssessmentResponse Response { get; set; } = null!;
    public AssessmentCriterion Criterion { get; set; } = null!;
}
