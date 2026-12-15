namespace TalentHub.API.Models;

public class DevelopmentPlanItem : MutableEntity
{
    public Guid PlanId { get; set; }
    // Năng lực cần phát triển (Title là hoạt động thực hành để đạt năng lực này)
    public CompetencyType CompetencyType { get; set; } = CompetencyType.EngineeringSkill;
    public string Competency { get; set; } = string.Empty;
    public ProficiencyLevel CurrentLevel { get; set; } = ProficiencyLevel.Developing;
    public ProficiencyLevel TargetLevel { get; set; } = ProficiencyLevel.Proficient;
    public string Title { get; set; } = string.Empty;
    public string SuccessCriteria { get; set; } = string.Empty;
    public DateOnly DueOn { get; set; }
    public bool IsReplacement { get; set; }
    public Guid? ReplacedItemId { get; set; }
    public bool ConfirmedByEmployee { get; set; }
    public string? ExternalKey { get; set; }

    public DevelopmentPlan Plan { get; set; } = null!;
    public DevelopmentGoal? LinkedGoal { get; set; }
}
