namespace TalentHub.API.Models;

public class CalibrationLog : AppendOnlyEntity
{
    public Guid ResultId { get; set; }
    public Guid ActorId { get; set; }
    public decimal OldPerformance { get; set; }
    public decimal NewPerformance { get; set; }
    public decimal OldPotential { get; set; }
    public decimal NewPotential { get; set; }
    public int OldBox { get; set; }
    public int NewBox { get; set; }
    public string Reason { get; set; } = string.Empty;

    public AssessmentResult Result { get; set; } = null!;
    public Employee Actor { get; set; } = null!;
}
