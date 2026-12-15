using TalentHub.API.Models;

namespace TalentHub.API.DTOs;

public record GoalDto(
    Guid Id,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    Guid CreatedById,
    string CreatedByName,
    string Title,
    string Description,
    string SuccessCriteria,
    DateOnly StartOn,
    DateOnly DueOn,
    int Progress,
    GoalStatus Status,
    bool IsOverdue,
    Guid? PlanItemId,
    string? ReturnReason,
    string? CancelReason,
    string RowVersion,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    CompetencyType CompetencyType,
    string Competency,
    ProficiencyLevel CurrentLevel,
    ProficiencyLevel TargetLevel);

public record GoalUpdateDto(Guid Id, Guid AuthorId, string AuthorName, int Progress, string Note, DateTime CreatedAt);
public record EvidenceDto(Guid Id, Guid AuthorId, string AuthorName, EvidenceKind Kind, string? Content, string? FileName, string? ContentType, long? Size, DateTime CreatedAt);
public record FeedbackDto(Guid Id, Guid? GoalId, Guid MentorAssignmentId, Guid AuthorId, string AuthorName, string Content, DateTime CreatedAt);

public record GoalDetailDto(
    GoalDto Goal,
    IReadOnlyList<GoalUpdateDto> Updates,
    IReadOnlyList<EvidenceDto> Evidences,
    IReadOnlyList<FeedbackDto> Feedbacks,
    bool CanViewFeedbacks,
    bool IsOwner,
    bool IsCurrentMentor,
    bool HasCurrentMentor);

public record CreateGoalRequest(
    Guid EmployeeId,
    string Title,
    string Description,
    string SuccessCriteria,
    DateOnly StartOn,
    DateOnly DueOn,
    CompetencyType CompetencyType = CompetencyType.EngineeringSkill,
    string? Competency = null,
    ProficiencyLevel CurrentLevel = ProficiencyLevel.Developing,
    ProficiencyLevel TargetLevel = ProficiencyLevel.Proficient);

public record UpdateGoalRequest(
    string? Title,
    string? Description,
    string? SuccessCriteria,
    DateOnly? StartOn,
    DateOnly? DueOn,
    CompetencyType? CompetencyType = null,
    string? Competency = null,
    ProficiencyLevel? CurrentLevel = null,
    ProficiencyLevel? TargetLevel = null);

public record GoalReasonRequest(string Reason);
public record AddGoalUpdateRequest(int Progress, string Note);
public record AddTextOrLinkEvidenceRequest(EvidenceKind Kind, string Content);
public record CreateFeedbackRequest(Guid MentorAssignmentId, Guid? GoalId, string Content);

public record EvidenceFileDownload(Stream Content, string ContentType, string FileName);

