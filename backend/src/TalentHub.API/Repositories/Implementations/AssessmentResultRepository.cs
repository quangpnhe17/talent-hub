using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class AssessmentResultRepository : Repository<AssessmentResult>, IAssessmentResultRepository
{
    public AssessmentResultRepository(AppDbContext db) : base(db)
    {
    }
}