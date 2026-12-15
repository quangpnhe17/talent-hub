using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;
using System.Net;
using System.Net.Http.Json;

namespace IntegrationTests;

[Collection("Integration")]
public class ProjectAndMentoringTests
{
    private const string Pwd = "TalentHub@Test2026!";
    private readonly TalentHubWebFactory _factory;

    public ProjectAndMentoringTests(TalentHubWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task PRJ_01_To_07_ProjectLifecycleOverlapReplaceAndClose()
    {
        await _factory.ResetDatabaseAsync();
        await _factory.SeedUserAsync("HRBP1", "HRBP", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        var (pm1, _) = await _factory.SeedUserAsync("PM1", "PM One", "pm1@talenthub.test", Pwd, RolesMask.Employee);
        var (pm2, _) = await _factory.SeedUserAsync("PM2", "PM Two", "pm2@talenthub.test", Pwd, RolesMask.Employee);
        var (tl1, _) = await _factory.SeedUserAsync("TL1", "TL One", "tl1@talenthub.test", Pwd, RolesMask.Employee);
        var (an, _) = await _factory.SeedUserAsync("AN1", "Nguyen Van An", "an@talenthub.test", Pwd, RolesMask.Employee);

        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);

        // PRJ-01: Create projects A & B
        var pAResp = await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "PRJ-A", name = "Project Alpha", startOn = "2026-01-01" });
        Assert.Equal(HttpStatusCode.Created, pAResp.StatusCode);
        var pA = (await pAResp.Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;

        var pBResp = await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "PRJ-B", name = "Project Beta", startOn = "2026-01-01" });
        Assert.Equal(HttpStatusCode.Created, pBResp.StatusCode);
        var pB = (await pBResp.Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;

        // PRJ-02: assign PM, TL, Member
        var assignPm = await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = pm1.Id, role = "PM", startOn = "2026-01-01" });
        Assert.Equal(HttpStatusCode.Created, assignPm.StatusCode);
        var assignTl = await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = tl1.Id, role = "TL", startOn = "2026-01-01" });
        Assert.Equal(HttpStatusCode.Created, assignTl.StatusCode);
        var assignAnA = await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 60 });
        Assert.Equal(HttpStatusCode.Created, assignAnA.StatusCode);

        // PRJ-03: overlapping PM rejected (409)
        var overlapPm = await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = pm2.Id, role = "PM", startOn = "2026-02-01" });
        Assert.Equal(HttpStatusCode.Conflict, overlapPm.StatusCode);

        // PRJ-04: invalid interval (before project start) rejected (400)
        var badInterval = await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = pm2.Id, role = "Member", startOn = "2025-12-01" });
        Assert.Equal(HttpStatusCode.BadRequest, badInterval.StatusCode);

        // PRJ-05: multi-project allowed when total allocation <= 100%
        var assignAnB = await hrbp.PostAsJsonAsync($"/api/v1/projects/{pB.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-01-15", allocationPercent = 40 });
        Assert.Equal(HttpStatusCode.Created, assignAnB.StatusCode);

        // PRJ-06: replace PM atomically preserves history
        var replacePm = await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments/replace-role", new
        {
            role = "PM",
            newEmployeeId = pm2.Id,
            effectiveOn = "2026-03-01",
            reason = "PM1 rotated"
        });
        Assert.Equal(HttpStatusCode.OK, replacePm.StatusCode);
        var detail = (await hrbp.GetFromJsonAsync<ProjectDetailDto>($"/api/v1/projects/{pA.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(2, detail.Assignments.Count(a => a.Role == ProjectRole.PM));
        var oldPmAssign = detail.Assignments.First(a => a.EmployeeId == pm1.Id);
        Assert.Equal(new DateOnly(2026, 2, 28), oldPmAssign.EndOn);

        // PRJ-07: close project ends open assignments & preserves history
        var closeReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/projects/{pA.Id}/close")
        {
            Content = JsonContent.Create(new { endOn = "2026-04-30", reason = "Completed delivery" })
        };
        closeReq.Headers.TryAddWithoutValidation("If-Match", $"\"{detail.Project.RowVersion}\"");
        var closeResp = await hrbp.SendAsync(closeReq);
        Assert.Equal(HttpStatusCode.OK, closeResp.StatusCode);
        var closedDetail = (await hrbp.GetFromJsonAsync<ProjectDetailDto>($"/api/v1/projects/{pA.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(ProjectStatus.Closed, closedDetail.Project.Status);
        Assert.All(closedDetail.Assignments, a => Assert.NotNull(a.EndOn));
    }

    [Fact]
    public async Task MEN_08_To_11_MentorMustBeRegisteredFirstAndRespectCapacity()
    {
        await _factory.ResetDatabaseAsync();
        _factory.Clock.TodayVn = new DateOnly(2026, 2, 1);
        await _factory.SeedUserAsync("HRBP1", "HRBP", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        var (mentor, _) = await _factory.SeedUserAsync("MENA", "Mentor A", "ma@talenthub.test", Pwd, RolesMask.Employee);
        var (e1, _) = await _factory.SeedUserAsync("E1", "Emp 1", "e1@talenthub.test", Pwd, RolesMask.Employee);
        var (e2, _) = await _factory.SeedUserAsync("E2", "Emp 2", "e2@talenthub.test", Pwd, RolesMask.Employee);
        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);
        var (empClient, _) = await _factory.CreateAuthenticatedClientAsync("e1@talenthub.test", Pwd);

        // MEN-08: chưa đăng ký làm Mentor -> không được phân công
        var notReg = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = mentor.Id, menteeId = e1.Id, startOn = "2026-01-01", reason = "x" });
        Assert.Equal(HttpStatusCode.Conflict, notReg.StatusCode);
        Assert.Contains("MENTOR_NOT_REGISTERED", await notReg.Content.ReadAsStringAsync());

        // MEN-09: chỉ HRBP được đăng ký Mentor; đăng ký trùng bị chặn
        var forbidden = await empClient.PostAsJsonAsync("/api/v1/mentors", new { employeeId = e1.Id, focusArea = "Technical", expertise = "x", maxMentees = 1 });
        Assert.Equal(HttpStatusCode.Forbidden, forbidden.StatusCode);
        await hrbp.RegisterMentorAsync(mentor.Id, maxMentees: 1, focusArea: "Leadership");
        var dup = await hrbp.PostAsJsonAsync("/api/v1/mentors", new { employeeId = mentor.Id, focusArea = "Technical", expertise = "x", maxMentees = 2 });
        Assert.Equal(HttpStatusCode.Conflict, dup.StatusCode);

        var created = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = mentor.Id, menteeId = e1.Id, startOn = "2026-01-01", reason = "Leadership" });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var dto = (await created.Content.ReadFromJsonAsync<MentorAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(MentorFocusArea.Leadership, dto.MentorFocusArea);

        // MEN-10: vượt số Mentee tối đa
        var full = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new { mentorId = mentor.Id, menteeId = e2.Id, startOn = "2026-01-15", reason = "y" });
        Assert.Equal(HttpStatusCode.Conflict, full.StatusCode);
        Assert.Contains("MENTOR_AT_CAPACITY", await full.Content.ReadAsStringAsync());

        // MEN-11: không thể ngừng Mentor khi còn Mentee đang hướng dẫn
        var list = (await (await hrbp.GetAsync("/api/v1/mentors")).Content.ReadFromJsonAsync<PagedResult<MentorProfileDto>>(TalentHubWebFactory.JsonOptions))!;
        var profile = Assert.Single(list.Items);
        Assert.Equal(1, profile.ActiveMenteeCount);
        var deact = new HttpRequestMessage(HttpMethod.Put, $"/api/v1/mentors/{profile.Id}")
        {
            Content = JsonContent.Create(new { focusArea = "Leadership", expertise = profile.Expertise, maxMentees = 1, isActive = false })
        };
        deact.Headers.TryAddWithoutValidation("If-Match", $"\"{profile.RowVersion}\"");
        var deactResp = await hrbp.SendAsync(deact);
        Assert.Equal(HttpStatusCode.Conflict, deactResp.StatusCode);
        Assert.Contains("MENTOR_HAS_ACTIVE_MENTEES", await deactResp.Content.ReadAsStringAsync());
        Assert.Equal(e1.Id, Assert.Single(profile.ActiveMentees).EmployeeId);

        // MEN-12: xem nhanh ai có / chưa có Mentor
        var cov = (await (await hrbp.GetAsync("/api/v1/mentors/coverage")).Content.ReadFromJsonAsync<MentorCoverageDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(1, cov.WithMentor);
        Assert.Equal(cov.ActiveEmployees - 1, cov.WithoutMentor);
        Assert.Equal(mentor.Id, cov.Employees.Items.Single(i => i.EmployeeId == e1.Id).MentorId);
        var without = (await (await hrbp.GetAsync("/api/v1/mentors/coverage?withoutMentorOnly=true")).Content.ReadFromJsonAsync<MentorCoverageDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.DoesNotContain(without.Employees.Items, i => i.EmployeeId == e1.Id);
        Assert.Contains(without.Employees.Items, i => i.EmployeeId == e2.Id);
        Assert.Equal(HttpStatusCode.Forbidden, (await empClient.GetAsync("/api/v1/mentors/coverage")).StatusCode);

        // Nhân sự thường không xem được danh sách Mentor toàn tổ chức; chỉ thấy Mentee của chính mình.
        Assert.Equal(HttpStatusCode.Forbidden, (await empClient.GetAsync("/api/v1/mentors")).StatusCode);
        Assert.Empty((await empClient.GetFromJsonAsync<List<MyMenteeRowDto>>("/api/v1/mentor-assignments/my-mentees", TalentHubWebFactory.JsonOptions))!);
        var (mentorClient, _) = await _factory.CreateAuthenticatedClientAsync("ma@talenthub.test", Pwd);
        var mine = (await mentorClient.GetFromJsonAsync<List<MyMenteeRowDto>>("/api/v1/mentor-assignments/my-mentees", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(e1.Id, Assert.Single(mine).EmployeeId);
        Assert.Equal("NoGoal", mine[0].Status);
    }

    [Fact]
    public async Task MEN_01_To_07_MentoringSelfOverlapCycleReplaceAndInactive()
    {
        await _factory.ResetDatabaseAsync();
        await _factory.SeedUserAsync("HRBP1", "HRBP", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        var (mentorA, _) = await _factory.SeedUserAsync("MENA", "Mentor A", "ma@talenthub.test", Pwd, RolesMask.Employee);
        var (mentorB, _) = await _factory.SeedUserAsync("MENB", "Mentor B", "mb@talenthub.test", Pwd, RolesMask.Employee);
        var (an, _) = await _factory.SeedUserAsync("AN1", "Nguyen Van An", "an@talenthub.test", Pwd, RolesMask.Employee);
        var (inactiveEmp, _) = await _factory.SeedUserAsync("INACT", "Inactive Mentor", "inact@talenthub.test", Pwd, RolesMask.Employee, active: false);

        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);

        await hrbp.RegisterMentorAsync(mentorA.Id);
        await hrbp.RegisterMentorAsync(mentorB.Id);
        await hrbp.RegisterMentorAsync(an.Id);

        // MEN-02: self rejected
        var selfResp = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new
        {
            mentorId = mentorA.Id, menteeId = mentorA.Id, startOn = "2026-01-01", reason = "Self"
        });
        Assert.Equal(HttpStatusCode.BadRequest, selfResp.StatusCode);

        // MEN-07: inactive mentor rejected
        var inactResp = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new
        {
            mentorId = inactiveEmp.Id, menteeId = an.Id, startOn = "2026-01-01", reason = "Inactive"
        });
        Assert.Equal(HttpStatusCode.Conflict, inactResp.StatusCode);

        // MEN-01: valid mentor assignment mentorA -> an
        var m1Resp = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new
        {
            mentorId = mentorA.Id, menteeId = an.Id, startOn = "2026-01-01", reason = "Initial mentoring"
        });
        Assert.Equal(HttpStatusCode.Created, m1Resp.StatusCode);
        var m1 = (await m1Resp.Content.ReadFromJsonAsync<MentorAssignmentDto>(TalentHubWebFactory.JsonOptions))!;

        // MEN-03: overlapping mentor for same mentee rejected
        var overlapResp = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new
        {
            mentorId = mentorB.Id, menteeId = an.Id, startOn = "2026-02-01", reason = "Overlap"
        });
        Assert.Equal(HttpStatusCode.Conflict, overlapResp.StatusCode);

        // MEN-04: cycle rejected (an -> mentorA while mentorA -> an is active)
        var cycleResp = await hrbp.PostAsJsonAsync("/api/v1/mentor-assignments", new
        {
            mentorId = an.Id, menteeId = mentorA.Id, startOn = "2026-02-01", reason = "Cycle"
        });
        Assert.Equal(HttpStatusCode.Conflict, cycleResp.StatusCode);

        // MEN-05: replace mentorA with mentorB
        var repReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/mentor-assignments/{m1.Id}/replace")
        {
            Content = JsonContent.Create(new { newMentorId = mentorB.Id, effectiveOn = "2026-03-01", reason = "Rotation" })
        };
        repReq.Headers.TryAddWithoutValidation("If-Match", $"\"{m1.RowVersion}\"");
        var repResp = await hrbp.SendAsync(repReq);
        Assert.Equal(HttpStatusCode.OK, repResp.StatusCode);
        var m2 = (await repResp.Content.ReadFromJsonAsync<MentorAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(mentorB.Id, m2.MentorId);
        Assert.Equal(new DateOnly(2026, 3, 1), m2.StartOn);
    }

    [Fact]
    public async Task PRJ_ALLOC_01_HardBlockOver100AndSingleRolePerProject()
    {
        await _factory.ResetDatabaseAsync();
        _factory.Clock.TodayVn = new DateOnly(2026, 2, 1);

        await _factory.SeedUserAsync("HR02", "HRBP 2", "hr02@test.local", Pwd, RolesMask.HRBP);
        var (an, _) = await _factory.SeedUserAsync("AN02", "An 2", "an02@test.local", Pwd, RolesMask.Employee);
        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hr02@test.local", Pwd);

        var pA = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "AL-A", name = "Alloc A", startOn = "2026-01-01" })).Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;
        var pB = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "AL-B", name = "Alloc B", startOn = "2026-01-01" })).Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;

        // Invalid allocation 0 or 101 -> 400
        Assert.Equal(HttpStatusCode.BadRequest, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 0 })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 101 })).StatusCode);

        // Assign 60% in A
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = an.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 60 })).StatusCode);

        // Same project different role (TL) -> 409 PROJECT_ROLE_OVERLAP
        Assert.Equal(HttpStatusCode.Conflict, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{pA.Id}/assignments", new { employeeId = an.Id, role = "TL", startOn = "2026-01-15", allocationPercent = 20 })).StatusCode);

        // Project B 50% -> 110% total -> 409 ALLOCATION_EXCEEDS_100
        Assert.Equal(HttpStatusCode.Conflict, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{pB.Id}/assignments", new { employeeId = an.Id, role = "TL", startOn = "2026-01-15", allocationPercent = 50 })).StatusCode);

        // Project B 40% -> 100% total -> 201 Created
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{pB.Id}/assignments", new { employeeId = an.Id, role = "TL", startOn = "2026-01-15", allocationPercent = 40 })).StatusCode);

        var summary = (await hrbp.GetFromJsonAsync<EmployeeAllocationSummaryDto>($"/api/v1/employees/{an.Id}/allocation-summary", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(100, summary.CurrentTotalAllocationPercent);
        Assert.False(summary.HasUnresolvedConflicts);
    }

    [Fact]
    public async Task PRJ_ALLOC_02_ChangeAssignmentBatchTransitionAndHeadHistory()
    {
        await _factory.ResetDatabaseAsync();
        _factory.Clock.TodayVn = new DateOnly(2026, 2, 1);

        await _factory.SeedUserAsync("HR03", "HRBP 3", "hr03@test.local", Pwd, RolesMask.HRBP);
        var (head1, _) = await _factory.SeedUserAsync("HD01", "Head 1", "hd01@test.local", Pwd, RolesMask.BUHead);
        var (head2, _) = await _factory.SeedUserAsync("HD02", "Head 2", "hd02@test.local", Pwd, RolesMask.BUHead);
        var (pmOld, _) = await _factory.SeedUserAsync("PMO", "PM Old", "pmo@test.local", Pwd, RolesMask.Employee);
        var (tlPromo, _) = await _factory.SeedUserAsync("TLP", "TL Promo", "tlp@test.local", Pwd, RolesMask.Employee);
        var (memPromo, _) = await _factory.SeedUserAsync("MEMP", "Member Promo", "memp@test.local", Pwd, RolesMask.Employee);
        var (hrbp, _) = await _factory.CreateAuthenticatedClientAsync("hr03@test.local", Pwd);

        var proj = (await (await hrbp.PostAsJsonAsync("/api/v1/projects", new { code = "TR-1", name = "Transition Proj", startOn = "2026-01-01" })).Content.ReadFromJsonAsync<ProjectDto>(TalentHubWebFactory.JsonOptions))!;

        // Head assignment & validation
        Assert.Equal(HttpStatusCode.BadRequest, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/head-assignments", new { headEmployeeId = pmOld.Id, startOn = "2026-01-01" })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/head-assignments", new { headEmployeeId = head1.Id, startOn = "2026-01-01" })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/head-assignments/replace", new { newHeadEmployeeId = head2.Id, effectiveOn = "2026-02-15", reason = "BU handoff" })).StatusCode);

        var aPm = (await (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/assignments", new { employeeId = pmOld.Id, role = "PM", startOn = "2026-01-01", allocationPercent = 100 })).Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        var aTl = (await (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/assignments", new { employeeId = tlPromo.Id, role = "TL", startOn = "2026-01-01", allocationPercent = 80 })).Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        var aMem = (await (await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/assignments", new { employeeId = memPromo.Id, role = "Member", startOn = "2026-01-01", allocationPercent = 60 })).Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;

        // Change single assignment allocation 60% -> 80%
        var changeReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/project-assignments/{aMem.Id}/change")
        {
            Content = JsonContent.Create(new { newRole = "Member", newAllocationPercent = 80, effectiveOn = "2026-01-20", reason = "Increased scope" })
        };
        changeReq.Headers.TryAddWithoutValidation("If-Match", $"\"{aMem.RowVersion}\"");
        var changeResp = await hrbp.SendAsync(changeReq);
        Assert.Equal(HttpStatusCode.OK, changeResp.StatusCode);
        var aMem2 = (await changeResp.Content.ReadFromJsonAsync<ProjectAssignmentDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(80, aMem2.AllocationPercent);

        // Atomic batch transition on 2026-02-15: PM leaves + TL -> PM (100%) + Member -> TL (100%)
        var batchResp = await hrbp.PostAsJsonAsync($"/api/v1/projects/{proj.Id}/assignments/batch-transition", new
        {
            effectiveOn = "2026-02-15",
            reason = "Role promotion and PM exit",
            operations = new object[]
            {
                new { action = "End", assignmentId = aPm.Id },
                new { action = "Change", assignmentId = aTl.Id, role = "PM", allocationPercent = 100 },
                new { action = "Change", assignmentId = aMem2.Id, role = "TL", allocationPercent = 100 }
            }
        });
        Assert.Equal(HttpStatusCode.OK, batchResp.StatusCode);

        _factory.Clock.TodayVn = new DateOnly(2026, 2, 20);
        var detail = (await hrbp.GetFromJsonAsync<ProjectDetailDto>($"/api/v1/projects/{proj.Id}", TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(2, detail.HeadAssignments!.Count);
        Assert.Equal(head1.Id, detail.HeadAssignments.Last().HeadEmployeeId);
        Assert.Equal(new DateOnly(2026, 2, 14), detail.HeadAssignments.Last().EndOn);
        Assert.Equal(head2.Id, detail.HeadAssignments.First().HeadEmployeeId);
        Assert.Equal(tlPromo.FullName, detail.Project.CurrentPmName);
        Assert.Equal(memPromo.FullName, detail.Project.CurrentTlName);
    }
}

