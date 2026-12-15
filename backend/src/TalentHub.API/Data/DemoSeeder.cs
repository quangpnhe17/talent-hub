using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Data;

public static class DemoSeeder
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

    public static async Task ResetAndSeedAsync(AppDbContext db, IPasswordHasher<User> hasher, IClock clock, string demoPassword, bool resetFirst)
    {
        if (string.IsNullOrWhiteSpace(demoPassword) || demoPassword.Length < 12)
            throw new InvalidOperationException("DEMO_PASSWORD must be set and at least 12 characters long.");

        if (resetFirst)
        {
            await ClearDemoTablesAsync(db);
        }

        if (await db.Employees.AnyAsync(e => e.NormalizedEmail == "HEAD1@TALENTHUB.TEST"))
            return;

        var today = clock.TodayVn;
        var q3ObsStart = new DateOnly(2026, 7, 1);
        var q3ObsEndExcl = new DateOnly(2026, 9, 29);
        var q3SubStart = new DateOnly(2026, 9, 29);
        var q3SubEndExcl = new DateOnly(2026, 10, 15);

        var q4ObsStart = new DateOnly(2026, 9, 29);
        var q4ObsEndExcl = today > new DateOnly(2026, 12, 1) ? today.AddDays(-2) : new DateOnly(2026, 12, 5);
        var q4SubStart = q4ObsEndExcl;
        var q4SubEndExcl = q4SubStart.AddDays(25);

        Employee CreateEmp(string code, string name, string email, string title, string grade, DateOnly joined, RolesMask roles)
        {
            var e = new Employee
            {
                Code = code,
                NormalizedCode = code.ToUpperInvariant(),
                FullName = name,
                Email = email,
                NormalizedEmail = email.ToUpperInvariant(),
                Title = title,
                Grade = grade,
                JoinedOn = joined,
                Status = EmployeeStatus.Active
            };
            var u = new User
            {
                Employee = e,
                RolesMask = (int)(roles | RolesMask.Employee),
                Active = true,
                TokenVersion = 1,
                MustChangePassword = false
            };
            u.PasswordHash = hasher.HashPassword(u, demoPassword);
            db.Employees.Add(e);
            db.Users.Add(u);
            return e;
        }

        CreateEmp("EMP000", "Nguyễn Quản Trị", "sysadmin@talenthub.test", "Quản trị hệ thống", "Manager", new DateOnly(2022, 1, 5), RolesMask.SysAdmin);
        var head1 = CreateEmp("EMP001", "Trần Quốc Bảo", "head1@talenthub.test", "Trưởng phòng ban", "Head of Department", new DateOnly(2022, 1, 10), RolesMask.BUHead);
        var head2 = CreateEmp("EMP002", "Lê Hoàng Nam", "head2@talenthub.test", "Phó trưởng phòng ban", "Head of Department", new DateOnly(2022, 6, 1), RolesMask.BUHead);
        var hrbp = CreateEmp("EMP003", "Phạm Minh Châu", "hrbp@talenthub.test", "HR Business Partner", "Manager", new DateOnly(2023, 2, 1), RolesMask.HRBP);
        var pmA = CreateEmp("EMP004", "Nguyễn Đức Anh", "pmA@talenthub.test", "Project Manager", "Manager", new DateOnly(2023, 3, 15), RolesMask.Employee);
        var tlA = CreateEmp("EMP005", "Vũ Thành Công", "tlA@talenthub.test", "Tech Lead", "Lead", new DateOnly(2023, 4, 1), RolesMask.Employee);
        var pmB = CreateEmp("EMP006", "Đỗ Quỳnh Trang", "pmB@talenthub.test", "Project Manager", "Manager", new DateOnly(2023, 5, 1), RolesMask.Employee);
        var tlB = CreateEmp("EMP007", "Hoàng Tuấn Kiệt", "tlB@talenthub.test", "Tech Lead", "Lead", new DateOnly(2023, 5, 15), RolesMask.Employee);
        var mentorA = CreateEmp("EMP008", "Bùi Hải Đăng", "mentorA@talenthub.test", "Principal Engineer", "Lead", new DateOnly(2022, 8, 1), RolesMask.Employee);
        var mentorB = CreateEmp("EMP009", "Ngô Thanh Tùng", "mentorB@talenthub.test", "Staff Engineer", "Lead", new DateOnly(2022, 9, 1), RolesMask.Employee);
        var an = CreateEmp("EMP010", "Nguyễn Văn An", "an@talenthub.test", "Senior Backend Engineer", "Senior", new DateOnly(2024, 1, 15), RolesMask.Employee);
        var minh = CreateEmp("EMP011", "Trần Quang Minh", "minh@talenthub.test", "Fullstack Engineer", "Middle", new DateOnly(2024, 3, 1), RolesMask.Employee);
        var huong = CreateEmp("EMP012", "Lê Thị Hương", "huong@talenthub.test", "QA Engineer", "Middle", new DateOnly(2024, 4, 1), RolesMask.Employee);

        var grades = new[] { "Fresher", "Junior", "Middle", "Senior", "Lead" };
        var titles = new[] { "Software Engineer", "Frontend Engineer", "Backend Engineer", "QA Engineer", "DevOps Engineer" };
        var extraEmps = new List<Employee>();
        for (int i = 13; i <= 35; i++)
        {
            extraEmps.Add(CreateEmp(
                $"EMP{i:000}",
                $"Nhân sự Mẫu {i:00}",
                $"emp{i:000}@talenthub.test",
                titles[i % titles.Length],
                grades[i % grades.Length],
                new DateOnly(2024, (i % 10) + 1, 1),
                RolesMask.Employee));
        }
        var newHire = CreateEmp("EMP036", "Phan Gia Huy", "newhire@talenthub.test", "Fresher Developer", "Fresher", new DateOnly(2026, 9, 15), RolesMask.Employee);

        Project CreatePrj(string code, string name, string desc, DateOnly start)
        {
            var p = new Project { Code = code, NormalizedCode = code.ToUpperInvariant(), Name = name, Description = desc, StartOn = start, Status = ProjectStatus.Active };
            db.Projects.Add(p);
            return p;
        }

        var prjA = CreatePrj("PRJ-A", "Core Banking API", "Hệ thống thanh toán lõi thế hệ mới", new DateOnly(2025, 1, 1));
        var prjB = CreatePrj("PRJ-B", "Mobile Wallet", "Ứng dụng ví điện tử doanh nghiệp", new DateOnly(2025, 1, 1));
        var prjC = CreatePrj("PRJ-C", "Data Analytics Hub", "Nền tảng báo cáo dữ liệu vận hành", new DateOnly(2025, 1, 1));
        var prjD = CreatePrj("PRJ-D", "Cloud Migration", "Di chuyển hạ tầng lên Kubernetes", new DateOnly(2025, 1, 1));
        var prjE = CreatePrj("PRJ-E", "Internal Portal (Thiếu PM)", "Cổng thông tin nội bộ (chưa gán PM)", new DateOnly(2025, 1, 1));

        void AssignPrj(Project p, Employee e, ProjectRole role, DateOnly start, DateOnly? endExcl = null, int allocationPercent = 100)
            => db.ProjectAssignments.Add(new ProjectAssignment
            {
                Project = p, Employee = e, Role = role, StartOn = start, EndExclusive = endExcl,
                AllocationPercent = allocationPercent, NeedsAllocationReview = false
            });

        void AssignHead(Project p, Employee head, DateOnly start, DateOnly? endExcl = null)
            => db.ProjectHeadAssignments.Add(new ProjectHeadAssignment
            {
                Project = p, HeadEmployee = head, StartOn = start, EndExclusive = endExcl
            });

        // Explicit BU Head oversight per project (2 BU Heads: head1 & head2)
        AssignHead(prjA, head1, new DateOnly(2025, 1, 1));
        AssignHead(prjB, head1, new DateOnly(2025, 1, 1));
        AssignHead(prjC, head2, new DateOnly(2025, 1, 1));
        AssignHead(prjD, head2, new DateOnly(2025, 1, 1));
        AssignHead(prjE, head1, new DateOnly(2025, 1, 1));

        // Multi-project PM/TL allocations summing strictly <= 100%
        AssignPrj(prjA, pmA, ProjectRole.PM, new DateOnly(2025, 1, 1), null, 50);
        AssignPrj(prjC, pmA, ProjectRole.PM, new DateOnly(2025, 1, 1), null, 50);
        AssignPrj(prjB, pmB, ProjectRole.PM, new DateOnly(2025, 1, 1), null, 50);
        AssignPrj(prjD, pmB, ProjectRole.PM, new DateOnly(2025, 1, 1), null, 50);
        AssignPrj(prjA, tlA, ProjectRole.TL, new DateOnly(2025, 1, 1), null, 40);
        AssignPrj(prjD, tlA, ProjectRole.TL, new DateOnly(2025, 1, 1), null, 35);
        AssignPrj(prjE, tlA, ProjectRole.TL, new DateOnly(2025, 1, 1), null, 25);
        AssignPrj(prjB, tlB, ProjectRole.TL, new DateOnly(2025, 1, 1), null, 50);
        AssignPrj(prjC, tlB, ProjectRole.TL, new DateOnly(2025, 1, 1), null, 50);

        var splitDate = q3ObsStart.AddDays(60);
        // an: Q3 sequential (60d prjA + 30d prjB @ 100%), Q4 concurrent multi-project (60% prjA + 40% prjB = 100%)
        AssignPrj(prjA, an, ProjectRole.Member, q3ObsStart, splitDate, 100);
        AssignPrj(prjB, an, ProjectRole.Member, splitDate, q3ObsEndExcl, 100);
        AssignPrj(prjA, an, ProjectRole.Member, q3ObsEndExcl, null, 60);
        AssignPrj(prjB, an, ProjectRole.Member, q3ObsEndExcl, null, 40);

        // minh: Member -> allocation change mid-period (100% until q4ObsStart, then 70% prjA + 30% prjC)
        AssignPrj(prjA, minh, ProjectRole.Member, new DateOnly(2025, 1, 1), q4ObsStart, 100);
        AssignPrj(prjA, minh, ProjectRole.Member, q4ObsStart, null, 70);
        AssignPrj(prjC, minh, ProjectRole.Member, q4ObsStart, null, 30);

        AssignPrj(prjB, huong, ProjectRole.Member, new DateOnly(2025, 1, 1), null, 100);
        AssignPrj(prjE, extraEmps[^1], ProjectRole.Member, new DateOnly(2025, 1, 1), null, 100);

        var mainProjects = new[] { prjA, prjB, prjC, prjD };
        for (int i = 0; i < extraEmps.Count - 1; i++)
        {
            AssignPrj(mainProjects[i % mainProjects.Length], extraEmps[i], ProjectRole.Member, new DateOnly(2025, 1, 1), null, 100);
        }

        void AssignMentor(Employee mentor, Employee mentee, DateOnly start, DateOnly? endExcl, string reason)
            => db.MentorAssignments.Add(new MentorAssignment { Mentor = mentor, Mentee = mentee, StartOn = start, EndExclusive = endExcl, Reason = reason });

        AssignMentor(mentorA, an, new DateOnly(2025, 1, 1), null, "Định hướng Senior Backend");
        AssignMentor(mentorA, minh, new DateOnly(2025, 1, 1), new DateOnly(2026, 8, 15), "Mentoring giai đoạn 1");
        AssignMentor(mentorB, minh, new DateOnly(2026, 8, 15), null, "Chuyển đổi mentor theo chuyên môn");
        // Dual-hat mentoring (PM kiêm Mentor, TL kiêm Mentor, Mentor đồng thời là Mentee, acyclic DAG)
        AssignMentor(pmA, huong, new DateOnly(2025, 1, 1), null, "PM kiêm Mentor định hướng QA Lead");
        AssignMentor(mentorA, pmA, new DateOnly(2025, 1, 1), null, "Mentoring quản trị dự án cho PM");
        AssignMentor(mentorB, tlA, new DateOnly(2025, 1, 1), null, "Mentoring kiến trúc hệ thống cho TL");
        AssignMentor(tlA, pmB, new DateOnly(2025, 1, 1), null, "TL kiêm Mentor chia sẻ kỹ thuật cho PM");

        for (int i = 0; i < extraEmps.Count; i++)
        {
            AssignMentor(i % 2 == 0 ? mentorA : mentorB, extraEmps[i], new DateOnly(2025, 1, 1), null, "Mentoring định kỳ");
        }

        var sampleGoal = new DevelopmentGoal
        {
            Employee = an,
            CreatedBy = mentorA,
            CompetencyType = CompetencyType.Technology,
            Competency = "Event-Driven Architecture (Kafka, Outbox)",
            CurrentLevel = ProficiencyLevel.Developing,
            TargetLevel = ProficiencyLevel.Proficient,
            Title = "Thiết kế kiến trúc Event-Driven cho Core Banking",
            Description = "Chuẩn hóa outbox pattern và idempotency cho các dịch vụ thanh toán.",
            SuccessCriteria = "Tài liệu ADR được phê duyệt và triển khai thành công trên 2 service chính.",
            StartOn = new DateOnly(2026, 7, 10),
            DueOn = new DateOnly(2026, 9, 20),
            Progress = 100,
            Status = GoalStatus.Completed
        };
        db.DevelopmentGoals.Add(sampleGoal);
        db.GoalUpdates.Add(new GoalUpdate { Goal = sampleGoal, Author = an, Progress = 100, Note = "Hoàn thành tài liệu ADR và triển khai production." });
        db.Evidences.Add(new Evidence { Goal = sampleGoal, Author = an, Kind = EvidenceKind.Link, Content = "https://docs.talenthub.test/adr/event-driven-outbox" });

        await db.SaveChangesAsync();
        await MentorProfileSeed.EnsureForAssignedMentorsAsync(db);

        var q3Cycle = CreateCycleWithTemplates(db, "Đánh giá Quý 3/2026", q3ObsStart, q3ObsEndExcl, q3SubStart, q3SubEndExcl, CycleStatus.Published);
        q3Cycle.PublishedAt = new DateTime(2026, 10, 20, 9, 0, 0, DateTimeKind.Utc);
        await db.SaveChangesAsync();

        var q3Templates = await db.AssessmentTemplates.Include(t => t.Criteria).Where(t => t.CycleId == q3Cycle.Id).ToDictionaryAsync(t => t.Source);

        var boxTargets = new (int Pm, int Tl, int Mentor)[]
        {
            (2, 2, 2), (3, 3, 2), (4, 4, 2),
            (2, 2, 3), (3, 3, 3), (4, 4, 3),
            (2, 2, 4), (3, 3, 4), (4, 5, 4),
        };

        var allProjAssigns = await db.ProjectAssignments.Include(a => a.Project).Include(a => a.Employee).ToListAsync();
        var allMentorAssigns = await db.MentorAssignments.Include(m => m.Mentor).ToListAsync();

        var q3Members = new List<Employee> { an, minh, huong };
        q3Members.AddRange(extraEmps);
        q3Members.Add(newHire);

        AssessmentResult? anQ3Result = null;
        int extraIdx = 0;

        foreach (var emp in q3Members)
        {
            var obsWindow = new DateInterval(q3ObsStart, q3ObsEndExcl);
            var empInt = obsWindow.Intersect(new DateInterval(emp.JoinedOn, DateOnly.MaxValue));
            var days = empInt?.Days ?? 0;

            var participant = new CycleParticipant
            {
                CycleId = q3Cycle.Id,
                EmployeeId = emp.Id,
                EligibilityStatus = days >= 30 ? EligibilityStatus.Eligible : EligibilityStatus.Excluded,
                Reason = days < 30 ? $"Thời gian làm việc trong kỳ quan sát ({days} ngày) dưới ngưỡng tối thiểu 30 ngày" : null,
                SnapshotJson = JsonSerializer.Serialize(new { emp.Code, emp.FullName, emp.Title, emp.Grade, emp.JoinedOn }, JsonOpts)
            };
            db.CycleParticipants.Add(participant);

            if (participant.EligibilityStatus == EligibilityStatus.Excluded) continue;

            int expMentor = days;
            var menMetrics = new List<SubmittedTaskMetric>();
            foreach (var ma in allMentorAssigns.Where(m => m.MenteeId == emp.Id))
            {
                var seg = empInt!.Intersect(new DateInterval(ma.StartOn, ma.EndExclusive ?? DateOnly.MaxValue));
                if (seg is null || seg.Days <= 0) continue;

                int targetMentorScore = emp.Id == an.Id ? 4 : emp.Id == minh.Id ? 3 : boxTargets[extraIdx % 9].Mentor;
                var scoresArr = emp.Id == an.Id ? new[] { 4, 4, 3, 4, 3 } : Enumerable.Repeat(targetMentorScore, 5).ToArray();
                var score = AddSubmittedTask(db, participant, q3Templates[AssessmentSource.Mentor], AssessmentSource.Mentor, ma.MentorId, null, $"MENTOR:{ma.MentorId:N}:{seg.Start:yyyyMMdd}", seg, scoresArr, "Đánh giá tiềm năng kỳ Q3/2026.");
                menMetrics.Add(new SubmittedTaskMetric(score, seg.Days));
            }

            int expPm = 0, expTl = 0;
            var pmMetrics = new List<SubmittedTaskMetric>();
            var tlMetrics = new List<SubmittedTaskMetric>();

            foreach (var grp in allProjAssigns.Where(a => a.EmployeeId == emp.Id).GroupBy(a => a.ProjectId))
            {
                var merged = DateInterval.MergeOverlapping(
                    grp.Select(a => empInt!.Intersect(new DateInterval(a.StartOn, a.EndExclusive ?? DateOnly.MaxValue))).Where(x => x is not null).Select(x => x!));
                int projDays = merged.Sum(x => x.Days);
                if (projDays <= 0) continue;

                expPm += projDays;
                expTl += projDays;

                var target = emp.Id == minh.Id ? (4, 3, 3) : boxTargets[extraIdx % 9];

                foreach (var memSeg in merged)
                {
                    foreach (var pm in allProjAssigns.Where(a => a.ProjectId == grp.Key && a.Role == ProjectRole.PM))
                    {
                        var seg = memSeg.Intersect(new DateInterval(pm.StartOn, pm.EndExclusive ?? DateOnly.MaxValue));
                        if (seg is null || seg.Days <= 0 || pm.EmployeeId == emp.Id) continue;

                        int[] sArr = emp.Id == an.Id
                            ? (grp.Key == prjA.Id ? [4, 4, 4, 4] : [4, 3, 3, 3])
                            : Enumerable.Repeat(target.Item1, 4).ToArray();
                        var sc = AddSubmittedTask(db, participant, q3Templates[AssessmentSource.PM], AssessmentSource.PM, pm.EmployeeId, grp.Key, $"PM:{grp.Key:N}:{pm.EmployeeId:N}:{seg.Start:yyyyMMdd}", seg, sArr, "Hoàn thành tốt các hạng mục dự án.");
                        pmMetrics.Add(new SubmittedTaskMetric(sc, seg.Days));
                    }

                    foreach (var tl in allProjAssigns.Where(a => a.ProjectId == grp.Key && a.Role == ProjectRole.TL))
                    {
                        var seg = memSeg.Intersect(new DateInterval(tl.StartOn, tl.EndExclusive ?? DateOnly.MaxValue));
                        if (seg is null || seg.Days <= 0 || tl.EmployeeId == emp.Id) continue;

                        int[] sArr = emp.Id == an.Id
                            ? (grp.Key == prjA.Id ? [4, 4, 5, 4] : [4, 4, 3, 3])
                            : Enumerable.Repeat(target.Item2, 4).ToArray();
                        var sc = AddSubmittedTask(db, participant, q3Templates[AssessmentSource.TL], AssessmentSource.TL, tl.EmployeeId, grp.Key, $"TL:{grp.Key:N}:{tl.EmployeeId:N}:{seg.Start:yyyyMMdd}", seg, sArr, "Chất lượng kỹ thuật đảm bảo tiêu chuẩn.");
                        tlMetrics.Add(new SubmittedTaskMetric(sc, seg.Days));
                    }
                }
            }

            participant.ExpectedPmDays = expPm;
            participant.ExpectedTlDays = expTl;
            participant.ExpectedMentorDays = expMentor;

            var calc = ScoringCalculator.ComputeParticipant(pmMetrics, expPm, tlMetrics, expTl, menMetrics, expMentor);
            var res = new AssessmentResult
            {
                Participant = participant,
                PmScore = calc.Pm.Score,
                TlScore = calc.Tl.Score,
                MentorScore = calc.Mentor.Score,
                PmCoverage = calc.Pm.Coverage,
                TlCoverage = calc.Tl.Coverage,
                MentorCoverage = calc.Mentor.Coverage,
                RawPerformance = calc.RawPerformance,
                RawPotential = calc.RawPotential,
                FinalPerformance = calc.RawPerformance,
                FinalPotential = calc.RawPotential,
                RawBox = calc.RawBox,
                FinalBox = calc.RawBox,
                Status = AssessmentResultStatus.Approved,
                Summary = calc.IsSufficient
                    ? "Hoàn thành tốt mục tiêu kỳ Q3/2026 theo khung năng lực cấp bậc."
                    : "Chưa đủ độ phủ dữ liệu đánh giá (thiếu nguồn PM hoặc Mentor trong kỳ quan sát).",
                ApprovedById = head1.Id,
                ApprovedAt = new DateTime(2026, 10, 18, 10, 0, 0, DateTimeKind.Utc)
            };

            if (emp.Id == an.Id && res.RawPerformance.HasValue && res.RawPotential.HasValue && res.RawBox.HasValue)
            {
                var newPot = 4.0000m;
                var newBox = ScoringCalculator.ComputeBox(res.RawPerformance.Value, newPot);
                db.CalibrationLogs.Add(new CalibrationLog
                {
                    Result = res,
                    ActorId = head1.Id,
                    OldPerformance = res.RawPerformance.Value,
                    NewPerformance = res.RawPerformance.Value,
                    OldPotential = res.RawPotential.Value,
                    NewPotential = newPot,
                    OldBox = res.RawBox.Value,
                    NewBox = newBox,
                    Reason = "An đã chủ động dẫn dắt kiến trúc Event-Driven trên cả 2 dự án PRJ-A và PRJ-B, thể hiện tiềm năng lãnh đạo kỹ thuật rõ rệt."
                });
                res.FinalPotential = newPot;
                res.FinalBox = newBox;
                res.Summary = "Hiệu suất cao ổn định ở cả 2 dự án, tiềm năng phát triển lên Tech Lead/Architect rõ rệt. Đề xuất IDP định hướng chuyên gia/dẫn dắt.";
                anQ3Result = res;
            }

            db.AssessmentResults.Add(res);
            if (emp.Id != an.Id && emp.Id != minh.Id && emp.Id != huong.Id) extraIdx++;
        }

        await db.SaveChangesAsync();

        if (anQ3Result is not null)
        {
            var idp = new DevelopmentPlan
            {
                ResultId = anQ3Result.Id,
                EmployeeId = an.Id,
                MentorId = mentorA.Id,
                Title = "IDP Q4/2026 — Lộ trình Tech Lead Backend",
                Status = DevelopmentPlanStatus.Active,
                DueOn = today.AddDays(60)
            };
            var item1 = new DevelopmentPlanItem
            {
                Plan = idp,
                CompetencyType = CompetencyType.EngineeringSkill,
                Competency = "Thiết kế kiến trúc hệ thống (system design)",
                CurrentLevel = ProficiencyLevel.Proficient,
                TargetLevel = ProficiencyLevel.Advanced,
                Title = "Chủ trì review kiến trúc cho 2 tính năng trọng yếu",
                SuccessCriteria = "2 bản thiết kế được phê duyệt không có lỗi kiến trúc nghiêm trọng",
                DueOn = today.AddDays(45),
                ConfirmedByEmployee = true
            };
            var item2 = new DevelopmentPlanItem
            {
                Plan = idp,
                CompetencyType = CompetencyType.Management,
                Competency = "Kèm cặp & phát triển thành viên (coaching)",
                CurrentLevel = ProficiencyLevel.Developing,
                TargetLevel = ProficiencyLevel.Proficient,
                Title = "Kèm cặp 1 kỹ sư Junior trong nhóm Core Banking",
                SuccessCriteria = "Mentee hoàn thành onboarding và tự chủ delivery sprint",
                DueOn = today.AddDays(60),
                ConfirmedByEmployee = true
            };
            db.DevelopmentPlans.Add(idp);
            db.DevelopmentPlanItems.AddRange(item1, item2);
            await db.SaveChangesAsync();

            db.DevelopmentGoals.AddRange(
                new DevelopmentGoal
                {
                    EmployeeId = an.Id, CreatedById = mentorA.Id, Title = item1.Title,
                    CompetencyType = item1.CompetencyType, Competency = item1.Competency, CurrentLevel = item1.CurrentLevel, TargetLevel = item1.TargetLevel,
                    Description = $"Mục tiêu từ IDP: {idp.Title}", SuccessCriteria = item1.SuccessCriteria,
                    StartOn = today.AddDays(-15), DueOn = item1.DueOn, Progress = 60, Status = GoalStatus.InProgress, PlanItemId = item1.Id
                },
                new DevelopmentGoal
                {
                    EmployeeId = an.Id, CreatedById = mentorA.Id, Title = item2.Title,
                    CompetencyType = item2.CompetencyType, Competency = item2.Competency, CurrentLevel = item2.CurrentLevel, TargetLevel = item2.TargetLevel,
                    Description = $"Mục tiêu từ IDP: {idp.Title}", SuccessCriteria = item2.SuccessCriteria,
                    StartOn = today.AddDays(-15), DueOn = item2.DueOn, Progress = 40, Status = GoalStatus.InProgress, PlanItemId = item2.Id
                });
            await db.SaveChangesAsync();
        }

        var q4Cycle = CreateCycleWithTemplates(db, "Đánh giá Quý 4/2026 (Đang mở)", q4ObsStart, q4ObsEndExcl, q4SubStart, q4SubEndExcl, CycleStatus.Open);
        await db.SaveChangesAsync();

        var q4Templates = await db.AssessmentTemplates.Include(t => t.Criteria).Where(t => t.CycleId == q4Cycle.Id).ToDictionaryAsync(t => t.Source);
        var q4ObsWindow = new DateInterval(q4ObsStart, q4ObsEndExcl);
        var q4DemoEmps = new[] { an, minh, huong };

        foreach (var emp in q4DemoEmps)
        {
            var empInt = q4ObsWindow.Intersect(new DateInterval(emp.JoinedOn, DateOnly.MaxValue));
            if (empInt is null || empInt.Days < 30) continue;

            var p = new CycleParticipant
            {
                CycleId = q4Cycle.Id,
                EmployeeId = emp.Id,
                EligibilityStatus = EligibilityStatus.Eligible,
                ExpectedMentorDays = empInt.Days,
                SnapshotJson = JsonSerializer.Serialize(new { emp.Code, emp.FullName, emp.Title, emp.Grade, emp.JoinedOn }, JsonOpts)
            };
            db.CycleParticipants.Add(p);

            foreach (var ma in allMentorAssigns.Where(m => m.MenteeId == emp.Id))
            {
                var seg = empInt.Intersect(new DateInterval(ma.StartOn, ma.EndExclusive ?? DateOnly.MaxValue));
                if (seg is null || seg.Days <= 0) continue;
                db.AssessmentTasks.Add(new AssessmentTask
                {
                    Participant = p, EvaluatorId = ma.MentorId, TemplateId = q4Templates[AssessmentSource.Mentor].Id,
                    Source = AssessmentSource.Mentor, AssignmentKey = $"MENTOR:{ma.MentorId:N}:{seg.Start:yyyyMMdd}",
                    ObservedDays = seg.Days, EffectiveStartOn = seg.Start, EffectiveEndExclusive = seg.EndExclusive, Status = AssessmentTaskStatus.Pending
                });
            }

            int expPm = 0, expTl = 0;
            foreach (var grp in allProjAssigns.Where(a => a.EmployeeId == emp.Id).GroupBy(a => a.ProjectId))
            {
                var merged = DateInterval.MergeOverlapping(
                    grp.Select(a => empInt.Intersect(new DateInterval(a.StartOn, a.EndExclusive ?? DateOnly.MaxValue))).Where(x => x is not null).Select(x => x!));
                int projDays = merged.Sum(x => x.Days);
                if (projDays <= 0) continue;
                expPm += projDays;
                expTl += projDays;

                foreach (var memSeg in merged)
                {
                    foreach (var pm in allProjAssigns.Where(a => a.ProjectId == grp.Key && a.Role == ProjectRole.PM))
                    {
                        var seg = memSeg.Intersect(new DateInterval(pm.StartOn, pm.EndExclusive ?? DateOnly.MaxValue));
                        if (seg is null || seg.Days <= 0 || pm.EmployeeId == emp.Id) continue;
                        db.AssessmentTasks.Add(new AssessmentTask
                        {
                            Participant = p, EvaluatorId = pm.EmployeeId, TemplateId = q4Templates[AssessmentSource.PM].Id,
                            Source = AssessmentSource.PM, ProjectId = grp.Key, AssignmentKey = $"PM:{grp.Key:N}:{pm.EmployeeId:N}:{seg.Start:yyyyMMdd}",
                            ObservedDays = seg.Days, EffectiveStartOn = seg.Start, EffectiveEndExclusive = seg.EndExclusive, Status = AssessmentTaskStatus.Pending
                        });
                    }
                    foreach (var tl in allProjAssigns.Where(a => a.ProjectId == grp.Key && a.Role == ProjectRole.TL))
                    {
                        var seg = memSeg.Intersect(new DateInterval(tl.StartOn, tl.EndExclusive ?? DateOnly.MaxValue));
                        if (seg is null || seg.Days <= 0 || tl.EmployeeId == emp.Id) continue;
                        db.AssessmentTasks.Add(new AssessmentTask
                        {
                            Participant = p, EvaluatorId = tl.EmployeeId, TemplateId = q4Templates[AssessmentSource.TL].Id,
                            Source = AssessmentSource.TL, ProjectId = grp.Key, AssignmentKey = $"TL:{grp.Key:N}:{tl.EmployeeId:N}:{seg.Start:yyyyMMdd}",
                            ObservedDays = seg.Days, EffectiveStartOn = seg.Start, EffectiveEndExclusive = seg.EndExclusive, Status = AssessmentTaskStatus.Pending
                        });
                    }
                }
            }
            p.ExpectedPmDays = expPm;
            p.ExpectedTlDays = expTl;

            db.AssessmentTasks.Add(new AssessmentTask
            {
                Participant = p, EvaluatorId = emp.Id, TemplateId = q4Templates[AssessmentSource.Self].Id,
                Source = AssessmentSource.Self, AssignmentKey = $"SELF:{emp.Id:N}",
                ObservedDays = empInt.Days, EffectiveStartOn = empInt.Start, EffectiveEndExclusive = empInt.EndExclusive, Status = AssessmentTaskStatus.Pending
            });
        }

        await db.SaveChangesAsync();
    }

    internal static async Task ClearDemoTablesAsync(AppDbContext db)
    {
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
    }

    private static AssessmentCycle CreateCycleWithTemplates(
        AppDbContext db, string name, DateOnly obsStart, DateOnly obsEndExcl, DateOnly subStart, DateOnly subEndExcl, CycleStatus status)
    {
        var cycle = new AssessmentCycle
        {
            Name = name, ObservationStart = obsStart, ObservationEndExclusive = obsEndExcl,
            SubmissionStart = subStart, SubmissionEndExclusive = subEndExcl, Status = status,
            ScoringVersion = 1
        };
        db.AssessmentCycles.Add(cycle);

        foreach (var source in new[] { AssessmentSource.PM, AssessmentSource.TL, AssessmentSource.Mentor, AssessmentSource.Self })
        {
            var tpl = new AssessmentTemplate { Cycle = cycle, Source = source, Version = 1 };
            db.AssessmentTemplates.Add(tpl);
            foreach (var def in DefaultTemplates.GetForSource(source))
            {
                db.AssessmentCriteria.Add(new AssessmentCriterion
                {
                    Template = tpl, Code = def.Code, Label = def.Label, Weight = def.Weight,
                    DisplayOrder = def.DisplayOrder, RubricJson = DefaultTemplates.SerializeRubric(def.Anchors)
                });
            }
        }
        return cycle;
    }

    private static decimal AddSubmittedTask(
        AppDbContext db,
        CycleParticipant participant,
        AssessmentTemplate template,
        AssessmentSource source,
        Guid evaluatorId,
        Guid? projectId,
        string key,
        DateInterval seg,
        int[] scores,
        string comment)
    {
        var task = new AssessmentTask
        {
            Participant = participant,
            EvaluatorId = evaluatorId,
            TemplateId = template.Id,
            Source = source,
            ProjectId = projectId,
            AssignmentKey = key,
            ObservedDays = seg.Days,
            EffectiveStartOn = seg.Start,
            EffectiveEndExclusive = seg.EndExclusive,
            Status = AssessmentTaskStatus.Submitted
        };
        var resp = new AssessmentResponse { Task = task, Comment = comment, SubmittedAt = new DateTime(2026, 10, 10, 8, 0, 0, DateTimeKind.Utc) };
        db.AssessmentTasks.Add(task);
        db.AssessmentResponses.Add(resp);

        var orderedCrit = template.Criteria.OrderBy(c => c.DisplayOrder).ToList();
        var pairs = new List<(int, decimal)>();
        for (int i = 0; i < orderedCrit.Count; i++)
        {
            var s = scores[i];
            pairs.Add((s, orderedCrit[i].Weight));
            db.AssessmentScores.Add(new AssessmentScore
            {
                Response = resp,
                CriterionId = orderedCrit[i].Id,
                Score = s,
                Comment = (s == 1 || s == 5) ? "Minh chứng cụ thể cho điểm biên trong kỳ quan sát." : "Đạt chuẩn đánh giá."
            });
        }
        return ScoringCalculator.ComputeTaskScore(pairs);
    }
}

