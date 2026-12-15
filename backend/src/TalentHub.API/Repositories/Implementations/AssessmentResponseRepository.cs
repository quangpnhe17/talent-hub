using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class AssessmentResponseRepository : Repository<AssessmentResponse>, IAssessmentResponseRepository
{
    public AssessmentResponseRepository(AppDbContext db) : base(db)
    {
    }
}