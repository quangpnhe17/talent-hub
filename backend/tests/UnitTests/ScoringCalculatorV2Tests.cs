using TalentHub.API.Models;
using TalentHub.API.Services;

namespace UnitTests;

public class ScoringCalculatorV2Tests
{
    private static readonly Guid ProjA = Guid.Parse("11111111-1111-1111-1111-111111111111");
    private static readonly Guid ProjB = Guid.Parse("22222222-2222-2222-2222-222222222222");
    private static readonly Guid ProjC = Guid.Parse("33333333-3333-3333-3333-333333333333");
    private static readonly Guid EvalPm1 = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
    private static readonly Guid EvalPm2 = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    private static readonly Guid EvalTl1 = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc");
    private static readonly Guid EvalHead = Guid.Parse("dddddddd-dddd-dddd-dddd-dddddddddddd");
    private static readonly Guid EvalMentor1 = Guid.Parse("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee");
    private static readonly Guid EvalMentor2 = Guid.Parse("ffffffff-ffff-ffff-ffff-ffffffffffff");

    [Fact]
    public void UT_00_AllSixV2TemplateWeightsSumToOneAndHaveFullRubrics()
    {
        Assert.Equal(1.0000m, DefaultTemplates.PmCriteria.Sum(c => c.Weight));
        Assert.Equal(1.0000m, DefaultTemplates.TlCriteria.Sum(c => c.Weight));
        Assert.Equal(1.0000m, DefaultTemplates.PmForTlCriteria.Sum(c => c.Weight));
        Assert.Equal(1.0000m, DefaultTemplates.HeadForPmCriteria.Sum(c => c.Weight));
        Assert.Equal(1.0000m, DefaultTemplates.MentorCriteria.Sum(c => c.Weight));

        foreach (var c in DefaultTemplates.PmForTlCriteria.Concat(DefaultTemplates.HeadForPmCriteria))
        {
            for (int lvl = 1; lvl <= 5; lvl++)
                Assert.False(string.IsNullOrWhiteSpace(c.Anchors[lvl]));
        }
    }

    [Fact]
    public void UT_01_MemberFullCycleSingleProject()
    {
        var s1 = new DateOnly(2026, 1, 1);
        var e1 = s1.AddDays(90);
        var seg = new AssessmentSegmentInput("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, s1, e1, 90, 90m);
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", s1, e1, 90, 100, 90m, 4.0m),
            new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", s1, e1, 90, 100, 90m, 3.6m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", s1, e1, 90, 100, 90m, 3.8m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(90, [seg], tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(3.8000m, res.RawPerformance);
        Assert.Equal(3.8000m, res.RawPotential);
        Assert.Equal(9, res.RawBox);
    }

    [Fact]
    public void UT_02_TeamLeaderFullCycleOnlyNeedsPmAndMentor()
    {
        var s1 = new DateOnly(2026, 1, 1);
        var e1 = s1.AddDays(90);
        var seg = new AssessmentSegmentInput("S1", ProjA, "A", "Proj A", ProjectRole.TL, 100, s1, e1, 90, 90m);
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.TL, EvalPm1, "PM1", s1, e1, 90, 100, 90m, 4.2m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", s1, e1, 90, 100, 90m, 3.5m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(90, [seg], tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(4.2000m, res.RawPerformance);
        Assert.Equal(3.5000m, res.RawPotential);
        Assert.Equal(6, res.RawBox);
    }

    [Fact]
    public void UT_03_ProjectManagerFullCycleOnlyNeedsHeadAndMentor()
    {
        var s1 = new DateOnly(2026, 1, 1);
        var e1 = s1.AddDays(90);
        var seg = new AssessmentSegmentInput("S1", ProjA, "A", "Proj A", ProjectRole.PM, 100, s1, e1, 90, 90m);
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "S1", AssessmentSource.Head, ProjectRole.PM, EvalHead, "Head1", s1, e1, 90, 100, 90m, 3.9m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", s1, e1, 90, 100, 90m, 4.0m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(90, [seg], tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(3.9000m, res.RawPerformance);
        Assert.Equal(4.0000m, res.RawPotential);
        Assert.Equal(9, res.RawBox);
    }

    [Fact]
    public void UT_04_RoleProgressionMemberToTlToPm()
    {
        var d0 = new DateOnly(2026, 1, 1);
        var d1 = d0.AddDays(30);
        var d2 = d1.AddDays(30);
        var d3 = d2.AddDays(30);

        var segs = new List<AssessmentSegmentInput>
        {
            new("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, d0, d1, 30, 30m),
            new("S2", ProjA, "A", "Proj A", ProjectRole.TL, 100, d1, d2, 30, 30m),
            new("S3", ProjA, "A", "Proj A", ProjectRole.PM, 100, d2, d3, 30, 30m)
        };
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d1, 30, 100, 30m, 3.0m),
            new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d1, 30, 100, 30m, 3.0m),
            new(Guid.NewGuid(), "S2", AssessmentSource.PM, ProjectRole.TL, EvalPm1, "PM1", d1, d2, 30, 100, 30m, 4.0m),
            new(Guid.NewGuid(), "S3", AssessmentSource.Head, ProjectRole.PM, EvalHead, "Head1", d2, d3, 30, 100, 30m, 4.5m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d3, 90, 100, 90m, 3.8m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(90, segs, tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(3.8333m, res.RawPerformance);
        Assert.Equal(3.8000m, res.RawPotential);
        Assert.Equal(9, res.RawBox);
    }

    [Fact]
    public void UT_05_ConcurrentProjectsDifferentAllocation80And20()
    {
        var s1 = new DateOnly(2026, 1, 1);
        var e1 = s1.AddDays(90);
        var segs = new List<AssessmentSegmentInput>
        {
            new("SA", ProjA, "A", "Proj A", ProjectRole.Member, 80, s1, e1, 90, 72m),
            new("SB", ProjB, "B", "Proj B", ProjectRole.Member, 20, s1, e1, 90, 18m)
        };
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "SA", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", s1, e1, 90, 80, 72m, 4.6m),
            new(Guid.NewGuid(), "SA", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", s1, e1, 90, 80, 72m, 4.4m),
            new(Guid.NewGuid(), "SB", AssessmentSource.PM, ProjectRole.Member, EvalPm2, "PM2", s1, e1, 90, 20, 18m, 3.2m),
            new(Guid.NewGuid(), "SB", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", s1, e1, 90, 20, 18m, 2.8m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", s1, e1, 90, 100, 90m, 3.8m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(90, segs, tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(4.2000m, res.RawPerformance);
        Assert.Equal(3.8000m, res.RawPotential);
        Assert.Equal(9, res.RawBox);
    }

    [Fact]
    public void UT_06_MultiProjectMultiRoleErpBankingInternalWithMentorChange()
    {
        var d0 = new DateOnly(2026, 1, 1);
        var d45 = d0.AddDays(45);
        var d60 = d0.AddDays(60);
        var d90 = d0.AddDays(90);

        var segs = new List<AssessmentSegmentInput>
        {
            new("ERP-M", ProjA, "ERP", "ERP", ProjectRole.Member, 60, d0, d45, 45, 27m),
            new("BNK-M", ProjB, "BNK", "Banking", ProjectRole.Member, 40, d0, d45, 45, 18m),
            new("ERP-TL", ProjA, "ERP", "ERP", ProjectRole.TL, 60, d45, d90, 45, 27m),
            new("INT-PM", ProjC, "INT", "Internal", ProjectRole.PM, 40, d45, d90, 45, 18m)
        };
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "ERP-M", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d45, 45, 60, 27m, 4.0m),
            new(Guid.NewGuid(), "ERP-M", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d45, 45, 60, 27m, 3.6m),
            new(Guid.NewGuid(), "BNK-M", AssessmentSource.PM, ProjectRole.Member, EvalPm2, "PM2", d0, d45, 45, 40, 18m, 3.4m),
            new(Guid.NewGuid(), "BNK-M", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d45, 45, 40, 18m, 3.6m),
            new(Guid.NewGuid(), "ERP-TL", AssessmentSource.PM, ProjectRole.TL, EvalPm1, "PM1", d45, d90, 45, 60, 27m, 4.2m),
            new(Guid.NewGuid(), "INT-PM", AssessmentSource.Head, ProjectRole.PM, EvalHead, "Head1", d45, d90, 45, 40, 18m, 4.4m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d60, 60, 100, 60m, 3.5m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor2, "M2", d60, d90, 30, 100, 30m, 4.1m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(90, segs, tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(3.9800m, res.RawPerformance);
        Assert.Equal(3.7000m, res.RawPotential);
        Assert.Equal(6, res.RawBox);
        Assert.Equal(3, res.RoleSummaries.Count);
    }

    [Fact]
    public void UT_07_AllocationChangeMidCycleAndPmAlsoMentorFlagged()
    {
        var d0 = new DateOnly(2026, 1, 1);
        var d45 = d0.AddDays(45);
        var d90 = d0.AddDays(90);

        var segs = new List<AssessmentSegmentInput>
        {
            new("S1", ProjA, "A", "Proj A", ProjectRole.Member, 50, d0, d45, 45, 22.5m),
            new("S2", ProjA, "A", "Proj A", ProjectRole.Member, 100, d45, d90, 45, 45.0m)
        };
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM-Mentor", d0, d45, 45, 50, 22.5m, 3.6m),
            new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d45, 45, 50, 22.5m, 3.4m),
            new(Guid.NewGuid(), "S2", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM-Mentor", d45, d90, 45, 100, 45.0m, 4.2m),
            new(Guid.NewGuid(), "S2", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d45, d90, 45, 100, 45.0m, 4.0m),
            // Same evaluator EvalPm1 is also Mentor!
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalPm1, "PM-Mentor", d0, d90, 90, 100, 90m, 4.0m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(90, segs, tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(3.9000m, res.RawPerformance);
        Assert.Equal(4.0000m, res.RawPotential);
        Assert.Equal(9, res.RawBox);
        Assert.Single(res.MultiSourceEvaluators);
        Assert.Equal(EvalPm1, res.MultiSourceEvaluators[0].EvaluatorId);
        Assert.Contains(AssessmentSource.PM, res.MultiSourceEvaluators[0].Sources);
        Assert.Contains(AssessmentSource.Mentor, res.MultiSourceEvaluators[0].Sources);
    }

    [Fact]
    public void UT_08_PartialSegmentSufficiency_AboveAndBelow70Percent()
    {
        var d0 = new DateOnly(2026, 1, 1);
        var d70 = d0.AddDays(70);
        var d90 = d0.AddDays(90);

        // 4A: 70d scorable + 20d missing TL -> 70/90 = 77.78% >= 70% -> Calculated from S1 only
        var res4A = ScoringCalculator.ComputeParticipantV2(90,
            [
                new("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, d0, d70, 70, 70m),
                new("S2", ProjB, "B", "Proj B", ProjectRole.Member, 100, d70, d90, 20, 20m)
            ],
            [
                new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d70, 70, 100, 70m, 4.0m),
                new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d70, 70, 100, 70m, 3.8m),
                new(Guid.NewGuid(), "S2", AssessmentSource.PM, ProjectRole.Member, EvalPm2, "PM2", d70, d90, 20, 100, 20m, 3.0m),
                // TL waived in S2 (0 submitted)
                new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d90, 90, 100, 90m, 3.6m)
            ]);
        Assert.True(res4A.IsSufficient);
        Assert.Equal(0.7778m, res4A.PerformanceCoverage);
        Assert.Equal(3.9000m, res4A.RawPerformance);
        Assert.Equal(6, res4A.RawBox);

        // 4B: 60d scorable + 30d missing TL -> 60/90 = 66.67% < 70% -> InsufficientData
        var d60 = d0.AddDays(60);
        var res4B = ScoringCalculator.ComputeParticipantV2(90,
            [
                new("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, d0, d60, 60, 60m),
                new("S2", ProjB, "B", "Proj B", ProjectRole.Member, 100, d60, d90, 30, 30m)
            ],
            [
                new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d60, 60, 100, 60m, 4.0m),
                new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d60, 60, 100, 60m, 3.8m),
                new(Guid.NewGuid(), "S2", AssessmentSource.PM, ProjectRole.Member, EvalPm2, "PM2", d60, d90, 30, 100, 30m, 3.0m),
                new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d90, 90, 100, 90m, 3.6m)
            ]);
        Assert.False(res4B.IsSufficient);
        Assert.Null(res4B.RawPerformance);
        Assert.Contains(res4B.InsufficientReasons, r => r.Code == "INSUFFICIENT_PERFORMANCE_COVERAGE");
    }

    [Fact]
    public void UT_09_AntiBench30PercentThreshold()
    {
        var d0 = new DateOnly(2026, 1, 1);
        var d20 = d0.AddDays(20);
        var d27 = d0.AddDays(27);
        var d90 = d0.AddDays(90);

        // 20/90 = 22.22% < 30% -> InsufficientData
        var benchFail = ScoringCalculator.ComputeParticipantV2(90,
            [new("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, d0, d20, 20, 20m)],
            [
                new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d20, 20, 100, 20m, 4.5m),
                new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d20, 20, 100, 20m, 4.5m),
                new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d90, 90, 100, 90m, 4.0m)
            ]);
        Assert.False(benchFail.IsSufficient);
        Assert.Null(benchFail.RawBox);
        Assert.Contains(benchFail.InsufficientReasons, r => r.Code == "INSUFFICIENT_PROJECT_PARTICIPATION");

        // Exact boundary 27/90 = 30.00% -> Sufficient
        var benchPass = ScoringCalculator.ComputeParticipantV2(90,
            [new("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, d0, d27, 27, 27m)],
            [
                new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d27, 27, 100, 27m, 4.5m),
                new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d0, d27, 27, 100, 27m, 4.5m),
                new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d90, 90, 100, 90m, 4.0m)
            ]);
        Assert.True(benchPass.IsSufficient);
        Assert.Equal(0.3000m, benchPass.ProjectParticipationRatio);
        Assert.Equal(4.5000m, benchPass.RawPerformance);
    }

    [Fact]
    public void UT_11_MemberPm80AndTl80ButIntersectionOnly60_MustBeInsufficientData()
    {
        // Segment: 100 days [Jan 1 .. Apr 11) @ 100%
        // PM submits [Jan 1 .. Mar 22) = 80 days (80% PM coverage)
        // TL submits [Jan 21 .. Apr 11) = 80 days (80% TL coverage)
        // Actual intersection PM ∩ TL = [Jan 21 .. Mar 22) = 60 days (60% < 70%) -> MUST BE InsufficientData!
        var d0 = new DateOnly(2026, 1, 1);
        var d20 = d0.AddDays(20);
        var d80 = d0.AddDays(80);
        var d100 = d0.AddDays(100);

        var seg = new AssessmentSegmentInput("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, d0, d100, 100, 100m);
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d80, 80, 100, 80m, 4.5m),
            new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d20, d100, 80, 100, 80m, 4.5m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d100, 100, 100, 100m, 4.0m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(100, [seg], tasks);
        Assert.False(res.IsSufficient);
        Assert.Equal(0.8000m, res.PmCoverage);
        Assert.Equal(0.8000m, res.TlCoverage);
        Assert.Equal(0.6000m, res.Segments[0].SegmentCoverage);
        Assert.Equal(60m, res.Segments[0].ValidEffortDays);
        Assert.False(res.Segments[0].IsScorable);
        Assert.Equal(0m, res.PerformanceCoverage);
        Assert.Null(res.RawPerformance);
        Assert.Null(res.RawBox);
        Assert.Contains(res.InsufficientReasons, r => r.Code == "INSUFFICIENT_PERFORMANCE_COVERAGE");
    }

    [Fact]
    public void UT_12_MemberPmTlIntersectionExact70Percent_ScoresOnlyOverlapRange()
    {
        // Segment: 100 days [d0..d100) @ 100%
        // PM1 [d0..d50) score 4.0; PM2 [d50..d80) score 3.0
        // TL1 [d10..d100) score 4.2
        // Intersection: [d10..d50) = 40d with Perf=(4.0+4.2)/2=4.1; [d50..d80) = 30d with Perf=(3.0+4.2)/2=3.6
        // Total overlap = 70d (70% >= 70%) -> Scorable!
        // RawPerf = (4.1 * 40 + 3.6 * 30) / 70 = (164 + 108) / 70 = 272 / 70 = 3.8857
        var d0 = new DateOnly(2026, 1, 1);
        var d10 = d0.AddDays(10);
        var d50 = d0.AddDays(50);
        var d80 = d0.AddDays(80);
        var d100 = d0.AddDays(100);

        var seg = new AssessmentSegmentInput("S1", ProjA, "A", "Proj A", ProjectRole.Member, 100, d0, d100, 100, 100m);
        var tasks = new List<SubmittedTaskV2Input>
        {
            new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm1, "PM1", d0, d50, 50, 100, 50m, 4.0m),
            new(Guid.NewGuid(), "S1", AssessmentSource.PM, ProjectRole.Member, EvalPm2, "PM2", d50, d80, 30, 100, 30m, 3.0m),
            new(Guid.NewGuid(), "S1", AssessmentSource.TL, ProjectRole.Member, EvalTl1, "TL1", d10, d100, 90, 100, 90m, 4.2m),
            new(Guid.NewGuid(), null, AssessmentSource.Mentor, null, EvalMentor1, "M1", d0, d100, 100, 100, 100m, 3.8m)
        };

        var res = ScoringCalculator.ComputeParticipantV2(100, [seg], tasks);
        Assert.True(res.IsSufficient);
        Assert.Equal(0.7000m, res.PerformanceCoverage);
        Assert.Equal(3.8857m, res.RawPerformance);
        Assert.Equal(3.8000m, res.RawPotential);
        Assert.Equal(9, res.RawBox);
    }
}
