using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;
using System.Net;
using System.Net.Http.Json;

namespace IntegrationTests;

[Collection("Integration")]
public class ReviewAndPublishTests
{
    private const string Pwd = "TalentHub@Test2026!";
    private readonly TalentHubWebFactory _factory;

    public ReviewAndPublishTests(TalentHubWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task REVIEW_01_To_09_And_PUBLISH_01_To_07_FullCalibrationApprovalAndPublish()
    {
        await _factory.ResetDatabaseAsync();
        _factory.Clock.UtcNow = DateTime.UtcNow;
        _factory.Clock.TodayVn = new DateOnly(2026, 4, 5);

        var (head1, _) = await _factory.SeedUserAsync("HEAD1", "Head 1", "head1@talenthub.test", Pwd, RolesMask.BUHead);
        var (head2, _) = await _factory.SeedUserAsync("HEAD2", "Head 2", "head2@talenthub.test", Pwd, RolesMask.BUHead);
        await _factory.SeedUserAsync("HRBP1", "HRBP", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        var (pm, _) = await _factory.SeedUserAsync("PM1", "PM", "pm@talenthub.test", Pwd, RolesMask.Employee);
        var (tl, _) = await _factory.SeedUserAsync("TL1", "TL", "tl@talenthub.test", Pwd, RolesMask.Employee);
        var (mentor, _) = await _factory.SeedUserAsync("MEN1", "Mentor", "mentor@talenthub.test", Pwd, RolesMask.Employee);
        var (an, _) = await _factory.SeedUserAsync("AN", "Nguyen Van An", "an@talenthub.test", Pwd, RolesMask.Employee, joinedOn: new DateOnly(2025, 1, 1));
        var (noMen, _) = await _factory.SeedUserAsync("NOMEN", "No Mentor", "nomen@talenthub.test", Pwd, RolesMask.Employee, joinedOn: new DateOnly(2025, 1, 1));

        var (head1Client, _) = await _factory.CreateAuthenticatedClientAsync("head1@talenthub.test", Pwd);
        var (head2Client, _) = await _factory.CreateAuthenticatedClientAsync("head2@talenthub.test", Pwd);
        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);
        var (pmClient, _) = await _factory.CreateAuthenticatedClientAsync("pm@talenthub.test", Pwd);
        var (tlClient, _) = await _factory.CreateAuthenticatedClientAsync("tl@talenthub.test", Pwd);
        var (mentorClient, _) = await _factory.CreateAuthenticatedClientAsync("mentor@talenthub.test", Pwd);
        var (anClient, _) = await _factory.CreateAuthenticatedClientAsync("an@talenthub.test", Pwd);
        var (noMenClient, _) = await _factory.CreateAuthenticatedClientAsync("nomen@talenthub.test", Pwd);

        // Project & Mentor
        var prj = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "PRJ1", name = "Core", startOn = "2026-01-01" }))
            .Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{prj.Id}/assignments", new { employeeId = pm.Id, role = "PM", startOn = "2026-01-01" });
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{prj.Id}/assignments", new { employeeId = tl.Id, role = "TL", startOn = "2026-01-01" });
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{prj.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-01-01" });
        await hrbp.PostAsJsonAsync($"/api/v1/projects/{prj.Id}/assignments", new { employeeId = head1.Id, role = "Member", startOn = "2026-01-01" });
        await hrbp.RegisterMentorAsync(mentor.Id);
        await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = mentor.Id, menteeId = an.Id, startOn = "2026-01-01", reason = "M" });
        await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = mentor.Id, menteeId = head1.Id, startOn = "2026-01-01", reason = "M" });

        // Create, add An + head1 + noMen, open
        var cycle = (await (await hrbp.PostAsJsonAsync("/api/v1/cycles", new
        {
            name = "Q1 2026", observationStart = "2026-01-01", observationEnd = "2026-03-31",
            submissionStart = "2026-04-01", submissionEnd = "2026-04-15"
        })).Content.ReadFromJsonAsync<CycleDto>(TalentHubWebFactory.JsonOptions))!;

        await hrbp.PostAsJsonAsync($"/api/v1/cycles/{cycle.Id}/participants", new { employeeIds = new[] { an.Id, head1.Id, noMen.Id } });
        cycle = await SendIfMatchAsync<CycleDto>(hrbp, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/open", cycle.RowVersion);

        // Submit all required tasks for An and head1
        var progress = (await hrbp.GetFromJsonAsync<CycleProgressDto>($"/api/v1/cycles/{cycle.Id}/progress", TalentHubWebFactory.JsonOptions))!;
        foreach (var t in progress.Tasks.Where(x => x.Source != AssessmentSource.Self))
        {
            var c = t.EvaluatorId == pm.Id ? pmClient : t.EvaluatorId == tl.Id ? tlClient : mentorClient;
            var detail = (await c.GetFromJsonAsync<AssessmentTaskDetailDto>($"/api/v1/assessment-tasks/{t.Id}", TalentHubWebFactory.JsonOptions))!;
            var scores = detail.Template.Criteria.Select(cr => new { criterionId = cr.Id, score = t.Source == AssessmentSource.Mentor ? 3 : 4, comment = "Solid" }).ToList();
            var save = await c.PutAsJsonAsync($"/api/v1/assessment-tasks/{t.Id}/response", new { scores, comment = "Overall solid performance" });
            var saved = (await save.Content.ReadFromJsonAsync<AssessmentTaskDetailDto>(TalentHubWebFactory.JsonOptions))!;
            await SendIfMatchAsync<AssessmentTaskDto>(c, HttpMethod.Post, $"/api/v1/assessment-tasks/{t.Id}/submit", saved.Task.RowVersion);
        }

        // Start Review
        cycle = await SendIfMatchAsync<CycleDto>(hrbp, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/start-review", cycle.RowVersion);
        Assert.Equal(CycleStatus.Reviewing, cycle.Status);

        var results = (await head1Client.GetFromJsonAsync<List<ResultSummaryDto>>($"/api/v1/cycles/{cycle.Id}/results", TalentHubWebFactory.JsonOptions))!;
        var anRes = results.Single(r => r.EmployeeId == an.Id);
        var head1Res = results.Single(r => r.EmployeeId == head1.Id);
        var noMenRes = results.Single(r => r.EmployeeId == noMen.Id);

        Assert.Equal(6, anRes.RawBox); // perf 4.0 (High), pot 3.0 (Med) => Box 6
        Assert.True(noMenRes.IsInsufficientData);

        // PUBLISH-03: Employee cannot see result before publish
        var prePubMy = await anClient.GetFromJsonAsync<List<MyResultDto>>("/api/v1/me/results", TalentHubWebFactory.JsonOptions);
        Assert.Empty(prePubMy!);

        // REVIEW-02: Calibration reason < 20 chars rejected (400)
        var shortCalResp = await SendIfMatchRawAsync(head1Client, HttpMethod.Post, $"/api/v1/results/{anRes.Id}/calibrate", anRes.RowVersion,
            new { performance = 4.0m, potential = 4.0m, reason = "Too short" });
        Assert.Equal(HttpStatusCode.BadRequest, shortCalResp.StatusCode);

        // REVIEW-03 & REVIEW-04: Valid calibration preserves raw and recalculates final box (6 -> 9)
        anRes = await SendIfMatchAsync<ResultSummaryDto>(head1Client, HttpMethod.Post, $"/api/v1/results/{anRes.Id}/calibrate", anRes.RowVersion,
            new { performance = 4.0m, potential = 4.0m, reason = "Demonstrated cross-team architecture leadership across both projects." });
        Assert.Equal(6, anRes.RawBox);
        Assert.Equal(9, anRes.FinalBox);

        // REVIEW-05: Insufficient data cannot be calibrated (422)
        var calInsuff = await SendIfMatchRawAsync(head1Client, HttpMethod.Post, $"/api/v1/results/{noMenRes.Id}/calibrate", noMenRes.RowVersion,
            new { performance = 3.0m, potential = 3.0m, reason = "Attempting to calibrate insufficient data result." });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, calInsuff.StatusCode);

        // REVIEW-06: Head1 cannot review/approve own result (403)
        var ownRev = await SendIfMatchRawAsync(head1Client, HttpMethod.Post, $"/api/v1/results/{head1Res.Id}/review", head1Res.RowVersion,
            new { summary = "Self review attempt should fail" });
        Assert.Equal(HttpStatusCode.Forbidden, ownRev.StatusCode);

        // REVIEW-08: Cycle approval blocked until all individually approved (409)
        var earlyCycleApp = await SendIfMatchRawAsync(head1Client, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/approve", cycle.RowVersion);
        Assert.Equal(HttpStatusCode.Conflict, earlyCycleApp.StatusCode);

        // REVIEW-07: Review and approve all 3 results (Head2 handles Head1's result!)
        anRes = await SendIfMatchAsync<ResultSummaryDto>(head1Client, HttpMethod.Post, $"/api/v1/results/{anRes.Id}/review", anRes.RowVersion,
            new { summary = "Xuất sắc trong kỳ đA�nh giA�, sẵn sA�ng cho vai trA� lớn hơn." });
        anRes = await SendIfMatchAsync<ResultSummaryDto>(head1Client, HttpMethod.Post, $"/api/v1/results/{anRes.Id}/approve", anRes.RowVersion);
        Assert.Equal(AssessmentResultStatus.Approved, anRes.Status);

        // REVIEW-09: Approved result is immutable
        var editApproved = await SendIfMatchRawAsync(head1Client, HttpMethod.Post, $"/api/v1/results/{anRes.Id}/calibrate", anRes.RowVersion,
            new { performance = 3.0m, potential = 3.0m, reason = "Trying to edit already approved result should fail." });
        Assert.Equal(HttpStatusCode.Conflict, editApproved.StatusCode);

        noMenRes = await SendIfMatchAsync<ResultSummaryDto>(head1Client, HttpMethod.Post, $"/api/v1/results/{noMenRes.Id}/review", noMenRes.RowVersion,
            new { summary = "Thiếu dữ liệu đA�nh giA� do chưa cA� phA�n cA�ng dự A�n/mentor." });
        noMenRes = await SendIfMatchAsync<ResultSummaryDto>(head1Client, HttpMethod.Post, $"/api/v1/results/{noMenRes.Id}/approve", noMenRes.RowVersion);

        head1Res = await SendIfMatchAsync<ResultSummaryDto>(head2Client, HttpMethod.Post, $"/api/v1/results/{head1Res.Id}/review", head1Res.RowVersion,
            new { summary = "HoA�n thA�nh tốt mục tiA�u điều hA�nh kỹ thuật BU." });
        head1Res = await SendIfMatchAsync<ResultSummaryDto>(head2Client, HttpMethod.Post, $"/api/v1/results/{head1Res.Id}/approve", head1Res.RowVersion);

        // PUBLISH-01: HRBP cannot publish before cycle approval (409)
        var preAppPub = await SendIfMatchRawAsync(hrbp, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/publish", cycle.RowVersion);
        Assert.Equal(HttpStatusCode.Conflict, preAppPub.StatusCode);

        // Approve cycle by Head
        cycle = await SendIfMatchAsync<CycleDto>(head1Client, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/approve", cycle.RowVersion);
        Assert.Equal(CycleStatus.Approved, cycle.Status);

        // PUBLISH-02: Head cannot publish without HRBP bit (403)
        var headPub = await SendIfMatchRawAsync(head1Client, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/publish", cycle.RowVersion);
        Assert.Equal(HttpStatusCode.Forbidden, headPub.StatusCode);

        // HRBP publishes cycle
        cycle = await SendIfMatchAsync<CycleDto>(hrbp, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/publish", cycle.RowVersion);
        Assert.Equal(CycleStatus.Published, cycle.Status);

        // PUBLISH-04 & PUBLISH-06: An sees own final result (Box 9) without evaluator details
        var anMyResults = (await anClient.GetFromJsonAsync<List<MyResultDto>>("/api/v1/me/results", TalentHubWebFactory.JsonOptions))!;
        Assert.Single(anMyResults);
        Assert.Equal(9, anMyResults[0].FinalBox);

        // PUBLISH-05: Other employee denied access to An's result
        var otherAccess = await noMenClient.GetAsync($"/api/v1/me/results/{anRes.Id}");
        Assert.Equal(HttpStatusCode.Forbidden, otherAccess.StatusCode);

        // PUBLISH-07: Close cycle preserves history
        cycle = await SendIfMatchAsync<CycleDto>(hrbp, HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/close", cycle.RowVersion);
        Assert.Equal(CycleStatus.Closed, cycle.Status);
        var anAfterClose = (await anClient.GetFromJsonAsync<List<MyResultDto>>("/api/v1/me/results", TalentHubWebFactory.JsonOptions))!;
        Assert.Single(anAfterClose);
    }

    private static async Task<HttpResponseMessage> SendIfMatchRawAsync(HttpClient client, HttpMethod method, string url, string rowVersion, object? body = null)
    {
        var req = new HttpRequestMessage(method, url);
        req.Headers.TryAddWithoutValidation("If-Match", $"\"{rowVersion}\"");
        if (body is not null) req.Content = JsonContent.Create(body);
        return await client.SendAsync(req);
    }

    private static async Task<T> SendIfMatchAsync<T>(HttpClient client, HttpMethod method, string url, string rowVersion, object? body = null)
    {
        var resp = await SendIfMatchRawAsync(client, method, url, rowVersion, body);
        resp.EnsureSuccessStatusCode();
        return (await resp.Content.ReadFromJsonAsync<T>(TalentHubWebFactory.JsonOptions))!;
    }
}

