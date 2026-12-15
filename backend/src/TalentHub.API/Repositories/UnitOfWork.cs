using System.Data;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.Data;

namespace TalentHub.API.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _db;

    public UnitOfWork(
        AppDbContext db,
        IEmployeeRepository employees,
        IUserRepository users,
        IRefreshTokenRepository refreshTokens,
        IProjectRepository projects,
        IProjectAssignmentRepository projectAssignments,
        IProjectHeadAssignmentRepository projectHeadAssignments,
        IMentorAssignmentRepository mentorAssignments,
        IMentorProfileRepository mentorProfiles,
        IDevelopmentGoalRepository developmentGoals,
        IGoalUpdateRepository goalUpdates,
        IEvidenceRepository evidences,
        IFeedbackRepository feedbacks,
        IAssessmentCycleRepository assessmentCycles,
        IAssessmentTemplateRepository assessmentTemplates,
        IAssessmentCriterionRepository assessmentCriteria,
        ICycleParticipantRepository cycleParticipants,
        IAssessmentTaskRepository assessmentTasks,
        IAssessmentResponseRepository assessmentResponses,
        IAssessmentScoreRepository assessmentScores,
        IAssessmentResultRepository assessmentResults,
        ICalibrationLogRepository calibrationLogs,
        IDevelopmentPlanRepository developmentPlans,
        IDevelopmentPlanItemRepository developmentPlanItems,
        IAuditLogRepository auditLogs)
    {
        _db = db;
        Employees = employees;
        Users = users;
        RefreshTokens = refreshTokens;
        Projects = projects;
        ProjectAssignments = projectAssignments;
        ProjectHeadAssignments = projectHeadAssignments;
        MentorAssignments = mentorAssignments;
        MentorProfiles = mentorProfiles;
        DevelopmentGoals = developmentGoals;
        GoalUpdates = goalUpdates;
        Evidences = evidences;
        Feedbacks = feedbacks;
        AssessmentCycles = assessmentCycles;
        AssessmentTemplates = assessmentTemplates;
        AssessmentCriteria = assessmentCriteria;
        CycleParticipants = cycleParticipants;
        AssessmentTasks = assessmentTasks;
        AssessmentResponses = assessmentResponses;
        AssessmentScores = assessmentScores;
        AssessmentResults = assessmentResults;
        CalibrationLogs = calibrationLogs;
        DevelopmentPlans = developmentPlans;
        DevelopmentPlanItems = developmentPlanItems;
        AuditLogs = auditLogs;
    }

    public IEmployeeRepository Employees { get; }
    public IUserRepository Users { get; }
    public IRefreshTokenRepository RefreshTokens { get; }
    public IProjectRepository Projects { get; }
    public IProjectAssignmentRepository ProjectAssignments { get; }
    public IProjectHeadAssignmentRepository ProjectHeadAssignments { get; }
    public IMentorAssignmentRepository MentorAssignments { get; }
    public IMentorProfileRepository MentorProfiles { get; }
    public IDevelopmentGoalRepository DevelopmentGoals { get; }
    public IGoalUpdateRepository GoalUpdates { get; }
    public IEvidenceRepository Evidences { get; }
    public IFeedbackRepository Feedbacks { get; }
    public IAssessmentCycleRepository AssessmentCycles { get; }
    public IAssessmentTemplateRepository AssessmentTemplates { get; }
    public IAssessmentCriterionRepository AssessmentCriteria { get; }
    public ICycleParticipantRepository CycleParticipants { get; }
    public IAssessmentTaskRepository AssessmentTasks { get; }
    public IAssessmentResponseRepository AssessmentResponses { get; }
    public IAssessmentScoreRepository AssessmentScores { get; }
    public IAssessmentResultRepository AssessmentResults { get; }
    public ICalibrationLogRepository CalibrationLogs { get; }
    public IDevelopmentPlanRepository DevelopmentPlans { get; }
    public IDevelopmentPlanItemRepository DevelopmentPlanItems { get; }
    public IAuditLogRepository AuditLogs { get; }

    public Task<int> SaveChangesAsync(CancellationToken ct = default) => _db.SaveChangesAsync(ct);

    public async Task<TResult> ExecuteInSerializableTransactionAsync<TResult>(Func<CancellationToken, Task<TResult>> operation, CancellationToken ct = default)
    {
        if (_db.Database.CurrentTransaction is not null)
            return await operation(ct);

        var strategy = _db.Database.CreateExecutionStrategy();
        return await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
            var result = await operation(ct);
            await tx.CommitAsync(ct);
            return result;
        });
    }

    public async Task ExecuteInSerializableTransactionAsync(Func<CancellationToken, Task> operation, CancellationToken ct = default)
    {
        if (_db.Database.CurrentTransaction is not null)
        {
            await operation(ct);
            return;
        }

        var strategy = _db.Database.CreateExecutionStrategy();
        await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
            await operation(ct);
            await tx.CommitAsync(ct);
        });
    }
}

