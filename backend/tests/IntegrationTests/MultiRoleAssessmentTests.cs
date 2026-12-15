using System.Net;
using System.Net.Http.Json;
using TalentHub.API.DTOs;
using TalentHub.API.Models;

namespace IntegrationTests;

[Collection("Integration")]
public class MultiRoleAssessmentTests
{
    private const string Pwd = "TalentHub@Test2026!";
    private readonly TalentHubWebFactory _factory;

    public MultiRoleAssessmentTests(TalentHubWebFactory factory)
    {
        _factory = factory;
    }

    private static async Task SubmitAllCriteriaAsync(HttpClient client, Guid taskId, int score, string comment)
    {
        var detail = (await client.GetFromJsonAsync<AssessmentTaskDetailDto>($"/api/v1/assessment-tasks/{taskId}", TalentHubWebFactory.JsonOptions))!;
        var scoreItems = detail.Task.Source == AssessmentSource.Self
            ? new List<object>()
            : detail.Template.Criteria.Select(c => (object)new { criterionId = c.Id, score, comment = score is 1 or 5 ? "Giải trình chi tiết minh chứng." : (string?)null }).ToList();

        var putResp = await client.PutAsJsonAsync($"/api/v1/assessment-tasks/{taskId}/response", new
        {
            scores = scoreItems,
            comment,
            evidenceLinks = Array.Empty<string>()
        });
        Assert.Equal(HttpStatusCode.OK, putResp.StatusCode);
        var saved = (await putResp.Content.ReadFromJsonAsync<AssessmentTaskDetailDto>(TalentHubWebFactory.JsonOptions))!;

        var submitReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/assessment-tasks/{taskId}/submit");
        submitReq.Headers.TryAddWithoutValidation("If-Match", $"\"{saved.Task.RowVersion}\"");
        var submitResp = await client.SendAsync(submitReq);
        Assert.Equal(HttpStatusCode.OK, submitResp.StatusCode);
    }

    [Fact]
    public async Task V2_MULTI_ROLE_01_PmTlMemberDualHatsMultiProjectAndHeadEvaluation()
    {
        await _factory.ResetDatabaseAsync();
        _factory.Clock.TodayVn = new DateOnly(2026, 4, 5);

        await _factory.SeedUserAsync("HR01", "HRBP", "hr01@test.local", Pwd, RolesMask.HRBP);
        var (head1, _) = await _factory.SeedUserAsync("HD01", "Head One", "hd01@test.local", Pwd, RolesMask.BUHead);
        var (head2, _) = await _factory.SeedUserAsync("HD02", "Head Two", "hd02@test.local", Pwd, RolesMask.BUHead);
        // pmA is PM of ERP AND Mentor of starEmp (PM kiêm Mentor)
        var (pmA, _) = await _factory.SeedUserAsync("PMA", "PM Alpha", "pma@test.local", Pwd, RolesMask.Employee);
        // tlA is TL of ERP AND Mentor of memOnly (TL kiêm Mentor)
        var (tlA, _) = await _factory.SeedUserAsync("TLA", "TL Alpha", "tla@test.local", Pwd, RolesMask.Employee);
        // starEmp: ERP (Member 60% -> TL 60%), Banking (Member 40%), Internal (PM 40%) + Mentor of pmA (Member/TL/PM kiêm Mentor & Mentor đồng thời là Mentee!)
        var (starEmp, _) = await _factory.SeedUserAsync("STAR", "Star MultiRole", "star@test.local", Pwd, RolesMask.Employee);
        var (pmBank, _) = await _factory.SeedUserAsync("PMB", "PM Banking", "pmb@test.local", Pwd, RolesMask.Employee);
        var (tlBank, _) = await _factory.SeedUserAsync("TLB", "TL Banking", "tlb@test.local", Pwd, RolesMask.Employee);
        var (memOnly, _) = await _factory.SeedUserAsync("MEM1", "Member One", "mem1@test.local", Pwd, RolesMask.Employee);
        var (mentorSenior, _) = await _factory.SeedUserAsync("MENS", "Senior Mentor", "mens@test.local", Pwd, RolesMask.Employee);

        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hr01@test.local", Pwd);
        var (head1Client, _) = await _factory.CreateAuthenticatedClientAsync("hd01@test.local", Pwd);
        var (head2Client, _) = await _factory.CreateAuthenticatedClientAsync("hd02@test.local", Pwd);
        var (pmAClient, _) = await _factory.CreateAuthenticatedClientAsync("pma@test.local", Pwd);
        var (tlAClient, _) = await _factory.CreateAuthenticatedClientAsync("tla@test.local", Pwd);
        var (pmBankClient, _) = await _factory.CreateAuthenticatedClientAsync("pmb@test.local", Pwd);
        var (tlBankClient, _) = await _factory.CreateAuthenticatedClientAsync("tlb@test.local", Pwd);
        var (starClient, _) = await _factory.CreateAuthenticatedClientAsync("star@test.local", Pwd);

        // Create 3 projects with explicit BU Head assignments
        var erp = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "ERP", name = "ERP Core", startOn = "2026-01-01" })).Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;
        var bank = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "BNK", name = "Banking App", startOn = "2026-01-01" })).Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;
        var intern = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "INT", name = "Internal Tool", startOn = "2026-01-01" })).Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;

        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{erp.Id}/head-assignments", new { headEmployeeId = head1.Id, startOn = "2026-01-01" })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{bank.Id}/head-assignments", new { headEmployeeId = head1.Id, startOn = "2026-01-01" })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{intern.Id}/head-assignments", new { headEmployeeId = head2.Id, startOn = "2026-01-01" })).StatusCode);

        // ERP assignments: pmA (PM 100%), tlA (TL 100% until Feb 14), starEmp (Member 60% Jan 1..Feb 14 -> TL 60% Feb 15..), memOnly (Member 100%)
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{erp.Id}/assignments", new { employeeId = pmA.Id, role = "PM", startOn = "2026-01-01", allocationPercent = 100 })).StatusCode);
        var aTlA = (await (await hrbp.PostAsJsonAsync($"/api/v1/projects/{erp.Id}/assignments", new { employeeId = tlA.Id, role = "TL", startOn = "2026-01-01", allocationPercent = 100 })).Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        var aStarErp = (await (await hrbp.PostAsJsonAsync($"/api/v1/projects/{erp.Id}/assignments", new { employeeId = starEmp.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 60 })).Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{erp.Id}/assignments", new { employeeId = memOnly.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 100 })).StatusCode);

        // Banking: pmBank, tlBank, starEmp (Member 40% Jan 1..Feb 14)
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{bank.Id}/assignments", new { employeeId = pmBank.Id, role = "PM", startOn = "2026-01-01", allocationPercent = 100 })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{bank.Id}/assignments", new { employeeId = tlBank.Id, role = "TL", startOn = "2026-01-01", allocationPercent = 100 })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{bank.Id}/assignments", new { employeeId = starEmp.Id, role = "Member", startOn = "2026-01-01", endOn = "2026-02-14", allocationPercent = 40 })).StatusCode);

        // Batch transition on ERP on 2026-02-15: tlA leaves TL -> starEmp promoted Member -> TL (60%)
        Assert.Equal(HttpStatusCode.OK, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{erp.Id}/assignments/batch-transition", new
        {
            effectiveOn = "2026-02-15",
            reason = "Star promoted to TL on ERP",
            operations = new object[]
            {
                new { action = "End", assignmentId = aTlA.Id },
                new { action = "Change", assignmentId = aStarErp.Id, role = "TL", allocationPercent = 60 }
            }
        })).StatusCode);

        // Internal: starEmp is PM 40% from Feb 15 (total 60% ERP + 40% Internal = 100%)
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{intern.Id}/assignments", new { employeeId = starEmp.Id, role = "PM", startOn = "2026-02-15", allocationPercent = 40 })).StatusCode);

        foreach (var m in new[] { pmA, tlA, starEmp, mentorSenior }) await hrbp.RegisterMentorAsync(m.Id);
        // Mentoring relationships (DAG, no cycle):
        // pmA mentors starEmp (PM kiêm Mentor!)
        // tlA mentors memOnly (TL kiêm Mentor!)
        // starEmp mentors tlBank (Member/TL/PM kiêm Mentor AND Mentor đồng thời là Mentee!)
        // mentorSenior mentors pmA
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = pmA.Id, menteeId = starEmp.Id, startOn = "2026-01-01", reason = "Career coaching" })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = tlA.Id, menteeId = memOnly.Id, startOn = "2026-01-01", reason = "Tech coaching" })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = starEmp.Id, menteeId = tlBank.Id, startOn = "2026-01-01", reason = "Leadership coaching" })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = mentorSenior.Id, menteeId = pmA.Id, startOn = "2026-01-01", reason = "PM coaching" })).StatusCode);

        // Create Q1 2026 cycle (90 days: Jan 1 .. Mar 31)
        var cycle = (await (await hrbp.PostAsJsonAsync("/api/v1/cycles", new
        {
            name = "Q1 2026 V2",
            observationStart = "2026-01-01",
            observationEnd = "2026-03-31",
            submissionStart = "2026-04-01",
            submissionEnd = "2026-04-15"
        })).Content.ReadFromJsonAsync<CycleDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(2, cycle.ScoringVersion);

        Assert.Equal(HttpStatusCode.OK, (await hrbp.PostAsJsonAsync($"/api/v1/cycles/{cycle.Id}/participants", new { employeeIds = new[] { starEmp.Id, pmA.Id, memOnly.Id } })).StatusCode);

        // Preview should have 0 warnings for starEmp and pmA!
        var preview = (await hrbp.GetFromJsonAsync<CyclePreviewDto>($"/api/v1/cycles/{cycle.Id}/preview", TalentHubWebFactory.JsonOptions))!;
        var starPrev = preview.Participants.First(p => p.EmployeeId == starEmp.Id);
        Assert.False(starPrev.HasMissingSourceWarning);
        Assert.Equal(90m, starPrev.ExpectedPerfEffortDays);
        var pmAPrev = preview.Participants.First(p => p.EmployeeId == pmA.Id);
        Assert.False(pmAPrev.HasMissingSourceWarning);

        // Open cycle
        var detailBeforeOpen = (await hrbp.GetFromJsonAsync<CycleDetailDto>($"/api/v1/cycles/{cycle.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(6, detailBeforeOpen.Templates.Count);
        var openReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/open") { Content = JsonContent.Create(new { idempotencyKey = "v2-open-1" }) };
        openReq.Headers.TryAddWithoutValidation("If-Match", $"\"{detailBeforeOpen.Cycle.RowVersion}\"");
        Assert.Equal(HttpStatusCode.OK, (await hrbp.SendAsync(openReq)).StatusCode);

        // Verify pmA's grouped tasks for starEmp: ONE row with 3 tasks (PM-Member ERP + PM-TL ERP + Mentor)!
        var pmAGrouped = (await pmAClient.GetFromJsonAsync<List<GroupedMyTaskParticipantDto>>("/api/v1/assessment-tasks/my-grouped", TalentHubWebFactory.JsonOptions))!;
        var starGroupForPmA = pmAGrouped.First(g => g.EmployeeId == starEmp.Id);
        Assert.Equal(3, starGroupForPmA.TotalTasks);
        Assert.Contains(AssessmentSource.PM, starGroupForPmA.Sources);
        Assert.Contains(AssessmentSource.Mentor, starGroupForPmA.Sources);

        // Verify bundle API returns all 3 tasks for starEmp with distinct templates
        var bundle = (await pmAClient.GetFromJsonAsync<ParticipantTasksBundleDto>($"/api/v1/assessment-tasks/by-participant/{starGroupForPmA.ParticipantId}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(3, bundle.Tasks.Count);
        Assert.Contains(bundle.Tasks, t => t.Task.Source == AssessmentSource.PM && t.Task.EvaluateeRole == ProjectRole.Member && t.Template.TargetRole == ProjectRole.Member);
        Assert.Contains(bundle.Tasks, t => t.Task.Source == AssessmentSource.PM && t.Task.EvaluateeRole == ProjectRole.TL && t.Template.TargetRole == ProjectRole.TL);
        Assert.Contains(bundle.Tasks, t => t.Task.Source == AssessmentSource.Mentor && t.Template.TargetRole == null);

        // Verify head2 (NOT head1) received the Head->PM task for starEmp on Internal, and head1 received Head->PM task for pmA on ERP!
        var head1Grouped = (await head1Client.GetFromJsonAsync<List<GroupedMyTaskParticipantDto>>("/api/v1/assessment-tasks/my-grouped", TalentHubWebFactory.JsonOptions))!;
        var head2Grouped = (await head2Client.GetFromJsonAsync<List<GroupedMyTaskParticipantDto>>("/api/v1/assessment-tasks/my-grouped", TalentHubWebFactory.JsonOptions))!;
        Assert.Contains(head1Grouped, g => g.EmployeeId == pmA.Id && g.Sources.Contains(AssessmentSource.Head));
        Assert.Contains(head2Grouped, g => g.EmployeeId == starEmp.Id && g.Sources.Contains(AssessmentSource.Head));

        // Submit all required tasks for starEmp and pmA
        foreach (var t in starGroupForPmA.Tasks)
            await SubmitAllCriteriaAsync(pmAClient, t.Id, 4, "PM & Mentor đánh giá tốt");

        var head2StarTask = head2Grouped.First(g => g.EmployeeId == starEmp.Id).Tasks.First();
        await SubmitAllCriteriaAsync(head2Client, head2StarTask.Id, 4, "Head2 đánh giá PM Internal tốt");

        var head1PmATask = head1Grouped.First(g => g.EmployeeId == pmA.Id).Tasks.First();
        await SubmitAllCriteriaAsync(head1Client, head1PmATask.Id, 4, "Head1 đánh giá PM ERP tốt");

        // Submit remaining tasks for starEmp (tlA, pmBank, tlBank) & pmA (mentorSenior) & memOnly
        var progress = (await hrbp.GetFromJsonAsync<CycleProgressDto>($"/api/v1/cycles/{cycle.Id}/progress", TalentHubWebFactory.JsonOptions))!;
        var (mentorSeniorClient, _) = await _factory.CreateAuthenticatedClientAsync("mens@test.local", Pwd);
        var clientByEmp = new Dictionary<Guid, HttpClient>
        {
            [pmA.Id] = pmAClient, [tlA.Id] = tlAClient, [pmBank.Id] = pmBankClient,
            [tlBank.Id] = tlBankClient, [starEmp.Id] = starClient, [head1.Id] = head1Client,
            [head2.Id] = head2Client, [mentorSenior.Id] = mentorSeniorClient
        };
        foreach (var t in progress.Tasks.Where(x => x.Source != AssessmentSource.Self && (x.Status == AssessmentTaskStatus.Pending || x.Status == AssessmentTaskStatus.Draft)))
        {
            await SubmitAllCriteriaAsync(clientByEmp[t.EvaluatorId], t.Id, 4, "Đánh giá đầy đủ");
        }

        // Start Review
        var openDetail = (await hrbp.GetFromJsonAsync<CycleDetailDto>($"/api/v1/cycles/{cycle.Id}", TalentHubWebFactory.JsonOptions))!;
        var reviewReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/start-review");
        reviewReq.Headers.TryAddWithoutValidation("If-Match", $"\"{openDetail.Cycle.RowVersion}\"");
        Assert.Equal(HttpStatusCode.OK, (await hrbp.SendAsync(reviewReq)).StatusCode);

        // Verify ALL 3 participants (starEmp multi-role, pmA PM, memOnly Member) are Calculated (NOT InsufficientData!)
        var results = (await head1Client.GetFromJsonAsync<List<ResultSummaryDto>>($"/api/v1/cycles/{cycle.Id}/results", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(3, results.Count);
        Assert.All(results, r =>
        {
            Assert.Equal(AssessmentResultStatus.Calculated, r.Status);
            Assert.Equal(4.0000m, r.RawPerformance);
            Assert.Equal(4.0000m, r.RawPotential);
            Assert.Equal(9, r.RawBox);
        });

        // Verify starEmp detail shows multiSourceEvaluators (pmA = PM + Mentor) and 4 segments
        var starResult = results.First(r => r.EmployeeId == starEmp.Id);
        var starDetail = (await head1Client.GetFromJsonAsync<ResultDetailDto>($"/api/v1/results/{starResult.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(4, starDetail.SegmentBreakdown!.Count);
        Assert.Contains(starDetail.MultiSourceEvaluators!, m => m.EvaluatorId == pmA.Id);

        // Verify Head1 who evaluated pmA CAN also Calibrate, Review, and Approve pmA (keeping Raw vs Final separate!)
        var pmAResult = results.First(r => r.EmployeeId == pmA.Id);
        var calReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/results/{pmAResult.Id}/calibrate")
        {
            Content = JsonContent.Create(new { performance = 4.25m, potential = 4.00m, reason = "Hiệu chỉnh dựa trên kết quả bàn giao thực tế vượt tiến độ dự án ERP." })
        };
        calReq.Headers.TryAddWithoutValidation("If-Match", $"\"{pmAResult.RowVersion}\"");
        var calResp = await head1Client.SendAsync(calReq);
        Assert.Equal(HttpStatusCode.OK, calResp.StatusCode);
        var pmACalibrated = (await calResp.Content.ReadFromJsonAsync<ResultSummaryDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(4.0000m, pmACalibrated.RawPerformance);
        Assert.Equal(4.2500m, pmACalibrated.FinalPerformance);
    }

    [Fact]
    public async Task V2_TEMPLATE_RETROACTIVE_AND_RBAC_TRACKING()
    {
        await _factory.ResetDatabaseAsync();
        _factory.Clock.TodayVn = new DateOnly(2026, 4, 5);

        await _factory.SeedUserAsync("HR02", "HRBP", "hr02@test.local", Pwd, RolesMask.HRBP);
        var (head1, _) = await _factory.SeedUserAsync("HD10", "Head", "hd10@test.local", Pwd, RolesMask.BUHead);
        var (pm1, _) = await _factory.SeedUserAsync("PM10", "PM", "pm10@test.local", Pwd, RolesMask.Employee);
        var (tl1, _) = await _factory.SeedUserAsync("TL10", "TL", "tl10@test.local", Pwd, RolesMask.Employee);
        var (emp1, _) = await _factory.SeedUserAsync("EMP10", "Emp", "emp10@test.local", Pwd, RolesMask.Employee);
        var (otherEmp, _) = await _factory.SeedUserAsync("EMP11", "Other", "emp11@test.local", Pwd, RolesMask.Employee);

        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hr02@test.local", Pwd);
        var (headClient, _) = await _factory.CreateAuthenticatedClientAsync("hd10@test.local", Pwd);
        var (pmClient, _) = await _factory.CreateAuthenticatedClientAsync("pm10@test.local", Pwd);
        var (tlClient, _) = await _factory.CreateAuthenticatedClientAsync("tl10@test.local", Pwd);
        var (empClient, _) = await _factory.CreateAuthenticatedClientAsync("emp10@test.local", Pwd);
        var (otherClient, _) = await _factory.CreateAuthenticatedClientAsync("emp11@test.local", Pwd);

        var proj = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "RB1", name = "RBAC Proj", startOn = "2026-01-01" })).Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/assignments", new { employeeId = pm1.Id, role = "PM", startOn = "2026-01-01", allocationPercent = 100 })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/assignments", new { employeeId = tl1.Id, role = "TL", startOn = "2026-01-01", allocationPercent = 100 })).StatusCode);
        var aEmp = (await (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/assignments", new { employeeId = emp1.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 100 })).Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        await hrbp.RegisterMentorAsync(tl1.Id);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = tl1.Id, menteeId = emp1.Id, startOn = "2026-01-01", reason = "Mentoring" })).StatusCode);

        var cycle = (await (await hrbp.PostAsJsonAsync("/api/v1/cycles", new
        {
            name = "Q1 RBAC",
            observationStart = "2026-01-01",
            observationEnd = "2026-03-31",
            submissionStart = "2026-04-01",
            submissionEnd = "2026-04-15"
        })).Content.ReadFromJsonAsync<CycleDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(HttpStatusCode.OK, (await hrbp.PostAsJsonAsync($"/api/v1/cycles/{cycle.Id}/participants", new { employeeIds = new[] { emp1.Id } })).StatusCode);

        // Edit template in Draft succeeds
        var cDetail = (await hrbp.GetFromJsonAsync<CycleDetailDto>($"/api/v1/cycles/{cycle.Id}", TalentHubWebFactory.JsonOptions))!;
        var pmTlTpl = cDetail.Templates.First(t => t.Source == AssessmentSource.PM && t.TargetRole == ProjectRole.TL);
        var updateTplResp = await hrbp.PutAsJsonAsync($"/api/v1/cycles/{cycle.Id}/templates/{pmTlTpl.Id}", new
        {
            criteria = pmTlTpl.Criteria.Select(c => new { c.Code, label = c.Label + " (v2)", c.Weight, c.DisplayOrder, c.Rubric }).ToList()
        });
        Assert.Equal(HttpStatusCode.OK, updateTplResp.StatusCode);
        var updatedTpl = (await updateTplResp.Content.ReadFromJsonAsync<TemplateDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(2, updatedTpl.Version);

        // Open cycle
        var openReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/open") { Content = JsonContent.Create(new { idempotencyKey = "rbac-open" }) };
        openReq.Headers.TryAddWithoutValidation("If-Match", $"\"{cDetail.Cycle.RowVersion}\"");
        Assert.Equal(HttpStatusCode.OK, (await hrbp.SendAsync(openReq)).StatusCode);

        // Edit template after Open -> 409 CYCLE_NOT_DRAFT
        var lockedTplResp = await hrbp.PutAsJsonAsync($"/api/v1/cycles/{cycle.Id}/templates/{pmTlTpl.Id}", new
        {
            criteria = pmTlTpl.Criteria.Select(c => new { c.Code, c.Label, c.Weight, c.DisplayOrder, c.Rubric }).ToList()
        });
        Assert.Equal(HttpStatusCode.Conflict, lockedTplResp.StatusCode);

        // Retroactive assignment change overlapping Open cycle -> warning returned, snapshot preserved (task count unchanged)
        var tasksBefore = (await hrbp.GetFromJsonAsync<CycleProgressDto>($"/api/v1/cycles/{cycle.Id}/progress", TalentHubWebFactory.JsonOptions))!.Tasks.Count;
        var backdateReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/project-assignments/{aEmp.Id}/change")
        {
            Content = JsonContent.Create(new { newRole = "Member", newAllocationPercent = 80, effectiveOn = "2026-02-15", reason = "Backdate adjustment" })
        };
        backdateReq.Headers.TryAddWithoutValidation("If-Match", $"\"{aEmp.RowVersion}\"");
        var backdateResp = await hrbp.SendAsync(backdateReq);
        Assert.Equal(HttpStatusCode.OK, backdateResp.StatusCode);
        var changedAssign = (await backdateResp.Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.False(string.IsNullOrWhiteSpace(changedAssign.RetroactiveCycleWarning));
        var tasksAfter = (await hrbp.GetFromJsonAsync<CycleProgressDto>($"/api/v1/cycles/{cycle.Id}/progress", TalentHubWebFactory.JsonOptions))!.Tasks.Count;
        Assert.Equal(tasksBefore, tasksAfter);

        // Submit all tasks & StartReview
        var progress = (await hrbp.GetFromJsonAsync<CycleProgressDto>($"/api/v1/cycles/{cycle.Id}/progress", TalentHubWebFactory.JsonOptions))!;
        foreach (var t in progress.Tasks.Where(x => x.Source != AssessmentSource.Self))
        {
            var cl = t.EvaluatorId == pm1.Id ? pmClient : tlClient;
            await SubmitAllCriteriaAsync(cl, t.Id, 4, "Good work");
        }
        var openDetail = (await hrbp.GetFromJsonAsync<CycleDetailDto>($"/api/v1/cycles/{cycle.Id}", TalentHubWebFactory.JsonOptions))!;
        var revReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/cycles/{cycle.Id}/start-review");
        revReq.Headers.TryAddWithoutValidation("If-Match", $"\"{openDetail.Cycle.RowVersion}\"");
        Assert.Equal(HttpStatusCode.OK, (await hrbp.SendAsync(revReq)).StatusCode);

        // Strict Backend RBAC on /employees/{id}/tracking while Reviewing:
        // 1. Unrelated employee -> 403
        Assert.Equal(HttpStatusCode.Forbidden, (await otherClient.GetAsync($"/api/v1/employees/{emp1.Id}/tracking")).StatusCode);
        // 2. Self cannot see unpublished Reviewing cycle
        var selfTrack = (await empClient.GetFromJsonAsync<EmployeeTrackingDto>($"/api/v1/employees/{emp1.Id}/tracking", TalentHubWebFactory.JsonOptions))!;
        Assert.Empty(selfTrack.AvailableCycles);
        Assert.Null(selfTrack.SelectedResult);
        // 3. HRBP sees Reviewing summary & sanitized segments (NO private evaluator scores/breakdown)
        var hrbpTrack = (await hrbp.GetFromJsonAsync<EmployeeTrackingDto>($"/api/v1/employees/{emp1.Id}/tracking", TalentHubWebFactory.JsonOptions))!;
        Assert.Single(hrbpTrack.AvailableCycles);
        Assert.NotNull(hrbpTrack.SelectedResult);
        Assert.False(hrbpTrack.SelectedResult!.CanViewPrivateDetails);
        Assert.False(hrbpTrack.SelectedResult.CanCalibrate);
        Assert.Empty(hrbpTrack.SelectedResult.EvaluatorBreakdown);
        Assert.All(hrbpTrack.SelectedResult.SegmentBreakdown!, s => Assert.Null(s.PmScore));
        // 4. Head sees full private breakdown, multi-source evaluator flag (tl1 = TL + Mentor!), CanCalibrate = true
        var headTrack = (await headClient.GetFromJsonAsync<EmployeeTrackingDto>($"/api/v1/employees/{emp1.Id}/tracking", TalentHubWebFactory.JsonOptions))!;
        Assert.True(headTrack.SelectedResult!.CanViewPrivateDetails);
        Assert.True(headTrack.SelectedResult.CanCalibrate);
        Assert.NotEmpty(headTrack.SelectedResult.EvaluatorBreakdown);
        Assert.Contains(headTrack.SelectedResult.MultiSourceEvaluators!, m => m.EvaluatorId == tl1.Id);
    }
}
