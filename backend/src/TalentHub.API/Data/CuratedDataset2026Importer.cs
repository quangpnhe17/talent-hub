using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.Models;
using TalentHub.API.Repositories;
using TalentHub.API.Services;

namespace TalentHub.API.Data;

internal sealed class CuratedDataset2026Importer(IServiceProvider services)
{
    private const string ImportAuditAction = "CURATED_DATASET_2026_IMPORT";
    private const string DatabaseName = "PeopleCoreDemo2026";

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private readonly AppDbContext _db = services.GetRequiredService<AppDbContext>();
    private readonly IUnitOfWork _uow = services.GetRequiredService<IUnitOfWork>();
    private readonly IFileStorage _storage = services.GetRequiredService<IFileStorage>();
    private readonly IAuditService _audit = services.GetRequiredService<IAuditService>();

    public static async Task RunAsync(IServiceProvider services, string datasetDir, CancellationToken ct = default)
    {
        var importer = new CuratedDataset2026Importer(services);
        await importer.ImportAsync(datasetDir, ct);
    }

    private async Task ImportAsync(string datasetDir, CancellationToken ct)
    {
        var connStr = _db.Database.GetConnectionString()
            ?? throw new InvalidOperationException("Database connection string is not configured.");
        if (!Demo2026Seeder.IsDemoDatabase(connStr))
            throw new InvalidOperationException($"Refusing to import curated demo dataset into non-demo database. Expected {DatabaseName}.");

        var jsonPath = Path.Combine(datasetDir, "TALENTHUB_DATA_2026.json");
        if (!File.Exists(jsonPath))
            throw new FileNotFoundException($"Dataset JSON file not found: {jsonPath}");

        var rawJson = await File.ReadAllTextAsync(jsonPath, ct);
        var dataset = JsonSerializer.Deserialize<CuratedDatasetRoot>(rawJson, JsonOptions)
            ?? throw new InvalidOperationException("Failed to deserialize TALENTHUB_DATA_2026.json.");

        // Validate all referenced File evidences exist on disk before opening DB transaction
        foreach (var ev in dataset.Evidence.Where(e => string.Equals(e.Type, "File", StringComparison.OrdinalIgnoreCase)))
        {
            if (string.IsNullOrWhiteSpace(ev.RelativeFilePath))
                throw new InvalidOperationException($"File evidence {ev.EvidenceKey} is missing relative_file_path.");
            var fullPath = Path.Combine(datasetDir, ev.RelativeFilePath.Replace('/', Path.DirectorySeparatorChar));
            if (!File.Exists(fullPath))
                throw new FileNotFoundException($"Evidence file missing for {ev.EvidenceKey}: {fullPath}");
        }

        await _db.Database.MigrateAsync(ct);

        var uploadedStorageKeys = new List<string>();
        try
        {
            await _uow.ExecuteInSerializableTransactionAsync(async txCt =>
            {
                _db.ChangeTracker.Clear();

                await _db.Database.ExecuteSqlRawAsync("""
                    DECLARE @result int;
                    EXEC @result = sp_getapplock @Resource = 'DEV8 curated dataset 2026 import', @LockMode = 'Exclusive',
                        @LockOwner = 'Transaction', @LockTimeout = 60000;
                    IF @result < 0 THROW 50000, 'Could not acquire curated dataset import lock.', 1;
                    """, txCt);

                // 1. Load and verify baseline entities (NEVER overwrite/recreate HR, Projects, Accounts, Cycles, Scores)
                var employees = await _db.Employees.ToListAsync(txCt);
                var empByCode = employees.ToDictionary(e => e.NormalizedCode, StringComparer.OrdinalIgnoreCase);

                foreach (var ed in dataset.EmployeeDevelopment)
                {
                    if (!empByCode.ContainsKey(ed.EmployeeCode))
                        throw new InvalidOperationException($"Employee {ed.EmployeeCode} from dataset not found in database.");
                }

                var cycles = await _db.AssessmentCycles.AsNoTracking().ToListAsync(txCt);
                var cycleByCode = new Dictionary<string, AssessmentCycle>(StringComparer.OrdinalIgnoreCase);
                foreach (var c in cycles)
                {
                    if (c.Name.Contains("Q1/2026", StringComparison.OrdinalIgnoreCase)) cycleByCode["2026-Q1"] = c;
                    else if (c.Name.Contains("Q2/2026", StringComparison.OrdinalIgnoreCase)) cycleByCode["2026-Q2"] = c;
                    else if (c.Name.Contains("Q3/2026", StringComparison.OrdinalIgnoreCase)) cycleByCode["2026-Q3"] = c;
                    else if (c.Name.Contains("Q4/2026", StringComparison.OrdinalIgnoreCase)) cycleByCode["2026-Q4"] = c;
                }

                foreach (var reqCycle in new[] { "2026-Q1", "2026-Q2", "2026-Q3", "2026-Q4" })
                {
                    if (!cycleByCode.ContainsKey(reqCycle))
                        throw new InvalidOperationException($"Required cycle {reqCycle} not found in database.");
                }

                var results = await _db.AssessmentResults
                    .Include(r => r.Participant).ThenInclude(p => p.Employee)
                    .Include(r => r.Participant).ThenInclude(p => p.Cycle)
                    .ToListAsync(txCt);

                var resultByKey = new Dictionary<string, AssessmentResult>(StringComparer.OrdinalIgnoreCase);
                foreach (var r in results)
                {
                    var cycCode = cycleByCode.FirstOrDefault(kv => kv.Value.Id == r.Participant.CycleId).Key;
                    if (cycCode is not null)
                        resultByKey[$"{cycCode}|{r.Participant.Employee.NormalizedCode}"] = r;
                }

                // 2. Update AssessmentResult.Summary ONLY (preserve scores, boxes, statuses, calibration, responses)
                var updatedSummaries = 0;
                foreach (var ar in dataset.SourceSnapshot.AssessmentResults)
                {
                    var key = $"{ar.CycleCode}|{ar.EmployeeCode}";
                    if (!resultByKey.TryGetValue(key, out var dbResult))
                        throw new InvalidOperationException($"AssessmentResult not found in database for {key}.");

                    if (dbResult.Summary != ar.ProposedComment)
                    {
                        dbResult.Summary = ar.ProposedComment;
                        updatedSummaries++;
                    }
                }

                // 3. Update Employee CareerDirection & NoPlanReason ONLY
                foreach (var ed in dataset.EmployeeDevelopment)
                {
                    var emp = empByCode[ed.EmployeeCode];
                    emp.CareerDirection = ed.CareerDirection;
                    emp.NoPlanReason = ed.NoPlanReason;
                }

                // 4. Upsert 19 MentorProfiles
                var existingProfiles = await _db.MentorProfiles.ToDictionaryAsync(m => m.EmployeeId, txCt);
                var createdProfiles = 0;
                var updatedProfiles = 0;
                foreach (var mp in dataset.MentorProfiles)
                {
                    var emp = empByCode[mp.EmployeeCode];
                    var focus = Enum.Parse<MentorFocusArea>(mp.Domain, ignoreCase: false);
                    var regDate = ParseDateOnlyNullable(mp.RegistrationDate);
                    var effDate = ParseDateOnlyNullable(mp.ChangeEffectiveDate);

                    if (existingProfiles.TryGetValue(emp.Id, out var existing))
                    {
                        existing.FocusArea = focus;
                        existing.Expertise = mp.Expertise;
                        existing.MaxMentees = mp.MaxMentees;
                        existing.IsActive = mp.Active;
                        existing.RegistrationDate = regDate;
                        existing.ChangeEffectiveDate = effDate;
                        updatedProfiles++;
                    }
                    else
                    {
                        var createdAt = (regDate ?? new DateOnly(2026, 1, 1)).ToDateTime(new TimeOnly(2, 0), DateTimeKind.Utc);
                        var profile = new MentorProfile
                        {
                            EmployeeId = emp.Id,
                            FocusArea = focus,
                            Expertise = mp.Expertise,
                            MaxMentees = mp.MaxMentees,
                            IsActive = mp.Active,
                            RegistrationDate = regDate,
                            ChangeEffectiveDate = effDate,
                            CreatedAt = createdAt
                        };
                        _db.MentorProfiles.Add(profile);
                        existingProfiles[emp.Id] = profile;
                        createdProfiles++;
                    }
                }

                // 5. Reconcile 77 MentorAssignments (preserve 51 historical, update end dates, insert 26 new)
                var existingAssignments = await _db.MentorAssignments.ToListAsync(txCt);
                var assignmentByExternalKey = existingAssignments
                    .Where(a => !string.IsNullOrWhiteSpace(a.ExternalKey))
                    .ToDictionary(a => a.ExternalKey!, StringComparer.OrdinalIgnoreCase);
                var assignmentByNaturalKey = existingAssignments
                    .ToDictionary(a => (a.MentorId, a.MenteeId, a.StartOn));

                var allAssignments = new List<MentorAssignment>();
                var createdAssignments = 0;
                var updatedAssignments = 0;

                foreach (var ma in dataset.MentorAssignments)
                {
                    var mentorId = empByCode[ma.MentorCode].Id;
                    var menteeId = empByCode[ma.EmployeeCode].Id;
                    var startOn = DateOnly.Parse(ma.StartDate);
                    var endExcl = ParseDateOnlyNullable(ma.EndDateExclusive);

                    if (assignmentByExternalKey.TryGetValue(ma.AssignmentKey, out var existing) ||
                        assignmentByNaturalKey.TryGetValue((mentorId, menteeId, startOn), out existing))
                    {
                        existing.EndExclusive = endExcl;
                        existing.EndReason = ma.EndReason;
                        existing.Reason = ma.Objective;
                        existing.ExternalKey = ma.AssignmentKey;
                        allAssignments.Add(existing);
                        updatedAssignments++;
                    }
                    else
                    {
                        var created = new MentorAssignment
                        {
                            MentorId = mentorId,
                            MenteeId = menteeId,
                            StartOn = startOn,
                            EndExclusive = endExcl,
                            Reason = ma.Objective,
                            EndReason = ma.EndReason,
                            ExternalKey = ma.AssignmentKey,
                            CreatedAt = startOn.ToDateTime(new TimeOnly(2, 0), DateTimeKind.Utc)
                        };
                        _db.MentorAssignments.Add(created);
                        allAssignments.Add(created);
                        createdAssignments++;
                    }
                }

                await _db.SaveChangesAsync(txCt);

                // 6. Replace old demo IDP / PlanItem / Goal / GoalUpdate / Evidence / Feedback scope cleanly
                var oldEvidenceKeys = await _db.Evidences
                    .Where(e => e.Kind == EvidenceKind.File && e.StorageKey != null)
                    .Select(e => e.StorageKey!)
                    .ToListAsync(txCt);

                await _db.Feedbacks.ExecuteDeleteAsync(txCt);
                await _db.Evidences.ExecuteDeleteAsync(txCt);
                await _db.GoalUpdates.ExecuteDeleteAsync(txCt);
                await _db.DevelopmentGoals.ExecuteUpdateAsync(s => s.SetProperty(g => g.ReplacesGoalId, (Guid?)null), txCt);
                await _db.DevelopmentGoals.ExecuteDeleteAsync(txCt);
                await _db.DevelopmentPlanItems.ExecuteUpdateAsync(s => s.SetProperty(i => i.ReplacedItemId, (Guid?)null), txCt);
                await _db.DevelopmentPlanItems.ExecuteDeleteAsync(txCt);
                await _db.DevelopmentPlans.ExecuteUpdateAsync(s => s.SetProperty(p => p.PreviousPlanId, (Guid?)null), txCt);
                await _db.DevelopmentPlans.ExecuteDeleteAsync(txCt);

                // 7. Insert 63 DevelopmentPlans
                var planByKey = new Dictionary<string, DevelopmentPlan>(StringComparer.OrdinalIgnoreCase);
                foreach (var p in dataset.Idps)
                {
                    Guid? resultId = null;
                    if (!string.IsNullOrWhiteSpace(p.SourceCycleCode))
                    {
                        var rKey = $"{p.SourceCycleCode}|{p.EmployeeCode}";
                        if (!resultByKey.TryGetValue(rKey, out var res))
                            throw new InvalidOperationException($"IDP {p.PlanKey} references missing AssessmentResult {rKey}.");
                        resultId = res.Id;
                    }

                    var plan = new DevelopmentPlan
                    {
                        ExternalKey = p.PlanKey,
                        ResultId = resultId,
                        EmployeeId = empByCode[p.EmployeeCode].Id,
                        MentorId = empByCode[p.MentorCode].Id,
                        Title = p.Title,
                        Status = Enum.Parse<DevelopmentPlanStatus>(p.Status, ignoreCase: false),
                        StartOn = ParseDateOnlyNullable(p.StartDate),
                        DueOn = DateOnly.Parse(p.DueDate),
                        CareerDirection = p.CareerDirection,
                        Reason = p.Reason,
                        AttentionReason = p.AttentionReason,
                        CreatedAt = ParseUtc(p.CreatedAt),
                        ActivatedAt = ParseUtcNullable(p.ActivatedAt),
                        CompletedAt = ParseUtcNullable(p.CompletedAt),
                        CancelledAt = ParseUtcNullable(p.CancelledAt)
                    };
                    _db.DevelopmentPlans.Add(plan);
                    planByKey[p.PlanKey] = plan;
                }

                await _db.SaveChangesAsync(txCt);

                // Pass 2: PreviousPlanId linkage
                foreach (var p in dataset.Idps.Where(x => !string.IsNullOrWhiteSpace(x.PreviousPlanKey)))
                {
                    planByKey[p.PlanKey].PreviousPlanId = planByKey[p.PreviousPlanKey!].Id;
                }

                // 8. Insert 121 DevelopmentPlanItems
                var goalJsonByKey = dataset.Goals.ToDictionary(g => g.GoalKey, StringComparer.OrdinalIgnoreCase);
                var itemByKey = new Dictionary<string, DevelopmentPlanItem>(StringComparer.OrdinalIgnoreCase);

                foreach (var it in dataset.IdpItems)
                {
                    var parentPlan = planByKey[it.PlanKey];
                    CuratedGoalJson? linkedGoalJson = null;
                    if (!string.IsNullOrWhiteSpace(it.GoalKey))
                        linkedGoalJson = goalJsonByKey[it.GoalKey];

                    var item = new DevelopmentPlanItem
                    {
                        ExternalKey = it.ItemKey,
                        PlanId = parentPlan.Id,
                        CompetencyType = Enum.Parse<CompetencyType>(it.Category, ignoreCase: false),
                        Competency = it.Competency,
                        CurrentLevel = Enum.Parse<ProficiencyLevel>(it.CurrentLevel, ignoreCase: false),
                        TargetLevel = Enum.Parse<ProficiencyLevel>(it.TargetLevel, ignoreCase: false),
                        Title = it.Activity,
                        SuccessCriteria = it.CompletionCriteria,
                        DueOn = linkedGoalJson is not null ? DateOnly.Parse(linkedGoalJson.DueDate) : parentPlan.DueOn,
                        IsReplacement = linkedGoalJson is not null && !string.IsNullOrWhiteSpace(linkedGoalJson.ReplacesGoalKey),
                        ConfirmedByEmployee = linkedGoalJson is not null &&
                            !string.Equals(linkedGoalJson.Status, "PendingConfirmation", StringComparison.OrdinalIgnoreCase),
                        CreatedAt = parentPlan.CreatedAt
                    };
                    _db.DevelopmentPlanItems.Add(item);
                    itemByKey[it.ItemKey] = item;
                }

                await _db.SaveChangesAsync(txCt);

                // Pass 2: ReplacedItemId linkage
                foreach (var g in dataset.Goals.Where(x => !string.IsNullOrWhiteSpace(x.ReplacesGoalKey)))
                {
                    var replacedGoalJson = goalJsonByKey[g.ReplacesGoalKey!];
                    itemByKey[g.ItemKey].ReplacedItemId = itemByKey[replacedGoalJson.ItemKey].Id;
                }

                // 9. Insert 119 DevelopmentGoals
                var goalByKey = new Dictionary<string, DevelopmentGoal>(StringComparer.OrdinalIgnoreCase);
                foreach (var g in dataset.Goals)
                {
                    var parentPlan = planByKey[g.PlanKey];
                    var parentItem = itemByKey[g.ItemKey];
                    var goal = new DevelopmentGoal
                    {
                        ExternalKey = g.GoalKey,
                        EmployeeId = empByCode[g.EmployeeCode].Id,
                        CreatedById = empByCode[g.MentorCode].Id,
                        CompetencyType = Enum.Parse<CompetencyType>(g.Category, ignoreCase: false),
                        Competency = g.Competency,
                        CurrentLevel = Enum.Parse<ProficiencyLevel>(g.CurrentLevel, ignoreCase: false),
                        TargetLevel = Enum.Parse<ProficiencyLevel>(g.TargetLevel, ignoreCase: false),
                        Title = g.Activity,
                        Description = $"Mục tiêu phát triển từ IDP: {parentPlan.Title}",
                        SuccessCriteria = g.CompletionCriteria,
                        StartOn = DateOnly.Parse(g.StartDate),
                        DueOn = DateOnly.Parse(g.DueDate),
                        Progress = g.Progress,
                        Status = MapGoalStatus(g.Status),
                        PlanItemId = parentItem.Id,
                        CancelReason = g.CancellationReason,
                        CreatedAt = ParseUtc(g.CreatedAt),
                        CompletedAt = ParseUtcNullable(g.CompletedAt),
                        SubmittedForAcceptanceAt = ParseUtcNullable(g.SubmittedForAcceptanceAt),
                        CancelledAt = ParseUtcNullable(g.CancelledAt)
                    };
                    _db.DevelopmentGoals.Add(goal);
                    goalByKey[g.GoalKey] = goal;
                }

                await _db.SaveChangesAsync(txCt);

                // Pass 2: ReplacesGoalId linkage
                foreach (var g in dataset.Goals.Where(x => !string.IsNullOrWhiteSpace(x.ReplacesGoalKey)))
                {
                    goalByKey[g.GoalKey].ReplacesGoalId = goalByKey[g.ReplacesGoalKey!].Id;
                }

                // 10. Insert 232 GoalUpdates (chronological)
                foreach (var u in dataset.ProgressUpdates.OrderBy(x => ParseUtc(x.CreatedAt)))
                {
                    _db.GoalUpdates.Add(new GoalUpdate
                    {
                        GoalId = goalByKey[u.GoalKey].Id,
                        AuthorId = empByCode[u.AuthorCode].Id,
                        Progress = u.Progress,
                        Note = u.Note,
                        CreatedAt = ParseUtc(u.CreatedAt)
                    });
                }

                // 11. Insert 86 Evidences (82 Text + 4 File)
                foreach (var ev in dataset.Evidence.OrderBy(x => ParseUtc(x.CreatedAt)))
                {
                    var goal = goalByKey[ev.GoalKey];
                    var authorId = empByCode[ev.AuthorCode].Id;

                    if (string.Equals(ev.Type, "File", StringComparison.OrdinalIgnoreCase))
                    {
                        var fullPath = Path.Combine(datasetDir, ev.RelativeFilePath!.Replace('/', Path.DirectorySeparatorChar));
                        var bytes = await File.ReadAllBytesAsync(fullPath, txCt);
                        await using var ms = new MemoryStream(bytes);
                        var ext = Path.GetExtension(fullPath);
                        var storageKey = await _storage.SaveAsync(ms, ext, txCt);
                        uploadedStorageKeys.Add(storageKey);

                        _db.Evidences.Add(new Evidence
                        {
                            ExternalKey = ev.EvidenceKey,
                            GoalId = goal.Id,
                            AuthorId = authorId,
                            Kind = EvidenceKind.File,
                            Content = ev.Content,
                            StorageKey = storageKey,
                            FileName = Path.GetFileName(fullPath),
                            ContentType = "text/markdown; charset=utf-8",
                            Size = bytes.LongLength,
                            CreatedAt = ParseUtc(ev.CreatedAt)
                        });
                    }
                    else
                    {
                        _db.Evidences.Add(new Evidence
                        {
                            ExternalKey = ev.EvidenceKey,
                            GoalId = goal.Id,
                            AuthorId = authorId,
                            Kind = Enum.Parse<EvidenceKind>(ev.Type, ignoreCase: false),
                            Content = ev.Content,
                            CreatedAt = ParseUtc(ev.CreatedAt)
                        });
                    }
                }

                // 12. Insert 114 MentorFeedbacks
                foreach (var fb in dataset.MentorFeedback.OrderBy(x => ParseUtc(x.CreatedAt)))
                {
                    var goal = goalByKey[fb.GoalKey];
                    var authorId = empByCode[fb.AuthorCode].Id;
                    var eventDate = DateOnly.Parse(fb.CreatedAt[..10]);
                    var ma = allAssignments.FirstOrDefault(a =>
                        a.MentorId == authorId &&
                        a.MenteeId == goal.EmployeeId &&
                        a.StartOn <= eventDate &&
                        (a.EndExclusive == null || a.EndExclusive > eventDate))
                        ?? throw new InvalidOperationException(
                            $"No active MentorAssignment found for feedback on {fb.GoalKey} by {fb.AuthorCode} on {eventDate}.");

                    _db.Feedbacks.Add(new Feedback
                    {
                        GoalId = goal.Id,
                        MentorAssignmentId = ma.Id,
                        AuthorId = authorId,
                        Content = fb.Content,
                        AcceptanceDecision = fb.AcceptanceDecision,
                        CreatedAt = ParseUtc(fb.CreatedAt)
                    });
                }

                // 13. Single real import audit record (no fabricated historical audit logs)
                var actorId = empByCode["DEV8-003"].Id;
                _audit.Add(actorId, ImportAuditAction, "DemoDataset", DatabaseName,
                    after: new
                    {
                        Dataset = dataset.Meta.Dataset,
                        AsOf = dataset.Meta.AsOf,
                        UpdatedResultSummaries = updatedSummaries,
                        MentorProfiles = dataset.MentorProfiles.Count,
                        MentorAssignments = dataset.MentorAssignments.Count,
                        Idps = dataset.Idps.Count,
                        IdpItems = dataset.IdpItems.Count,
                        Goals = dataset.Goals.Count,
                        ProgressUpdates = dataset.ProgressUpdates.Count,
                        Evidences = dataset.Evidence.Count,
                        MentorFeedbacks = dataset.MentorFeedback.Count
                    },
                    correlationId: "curated-dataset-2026-import");

                await _db.SaveChangesAsync(txCt);

                // Clean up obsolete evidence files after transaction work succeeds
                foreach (var oldKey in oldEvidenceKeys)
                {
                    await _storage.DeleteIfExistsAsync(oldKey, txCt);
                }

                Console.WriteLine($"Curated dataset 2026 import succeeded:");
                Console.WriteLine($"  Result summaries updated: {updatedSummaries} / {dataset.SourceSnapshot.AssessmentResults.Count}");
                Console.WriteLine($"  MentorProfiles: {createdProfiles} created, {updatedProfiles} updated (total {dataset.MentorProfiles.Count})");
                Console.WriteLine($"  MentorAssignments: {createdAssignments} created, {updatedAssignments} updated (total {dataset.MentorAssignments.Count})");
                Console.WriteLine($"  IDPs: {dataset.Idps.Count}, Items: {dataset.IdpItems.Count}, Goals: {dataset.Goals.Count}");
                Console.WriteLine($"  Updates: {dataset.ProgressUpdates.Count}, Evidences: {dataset.Evidence.Count}, Feedbacks: {dataset.MentorFeedback.Count}");
            }, ct);
        }
        catch
        {
            foreach (var key in uploadedStorageKeys)
            {
                await _storage.DeleteIfExistsAsync(key, ct);
            }
            throw;
        }
    }

    private static GoalStatus MapGoalStatus(string logicalStatus) => logicalStatus switch
    {
        "PendingConfirmation" => GoalStatus.Pending,
        "PendingAcceptance" => GoalStatus.InReview,
        "InProgress" => GoalStatus.InProgress,
        "Completed" => GoalStatus.Completed,
        "Cancelled" => GoalStatus.Cancelled,
        "Draft" => GoalStatus.Draft,
        _ => throw new InvalidOperationException($"Unsupported goal status in dataset: {logicalStatus}")
    };

    private static DateOnly? ParseDateOnlyNullable(string? value)
        => string.IsNullOrWhiteSpace(value) ? null : DateOnly.Parse(value);

    private static DateTime ParseUtc(string isoTimestamp)
        => DateTimeOffset.Parse(isoTimestamp).UtcDateTime;

    private static DateTime? ParseUtcNullable(string? isoTimestamp)
        => string.IsNullOrWhiteSpace(isoTimestamp) ? null : DateTimeOffset.Parse(isoTimestamp).UtcDateTime;

    private sealed class CuratedDatasetRoot
    {
        [JsonPropertyName("meta")] public CuratedMetaJson Meta { get; set; } = new();
        [JsonPropertyName("source_snapshot")] public CuratedSourceSnapshotJson SourceSnapshot { get; set; } = new();
        [JsonPropertyName("employee_development")] public List<CuratedEmployeeDevJson> EmployeeDevelopment { get; set; } = [];
        [JsonPropertyName("mentor_profiles")] public List<CuratedMentorProfileJson> MentorProfiles { get; set; } = [];
        [JsonPropertyName("mentor_assignments")] public List<CuratedMentorAssignmentJson> MentorAssignments { get; set; } = [];
        [JsonPropertyName("idps")] public List<CuratedIdpJson> Idps { get; set; } = [];
        [JsonPropertyName("idp_items")] public List<CuratedIdpItemJson> IdpItems { get; set; } = [];
        [JsonPropertyName("goals")] public List<CuratedGoalJson> Goals { get; set; } = [];
        [JsonPropertyName("progress_updates")] public List<CuratedProgressUpdateJson> ProgressUpdates { get; set; } = [];
        [JsonPropertyName("evidence")] public List<CuratedEvidenceJson> Evidence { get; set; } = [];
        [JsonPropertyName("mentor_feedback")] public List<CuratedFeedbackJson> MentorFeedback { get; set; } = [];
    }

    private sealed class CuratedMetaJson
    {
        [JsonPropertyName("dataset")] public string Dataset { get; set; } = string.Empty;
        [JsonPropertyName("as_of")] public string AsOf { get; set; } = string.Empty;
    }

    private sealed class CuratedSourceSnapshotJson
    {
        [JsonPropertyName("assessment_results")] public List<CuratedAssessmentResultJson> AssessmentResults { get; set; } = [];
    }

    private sealed class CuratedAssessmentResultJson
    {
        [JsonPropertyName("cycle_code")] public string CycleCode { get; set; } = string.Empty;
        [JsonPropertyName("employee_code")] public string EmployeeCode { get; set; } = string.Empty;
        [JsonPropertyName("proposed_comment")] public string ProposedComment { get; set; } = string.Empty;
    }

    private sealed class CuratedEmployeeDevJson
    {
        [JsonPropertyName("employee_code")] public string EmployeeCode { get; set; } = string.Empty;
        [JsonPropertyName("career_direction")] public string? CareerDirection { get; set; }
        [JsonPropertyName("no_plan_reason")] public string? NoPlanReason { get; set; }
    }

    private sealed class CuratedMentorProfileJson
    {
        [JsonPropertyName("employee_code")] public string EmployeeCode { get; set; } = string.Empty;
        [JsonPropertyName("domain")] public string Domain { get; set; } = string.Empty;
        [JsonPropertyName("expertise")] public string Expertise { get; set; } = string.Empty;
        [JsonPropertyName("max_mentees")] public int MaxMentees { get; set; }
        [JsonPropertyName("active")] public bool Active { get; set; }
        [JsonPropertyName("registration_date")] public string? RegistrationDate { get; set; }
        [JsonPropertyName("change_effective_date")] public string? ChangeEffectiveDate { get; set; }
    }

    private sealed class CuratedMentorAssignmentJson
    {
        [JsonPropertyName("assignment_key")] public string AssignmentKey { get; set; } = string.Empty;
        [JsonPropertyName("mentor_code")] public string MentorCode { get; set; } = string.Empty;
        [JsonPropertyName("employee_code")] public string EmployeeCode { get; set; } = string.Empty;
        [JsonPropertyName("start_date")] public string StartDate { get; set; } = string.Empty;
        [JsonPropertyName("end_date_exclusive")] public string? EndDateExclusive { get; set; }
        [JsonPropertyName("end_reason")] public string? EndReason { get; set; }
        [JsonPropertyName("objective")] public string Objective { get; set; } = string.Empty;
    }

    private sealed class CuratedIdpJson
    {
        [JsonPropertyName("plan_key")] public string PlanKey { get; set; } = string.Empty;
        [JsonPropertyName("employee_code")] public string EmployeeCode { get; set; } = string.Empty;
        [JsonPropertyName("mentor_code")] public string MentorCode { get; set; } = string.Empty;
        [JsonPropertyName("title")] public string Title { get; set; } = string.Empty;
        [JsonPropertyName("career_direction")] public string? CareerDirection { get; set; }
        [JsonPropertyName("start_date")] public string? StartDate { get; set; }
        [JsonPropertyName("due_date")] public string DueDate { get; set; } = string.Empty;
        [JsonPropertyName("created_at")] public string CreatedAt { get; set; } = string.Empty;
        [JsonPropertyName("activated_at")] public string? ActivatedAt { get; set; }
        [JsonPropertyName("status")] public string Status { get; set; } = string.Empty;
        [JsonPropertyName("source_cycle_code")] public string? SourceCycleCode { get; set; }
        [JsonPropertyName("reason")] public string? Reason { get; set; }
        [JsonPropertyName("completed_at")] public string? CompletedAt { get; set; }
        [JsonPropertyName("cancelled_at")] public string? CancelledAt { get; set; }
        [JsonPropertyName("attention_reason")] public string? AttentionReason { get; set; }
        [JsonPropertyName("previous_plan_key")] public string? PreviousPlanKey { get; set; }
    }

    private sealed class CuratedIdpItemJson
    {
        [JsonPropertyName("item_key")] public string ItemKey { get; set; } = string.Empty;
        [JsonPropertyName("plan_key")] public string PlanKey { get; set; } = string.Empty;
        [JsonPropertyName("category")] public string Category { get; set; } = string.Empty;
        [JsonPropertyName("competency")] public string Competency { get; set; } = string.Empty;
        [JsonPropertyName("current_level")] public string CurrentLevel { get; set; } = string.Empty;
        [JsonPropertyName("target_level")] public string TargetLevel { get; set; } = string.Empty;
        [JsonPropertyName("activity")] public string Activity { get; set; } = string.Empty;
        [JsonPropertyName("completion_criteria")] public string CompletionCriteria { get; set; } = string.Empty;
        [JsonPropertyName("goal_key")] public string? GoalKey { get; set; }
    }

    private sealed class CuratedGoalJson
    {
        [JsonPropertyName("goal_key")] public string GoalKey { get; set; } = string.Empty;
        [JsonPropertyName("item_key")] public string ItemKey { get; set; } = string.Empty;
        [JsonPropertyName("plan_key")] public string PlanKey { get; set; } = string.Empty;
        [JsonPropertyName("employee_code")] public string EmployeeCode { get; set; } = string.Empty;
        [JsonPropertyName("mentor_code")] public string MentorCode { get; set; } = string.Empty;
        [JsonPropertyName("category")] public string Category { get; set; } = string.Empty;
        [JsonPropertyName("competency")] public string Competency { get; set; } = string.Empty;
        [JsonPropertyName("current_level")] public string CurrentLevel { get; set; } = string.Empty;
        [JsonPropertyName("target_level")] public string TargetLevel { get; set; } = string.Empty;
        [JsonPropertyName("activity")] public string Activity { get; set; } = string.Empty;
        [JsonPropertyName("completion_criteria")] public string CompletionCriteria { get; set; } = string.Empty;
        [JsonPropertyName("status")] public string Status { get; set; } = string.Empty;
        [JsonPropertyName("progress")] public int Progress { get; set; }
        [JsonPropertyName("start_date")] public string StartDate { get; set; } = string.Empty;
        [JsonPropertyName("due_date")] public string DueDate { get; set; } = string.Empty;
        [JsonPropertyName("created_at")] public string CreatedAt { get; set; } = string.Empty;
        [JsonPropertyName("completed_at")] public string? CompletedAt { get; set; }
        [JsonPropertyName("submitted_for_acceptance_at")] public string? SubmittedForAcceptanceAt { get; set; }
        [JsonPropertyName("cancelled_at")] public string? CancelledAt { get; set; }
        [JsonPropertyName("cancellation_reason")] public string? CancellationReason { get; set; }
        [JsonPropertyName("replaces_goal_key")] public string? ReplacesGoalKey { get; set; }
    }

    private sealed class CuratedProgressUpdateJson
    {
        [JsonPropertyName("goal_key")] public string GoalKey { get; set; } = string.Empty;
        [JsonPropertyName("author_code")] public string AuthorCode { get; set; } = string.Empty;
        [JsonPropertyName("progress")] public int Progress { get; set; }
        [JsonPropertyName("created_at")] public string CreatedAt { get; set; } = string.Empty;
        [JsonPropertyName("note")] public string Note { get; set; } = string.Empty;
    }

    private sealed class CuratedEvidenceJson
    {
        [JsonPropertyName("evidence_key")] public string EvidenceKey { get; set; } = string.Empty;
        [JsonPropertyName("goal_key")] public string GoalKey { get; set; } = string.Empty;
        [JsonPropertyName("author_code")] public string AuthorCode { get; set; } = string.Empty;
        [JsonPropertyName("type")] public string Type { get; set; } = string.Empty;
        [JsonPropertyName("created_at")] public string CreatedAt { get; set; } = string.Empty;
        [JsonPropertyName("content")] public string Content { get; set; } = string.Empty;
        [JsonPropertyName("relative_file_path")] public string? RelativeFilePath { get; set; }
    }

    private sealed class CuratedFeedbackJson
    {
        [JsonPropertyName("goal_key")] public string GoalKey { get; set; } = string.Empty;
        [JsonPropertyName("author_code")] public string AuthorCode { get; set; } = string.Empty;
        [JsonPropertyName("created_at")] public string CreatedAt { get; set; } = string.Empty;
        [JsonPropertyName("content")] public string Content { get; set; } = string.Empty;
        [JsonPropertyName("acceptance_decision")] public string? AcceptanceDecision { get; set; }
    }
}
