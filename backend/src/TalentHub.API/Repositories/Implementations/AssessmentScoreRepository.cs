using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class AssessmentScoreRepository : Repository<AssessmentScore>, IAssessmentScoreRepository
{
    public AssessmentScoreRepository(AppDbContext db) : base(db)
    {
    }
}