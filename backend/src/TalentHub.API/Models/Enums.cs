namespace TalentHub.API.Models;

[Flags]
public enum RolesMask
{
    None = 0,
    Employee = 1,
    HRBP = 2,
    BUHead = 4,
    SysAdmin = 8
}

public enum EmployeeStatus
{
    Active,
    Inactive
}

public enum ProjectStatus
{
    Active,
    Closed
}

public enum ProjectType
{
    Unclassified,
    Internal,
    Client,
    Research
}

public enum ProjectRole
{
    PM,
    TL,
    Member
}

public enum GoalStatus
{
    Draft,
    Pending,
    InProgress,
    InReview,
    Completed,
    Cancelled
}

public enum EvidenceKind
{
    Link,
    Text,
    File
}

public enum CycleStatus
{
    Draft,
    Open,
    Reviewing,
    Approved,
    Published,
    Closed,
    Cancelled
}

public enum AssessmentSource
{
    PM,
    TL,
    Mentor,
    Self,
    Head
}

public enum EligibilityStatus
{
    Eligible,
    Excluded
}

public enum AssessmentTaskStatus
{
    Pending,
    Draft,
    Submitted,
    Expired,
    Superseded,
    Waived
}

public enum AssessmentResultStatus
{
    Calculated,
    InsufficientData,
    Reviewed,
    Approved
}

public enum DevelopmentPlanStatus
{
    Draft,
    Active,
    NeedsAttention,
    Completed,
    Cancelled
}


public enum MentorFocusArea
{
    Technical,
    Leadership,
    ProjectManagement,
    BusinessDomain,
    Quality,
    Career,
    SoftSkills
}

/// <summary>Loại năng lực cần phát triển — gắn với vai trò (BA: nghiệp vụ, Dev/Test: công nghệ & kỹ năng kỹ thuật, PM: quản lý).</summary>
public enum CompetencyType
{
    Domain,
    Technology,
    EngineeringSkill,
    Management,
    SoftSkill
}

public enum ProficiencyLevel
{
    Basic = 1,
    Developing = 2,
    Proficient = 3,
    Advanced = 4,
    Expert = 5
}
