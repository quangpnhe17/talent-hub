using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class MentorProfileRepository : Repository<MentorProfile>, IMentorProfileRepository
{
    public MentorProfileRepository(AppDbContext db) : base(db)
    {
    }
}
