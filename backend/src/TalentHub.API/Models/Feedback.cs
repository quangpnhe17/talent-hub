namespace TalentHub.API.Models;

public class Feedback : AppendOnlyEntity
{
    public Guid? GoalId { get; set; }
    public Guid MentorAssignmentId { get; set; }
    public Guid AuthorId { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? AcceptanceDecision { get; set; }

    public DevelopmentGoal? Goal { get; set; }
    public MentorAssignment MentorAssignment { get; set; } = null!;
    public Employee Author { get; set; } = null!;
}
