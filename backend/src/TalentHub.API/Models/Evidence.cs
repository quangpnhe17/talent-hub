namespace TalentHub.API.Models;

public class Evidence : AppendOnlyEntity
{
    public Guid GoalId { get; set; }
    public Guid AuthorId { get; set; }
    public EvidenceKind Kind { get; set; }
    public string? Content { get; set; }
    public string? StorageKey { get; set; }
    public string? FileName { get; set; }
    public string? ContentType { get; set; }
    public long? Size { get; set; }
    public string? ExternalKey { get; set; }

    public DevelopmentGoal Goal { get; set; } = null!;
    public Employee Author { get; set; } = null!;
}
