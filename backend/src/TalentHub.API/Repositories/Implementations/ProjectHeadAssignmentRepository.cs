using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class ProjectHeadAssignmentRepository : Repository<ProjectHeadAssignment>, IProjectHeadAssignmentRepository
{
    public ProjectHeadAssignmentRepository(AppDbContext db) : base(db)
    {
    }
}
