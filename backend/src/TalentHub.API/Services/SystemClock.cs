using TalentHub.API.Services;

namespace TalentHub.API.Services;

public class SystemClock : IClock
{
    private static readonly TimeZoneInfo VnTimeZone = ResolveVnTimeZone();
    private readonly DateOnly? _fixedDemoDate;

    public SystemClock(string? demoDateStr = null)
    {
        if (!string.IsNullOrWhiteSpace(demoDateStr) && DateOnly.TryParse(demoDateStr, out var d))
        {
            _fixedDemoDate = d;
        }
    }

    public DateTime UtcNow => _fixedDemoDate.HasValue
        ? TimeZoneInfo.ConvertTimeToUtc(_fixedDemoDate.Value.ToDateTime(new TimeOnly(10, 0)), VnTimeZone)
        : DateTime.UtcNow;

    public DateOnly TodayVn => _fixedDemoDate
        ?? DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, VnTimeZone));

    private static TimeZoneInfo ResolveVnTimeZone()
    {
        try { return TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh"); }
        catch { return TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time"); }
    }
}


