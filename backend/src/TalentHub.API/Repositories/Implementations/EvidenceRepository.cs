using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class EvidenceRepository : Repository<Evidence>, IEvidenceRepository
{
    public EvidenceRepository(AppDbContext db) : base(db)
    {
    }
}