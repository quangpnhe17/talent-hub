using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class DevelopmentGoalRepository : Repository<DevelopmentGoal>, IDevelopmentGoalRepository
{
    public DevelopmentGoalRepository(AppDbContext db) : base(db)
    {
    }
}