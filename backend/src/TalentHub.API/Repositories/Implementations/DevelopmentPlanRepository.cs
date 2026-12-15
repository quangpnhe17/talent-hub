using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class DevelopmentPlanRepository : Repository<DevelopmentPlan>, IDevelopmentPlanRepository
{
    public DevelopmentPlanRepository(AppDbContext db) : base(db)
    {
    }
}