using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;
using TalentHub.API.Services;

namespace TalentHub.API.Data;

internal sealed class Demo2026Clock : IClock
{
    public DateOnly TodayVn { get; set; } = new(2026, 1, 1);
    public DateTime UtcNow => TodayVn.ToDateTime(new TimeOnly(3, 0), DateTimeKind.Utc);
}

internal sealed class Demo2026AuthClock(IClock calendar) : IClock
{
    public DateTime UtcNow => DateTime.UtcNow;
    public DateOnly TodayVn => calendar.TodayVn;
}

internal sealed class Demo2026Actor : ICurrentUser
{
    private Employee _employee = null!;
    public void ActAs(Employee employee) => _employee = employee;
    public bool IsAuthenticated => true;
    public Guid UserId => _employee.User!.Id;
    public Guid EmployeeId => _employee.Id;
    public int RolesMask => _employee.User!.RolesMask;
    public string CorrelationId => "peoplecore-demo-2026";
    public bool IsHrbp => Has(Models.RolesMask.HRBP);
    public bool IsHead => Has(Models.RolesMask.BUHead);
    public bool IsSysAdmin => Has(Models.RolesMask.SysAdmin);
    public bool IsEmployee => Has(Models.RolesMask.Employee);
    private bool Has(RolesMask role) => (RolesMask & (int)role) != 0;
}

internal sealed partial class Demo2026Seeder(IServiceProvider services)
{
    private const string DatabaseName = "PeopleCoreDemo2026";
    private const string SeedMarker = "DEV8_DEMO_2026_V1";
    private static readonly DateOnly ReferenceDate = new(2026, 12, 13);
    private static readonly CancellationToken Ct = CancellationToken.None;

    private readonly AppDbContext _db = services.GetRequiredService<AppDbContext>();
    private readonly Demo2026Clock _clock = (Demo2026Clock)services.GetRequiredService<IClock>();
    private readonly Demo2026Actor _actor = services.GetRequiredService<Demo2026Actor>();
    private readonly IAuditService _audit = services.GetRequiredService<IAuditService>();
    private readonly CycleService _cycles = services.GetRequiredService<CycleService>();
    private readonly ResultService _results = services.GetRequiredService<ResultService>();
    private readonly IdpService _plans = services.GetRequiredService<IdpService>();
    private readonly GoalService _goals = services.GetRequiredService<GoalService>();

    public static bool IsDemoDatabase(string connectionString) =>
        string.Equals(new SqlConnectionStringBuilder(connectionString).InitialCatalog,
            DatabaseName, StringComparison.OrdinalIgnoreCase);

    public static async Task RunAsync(IServiceProvider services, string? password, bool reset)
    {
        var seeder = new Demo2026Seeder(services);
        await seeder.RunAsync(password, reset);
    }

    private async Task RunAsync(string? password, bool reset)
    {
        if (!IsDemoDatabase(_db.Database.GetConnectionString()!))
            throw new InvalidOperationException($"Select database {DatabaseName} explicitly.");
        password = string.IsNullOrWhiteSpace(password) ? "123456" : password;
        if (password != "123456" && password.Length < 12)
            throw new InvalidOperationException("Use the default demo password or set DEMO_PASSWORD to at least 12 characters.");

        await _db.Database.MigrateAsync(Ct);
        var uow = services.GetRequiredService<IUnitOfWork>();
        await uow.ExecuteInSerializableTransactionAsync(async ct =>
        {
            _db.ChangeTracker.Clear();
            await _db.Database.ExecuteSqlRawAsync("""
                DECLARE @result int;
                EXEC @result = sp_getapplock @Resource = 'DEV8 demo seed', @LockMode = 'Exclusive',
                    @LockOwner = 'Transaction', @LockTimeout = 60000;
                IF @result < 0 THROW 50000, 'Could not acquire DEV8 seed lock.', 1;
                """, ct);

            var seeded = await _db.AuditLogs.AnyAsync(x => x.Action == SeedMarker, ct);
            if (seeded && !reset)
            {
                Console.WriteLine("DEV8 demo is already seeded.");
                return;
            }
            if (seeded)
            {
                if (await _db.Employees.AnyAsync(x => !x.NormalizedEmail.EndsWith("@DEV8.EXAMPLE.TEST"), ct))
                    throw new InvalidOperationException("Demo reset blocked because the database contains other employee accounts.");
                await DemoSeeder.ClearDemoTablesAsync(_db);
            }
            else if (await _db.Employees.AnyAsync(ct) || await _db.Projects.AnyAsync(ct)
                || await _db.AssessmentCycles.AnyAsync(ct) || await _db.AuditLogs.AnyAsync(ct))
            {
                throw new InvalidOperationException("The target contains data and has no DEV8 seed marker.");
            }

            _clock.TodayVn = new(2026, 1, 1);
            var people = await SeedOrganisationAsync(password);
            for (var quarter = 1; quarter <= 4; quarter++)
            {
                await SeedQuarterAsync(people, quarter);
                _db.ChangeTracker.Clear();
            }

            _actor.ActAs(people[3]);
            _audit.Add(people[3].Id, SeedMarker, "DemoDataset", DatabaseName);
            await _db.SaveChangesAsync(ct);
            Console.WriteLine("DEV8 demo seeded.");
        }, Ct);
    }

    private async Task SeedQuarterAsync(Employee[] people, int quarter)
    {
        var start = new DateOnly(2026, 1 + (quarter - 1) * 3, 1);
        var end = start.AddMonths(3);
        _clock.TodayVn = quarter == 4 ? ReferenceDate : start;
        _actor.ActAs(people[3]);
        var cycle = await _cycles.CreateCycleAsync(new($"DEV8 · Q{quarter}/2026", start, end.AddDays(-1),
            end, end.AddDays(11)), Ct);
        // Q4 roster reflects the reference day. Historical rosters reflect employment by quarter end.
        var cutoff = quarter == 4 ? ReferenceDate : end.AddDays(-1);
        var roster = people.Skip(5).Where(e => e.JoinedOn <= cutoff && e.Status == EmployeeStatus.Active)
            .Select(e => e.Id).ToArray();
        await _cycles.AddParticipantsAsync(cycle.Id, new(roster), Ct);
        _db.ChangeTracker.Clear();
        await _cycles.PreviewCycleAsync(cycle.Id, Ct);
        if (quarter == 4)
            return;

        _clock.TodayVn = end;
        await _cycles.OpenCycleAsync(cycle.Id, $"dev8-2026-q{quarter}", await CycleVersion(cycle.Id), Ct);
        var tasks = await _db.AssessmentTasks.AsNoTracking()
            .Include(t => t.Participant).ThenInclude(p => p.Employee)
            .Include(t => t.Template).ThenInclude(t => t.Criteria)
            .Include(t => t.Project)
            .Where(t => t.Participant.CycleId == cycle.Id)
            .OrderBy(t => t.Participant.Employee.Code).ThenBy(t => t.Source)
            .ThenBy(t => t.Project!.Code).ThenBy(t => t.EffectiveStartOn)
            .ToListAsync(Ct);
        var employees = people.ToDictionary(e => e.Id);
        var assessmentDay = end.AddDays(2);
        foreach (var task in tasks)
        {
            var index = Index(task.Participant.Employee);
            if ((index == 31 && task.Source == AssessmentSource.Mentor && quarter == 3)
                || (task.Source == AssessmentSource.Self && index % 6 == 0))
                continue;

            _clock.TodayVn = assessmentDay.AddDays(index % 8);
            _actor.ActAs(employees[task.EvaluatorId]);
            var response = AssessmentContent(task, index, quarter);
            var draft = await _cycles.SaveTaskDraftAsync(task.Id, response, Ct);
            await _cycles.SubmitTaskAsync(task.Id, draft.Task.RowVersion, Ct);
            _db.ChangeTracker.Clear();
        }

        _clock.TodayVn = end.AddDays(12);
        _actor.ActAs(people[3]);
        await _cycles.StartReviewAsync(cycle.Id, await CycleVersion(cycle.Id), Ct);
        _db.ChangeTracker.Clear();

        var results = await _db.AssessmentResults.AsNoTracking()
            .Include(r => r.Participant).ThenInclude(p => p.Employee)
            .Where(r => r.Participant.CycleId == cycle.Id)
            .OrderBy(r => r.Participant.Employee.Code).ToListAsync(Ct);
        foreach (var result in results)
        {
            var index = Index(result.Participant.Employee);
            _actor.ActAs(people[index == 5 ? 1 : index % 2 + 1]);
            var version = RowVersionHelper.ToBase64(result.RowVersion);
            var summary = ResultSummary(result, index, quarter);
            var reviewed = await _results.ReviewAsync(result.Id, new(summary), version, Ct);
            version = reviewed.RowVersion;
            if ((index == 32 || index == 5) && quarter == 3)
            {
                var calibrated = await _results.CalibrateAsync(result.Id,
                    new(result.RawPerformance!.Value, 4.1m, index == 32
                        ? "Đối chiếu biên bản diễn tập lỗi liên dịch vụ, nhân sự đã tự điều phối hai nhóm và trình bày phương án khôi phục."
                        : "Đối chiếu cuộc họp nghiệm thu ERP, Anh đã xử lý bất đồng về lịch cắt chuyển và hướng dẫn PM kế nhiệm."), version, Ct);
                version = calibrated.RowVersion;
            }
            await _results.ApproveResultAsync(result.Id, version, Ct);
            _db.ChangeTracker.Clear();
        }

        _clock.TodayVn = end.AddDays(13);
        _actor.ActAs(people[1]);
        await _results.ApproveCycleAsync(cycle.Id, await CycleVersion(cycle.Id), Ct);
        _actor.ActAs(people[3]);
        await _results.PublishCycleAsync(cycle.Id, await CycleVersion(cycle.Id), Ct);
        await _results.CloseCycleAsync(cycle.Id, await CycleVersion(cycle.Id), Ct);
        await SeedPlansAsync(results, people, quarter);
        if (quarter is 2 or 3)
        {
            var leaver = people[quarter == 2 ? 43 : 44];
            _clock.TodayVn = end;
            _db.Attach(leaver);
            leaver.Status = EmployeeStatus.Inactive;
            leaver.User!.Active = false;
            await _db.SaveChangesAsync(Ct);
        }
    }

    private async Task<string> CycleVersion(Guid id) => RowVersionHelper.ToBase64(
        await _db.AssessmentCycles.AsNoTracking().Where(c => c.Id == id).Select(c => c.RowVersion).SingleAsync(Ct));

    private static int Index(Employee employee) => int.Parse(employee.Code.AsSpan(5));
    private static DateOnly Day(int month, int day = 1) => new(2026, month, day);
}



