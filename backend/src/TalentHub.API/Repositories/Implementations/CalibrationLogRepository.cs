using TalentHub.API.Data;
using TalentHub.API.Models;

namespace TalentHub.API.Repositories;

public class CalibrationLogRepository : Repository<CalibrationLog>, ICalibrationLogRepository
{
    public CalibrationLogRepository(AppDbContext db) : base(db)
    {
    }
}