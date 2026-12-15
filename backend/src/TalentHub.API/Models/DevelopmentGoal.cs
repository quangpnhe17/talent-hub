namespace TalentHub.API.Models;

public class DevelopmentGoal : MutableEntity
{
    public Guid EmployeeId { get; set; }
    public Guid CreatedById { get; set; }
    // Năng lực cần phát triển (Title là hoạt động thực hành để đạt năng lực này)
    public CompetencyType CompetencyType { get; set; } = CompetencyType.EngineeringSkill;
    public string Competency { get; set; } = string.Empty;
    public ProficiencyLevel CurrentLevel { get; set; } = ProficiencyLevel.Developing;
    public ProficiencyLevel TargetLevel { get; set; } = ProficiencyLevel.Proficient;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string SuccessCriteria { get; set; } = string.Empty;
    public DateOnly StartOn { get; set; }
    public DateOnly DueOn { get; set; }
    public int Progress { get; set; }
    public GoalStatus Status { get; set; } = GoalStatus.Draft;
    public Guid? PlanItemId { get; set; }
    public string? ReturnReason { get; set; }
    public string? CancelReason { get; set; }
    public string? ExternalKey { get; set; }
    public DateTime? CompletedAt { get; set; }
    public DateTime? SubmittedForAcceptanceAt { get; set; }
    public DateTime? CancelledAt { get; set; }
    public Guid? ReplacesGoalId { get; set; }

    public Employee Employee { get; set; } = null!;
    public Employee CreatedBy { get; set; } = null!;
    public DevelopmentPlanItem? PlanItem { get; set; }
    public DevelopmentGoal? ReplacesGoal { get; set; }
    public ICollection<GoalUpdate> Updates { get; set; } = [];
    public ICollection<Evidence> Evidences { get; set; } = [];
    public ICollection<Feedback> Feedbacks { get; set; } = [];
}
