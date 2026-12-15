using TalentHub.API.Models;

namespace TalentHub.API.DTOs;

public record MentorAssignmentDto(
    Guid Id,
    Guid MentorId,
    string MentorCode,
    string MentorName,
    Guid MenteeId,
    string MenteeCode,
    string MenteeName,
    string MenteeGrade,
    DateOnly StartOn,
    DateOnly? EndOn,
    string Reason,
    string? EndReason,
    bool IsActive,
    string RowVersion,
    DateTime CreatedAt,
    MentorFocusArea? MentorFocusArea = null,
    string? MentorExpertise = null);

public record MentoringGoalBriefDto(
    Guid Id,
    string Title,
    DateOnly StartOn,
    DateOnly DueOn,
    int Progress,
    GoalStatus Status,
    bool IsOverdue,
    string? Competency = null);

public record MentoringFeedbackBriefDto(
    Guid Id,
    Guid? GoalId,
    string? GoalTitle,
    Guid AuthorId,
    string AuthorName,
    string Content,
    DateTime CreatedAt);

public record MentorAssignmentDetailDto(
    MentorAssignmentDto Assignment,
    IReadOnlyList<MentoringGoalBriefDto> Goals,
    IReadOnlyList<MentoringFeedbackBriefDto> Feedbacks,
    bool CanViewFeedbacks,
    bool CanWriteFeedback);

public record CreateMentorAssignmentRequest(
    Guid MentorId,
    Guid MenteeId,
    DateOnly StartOn,
    DateOnly? EndOn,
    string Reason);

public record ReplaceMentorRequest(
    Guid NewMentorId,
    DateOnly EffectiveOn,
    string Reason);

public record EndMentorAssignmentRequest(DateOnly EndOn, string Reason);


// ---- Bước 1: Đăng ký Mentor (ai làm Mentor, hướng dẫn về lĩnh vực gì, nhận tối đa bao nhiêu Mentee) ----

public record MentorProfileDto(
    Guid Id,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string Title,
    string Grade,
    MentorFocusArea FocusArea,
    string Expertise,
    int MaxMentees,
    int ActiveMenteeCount,
    bool IsActive,
    string RowVersion,
    DateTime CreatedAt,
    IReadOnlyList<MentorMenteeBriefDto> ActiveMentees);

public record MentorMenteeBriefDto(Guid AssignmentId, Guid EmployeeId, string Code, string FullName, DateOnly StartOn);

/// <summary>Một dòng trong bảng "Theo nhân sự": nhân sự và Mentor hiện tại (nếu có).</summary>
public record MenteeCoverageDto(
    Guid EmployeeId,
    string Code,
    string FullName,
    string Title,
    string Grade,
    bool IsMentor,
    Guid? AssignmentId,
    Guid? MentorId,
    string? MentorCode,
    string? MentorName,
    MentorFocusArea? MentorFocusArea,
    DateOnly? Since);

public record MentorCoverageDto(
    int ActiveEmployees,
    int WithMentor,
    int WithoutMentor,
    int ActiveMentors,
    PagedResult<MenteeCoverageDto> Employees);

public record CreateMentorProfileRequest(
    Guid EmployeeId,
    MentorFocusArea FocusArea,
    string Expertise,
    int MaxMentees);

public record UpdateMentorProfileRequest(
    MentorFocusArea FocusArea,
    string Expertise,
    int MaxMentees,
    bool IsActive);
