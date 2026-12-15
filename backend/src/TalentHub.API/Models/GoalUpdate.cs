namespace TalentHub.API.Models;

public class GoalUpdate : AppendOnlyEntity
{
    public Guid GoalId { get; set; }
    public Guid AuthorId { get; set; }
    public int Progress { get; set; }
    public string Note { get; set; } = string.Empty;

    public DevelopmentGoal Goal { get; set; } = null!;
    public Employee Author { get; set; } = null!;
}
