namespace TalentHub.API.Models;

public class AssessmentCriterion : MutableEntity
{
    public Guid TemplateId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public decimal Weight { get; set; }
    public string RubricJson { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }

    public AssessmentTemplate Template { get; set; } = null!;
}
