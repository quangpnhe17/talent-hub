using TalentHub.API.Models;

namespace TalentHub.API.DTOs;

public record ProjectDto(
    Guid Id,
    string Code,
    string Name,
    string? Description,
    DateOnly StartOn,
    DateOnly? EndOn,
    ProjectStatus Status,
    string? CloseReason,
    string? CurrentPmName,
    string? CurrentTlName,
    int ActiveMemberCount,
    bool HasActivePmAndTl,
    string RowVersion,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    ProjectType Type = ProjectType.Unclassified,
    bool IsEndingSoon = false,
    int AssignedEmployeeCount = 0,
    Guid? CurrentHeadId = null,
    string? CurrentHeadName = null,
    bool HasActiveHead = false,
    bool HasAllocationConflicts = false);

public record ProjectAssignmentDto(
    Guid Id,
    Guid ProjectId,
    string ProjectCode,
    string ProjectName,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeTitle,
    ProjectRole Role,
    DateOnly StartOn,
    DateOnly? EndOn,
    string? EndReason,
    bool IsActive,
    string RowVersion,
    string? AssignedByName = null,
    int? AllocationPercent = 100,
    bool NeedsAllocationReview = false,
    string? RetroactiveCycleWarning = null);

public record ProjectHeadAssignmentDto(
    Guid Id,
    Guid ProjectId,
    Guid HeadEmployeeId,
    string HeadEmployeeCode,
    string HeadEmployeeName,
    DateOnly StartOn,
    DateOnly? EndOn,
    string? EndReason,
    bool IsActive,
    string RowVersion,
    string? RetroactiveCycleWarning = null);

public record ProjectDetailDto(
    ProjectDto Project,
    IReadOnlyList<ProjectAssignmentDto> Assignments,
    IReadOnlyList<ProjectHeadAssignmentDto>? HeadAssignments = null);

public record CreateProjectRequest(
    string Code,
    string Name,
    string? Description,
    DateOnly StartOn,
    DateOnly? EndOn,
    ProjectType Type = ProjectType.Unclassified);

public record UpdateProjectRequest(
    string? Name,
    string? Description,
    DateOnly? StartOn,
    DateOnly? EndOn,
    ProjectType? Type = null);

public record CloseProjectRequest(DateOnly EndOn, string Reason);

public record CreateProjectAssignmentRequest(
    Guid EmployeeId,
    ProjectRole Role,
    DateOnly StartOn,
    DateOnly? EndOn,
    int AllocationPercent = 100);

public record EndProjectAssignmentRequest(DateOnly EndOn, string Reason);

public record ReplaceProjectRoleRequest(
    ProjectRole Role,
    Guid NewEmployeeId,
    DateOnly EffectiveOn,
    string Reason,
    int AllocationPercent = 100);

public record ChangeProjectAssignmentRequest(
    ProjectRole NewRole,
    int NewAllocationPercent,
    DateOnly EffectiveOn,
    string Reason);

public record BatchTransitionOperation(
    string Action, // "End" | "Change" | "Add"
    Guid? AssignmentId,
    Guid? EmployeeId,
    ProjectRole? Role,
    int? AllocationPercent,
    DateOnly? EndOn = null);

public record BatchTransitionAssignmentsRequest(
    DateOnly EffectiveOn,
    string Reason,
    IReadOnlyList<BatchTransitionOperation> Operations);

public record BatchTransitionResultDto(
    IReadOnlyList<ProjectAssignmentDto> AffectedAssignments,
    string? RetroactiveCycleWarning = null);

public record CreateProjectHeadAssignmentRequest(
    Guid HeadEmployeeId,
    DateOnly StartOn,
    DateOnly? EndOn);

public record ReplaceProjectHeadRequest(
    Guid NewHeadEmployeeId,
    DateOnly EffectiveOn,
    string Reason);

public record ResolveAllocationConflictItem(Guid AssignmentId, int AllocationPercent);

public record ResolveAllocationConflictsRequest(IReadOnlyList<ResolveAllocationConflictItem> Items);

public record EmployeeAllocationSummaryDto(
    Guid EmployeeId,
    int CurrentTotalAllocationPercent,
    bool HasUnresolvedConflicts,
    IReadOnlyList<ProjectAssignmentDto> ActiveAssignments,
    IReadOnlyList<ProjectAssignmentDto> ConflictAssignments);
