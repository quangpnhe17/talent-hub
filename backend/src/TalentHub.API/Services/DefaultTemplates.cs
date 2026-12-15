using System.Text.Json;
using TalentHub.API.Models;

namespace TalentHub.API.Services;

public record CriterionDefinition(
    string Code,
    string Label,
    decimal Weight,
    int DisplayOrder,
    IReadOnlyDictionary<int, string> Anchors);

public static class DefaultTemplates
{
    public static readonly IReadOnlyDictionary<int, string> GenericRubric = new Dictionary<int, string>
    {
        [1] = "Không đạt kỳ vọng",
        [2] = "Đạt một phần kỳ vọng",
        [3] = "Đạt kỳ vọng",
        [4] = "Vượt kỳ vọng",
        [5] = "Liên tục vượt kỳ vọng"
    };

    // (PM, Member) — giữ nguyên AS-IS
    public static readonly IReadOnlyList<CriterionDefinition> PmCriteria =
    [
        new("delivery", "Kết quả bàn giao (Delivery)", 0.3500m, 1, new Dictionary<int, string>
        {
            [1] = "Không hoàn thành phần lớn cam kết",
            [2] = "Hoàn thành một phần",
            [3] = "Hoàn thành cam kết",
            [4] = "Vượt phạm vi hợp lý",
            [5] = "Liên tục tạo giá trị vượt kỳ vọng"
        }),
        new("timeliness", "Đúng hạn (Timeliness)", 0.2500m, 2, new Dictionary<int, string>
        {
            [1] = "Thường xuyên trễ không báo",
            [2] = "Trễ cần nhắc",
            [3] = "Đúng hạn hoặc báo sớm",
            [4] = "Chủ động xử lý rủi ro",
            [5] = "Cải thiện tiến độ cả nhóm"
        }),
        new("ownership", "Tinh thần trách nhiệm (Ownership)", 0.2000m, 3, new Dictionary<int, string>
        {
            [1] = "Bỏ trách nhiệm",
            [2] = "Cần nhắc thường xuyên",
            [3] = "Chịu trách nhiệm phần việc",
            [4] = "Chủ động xử lý phát sinh",
            [5] = "Dẫn dắt giải quyết vấn đề chung"
        }),
        new("collaboration", "Phối hợp nhóm (Collaboration)", 0.2000m, 4, new Dictionary<int, string>
        {
            [1] = "Cản trở phối hợp",
            [2] = "Phối hợp thiếu ổn định",
            [3] = "Phối hợp hiệu quả",
            [4] = "Chủ động hỗ trợ",
            [5] = "Nâng hiệu quả phối hợp nhóm"
        })
    ];

    // (TL, Member) — giữ nguyên AS-IS
    public static readonly IReadOnlyList<CriterionDefinition> TlCriteria =
    [
        new("quality", "Chất lượng kỹ thuật (Quality)", 0.3500m, 1, new Dictionary<int, string>
        {
            [1] = "Lỗi nghiêm trọng lặp lại",
            [2] = "Cần sửa nhiều",
            [3] = "Đạt tiêu chuẩn",
            [4] = "Ít lỗi và có cải tiến",
            [5] = "Nâng chuẩn chất lượng nhóm"
        }),
        new("problem_solving", "Giải quyết vấn đề (Problem Solving)", 0.2500m, 2, new Dictionary<int, string>
        {
            [1] = "Không xác định vấn đề",
            [2] = "Cần hướng dẫn sát",
            [3] = "Giải quyết vấn đề thông thường",
            [4] = "Xử lý vấn đề phức tạp",
            [5] = "Giải quyết vấn đề hệ thống"
        }),
        new("independence", "Tính độc lập (Independence)", 0.2000m, 3, new Dictionary<int, string>
        {
            [1] = "Không thể làm độc lập",
            [2] = "Cần hỗ trợ thường xuyên",
            [3] = "Độc lập đúng cấp bậc",
            [4] = "Chủ động xử lý việc khó",
            [5] = "Hỗ trợ người khác tự chủ"
        }),
        new("process", "Tuân thủ quy trình (Process)", 0.2000m, 4, new Dictionary<int, string>
        {
            [1] = "Bỏ qua quy trình",
            [2] = "Tuân thủ không đều",
            [3] = "Tuân thủ đầy đủ",
            [4] = "Chủ động cải tiến",
            [5] = "Cải tiến được nhóm áp dụng"
        })
    ];

    // (PM, TL) — PM đánh giá Team Leader
    public static readonly IReadOnlyList<CriterionDefinition> PmForTlCriteria =
    [
        new("technical_leadership", "Dẫn dắt kỹ thuật (Technical Leadership)", 0.3500m, 1, new Dictionary<int, string>
        {
            [1] = "Không định hướng được giải pháp kỹ thuật; nhóm thường xuyên bế tắc",
            [2] = "Định hướng kỹ thuật thiếu nhất quán, còn phụ thuộc nhiều vào PM/người khác",
            [3] = "Đưa ra giải pháp kỹ thuật phù hợp, dẫn dắt nhóm hoàn thành yêu cầu",
            [4] = "Chủ động thiết kế kiến trúc tốt, tối ưu giải pháp cho các bài toán phức tạp",
            [5] = "Định chuẩn kỹ thuật vượt trội, tạo tác động tích cực rộng hơn phạm vi nhóm"
        }),
        new("technical_quality", "Chất lượng kỹ thuật (Technical Quality)", 0.2500m, 2, new Dictionary<int, string>
        {
            [1] = "Sản phẩm/code nhóm nhiều lỗi nghiêm trọng, không kiểm soát review",
            [2] = "Chất lượng đầu ra thiếu ổn định, bỏ sót nhiều lỗi khi review",
            [3] = "Đảm bảo chuẩn chất lượng, review kỹ và giữ tỷ lệ lỗi trong ngưỡng cho phép",
            [4] = "Chủ động áp dụng best practices, giảm rõ rệt lỗi tái diễn và nợ kỹ thuật",
            [5] = "Nâng tầm chuẩn chất lượng và công cụ kiểm soát cho toàn dự án/đơn vị"
        }),
        new("delivery_unblocking", "Tiến độ và hỗ trợ nhóm (Delivery & Unblocking)", 0.2000m, 3, new Dictionary<int, string>
        {
            [1] = "Trễ mốc thường xuyên, không phát hiện hoặc không tháo gỡ vướng mắc của nhóm",
            [2] = "Hỗ trợ nhóm bị động, thường chỉ xử lý khi đã xảy ra trễ hạn",
            [3] = "Bám sát tiến độ, phối hợp tốt với PM và tháo gỡ vướng mắc kịp thời",
            [4] = "Dự báo sớm rủi ro kỹ thuật, điều phối hiệu quả giúp nhóm đạt/vượt tiến độ",
            [5] = "Tối ưu quy trình giao việc và năng suất nhóm bền vững qua nhiều giai đoạn"
        }),
        new("member_development", "Phát triển thành viên (Member Development)", 0.2000m, 4, new Dictionary<int, string>
        {
            [1] = "Không kèm cặp hay phản hồi cho thành viên; làm thay hoặc bỏ mặc",
            [2] = "Chỉ hướng dẫn khi được hỏi, phản hồi còn chung chung",
            [3] = "Hướng dẫn kỹ thuật rõ ràng, phản hồi mang tính xây dựng giúp thành viên tiến bộ",
            [4] = "Chủ động kèm cặp, phân quyền hợp lý giúp thành viên nâng bậc năng lực rõ rệt",
            [5] = "Xây dựng đội ngũ tự chủ, đào tạo thành công nhân sự kế cận kỹ thuật"
        })
    ];

    // (Head, PM) — BU Head đánh giá Project Manager
    public static readonly IReadOnlyList<CriterionDefinition> HeadForPmCriteria =
    [
        new("project_delivery", "Kết quả bàn giao (Project Delivery)", 0.3500m, 1, new Dictionary<int, string>
        {
            [1] = "Dự án trễ hạn nghiêm trọng, sai phạm vi hoặc không đạt cam kết bàn giao",
            [2] = "Hoàn thành một phần mục tiêu, còn trễ mốc hoặc phát sinh lỗi bàn giao",
            [3] = "Bàn giao đúng phạm vi, tiến độ và chất lượng theo cam kết dự án",
            [4] = "Vượt kỳ vọng về tiến độ/chất lượng trong bối cảnh dự án có độ phức tạp cao",
            [5] = "Liên tục bàn giao xuất sắc, tạo chuẩn mực vận hành dự án cho toàn đơn vị"
        }),
        new("risk_client_management", "Quản lý rủi ro và khách hàng (Risk & Client)", 0.2500m, 2, new Dictionary<int, string>
        {
            [1] = "Không nhận diện rủi ro; gây mất niềm tin hoặc xung đột với khách hàng/stakeholder",
            [2] = "Xử lý rủi ro bị động khi sự cố đã xảy ra; giao tiếp khách hàng thiếu chủ động",
            [3] = "Nhận diện, theo dõi rủi ro đầy đủ và duy trì giao tiếp minh bạch với stakeholder",
            [4] = "Chủ động phòng ngừa rủi ro lớn, xử lý tốt thay đổi phạm vi và tạo sự tin cậy cao",
            [5] = "Quản trị rủi ro xuất sắc ở dự án trọng điểm, mở rộng uy tín và cơ hội hợp tác"
        }),
        new("resource_management", "Quản lý nguồn lực (Resource Management)", 0.2000m, 3, new Dictionary<int, string>
        {
            [1] = "Phân bổ nguồn lực bất hợp lý, gây quá tải/lãng phí hoặc mâu thuẫn kéo dài",
            [2] = "Theo dõi phân bổ chưa sát, phản ứng chậm khi biến động nhân sự",
            [3] = "Phân bổ và điều phối đúng năng lực, giữ ổn định hiệu suất và tinh thần đội ngũ",
            [4] = "Tối ưu hóa nguồn lực đa kỹ năng, phối hợp chặt với HRBP/TL phát triển đội ngũ",
            [5] = "Điều phối xuất sắc quy mô lớn/đa luồng, xây dựng đội ngũ gắn kết hiệu suất cao"
        }),
        new("value_ownership", "Giá trị và trách nhiệm (Value & Ownership)", 0.2000m, 4, new Dictionary<int, string>
        {
            [1] = "Né tránh trách nhiệm khi phát sinh vấn đề; không bám mục tiêu kinh doanh",
            [2] = "Làm đúng phần việc được giao nhưng thiếu chủ động với kết quả cuối cùng",
            [3] = "Chịu trách nhiệm trọn vẹn về kết quả dự án và tuân thủ kỷ luật báo cáo",
            [4] = "Chủ động đề xuất cải tiến quy trình, tối ưu chi phí và gia tăng giá trị kinh doanh",
            [5] = "Thể hiện tinh thần làm chủ cấp lãnh đạo, tạo giá trị chiến lược cho BU"
        })
    ];

    // (Mentor, null) — giữ nguyên AS-IS
    public static readonly IReadOnlyList<CriterionDefinition> MentorCriteria =
    [
        new("learning", "Khả năng học hỏi (Learning)", 0.3000m, 1, new Dictionary<int, string>
        {
            [1] = "Không áp dụng kiến thức mới",
            [2] = "Học cần thúc đẩy",
            [3] = "Học và áp dụng đúng mục tiêu",
            [4] = "Học nhanh và chia sẻ",
            [5] = "Chuyển kiến thức thành giá trị bền vững"
        }),
        new("adaptability", "Khả năng thích nghi (Adaptability)", 0.2000m, 2, new Dictionary<int, string>
        {
            [1] = "Không thích nghi",
            [2] = "Cần hỗ trợ nhiều",
            [3] = "Thích nghi phù hợp",
            [4] = "Chủ động thích nghi",
            [5] = "Giúp nhóm thích nghi"
        }),
        new("initiative", "Tính chủ động (Initiative)", 0.2000m, 3, new Dictionary<int, string>
        {
            [1] = "Thụ động",
            [2] = "Chỉ làm khi nhắc",
            [3] = "Chủ động đúng phạm vi",
            [4] = "Đề xuất cải tiến",
            [5] = "Dẫn dắt cải tiến có kết quả"
        }),
        new("responsibility_growth", "Phát triển trách nhiệm (Responsibility Growth)", 0.1500m, 4, new Dictionary<int, string>
        {
            [1] = "Không đáp ứng trách nhiệm hiện tại",
            [2] = "Chưa sẵn sàng mở rộng",
            [3] = "Sẵn sàng bước tiếp phù hợp",
            [4] = "Đảm nhận trách nhiệm lớn hơn",
            [5] = "Chứng minh năng lực ở phạm vi cao hơn"
        }),
        new("feedback_application", "Tiếp nhận & áp dụng phản hồi (Feedback Application)", 0.1500m, 5, new Dictionary<int, string>
        {
            [1] = "Không tiếp nhận",
            [2] = "Tiếp nhận nhưng ít áp dụng",
            [3] = "Áp dụng và cải thiện",
            [4] = "Chủ động xin phản hồi",
            [5] = "Cải thiện nhất quán và lan tỏa"
        })
    ];

    public static readonly IReadOnlyList<(AssessmentSource Source, ProjectRole? TargetRole)> V2TemplateKeys =
    [
        (AssessmentSource.PM, ProjectRole.Member),
        (AssessmentSource.TL, ProjectRole.Member),
        (AssessmentSource.PM, ProjectRole.TL),
        (AssessmentSource.Head, ProjectRole.PM),
        (AssessmentSource.Mentor, null),
        (AssessmentSource.Self, null)
    ];

    public static IReadOnlyList<CriterionDefinition> GetFor(AssessmentSource source, ProjectRole? targetRole = null) => (source, targetRole) switch
    {
        (AssessmentSource.PM, ProjectRole.TL) => PmForTlCriteria,
        (AssessmentSource.PM, _) => PmCriteria,
        (AssessmentSource.TL, _) => TlCriteria,
        (AssessmentSource.Head, _) => HeadForPmCriteria,
        (AssessmentSource.Mentor, _) => MentorCriteria,
        (AssessmentSource.Self, _) => [],
        _ => []
    };

    public static IReadOnlyList<CriterionDefinition> GetForSource(AssessmentSource source) => GetFor(source, null);

    public static string SerializeRubric(IReadOnlyDictionary<int, string> anchors)
        => JsonSerializer.Serialize(anchors);

    public static readonly IReadOnlyDictionary<int, (string Name, string IdpSuggestion)> BoxDefinitions =
        new Dictionary<int, (string, string)>
        {
            [1] = ("Cần hỗ trợ sát (Risk / Underperformer)", "Kế hoạch hỗ trợ sát, làm rõ kỳ vọng công việc và kèm cặp trực tiếp."),
            [2] = ("Cần củng cố kỹ năng (Effective)", "Tập trung củng cố kỹ năng nền tảng và quy trình làm việc cốt lõi."),
            [3] = ("Chuyên gia ổn định (Trusted Specialist)", "Phát huy thế mạnh chuyên môn sâu và chia sẻ kinh nghiệm trong phạm vi hiện tại."),
            [4] = ("Cần rà soát hiệu suất (Inconsistent)", "Tìm hiểu nguyên nhân hiệu suất chưa tương xứng tiềm năng và tháo gỡ rào cản."),
            [5] = ("Nòng cốt ổn định (Core Player)", "Củng cố năng lực cốt lõi và mở rộng kỹ năng bổ trợ."),
            [6] = ("Chuyên gia nâng cao (High Performer)", "Phát triển chuyên môn nâng cao, dẫn dắt kỹ thuật trong dự án."),
            [7] = ("Tiềm năng cần thử thách (Enigma)", "Giao thử thách phù hợp để chuyển hóa tiềm năng thành kết quả thực tế."),
            [8] = ("Nhân sự tăng trưởng (Growth Talent)", "Giao phạm vi trách nhiệm lớn hơn, chuẩn bị cho vai trò dẫn dắt."),
            [9] = ("Ngôi sao / Lãnh đạo kế cận (Future Leader / Star)", "Định hướng lộ trình lãnh đạo hoặc chuyên gia cấp cao (không tự động thăng chức).")
        };
}
