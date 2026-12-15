using Microsoft.EntityFrameworkCore;
using TalentHub.API.Services;
using TalentHub.API.Models;

namespace TalentHub.API.Data;

public class AppDbContext : DbContext
{
    private readonly IClock _clock;

    public AppDbContext(DbContextOptions<AppDbContext> options, IClock clock) : base(options)
    {
        _clock = clock;
    }

    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectAssignment> ProjectAssignments => Set<ProjectAssignment>();
    public DbSet<ProjectHeadAssignment> ProjectHeadAssignments => Set<ProjectHeadAssignment>();
    public DbSet<MentorAssignment> MentorAssignments => Set<MentorAssignment>();
    public DbSet<MentorProfile> MentorProfiles => Set<MentorProfile>();
    public DbSet<DevelopmentGoal> DevelopmentGoals => Set<DevelopmentGoal>();
    public DbSet<GoalUpdate> GoalUpdates => Set<GoalUpdate>();
    public DbSet<Evidence> Evidences => Set<Evidence>();
    public DbSet<Feedback> Feedbacks => Set<Feedback>();
    public DbSet<AssessmentCycle> AssessmentCycles => Set<AssessmentCycle>();
    public DbSet<AssessmentTemplate> AssessmentTemplates => Set<AssessmentTemplate>();
    public DbSet<AssessmentCriterion> AssessmentCriteria => Set<AssessmentCriterion>();
    public DbSet<CycleParticipant> CycleParticipants => Set<CycleParticipant>();
    public DbSet<AssessmentTask> AssessmentTasks => Set<AssessmentTask>();
    public DbSet<AssessmentResponse> AssessmentResponses => Set<AssessmentResponse>();
    public DbSet<AssessmentScore> AssessmentScores => Set<AssessmentScore>();
    public DbSet<AssessmentResult> AssessmentResults => Set<AssessmentResult>();
    public DbSet<CalibrationLog> CalibrationLogs => Set<CalibrationLog>();
    public DbSet<DevelopmentPlan> DevelopmentPlans => Set<DevelopmentPlan>();
    public DbSet<DevelopmentPlanItem> DevelopmentPlanItems => Set<DevelopmentPlanItem>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = _clock.UtcNow;
        foreach (var entry in ChangeTracker.Entries<MutableEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                if (entry.Entity.CreatedAt == default) entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
            }
        }

        foreach (var entry in ChangeTracker.Entries<AppendOnlyEntity>())
        {
            if (entry.State == EntityState.Added && entry.Entity.CreatedAt == default)
            {
                entry.Entity.CreatedAt = now;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure all MutableEntity and AppendOnlyEntity base columns
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (typeof(MutableEntity).IsAssignableFrom(entityType.ClrType))
            {
                modelBuilder.Entity(entityType.ClrType).Property(nameof(MutableEntity.RowVersion)).IsRowVersion();
                modelBuilder.Entity(entityType.ClrType).Property(nameof(MutableEntity.CreatedAt)).HasColumnType("datetime2");
                modelBuilder.Entity(entityType.ClrType).Property(nameof(MutableEntity.UpdatedAt)).HasColumnType("datetime2");
            }
            else if (typeof(AppendOnlyEntity).IsAssignableFrom(entityType.ClrType))
            {
                modelBuilder.Entity(entityType.ClrType).Property(nameof(AppendOnlyEntity.CreatedAt)).HasColumnType("datetime2");
            }
        }

        // 1. Employees
        modelBuilder.Entity<Employee>(e =>
        {
            e.ToTable("Employees", t =>
            {
                t.HasCheckConstraint("CK_Employees_Status", "[Status] IN ('Active', 'Inactive')");
            });
            e.Property(x => x.Code).HasMaxLength(30).IsUnicode(false).IsRequired();
            e.Property(x => x.NormalizedCode).HasMaxLength(30).IsUnicode(false).IsRequired();
            e.Property(x => x.FullName).HasMaxLength(150).IsRequired();
            e.Property(x => x.Email).HasMaxLength(254).IsRequired();
            e.Property(x => x.NormalizedEmail).HasMaxLength(254).IsRequired();
            e.Property(x => x.Title).HasMaxLength(100).IsRequired();
            e.Property(x => x.Grade).HasMaxLength(30).IsRequired();
            e.Property(x => x.CareerDirection).HasMaxLength(300);
            e.Property(x => x.NoPlanReason).HasMaxLength(500);
            e.Property(x => x.Skills).HasMaxLength(500);
            e.Property(x => x.Languages).HasMaxLength(300);
            e.Property(x => x.OtherSkills).HasMaxLength(500);
            e.Property(x => x.Certificates).HasMaxLength(500);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.HasIndex(x => x.NormalizedCode).IsUnique();
            e.HasIndex(x => x.NormalizedEmail).IsUnique();
        });

        // 2. Users
        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("Users", t =>
            {
                t.HasCheckConstraint("CK_Users_RolesMask", "[RolesMask] >= 1 AND [RolesMask] <= 15 AND ([RolesMask] & 1) = 1");
            });
            e.Property(x => x.PasswordHash).HasMaxLength(500).IsRequired();
            e.HasIndex(x => x.EmployeeId).IsUnique();
            e.HasOne(x => x.Employee)
                .WithOne(x => x.User)
                .HasForeignKey<User>(x => x.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 3. RefreshTokens
        modelBuilder.Entity<RefreshToken>(e =>
        {
            e.ToTable("RefreshTokens");
            e.Property(x => x.TokenHash).HasMaxLength(128).IsUnicode(false).IsRequired();
            e.Property(x => x.ExpiresAt).HasColumnType("datetime2");
            e.Property(x => x.RevokedAt).HasColumnType("datetime2");
            e.HasIndex(x => x.TokenHash).IsUnique();
            e.HasIndex(x => x.UserId);
            e.HasIndex(x => x.FamilyId);
            e.HasOne(x => x.User)
                .WithMany(x => x.RefreshTokens)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 4. Projects
        modelBuilder.Entity<Project>(e =>
        {
            e.ToTable("Projects", t =>
            {
                t.HasCheckConstraint("CK_Projects_Status", "[Status] IN ('Active', 'Closed')");
                t.HasCheckConstraint("CK_Projects_Type", "[Type] IN ('Unclassified', 'Internal', 'Client', 'Research')");
                t.HasCheckConstraint("CK_Projects_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");
            });
            e.Property(x => x.Code).HasMaxLength(30).IsUnicode(false).IsRequired();
            e.Property(x => x.NormalizedCode).HasMaxLength(30).IsUnicode(false).IsRequired();
            e.Property(x => x.Name).HasMaxLength(150).IsRequired();
            e.Property(x => x.Description).HasMaxLength(2000);
            e.Property(x => x.CloseReason).HasMaxLength(500);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.Type).HasConversion<string>().HasMaxLength(20).HasDefaultValue(ProjectType.Unclassified);
            e.HasIndex(x => x.NormalizedCode).IsUnique();
        });

        // 5. ProjectAssignments
        modelBuilder.Entity<ProjectAssignment>(e =>
        {
            e.ToTable("ProjectAssignments", t =>
            {
                t.HasCheckConstraint("CK_ProjectAssignments_Role", "[Role] IN ('PM', 'TL', 'Member')");
                t.HasCheckConstraint("CK_ProjectAssignments_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");
                t.HasCheckConstraint("CK_ProjectAssignments_Allocation", "[AllocationPercent] IS NULL OR ([AllocationPercent] >= 1 AND [AllocationPercent] <= 100)");
            });
            e.Property(x => x.Role).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.EndReason).HasMaxLength(500);
            e.Property(x => x.NeedsAllocationReview).HasDefaultValue(false);
            e.HasIndex(x => new { x.ProjectId, x.EmployeeId, x.Role });
            e.HasIndex(x => x.EmployeeId);
            e.HasIndex(x => new { x.EmployeeId, x.StartOn, x.EndExclusive });
            e.HasOne(x => x.Project)
                .WithMany(x => x.Assignments)
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Employee)
                .WithMany(x => x.ProjectAssignments)
                .HasForeignKey(x => x.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 5b. ProjectHeadAssignments
        modelBuilder.Entity<ProjectHeadAssignment>(e =>
        {
            e.ToTable("ProjectHeadAssignments", t =>
            {
                t.HasCheckConstraint("CK_ProjectHeadAssignments_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");
            });
            e.Property(x => x.EndReason).HasMaxLength(500);
            e.HasIndex(x => new { x.ProjectId, x.StartOn });
            e.HasIndex(x => x.HeadEmployeeId);
            e.HasOne(x => x.Project)
                .WithMany(x => x.HeadAssignments)
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.HeadEmployee)
                .WithMany()
                .HasForeignKey(x => x.HeadEmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 6. MentorAssignments
        modelBuilder.Entity<MentorAssignment>(e =>
        {
            e.ToTable("MentorAssignments", t =>
            {
                t.HasCheckConstraint("CK_MentorAssignments_NoSelf", "[MentorId] <> [MenteeId]");
                t.HasCheckConstraint("CK_MentorAssignments_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");
            });
            e.Property(x => x.Reason).HasMaxLength(500).IsRequired();
            e.Property(x => x.EndReason).HasMaxLength(500);
            e.Property(x => x.ExternalKey).HasMaxLength(100).IsUnicode(false);
            e.HasIndex(x => x.ExternalKey).IsUnique().HasFilter("[ExternalKey] IS NOT NULL");
            e.HasIndex(x => x.MentorId);
            e.HasIndex(x => x.MenteeId);
            e.HasOne(x => x.Mentor)
                .WithMany(x => x.MentorAssignmentsAsMentor)
                .HasForeignKey(x => x.MentorId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Mentee)
                .WithMany(x => x.MentorAssignmentsAsMentee)
                .HasForeignKey(x => x.MenteeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 6b. MentorProfiles (đăng ký Mentor trước khi phân công Mentee)
        modelBuilder.Entity<MentorProfile>(e =>
        {
            e.ToTable("MentorProfiles", t =>
                t.HasCheckConstraint("CK_MentorProfiles_MaxMentees", "[MaxMentees] BETWEEN 1 AND 20"));
            e.Property(x => x.FocusArea).HasConversion<string>().HasMaxLength(30).IsRequired();
            e.Property(x => x.Expertise).HasMaxLength(300).IsRequired();
            e.HasIndex(x => x.EmployeeId).IsUnique();
            e.HasOne(x => x.Employee)
                .WithOne(x => x.MentorProfile)
                .HasForeignKey<MentorProfile>(x => x.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 7. DevelopmentGoals
        modelBuilder.Entity<DevelopmentGoal>(e =>
        {
            e.Property(x => x.CompetencyType).HasConversion<string>().HasMaxLength(30).IsRequired();
            e.Property(x => x.Competency).HasMaxLength(150).IsRequired();
            e.Property(x => x.CurrentLevel).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.TargetLevel).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.ToTable("DevelopmentGoals", t =>
            {
                t.HasCheckConstraint("CK_DevelopmentGoals_Progress", "[Progress] >= 0 AND [Progress] <= 100");
                t.HasCheckConstraint("CK_DevelopmentGoals_Status", "[Status] IN ('Draft', 'Pending', 'InProgress', 'InReview', 'Completed', 'Cancelled')");
                t.HasCheckConstraint("CK_DevelopmentGoals_Dates", "[DueOn] >= [StartOn]");
            });
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.Property(x => x.Description).HasMaxLength(2000).IsRequired();
            e.Property(x => x.SuccessCriteria).HasMaxLength(2000).IsRequired();
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.ReturnReason).HasMaxLength(1000);
            e.Property(x => x.CancelReason).HasMaxLength(1000);
            e.Property(x => x.ExternalKey).HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.CompletedAt).HasColumnType("datetime2");
            e.Property(x => x.SubmittedForAcceptanceAt).HasColumnType("datetime2");
            e.Property(x => x.CancelledAt).HasColumnType("datetime2");
            e.HasIndex(x => x.ExternalKey).IsUnique().HasFilter("[ExternalKey] IS NOT NULL");
            e.HasIndex(x => x.EmployeeId);
            e.HasIndex(x => x.CreatedById);
            e.HasIndex(x => x.PlanItemId).IsUnique().HasFilter("[PlanItemId] IS NOT NULL");
            e.HasOne(x => x.Employee)
                .WithMany(x => x.Goals)
                .HasForeignKey(x => x.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.CreatedBy)
                .WithMany()
                .HasForeignKey(x => x.CreatedById)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.PlanItem)
                .WithOne(x => x.LinkedGoal)
                .HasForeignKey<DevelopmentGoal>(x => x.PlanItemId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.ReplacesGoal)
                .WithMany()
                .HasForeignKey(x => x.ReplacesGoalId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 8. GoalUpdates
        modelBuilder.Entity<GoalUpdate>(e =>
        {
            e.ToTable("GoalUpdates", t =>
            {
                t.HasCheckConstraint("CK_GoalUpdates_Progress", "[Progress] >= 0 AND [Progress] <= 100");
            });
            e.Property(x => x.Note).HasMaxLength(2000).IsRequired();
            e.HasIndex(x => x.GoalId);
            e.HasOne(x => x.Goal)
                .WithMany(x => x.Updates)
                .HasForeignKey(x => x.GoalId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Author)
                .WithMany()
                .HasForeignKey(x => x.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 9. Evidences
        modelBuilder.Entity<Evidence>(e =>
        {
            e.ToTable("Evidences", t =>
            {
                t.HasCheckConstraint("CK_Evidences_Kind", "[Kind] IN ('Link', 'Text', 'File')");
            });
            e.Property(x => x.Kind).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.Content).HasMaxLength(2000);
            e.Property(x => x.StorageKey).HasMaxLength(200).IsUnicode(false);
            e.Property(x => x.FileName).HasMaxLength(255);
            e.Property(x => x.ContentType).HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.ExternalKey).HasMaxLength(100).IsUnicode(false);
            e.HasIndex(x => x.ExternalKey).IsUnique().HasFilter("[ExternalKey] IS NOT NULL");
            e.HasIndex(x => x.GoalId);
            e.HasOne(x => x.Goal)
                .WithMany(x => x.Evidences)
                .HasForeignKey(x => x.GoalId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Author)
                .WithMany()
                .HasForeignKey(x => x.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 10. Feedbacks
        modelBuilder.Entity<Feedback>(e =>
        {
            e.ToTable("Feedbacks");
            e.Property(x => x.Content).HasMaxLength(4000).IsRequired();
            e.Property(x => x.AcceptanceDecision).HasMaxLength(50).IsUnicode(false);
            e.HasIndex(x => x.GoalId);
            e.HasIndex(x => x.MentorAssignmentId);
            e.HasOne(x => x.Goal)
                .WithMany(x => x.Feedbacks)
                .HasForeignKey(x => x.GoalId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.MentorAssignment)
                .WithMany(x => x.Feedbacks)
                .HasForeignKey(x => x.MentorAssignmentId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Author)
                .WithMany()
                .HasForeignKey(x => x.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 11. AssessmentCycles
        modelBuilder.Entity<AssessmentCycle>(e =>
        {
            e.ToTable("AssessmentCycles", t =>
            {
                t.HasCheckConstraint("CK_AssessmentCycles_Status", "[Status] IN ('Draft', 'Open', 'Reviewing', 'Approved', 'Published', 'Closed', 'Cancelled')");
                t.HasCheckConstraint("CK_AssessmentCycles_Dates", "[ObservationEndExclusive] > [ObservationStart] AND [SubmissionStart] >= [ObservationEndExclusive] AND [SubmissionEndExclusive] > [SubmissionStart]");
                t.HasCheckConstraint("CK_AssessmentCycles_ScoringVersion", "[ScoringVersion] IN (1, 2)");
            });
            e.Property(x => x.Name).HasMaxLength(150).IsRequired();
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.PublishedAt).HasColumnType("datetime2");
            e.Property(x => x.CancellationReason).HasMaxLength(1000);
            e.Property(x => x.OpenIdempotencyKey).HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.ScoringVersion).HasDefaultValue(1);
        });

        // 12. AssessmentTemplates
        modelBuilder.Entity<AssessmentTemplate>(e =>
        {
            e.ToTable("AssessmentTemplates", t =>
            {
                t.HasCheckConstraint("CK_AssessmentTemplates_Source", "[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')");
                t.HasCheckConstraint("CK_AssessmentTemplates_TargetRole", "[TargetRole] IS NULL OR [TargetRole] IN ('PM', 'TL', 'Member')");
            });
            e.Property(x => x.Source).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.TargetRole).HasConversion<string>().HasMaxLength(20);
            e.HasIndex(x => new { x.CycleId, x.Source, x.TargetRole }).IsUnique().HasFilter(null);
            e.HasOne(x => x.Cycle)
                .WithMany(x => x.Templates)
                .HasForeignKey(x => x.CycleId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 13. AssessmentCriteria
        modelBuilder.Entity<AssessmentCriterion>(e =>
        {
            e.ToTable("AssessmentCriteria", t =>
            {
                t.HasCheckConstraint("CK_AssessmentCriteria_Weight", "[Weight] >= 0 AND [Weight] <= 1");
            });
            e.Property(x => x.Code).HasMaxLength(50).IsUnicode(false).IsRequired();
            e.Property(x => x.Label).HasMaxLength(150).IsRequired();
            e.Property(x => x.Weight).HasPrecision(9, 4);
            e.Property(x => x.RubricJson).IsRequired();
            e.HasIndex(x => new { x.TemplateId, x.Code }).IsUnique();
            e.HasOne(x => x.Template)
                .WithMany(x => x.Criteria)
                .HasForeignKey(x => x.TemplateId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 14. CycleParticipants
        modelBuilder.Entity<CycleParticipant>(e =>
        {
            e.ToTable("CycleParticipants", t =>
            {
                t.HasCheckConstraint("CK_CycleParticipants_Eligibility", "[EligibilityStatus] IN ('Eligible', 'Excluded')");
            });
            e.Property(x => x.EligibilityStatus).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.Reason).HasMaxLength(500);
            e.Property(x => x.ExpectedPerfEffortDays).HasPrecision(9, 4);
            e.Property(x => x.ExpectedPmEffortDays).HasPrecision(9, 4);
            e.Property(x => x.ExpectedTlEffortDays).HasPrecision(9, 4);
            e.Property(x => x.ExpectedHeadEffortDays).HasPrecision(9, 4);
            e.Property(x => x.UncoveredPmEffortDays).HasPrecision(9, 4);
            e.Property(x => x.UncoveredTlEffortDays).HasPrecision(9, 4);
            e.Property(x => x.UncoveredHeadEffortDays).HasPrecision(9, 4);
            e.HasIndex(x => new { x.CycleId, x.EmployeeId }).IsUnique();
            e.HasIndex(x => x.EmployeeId);
            e.HasOne(x => x.Cycle)
                .WithMany(x => x.Participants)
                .HasForeignKey(x => x.CycleId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Employee)
                .WithMany()
                .HasForeignKey(x => x.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 15. AssessmentTasks
        modelBuilder.Entity<AssessmentTask>(e =>
        {
            e.ToTable("AssessmentTasks", t =>
            {
                t.HasCheckConstraint("CK_AssessmentTasks_Source", "[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')");
                t.HasCheckConstraint("CK_AssessmentTasks_EvaluateeRole", "[EvaluateeRole] IS NULL OR [EvaluateeRole] IN ('PM', 'TL', 'Member')");
                t.HasCheckConstraint("CK_AssessmentTasks_Status", "[Status] IN ('Pending', 'Draft', 'Submitted', 'Expired', 'Superseded', 'Waived')");
                t.HasCheckConstraint("CK_AssessmentTasks_ObservedDays", "[ObservedDays] > 0");
                t.HasCheckConstraint("CK_AssessmentTasks_Allocation", "[AllocationPercent] >= 1 AND [AllocationPercent] <= 100");
                t.HasCheckConstraint("CK_AssessmentTasks_EffectiveEffort", "[EffectiveEffortDays] >= 0");
            });
            e.Property(x => x.Source).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.EvaluateeRole).HasConversion<string>().HasMaxLength(20);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.AssignmentKey).HasMaxLength(260).IsUnicode(false).IsRequired();
            e.Property(x => x.SegmentKey).HasMaxLength(160).IsUnicode(false);
            e.Property(x => x.AllocationPercent).HasDefaultValue(100);
            e.Property(x => x.EffectiveEffortDays).HasPrecision(9, 4);
            e.Property(x => x.WaiverReason).HasMaxLength(1000);
            e.Property(x => x.ReplacementReason).HasMaxLength(1000);
            e.HasIndex(x => new { x.ParticipantId, x.Source, x.AssignmentKey })
                .IsUnique()
                .HasFilter("[ReplacementOfId] IS NULL");
            e.HasIndex(x => x.EvaluatorId);
            e.HasIndex(x => x.ParticipantId);
            e.HasOne(x => x.Participant)
                .WithMany(x => x.Tasks)
                .HasForeignKey(x => x.ParticipantId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Evaluator)
                .WithMany()
                .HasForeignKey(x => x.EvaluatorId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Template)
                .WithMany(x => x.Tasks)
                .HasForeignKey(x => x.TemplateId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Project)
                .WithMany()
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.ReplacementOf)
                .WithMany()
                .HasForeignKey(x => x.ReplacementOfId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 16. AssessmentResponses
        modelBuilder.Entity<AssessmentResponse>(e =>
        {
            e.ToTable("AssessmentResponses");
            e.Property(x => x.Comment).HasMaxLength(4000);
            e.Property(x => x.SubmittedAt).HasColumnType("datetime2");
            e.HasIndex(x => x.TaskId).IsUnique();
            e.HasOne(x => x.Task)
                .WithOne(x => x.Response)
                .HasForeignKey<AssessmentResponse>(x => x.TaskId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 17. AssessmentScores
        modelBuilder.Entity<AssessmentScore>(e =>
        {
            e.ToTable("AssessmentScores", t =>
            {
                t.HasCheckConstraint("CK_AssessmentScores_Score", "[Score] >= 1 AND [Score] <= 5");
            });
            e.Property(x => x.Comment).HasMaxLength(2000);
            e.HasIndex(x => new { x.ResponseId, x.CriterionId }).IsUnique();
            e.HasOne(x => x.Response)
                .WithMany(x => x.Scores)
                .HasForeignKey(x => x.ResponseId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Criterion)
                .WithMany()
                .HasForeignKey(x => x.CriterionId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 18. AssessmentResults
        modelBuilder.Entity<AssessmentResult>(e =>
        {
            e.ToTable("AssessmentResults", t =>
            {
                t.HasCheckConstraint("CK_AssessmentResults_Status", "[Status] IN ('Calculated', 'InsufficientData', 'Reviewed', 'Approved')");
                t.HasCheckConstraint("CK_AssessmentResults_RawBox", "[RawBox] IS NULL OR ([RawBox] >= 1 AND [RawBox] <= 9)");
                t.HasCheckConstraint("CK_AssessmentResults_FinalBox", "[FinalBox] IS NULL OR ([FinalBox] >= 1 AND [FinalBox] <= 9)");
                t.HasCheckConstraint("CK_AssessmentResults_ScoringVersion", "[ScoringVersion] IN (1, 2)");
            });
            e.Property(x => x.ScoringVersion).HasDefaultValue(1);
            e.Property(x => x.PmScore).HasPrecision(9, 4);
            e.Property(x => x.TlScore).HasPrecision(9, 4);
            e.Property(x => x.HeadScore).HasPrecision(9, 4);
            e.Property(x => x.MentorScore).HasPrecision(9, 4);
            e.Property(x => x.PmCoverage).HasPrecision(9, 4);
            e.Property(x => x.TlCoverage).HasPrecision(9, 4);
            e.Property(x => x.HeadCoverage).HasPrecision(9, 4);
            e.Property(x => x.MentorCoverage).HasPrecision(9, 4);
            e.Property(x => x.PerformanceCoverage).HasPrecision(9, 4);
            e.Property(x => x.ProjectParticipationRatio).HasPrecision(9, 4);
            e.Property(x => x.RawPerformance).HasPrecision(9, 4);
            e.Property(x => x.RawPotential).HasPrecision(9, 4);
            e.Property(x => x.FinalPerformance).HasPrecision(9, 4);
            e.Property(x => x.FinalPotential).HasPrecision(9, 4);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(25).IsRequired();
            e.Property(x => x.Summary).HasMaxLength(2000);
            e.Property(x => x.ApprovedAt).HasColumnType("datetime2");
            e.HasIndex(x => x.ParticipantId).IsUnique();
            e.HasOne(x => x.Participant)
                .WithOne(x => x.Result)
                .HasForeignKey<AssessmentResult>(x => x.ParticipantId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.ApprovedBy)
                .WithMany()
                .HasForeignKey(x => x.ApprovedById)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 19. CalibrationLogs
        modelBuilder.Entity<CalibrationLog>(e =>
        {
            e.ToTable("CalibrationLogs");
            e.Property(x => x.OldPerformance).HasPrecision(9, 4);
            e.Property(x => x.NewPerformance).HasPrecision(9, 4);
            e.Property(x => x.OldPotential).HasPrecision(9, 4);
            e.Property(x => x.NewPotential).HasPrecision(9, 4);
            e.Property(x => x.Reason).HasMaxLength(2000).IsRequired();
            e.HasIndex(x => x.ResultId);
            e.HasOne(x => x.Result)
                .WithMany(x => x.CalibrationLogs)
                .HasForeignKey(x => x.ResultId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Actor)
                .WithMany()
                .HasForeignKey(x => x.ActorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 20. DevelopmentPlans
        modelBuilder.Entity<DevelopmentPlan>(e =>
        {
            e.ToTable("DevelopmentPlans", t =>
            {
                t.HasCheckConstraint("CK_DevelopmentPlans_Status", "[Status] IN ('Draft', 'Active', 'NeedsAttention', 'Completed', 'Cancelled')");
            });
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(25).IsRequired();
            e.Property(x => x.CancelReason).HasMaxLength(1000);
            e.Property(x => x.ExternalKey).HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.CareerDirection).HasMaxLength(300);
            e.Property(x => x.Reason).HasMaxLength(1000);
            e.Property(x => x.AttentionReason).HasMaxLength(1000);
            e.Property(x => x.ActivatedAt).HasColumnType("datetime2");
            e.Property(x => x.CompletedAt).HasColumnType("datetime2");
            e.Property(x => x.CancelledAt).HasColumnType("datetime2");
            e.HasIndex(x => x.ExternalKey).IsUnique().HasFilter("[ExternalKey] IS NOT NULL");
            e.HasIndex(x => x.ResultId).IsUnique().HasFilter("[ResultId] IS NOT NULL");
            e.HasIndex(x => x.EmployeeId);
            e.HasIndex(x => x.MentorId);
            e.HasOne(x => x.Result)
                .WithOne(x => x.DevelopmentPlan)
                .HasForeignKey<DevelopmentPlan>(x => x.ResultId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.PreviousPlan)
                .WithMany()
                .HasForeignKey(x => x.PreviousPlanId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Employee)
                .WithMany()
                .HasForeignKey(x => x.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Mentor)
                .WithMany()
                .HasForeignKey(x => x.MentorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 21. DevelopmentPlanItems
        modelBuilder.Entity<DevelopmentPlanItem>(e =>
        {
            e.ToTable("DevelopmentPlanItems");
            e.Property(x => x.CompetencyType).HasConversion<string>().HasMaxLength(30).IsRequired();
            e.Property(x => x.Competency).HasMaxLength(150).IsRequired();
            e.Property(x => x.CurrentLevel).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.TargetLevel).HasConversion<string>().HasMaxLength(20).IsRequired();
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.Property(x => x.SuccessCriteria).HasMaxLength(2000).IsRequired();
            e.Property(x => x.ExternalKey).HasMaxLength(100).IsUnicode(false);
            e.HasIndex(x => x.ExternalKey).IsUnique().HasFilter("[ExternalKey] IS NOT NULL");
            e.HasIndex(x => x.PlanId);
            e.HasOne(x => x.Plan)
                .WithMany(x => x.Items)
                .HasForeignKey(x => x.PlanId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 22. AuditLogs
        modelBuilder.Entity<AuditLog>(e =>
        {
            e.ToTable("AuditLogs");
            e.Property(x => x.Action).HasMaxLength(100).IsUnicode(false).IsRequired();
            e.Property(x => x.EntityType).HasMaxLength(100).IsUnicode(false).IsRequired();
            e.Property(x => x.EntityId).HasMaxLength(100).IsUnicode(false).IsRequired();
            e.Property(x => x.Reason).HasMaxLength(1000);
            e.Property(x => x.CorrelationId).HasMaxLength(100).IsUnicode(false).IsRequired();
            e.HasIndex(x => new { x.EntityType, x.EntityId });
            e.HasIndex(x => x.CreatedAt);
        });
    }
}

