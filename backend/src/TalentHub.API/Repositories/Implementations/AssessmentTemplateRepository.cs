using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class AssessmentTemplateRepository : Repository<AssessmentTemplate>, IAssessmentTemplateRepository
{
    public AssessmentTemplateRepository(AppDbContext db) : base(db)
    {
    }
}