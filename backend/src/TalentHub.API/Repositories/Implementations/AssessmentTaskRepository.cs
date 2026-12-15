using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class AssessmentTaskRepository : Repository<AssessmentTask>, IAssessmentTaskRepository
{
    public AssessmentTaskRepository(AppDbContext db) : base(db)
    {
    }
}