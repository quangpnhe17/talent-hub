using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class GoalUpdateRepository : Repository<GoalUpdate>, IGoalUpdateRepository
{
    public GoalUpdateRepository(AppDbContext db) : base(db)
    {
    }
}