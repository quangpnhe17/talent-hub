namespace TalentHub.API.Models;

public class AssessmentResult : MutableEntity
{
    public Guid ParticipantId { get; set; }
    public int ScoringVersion { get; set; } = 1;
    public decimal? PmScore { get; set; }
    public decimal? TlScore { get; set; }
    public decimal? HeadScore { get; set; }
    public decimal? MentorScore { get; set; }
    public decimal PmCoverage { get; set; }
    public decimal TlCoverage { get; set; }
    public decimal HeadCoverage { get; set; }
    public decimal MentorCoverage { get; set; }
    public decimal PerformanceCoverage { get; set; }
    public decimal ProjectParticipationRatio { get; set; }
    public decimal? RawPerformance { get; set; }
    public decimal? RawPotential { get; set; }
    public decimal? FinalPerformance { get; set; }
    public decimal? FinalPotential { get; set; }
    public int? RawBox { get; set; }
    public int? FinalBox { get; set; }
    public AssessmentResultStatus Status { get; set; } = AssessmentResultStatus.Calculated;
    public string? Summary { get; set; }
    public Guid? ApprovedById { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? ApprovalSnapshotJson { get; set; }
    public string? BreakdownJson { get; set; }
    public string? InsufficientReasonsJson { get; set; }

    public CycleParticipant Participant { get; set; } = null!;
    public Employee? ApprovedBy { get; set; }
    public ICollection<CalibrationLog> CalibrationLogs { get; set; } = [];
    public DevelopmentPlan? DevelopmentPlan { get; set; }
}
