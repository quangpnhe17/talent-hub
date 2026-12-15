using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class DevelopmentPlanItemRepository : Repository<DevelopmentPlanItem>, IDevelopmentPlanItemRepository
{
    public DevelopmentPlanItemRepository(AppDbContext db) : base(db)
    {
    }
}