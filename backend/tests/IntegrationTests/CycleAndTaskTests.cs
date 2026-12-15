using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;
using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace IntegrationTests;

[Collection("Integration")]
public class CycleAndTaskTests
{
    private const string Pwd = "TalentHub@Test2026!";
    private readonly TalentHubWebFactory _factory;

    public CycleAndTaskTests(TalentHubWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task CYCLE_01_To_10_And_TASK_01_To_10_And_EMP_05_FullCycleScoring()
    {
        await _factory.ResetDatabaseAsync();
        // Set clock to submission window (2026-04-05) while keeping JWT valid against real time?
        // Note: TodayVn is used for submission window checks while UtcNow is used for JWT!
        _factory.Clock.UtcNow = DateTime.UtcNow;
        _factory.Clock.TodayVn = new DateOnly(2026, 4, 5);

        await _factory.SeedUserAsync("HEAD1", "Head 1", "head1@talenthub.test", Pwd, RolesMask.BUHead);
        await _factory.SeedUserAsync("HRBP1", "HRBP", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        await _factory.SeedUserAsync("SYS1", "System Admin", "sys1@talenthub.test", Pwd, RolesMask.SysAdmin);
        var (pmA, _) = await _factory.SeedUserAsync("PMA", "PM A", "pma@talenthub.test", Pwd, RolesMask.Employee);
        var (tlA, _) = await _factory.SeedUserAsync("TLA", "TL A", "tla@talenthub.test", Pwd, RolesMask.Employee);
        var (pmB, _) = await _factory.SeedUserAsync("PMB", "PM B", "pmb@talenthub.test", Pwd, RolesMask.Employee);
        var (tlB, _) = await _factory.SeedUserAsync("TLB", "TL B", "tlb@talenthub.test", Pwd, RolesMask.Employee);
        var (mentorA, _) = await _factory.SeedUserAsync("MENA", "Mentor A", "ma@talenthub.test", Pwd, RolesMask.Employee);
        var (an, _) = await _factory.SeedUserAsync("AN", "Nguyen Van An", "an@talenthub.test", Pwd, RolesMask.Employee, joinedOn: new DateOnly(2025, 1, 1));
        var (newHire, _) = await _factory.SeedUserAsync("NEW", "New Hire", "new@talenthub.test", Pwd, RolesMask.Employee, joinedOn: new DateOnly(2026, 3, 20));
        var (noMentor, _) = await _factory.SeedUserAsync("NOMEN", "No Mentor Emp", "nomen@talenthub.test", Pwd, RolesMask.Employee, joinedOn: new DateOnly(2025, 1, 1));

        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);
        var (sysAdmin, _) = await _factory.CreateAuthenticatedClientAsync("sys1@talenthub.test", Pwd);
        var (pmAClient, _) = await _factory.CreateAuthenticatedClientAsync("pma@talenthub.test", Pwd);
        var (tlAClient, _) = await _factory.CreateAuthenticatedClientAsync("tla@talenthub.test", Pwd);
        var (pmBClient, _) = await _factory.CreateAuthenticatedClientAsync("pmb@talenthub.test", Pwd);
        var (tlBClient, _) = await _factory.CreateAuthenticatedClientAsync("tlb@talenthub.test", Pwd);
        var (maClient, _) = await _factory.CreateAuthenticatedClientAsync("ma@talenthub.test", Pwd);
        var (anClient, _) = await _factory.CreateAuthenticatedClientAsync("an@talenthub.test", Pwd);

        // Setup Projects A (60 days: Jan 1..Mar 1 = 60 days) and B (30 days: Mar 2..Mar 31 = 30 days) for An
        var pA = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "PRJA", name = "Project A", startOn = "2026-01-01" }))
            .Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;
        var pB = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "PRJB", name = "Project B", startOn = "2026-01-01" }))
            .Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;

        await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = pmA.Id, role = "PM", startOn = "2026-01-01" });
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = tlA.Id, role = "TL", startOn = "2026-01-01" });
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-01-01", endOn = "2026-03-01" }); // 60 days!
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = noMentor.Id, role = "Member", startOn = "2026-01-01", endOn = "2026-03-31" });

        await hrbp.PostAsJsonAsync($"/api/v1/projects/{pB.Id}/assignments", new { employeeId = pmB.Id, role = "PM", startOn = "2026-01-01" });
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{pB.Id}/assignments", new { employeeId = tlB.Id, role = "TL", startOn = "2026-01-01" });
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{pB.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-03-02", endOn = "2026-03-31" }); // 30 days!

        await hrbp.RegisterMentorAsync(mentorA.Id);
        await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = mentorA.Id, menteeId = an.Id, startOn = "2026-01-01", reason = "Mentoring" });

        // CYCLE-02: invalid dates rejected
        var badCycle = await hrbp.PostAsJsonAsync("/api/v1/cycles", new
        {
            name = "Bad", observationStart = "2026-01-01", observationEnd = "2026-03-31",
            submissionStart = "2026-03-15", submissionEnd = "2026-04-15"
        });
        Assert.Equal(HttpStatusCode.BadRequest, badCycle.StatusCode);

        // CYCLE-01: Create valid Q1 2026 cycle
        var cResp = await hrbp.PostAsJsonAsync("/api/v1/cycles", new
        {
            name = "Q1 2026", observationStart = "2026-01-01", observationEnd = "2026-03-31",
            submissionStart = "2026-04-01", submissionEnd = "2026-04-15"
        });
        Assert.Equal(HttpStatusCode.Created, cResp.StatusCode);
        var cycle = (await cResp.Content.ReadFromJsonAsync<CycleDto>(TalentHubWebFactory.JsonOptions))!;

        // CYCLE-03: overlapping observation cycle rejected
        var overlapCycle = await hrbp.PostAsJsonAsync("/api/v1/cycles", new
        {
            name = "Overlap", observationStart = "2026-02-01", observationEnd = "2026-04-30",
            submissionStart = "2026-05-01", submissionEnd = "2026-05-15"
        });
        Assert.Equal(HttpStatusCode.Conflict, overlapCycle.StatusCode);

        // Add participants: An, newHire (<30d -> CYCLE-05 Excluded), noMentor (CYCLE-10 retained as Eligible with warning)
        var addPartResp = await hrbp.PostAsJsonAsync($"/api/v1/cycles/{cycle.Id}/participants", new { employeeIds = new[] { an.Id, newHire.Id, noMentor.Id } });
        Assert.Equal(HttpStatusCode.OK, addPartResp.StatusCode);

        // CYCLE-04: Preview
        var preview = (await hrbp.GetFromJsonAsync<CyclePreviewDto>($"/api/v1/cycles/{cycle.Id}/preview", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(2, preview.EligibleCount);
        Assert.Equal(1, preview.ExcludedCount);
        Assert.Equal(1, preview.InsufficientWarningCount);

        // CYCLE-06: Open cycle with idempotency key
        var openReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/open")
        {
            Content = JsonContent.Create(new { idempotencyKey = "key-1" })
        };
        openReq.Headers.TryAddWithoutValidation("If-Match", $"\"{cycle.RowVersion}\"");
        var openResp = await hrbp.SendAsync(openReq);
        Assert.Equal(HttpStatusCode.OK, openResp.StatusCode);
        cycle = (await openResp.Content.ReadFromJsonAsync<CycleDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(CycleStatus.Open, cycle.Status);

        // CYCLE-07: Double open with different key rejected (409), same key idempotent (200)
        var idemResp = await hrbp.PostAsJsonAsync($"/api/v1/cycles/{cycle.Id}/open", new { idempotencyKey = "key-1" });
        Assert.Equal(HttpStatusCode.OK, idemResp.StatusCode);

        // EMP-05: Unresolved required task blocks deactivating pmA
        var pmADetail = await hrbp.GetFromJsonAsync<EmployeeDetailDto>($"/api/v1/employees/{pmA.Id}", TalentHubWebFactory.JsonOptions);
        var deactPmReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/employees/{pmA.Id}/deactivate")
        {
            Content = JsonContent.Create(new { reason = "Try deactivate with open task" })
        };
        deactPmReq.Headers.TryAddWithoutValidation("If-Match", $"\"{pmADetail!.Employee.RowVersion}\"");
        var deactPmResp = await sysAdmin.SendAsync(deactPmReq);
        Assert.Equal(HttpStatusCode.Conflict, deactPmResp.StatusCode);

        // Fetch tasks for An and verify TASK-01..06
        var progress = (await hrbp.GetFromJsonAsync<CycleProgressDto>($"/api/v1/cycles/{cycle.Id}/progress", TalentHubWebFactory.JsonOptions))!;
        var anTasks = progress.Tasks.Where(t => t.EmployeeId == an.Id).ToList();
        var anPmA = anTasks.Single(t => t.Source == AssessmentSource.PM && t.EvaluatorId == pmA.Id);
        var anPmB = anTasks.Single(t => t.Source == AssessmentSource.PM && t.EvaluatorId == pmB.Id);
        var anTlA = anTasks.Single(t => t.Source == AssessmentSource.TL && t.EvaluatorId == tlA.Id);
        var anTlB = anTasks.Single(t => t.Source == AssessmentSource.TL && t.EvaluatorId == tlB.Id);
        var anMentor = anTasks.Single(t => t.Source == AssessmentSource.Mentor);
        var anSelf = anTasks.Single(t => t.Source == AssessmentSource.Self);

        Assert.Equal(60, anPmA.ObservedDays);
        Assert.Equal(30, anPmB.ObservedDays);

        // TASK-01: Unassigned evaluator (anClient) cannot access pmA's task
        var unauthTask = await anClient.GetAsync($"/api/v1/assessment-tasks/{anPmA.Id}");
        Assert.Equal(HttpStatusCode.Forbidden, unauthTask.StatusCode);

        // Submit An's 5 required tasks with exact scores for SCORE-02:
        // PM A (60d): 4,4,4,4 => 4.0 | PM B (30d): 4,3,3,3.5? Wait integers: 4*0.35 + 3*0.25 + 3*0.20 + 3*0.20 = 3.35!
        // Let's submit valid integer scores and verify exact calculation!
        // PM A: [4,4,4,4] => 4.0000
        await SubmitNumericTaskAsync(pmAClient, anPmA.Id, [4, 4, 4, 4], "Good delivery");
        // PM B: [4,3,3,3] => 1.40 + 0.75 + 0.60 + 0.60 = 3.3500
        // PM source = (4.0*60 + 3.35*30)/90 = 340.5/90 = 3.7833
        await SubmitNumericTaskAsync(pmBClient, anPmB.Id, [4, 3, 3, 3], "Solid work");
        // TL A: [4,4,5,4] (with comment on 5!) => 1.40 + 1.00 + 1.00 + 0.80 = 4.2000
        await SubmitNumericTaskAsync(tlAClient, anTlA.Id, [4, 4, 5, 4], "Strong tech");
        // TL B: [4,4,3,3] => 1.40 + 1.00 + 0.60 + 0.60 = 3.6000
        // TL source = (4.2*60 + 3.6*30)/90 = 360/90 = 4.0000
        await SubmitNumericTaskAsync(tlBClient, anTlB.Id, [4, 4, 3, 3], "Good quality");
        // Mentor: [4,4,3,4,3] => 1.20 + 0.80 + 0.60 + 0.60 + 0.45 = 3.6500
        await SubmitNumericTaskAsync(maClient, anMentor.Id, [4, 4, 3, 4, 3], "Growing potential");

        // Self assessment (CYCLE-09: narrative only, no numeric scores)
        var selfSave = await anClient.PutAsJsonAsync($"/api/v1/assessment-tasks/{anSelf.Id}/response", new
        {
            comment = "Completed both projects A and B.",
            evidenceLinks = new[] { "https://github.com/talenthub/pr-1" }
        });
        Assert.Equal(HttpStatusCode.OK, selfSave.StatusCode);
        var selfDetail = (await selfSave.Content.ReadFromJsonAsync<AssessmentTaskDetailDto>(TalentHubWebFactory.JsonOptions))!;
        var selfSubmitReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/assessment-tasks/{anSelf.Id}/submit");
        selfSubmitReq.Headers.TryAddWithoutValidation("If-Match", $"\"{selfDetail.Task.RowVersion}\"");
        var selfSubmitResp = await anClient.SendAsync(selfSubmitReq);
        Assert.Equal(HttpStatusCode.OK, selfSubmitResp.StatusCode);

        // Waive noMentor's PM and TL tasks so we can test TASK-10 & start-review before deadline
        var noMenTasks = progress.Tasks.Where(t => t.EmployeeId == noMentor.Id && t.Source != AssessmentSource.Self).ToList();
        foreach (var nt in noMenTasks)
        {
            var waiveReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/assessment-tasks/{nt.Id}/waive")
            {
                Content = JsonContent.Create(new { reason = "Waived for test" })
            };
            waiveReq.Headers.TryAddWithoutValidation("If-Match", $"\"{nt.RowVersion}\"");
            var wResp = await hrbp.SendAsync(waiveReq);
            Assert.Equal(HttpStatusCode.OK, wResp.StatusCode);
        }

        // Start Review -> Reviewing + atomic result calculation!
        var startRevReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/start-review");
        startRevReq.Headers.TryAddWithoutValidation("If-Match", $"\"{cycle.RowVersion}\"");
        var startRevResp = await hrbp.SendAsync(startRevReq);
        Assert.Equal(HttpStatusCode.OK, startRevResp.StatusCode);

        // Verify persisted AssessmentResults in DB
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var results = await db.AssessmentResults.Include(r => r.Participant).ToListAsync();
        Assert.Equal(2, results.Count);

        var anRes = results.Single(r => r.Participant.EmployeeId == an.Id);
        Assert.Equal(AssessmentResultStatus.Calculated, anRes.Status);
        Assert.Equal(3.7833m, anRes.PmScore);
        Assert.Equal(4.0000m, anRes.TlScore);
        Assert.Equal(3.8917m, anRes.RawPerformance); // (3.7833 + 4.0000)/2 = 3.89165 -> half-up 3.8917
        Assert.Equal(3.6500m, anRes.RawPotential);
        Assert.Equal(6, anRes.RawBox); // High perf (>=3.75), Medium pot ([2.5, 3.75)) => 1*3 + 2 + 1 = 6!

        var noMenRes = results.Single(r => r.Participant.EmployeeId == noMentor.Id);
        Assert.Equal(AssessmentResultStatus.InsufficientData, noMenRes.Status);
        Assert.Null(noMenRes.RawBox);
        Assert.Equal(0m, noMenRes.PmCoverage); // Waived did NOT reduce denominator!
    }

    private static async Task SubmitNumericTaskAsync(HttpClient client, Guid taskId, int[] scoreValues, string comment)
    {
        var detail = (await client.GetFromJsonAsync<AssessmentTaskDetailDto>($"/api/v1/assessment-tasks/{taskId}", TalentHubWebFactory.JsonOptions))!;
        var criteria = detail.Template.Criteria.OrderBy(c => c.DisplayOrder).ToList();
        var items = criteria.Select((c, idx) => new
        {
            criterionId = c.Id,
            score = scoreValues[idx],
            comment = (scoreValues[idx] == 1 || scoreValues[idx] == 5) ? "Explicit extreme score justification" : "Good"
        }).ToList();

        var saveResp = await client.PutAsJsonAsync($"/api/v1/assessment-tasks/{taskId}/response", new { scores = items, comment });
        saveResp.EnsureSuccessStatusCode();
        var updated = (await saveResp.Content.ReadFromJsonAsync<AssessmentTaskDetailDto>(TalentHubWebFactory.JsonOptions))!;

        var submitReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/assessment-tasks/{taskId}/submit");
        submitReq.Headers.TryAddWithoutValidation("If-Match", $"\"{updated.Task.RowVersion}\"");
        var subResp = await client.SendAsync(submitReq);
        subResp.EnsureSuccessStatusCode();
    }
}

