using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;

namespace TalentHub.API.Data;

internal sealed partial class Demo2026Seeder
{
    private sealed record ReviewTopic(string Work, string Observation, string NextStep);

    private static readonly Dictionary<int, ReviewTopic> Stories = new()
    {
        [5] = new("kế hoạch khóa sổ ERP", "đã chốt với kế toán thứ tự nghiệm thu và đầu mối hỗ trợ", "làm rõ quyền quyết định khi bàn giao lịch cắt chuyển"),
        [10] = new("đợt tách quyền duyệt ERP", "đã tách phần review kỹ thuật khỏi kiểm thử nghiệp vụ", "giao dần quyền phê duyệt thay đổi cho Minh"),
        [12] = new("dịch vụ tích hợp giao dịch", "đã phân tách retry khỏi luồng đối soát", "thống nhất SLA giữa nhóm giao dịch và nhóm dữ liệu"),
        [18] = new("pipeline đối soát", "đã khoanh vùng lỗi dữ liệu trước ca vận hành", "viết hướng dẫn xử lý bản ghi bị gửi trùng"),
        [21] = new("mô-đun phân quyền ERP", "đã chia việc review theo từng quyết định kỹ thuật", "giao lại phần kiểm thử hồi quy cho thành viên"),
        [22] = new("API đối soát chi phí", "đã thêm kiểm thử cho chứng từ bị khóa và tự xử lý lỗi validation", "phụ trách trọn một thay đổi từ phân tích đến bàn giao"),
        [23] = new("đối soát UAT giữa ERP và Banking", "đã tách sai lệch dữ liệu nguồn khỏi lỗi phân quyền", "chốt bộ dữ liệu mẫu với BA trước khi đổi dự án"),
        [24] = new("màn hình duyệt chi", "đã xử lý lỗi giữ dữ liệu khi chuyển tab", "ghi lại quy ước hiển thị lỗi để bàn giao cho nhóm"),
        [25] = new("luồng ký hợp đồng", "đã phát hiện thiếu nhánh ủy quyền khi người ký vắng", "bổ sung sơ đồ dữ liệu cho nhánh ký thay"),
        [26] = new("truy vết giao dịch liên ngân hàng", "đã gắn mã tương quan vào các bước đối soát", "thử lại kịch bản giao dịch hết hạn giữa hai dịch vụ"),
        [28] = new("giám sát hàng đợi giao dịch", "đã phân biệt được lỗi timeout và tải tăng đột biến", "chuẩn hóa cách phát lại batch với mentor mới"),
        [29] = new("chuyển từ ERP sang luồng hoàn tiền", "cần hỗ trợ khi đối chiếu trạng thái hoàn tiền từng phần", "ghép cặp với BA để vẽ bảng chuyển trạng thái"),
        [30] = new("trực staging và thời gian bench", "đã hỗ trợ cấu hình lúc quay lại nhưng thời gian phân bổ quý này còn ngắn", "thực hành một ca trực có người hướng dẫn"),
        [31] = new("kiểm thử chuyển trạng thái SLA", "đã phát hiện ticket chuyển sai hàng đợi khi đổi mức ưu tiên", "bổ sung phần mentoring còn thiếu cho kỳ sau"),
        [32] = new("khôi phục giao dịch gửi lại", "đã dẫn buổi diễn tập mất kết nối và thống nhất đường lui với hai nhóm", "viết checklist phục hồi và giao một buổi diễn tập cho thành viên"),
        [33] = new("màn hình danh sách ticket", "còn bỏ sót trạng thái lỗi, nhưng đã tự tìm được hướng tách thành phần UI", "chia nhỏ việc theo tiêu chí nghiệm thu và demo giữa sprint")
    };

    private static ReviewTopic Topic(int index)
    {
        if (Stories.TryGetValue(index, out var topic))
            return topic;

        var person = People[index];
        return person.Title switch
        {
            "Kỹ sư kiểm thử" => new("kiểm thử hồi quy", "đã ghi lại điều kiện tái hiện theo phiên bản triển khai", "thêm bộ dữ liệu cho trường hợp sửa và gửi lại"),
            "Kỹ sư DevOps" => new("quy trình triển khai staging", "đã rút ngắn phần kiểm tra thủ công trước khi bàn giao", "diễn tập khôi phục cấu hình khi triển khai lỗi"),
            "Chuyên viên phân tích nghiệp vụ" => new("bàn giao yêu cầu", "đã ghi ví dụ cụ thể cho các bước rẽ nhánh", "chốt tiêu chí nghiệm thu trước khi ước lượng"),
            "Kỹ sư Frontend" => new("luồng nhập liệu", "đã rà soát các trạng thái tải và gửi lại", "bổ sung kiểm tra bàn phím cho biểu mẫu chính"),
            "Kỹ sư dữ liệu" => new("theo dõi batch tích hợp", "đã phân loại các bản ghi thiếu khóa đối chiếu", "thêm hẹn giờ cảnh báo khi bảng nguồn về trễ"),
            "Quản lý dự án" => new("kế hoạch bàn giao", "đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu", "chốt trước điều kiện kích hoạt phương án dự phòng"),
            _ => new("xử lý lỗi tích hợp", "đã cô lập nhánh xử lý dữ liệu trước khi sửa", "bổ sung ca kiểm thử cho dữ liệu đầu vào không đầy đủ")
        };
    }

    private static string ResultSummary(AssessmentResult result, int index, int quarter)
    {
        var topic = Topic(index);
        var lead = $"{People[index].Name} · Q{quarter} · {topic.Work}";
        return result.RawBox is null
            ? $"{lead}. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là {topic.NextStep}."
            : $"{lead}. Trong kỳ, {topic.Observation}. Việc tiếp theo là {topic.NextStep}.";
    }

    private static SaveTaskResponseRequest AssessmentContent(AssessmentTask task, int index, int quarter)
    {
        var topic = Topic(index);
        var scope = task.Project?.Name ?? topic.Work;
        var observation = task.Source switch
        {
            AssessmentSource.PM => $"Khi chốt phạm vi {scope}, {topic.Observation}",
            AssessmentSource.TL => $"Trong buổi review của {scope}, {topic.Observation}",
            AssessmentSource.Head => $"Tại buổi bàn giao {scope}, {topic.Observation}",
            AssessmentSource.Mentor => $"Khi trao đổi về {topic.Work}, {topic.Observation}",
            _ => $"Phần tôi theo dõi trong kỳ là {topic.Work}"
        };
        if (task.Source == AssessmentSource.Self)
            return new(null, $"{People[index].Name} · Q{quarter}. {observation}. Tôi sẽ {topic.NextStep}.", null);

        var performance = index switch
        {
            5 or 12 or 18 or 32 or 36 or 41 => 4,
            22 => quarter + 1,
            23 => task.Project?.Code == "DEV8-ERP" ? 4 : 3,
            29 => 5 - quarter,
            33 or 39 or 46 => 2,
            _ => 3
        };
        var potential = index switch
        {
            5 or 23 or 29 or 32 => 3,
            12 or 21 or 28 or 33 or 37 or 45 => 4,
            22 => quarter + 1,
            36 or 39 or 46 => 2,
            _ => 3
        };
        var rating = task.Source == AssessmentSource.Mentor ? potential : performance;
        var scores = task.Template.Criteria.OrderBy(c => c.DisplayOrder).Select((criterion, position) =>
        {
            var shift = index is 22 or 23 or 33 ? 0 : ((position + index + quarter + (int)task.Source) % 5) switch
            {
                0 => -1, 1 => 1, _ => 0
            };
            var score = Math.Clamp(rating + shift, 1, 5);
            return new ScoreItemDto(criterion.Id, score,
                score is 1 or 5 ? $"{criterion.Label} · {observation}. Tiếp theo: {topic.NextStep}." : null);
        }).ToArray();
        var comment = $"{People[index].Name} · Q{quarter} · {task.EffectiveStartOn:dd/MM}. {observation}. Cần {topic.NextStep}.";
        return new(scores, comment, null);
    }

    private async Task SeedPlansAsync(List<AssessmentResult> results, Employee[] people, int quarter)
    {
        int[][] targets = [
            [5, 10, 18, 21, 22, 23, 25, 28, 29, 33],
            [6, 12, 22, 24, 26, 29, 32, 33, 45, 46],
            [5, 21, 22, 23, 27, 28, 29, 30, 32, 33]
        ];
        var created = new DateOnly(2026, quarter * 3 + 1, 16);
        foreach (var index in targets[quarter - 1])
        {
            _clock.TodayVn = created;
            var result = results.Single(r => r.Participant.EmployeeId == people[index].Id);
            var assignment = await _db.MentorAssignments.AsNoTracking().SingleAsync(m =>
                m.MenteeId == people[index].Id && m.StartOn <= created
                && (m.EndExclusive == null || created < m.EndExclusive), Ct);
            var mentor = people.Single(e => e.Id == assignment.MentorId);
            var topic = Topic(index);
            var (action, success) = (index, quarter) switch
            {
                (22, 1) => ("Bổ sung kiểm thử API đối soát chi phí", "Chạy qua ca chứng từ khóa, thiếu mã phòng ban và gửi lại cùng mã yêu cầu."),
                (22, 2) => ("Phụ trách thay đổi khóa sổ từ phân tích đến UAT", "Chốt tiêu chí với BA và bàn giao bộ kiểm thử trong buổi nghiệm thu."),
                (22, 3) => ("Điều phối review mô-đun đối soát", "Review hai yêu cầu thay đổi và bàn giao checklist cho người trực ERP."),
                (29, 3) => ("Vẽ bảng trạng thái hoàn tiền cùng BA", "Diễn tập đủ hoàn một phần, hoàn thất bại và hoàn lặp trên staging."),
                (33, _) => ("Bổ sung ca lỗi cho danh sách ticket", "Demo lại ba ca mất kết nối, thiếu quyền và dữ liệu rỗng trong sprint."),
                _ => ($"Thực hành {topic.Work}", $"Trong buổi bàn giao, trình bày cách {topic.NextStep}. Mentor xác nhận bằng một ví dụ đã kiểm chứng.")
            };
            var due = created.AddDays(index % 3 == 0 ? 40 : 65);
            _actor.ActAs(mentor);
            var comp = DemoCompetencies.For(index, People[index].Title, action);
            var plan = await _plans.CreateFromResultAsync(result.Id, new($"Q{quarter} · {comp.Name}", due,
                [new(action, success, due, comp.Type, comp.Name, comp.Current, comp.Target)]), Ct);
            if ((index + quarter) % 6 == 0)
            {
                _db.ChangeTracker.Clear();
                continue;
            }

            _actor.ActAs(people[index]);
            var active = await _plans.ActivateAsync(plan.Id, plan.RowVersion, Ct);
            var goalId = active.Items.Single().LinkedGoalId!.Value;
            _clock.TodayVn = created.AddDays(23);
            var progress = ((index + quarter) % 4) switch { 0 => 100, 1 => 65, 2 => 35, _ => 0 };
            if (index == 22) progress = quarter < 3 ? 100 : 65;
            if (progress > 0)
            {
                var updated = await _goals.AddUpdateAsync(goalId, new(progress,
                    $"Đã thực hành phần {topic.Work} trên staging. Bước còn lại trong buổi review là {topic.NextStep}."), await GoalVersion(goalId), Ct);
                if (progress == 100)
                {
                    await _goals.AddTextOrLinkEvidenceAsync(goalId, new(EvidenceKind.Text,
                        $"Nhật ký {people[index].Code}: nhóm đã xem kết quả chạy thử cho mục “{action}” tại buổi bàn giao sprint."), Ct);
                    await _goals.RequestReviewAsync(goalId, updated.RowVersion, Ct);
                    _actor.ActAs(mentor);
                    await _goals.CompleteAsync(goalId, await GoalVersion(goalId), Ct);
                }
                _actor.ActAs(mentor);
                await _goals.CreateFeedbackAsync(new(assignment.Id, goalId,
                    $"{People[index].Name} · Q{quarter}. Ở buổi xem lại {topic.Work}, đề nghị {topic.NextStep}."), Ct);
            }
            _db.ChangeTracker.Clear();
        }
    }

    private async Task<string> GoalVersion(Guid id) => RowVersionHelper.ToBase64(
        await _db.DevelopmentGoals.AsNoTracking().Where(g => g.Id == id).Select(g => g.RowVersion).SingleAsync(Ct));
}

