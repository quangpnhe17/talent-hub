using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace UnitTests;

public class ScoringCalculatorTests
{
    [Fact]
    public void SCORE_01_WeightedCriteriaAndTemplateWeightsSumToOne()
    {
        Assert.Equal(1.0000m, DefaultTemplates.PmCriteria.Sum(c => c.Weight));
        Assert.Equal(1.0000m, DefaultTemplates.TlCriteria.Sum(c => c.Weight));
        Assert.Equal(1.0000m, DefaultTemplates.MentorCriteria.Sum(c => c.Weight));

        var taskScore = ScoringCalculator.ComputeTaskScore([
            (4, 0.35m), (4, 0.25m), (5, 0.20m), (3, 0.20m)
        ]);
        Assert.Equal(4.0000m, taskScore);
    }

    [Fact]
    public void SCORE_02_SixtyThirtyProjectExample_RawBox6_CalibratedBox9()
    {
        // Spec Section 5.4 example:
        // PM A 4.0*60 + B 3.4*30 / 90 = 3.8
        // TL A 4.2*60 + B 3.6*30 / 90 = 4.0
        // Performance = (3.8 + 4.0) / 2 = 3.9
        // Potential = 3.6 => Box 6
        // Calibration potential 4.0 => Box 9
        var res = ScoringCalculator.ComputeParticipant(
            pmTasks: [new(4.0m, 60), new(3.4m, 30)], expectedPmDays: 90,
            tlTasks: [new(4.2m, 60), new(3.6m, 30)], expectedTlDays: 90,
            mentorTasks: [new(3.6m, 90)], expectedMentorDays: 90);

        Assert.True(res.IsSufficient);
        Assert.Equal(3.8000m, res.Pm.Score);
        Assert.Equal(4.0000m, res.Tl.Score);
        Assert.Equal(3.9000m, res.RawPerformance);
        Assert.Equal(3.6000m, res.RawPotential);
        Assert.Equal(6, res.RawBox);

        var calibratedBox = ScoringCalculator.ComputeBox(3.9000m, 4.0000m);
        Assert.Equal(9, calibratedBox);
    }

    [Fact]
    public void SCORE_06_07_08_09_CoverageThresholdsAndZeroDenominator()
    {
        // Exactly 70% (63/90 = 0.7) -> sufficient
        var exact70 = ScoringCalculator.ComputeSource([new(4.0m, 63)], 90);
        Assert.True(exact70.IsSufficient);
        Assert.Equal(0.7000m, exact70.Coverage);

        // Below 70% (62/90 = 0.6888...) -> insufficient
        var below70 = ScoringCalculator.ComputeSource([new(4.0m, 62)], 90);
        Assert.False(below70.IsSufficient);

        // Zero denominator -> missing, not 100%, no score fabricated
        var zeroDenom = ScoringCalculator.ComputeSource([], 0);
        Assert.False(zeroDenom.IsSufficient);
        Assert.Equal(0m, zeroDenom.Coverage);
        Assert.Null(zeroDenom.Score);

        // Participant with missing PM retains available TL/Mentor scores but has null RawBox
        var part = ScoringCalculator.ComputeParticipant(
            pmTasks: [], expectedPmDays: 90,
            tlTasks: [new(4.0m, 90)], expectedTlDays: 90,
            mentorTasks: [new(3.5m, 90)], expectedMentorDays: 90);
        Assert.False(part.IsSufficient);
        Assert.Null(part.Pm.Score);
        Assert.Equal(4.0000m, part.Tl.Score);
        Assert.Equal(3.5000m, part.Mentor.Score);
        Assert.Null(part.RawBox);
    }

    [Theory]
    [InlineData(1.0000, 1.0000, 1)]
    [InlineData(2.4999, 2.4999, 1)]
    [InlineData(2.5000, 2.4999, 2)]
    [InlineData(3.7499, 2.4999, 2)]
    [InlineData(3.7500, 2.4999, 3)]
    [InlineData(2.4999, 2.5000, 4)]
    [InlineData(2.5000, 2.5000, 5)]
    [InlineData(3.7500, 3.7499, 6)]
    [InlineData(2.4999, 3.7500, 7)]
    [InlineData(3.7499, 3.7500, 8)]
    [InlineData(3.7500, 3.7500, 9)]
    [InlineData(5.0000, 5.0000, 9)]
    public void SCORE_10_11_BoundaryThresholdsAndAllNineCells(decimal perf, decimal pot, int expectedBox)
    {
        Assert.Equal(expectedBox, ScoringCalculator.ComputeBox(perf, pot));
    }

    [Fact]
    public void DateInterval_MergeOverlapping_DeduplicatesSameProjectRoles()
    {
        var merged = DateInterval.MergeOverlapping([
            new DateInterval(new DateOnly(2026, 1, 1), new DateOnly(2026, 3, 1)),
            new DateInterval(new DateOnly(2026, 2, 1), new DateOnly(2026, 4, 1)),
        ]);
        Assert.Single(merged);
        Assert.Equal(new DateOnly(2026, 1, 1), merged[0].Start);
        Assert.Equal(new DateOnly(2026, 4, 1), merged[0].EndExclusive);
    }
}

