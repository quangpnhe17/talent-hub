namespace TalentHub.API.Repositories;

public interface IUnitOfWork
{
    IEmployeeRepository Employees { get; }
    IUserRepository Users { get; }
    IRefreshTokenRepository RefreshTokens { get; }
    IProjectRepository Projects { get; }
    IProjectAssignmentRepository ProjectAssignments { get; }
    IProjectHeadAssignmentRepository ProjectHeadAssignments { get; }
    IMentorAssignmentRepository MentorAssignments { get; }
    IMentorProfileRepository MentorProfiles { get; }
    IDevelopmentGoalRepository DevelopmentGoals { get; }
    IGoalUpdateRepository GoalUpdates { get; }
    IEvidenceRepository Evidences { get; }
    IFeedbackRepository Feedbacks { get; }
    IAssessmentCycleRepository AssessmentCycles { get; }
    IAssessmentTemplateRepository AssessmentTemplates { get; }
    IAssessmentCriterionRepository AssessmentCriteria { get; }
    ICycleParticipantRepository CycleParticipants { get; }
    IAssessmentTaskRepository AssessmentTasks { get; }
    IAssessmentResponseRepository AssessmentResponses { get; }
    IAssessmentScoreRepository AssessmentScores { get; }
    IAssessmentResultRepository AssessmentResults { get; }
    ICalibrationLogRepository CalibrationLogs { get; }
    IDevelopmentPlanRepository DevelopmentPlans { get; }
    IDevelopmentPlanItemRepository DevelopmentPlanItems { get; }
    IAuditLogRepository AuditLogs { get; }

    Task<int> SaveChangesAsync(CancellationToken ct = default);
    Task<TResult> ExecuteInSerializableTransactionAsync<TResult>(Func<CancellationToken, Task<TResult>> operation, CancellationToken ct = default);
    Task ExecuteInSerializableTransactionAsync(Func<CancellationToken, Task> operation, CancellationToken ct = default);
}
