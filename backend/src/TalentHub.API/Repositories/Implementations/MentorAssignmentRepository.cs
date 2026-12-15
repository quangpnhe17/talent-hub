using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class MentorAssignmentRepository : Repository<MentorAssignment>, IMentorAssignmentRepository
{
    public MentorAssignmentRepository(AppDbContext db) : base(db)
    {
    }
}