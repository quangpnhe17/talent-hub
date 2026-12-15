using TalentHub.API.Models;

namespace TalentHub.API.Services;

public record DateInterval(DateOnly Start, DateOnly EndExclusive)
{
    public int Days => EndExclusive > Start ? EndExclusive.DayNumber - Start.DayNumber : 0;

    public DateInterval? Intersect(DateInterval other)
    {
        var s = Start > other.Start ? Start : other.Start;
        var e = EndExclusive < other.EndExclusive ? EndExclusive : other.EndExclusive;
        return e > s ? new DateInterval(s, e) : null;
    }

    public static List<DateInterval> MergeOverlapping(IEnumerable<DateInterval> intervals)
    {
        var ordered = intervals
            .Where(i => i.Days > 0)
            .OrderBy(i => i.Start)
            .ThenBy(i => i.EndExclusive)
            .ToList();
        if (ordered.Count == 0) return [];

        var merged = new List<DateInterval> { ordered[0] };
        for (int i = 1; i < ordered.Count; i++)
        {
            var last = merged[^1];
            var cur = ordered[i];
            if (cur.Start <= last.EndExclusive)
            {
                var end = cur.EndExclusive > last.EndExclusive ? cur.EndExclusive : last.EndExclusive;
                merged[^1] = new DateInterval(last.Start, end);
            }
            else
            {
                merged.Add(cur);
            }
        }
        return merged;
    }
}

// ===== V1 Records (Preserved for ScoringVersion == 1 legacy cycles) =====
public record SubmittedTaskMetric(decimal TaskScore, int ObservedDays);

public record SourceCalculationResult(
    decimal? Score,
    decimal Coverage,
    int SubmittedDays,
    int ExpectedDays,
    bool IsSufficient);

public record ParticipantScoreCalculation(
    SourceCalculationResult Pm,
    SourceCalculationResult Tl,
    SourceCalculationResult Mentor,
    bool IsSufficient,
    decimal? RawPerformance,
    decimal? RawPotential,
    int? RawBox);

// ===== V2 Records (Multi-project, Multi-role, Allocation%, PM∩TL intersection) =====
public record AssessmentSegmentInput(
    string SegmentKey,
    Guid ProjectId,
    string ProjectCode,
    string ProjectName,
    ProjectRole EvaluateeRole,
    int AllocationPercent,
    DateOnly StartOn,
    DateOnly EndExclusive,
    int ObservedDays,
    decimal ExpectedEffortDays);

public record SubmittedTaskV2Input(
    Guid TaskId,
    string? SegmentKey,
    AssessmentSource Source,
    ProjectRole? EvaluateeRole,
    Guid EvaluatorId,
    string EvaluatorName,
    DateOnly StartOn,
    DateOnly EndExclusive,
    int ObservedDays,
    int AllocationPercent,
    decimal EffectiveEffortDays,
    decimal TaskScore);

public record SegmentCalculationResult(
    string SegmentKey,
    Guid ProjectId,
    string ProjectCode,
    string ProjectName,
    ProjectRole EvaluateeRole,
    int AllocationPercent,
    DateOnly StartOn,
    DateOnly EndOn,
    int ObservedDays,
    decimal ExpectedEffortDays,
    decimal? PmScore,
    decimal PmCoverage,
    decimal? TlScore,
    decimal TlCoverage,
    decimal? HeadScore,
    decimal HeadCoverage,
    decimal ValidEffortDays,
    decimal SegmentCoverage,
    bool IsScorable,
    decimal? SegmentPerformanceScore);

public record RoleCalculationSummary(
    ProjectRole Role,
    decimal ExpectedEffortDays,
    decimal ScorableEffortDays,
    decimal Coverage,
    decimal? RolePerformanceScore);

public record MultiSourceEvaluatorInfo(
    Guid EvaluatorId,
    string EvaluatorName,
    IReadOnlyList<AssessmentSource> Sources);

public record InsufficientReason(string Code, string Message);

public record ParticipantScoreCalculationV2(
    int EligibleDays,
    decimal TotalExpectedPerfEffortDays,
    decimal TotalScorablePerfEffortDays,
    decimal ProjectParticipationRatio,
    decimal PerformanceCoverage,
    decimal? PmScore,
    decimal PmCoverage,
    decimal? TlScore,
    decimal TlCoverage,
    decimal? HeadScore,
    decimal HeadCoverage,
    decimal? MentorScore,
    decimal MentorCoverage,
    bool IsSufficient,
    decimal? RawPerformance,
    decimal? RawPotential,
    int? RawBox,
    IReadOnlyList<SegmentCalculationResult> Segments,
    IReadOnlyList<RoleCalculationSummary> RoleSummaries,
    IReadOnlyList<MultiSourceEvaluatorInfo> MultiSourceEvaluators,
    IReadOnlyList<InsufficientReason> InsufficientReasons);

public static class ScoringCalculator
{
    public const decimal MinCoverageThreshold = 0.70m;
    public const decimal MinProjectParticipationThreshold = 0.30m;

    public static decimal RoundHalfUp(decimal value, int decimals)
        => Math.Round(value, decimals, MidpointRounding.AwayFromZero);

    public static decimal ComputeEffectiveEffortDays(int observedDays, int allocationPercent)
        => RoundHalfUp(observedDays * (allocationPercent / 100m), 4);

    public static decimal ComputeTaskScore(IEnumerable<(int Score, decimal Weight)> criterionScores)
    {
        decimal total = 0m;
        foreach (var (score, weight) in criterionScores)
        {
            total += score * weight;
        }
        return RoundHalfUp(total, 4);
    }

    // ===== V1 Methods (Legacy compatibility) =====
    public static SourceCalculationResult ComputeSource(
        IEnumerable<SubmittedTaskMetric> submittedTasks,
        int expectedDays)
    {
        var list = submittedTasks.Where(t => t.ObservedDays > 0).ToList();
        int submittedDays = list.Sum(t => t.ObservedDays);

        if (expectedDays <= 0)
        {
            return new SourceCalculationResult(
                Score: null,
                Coverage: 0m,
                SubmittedDays: submittedDays,
                ExpectedDays: 0,
                IsSufficient: false);
        }

        decimal rawCoverage = (decimal)submittedDays / expectedDays;
        bool isSufficient = rawCoverage >= MinCoverageThreshold;
        decimal storedCoverage = RoundHalfUp(rawCoverage, 4);

        decimal? score = null;
        if (submittedDays > 0)
        {
            decimal weightedSum = list.Sum(t => t.TaskScore * t.ObservedDays);
            score = RoundHalfUp(weightedSum / submittedDays, 4);
        }

        return new SourceCalculationResult(
            Score: score,
            Coverage: storedCoverage,
            SubmittedDays: submittedDays,
            ExpectedDays: expectedDays,
            IsSufficient: isSufficient && score.HasValue);
    }

    public static ParticipantScoreCalculation ComputeParticipant(
        IEnumerable<SubmittedTaskMetric> pmTasks, int expectedPmDays,
        IEnumerable<SubmittedTaskMetric> tlTasks, int expectedTlDays,
        IEnumerable<SubmittedTaskMetric> mentorTasks, int expectedMentorDays)
    {
        var pm = ComputeSource(pmTasks, expectedPmDays);
        var tl = ComputeSource(tlTasks, expectedTlDays);
        var mentor = ComputeSource(mentorTasks, expectedMentorDays);

        bool allSufficient = pm.IsSufficient && tl.IsSufficient && mentor.IsSufficient;
        if (!allSufficient)
        {
            return new ParticipantScoreCalculation(
                pm, tl, mentor,
                IsSufficient: false,
                RawPerformance: null,
                RawPotential: null,
                RawBox: null);
        }

        var rawPerformance = RoundHalfUp((pm.Score!.Value + tl.Score!.Value) / 2m, 4);
        var rawPotential = RoundHalfUp(mentor.Score!.Value, 4);
        var rawBox = ComputeBox(rawPerformance, rawPotential);

        return new ParticipantScoreCalculation(
            pm, tl, mentor,
            IsSufficient: true,
            RawPerformance: rawPerformance,
            RawPotential: rawPotential,
            RawBox: rawBox);
    }

    // ===== V2 Engine: Segment-first, EffectiveEffortDays, PM∩TL Actual Date Intersection, Anti-bench 30% =====
    public static ParticipantScoreCalculationV2 ComputeParticipantV2(
        int eligibleDays,
        IEnumerable<AssessmentSegmentInput> segments,
        IEnumerable<SubmittedTaskV2Input> submittedTasks)
    {
        var segList = segments.Where(s => s.ExpectedEffortDays > 0).ToList();
        var taskList = submittedTasks.Where(t => t.ObservedDays > 0).ToList();
        var reasons = new List<InsufficientReason>();

        // 1. Evaluate each Performance Segment independently
        var segResults = new List<SegmentCalculationResult>();
        decimal expectedPmEffortTotal = 0m, submittedPmEffortTotal = 0m, weightedPmSum = 0m;
        decimal expectedTlEffortTotal = 0m, submittedTlEffortTotal = 0m, weightedTlSum = 0m;
        decimal expectedHeadEffortTotal = 0m, submittedHeadEffortTotal = 0m, weightedHeadSum = 0m;

        foreach (var seg in segList)
        {
            var segTasks = taskList.Where(t => t.SegmentKey == seg.SegmentKey).ToList();
            var pmTasks = segTasks.Where(t => t.Source == AssessmentSource.PM).ToList();
            var tlTasks = segTasks.Where(t => t.Source == AssessmentSource.TL).ToList();
            var headTasks = segTasks.Where(t => t.Source == AssessmentSource.Head).ToList();

            decimal pmSubEffort = pmTasks.Sum(t => t.EffectiveEffortDays);
            decimal tlSubEffort = tlTasks.Sum(t => t.EffectiveEffortDays);
            decimal headSubEffort = headTasks.Sum(t => t.EffectiveEffortDays);

            decimal? pmScore = pmSubEffort > 0 ? RoundHalfUp(pmTasks.Sum(t => t.TaskScore * t.EffectiveEffortDays) / pmSubEffort, 4) : null;
            decimal? tlScore = tlSubEffort > 0 ? RoundHalfUp(tlTasks.Sum(t => t.TaskScore * t.EffectiveEffortDays) / tlSubEffort, 4) : null;
            decimal? headScore = headSubEffort > 0 ? RoundHalfUp(headTasks.Sum(t => t.TaskScore * t.EffectiveEffortDays) / headSubEffort, 4) : null;

            decimal pmCov = seg.EvaluateeRole is ProjectRole.Member or ProjectRole.TL ? RoundHalfUp(pmSubEffort / seg.ExpectedEffortDays, 4) : 0m;
            decimal tlCov = seg.EvaluateeRole == ProjectRole.Member ? RoundHalfUp(tlSubEffort / seg.ExpectedEffortDays, 4) : 0m;
            decimal headCov = seg.EvaluateeRole == ProjectRole.PM ? RoundHalfUp(headSubEffort / seg.ExpectedEffortDays, 4) : 0m;

            // Aggregate per-source stats
            if (seg.EvaluateeRole is ProjectRole.Member or ProjectRole.TL)
            {
                expectedPmEffortTotal += seg.ExpectedEffortDays;
                submittedPmEffortTotal += pmSubEffort;
                weightedPmSum += pmTasks.Sum(t => t.TaskScore * t.EffectiveEffortDays);
            }
            if (seg.EvaluateeRole == ProjectRole.Member)
            {
                expectedTlEffortTotal += seg.ExpectedEffortDays;
                submittedTlEffortTotal += tlSubEffort;
                weightedTlSum += tlTasks.Sum(t => t.TaskScore * t.EffectiveEffortDays);
            }
            if (seg.EvaluateeRole == ProjectRole.PM)
            {
                expectedHeadEffortTotal += seg.ExpectedEffortDays;
                submittedHeadEffortTotal += headSubEffort;
                weightedHeadSum += headTasks.Sum(t => t.TaskScore * t.EffectiveEffortDays);
            }

            decimal validEffort = 0m;
            decimal rawSegCov = 0m;
            bool isScorable = false;
            decimal? segPerf = null;

            if (seg.EvaluateeRole == ProjectRole.Member)
            {
                // Actual date-interval intersection between submitted PM tasks and submitted TL tasks!
                decimal overlapEffortSum = 0m;
                decimal overlapWeightedPerfSum = 0m;
                var segInterval = new DateInterval(seg.StartOn, seg.EndExclusive);

                foreach (var pmT in pmTasks)
                {
                    var pmInt = segInterval.Intersect(new DateInterval(pmT.StartOn, pmT.EndExclusive));
                    if (pmInt is null || pmInt.Days <= 0) continue;

                    foreach (var tlT in tlTasks)
                    {
                        var tlInt = segInterval.Intersect(new DateInterval(tlT.StartOn, tlT.EndExclusive));
                        if (tlInt is null || tlInt.Days <= 0) continue;

                        var overlap = pmInt.Intersect(tlInt);
                        if (overlap is null || overlap.Days <= 0) continue;

                        decimal ovEffort = ComputeEffectiveEffortDays(overlap.Days, seg.AllocationPercent);
                        decimal ovPerf = RoundHalfUp((pmT.TaskScore + tlT.TaskScore) / 2m, 4);
                        overlapEffortSum += ovEffort;
                        overlapWeightedPerfSum += ovPerf * ovEffort;
                    }
                }

                validEffort = RoundHalfUp(overlapEffortSum, 4);
                rawSegCov = seg.ExpectedEffortDays > 0 ? validEffort / seg.ExpectedEffortDays : 0m;
                isScorable = rawSegCov >= MinCoverageThreshold && validEffort > 0m;
                if (isScorable)
                {
                    segPerf = RoundHalfUp(overlapWeightedPerfSum / validEffort, 4);
                }
            }
            else if (seg.EvaluateeRole == ProjectRole.TL)
            {
                validEffort = RoundHalfUp(pmSubEffort, 4);
                rawSegCov = seg.ExpectedEffortDays > 0 ? validEffort / seg.ExpectedEffortDays : 0m;
                isScorable = rawSegCov >= MinCoverageThreshold && pmScore.HasValue;
                if (isScorable) segPerf = pmScore;
            }
            else if (seg.EvaluateeRole == ProjectRole.PM)
            {
                validEffort = RoundHalfUp(headSubEffort, 4);
                rawSegCov = seg.ExpectedEffortDays > 0 ? validEffort / seg.ExpectedEffortDays : 0m;
                isScorable = rawSegCov >= MinCoverageThreshold && headScore.HasValue;
                if (isScorable) segPerf = headScore;
            }

            segResults.Add(new SegmentCalculationResult(
                seg.SegmentKey, seg.ProjectId, seg.ProjectCode, seg.ProjectName,
                seg.EvaluateeRole, seg.AllocationPercent,
                seg.StartOn, seg.EndExclusive.AddDays(-1), seg.ObservedDays, seg.ExpectedEffortDays,
                pmScore, pmCov, tlScore, tlCov, headScore, headCov,
                validEffort, RoundHalfUp(rawSegCov, 4), isScorable, segPerf));
        }

        // 2. Role-level summaries
        var roleSummaries = segResults
            .GroupBy(s => s.EvaluateeRole)
            .OrderBy(g => g.Key)
            .Select(g =>
            {
                decimal exp = g.Sum(x => x.ExpectedEffortDays);
                var scorable = g.Where(x => x.IsScorable && x.SegmentPerformanceScore.HasValue).ToList();
                decimal scorableEff = scorable.Sum(x => x.ValidEffortDays);
                decimal cov = exp > 0 ? RoundHalfUp(scorableEff / exp, 4) : 0m;
                decimal? score = scorableEff > 0
                    ? RoundHalfUp(scorable.Sum(x => x.SegmentPerformanceScore!.Value * x.ValidEffortDays) / scorableEff, 4)
                    : null;
                return new RoleCalculationSummary(g.Key, exp, scorableEff, cov, score);
            })
            .ToList();

        // 3. Overall Performance Coverage & Anti-Bench Check
        decimal totalExpectedPerfEffort = segResults.Sum(s => s.ExpectedEffortDays);
        var scorableSegments = segResults.Where(s => s.IsScorable && s.SegmentPerformanceScore.HasValue).ToList();
        decimal totalScorablePerfEffort = scorableSegments.Sum(s => s.ValidEffortDays);

        decimal rawParticipation = eligibleDays > 0 ? totalExpectedPerfEffort / eligibleDays : 0m;
        decimal rawPerfCov = totalExpectedPerfEffort > 0 ? totalScorablePerfEffort / totalExpectedPerfEffort : 0m;

        bool meetsParticipation = eligibleDays > 0 && rawParticipation >= MinProjectParticipationThreshold;
        bool meetsPerfCoverage = totalExpectedPerfEffort > 0 && rawPerfCov >= MinCoverageThreshold && totalScorablePerfEffort > 0;

        if (!meetsParticipation)
        {
            reasons.Add(new InsufficientReason(
                "INSUFFICIENT_PROJECT_PARTICIPATION",
                $"Tổng ngày dự án quy đổi ({totalExpectedPerfEffort:0.##}/{eligibleDays} ngày = {rawParticipation * 100:0.##}%) chưa đạt ngưỡng tối thiểu 30%."));
        }
        else if (!meetsPerfCoverage)
        {
            var missingSegs = segResults.Where(s => !s.IsScorable).Select(s => $"{s.ProjectName} ({s.EvaluateeRole}, độ phủ hợp lệ {s.SegmentCoverage * 100:0.##}%)");
            reasons.Add(new InsufficientReason(
                "INSUFFICIENT_PERFORMANCE_COVERAGE",
                $"Độ phủ dữ liệu Performance ({rawPerfCov * 100:0.##}%) chưa đạt ngưỡng tối thiểu 70%. Các giai đoạn thiếu dữ liệu: {string.Join(", ", missingSegs)}."));
        }

        // 4. Potential (Mentor)
        var mentorTasks = taskList.Where(t => t.Source == AssessmentSource.Mentor).ToList();
        int submittedMentorDays = mentorTasks.Sum(t => t.ObservedDays);
        decimal rawMentorCov = eligibleDays > 0 ? (decimal)submittedMentorDays / eligibleDays : 0m;
        decimal? mentorScore = submittedMentorDays > 0
            ? RoundHalfUp(mentorTasks.Sum(t => t.TaskScore * t.ObservedDays) / submittedMentorDays, 4)
            : null;
        bool meetsMentorCoverage = eligibleDays > 0 && rawMentorCov >= MinCoverageThreshold && mentorScore.HasValue;

        if (!meetsMentorCoverage)
        {
            reasons.Add(new InsufficientReason(
                "INSUFFICIENT_MENTOR_COVERAGE",
                $"Độ phủ nguồn Mentor ({submittedMentorDays}/{eligibleDays} ngày = {rawMentorCov * 100:0.##}%) chưa đạt ngưỡng tối thiểu 70%."));
        }

        // 5. Multi-source evaluator detection (excluding Self)
        var multiSourceEvaluators = taskList
            .Where(t => t.Source != AssessmentSource.Self)
            .GroupBy(t => new { t.EvaluatorId, t.EvaluatorName })
            .Select(g => new MultiSourceEvaluatorInfo(
                g.Key.EvaluatorId,
                g.Key.EvaluatorName,
                g.Select(x => x.Source).Distinct().OrderBy(s => s).ToList()))
            .Where(x => x.Sources.Count >= 2)
            .ToList();

        // 6. Per-source global scores & coverages
        decimal? globalPmScore = submittedPmEffortTotal > 0 ? RoundHalfUp(weightedPmSum / submittedPmEffortTotal, 4) : null;
        decimal globalPmCov = expectedPmEffortTotal > 0 ? RoundHalfUp(submittedPmEffortTotal / expectedPmEffortTotal, 4) : 0m;
        decimal? globalTlScore = submittedTlEffortTotal > 0 ? RoundHalfUp(weightedTlSum / submittedTlEffortTotal, 4) : null;
        decimal globalTlCov = expectedTlEffortTotal > 0 ? RoundHalfUp(submittedTlEffortTotal / expectedTlEffortTotal, 4) : 0m;
        decimal? globalHeadScore = submittedHeadEffortTotal > 0 ? RoundHalfUp(weightedHeadSum / submittedHeadEffortTotal, 4) : null;
        decimal globalHeadCov = expectedHeadEffortTotal > 0 ? RoundHalfUp(submittedHeadEffortTotal / expectedHeadEffortTotal, 4) : 0m;

        bool isSufficient = meetsParticipation && meetsPerfCoverage && meetsMentorCoverage;
        decimal? rawPerformance = null;
        decimal? rawPotential = null;
        int? rawBox = null;

        if (isSufficient)
        {
            rawPerformance = RoundHalfUp(
                scorableSegments.Sum(s => s.SegmentPerformanceScore!.Value * s.ValidEffortDays) / totalScorablePerfEffort, 4);
            rawPotential = mentorScore!.Value;
            rawBox = ComputeBox(rawPerformance.Value, rawPotential.Value);
        }

        return new ParticipantScoreCalculationV2(
            eligibleDays,
            RoundHalfUp(totalExpectedPerfEffort, 4),
            RoundHalfUp(totalScorablePerfEffort, 4),
            RoundHalfUp(rawParticipation, 4),
            RoundHalfUp(rawPerfCov, 4),
            globalPmScore, globalPmCov,
            globalTlScore, globalTlCov,
            globalHeadScore, globalHeadCov,
            mentorScore, RoundHalfUp(rawMentorCov, 4),
            isSufficient,
            rawPerformance,
            rawPotential,
            rawBox,
            segResults,
            roleSummaries,
            multiSourceEvaluators,
            reasons);
    }

    public static int ComputeLevel(decimal score)
    {
        if (score < 2.5m) return 0;      // Low [1, 2.5)
        if (score < 3.75m) return 1;     // Medium [2.5, 3.75)
        return 2;                         // High [3.75, 5]
    }

    public static int ComputeBox(decimal performance, decimal potential)
    {
        int perfLevel = ComputeLevel(performance);
        int potLevel = ComputeLevel(potential);
        return potLevel * 3 + perfLevel + 1;
    }
}
