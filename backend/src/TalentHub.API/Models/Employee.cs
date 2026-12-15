namespace TalentHub.API.Models;

public class Employee : MutableEntity
{
    public string Code { get; set; } = string.Empty;
    public string NormalizedCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string NormalizedEmail { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Grade { get; set; } = string.Empty;
    public DateOnly JoinedOn { get; set; }
    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;
    public string? CareerDirection { get; set; }
    public string? NoPlanReason { get; set; }
    public string? Skills { get; set; }
    public string? Languages { get; set; }
    public string? OtherSkills { get; set; }
    public string? Certificates { get; set; }

    public User? User { get; set; }
    public ICollection<ProjectAssignment> ProjectAssignments { get; set; } = [];
    public MentorProfile? MentorProfile { get; set; }
    public ICollection<MentorAssignment> MentorAssignmentsAsMentor { get; set; } = [];
    public ICollection<MentorAssignment> MentorAssignmentsAsMentee { get; set; } = [];
    public ICollection<DevelopmentGoal> Goals { get; set; } = [];
}
