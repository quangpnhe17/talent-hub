SET NOCOUNT ON;

IF DB_NAME() <> 'PeopleCoreDemo2026'
    THROW 50001, 'Select PeopleCoreDemo2026.', 1;

DBCC CHECKCONSTRAINTS WITH ALL_CONSTRAINTS;

IF EXISTS (
    SELECT 1 FROM ProjectAssignments boundary
    JOIN ProjectAssignments active ON active.EmployeeId = boundary.EmployeeId
      AND active.StartOn <= boundary.StartOn
      AND (active.EndExclusive IS NULL OR active.EndExclusive > boundary.StartOn)
    GROUP BY boundary.Id HAVING SUM(active.AllocationPercent) > 100
) THROW 50002, 'Allocation exceeds 100 percent.', 1;

IF EXISTS (
    SELECT 1 FROM ProjectAssignments a JOIN ProjectAssignments b
      ON a.Id < b.Id AND a.ProjectId = b.ProjectId
      AND a.StartOn < COALESCE(b.EndExclusive, '9999-12-31')
      AND b.StartOn < COALESCE(a.EndExclusive, '9999-12-31')
      AND (a.EmployeeId = b.EmployeeId OR (a.Role = b.Role AND a.Role IN ('PM', 'TL')))
) THROW 50003, 'Overlapping project roles.', 1;

IF EXISTS (
    SELECT 1 FROM MentorAssignments a JOIN MentorAssignments b
      ON a.Id < b.Id AND a.MenteeId = b.MenteeId
      AND a.StartOn < COALESCE(b.EndExclusive, '9999-12-31')
      AND b.StartOn < COALESCE(a.EndExclusive, '9999-12-31')
) THROW 50004, 'Overlapping mentors.', 1;

IF EXISTS (
    SELECT 1 FROM ProjectHeadAssignments a JOIN ProjectHeadAssignments b
      ON a.Id < b.Id AND a.ProjectId = b.ProjectId
      AND a.StartOn < COALESCE(b.EndExclusive, '9999-12-31')
      AND b.StartOn < COALESCE(a.EndExclusive, '9999-12-31')
) THROW 50009, 'Overlapping project heads.', 1;

IF EXISTS (
    SELECT 1 FROM MentorAssignments boundary
    JOIN MentorAssignments active ON active.MentorId = boundary.MentorId
      AND active.StartOn <= boundary.StartOn
      AND (active.EndExclusive IS NULL OR active.EndExclusive > boundary.StartOn)
    GROUP BY boundary.Id HAVING COUNT(*) > 5
) THROW 50010, 'Mentor has more than five concurrent mentees.', 1;

DECLARE @MentorCycleCount int;
WITH MentorPaths AS (
    SELECT MentorId RootId, MenteeId CurrentId, StartOn,
        COALESCE(EndExclusive, CONVERT(date, '9999-12-31')) EndOn,
        CAST(CONCAT('|', MentorId, '|', MenteeId, '|') AS varchar(max)) Path,
        IIF(MentorId = MenteeId, 1, 0) IsCycle
    FROM MentorAssignments
    UNION ALL
    SELECT p.RootId, m.MenteeId,
        IIF(p.StartOn > m.StartOn, p.StartOn, m.StartOn),
        IIF(p.EndOn < COALESCE(m.EndExclusive, '9999-12-31'), p.EndOn, COALESCE(m.EndExclusive, '9999-12-31')),
        CAST(CONCAT(p.Path, m.MenteeId, '|') AS varchar(max)),
        IIF(p.Path LIKE CONCAT('%|', m.MenteeId, '|%'), 1, 0)
    FROM MentorPaths p JOIN MentorAssignments m ON p.CurrentId = m.MentorId
    WHERE p.IsCycle = 0 AND m.StartOn < p.EndOn
      AND p.StartOn < COALESCE(m.EndExclusive, '9999-12-31')
)
SELECT @MentorCycleCount = COUNT(*) FROM MentorPaths WHERE IsCycle = 1 OPTION (MAXRECURSION 100);
IF @MentorCycleCount > 0 THROW 50005, 'Mentor cycle.', 1;

IF EXISTS (
    SELECT 1 FROM AssessmentTasks t
    JOIN CycleParticipants p ON p.Id = t.ParticipantId
    JOIN AssessmentCycles c ON c.Id = p.CycleId
    LEFT JOIN AssessmentResponses r ON r.TaskId = t.Id
    WHERE (t.EvaluatorId = p.EmployeeId AND t.Source <> 'Self')
       OR (t.Status = 'Submitted' AND (
           r.SubmittedAt IS NULL
           OR CONVERT(date, DATEADD(hour, 7, r.SubmittedAt)) < c.SubmissionStart
           OR CONVERT(date, DATEADD(hour, 7, r.SubmittedAt)) >= c.SubmissionEndExclusive
           OR (t.Source <> 'Self' AND
               (SELECT COUNT(*) FROM AssessmentScores s WHERE s.ResponseId = r.Id) <>
               (SELECT COUNT(*) FROM AssessmentCriteria k WHERE k.TemplateId = t.TemplateId))))
) THROW 50006, 'Invalid evaluator, scores or submission date.', 1;

IF EXISTS (
    SELECT 1 FROM AssessmentResults r
    JOIN CycleParticipants p ON p.Id = r.ParticipantId
    JOIN AssessmentCycles c ON c.Id = p.CycleId
    WHERE r.ScoringVersion <> 2 OR r.Status <> 'Approved'
       OR r.ApprovalSnapshotJson IS NULL OR ISJSON(r.ApprovalSnapshotJson) <> 1
       OR ISNULL(TRY_CONVERT(int, JSON_VALUE(r.ApprovalSnapshotJson, '$.finalBox')), -1) <> ISNULL(r.FinalBox, -1)
       OR r.ApprovedAt > c.PublishedAt OR c.Status <> 'Closed'
       OR r.ApprovedById = p.EmployeeId
       OR (r.FinalBox IS NOT NULL AND r.FinalBox <>
           1 + CASE WHEN r.FinalPerformance < 2.5 THEN 0 WHEN r.FinalPerformance < 3.75 THEN 1 ELSE 2 END
             + 3 * CASE WHEN r.FinalPotential < 2.5 THEN 0 WHEN r.FinalPotential < 3.75 THEN 1 ELSE 2 END)
) THROW 50007, 'Invalid approval history, snapshot or box.', 1;

IF NOT EXISTS (
    SELECT 1 FROM AssessmentCycles c WHERE c.Name LIKE '%Q4/2026' AND c.Status = 'Draft'
      AND c.SubmissionStart = '2027-01-01' AND c.PublishedAt IS NULL
      AND NOT EXISTS (
          SELECT 1 FROM CycleParticipants p WHERE p.CycleId = c.Id AND (
              EXISTS (SELECT 1 FROM AssessmentResults r WHERE r.ParticipantId = p.Id)
              OR EXISTS (SELECT 1 FROM AssessmentTasks t WHERE t.ParticipantId = p.Id)))
) THROW 50008, 'Unexpected Q4 state.', 1;

SELECT c.Name, c.Status, c.PublishedAt,
    COUNT(DISTINCT p.Id) Participants,
    COUNT(DISTINCT CASE WHEN p.EligibilityStatus = 'Eligible' THEN p.Id END) Eligible,
    COUNT(DISTINCT t.Id) Tasks,
    COUNT(DISTINCT CASE WHEN t.Status = 'Submitted' THEN t.Id END) Submitted,
    COUNT(DISTINCT r.Id) Results, COUNT(DISTINCT CASE WHEN r.FinalBox IS NOT NULL THEN r.Id END) Classified
FROM AssessmentCycles c
LEFT JOIN CycleParticipants p ON c.Id = p.CycleId
LEFT JOIN AssessmentTasks t ON t.ParticipantId = p.Id
LEFT JOIN AssessmentResults r ON r.ParticipantId = p.Id
GROUP BY c.Name, c.Status, c.PublishedAt ORDER BY c.Name;

SELECT Status, COUNT(*) Plans FROM DevelopmentPlans GROUP BY Status;
SELECT 'DEV8 SQL validation passed' Result;

