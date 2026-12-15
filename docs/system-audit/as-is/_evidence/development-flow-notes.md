# Luồng thực tế: Kết quả đánh giá → IDP → Goals → Theo dõi → Xác nhận (AS-IS)

Nguồn: code BE/FE (working tree 15/12/2026) + quan sát API `GET` (11 tài khoản demo). Chỉ ghi hiện trạng.

## 1. Chuỗi bước

| # | Bước | Ai làm | Điều kiện (BE) | Kết quả | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Kết quả đánh giá được công bố | HRBP/Head (module CYC/RES, ngoài phạm vi tài liệu này) | kỳ ở trạng thái `Published`/`Closed` | `AssessmentResult` (ô 9-Box, điểm) khả dụng | `IdpService.cs:36-42` |
| 2 | Mentor thấy kết quả "đủ điều kiện lập IDP" | Mentor hiện tại | kết quả của **mentee hiện tại**, kỳ `Published`/`Closed`, chưa có IDP | nút "Tạo IDP từ kết quả đã công bố" ở `/plans` | `GET /development-plans/eligible-results`; `PlansPage.tsx:123-137` |
| 3 | Mentor lập IDP (`Draft`) | Mentor hiện tại | 1 IDP / 1 kết quả; ≥1 hạng mục; không kiểm tra ngày | IDP `Draft`, `MentorId = người tạo`, các hạng mục (năng lực, mức hiện tại → đích, hoạt động, tiêu chí, hạn) | `IdpService.cs:103-156` |
| 4 | Nhân viên đọc IDP và bấm "Xác nhận & Kích hoạt IDP" | chủ IDP | IDP `Draft`, ≥1 hạng mục | IDP `Active`; **mỗi hạng mục tự sinh một `DevelopmentGoal` trạng thái `InProgress`**, `CreatedById = Mentor`, `StartOn = hôm nay`, mô tả cố định "Mục tiêu phát triển từ IDP: …" | `IdpService.cs:204-254`; `PlanDetailPage.tsx:123-137` |
| 5 | Nhân viên thực hiện: cập nhật tiến độ (có ghi chú), thêm minh chứng (Link HTTPS / Text / tệp PDF-PNG-JPEG ≤10MB) | chủ mục tiêu | mục tiêu `InProgress` | `GoalUpdate`, `Evidence`; `Progress` | `GoalService.cs:288-424` |
| 6 | Nhân viên "Gửi nghiệm thu" | chủ mục tiêu | `Progress == 100` và ≥1 minh chứng và có Mentor hiện tại | `InProgress → InReview` | `GoalService.cs:450-481` |
| 7 | Mentor nghiệm thu: "Hoàn thành mục tiêu" hoặc "Yêu cầu sửa" (về `InProgress` + lý do) | Mentor hiện tại | `InReview` | `Completed` hoặc quay lại `InProgress` | `GoalService.cs:483-533` |
| 8 | Cập nhật IDP theo mục tiêu | hệ thống | IDP `Active`/`NeedsAttention` | tất cả mục tiêu hiệu lực `Completed` ⇒ IDP `Completed` | `GoalService.cs:609-643` |
| 9 (nhánh) | Mentor **hủy** mục tiêu | Mentor hiện tại | mọi trạng thái chưa kết thúc, có lý do | mục tiêu `Cancelled`; IDP ⇒ `NeedsAttention` | `GoalService.cs:535-565` |
| 10 (nhánh) | Hạng mục thay thế | Mentor tạo, nhân viên xác nhận | IDP `NeedsAttention`, mục tiêu cũ `Cancelled` | mục tiêu mới `InProgress` (`CreatedById = Mentor`) | `IdpService.cs:282-386` |

Luồng **tạo mục tiêu tay** (không qua IDP), song song với bước 4: chủ sở hữu **hoặc** Mentor hiện tại tạo `Draft` (`GoalService.cs:122-168`) → người tạo "Gửi xác nhận" (cần có Mentor hiện tại) → **bên đối ứng** xác nhận (Mentor nếu chủ sở hữu tạo; chủ sở hữu nếu Mentor tạo) hoặc trả về `Draft` kèm lý do → `InProgress` → như bước 5–7. FE chỉ có tạo/gửi/xác nhận/trả về; không có sửa nháp (BE có `PATCH`). Dữ liệu mẫu: 22/22 mục tiêu đều sinh từ IDP (`planItemId` có giá trị); không có mục tiêu tạo tay.

## 2. "Ai xác nhận" theo từng thứ

| Thứ cần xác nhận | Người xác nhận | Ghi chú |
|---|---|---|
| IDP (cả kế hoạch) | **nhân viên (chủ IDP)** bằng "Kích hoạt" | không có "từ chối/sửa" ở FE; Mentor có thể hủy `Draft` (BE, không UI) |
| Mục tiêu sinh từ IDP | không có xác nhận riêng (đã nằm trong kích hoạt IDP) | |
| Mục tiêu tạo tay | bên đối ứng của người tạo (hai chiều) | |
| Nghiệm thu mục tiêu | **chỉ Mentor hiện tại** | Head/HRBP/PM/TL không có quyền |
| Hủy mục tiêu | **chỉ Mentor hiện tại** | chủ mục tiêu không tự hủy được |
| Hạng mục thay thế | nhân viên xác nhận; Mentor đề xuất | |

"Mentor hiện tại" là bản ghi `MentorAssignment` còn hiệu lực hôm nay (`StartOn <= today && (EndExclusive == null || EndExclusive > today)`), được tính lại mỗi lần gọi (không chốt theo thời điểm tạo): Mentor cũ mất quyền ngay khi assignment kết thúc, kể cả với mục tiêu/IDP do chính họ tạo. Khi đổi Mentor, `MentorId` của IDP đang mở (`Draft`/`Active`/`NeedsAttention`) được cập nhật sang Mentor mới (`MentoringService.cs:295-303`) nhưng `CreatedById` của mục tiêu đã sinh không đổi.

## 3. Mentor tham gia ở đâu

- Là **điểm bắt đầu** của chuỗi: chỉ Mentor mới tạo được IDP; chọn năng lực, mức đích, hoạt động, tiêu chí, hạn cho nhân viên.
- Có thể **lập mục tiêu** cho mentee (`GoalService.cs:133-137`), tab "Mục tiêu được giao" là nơi Mentor xem mục tiêu của mentee.
- **Duyệt/nghiệm thu**: xác nhận mục tiêu do nhân viên tự lập, "Hoàn thành", "Yêu cầu sửa", "Hủy".
- **Phản hồi** (`Feedback`, gắn mục tiêu tùy chọn): ghi ở màn Mentoring (`MentoringDetailPage.tsx:32`, `POST /feedbacks`), hiển thị lại ở tab "Phản hồi" của chi tiết mục tiêu cho chủ sở hữu, Mentor, Head (HRBP không xem được nội dung).
- **Không** tham gia: PM/TL (không có quyền riêng nào trong GOL/IDP; vai trò trưởng dự án không mở rộng phạm vi xem); HRBP chỉ xem (và phân công Mentor ở Mentoring); Head chỉ xem tổng hợp và chi tiết, không thao tác trạng thái.
- Mentor cũng có thể là PM/TL/Head cùng lúc (ví dụ `haidang` PM + Mentor; `head1` Head + Mentor với 2 kết quả đủ điều kiện) – quyền Mentor tính độc lập với các vai trò khác.

## 4. Chồng chéo / ranh giới IDP – Goals – Mentoring – Task (bằng chứng)

1. **IDP và Goals là một chuỗi, không phải hai danh sách độc lập**: hạng mục IDP : mục tiêu = 1 : 1 (`DevelopmentGoal.PlanItemId`), nhập liệu hai lần ở hai nơi (hạng mục IDP và mục tiêu tạo tay có cùng bộ trường năng lực/mức/hoạt động/tiêu chí/hạn). Hiện có 2 điểm vào lập mục tiêu: qua IDP (do Mentor, sau kết quả đánh giá) và tạo tay ở `/goals` (chủ sở hữu hoặc Mentor). Dữ liệu mẫu chỉ có đường qua IDP.
2. **Có tính chất "giao việc"**: Mentor chọn năng lực/hoạt động/hạn cho nhân viên (IDP hoặc mục tiêu `CreatedById = Mentor`); tab "Mục tiêu được giao" ở GOL-01; nhân viên chỉ có hành động chấp nhận tổng thể (IDP) hoặc xác nhận/trả về từng mục tiêu (mục tiêu tạo tay). Nhưng không có người nhận việc khác, không có SLA/giao việc hàng loạt/nhắc việc; hoàn thành do Mentor nghiệm thu.
3. **Task (`AssessmentTask`) là thực thể khác**: là phiếu đánh giá người khác (nguồn PM/TL/Mentor/Self) trong kỳ; `DevelopmentGoal`/`DevelopmentPlan` không có khóa ngoại tới `AssessmentTask`; "Nhiệm vụ của tôi" (`/tasks`) không chứa mục tiêu. Dashboard cá nhân đặt cạnh nhau "Nhiệm vụ đánh giá", "Mục tiêu đang thực hiện", "Kế hoạch phát triển (IDP)" nên người dùng có thể coi chung là "việc phải làm" (`DashboardPage.tsx:177-210`), nhưng ba loại đi ba màn riêng.
4. **Mentoring chồng với IDP/Goals ở cách xem**: màn Mentoring chi tiết liệt kê mục tiêu và IDP của mentee (`MentoringService.cs:77-97,123-157`) với đường dẫn sang `/goals/:id`, `/plans/:id`; phản hồi Mentor gắn mục tiêu nhưng ghi ở Mentoring. Hồ sơ nhân sự (tab "Phát triển cá nhân") là bản thứ ba của danh sách IDP/Goals. Với Head, danh sách IDP có hai giao diện (`/plans` và `/reports?tab=idp`).
5. **Số liệu lệch giữa các màn**: "chưa có IDP" ở Dashboard Head = 41 (loại `Completed`), ở Tổng quan phát triển = 39 (58 − 19, tính cả `Completed`).
6. **Menu không đối xứng theo role**: HRBP/Head không có menu "Mục tiêu"/"Kế hoạch phát triển" dù BE cho xem toàn bộ; họ vào qua dashboard, hồ sơ nhân sự hoặc (Head) qua "Phát triển & báo cáo".
7. **Dữ liệu mẫu hiện tại** (15/12/2026): 22 mục tiêu (`InProgress` 17, `Completed` 5; 13 quá hạn; 17 cập nhật tiến độ; 5 minh chứng `Text`, 0 `Link`/`File`; 15 mục tiêu có 1 phản hồi); 30 IDP (`Draft` 8, `Active` 17, `Completed` 5; 10/kỳ cho Q1–Q3/2026; 0 IDP Q4); 19/58 nhân sự có IDP; 10/58 chưa có Mentor. Không có mục tiêu ở `Draft`/`Pending`/`InReview`/`Cancelled`, không có IDP `NeedsAttention`/`Cancelled` ⇒ các nhánh đó chưa quan sát được trên dữ liệu thật.

## 5. Chức năng BE có nhưng không có trên UI ([B])
`PATCH /goals/{id}` (sửa nháp), `PATCH /development-plans/{id}` (sửa IDP nháp), `POST /development-plans/{id}/cancel` (hủy IDP nháp), `GET /me/history`. Không có endpoint/UI xóa mục tiêu hay IDP, không có endpoint/UI xuất dữ liệu báo cáo.
