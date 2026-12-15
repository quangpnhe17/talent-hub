using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class CycleParticipantRepository : Repository<CycleParticipant>, ICycleParticipantRepository
{
    public CycleParticipantRepository(AppDbContext db) : base(db)
    {
    }
}