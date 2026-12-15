using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class AssessmentCriterionRepository : Repository<AssessmentCriterion>, IAssessmentCriterionRepository
{
    public AssessmentCriterionRepository(AppDbContext db) : base(db)
    {
    }
}