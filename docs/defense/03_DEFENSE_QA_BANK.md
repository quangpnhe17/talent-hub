# 03 — NGÂN HÀNG CÂU HỎI PHẢN BIỆN HỘI ĐỒNG (`Q&A`)

---

### Nhóm 1: Mô hình vai trò & Phân bổ nhân sự

**Q1: Điểm khác biệt cốt lõi giữa System Role, Project Role và Mentoring Role là gì?**  
- *Trả lời:* System Role (`Employee`, `HRBP`, `BUHead`, `SysAdmin`) gắn cố định với tài khoản (`Users.RolesMask`). Project Role (`Member`, `TL`, `PM`) và Mentoring Role (`Mentor`, `Mentee`) là **vai trò theo ngữ cảnh quan hệ** phát sinh từ `ProjectAssignments` và `MentorAssignments` theo khoảng thời gian hiệu lực, không lưu cứng thành quyền tài khoản. Nhờ vậy một người có thể đồng thời làm Member dự án này, TL dự án kia, PM dự án thứ ba và làm Mentor cho đồng nghiệp (VD: `DEV8-012` Bùi Hải Đăng trong `PeopleCoreDemo2026`).

**Q2: Hệ thống chặn tổng Allocation > 100% như thế nào nếu có 2 HRBP thao tác đồng thời?**  
- *Trả lời:* `ProjectService` dùng thuật toán sweep-line kiểm tra tổng `AllocationPercent` theo mọi mốc ngày hiệu lực bên trong `ExecuteInSerializableTransactionAsync` (mức cô lập `Serializable` của SQL Server), kết hợp `If-Match` (`RowVersion`) cho cập nhật. Nếu tổng `> 100%`, request trả `409 ALLOCATION_EXCEEDS_100` (đã có integration test `IT-01` và `IT-09`).

**Q3: Khi PM rời dự án, TL lên PM và Member lên TL cùng một ngày hiệu lực, hệ thống xử lý sao để không bị lỗi trùng vai trò hoặc hổng PM/TL?**  
- *Trả lời:* Dùng API nguyên tử `POST /api/v1/projects/{id}/assignments/batch-transition` (và modal **Chuyển đổi đồng loạt** trên `ProjectDetailPage.tsx`). Toàn bộ bước đóng bản ghi cũ tại `EffectiveOn` và mở bản ghi mới chạy trong 1 `Serializable` transaction, chỉ kiểm tra tính hợp lệ cuối kỳ sau khi tất cả dòng chuyển đổi đã được áp dụng.

**Q4: Vì sao Mentoring không cộng vào Allocation (%) dự án?**  
- *Trả lời:* Theo nghiệp vụ PeopleCore, `Allocation (%)` đo tải công việc dự án để tính trọng số `Performance`, còn Mentoring là hoạt động phát triển năng lực độc lập để đánh giá `Potential` (`MentorCoverage = SubmittedMentorDays / EligibleDays`).

---

### Nhóm 2: Sinh phiếu & Xử lý kiêm nhiệm

**Q5: Tại sao `DEV8-005` (Nguyễn Đức Anh) vừa chấm PM vừa chấm Mentor cho `DEV8-023` (Lê Thị Hương) mà không bị coi là trùng phiếu?**  
- *Trả lời:* Khóa chống trùng phiếu của hệ thống gồm 7 thành phần `(AssessmentSource, EvaluateeId, ProjectId, EvaluateeRole, EvaluatorId, StartOn, EndExclusive)`, không chỉ dựa trên `EvaluatorId`. Phiếu `PM` chấm Performance (theo trọng số dự án), phiếu `Mentor` chấm Potential (độc lập dự án). Khi rà soát, `ResultService` gắn cờ `isMultiSourceEvaluator` để BU Head nhận biết.

**Q6: Nếu một nhân viên đổi vai trò từ Member lên TL giữa kỳ (VD `DEV8-021` Trần Quang Minh ngày `2026-08-17`), hệ thống dùng vai trò nào?**  
- *Trả lời:* Không dùng vai trò hiện tại cho toàn kỳ. `CycleService.ComputeParticipantPlanV2` tách lịch sử phân công giao với `[ObservationStart, ObservationEndExclusive)` thành 2 `AssessmentSegment`: đoạn `[07-01..08-17)` sinh phiếu `(PM, Member)` + `(TL, Member)`, đoạn `[08-17..10-01)` sinh phiếu `(PM, TL)`.

**Q7: Tại sao không tự động fallback hoặc chuyển trọng số khi thiếu nguồn đánh giá (VD `DEV8-031` thiếu Mentor, hoặc Member thiếu TL)?**  
- *Trả lời:* Nếu tự chuyển 100% trọng số sang PM khi thiếu TL hoặc bỏ qua Mentor khi thiếu phiếu, điểm số sẽ mất tính khách quan đa chiều và không công bằng giữa các nhân viên. Hệ thống giữ nguyên mẫu số kỳ vọng và trả `InsufficientData` kèm lý do cụ thể (`INSUFFICIENT_MENTOR_COVERAGE`, `INSUFFICIENT_PERFORMANCE_COVERAGE`).

**Q8: Nếu BU có nhiều Head (VD `DEV8-001` Trần Quốc Bảo & `DEV8-002` Lê Hoàng Nam), hệ thống chọn ai đánh giá PM?**  
- *Trả lời:* Đọc từ bảng `ProjectHeadAssignments` theo khoảng hiệu lực của từng dự án (`DEV8-ERP` do `DEV8-001` phụ trách). Nếu dự án chưa gán Head, Preview kỳ đánh giá cảnh báo đỏ và không tự chọn ngẫu nhiên hay lấy Head đầu tiên.

---

### Nhóm 3: Scoring Engine V2 & Coverage

**Q9: Giải thích `UT-11`: tại sao PM đạt 80%, TL đạt 80% nhưng Member lại ra `InsufficientData` với `SegmentCoverage = 60%` và `PerformanceCoverage = 0%`?**  
- *Trả lời:* Vì đánh giá `Member` yêu cầu `50% PM + 50% TL` trên **cùng khoảng thời gian giao thực tế (`PM ∩ TL`)**. PM chấm `[1..80]` và TL chấm `[21..100]` chỉ giao nhau `[21..80]` = `60` ngày (`SegmentCoverage = 60% < 70%`). Do segment không đạt ngưỡng `70%`, `IsScorable = false` nên đóng góp `0` ngày đủ điều kiện vào tử số (`PerformanceCoverage = 0 / 100 = 0%`).

**Q10: Tại sao không lấy trung bình cộng đơn giản giữa các dự án của `DEV8-023` (`(3.0 + 4.0) / 2 = 3.50`)?**  
- *Trả lời:* Vì `DEV8-023` dành `60%` thời gian cho `DEV8-ERP` (điểm `4.00`) và `40%` cho `DEV8-BNK` (điểm `3.00`). Trung bình có trọng số theo `EffectiveEffortDays` cho ra `3.6000` — phản ánh đúng công sức đóng góp thực tế.

**Q11: Khi có phiếu `Waived` hoặc `Replaced`, điểm và mẫu số tính thế nào?**  
- *Trả lời:* Phiếu `Waived` giữ nguyên mẫu số kỳ vọng (không tự nâng Coverage). Phiếu `Replaced` giữ nguyên `AllocationPercent` và phạm vi thời gian của phiếu gốc bị thay thế.

---

### Nhóm 4: Bảo mật, Migration & Kiến trúc

**Q12: Nếu Employee gọi thẳng API xem chi tiết kết quả khi kỳ chưa `Published`, hoặc xem breakdown nội bộ của đồng nghiệp thì sao?**  
- *Trả lời:* Bảo mật được thực thi ở Backend (`ResultService`, `EmployeeService.GetTrackingAsync`) và DTO, không chỉ ẩn trên UI. Employee gọi trái phép bị chặn `403`, và DTO trả về cho chính Employee chỉ hiện kết quả sau khi `Published`/`Closed`, không lộ điểm thô nội bộ trước khi công bố.

**Q13: Nếu sửa phân công hồi tố (backdate) trong khi kỳ đang `Open`, hệ thống có tự sinh lại toàn bộ phiếu không?**  
- *Trả lời:* Không. Snapshot và phiếu đã sinh của kỳ `Open`/`Reviewing` được giữ nguyên để tránh xáo trộn tiến độ đang chấm; UI hiển thị cảnh báo rõ để HRBP xử lý chủ động nếu cần.

**Q14: Nâng cấp từ V1 lên V2 có làm thay đổi kết quả của các kỳ đã `Closed`/`Published` trước đó không?**  
- *Trả lời:* Không. Mỗi kỳ lưu `ScoringVersion` (`1` hoặc `2`). `ScoringCalculator` rẽ nhánh giữ nguyên thuật toán V1 cho kỳ cũ, và migration bảo toàn `Raw*`, `Final*`, `ApprovalSnapshotJson`, `CalibrationLogs` (đã đối chiếu checksum trước/sau migration và rollback `Down → Up` trên DB độc lập).

**Q15: Dữ liệu V1 cũ có 2 dự án chồng lấn khi migrate lên V2 xử lý ra sao?**  
- *Trả lời:* Migration không tự điền `100%` (sẽ vi phạm trần 100%) và không tự chia đều 50/50; hệ thống đặt `AllocationPercent = NULL`, `NeedsAllocationReview = 1` để HRBP xác nhận qua modal **Xử lý xung đột Allocation (%) dữ liệu cũ** (`ProjectDetailPage.tsx`).
