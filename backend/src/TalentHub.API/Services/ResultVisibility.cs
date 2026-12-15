using TalentHub.API.DTOs;
using TalentHub.API.Models;

namespace TalentHub.API.Services;

/// <summary>
/// Quy tắc xem dữ liệu kết quả đánh giá dùng chung cho mọi đường truy cập (danh sách, 9-Box, chi tiết,
/// tracking, dashboard, báo cáo). Thiết kế: PEOPLECORE_TARGET_BUSINESS_DESIGN.md mục 6B.
/// A1: người được đánh giá (kể cả HRBP/Head) không xem kết quả của chính mình trước khi công bố.
/// A2: HRBP chỉ xem dữ liệu tổng hợp, không xem điểm từng nguồn/nhận xét/calibration.
/// A3: số liệu tổng hợp trừ dòng của chính người xem khi kỳ chưa công bố.
/// </summary>
internal static class ResultVisibility
{
    /// <summary>Kết quả đã được công bố cho người được đánh giá.</summary>
    internal static bool IsPublished(CycleStatus status) =>
        status is CycleStatus.Published or CycleStatus.Closed;

    /// <summary>Có được xem chi tiết nội bộ (điểm từng nguồn, nhận xét phiếu, calibration) hay không: Head xem người khác.</summary>
    internal static bool CanViewPrivate(bool viewerIsHead, bool isOwn) => viewerIsHead && !isOwn;

    /// <summary>Cắt điểm từng nguồn/điểm thô khỏi bản tóm tắt nếu người xem không có quyền xem chi tiết nội bộ.</summary>
    internal static ResultSummaryDto Redact(ResultSummaryDto summary, bool viewerIsHead, bool isOwn) =>
        CanViewPrivate(viewerIsHead, isOwn)
            ? summary
            : summary with
            {
                PmScore = null,
                TlScore = null,
                HeadScore = null,
                MentorScore = null,
                RawPerformance = null,
                RawPotential = null,
                RawBox = null
            };
}
