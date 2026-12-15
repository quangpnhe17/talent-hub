using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class AssessmentCycleRepository : Repository<AssessmentCycle>, IAssessmentCycleRepository
{
    public AssessmentCycleRepository(AppDbContext db) : base(db)
    {
    }
}