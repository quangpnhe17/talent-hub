using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace IntegrationTests;

public class TestClock : IClock
{
    public DateTime UtcNow { get; set; } = DateTime.UtcNow;
    public DateOnly TodayVn { get; set; } = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7));
}

public class TalentHubWebFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public TestClock Clock { get; } = new();
    public string TestStorageRoot { get; } = Path.Combine(Path.GetTempPath(), $"talenthub_test_{Guid.NewGuid():N}");

    public static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        Converters = { new JsonStringEnumConverter() }
    };

    private static string GetConnectionString() =>
        Environment.GetEnvironmentVariable("TALENTHUB_TEST_DB_CONNECTION")
        ?? "Server=.\\NQUANG;Database=TalentHubTest;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=True";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        Environment.SetEnvironmentVariable("TALENTHUB_DB_CONNECTION", GetConnectionString());
        Environment.SetEnvironmentVariable("STORAGE_ROOT_PATH", TestStorageRoot);
        Environment.SetEnvironmentVariable("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost");

        builder.UseEnvironment("Development");
        builder.ConfigureServices(services =>
        {
            var clockDesc = services.SingleOrDefault(d => d.ServiceType == typeof(IClock));
            if (clockDesc is not null) services.Remove(clockDesc);
            services.AddSingleton<IClock>(Clock);
        });
    }

    public async Task InitializeAsync()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.MigrateAsync();
    }

    public new async Task DisposeAsync()
    {
        if (Directory.Exists(TestStorageRoot))
        {
            try { Directory.Delete(TestStorageRoot, true); } catch { }
        }
        await base.DisposeAsync();
    }

    public async Task ResetDatabaseAsync()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        // Clear all tables in FK-safe order
        await db.Database.ExecuteSqlRawAsync(@"
            DELETE FROM AuditLogs;
            DELETE FROM CalibrationLogs;
            DELETE FROM Feedbacks;
            DELETE FROM Evidences;
            DELETE FROM GoalUpdates;
            DELETE FROM DevelopmentGoals;
            DELETE FROM DevelopmentPlanItems;
            DELETE FROM DevelopmentPlans;
            DELETE FROM AssessmentScores;
            DELETE FROM AssessmentResponses;
            DELETE FROM AssessmentTasks;
            DELETE FROM AssessmentResults;
            DELETE FROM CycleParticipants;
            DELETE FROM AssessmentCriteria;
            DELETE FROM AssessmentTemplates;
            DELETE FROM AssessmentCycles;
            DELETE FROM MentorAssignments;
            DELETE FROM MentorProfiles;
            DELETE FROM ProjectHeadAssignments;
            DELETE FROM ProjectAssignments;
            DELETE FROM Projects;
            DELETE FROM RefreshTokens;
            DELETE FROM Users;
            DELETE FROM Employees;
        ");

        var limiter = scope.ServiceProvider.GetRequiredService<LoginRateLimiter>();
        limiter.Clear("ip:unknown");
    }

    public async Task<(Employee Emp, User User)> SeedUserAsync(
        string code,
        string fullName,
        string email,
        string password,
        RolesMask rolesMask,
        DateOnly? joinedOn = null,
        string grade = "Senior",
        string title = "Engineer",
        bool active = true,
        bool mustChangePassword = false)
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();

        var emp = new Employee
        {
            Code = code,
            NormalizedCode = code.ToUpperInvariant(),
            FullName = fullName,
            Email = email,
            NormalizedEmail = email.ToUpperInvariant(),
            Title = title,
            Grade = grade,
            JoinedOn = joinedOn ?? new DateOnly(2024, 1, 1),
            Status = active ? EmployeeStatus.Active : EmployeeStatus.Inactive
        };
        var user = new User
        {
            Employee = emp,
            RolesMask = (int)(rolesMask | RolesMask.Employee),
            Active = active,
            TokenVersion = 1,
            MustChangePassword = mustChangePassword
        };
        user.PasswordHash = hasher.HashPassword(user, password);

        db.Employees.Add(emp);
        db.Users.Add(user);
        await db.SaveChangesAsync();
        return (emp, user);
    }

    public async Task<(HttpClient Client, LoginResponse Login)> CreateAuthenticatedClientAsync(string email, string password)
    {
        var client = CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = true });
        var resp = await client.PostAsJsonAsync("/api/v1/auth/login", new { email, password });
        resp.EnsureSuccessStatusCode();
        var login = (await resp.Content.ReadFromJsonAsync<LoginResponse>(JsonOptions))!;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login.AccessToken);
        return (client, login);
    }
}

[CollectionDefinition("Integration")]
public class IntegrationCollection : ICollectionFixture<TalentHubWebFactory> { }


public static class MentorTestExtensions
{
    /// <summary>Bước 1 của Mentoring: HRBP đăng ký nhân sự làm Mentor trước khi phân công Mentee.</summary>
    public static async Task RegisterMentorAsync(this HttpClient hrbp, Guid employeeId, int maxMentees = 10, string focusArea = "Technical")
    {
        var resp = await hrbp.PostAsJsonAsync("/api/v1/mentors", new { employeeId, focusArea, expertise = "Mentor kiểm thử", maxMentees });
        if (resp.StatusCode != System.Net.HttpStatusCode.Created)
            throw new InvalidOperationException($"Register mentor failed: {(int)resp.StatusCode} {await resp.Content.ReadAsStringAsync()}");
    }
}
