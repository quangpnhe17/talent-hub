using TalentHub.API.Models;

namespace TalentHub.API.Data;

/// <summary>
/// Năng lực phát triển trong dữ liệu demo, gắn theo vai trò:
/// BA → nghiệp vụ (domain); Dev/Test/DevOps → công nghệ, framework, kỹ năng kỹ thuật; PM → mảng quản lý.
/// Hoạt động "Thực hành…" chỉ là cách để đạt năng lực, không phải mục tiêu.
/// </summary>
public static class DemoCompetencies
{
    public sealed record Entry(CompetencyType Type, string Name, ProficiencyLevel Current, ProficiencyLevel Target);

    private static Entry E(CompetencyType t, string name, ProficiencyLevel c, ProficiencyLevel g) => new(t, name, c, g);

    private const ProficiencyLevel Basic = ProficiencyLevel.Basic;
    private const ProficiencyLevel Dev = ProficiencyLevel.Developing;
    private const ProficiencyLevel Prof = ProficiencyLevel.Proficient;
    private const ProficiencyLevel Adv = ProficiencyLevel.Advanced;

    /// <summary>Theo chỉ số nhân sự trong bộ demo DEV8 (mã DEV8-0xx).</summary>
    private static readonly Dictionary<int, Entry> ByPerson = new()
    {
        [5] = E(CompetencyType.Management, "Quản lý rủi ro & kế hoạch cắt chuyển (cutover)", Dev, Prof),
        [6] = E(CompetencyType.Management, "Quản lý stakeholder & phụ thuộc giữa các nhóm", Dev, Prof),
        [10] = E(CompetencyType.Management, "Ủy quyền & phân công review kỹ thuật cho nhóm", Dev, Prof),
        [12] = E(CompetencyType.Technology, "Kafka + Outbox pattern cho tích hợp giao dịch", Prof, Adv),
        [18] = E(CompetencyType.Technology, "SQL Server – tối ưu truy vấn dữ liệu đối soát", Prof, Adv),
        [21] = E(CompetencyType.EngineeringSkill, "Thiết kế phân quyền (RBAC) & code review", Dev, Prof),
        [22] = E(CompetencyType.Technology, ".NET 8 + xUnit – kiểm thử tự động API", Basic, Dev),
        [23] = E(CompetencyType.Domain, "Nghiệp vụ đối soát ERP – Core Banking", Dev, Prof),
        [24] = E(CompetencyType.Technology, "React + TypeScript – quản lý state biểu mẫu", Basic, Dev),
        [25] = E(CompetencyType.Domain, "Nghiệp vụ ký số & ủy quyền hợp đồng", Dev, Prof),
        [26] = E(CompetencyType.Technology, "OpenTelemetry – truy vết giao dịch phân tán", Dev, Prof),
        [27] = E(CompetencyType.Technology, "Playwright – kiểm thử hồi quy tự động", Basic, Dev),
        [28] = E(CompetencyType.Technology, "RabbitMQ – giám sát & xử lý hàng đợi", Basic, Dev),
        [29] = E(CompetencyType.Domain, "Nghiệp vụ hoàn tiền thanh toán", Basic, Dev),
        [30] = E(CompetencyType.Technology, "Docker & Kubernetes – vận hành môi trường staging", Basic, Dev),
        [31] = E(CompetencyType.EngineeringSkill, "Thiết kế ca kiểm thử theo SLA", Dev, Prof),
        [32] = E(CompetencyType.Management, "Điều phối xử lý sự cố (incident management)", Prof, Adv),
        [33] = E(CompetencyType.Technology, "React – xử lý trạng thái lỗi & loading", Basic, Dev),
        [45] = E(CompetencyType.EngineeringSkill, "Gỡ lỗi tích hợp hệ thống", Dev, Prof),
        [46] = E(CompetencyType.EngineeringSkill, "Accessibility (WCAG) cho biểu mẫu", Basic, Dev),
    };

    /// <summary>Năng lực riêng theo hoạt động (Hoài An đổi trọng tâm qua từng quý).</summary>
    private static readonly Dictionary<string, Entry> ByActivity = new()
    {
        ["Phụ trách thay đổi khóa sổ từ phân tích đến UAT"] =
            E(CompetencyType.EngineeringSkill, "Làm chủ trọn vẹn một thay đổi (phân tích → UAT)", Dev, Prof),
        ["Điều phối review mô-đun đối soát"] =
            E(CompetencyType.EngineeringSkill, "Code review & dẫn dắt buổi review kỹ thuật", Dev, Prof),
    };

    public static Entry For(int personIndex, string jobTitle, string activity)
    {
        if (ByActivity.TryGetValue(activity, out var byActivity)) return byActivity;
        if (ByPerson.TryGetValue(personIndex, out var byPerson)) return byPerson;
        return ForRole(jobTitle);
    }

    /// <summary>Mặc định theo vai trò khi không có năng lực cụ thể.</summary>
    public static Entry ForRole(string jobTitle) => jobTitle switch
    {
        "Quản lý dự án" => E(CompetencyType.Management, "Quản lý phạm vi & tiến độ dự án", Dev, Prof),
        "Chuyên viên phân tích nghiệp vụ" => E(CompetencyType.Domain, "Nghiệp vụ thanh toán ngân hàng", Dev, Prof),
        "Kỹ sư kiểm thử" => E(CompetencyType.Technology, "Playwright – kiểm thử E2E tự động", Basic, Dev),
        "Kỹ sư DevOps" => E(CompetencyType.Technology, "CI/CD với GitHub Actions", Dev, Prof),
        "Kỹ sư Frontend" => E(CompetencyType.Technology, "React + TypeScript", Dev, Prof),
        "Kỹ sư dữ liệu" => E(CompetencyType.Technology, "Data pipeline với SQL Server & SSIS", Dev, Prof),
        "Kỹ sư Fullstack" => E(CompetencyType.Technology, ".NET 8 + React", Dev, Prof),
        _ => E(CompetencyType.Technology, ".NET 8 + EF Core", Dev, Prof),
    };

    /// <summary>
    /// SQL cập nhật dữ liệu demo đã có (trước khi có trường năng lực) — dùng trong migration.
    /// Khớp theo mã nhân sự DEV8-0xx; phần còn lại suy theo chức danh.
    /// </summary>
    public static string BackfillSql()
    {
        static string Q(string s) => "N'" + s.Replace("'", "''") + "'";
        static string Set(Entry e) =>
            $"CompetencyType = '{e.Type}', Competency = {Q(e.Name)}, CurrentLevel = '{e.Current}', TargetLevel = '{e.Target}'";

        var sb = new System.Text.StringBuilder();
        foreach (var table in new[] { "DevelopmentGoals", "DevelopmentPlanItems" })
        {
            var ownerJoin = table == "DevelopmentGoals"
                ? "FROM DevelopmentGoals x JOIN Employees e ON e.Id = x.EmployeeId"
                : "FROM DevelopmentPlanItems x JOIN DevelopmentPlans p ON p.Id = x.PlanId JOIN Employees e ON e.Id = p.EmployeeId";

            foreach (var (activity, entry) in ByActivity)
                sb.AppendLine($"UPDATE x SET {Set(entry)} {ownerJoin} WHERE x.Competency = N'' AND x.Title = {Q(activity)};");
            foreach (var (index, entry) in ByPerson)
                sb.AppendLine($"UPDATE x SET {Set(entry)} {ownerJoin} WHERE x.Competency = N'' AND e.Code = 'DEV8-{index:000}';");
            foreach (var role in new[] { "Quản lý dự án", "Chuyên viên phân tích nghiệp vụ", "Kỹ sư kiểm thử", "Kỹ sư DevOps",
                         "Kỹ sư Frontend", "Kỹ sư dữ liệu", "Kỹ sư Fullstack" })
                sb.AppendLine($"UPDATE x SET {Set(ForRole(role))} {ownerJoin} WHERE x.Competency = N'' AND e.Title = {Q(role)};");
            sb.AppendLine($"UPDATE x SET {Set(ForRole(""))} {ownerJoin} WHERE x.Competency = N'';");
        }
        return sb.ToString();
    }
}
