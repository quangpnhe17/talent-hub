using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace IntegrationTests;

[Collection("Integration")]
public class IdpAndSeedTests
{
    private const string DemoPwd = "TalentHub@Demo2026!";
    private readonly TalentHubWebFactory _factory;

    public IdpAndSeedTests(TalentHubWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task IDP_01_To_07_And_Seed_AllNineBoxes_And_SEC_02_08()
    {
        await _factory.ResetDatabaseAsync();
        _factory.Clock.UtcNow = DateTime.UtcNow;
        _factory.Clock.TodayVn = new DateOnly(2026, 12, 12);

        // Run DemoSeeder and verify idempotency + all 9 boxes represented!
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();
            await DemoSeeder.ResetAndSeedAsync(db, hasher, _factory.Clock, DemoPwd, resetFirst: false);
            // Calling second time must be idempotent
            await DemoSeeder.ResetAndSeedAsync(db, hasher, _factory.Clock, DemoPwd, resetFirst: false);
        }

        var (head1Client, _) = await _factory.CreateAuthenticatedClientAsync("head1@talenthub.test", DemoPwd);
        var (hrbpClient, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", DemoPwd);
        var (mentorBClient, _) = await _factory.CreateAuthenticatedClientAsync("mentorB@talenthub.test", DemoPwd);
        var (minhClient, _) = await _factory.CreateAuthenticatedClientAsync("minh@talenthub.test", DemoPwd);
        var (anClient, _) = await _factory.CreateAuthenticatedClientAsync("an@talenthub.test", DemoPwd);

        // Verify all 9 boxes represented in published Q3 2026 cycle via real submitted responses!
        var cycles = (await head1Client.GetFromJsonAsync<PagedResult<CycleDto>>("/api/v1/cycles", TalentHubWebFactory.JsonOptions))!;
        var q3 = cycles.Items.Single(c => c.Status == CycleStatus.Published);
        var nineBox = (await head1Client.GetFromJsonAsync<NineBoxDto>($"/api/v1/cycles/{q3.Id}/nine-box", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(9, nineBox.Cells.Count);
        Assert.All(nineBox.Cells, cell => Assert.True(cell.Count >= 1, $"Expected Box {cell.Box} to have >=1 employee"));
        Assert.True(nineBox.InsufficientCount >= 1);

        // Verify Talent Report works
        var report = (await head1Client.GetFromJsonAsync<TalentReportDto>($"/api/v1/reports/talent?cycleId={q3.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.True(report.SufficientCount >= 9);
        Assert.True(report.ExcludedCount >= 1);

        // Verify An's history shows published Box 9
        var anHistory = (await anClient.GetFromJsonAsync<List<HistoryPointDto>>("/api/v1/me/history", TalentHubWebFactory.JsonOptions))!;
        Assert.Single(anHistory);
        Assert.Equal(9, anHistory[0].FinalBox);

        // SEC-08: SQL injection attempt in search query returns safe 200 without DB error
        var sqliResp = await hrbpClient.GetAsync("/api/v1/employees?search=%27%20OR%201%3D1--%3B%20DROP%20TABLE%20Employees%3B--");
        Assert.Equal(HttpStatusCode.OK, sqliResp.StatusCode);

        // IDP-01..06: Mentor B creates IDP for Minh from Q3 published result!
        var minhResults = (await minhClient.GetFromJsonAsync<List<MyResultDto>>("/api/v1/me/results", TalentHubWebFactory.JsonOptions))!;
        Assert.Single(minhResults);
        var minhResultId = minhResults[0].ResultId;

        var createIdpResp = await mentorBClient.PostAsJsonAsync($"/api/v1/results/{minhResultId}/development-plan", new
        {
            title = "IDP Q4/2026 cho Minh",
            dueOn = "2027-02-28",
            items = new[]
            {
                new { title = "NA�ng cao kỹ năng React & Testing", competencyType = "Technology", competency = "React Testing Library", currentLevel = "Developing", targetLevel = "Proficient", successCriteria = "Viết 100% E2E coverage cho module chA�nh", dueOn = "2027-02-15" }
            }
        });
        Assert.Equal(HttpStatusCode.Created, createIdpResp.StatusCode);
        var plan = (await createIdpResp.Content.ReadFromJsonAsync<DevelopmentPlanDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(DevelopmentPlanStatus.Draft, plan.Status);

        // IDP-02: Duplicate plan for same result rejected (409)
        var dupIdpResp = await mentorBClient.PostAsJsonAsync($"/api/v1/results/{minhResultId}/development-plan", new
        {
            title = "Duplicate", dueOn = "2027-02-28",
            items = new[] { new { title = "Item", successCriteria = "Crit", dueOn = "2027-02-15", competency = "SQL" } }
        });
        Assert.Equal(HttpStatusCode.Conflict, dupIdpResp.StatusCode);

        // SEC-02: Stale If-Match rejected with 412
        var staleActReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/development-plans/{plan.Id}/activate");
        staleActReq.Headers.TryAddWithoutValidation("If-Match", "\"AAAAAAAAAAA=\"");
        var staleActResp = await minhClient.SendAsync(staleActReq);
        Assert.Equal(HttpStatusCode.PreconditionFailed, staleActResp.StatusCode);

        // IDP-03: Minh activates plan -> atomically creates InProgress goal linked to item
        var actReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/development-plans/{plan.Id}/activate");
        actReq.Headers.TryAddWithoutValidation("If-Match", $"\"{plan.RowVersion}\"");
        var actResp = await minhClient.SendAsync(actReq);
        Assert.Equal(HttpStatusCode.OK, actResp.StatusCode);
        plan = (await actResp.Content.ReadFromJsonAsync<DevelopmentPlanDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(DevelopmentPlanStatus.Active, plan.Status);
        var linkedGoalId = plan.Items[0].LinkedGoalId!.Value;

        // IDP-06: Mentor cancels linked goal -> plan transitions to NeedsAttention!
        var goalDetail = (await mentorBClient.GetFromJsonAsync<GoalDetailDto>($"/api/v1/goals/{linkedGoalId}", TalentHubWebFactory.JsonOptions))!;
        var cancelGoalReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{linkedGoalId}/cancel")
        {
            Content = JsonContent.Create(new { reason = "Scope changed" })
        };
        cancelGoalReq.Headers.TryAddWithoutValidation("If-Match", $"\"{goalDetail.Goal.RowVersion}\"");
        var cancelGoalResp = await mentorBClient.SendAsync(cancelGoalReq);
        Assert.Equal(HttpStatusCode.OK, cancelGoalResp.StatusCode);

        plan = (await minhClient.GetFromJsonAsync<DevelopmentPlanDto>($"/api/v1/development-plans/{plan.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(DevelopmentPlanStatus.NeedsAttention, plan.Status);

        // Mentor adds replacement item & Minh confirms -> plan returns to Active!
        var addRepResp = await mentorBClient.PostAsJsonAsync($"/api/v1/development-plans/{plan.Id}/replacement-items", new
        {
            replacedItemId = plan.Items[0].Id,
            competencyType = "Technology", competency = "Tối ưu hiệu năng .NET API", currentLevel = "Developing", targetLevel = "Proficient",
            title = "Mục tiA�u thay thế: Tối ưu hiệu năng API",
            successCriteria = "Giảm p95 xuống dưới 150ms",
            dueOn = "2027-02-20"
        });
        Assert.Equal(HttpStatusCode.OK, addRepResp.StatusCode);
        plan = (await addRepResp.Content.ReadFromJsonAsync<DevelopmentPlanDto>(TalentHubWebFactory.JsonOptions))!;
        var repItem = plan.Items.Single(i => i.IsReplacement);

        var confRepResp = await minhClient.PostAsync($"/api/v1/development-plans/{plan.Id}/replacement-items/{repItem.Id}/confirm", null);
        Assert.Equal(HttpStatusCode.OK, confRepResp.StatusCode);
        plan = (await confRepResp.Content.ReadFromJsonAsync<DevelopmentPlanDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(DevelopmentPlanStatus.Active, plan.Status);

        // IDP-05: Complete replacement goal -> Plan automatically transitions to Completed!
        var repGoalId = plan.Items.Single(i => i.IsReplacement).LinkedGoalId!.Value;
        var rg = (await minhClient.GetFromJsonAsync<GoalDetailDto>($"/api/v1/goals/{repGoalId}", TalentHubWebFactory.JsonOptions))!.Goal;

        var updReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{repGoalId}/updates")
        {
            Content = JsonContent.Create(new { progress = 100, note = "Optimized SQL queries" })
        };
        updReq.Headers.TryAddWithoutValidation("If-Match", $"\"{rg.RowVersion}\"");
        rg = (await (await minhClient.SendAsync(updReq)).Content.ReadFromJsonAsync<GoalDto>(TalentHubWebFactory.JsonOptions))!;

        await minhClient.PostAsJsonAsync($"/api/v1/goals/{repGoalId}/evidences", new { kind = "Link", content = "https://perf.talenthub.test/report/1" });

        var rrReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{repGoalId}/request-review");
        rrReq.Headers.TryAddWithoutValidation("If-Match", $"\"{rg.RowVersion}\"");
        rg = (await (await minhClient.SendAsync(rrReq)).Content.ReadFromJsonAsync<GoalDto>(TalentHubWebFactory.JsonOptions))!;

        var compReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{repGoalId}/complete");
        compReq.Headers.TryAddWithoutValidation("If-Match", $"\"{rg.RowVersion}\"");
        var compResp = await mentorBClient.SendAsync(compReq);
        Assert.Equal(HttpStatusCode.OK, compResp.StatusCode);

        plan = (await minhClient.GetFromJsonAsync<DevelopmentPlanDto>($"/api/v1/development-plans/{plan.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(DevelopmentPlanStatus.Completed, plan.Status);
    }
}

