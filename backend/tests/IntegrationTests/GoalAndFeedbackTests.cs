using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace IntegrationTests;

[Collection("Integration")]
public class GoalAndFeedbackTests
{
    private const string Pwd = "TalentHub@Test2026!";
    private readonly TalentHubWebFactory _factory;

    public GoalAndFeedbackTests(TalentHubWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GOAL_01_To_14_And_MEN_05_06_And_SEC_05_06_FullGoalWorkflow()
    {
        await _factory.ResetDatabaseAsync();
        await _factory.SeedUserAsync("HRBP1", "HRBP", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        var (mentorA, _) = await _factory.SeedUserAsync("MENA", "Mentor A", "ma@talenthub.test", Pwd, RolesMask.Employee);
        var (mentorB, _) = await _factory.SeedUserAsync("MENB", "Mentor B", "mb@talenthub.test", Pwd, RolesMask.Employee);
        var (an, _) = await _factory.SeedUserAsync("AN1", "Nguyen Van An", "an@talenthub.test", Pwd, RolesMask.Employee);
        await _factory.SeedUserAsync("OTHER", "Other Emp", "other@talenthub.test", Pwd, RolesMask.Employee);

        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);
        var (maClient, _) = await _factory.CreateAuthenticatedClientAsync("ma@talenthub.test", Pwd);
        var (mbClient, _) = await _factory.CreateAuthenticatedClientAsync("mb@talenthub.test", Pwd);
        var (anClient, _) = await _factory.CreateAuthenticatedClientAsync("an@talenthub.test", Pwd);
        var (otherClient, _) = await _factory.CreateAuthenticatedClientAsync("other@talenthub.test", Pwd);

        await hrbp.RegisterMentorAsync(mentorA.Id);
        await hrbp.RegisterMentorAsync(mentorB.Id);

        // Assign mentorA -> an
        var mResp = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new
        {
            mentorId = mentorA.Id, menteeId = an.Id, startOn = "2026-01-01", reason = "Initial"
        });
        mResp.EnsureSuccessStatusCode();
        var mAssign = (await mResp.Content.ReadFromJsonAsync<MentorAssignmentDto>(TalentHubWebFactory.JsonOptions))!;

        // GOAL-01: Mentor creates draft for An
        var createResp = await maClient.PostAsJsonAsync("/api/v1/goals", new
        {
            employeeId = an.Id,
            competencyType = "Technology", competency = "OpenTelemetry", currentLevel = "Basic", targetLevel = "Proficient",
            title = "Master Distributed Tracing",
            description = "Implement OpenTelemetry across 2 microservices",
            successCriteria = "100% endpoints traced with p95 dashboards",
            startOn = "2026-01-05",
            dueOn = "2026-02-01" // in the past relative to TodayVn -> tests GOAL-13 overdue!
        });
        Assert.Equal(HttpStatusCode.Created, createResp.StatusCode);
        var g = (await createResp.Content.ReadFromJsonAsync<GoalDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(GoalStatus.Draft, g.Status);
        Assert.Equal(CompetencyType.Technology, g.CompetencyType);
        Assert.Equal("OpenTelemetry", g.Competency);
        Assert.Equal(ProficiencyLevel.Proficient, g.TargetLevel);

        // GOAL-15: mục tiêu phải nêu năng lực, và mức mục tiêu > mức hiện tại (không phải giao task)
        var noCompetency = await maClient.PostAsJsonAsync("/api/v1/goals", new
        {
            employeeId = an.Id, title = "Fix bug #123", description = "d", successCriteria = "c",
            startOn = "2026-01-05", dueOn = "2026-02-01"
        });
        Assert.Equal(HttpStatusCode.BadRequest, noCompetency.StatusCode);
        var badLevel = await maClient.PostAsJsonAsync("/api/v1/goals", new
        {
            employeeId = an.Id, title = "x", description = "d", successCriteria = "c", competency = "React",
            currentLevel = "Proficient", targetLevel = "Developing", startOn = "2026-01-05", dueOn = "2026-02-01"
        });
        Assert.Equal(HttpStatusCode.BadRequest, badLevel.StatusCode);
        Assert.True(g.IsOverdue); // GOAL-13

        // SEC-01: IDOR - unrelated employee cannot read An's goal
        var idorGoal = await otherClient.GetAsync($"/api/v1/goals/{g.Id}");
        Assert.Equal(HttpStatusCode.Forbidden, idorGoal.StatusCode);

        // GOAL-02: Mentor submits draft -> Pending
        g = await PostActionAsync(maClient, $"/api/v1/goals/{g.Id}/submit", g.RowVersion);
        Assert.Equal(GoalStatus.Pending, g.Status);

        // GOAL-03: Creator (Mentor A) cannot confirm own goal
        var selfConfirmReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{g.Id}/confirm");
        selfConfirmReq.Headers.TryAddWithoutValidation("If-Match", $"\"{g.RowVersion}\"");
        var selfConfirmResp = await maClient.SendAsync(selfConfirmReq);
        Assert.Equal(HttpStatusCode.Forbidden, selfConfirmResp.StatusCode);

        // GOAL-04: An returns goal with reason -> Draft
        g = await PostActionAsync(anClient, $"/api/v1/goals/{g.Id}/return", g.RowVersion, new { reason = "Clarify scope" });
        Assert.Equal(GoalStatus.Draft, g.Status);

        // Resubmit & GOAL-05: An confirms -> InProgress
        g = await PostActionAsync(maClient, $"/api/v1/goals/{g.Id}/submit", g.RowVersion);
        g = await PostActionAsync(anClient, $"/api/v1/goals/{g.Id}/confirm", g.RowVersion);
        Assert.Equal(GoalStatus.InProgress, g.Status);

        // GOAL-06: An updates progress to 50%
        g = await PostActionAsync(anClient, $"/api/v1/goals/{g.Id}/updates", g.RowVersion, new { progress = 50, note = "Halfway done" });
        Assert.Equal(50, g.Progress);

        // GOAL-09: Request review at <100% rejected (422)
        var earlyReviewReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{g.Id}/request-review");
        earlyReviewReq.Headers.TryAddWithoutValidation("If-Match", $"\"{g.RowVersion}\"");
        var earlyReviewResp = await anClient.SendAsync(earlyReviewReq);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, earlyReviewResp.StatusCode);

        // Update progress to 100%
        g = await PostActionAsync(anClient, $"/api/v1/goals/{g.Id}/updates", g.RowVersion, new { progress = 100, note = "All done" });

        // GOAL-08: Request review without evidence rejected (422)
        var noEvReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{g.Id}/request-review");
        noEvReq.Headers.TryAddWithoutValidation("If-Match", $"\"{g.RowVersion}\"");
        var noEvResp = await anClient.SendAsync(noEvReq);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, noEvResp.StatusCode);

        // SEC-05: invalid file upload (fake .pdf with executable/text bytes) rejected (400)
        using (var badForm = new MultipartFormDataContent())
        {
            badForm.Add(new ByteArrayContent("not a real pdf"u8.ToArray()), "file", "fake.pdf");
            var badUpload = await anClient.PostAsync($"/api/v1/goals/{g.Id}/evidences/upload", badForm);
            Assert.Equal(HttpStatusCode.BadRequest, badUpload.StatusCode);
        }

        // GOAL-07: valid PDF upload (%PDF-1.4 header)
        EvidenceDto uploadedEv;
        using (var pdfForm = new MultipartFormDataContent())
        {
            var pdfBytes = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"u8.ToArray();
            var content = new ByteArrayContent(pdfBytes);
            content.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
            pdfForm.Add(content, "file", "evidence.pdf");
            var okUpload = await anClient.PostAsync($"/api/v1/goals/{g.Id}/evidences/upload", pdfForm);
            Assert.Equal(HttpStatusCode.Created, okUpload.StatusCode);
            uploadedEv = (await okUpload.Content.ReadFromJsonAsync<EvidenceDto>(TalentHubWebFactory.JsonOptions))!;
        }

        // SEC-01: IDOR on evidence download denied for unrelated employee, allowed for owner
        var idorDl = await otherClient.GetAsync($"/api/v1/evidences/{uploadedEv.Id}/download");
        Assert.Equal(HttpStatusCode.Forbidden, idorDl.StatusCode);
        var ownerDl = await anClient.GetAsync($"/api/v1/evidences/{uploadedEv.Id}/download");
        Assert.Equal(HttpStatusCode.OK, ownerDl.StatusCode);

        // Request review -> InReview
        g = await PostActionAsync(anClient, $"/api/v1/goals/{g.Id}/request-review", g.RowVersion);
        Assert.Equal(GoalStatus.InReview, g.Status);

        // GOAL-10: Mentor A requests changes -> InProgress
        g = await PostActionAsync(maClient, $"/api/v1/goals/{g.Id}/request-changes", g.RowVersion, new { reason = "Add latency chart" });
        Assert.Equal(GoalStatus.InProgress, g.Status);

        // An re-requests review -> InReview
        g = await PostActionAsync(anClient, $"/api/v1/goals/{g.Id}/request-review", g.RowVersion);

        // MEN-05 & MEN-06: Replace Mentor A with Mentor B -> old mentor A denied write, new mentor B completes!
        var repReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/mentor-assignments/{mAssign.Id}/replace")
        {
            Content = JsonContent.Create(new { newMentorId = mentorB.Id, effectiveOn = "2026-06-01", reason = "Rotation" })
        };
        repReq.Headers.TryAddWithoutValidation("If-Match", $"\"{mAssign.RowVersion}\"");
        var repResp = await hrbp.SendAsync(repReq);
        Assert.Equal(HttpStatusCode.OK, repResp.StatusCode);

        // Old mentor A cannot complete goal or post feedback
        var oldCompleteReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{g.Id}/complete");
        oldCompleteReq.Headers.TryAddWithoutValidation("If-Match", $"\"{g.RowVersion}\"");
        var oldCompleteResp = await maClient.SendAsync(oldCompleteReq);
        Assert.Equal(HttpStatusCode.Forbidden, oldCompleteResp.StatusCode);

        var oldFbResp = await maClient.PostAsJsonAsync("/api/v1/feedbacks", new { mentorAssignmentId = mAssign.Id, content = "Old mentor feedback" });
        Assert.Equal(HttpStatusCode.Forbidden, oldFbResp.StatusCode);

        // GOAL-11: New mentor B completes goal -> Completed
        g = await PostActionAsync(mbClient, $"/api/v1/goals/{g.Id}/complete", g.RowVersion);
        Assert.Equal(GoalStatus.Completed, g.Status);
        Assert.False(g.IsOverdue);

        // GOAL-12: Completed goal is terminal/immutable (cannot cancel)
        var cancelTermReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/goals/{g.Id}/cancel")
        {
            Content = JsonContent.Create(new { reason = "Try cancel completed" })
        };
        cancelTermReq.Headers.TryAddWithoutValidation("If-Match", $"\"{g.RowVersion}\"");
        var cancelTermResp = await mbClient.SendAsync(cancelTermReq);
        Assert.Equal(HttpStatusCode.Conflict, cancelTermResp.StatusCode);

        // GOAL-14: Cancel requires reason & works on non-terminal goal
        var g2Resp = await mbClient.PostAsJsonAsync("/api/v1/goals", new
        {
            employeeId = an.Id, title = "Goal 2", description = "Desc", successCriteria = "Crit", competency = "Code review",
            startOn = "2026-06-02", dueOn = "2026-08-01"
        });
        var g2 = (await g2Resp.Content.ReadFromJsonAsync<GoalDto>(TalentHubWebFactory.JsonOptions))!;
        g2 = await PostActionAsync(mbClient, $"/api/v1/goals/{g2.Id}/cancel", g2.RowVersion, new { reason = "Priority shifted" });
        Assert.Equal(GoalStatus.Cancelled, g2.Status);
    }

    private static async Task<GoalDto> PostActionAsync(HttpClient client, string url, string rowVersion, object? body = null)
    {
        var req = new HttpRequestMessage(HttpMethod.Post, url);
        req.Headers.TryAddWithoutValidation("If-Match", $"\"{rowVersion}\"");
        if (body is not null) req.Content = JsonContent.Create(body);
        var resp = await client.SendAsync(req);
        resp.EnsureSuccessStatusCode();
        return (await resp.Content.ReadFromJsonAsync<GoalDto>(TalentHubWebFactory.JsonOptions))!;
    }
}

