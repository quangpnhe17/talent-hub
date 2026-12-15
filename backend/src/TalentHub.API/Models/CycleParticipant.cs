namespace TalentHub.API.Models;

public class CycleParticipant : MutableEntity
{
    public Guid CycleId { get; set; }
    public Guid EmployeeId { get; set; }
    public EligibilityStatus EligibilityStatus { get; set; } = EligibilityStatus.Eligible;
    public string? Reason { get; set; }
    public string? SnapshotJson { get; set; }
    public int ExpectedPmDays { get; set; }
    public int ExpectedTlDays { get; set; }
    public int ExpectedMentorDays { get; set; }
    public int UncoveredPmDays { get; set; }
    public int UncoveredTlDays { get; set; }
    public int UncoveredMentorDays { get; set; }
    public int EligibleDays { get; set; }
    public decimal ExpectedPerfEffortDays { get; set; }
    public decimal ExpectedPmEffortDays { get; set; }
    public decimal ExpectedTlEffortDays { get; set; }
    public decimal ExpectedHeadEffortDays { get; set; }
    public decimal UncoveredPmEffortDays { get; set; }
    public decimal UncoveredTlEffortDays { get; set; }
    public decimal UncoveredHeadEffortDays { get; set; }
    public string? SegmentsSnapshotJson { get; set; }

    public AssessmentCycle Cycle { get; set; } = null!;
    public Employee Employee { get; set; } = null!;
    public ICollection<AssessmentTask> Tasks { get; set; } = [];
    public AssessmentResult? Result { get; set; }
}
