using Microsoft.AspNetCore.Identity;
using TalentHub.API.Models;

namespace TalentHub.API.Data;

internal sealed partial class Demo2026Seeder
{
    private sealed record Person(string Name, string EmailAlias, string Title, string Grade);

    private static readonly Person[] People =
    [
        new("Võ Thanh Bình", "sysadmin", "Quản trị hệ thống", "Senior"),
        new("Trần Quốc Bảo", "head1", "Giám đốc đơn vị", "Director"),
        new("Lê Hoàng Nam", "head2", "Phó giám đốc đơn vị", "Director"),
        new("Phạm Minh Châu", "hrbp1", "HR Business Partner", "Senior"),
        new("Hồ Thảo Nguyên", "hrbp2", "HR Business Partner", "Middle"),
        new("Nguyễn Đức Anh", "ducanh", "Quản lý dự án", "Senior"),
        new("Đỗ Quỳnh Trang", "quynhtrang", "Quản lý dự án", "Senior"),
        new("Phan Tuấn Vũ", "tuanvu", "Quản lý dự án", "Senior"),
        new("Đặng Ngọc Hà", "ngocha", "Quản lý dự án", "Senior"),
        new("Trịnh Việt Khang", "vietkhang", "Quản lý dự án", "Senior"),
        new("Vũ Thành Công", "thanhcong", "Kỹ sư Backend", "Lead"),
        new("Hoàng Tuấn Kiệt", "tuankiet", "Kỹ sư Fullstack", "Lead"),
        new("Bùi Hải Đăng", "haidang", "Kiến trúc sư tích hợp", "Lead"),
        new("Ngô Thanh Tùng", "thanhtung", "Kỹ sư Frontend", "Lead"),
        new("Mai Thùy Dương", "thuyduong", "Kỹ sư kiểm thử", "Lead"),
        new("Lý Gia Phúc", "giaphuc", "Kỹ sư Fullstack", "Senior"),
        new("Võ Đình Khôi", "dinhkhoi", "Kỹ sư DevOps", "Senior"),
        new("Đinh Bảo Linh", "baolinh", "Kỹ sư dữ liệu", "Senior"),
        new("Huỳnh Quốc Huy", "quochuy", "Kỹ sư Backend", "Senior"),
        new("Phạm Yến Nhi", "yennhi", "Chuyên viên phân tích nghiệp vụ", "Senior"),
        new("Đào Mạnh Duy", "manhduy", "Kỹ sư Fullstack", "Senior"),
        new("Trần Quang Minh", "quangminh", "Kỹ sư Backend", "Middle"),
        new("Nguyễn Hoài An", "hoaian", "Kỹ sư Backend", "Junior"),
        new("Lê Thị Hương", "thihuong", "Kỹ sư kiểm thử", "Middle"),
        new("Đoàn Hữu Nghĩa", "huunghia", "Kỹ sư Frontend", "Junior"),
        new("Nguyễn Trà My", "tramy", "Chuyên viên phân tích nghiệp vụ", "Middle"),
        new("Cao Hồng Phúc", "hongphuc", "Kỹ sư Backend", "Middle"),
        new("Võ Nhật Vy", "nhatvy", "Kỹ sư kiểm thử", "Junior"),
        new("Đặng Gia Hân", "giahan", "Kỹ sư Backend", "Junior"),
        new("Lương Khánh Duy", "khanhduy", "Kỹ sư Fullstack", "Middle"),
        new("Phan Đức Long", "duclong", "Kỹ sư DevOps", "Junior"),
        new("Nguyễn Mỹ Duyên", "myduyen", "Kỹ sư kiểm thử", "Middle"),
        new("Trương Xuân Vinh", "xuanvinh", "Kỹ sư Backend", "Senior"),
        new("Hà Ngọc Anh", "ngocanh", "Kỹ sư Frontend", "Junior"),
        new("Lâm Bích Ngọc", "bichngoc", "Chuyên viên phân tích nghiệp vụ", "Middle"),
        new("Đinh Quang Hòa", "quanghoa", "Kỹ sư Backend", "Middle"),
        new("Hồ Kim Chi", "kimchi", "Kỹ sư kiểm thử", "Senior"),
        new("Nguyễn Chí Thành", "chithanh", "Kỹ sư DevOps", "Middle"),
        new("Phạm Lê Phương", "lephuong", "Kỹ sư Frontend", "Middle"),
        new("Bùi Minh Đức", "minhduc", "Kỹ sư Fullstack", "Junior"),
        new("Trần Tú Uyên", "tuuyen", "Chuyên viên phân tích nghiệp vụ", "Junior"),
        new("Lê Hữu Toàn", "huutoan", "Kỹ sư Backend", "Senior"),
        new("Nguyễn Tường Vi", "tuongvi", "Kỹ sư kiểm thử", "Junior"),
        new("Vương Anh Khoa", "anhkhoa", "Kỹ sư Fullstack", "Middle"),
        new("Dương Thanh Trúc", "thanhtruc", "Kỹ sư Frontend", "Junior"),
        new("Lê Phương Thảo", "phuongthao", "Kỹ sư Frontend", "Fresher"),
        new("Phan Gia Huy", "giahuy", "Kỹ sư Backend", "Fresher"),
        new("Ngô Đức Thiện", "ducthien", "Kỹ sư DevOps", "Middle"),
        new("Trần Thu Giang", "thugiang", "Kỹ sư kiểm thử", "Junior"),
        new("Hoàng Minh Tâm", "minhtam", "Chuyên viên phân tích nghiệp vụ", "Junior"),
        new("Vũ Hà Phương", "haphuong", "Kỹ sư Fullstack", "Junior"),
        new("Tạ Trung Hiếu", "trunghieu", "Kỹ sư dữ liệu", "Middle"),
        new("Huỳnh Lan Anh", "lananh", "Kỹ sư kiểm thử", "Fresher"),
        new("Lê Bảo Khánh", "baokhanh", "Kỹ sư Frontend", "Fresher"),
        new("Nguyễn Hữu Tín", "huutin", "Kỹ sư Backend", "Intern"),
        new("Trần Ánh Dương", "anhduong", "Kỹ sư DevOps", "Junior"),
        new("Võ Quỳnh Mai", "quynhmai", "Chuyên viên phân tích nghiệp vụ", "Junior"),
        new("Phạm Đăng Khoa", "dangkhoa", "Kỹ sư Backend", "Fresher"),
        new("Lưu Khánh Linh", "khanhlinh", "Kỹ sư kiểm thử", "Intern"),
        new("Đỗ Hải Yến", "haiyen", "Kỹ sư Frontend", "Fresher")
    ];

    private async Task<Employee[]> SeedOrganisationAsync(string password)
    {
        DateOnly[] hireDates = [
            Day(4, 8), Day(4, 20), Day(5, 4), Day(5, 18), Day(6, 15),
            Day(7, 6), Day(7, 20), Day(8, 3), Day(8, 17), Day(9, 14), Day(9, 21),
            Day(10, 5), Day(10, 19), Day(11, 9), Day(12, 7)];
        var hasher = services.GetRequiredService<IPasswordHasher<User>>();
        var people = People.Select((person, i) =>
        {
            var email = $"{person.EmailAlias}@dev8.example.test";
            var code = $"DEV8-{i:000}";
            var joined = i < 45
                ? new DateOnly(i < 15 ? 2022 + i % 3 : 2024 + i % 2, 1 + i * 7 % 12, 1 + i * 11 % 27)
                : hireDates[i - 45];
            var employee = new Employee
            {
                Code = code, NormalizedCode = code, FullName = person.Name, Email = email,
                NormalizedEmail = email.ToUpperInvariant(), Title = person.Title, Grade = person.Grade,
                JoinedOn = joined, CreatedAt = Stamp(joined)
            };
            var user = new User
            {
                Employee = employee, Active = true, TokenVersion = 1, CreatedAt = Stamp(joined),
                RolesMask = (int)(RolesMask.Employee | (i switch
                {
                    0 => RolesMask.SysAdmin, 1 or 2 => RolesMask.BUHead, 3 or 4 => RolesMask.HRBP,
                    _ => RolesMask.None
                }))
            };
            user.PasswordHash = hasher.HashPassword(user, password);
            _db.Users.Add(user);
            return employee;
        }).ToArray();

        Project[] projects = [
            Project("ERP", "ERP Portal", "Đối soát chi phí, phân quyền theo phòng ban và khóa sổ tháng.", new(2025, 10, 6), null, ProjectType.Internal),
            Project("DOC", "Document Workflow", "Số hóa luồng duyệt hợp đồng, lưu vết phiên bản và nhắc hạn ký.", new(2025, 11, 17), null, ProjectType.Internal),
            Project("BNK", "Banking Gateway", "Định tuyến giao dịch, chống gửi lặp và đối soát cuối ngày.", Day(1, 5), null, ProjectType.Client),
            Project("LRN", "Smart Learning", "Bàn giao nền tảng học nội bộ, đồng bộ điểm và chứng nhận.", Day(1), Day(9, 26), ProjectType.Internal),
            Project("SUP", "Customer Support Platform", "Phân tuyến ticket, cảnh báo SLA và chuẩn hóa bàn giao ca trực.", Day(2, 2), null, ProjectType.Client),
            Project("MFG", "Manufacturing Dashboard", "Theo dõi dừng máy, sản lượng và sai lệch theo ca sản xuất.", Day(4, 13), null, ProjectType.Client),
            Project("COM", "E-commerce Platform", "Thử nghiệm luồng hoàn tiền, khuyến mại và đối soát tồn kho.", Day(7, 6), Day(9, 30), ProjectType.Client),
            Project("DAT", "Data Integration Hub", "Đồng bộ danh mục đối tác, theo dõi độ trễ và phát lại bản ghi lỗi.", Day(11, 23), null, ProjectType.Internal)
        ];
        _db.Projects.AddRange(projects);

        void Work(int employee, int project, ProjectRole role, int allocation = 100, DateOnly? start = null, DateOnly? end = null)
        {
            var p = projects[project];
            var starts = new[] { start ?? Day(1), p.StartOn, people[employee].JoinedOn }.Max();
            var ends = end ?? p.EndExclusive;
            _db.ProjectAssignments.Add(new()
            {
                Employee = people[employee], Project = p, Role = role, StartOn = starts,
                EndExclusive = ends, AllocationPercent = allocation, CreatedAt = Stamp(starts)
            });
        }

        for (var p = 0; p < projects.Length; p++)
        {
            var project = projects[p];
            var head = p is 0 or 1 or 3 or 5 ? 1 : 2;
            Head(project, people[head], project.StartOn, p == 0 ? Day(10) : project.EndExclusive);
        }
        Head(projects[0], people[2], Day(10), null);

        Work(5, 0, ProjectRole.PM, end: Day(10));
        Work(5, 5, ProjectRole.Member, start: Day(10));
        Work(8, 3, ProjectRole.PM);
        Work(8, 0, ProjectRole.PM, start: Day(10));
        Work(6, 1, ProjectRole.PM, 65);
        Work(6, 5, ProjectRole.PM, 35);
        Work(7, 2, ProjectRole.PM);
        Work(9, 4, ProjectRole.PM, 55);
        Work(9, 6, ProjectRole.PM, 45);
        Work(12, 7, ProjectRole.PM, 25);

        Work(10, 0, ProjectRole.TL, end: Day(8, 17));
        Work(21, 0, ProjectRole.Member, end: Day(8, 17));
        Work(21, 0, ProjectRole.TL, start: Day(8, 17));
        Work(10, 1, ProjectRole.Member, start: Day(8, 17));
        Work(11, 1, ProjectRole.TL);
        Work(12, 2, ProjectRole.TL, 65, end: Day(11, 23));
        Work(12, 0, ProjectRole.Member, 35);
        Work(12, 2, ProjectRole.TL, 40, start: Day(11, 23));
        Work(13, 3, ProjectRole.TL);
        Work(13, 4, ProjectRole.Member, start: Day(10));
        Work(14, 4, ProjectRole.TL, end: Day(10));
        Work(14, 1, ProjectRole.Member, start: Day(10));
        Work(20, 4, ProjectRole.TL, start: Day(10));
        Work(20, 3, ProjectRole.Member);
        Work(15, 5, ProjectRole.TL);
        Work(16, 6, ProjectRole.TL);
        Work(16, 2, ProjectRole.Member, start: Day(10));
        Work(17, 7, ProjectRole.TL, 75);
        Work(17, 2, ProjectRole.Member, 100, end: Day(11, 23));
        Work(17, 2, ProjectRole.Member, 25, start: Day(11, 23));
        Work(18, 2, ProjectRole.Member);
        Work(19, 1, ProjectRole.Member);
        Work(22, 0, ProjectRole.Member);
        Work(23, 0, ProjectRole.Member, 80, end: Day(7));
        Work(23, 2, ProjectRole.Member, 20, end: Day(7));
        Work(23, 0, ProjectRole.Member, 60, start: Day(7));
        Work(23, 2, ProjectRole.Member, 40, start: Day(7));
        Work(24, 0, ProjectRole.Member, 85);
        Work(25, 1, ProjectRole.Member);
        Work(26, 2, ProjectRole.Member);
        Work(27, 4, ProjectRole.Member);
        Work(28, 2, ProjectRole.Member);
        Work(29, 0, ProjectRole.Member, end: Day(7, 6));
        Work(29, 6, ProjectRole.Member, start: Day(7, 6));
        Work(29, 5, ProjectRole.Member, start: Day(10, 12));
        Work(30, 2, ProjectRole.Member, end: Day(7, 10));
        Work(30, 2, ProjectRole.Member, start: Day(9, 21));
        Work(31, 4, ProjectRole.Member);
        Work(32, 2, ProjectRole.Member);
        Work(33, 4, ProjectRole.Member, 90);
        for (var i = 34; i < people.Length; i++)
        {
            var p = i switch
            {
                35 or 40 or 44 => 3,
                43 or 45 or 47 or 49 or 50 or 55 => 5,
                51 or 52 => 6,
                57 or 59 => 7,
                _ => (i - 34) % 3
            };
            Work(i, p, ProjectRole.Member, i % 4 == 0 ? 85 : 100,
                end: i == 43 ? Day(7) : null);
            if (p is 3 or 6 && i != 44)
                Work(i, p == 3 ? 4 : 5, ProjectRole.Member, start: Day(10));
        }

        void Mentor(int mentor, int mentee, string reason, DateOnly? start = null, DateOnly? end = null)
        {
            var starts = new[] { start ?? Day(1), people[mentor].JoinedOn, people[mentee].JoinedOn }.Max();
            _db.MentorAssignments.Add(new()
            {
                Mentor = people[mentor], Mentee = people[mentee], StartOn = starts, EndExclusive = end,
                Reason = reason, EndReason = end.HasValue ? "Bàn giao lộ trình hoặc kết thúc đợt hướng dẫn." : null,
                CreatedAt = Stamp(starts)
            });
        }

        Mentor(18, 5, "Trao đổi cách kiểm soát việc cắt chuyển và phương án quay lui.");
        Mentor(19, 6, "Rà soát cách thống nhất phạm vi nghiệm thu với khách hàng.");
        for (var i = 7; i <= 17; i++)
        {
            var mentor = i switch { 7 or 8 or 9 => 11, 10 => 12, 11 => 19, 12 => 1, 13 or 14 => 5, 15 or 16 => 6, _ => 7 };
            Mentor(mentor, i, "Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint.");
        }
        Mentor(12, 18, "Xây dựng bài diễn tập lỗi bù trừ cho nhóm tích hợp.");
        Mentor(18, 19, "Đối chiếu nghiệp vụ ký số với nhật ký thay đổi.");
        Mentor(11, 20, "Tập phân tích tồn đọng ticket trước khi tiếp nhận nhóm.");
        Mentor(10, 21, "Chuẩn bị chuyển giao review kỹ thuật cho nhóm ERP.");
        Mentor(10, 22, "Tách kiểm thử tích hợp khỏi dữ liệu đối soát của sprint.");
        Mentor(5, 23, "Điều phối UAT ERP và phân tích lỗi đối soát giữa hai nhóm.");
        Mentor(13, 24, "Review cách thiết kế biểu mẫu để tái sử dụng giữa các nhóm.");
        Mentor(14, 25, "Chuyển điều kiện phê duyệt thành kịch bản kiểm thử.");
        Mentor(18, 26, "Đọc log và truy dấu giao dịch theo mã tương quan.");
        Mentor(15, 27, "Phân loại lỗi giao diện và lỗi đồng bộ trong báo cáo kiểm thử.");
        Mentor(16, 28, "Viết kịch bản giám sát độ trễ.", end: Day(8, 15));
        Mentor(17, 28, "Chuyển sang theo dõi chất lượng dữ liệu và chuẩn bị kịch bản phát lại.", Day(8, 15));
        Mentor(17, 29, "Kiểm tra dữ liệu hoàn tiền trước khi bàn giao mỗi sprint.");
        Mentor(16, 30, "Diễn tập truy vết lỗi cấu hình trong môi trường staging.");
        Mentor(19, 31, "Đối chiếu điều kiện SLA với các mốc chuyển trạng thái.");
        Mentor(18, 32, "Diễn tập phục hồi khi giao dịch bị gửi lại.");
        Mentor(13, 33, "Chia nhỏ công việc UI và tự kiểm tra trạng thái lỗi trước khi giao.");
        int[] mentors = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
        var topics = new[] { "Chuẩn hóa bước tái hiện lỗi trước khi đưa vào sprint.",
            "Luyện trình bày lựa chọn kỹ thuật trong buổi bàn giao.", "Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm thu.",
            "Rà soát kết quả staging và ghi lại bước khôi phục.", "Chuẩn bị walkthrough cho phần việc đầu tiên phụ trách." };
        for (var i = 34; i < people.Length; i++)
        {
            if (i is 38 or 42 or 48 or 53 or 58) continue;
            Mentor(i == 55 ? 16 : mentors[(i - 34) % mentors.Length], i, topics[i % topics.Length],
                end: i switch { 43 => Day(7), 44 => Day(10), _ => null });
        }

        await _db.SaveChangesAsync(Ct);
        await MentorProfileSeed.EnsureForAssignedMentorsAsync(_db, Ct);
        _db.ChangeTracker.Clear();
        return people;
    }

    private static DateTime Stamp(DateOnly date) => date.ToDateTime(new TimeOnly(3, 0), DateTimeKind.Utc);

    private static Project Project(string code, string name, string description, DateOnly start, DateOnly? end, ProjectType type) =>
        new()
        {
            Code = $"DEV8-{code}", NormalizedCode = $"DEV8-{code}", Name = name, Description = description,
            StartOn = start, EndExclusive = end, Status = end.HasValue ? ProjectStatus.Closed : ProjectStatus.Active,
            CloseReason = end.HasValue ? "Đã nghiệm thu phạm vi bàn giao và chốt hỗ trợ chuyển tiếp." : null,
            Type = type, CreatedAt = Stamp(start)
        };

    private void Head(Project project, Employee person, DateOnly start, DateOnly? end) =>
        _db.ProjectHeadAssignments.Add(new()
        {
            Project = project, HeadEmployee = person, StartOn = start, EndExclusive = end, CreatedAt = Stamp(start)
        });
}



