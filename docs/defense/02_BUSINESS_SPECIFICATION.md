# Đặc tả nghiệp vụ

## Nhân sự

| Hạng mục | Nội dung |
| --- | --- |
| Actor | HRBP và SysAdmin theo quyền endpoint |
| Điều kiện trước | Thông tin định danh hợp lệ |
| Luồng chính | Tạo hồ sơ và cập nhật thông tin; quản lý tài khoản qua Users |
| Luồng thay thế | Tra cứu lịch sử và đổi trạng thái |
| Ngoại lệ | Mã hoặc email trùng; thiếu quyền |
| Quy tắc | Chuẩn hóa định danh; quyền tài khoản lưu riêng |
| Dữ liệu trước và sau | Chưa có → Active; Active ↔ Inactive |
| Màn hình | EmployeesPage, EmployeeTrackingView, AccountsPage |
| API | [EmployeesController.cs](../../backend/src/TalentHub.API/Controllers/EmployeesController.cs) |
| Ví dụ | EMP010 được tra theo kỳ Q3 |
| Câu hỏi phản biện | Vì sao hồ sơ và tài khoản tách riêng? |

Mục đích của module là xác định ai tham gia và ai đăng nhập. [EmployeeService.cs · GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211

## Dự án

| Hạng mục | Nội dung |
| --- | --- |
| Actor | HRBP |
| Điều kiện trước | Nhân viên còn hoạt động, khoảng ngày hợp lệ |
| Luồng chính | Tạo dự án, phân công PM/TL/Member và Head |
| Luồng thay thế | Đổi Allocation hoặc vai trò tại ngày hiệu lực; dùng batch cho nhiều thay đổi |
| Ngoại lệ | Vượt 100%, trùng vai trò hoặc dự án đã đóng |
| Quy tắc | Tổng Allocation theo đoạn ngày; phân công có lịch sử |
| Dữ liệu trước và sau | Active → Closed; đổi phân công cắt bản ghi cũ và tạo bản ghi mới |
| Màn hình | ProjectsPage, ProjectDetailPage |
| API | [ProjectsController.cs](../../backend/src/TalentHub.API/Controllers/ProjectsController.cs) |
| Ví dụ | EMP010 60% PRJ-A và 40% PRJ-B |
| Câu hỏi phản biện | Vì sao không sửa đè vai trò? |

Mục đích của module là ghi đúng trách nhiệm và thời gian quan sát. [ProjectService.cs · BatchTransitionAssignmentsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L498) dòng 498

## Mentoring

| Hạng mục | Nội dung |
| --- | --- |
| Actor | HRBP; Mentor cho feedback |
| Điều kiện trước | Mentor và Mentee hợp lệ |
| Luồng chính | Tạo quan hệ theo ngày hiệu lực và theo dõi mục tiêu |
| Luồng thay thế | Thay Mentor hoặc kết thúc quan hệ |
| Ngoại lệ | Tự hướng dẫn, trùng khoảng, chu trình có phần giao |
| Quy tắc | Một mentor có nhiều mentee; một mentee có một mentor cùng thời điểm |
| Dữ liệu trước và sau | Tạo dòng mới hoặc thêm EndExclusive |
| Màn hình | MentoringPage, MentoringDetailPage |
| API | [MentoringController.cs](../../backend/src/TalentHub.API/Controllers/MentoringController.cs) |
| Ví dụ | A hướng dẫn B từ ngày 1 đến hết ngày 10, C tiếp quản ngày 11 |
| Câu hỏi phản biện | Chu trình chỉ xuất hiện trên sơ đồ lịch sử có luôn bị cấm? |

Mục đích của module là duy trì liên tục trách nhiệm phát triển. [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273

## Kỳ đánh giá

| Hạng mục | Nội dung |
| --- | --- |
| Actor | HRBP và BU Head |
| Điều kiện trước | Khoảng quan sát kết thúc trước hoặc ngay khi bắt đầu nộp; có người đủ điều kiện |
| Luồng chính | Tạo Draft, chọn người, sửa tiêu chí, preview, mở kỳ và theo dõi phiếu |
| Luồng thay thế | Waive hoặc thay evaluator khi Open; Head rà soát, HRBP công bố rồi đóng |
| Ngoại lệ | Thiếu phiếu trước hạn; xung đột phiên bản hoặc phân bổ |
| Quy tắc | Template khóa khi Open; cửa sổ nộp tách khỏi quan sát |
| Dữ liệu trước và sau | Draft → Open → Reviewing → Approved → Published → Closed |
| Màn hình | CycleSetupPage, CycleProgressPage |
| API | [CyclesController.cs](../../backend/src/TalentHub.API/Controllers/CyclesController.cs) |
| Ví dụ | Mở V2 với Member có hai dự án và xem số phiếu sinh ra |
| Câu hỏi phản biện | Preview có chốt dữ liệu không? |

Mục đích của module là điều phối một đợt thu thập bằng chứng. [CycleService.cs · OpenCycleAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L466) dòng 466

## Đánh giá và hiệu chỉnh

| Hạng mục | Nội dung |
| --- | --- |
| Actor | Evaluator được giao; BU Head rà soát |
| Điều kiện trước | Kỳ Open, trong cửa sổ nộp; kết quả đủ dữ liệu để calibration |
| Luồng chính | Lưu nháp rồi nộp; tổng hợp Performance và Potential; Head hiệu chỉnh nếu cần |
| Luồng thay thế | Self ghi góc nhìn cá nhân; waive hoặc expire khi phiếu thiếu |
| Ngoại lệ | Thiếu nguồn làm kết quả InsufficientData; Head bị chặn khi tự hiệu chỉnh |
| Quy tắc | V2 dùng segment và phần giao PM/TL; Raw và Final lưu riêng |
| Dữ liệu trước và sau | Pending → Draft → Submitted; sau tính điểm có Calculated hoặc InsufficientData |
| Màn hình | TaskFormPage, ResultReviewPage, NineBoxPage |
| API | [AssessmentTasksController.cs](../../backend/src/TalentHub.API/Controllers/AssessmentTasksController.cs) |
| Ví dụ | Performance 3.5 → 4.0 với Potential 4 chuyển Box 8 → 9 |
| Câu hỏi phản biện | Coverage PM 80% và TL 80% có đủ không? |

Mục đích của module là chuyển bằng chứng thành kết quả giải trình được. [ResultService.cs · CalibrateAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L271) dòng 271

## Phát triển

| Hạng mục | Nội dung |
| --- | --- |
| Actor | Mentor hiện tại và chủ mục tiêu |
| Điều kiện trước | Kết quả đã công bố hoặc đóng đối với IDP phát sinh từ kết quả |
| Luồng chính | Tạo IDP, thêm item, kích hoạt và cập nhật mục tiêu |
| Luồng thay thế | Mentor yêu cầu sửa hoặc thay item có goal bị hủy |
| Ngoại lệ | Sai người thực hiện; mục tiêu đã ở trạng thái kết thúc |
| Quy tắc | Một plan theo ResultId; goal liên kết item |
| Dữ liệu trước và sau | Plan Draft → Active; goal InProgress → InReview → Completed |
| Màn hình | PlansPage, PlanDetailPage, GoalDetailPage |
| API | [IdpController.cs](../../backend/src/TalentHub.API/Controllers/IdpController.cs) |
| Ví dụ | IDP của An trong dữ liệu Q3 theo dõi lộ trình Tech Lead |
| Câu hỏi phản biện | Khi hủy goal liên kết thì plan thay đổi thế nào? |

Mục đích của module là chuyển nhận xét thành mục tiêu có thể nghiệm thu. [IdpService.cs · ActivateAsync](../../backend/src/TalentHub.API/Services/IdpService.cs#L196) dòng 196

## Dashboard và báo cáo

| Hạng mục | Nội dung |
| --- | --- |
| Actor | HRBP, BU Head hoặc nhân viên theo giao diện |
| Điều kiện trước | Có kỳ và dữ liệu thuộc phạm vi quyền |
| Luồng chính | Xem tiến độ phiếu, phân bố 9-Box và kết quả lịch sử |
| Luồng thay thế | Lọc theo kỳ hoặc dự án khi endpoint hỗ trợ |
| Ngoại lệ | Danh sách rỗng khi chưa có dữ liệu đủ điều kiện |
| Quy tắc | Chỉ số phải đọc theo mẫu số của endpoint; Submitted khác tổng phiếu đã xử lý |
| Dữ liệu trước và sau | Từ số liệu nguồn sang DTO tổng hợp |
| Màn hình | HrbpDashboard, HeadDashboard, ReportsPage |
| API | [ReportsController.cs](../../backend/src/TalentHub.API/Controllers/ReportsController.cs) |
| Ví dụ | Tỷ lệ nộp giúp HRBP tìm phiếu cần nhắc; phân bố Box giúp Head định hướng rà soát |
| Câu hỏi phản biện | Vì sao số phiếu nộp không bằng số kết quả? |

Mục đích của module là chuyển số liệu tiến độ thành hành động. [ReportingService.cs · ReportingService](../../backend/src/TalentHub.API/Services/ReportingService.cs#L14) dòng 14

## Vòng đời kỳ

### Đọc chỉ số để ra quyết định

| Chỉ số | Nguồn và mẫu số thực tế | Actor và thao tác |
| --- | --- | --- |
| Nhân sự hoạt động, phân bố cấp bậc | Employees có Status Active, nhóm theo Grade | HRBP kiểm tra hồ sơ, Head xem cơ cấu |
| Dự án thiếu người dẫn dắt | Projects Active có phân công hiện tại thiếu PM hoặc TL | HRBP bổ sung người phụ trách |
| Nhân viên thiếu Mentor | Nhân viên Active chưa có MentorAssignment hiệu lực hôm nay | HRBP mở Mentoring để phân công |
| Tiến độ nộp toàn kỳ | Submitted trên phiếu ngoài Self và ngoài Superseded; Waived vẫn trong mẫu số | HRBP đọc tiến độ, sau đó kiểm danh sách phiếu cần nhắc hoặc miễn |
| Nhân viên hoàn tất | Participant Eligible có nhóm phiếu bắt buộc và tất cả trong nhóm đã Submitted | HRBP phân biệt tiến độ theo người với tỷ lệ phiếu |
| Kết quả thiếu dữ liệu và đợi duyệt | RawBox null, hoặc Result chưa Approved trong kỳ đang hiển thị | BU Head đọc breakdown hoặc mở hàng cần duyệt |
| Mục tiêu quá hạn | Goal hiệu lực, ngoài Draft và Cancelled, chưa Completed và DueOn trước hôm nay | Mentor và Head xem ưu tiên phát triển |
| Xu hướng phát triển | Báo cáo so tổng FinalPerformance + FinalPotential ở hai kỳ có điểm; suy giảm Performance dùng ba điểm liên tiếp | BU Head đọc xu hướng trước khi xem chi tiết nhân viên |

Dashboard nguồn hiện liệt kê PM, TL, Mentor và Self. Số tổng ngoài Self có thể bao gồm phiếu Head của V2. Xem [ReportingService.cs](../../backend/src/TalentHub.API/Services/ReportingService.cs#L230) và [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs#L653).

### Các bước chuyển của kỳ

```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> Open: HRBP / Open
 Draft --> Cancelled: HRBP / lý do
 Open --> Cancelled: HRBP / lý do
 Open --> Reviewing: HRBP / hết hạn hoặc hết phiếu bắt buộc chưa xử lý
 Reviewing --> Approved: BU Head / các kết quả đủ điều kiện đã duyệt
 Approved --> Published: HRBP / công bố
 Published --> Closed: HRBP / đóng kỳ
```

| Chuyển | Kiểm tra và tác động |
| --- | --- |
| Draft → Open | Kiểm tra Eligible, phân bổ, trường hợp BU Head duy nhất tham gia, phiên bản và trạng thái. Chốt template, segment, sinh phiếu trong transaction |
| Draft/Open → Cancelled | HRBP phải ghi lý do. Kỳ rời luồng đánh giá |
| Open → Reviewing | Còn phiếu bắt buộc chưa xử lý trước hạn thì 409. Phiếu Pending/Draft còn lại chuyển Expired, tạo kết quả từ phiếu đã nộp |
| Reviewing → Approved | Duyệt từng người trước, có nhận xét tổng hợp, Head khác xử lý kết quả của Head. Kết quả đã duyệt bị khóa |
| Approved → Published | HRBP công bố để nhân viên đọc kết quả và mentor sử dụng cho IDP |
| Published → Closed | HRBP đóng kỳ. Lịch sử vẫn truy xuất theo quyền |

Các action kiểm tra trạng thái hiện tại. Sơ đồ thể hiện đầy đủ các đường chính, gồm đường hủy. Đọc [CycleService.cs · public async Task<CycleDto> OpenCycleAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L469) dòng 469 · [CycleService.cs · public async Task<CycleDto> StartReviewAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1021) dòng 1021 · [ResultService.cs · ApproveCycleAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L418) dòng 418 · [ResultService.cs · CloseCycleAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L476) dòng 476.

## Vòng đời dữ liệu liên quan

```mermaid
stateDiagram-v2
 state HoSo {
   Active --> Inactive: đổi trạng thái nhân viên
   Inactive --> Active: kích hoạt lại
 }
 state DuAn {
   ActiveProject --> ClosedProject: đóng dự án
 }
 state Phieu {
   Pending --> Draft: lưu
   Draft --> Submitted: nộp
   Pending --> Expired: bắt đầu rà soát
   Draft --> Expired: bắt đầu rà soát
   Pending --> Superseded: thay evaluator
   Draft --> Superseded: thay evaluator
   Pending --> Waived: miễn
   Draft --> Waived: miễn
 }
 state KetQua {
   [*] --> Calculated
   [*] --> InsufficientData
   Calculated --> Reviewed
   InsufficientData --> Reviewed
   Reviewed --> Approved
 }
 state KeHoach {
   DraftPlan --> ActivePlan: kích hoạt
   DraftPlan --> CancelledPlan: hủy nháp
   ActivePlan --> NeedsAttention: goal bị hủy
   ActivePlan --> CompletedPlan: hoàn tất goals
   NeedsAttention --> ActivePlan: xác nhận item thay
   NeedsAttention --> CompletedPlan: goals hiệu lực hoàn tất
 }
 state MucTieu {
   DraftGoal --> PendingGoal: đề xuất
   PendingGoal --> DraftGoal: trả lại
   PendingGoal --> InProgress: chấp nhận
   InProgress --> InReview: gửi nghiệm thu
   InReview --> InProgress: yêu cầu chỉnh sửa
   InReview --> CompletedGoal: mentor nghiệm thu
   InProgress --> CancelledGoal: mentor hủy
 }
```

Các hậu tố trong sơ đồ phân biệt nút Mermaid. Enum thực tế ở [Enums.cs](../../backend/src/TalentHub.API/Models/Enums.cs). Goal có thể đi thẳng vào InProgress khi kích hoạt IDP, và Cancel áp dụng theo các guard của [GoalService.cs · CancelAsync](../../backend/src/TalentHub.API/Services/GoalService.cs#L522) dòng 522. Đọc logic review và approve theo Summary và điểm thực tế ở [ResultService.cs · ReviewAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L329) dòng 329 và [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360.

```mermaid
stateDiagram-v2
 [*] --> ChuaDenNgay: tạo phân công tương lai
 ChuaDenNgay --> HieuLuc: đến StartOn
 [*] --> HieuLuc: tạo trong khoảng hiệu lực
 HieuLuc --> DaKetThuc: đến EndExclusive
```

Sơ đồ cuối áp dụng cho ProjectAssignment, ProjectHeadAssignment và MentorAssignment. Đây là trạng thái suy từ ngày; các bảng lưu khoảng thời gian. Thay người hoặc vai trò tạo một đoạn kế tiếp.
