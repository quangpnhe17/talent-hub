# ROLE_MENTOR – Vai trò Mentor (AS-IS)

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). Cập nhật theo giao diện mới: MEN-01 = 2 tab + Drawer, MEN-02 bỏ KPI/hàng mở rộng, IDP-01 có 2 tab, GOL-01 bỏ cột Mức độ; API đang chạy vẫn là build 08:08 (kiểm tra lại 09:24).

Ngày khảo sát: 15/12/2026. Nguồn sự thật: code (BE `backend/src/TalentHub.API`, FE `frontend/src`) + API GET trên môi trường chạy (`localhost:5270`) + ảnh crawl trong `screenshots/`. Tài khoản demo dùng: `ducanh`, `thanhcong`, `quochuy`, `head1` (và `haidang`, `quynhtrang`, `giaphuc` để đối chiếu).

Ký hiệu: [A] đã triển khai & quan sát được; [B] có trong code, không có trên UI; [C] có trên UI nhưng không chạy/lỗi; [D] chỉ hoạt động có điều kiện; [E] chưa xác minh được (nêu lý do). "Theo code" = working tree hiện tại; "theo môi trường chạy" = API đang chạy (build cũ hơn working tree, xem mục 10).

---

## 1. Mục đích

Mentor là người **hướng dẫn phát triển năng lực** cho một hoặc nhiều nhân sự (Mentee). Trong hệ thống Mentor có 4 việc:
1. Theo dõi Mentee: xem hồ sơ, kết quả đã công bố, mục tiêu, IDP, dự án (MEN-02, MEN-03, EMP-02).
2. Lập kế hoạch phát triển: tạo mục tiêu (Nháp) và tạo IDP cho Mentee (GOL, IDP).
3. Duyệt tiến trình: xác nhận mục tiêu do Mentee lập, nghiệm thu / yêu cầu sửa / hủy mục tiêu, ghi phản hồi (GOL-02, MEN-03).
4. Chấm **Potential** của Mentee trong kỳ đánh giá (phiếu nguồn `Mentor`, TSK-02).

Mentor **không phải role hệ thống**: không có bit nào trong `RolesMask` {Employee, HRBP, BUHead, SysAdmin} (`Models/Enums.cs:3-11`); là quan hệ dữ liệu theo thời gian (`MentorAssignment`) cộng một hồ sơ đăng ký (`MentorProfile`).

## 2. Điều kiện phát sinh

| Khái niệm | Điều kiện (code) | Ai tạo |
|---|---|---|
| Có hồ sơ Mentor (`MentorProfile`) | HRBP `POST /mentors` cho nhân sự Active: lĩnh vực, chuyên môn ≤300 ký tự, `maxMentees` 1–20 (`MentorProfileService.CreateAsync`) | HRBP |
| Phân công Mentee (`MentorAssignment`) | HRBP `POST /mentor-assignments`: Mentor có `MentorProfile` Active, cả hai Active, Mentor≠Mentee, mỗi Mentee 1 Mentor tại mọi thời điểm (`MENTEE_OVERLAP`), cấm vòng A→B→A, không vượt `maxMentees` theo khoảng thời gian (`MentoringService.CreateAsync`) | HRBP |
| **`isCurrentMentor`** | Tồn tại `MentorAssignment` với `MentorId=tôi`, `StartOn ≤ hôm nay` và (`EndExclusive` null hoặc `> hôm nay`). **Không** phụ thuộc `MentorProfile.IsActive`; phân công bắt đầu tương lai chưa tính (`AuthService.cs:276-309`) | hệ thống tính lúc đăng nhập |
| "Mentor hiện tại của X" (cho mọi quyền ghi) | cùng điều kiện ngày, tính lại ở **mỗi lần gọi** (`GoalService.IsCurrentMentorOfAsync` `:665`, `IdpService.IsCurrentMentorOfAsync` `:397`) | – |

Hệ quả:
- Mentor đã đăng ký nhưng chưa có Mentee hoặc Mentee mới bắt đầu tương lai: `isCurrentMentor=false` → không có menu Mentoring (theo code) [A, logic].
- Hết hạn / bị `end` / `replace` → mất quyền ngay ở lần gọi API kế tiếp; menu chỉ biến mất sau lần đăng nhập/tải lại sau đó (cờ nạp lúc đăng nhập; NAV-OBS-10/11).
- Dữ liệu thực [A] (GET): 15 `MentorProfile` (đều Active), 51 phân công (48 hiệu lực, 3 kết thúc). 14/15 Mentor cũng là Mentee của người khác; ngoại lệ là `head1`.

Mentor trong dữ liệu demo (GET `/mentor-assignments`, `/mentors`):

| Tài khoản | Họ tên | Mentee hiện tại (từ ngày) | Sức chứa | Cũng là Mentee của |
|---|---|---|---|---|
| `ducanh` | Nguyễn Đức Anh | Tâm (15/06/2026), Dương, Hương, Tùng, Ngọc (01/01) | 5/5 | Huỳnh Quốc Huy |
| `thanhcong` | Vũ Thành Công | Tín (14/09/2026), Minh, An, Đức (01/01) | 4/4 | Bùi Hải Đăng |
| `quochuy` | Huỳnh Quốc Huy | Thiện (04/05/2026), Phúc, Đức Anh, Yến Nhi, Xuân Vinh | 5/5 | Bùi Hải Đăng |
| `head1` | Trần Quốc Bảo (BU Head) | Bùi Hải Đăng | 1/3 | không (chưa có Mentor) |
| `haidang` | Bùi Hải Đăng | Mai (05/10/2026), Công, Huy, Toàn | 4/4 | Trần Quốc Bảo |
| `quynhtrang` | Đỗ Quỳnh Trang | Phương (06/07/2026), Khôi, Phúc, Hòa | 4/4 | Phạm Yến Nhi |

## 3. Phạm vi dữ liệu (điều kiện BE)

Quy ước "Mentee hiện tại" = quan hệ `MentorAssignment` hiệu lực hôm nay (giờ Việt Nam, `TodayVn`).

| Dữ liệu | Mentor thấy gì | Điều kiện BE | Quan sát |
|---|---|---|---|
| Danh sách phân công `GET /mentor-assignments` | Chỉ phân công mình là Mentor **hoặc Mentee**, mọi thời điểm (kể cả đã kết thúc) | `MentoringService.ListAsync:40-44` | [A] ducanh 6 (5 mentee + 1 làm Mentee của Huy); thanhcong 5; quochuy 6; haidang 5; quynhtrang 5 |
| `my-mentees` `GET /mentor-assignments/my-mentees` | Mỗi Mentee hiện tại 1 dòng: mục tiêu (trừ `Cancelled`), định hướng IDP, trạng thái | `MyMenteesAsync:60-100` | theo code [A]; **theo môi trường chạy 404** [C] |
| Chi tiết phân công `GET /mentor-assignments/{id}` | Mục tiêu (toàn bộ, kể cả `Cancelled`), phản hồi, (code mới) tổng quan năng lực, IDP (trừ Cancelled), kết quả Published/Closed (chỉ điểm cuối) | Người tham gia (Mentor/Mentee) hoặc HRBP/Head; **không kiểm tra phân công còn hiệu lực** (`GetByIdAsync:109-183`) | [A] ducanh/thihuong/head1 200, hrbp1 200 (không thấy phản hồi), quochuy→phân công của người khác 403. `overview/plans/results` **không có** trong phản hồi API đang chạy |
| Hồ sơ Mentee `GET /employees/{id}`, `/tracking` | Toàn bộ: thông tin nhân sự, kỹ năng/ngoại ngữ/chứng chỉ, lịch sử năng lực, **mọi** mục tiêu (kể cả Draft/Cancelled), mọi IDP, **mọi** phân công dự án kèm Allocation %, toàn bộ lịch sử mentoring; kết quả chỉ kỳ Published/Closed | Mentor hiện tại của đúng người đó (`EmployeeService.cs:143-158, 210-227`) | [A] `ducanh`→Hương: 200 (3 kỳ Q1–Q3, 1 mục tiêu, 2 IDP, 4 phân công dự án: BNK 40% + ERP 60% đang chạy; BNK 20% + ERP 80% đã kết thúc). `ducanh`→An (mentee của Công): 403; `ducanh`→Huy (Mentor của mình): 403; `quochuy`→Đức Anh (mentee): 200 |
| Điểm kết quả của Mentee | Chỉ điểm cuối (Performance, Potential, ô 9-Box, nhận xét tổng hợp). **Không** có điểm theo nguồn, không phiếu chi tiết, không phân đoạn | `ResultService.BuildResultDetailDto` làm sạch khi người xem không phải Head/HRBP/chính chủ | [A] ducanh→Hương: `canViewPrivateDetails=false`, `evaluatorBreakdown=0`, `pmScore/mentorScore=null`, `finalPerformance=3.6`, `status=Approved`; hrbp1 xem cùng người: `canViewPrivateDetails=true`, breakdown 7 phiếu |
| Mục tiêu `GET /goals` | Của mình + Mentee hiện tại, mọi trạng thái | `GoalService.ListAsync:32-58` (không lọc status) | [A] ducanh 2 mục tiêu (1 mình + 1 của Hương); thanhcong 4; quochuy 5; haidang 3. **Dữ liệu hiện không có mục tiêu Draft/Pending/Cancelled** (toàn bộ 22 mục tiêu là InProgress 17 / Completed 5) → việc Mentor thấy mục tiêu Draft là [E] (chỉ suy từ code) |
| IDP `GET /development-plans` | Của mình + Mentee hiện tại | `IdpService.ListAsync:51-86` | [A] ducanh 4, thanhcong 6, quochuy 6, haidang 3 |
| Kết quả đủ điều kiện tạo IDP `GET /development-plans/eligible-results` | Kết quả của Mentee hiện tại, kỳ Published/Closed, chưa có IDP | `GetEligibleResultsForMentorAsync:24-49` | [A] ducanh 11, thanhcong 4, quochuy 9, haidang 7, quynhtrang 10, head1 2 (gồm cả kết quả Q1/Q2 cũ) |
| Phiếu đánh giá | Chỉ phiếu `EvaluatorId=tôi` (kể cả phiếu Self của mình). **Không** thấy phiếu Mentor/PM/TL/Head chấm về Mentee hay về chính mình | `AssessmentTasks` lọc theo evaluator | [A] `my-grouped` ducanh 39 nhóm, thanhcong 32, quochuy 17 |
| Kết quả/9-Box toàn kỳ, `/results/{id}` | **Không** | `ResultService.GetResultByIdAsync:109-111` chỉ HRBP/Head | [A] theo code; [E] chưa gọi bằng token Mentor (không cần – điều kiện BE rõ) |
| Phản hồi mentoring | Của phân công mình tham gia | `canViewFeedbacks = IsHead || isParticipant` | [A] ducanh/thihuong/head1 `view=true`; hrbp1 `view=false` |
| Danh sách Mentor `GET /mentors` | Theo code: 403 (chỉ HRBP/Head, `MentorProfileService.cs:32-34`). Môi trường chạy: **200, 15 hồ sơ** cho mọi người | – | [A] theo môi trường chạy; [D] lệch build |
| Độ phủ `GET /mentors/coverage` | Không | HRBP/Head | [A] 403 với EMP (hoaian) |

## 4. Sidebar và route

Sidebar do `MainLayout.tsx:66-176` dựng từ `capabilities`; chi tiết cây: `_evidence/sidebar-by-role.md` (T7, T9, T3).

| Tài khoản | Cờ (API đang chạy) | Sidebar thực tế [A] |
|---|---|---|
| `ducanh` (Mentor + Member MFG; từng PM ERP đến 30/09) | `isCurrentMentor`, không `isCurrentPmOrTl` | Tổng quan; **CÔNG VIỆC CÁ NHÂN**: Nhiệm vụ đánh giá•, Mục tiêu phát triển, Kế hoạch phát triển, Kết quả cá nhân; **PHỐI HỢP**: Hướng dẫn (Mentoring). Ảnh: `screenshots/ducanh/mentoring.png`, `.../employees.png` |
| `thanhcong` (Mentor + Member DOC; từng TL ERP đến 16/08) | `isCurrentMentor` | Giống `ducanh` (T7) |
| `quochuy` (Mentor + Member BNK) | `isCurrentMentor` | Giống `ducanh` (T7). **Không có thư mục ảnh** `screenshots/quochuy/` (chưa crawl); xác minh qua API/code |
| `haidang`, `quynhtrang` (Mentor + PM/TL hiện tại) | `isCurrentMentor`, `isCurrentPmOrTl` | T9: PHỐI HỢP có thêm "Dự án". Ảnh: `screenshots/haidang/mentoring.png`, `screenshots/quynhtrang/mentoring__tab-nhan-su-toi-huong-dan.png` |
| `head1` (BU Head + Mentor) | `isHead`, `isCurrentMentor` | T3: QUẢN LÝ NHÂN SỰ (Nhân sự, Dự án, **Hướng dẫn (Mentoring)**), ĐÁNH GIÁ NHÂN TÀI (Kỳ đánh giá, Ma trận 9-Box, Rà soát & phê duyệt), PHÁT TRIỂN (Phát triển & báo cáo), CÁ NHÂN (Nhiệm vụ đánh giá•). **Không** có nhóm PHỐI HỢP, không có Mục tiêu/Kế hoạch/Kết quả cá nhân. Ảnh: `screenshots/head1/mentoring.png` |

Ghi chú [A]: chấm xanh cạnh "Nhiệm vụ đánh giá" hiện cả khi `pendingTasksCount=0` (ducanh, thihuong, head1: xem ảnh trên) – `MainLayout.tsx:70`.

Route Mentor truy cập được (FE không guard các route này, BE quyết định):

| Route | Điều kiện | Ghi chú |
|---|---|---|
| `/` | mọi người | Dashboard cá nhân; không có widget riêng cho Mentor (DSH-OBS-19) |
| `/mentoring` | mọi người; nhân sự không phải HRBP/Head → MEN-02 (`MentoringHome.tsx:10`) | |
| `/mentoring/:id` | Mentor/Mentee của phân công (kể cả đã kết thúc), HRBP, Head | MEN-03 |
| `/goals`, `/goals/:id` | `:id`: chủ mục tiêu, Mentor hiện tại của chủ, HRBP, Head | GOL-01/02 |
| `/plans`, `/plans/:id` | tương tự | IDP-01/02 |
| `/tasks`, `/tasks/:id`, `/tasks/participant/:pid` | phiếu của mình | TSK |
| `/my/results`, `/my/history` | của mình | `EmployeeTrackingView` |
| `/employees/:id` | chính mình hoặc **Mentee hiện tại** (gõ URL; không có link trên UI) | EMP-02 |
| `/projects`, `/projects/:id` | dự án mình có assignment (menu chỉ khi `isCurrentPmOrTl`) | `ducanh` GET `/projects` = 2 (ERP, MFG), `thanhcong` 2, `quochuy` 1 |

## 5. Màn hình Mentor truy cập

### 5.1 MEN-02 – "Hướng dẫn nhân sự" (`/mentoring`, `MyMentoringPage.tsx`) – chi tiết: `screens/MEN.md`
- Mentor → tab "Nhân sự tôi hướng dẫn" (`MyMentees`). Phân loại: [D] (cần `isCurrentMentor` và endpoint `my-mentees`); **theo môi trường chạy [C]**: `my-mentees` trả 404 → bảng hiện "Không tìm thấy dữ liệu" (ảnh `screenshots/ducanh/mentoring.png`, `screenshots/haidang/mentoring.png`).
- Theo **code hiện tại** (khác mô tả cũ trong `MEN.md`, xem mục 10): bộ lọc (tìm tên, Trạng thái: Chưa có mục tiêu / Đang thực hiện / Hoàn thành / Quá hạn, Năng lực); bảng cột Mentee (tên, chức danh · cấp bậc) | Định hướng phát triển | Số mục tiêu | Tiến độ hoàn thành | Trạng thái | Thao tác "Xem chi tiết" → `/mentoring/{assignmentId}`. Không còn thẻ KPI và hàng mở rộng mục tiêu. Thanh tab chỉ hiện khi có từ 2 tab (`tabs.length > 1`).
- Phạm vi: Mentee hiện hiệu lực của mình; trạng thái dòng do BE tính (NoGoal/Overdue/Completed/InProgress). Phân trang client (20 dòng/trang, có chọn số dòng); bộ lọc chạy hoàn toàn phía client (`MyMentoringPage.tsx:59-139`).
- Không có popup, không có nút thao tác nghiệp vụ (tạo mục tiêu/IDP/phản hồi) ngay trong bảng.

### 5.2 MEN-03 – Chi tiết Mentoring (`/mentoring/:id`, `MentoringDetailPage.tsx`)
Header: tiêu đề = tên Mentee; phụ đề "Người hướng dẫn: X · từ – hiện tại"; breadcrumb "Phối hợp > Hướng dẫn (Mentoring) > tên"; nút "Quay lại" → `/mentoring`. Ảnh: `screenshots/ducanh/mentoring-ID__own.png` (đã xem: trên môi trường chạy tab "Tổng quan năng lực" chỉ hiện nhãn "Vị trí" rỗng vì thiếu `overview`), `screenshots/thanhcong/mentoring-ID__own__tab-ke-hoach-muc-tieu.png` (đã xem: phân công Tín – 0 IDP, 0 mục tiêu; hai bảng rỗng), `...tab-tong-quan-nang-luc.png`, `...tab-ket-qua-danh-gia.png`, `...tab-lich-su-huong-dan.png` (cùng thư mục `ducanh/`, `thanhcong/`, `quynhtrang/`).

| Tab | Nội dung | Loại |
|---|---|---|
| T1 Tổng quan năng lực | Vị trí (chức danh · cấp bậc), năng lực đang phát triển (lấy từ mục tiêu), kỹ năng, ngoại ngữ, kỹ năng khác, chứng chỉ | [D]: phụ thuộc DTO `overview` (BE mới). Môi trường chạy: rỗng |
| T2 Kết quả đánh giá | Bảng Kỳ / Hiệu suất / Tiềm năng / Phân loại (ô 9-Box) / Nhận xét tổng hợp; kỳ Published/Closed | [D] như trên |
| T3 Kế hoạch & mục tiêu | Bảng "Kế hoạch phát triển (n)" + "Mục tiêu phát triển của X (n)"; mỗi dòng có nút "Xem chi tiết" → `/plans/:id` / `/goals/:id` (tên không còn là link) | mục tiêu [A]; kế hoạch [D] |
| T4 Lịch sử hướng dẫn | Form phản hồi (chỉ khi `canWriteFeedback`): chọn mục tiêu (tùy chọn) + nội dung ≤4000, nút "Gửi phản hồi"; dưới là danh sách phản hồi (tác giả, giờ, nhãn mục tiêu) | [A] |

- Mentor hiện tại của phân công đang hiệu lực: `canWriteFeedback=true` ([A]: ducanh→Hương, quochuy→Đức Anh, head1→Hải Đăng). Phản hồi không sửa/xóa được; Mentee không phản hồi lại.
- Mentor đã kết thúc: vẫn mở được (200, `canViewFeedbacks=true`, `canWriteFeedback=false`) [A] `giaphuc` với phân công đã kết thúc Trúc (30/09/2026), nhưng mất quyền vào hồ sơ/tracking (403) và `/goals` (0 bản ghi). Theo code `GetByIdAsync` vẫn trả mục tiêu/IDP/kết quả của Mentee cho Mentor cũ ([E] về nội dung: Mentee Trúc không có mục tiêu nên chưa chứng kiến dữ liệu bị trả ra).

### 5.3 EMP-02 – Hồ sơ/Theo dõi Mentee (`/employees/:id`) – chi tiết: `screens/EMP.md`
- Vào được bằng cách gõ URL (hoặc từ lịch sử trình duyệt); **không có link nào từ MEN-02/MEN-03 sang hồ sơ** (EMP.md:119, EMP-OBS-14) [A].
- 5 tab như EMP-02 (Thông tin, Kết quả, Năng lực/Lịch sử, Phát triển cá nhân, Dự án & Mentoring); với Mentor các khối riêng tư (điểm theo nguồn, độ phủ, hiệu chỉnh) ẩn theo `canViewPrivateDetails=false`. Mục "Đang hướng dẫn (Mentor)" và "Timeline Mentoring" hiện đủ lịch sử.
- Quyền xem dự án & allocation của Mentee: chỉ qua tab này (bảng phân công dự án: dự án, vai trò, Allocation %, từ–đến). Không mở được `/projects/:id` của Mentee nếu mình không thuộc dự án đó (BE yêu cầu thành viên – quan sát với EMP `hoaian`, [E] cho riêng Mentor).

### 5.4 GOL-01 / GOL-02 – Mục tiêu (`/goals`, `/goals/:id`) – chi tiết: `screens/GOL.md`
- GOL-01: tab "Mục tiêu của tôi" và "Mục tiêu được giao" (= mục tiêu của Mentee); bảng có cột STT, không có cột "Mức độ". Nút "Tạo mục tiêu" mở popup GOL-01.M1 với ô "Nhân sự sở hữu mục tiêu" gồm "Bản thân" + Mentee hiện tại (danh sách lấy từ `GET /mentor-assignments?activeOnly=true&mentorId=<tôi>`, `GoalsPage.tsx:91`). Ảnh: `screenshots/ducanh/goals__modal-tao-muc-tieu.png` (đã xem: ô mặc định "DEV8-005 — Nguyễn Đức Anh (Bản thân)"), `.../goals__tab-muc-tieu-duoc-giao-1.png`.
- GOL-02 (chi tiết mục tiêu): thao tác Mentor (theo BE, `GoalService.cs`):

| Thao tác | Điều kiện | Trạng thái chuyển | Loại |
|---|---|---|---|
| Tạo mục tiêu cho Mentee | Mentor hiện tại của chủ, chủ Active (`:122-168`) | → `Draft`, `CreatedBy`=Mentor | [A] |
| Gửi xác nhận | **người tạo**, chủ phải có Mentor hiện tại (`NO_ACTIVE_MENTOR`) (`:210-235`) | Draft → Pending | [A] |
| Xác nhận / Trả về | **bên đối ứng** của người tạo: nếu **Mentee tự tạo** → Mentor xác nhận/trả về; Mentor tạo thì Mentee xác nhận (`:237-285`, `EnsureCounterpartyPermissionAsync:645-659`) | Pending → InProgress / Draft | [A] |
| Hoàn thành (nghiệm thu) | Mentor hiện tại (`:483-508`) | InReview → Completed | [A] |
| Yêu cầu sửa | Mentor hiện tại, lý do bắt buộc (`:510-533`; popup `GOL-02.M1`) | InReview → InProgress | [A] |
| Hủy mục tiêu | Mentor hiện tại, mọi trạng thái chưa kết thúc kể cả Draft, lý do bắt buộc (`:535-565`) | → Cancelled (IDP liên quan → `NeedsAttention`) | [A] |
| Cập nhật tiến độ, thêm minh chứng, gửi nghiệm thu | **chỉ chủ mục tiêu** (`:288`, `:324`, `:450`) | – | Mentor không làm được |
| Tải tệp minh chứng | chủ, Mentor hiện tại, Head (`:426-448`) | – | [A] |
| Xem tab "Phản hồi" | chủ, Mentor hiện tại, Head; HRBP không | – | [A] |
| Sửa mục tiêu Nháp (`PATCH`) | người tạo | – | [B] không có UI |

Dữ liệu minh họa [A] (`GET /goals/{id}` của `thanhcong` cho mục tiêu của An): `isOwner=false`, `isCurrentMentor=true`, 3 cập nhật tiến độ, 1 phản hồi (GOL.md:142). Ảnh tab Phản hồi: `screenshots/thanhcong/goals-ID__own__tab-phan-hoi.png`.
Ghi chú [E]: các bước Gửi xác nhận / Xác nhận / Nghiệm thu / Hủy **chưa chạy được** trong khảo sát (cấm ghi); dữ liệu hiện chỉ có InProgress/Completed.

### 5.5 IDP-01 / IDP-02 – Kế hoạch phát triển (`/plans`, `/plans/:id`) – chi tiết: `screens/IDP.md`
- IDP-01: hai tab "Kế hoạch của nhân sự" (Mentee; mặc định) và "Kế hoạch của tôi" (`PlansPage.tsx:175-184`); cột bảng: Nhân sự | Kế hoạch phát triển | (Mentor – ẩn với Mentor thuần ở tab nhân sự) | Tiến độ | Hạn | Trạng thái | Thao tác; không còn cột Ô 9-Box (lọc 9-Box nằm ở "Bộ lọc nâng cao"). Nút "Tạo IDP từ kết quả đã công bố" chỉ hiện khi `eligible-results` ≥1 (`PlansPage.tsx:123`). Ảnh: `screenshots/ducanh/plans.png` (đã xem: có nút).
- Popup tạo IDP (IDP-01.M1): chọn kết quả đủ điều kiện (Mentee + kỳ) rồi nhập tiêu đề, hạn tổng thể, hạng mục (≥1); form không có trường "định hướng"/"cơ sở lập kế hoạch" (`PlansPage.tsx:259-309`). BE (`CreateFromResultAsync:103-156`): kỳ Published/Closed (`CYCLE_NOT_PUBLISHED`), là Mentor hiện tại (`CURRENT_MENTOR_REQUIRED`), 1 IDP/kết quả (`DUPLICATE_IDP`) → IDP `Draft`, `MentorId`=Mentor. [A] cho nút/danh sách; tạo thật [E] (cấm ghi).
- IDP-02: Mentor xem; "Tạo hạng mục thay thế" khi IDP `NeedsAttention` và có mục tiêu bị hủy (popup IDP-02.M2) [A]/[D]. Sửa IDP nháp và hủy IDP nháp: BE có `PATCH`, `POST …/cancel` nhưng **không có UI** [B].
- Kích hoạt IDP là việc của Mentee, không phải Mentor.
- Quan sát [A]: `ducanh` có 11 kết quả đủ điều kiện (gồm Q1, Q2, Q3 của Dương, Tùng, Ngọc, Tâm, Hương) → có thể tạo IDP cho kết quả cũ của kỳ đã đóng.

### 5.6 TSK-01 / TSK-02 – Phiếu đánh giá (`/tasks`, `/tasks/participant/:pid`, `/tasks/:id`) – chi tiết: `screens/TSK.md`
- Phiếu **Mentor** = chấm trục **Potential** cho 1 Mentee, 5 tiêu chí (learning 30, adaptability 20, initiative 20, responsibility_growth 15, feedback_application 15), `ObservedDays` = số ngày quan hệ giao với kỳ (`06_BUSINESS_WORKFLOWS.md` §3).
- Thực tế [A]: Q3/2026 (đóng) – số phiếu Mentor mỗi Mentor đã điền: ducanh 5, thanhcong 3, quochuy 5, head1 1, haidang 3, quynhtrang 4; tất cả `Submitted`. Q4/2026 (Draft): chỉ **xem trước** (`GET /cycles/{id}/preview`) – ducanh 5, thanhcong 4, quochuy 5, head1 1, haidang 4, quynhtrang 4.
- Hiện **không có kỳ `Open`** → không có phiếu Pending/Draft, `pendingTasksCount=0` ở mọi tài khoản; việc điền/nộp phiếu Mentor là [E] (kỳ Q4 chưa Open; phiếu chỉ sửa khi Cycle=Open trong cửa sổ nộp).
- Mentor **không** thấy điểm các nguồn khác về Mentee và không chấm lại sau khi nộp (khóa khi hết kỳ).

## 6. Không vào được / bị chặn

| Mục | Kết quả | Cơ sở |
|---|---|---|
| `/employees` (danh sách), `/accounts`, `/audit-logs`, `/cycles*`, `/reports`, `/results/:id/review` | FE `ForbiddenPage` 403 [A] ảnh `screenshots/ducanh/employees.png` | `workspaceAccess` |
| `/employees/:id` của người **không phải** Mentee hiện tại (kể cả Mentor của mình, Mentee của Mentee) | BE 403 [A] ducanh→An, ducanh→Huy, quochuy→Lê Thị Hương | `EmployeeService.cs:143-158` |
| `/mentoring/:id` của phân công mình không tham gia | 403 [A] quochuy→phân công của Hương | `MentoringService.GetByIdAsync` |
| `/goals/:id`, `/plans/:id` của người không phải Mentee hiện tại | 403 | `GoalService.GetByIdAsync:93-94`, `IdpService.GetByIdAsync:96-98` |
| Mentee cũ (phân công kết thúc) | Mất hồ sơ/tracking/mục tiêu/IDP [A] giaphuc→Trúc: profile 403, tracking 403, `/goals` 0; vẫn mở được MEN-03 của phân công cũ | – |
| `GET /mentors/coverage`, quản lý Mentor/phân công (`POST/PUT /mentors`, `/mentor-assignments`, `/replace`, `/end`) | 403 (chỉ HRBP ghi; HRBP/Head đọc coverage) | `MentoringService.EnsureHrbp` |
| `GET /results/{id}`, `/cycles/*`, 9-Box, báo cáo | 403 | HRBP/Head |

## 7. Giới hạn quyền (tổng hợp)

1. Mọi quyền ghi/đọc sâu chỉ với **Mentee hiện tại** (kiểm tra theo ngày, mỗi lần gọi). Mentor cũ mất ngay.
2. Không tự đăng ký Mentor, không tự nhận/đổi/kết thúc Mentee (chỉ HRBP). Không có bước Mentor/Mentee chấp thuận; không có "đánh giá Mentor".
3. Không sửa/xóa phản hồi; Mentee không phản hồi lại (MEN-OBS-14).
4. Không cập nhật tiến độ / thêm minh chứng / gửi nghiệm thu thay Mentee (chỉ chủ mục tiêu).
5. Người tạo mục tiêu **không tự xác nhận** (Mentor tạo Draft → Mentee xác nhận; Mentee tạo → Mentor xác nhận) (`CREATOR_CANNOT_RETURN`).
6. Chỉ tạo mục tiêu cho Mentee **Active** và với năng lực hợp lệ (`CompetencyRules`: mức mục tiêu > mức hiện tại).
7. Chỉ xem **điểm cuối** của Mentee; không điểm PM/TL/Head, không độ phủ, không hiệu chỉnh; không xem kết quả chưa công bố (kỳ Draft/Open/Reviewing/Approved: `selectedResult` ở tracking cho Mentor chỉ liệt kê kỳ Published/Closed – EMP.md:147).
8. IDP: chỉ tạo từ kết quả đã công bố; 1 IDP/kết quả; không sửa/hủy bản nháp được trên UI.
9. Phiếu Mentor chỉ sửa khi kỳ `Open` và trong cửa sổ nộp; không chấm cho Mentee đã hết hiệu lực trong kỳ ngoài số ngày giao.
10. Đổi Mentor ở HRBP: IDP Draft/Active/NeedsAttention của Mentee chuyển `MentorId` sang Mentor mới; mục tiêu cũ vẫn ghi `CreatedBy`=Mentor cũ (IDP-02-OBS-6).
11. Giới hạn sức chứa `maxMentees` 1–20, kiểm theo khoảng thời gian (không phải Mentor tự đặt).

## 8. Quan hệ với role khác

- **Employee**: Mentor luôn là Employee (mask 1); các quyền Mentor cộng thêm (OR) vào quyền Employee (05 §tổ hợp). Mentor đồng thời thường là Member/PM/TL dự án và Mentee của người khác – xem `ROLE_MULTI_ROLE_CASES.md`.
- **HRBP**: tạo/sửa Mentor, phân công, đổi, kết thúc; HRBP **không thấy nội dung phản hồi** của Mentor (MEN-OBS-20), nhưng xem được mục tiêu/IDP/hồ sơ.
- **Head**: xem toàn bộ phân công và phản hồi (`canViewFeedbacks`), không ghi. Head có thể là Mentor (head1) – xem mục 8.1.
- **PM/TL**: không tham gia xác nhận/nghiệm thu mục tiêu hay IDP. Cùng người có thể vừa PM vừa Mentor cho cùng một Mentee → hai phiếu nguồn khác nhau cho cùng participant, chỉ gắn nhãn `MultiSourceEvaluators`, không trừ trọng số [A] (ducanh: Hương, Ngọc; quynhtrang: Phúc, Phương; haidang: Huy; thanhcong: Minh, An – nhóm phiếu đa nguồn trong Q3).
- **Mentee**: xem `ROLE_MENTEE.md`.

### 8.1 Mentor là Head hoặc HRBP
- `head1` (BU Head, mask 5) là Mentor của Hải Đăng [A]. `MentoringHome` rẽ nhánh theo `workspaceAccess.people(caps)` (HRBP hoặc Head) → **luôn vào MEN-01** (quản lý), không bao giờ vào MEN-02 (`MentoringHome.tsx:10`) [A] ảnh `screenshots/head1/mentoring.png` (tiêu đề "Mentoring", tab "Mentor (N)" / "Nhân sự chưa có Mentor").
- Để thấy Mentee của mình, head1 phải mở bảng Mentor, chọn dòng của chính mình (Drawer: tab Mentee/Lịch sử) rồi "Xem chi tiết" → MEN-03; ở MEN-03 API cho `canWriteFeedback=true` [A] (`/mentor-assignments/0bad478d…`, `view=true write=true`), nên Head-Mentor vẫn gửi được phản hồi.
- Sidebar Head không có nhóm PHỐI HỢP và không có `/goals`, `/plans`, `/my/results`; muốn tạo mục tiêu/IDP cho Mentee phải gõ URL. `GET /goals` của head1 trả **22 mục tiêu toàn tổ chức** (không phải chỉ Mentee) vì scope Head; `eligible-results` trả 2 kết quả của Hải Đăng [A]. Chi phí UX [E]: giao diện `/goals`, `/plans` của Head khi gõ URL chưa chụp đủ.
- Phiếu: head1 điền Head×PM (Q3: 4) + Mentor (1) = 5 phiếu, **không có phiếu Self** [A].
- HRBP là Mentor: không có tài khoản demo nào (hrbp1/hrbp2 `isCurrentMentor=false`; cả 4 người mask 3/5/9 chỉ head1 có Mentee) → hành vi [E] suy từ code: giống head1 (vào MEN-01, nhóm CÁ NHÂN → Nhiệm vụ đánh giá hiện vì `isCurrentMentor`).

### 8.2 Mentor có nhiều Mentee
- Mỗi Mentee = 1 `MentorAssignment` riêng: 1 dòng ở MEN-02.T1, 1 trang MEN-03, 1 phiếu Mentor mỗi kỳ giao nhau, `reason` ("Mục tiêu hướng dẫn") riêng.
- Sức chứa tối đa `maxMentees` (ví dụ 5/5: ducanh, quochuy). Không có nhóm/so sánh giữa Mentee ngoài bảng MEN-02.T1.
- Tổng hợp phía Mentor chỉ có: `/goals` tab "Mục tiêu được giao" (tất cả Mentee), `/plans` tab "Kế hoạch của nhân sự". Ví dụ: ducanh có 5 Mentee nhưng `GET /goals` chỉ 2 mục tiêu (1 của mình + 1 của Hương) – 4 Mentee chưa có mục tiêu [A].

## 9. Quan sát UI/UX (mã OBS)

Đã có trong `08_UI_UX_OBSERVATIONS.md`: MEN-OBS-1, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22; EMP-OBS-14, EMP-OBS-17; GOL-01-OBS-7, GOL-02-OBS-1, 3, 5, 8; IDP-01-OBS-6, IDP-01-OBS-10, IDP-02-OBS-1, 5, 6; DSH-OBS-19; NAV-OBS-1, 4, 10, 11; TSK. Quan sát mới của tài liệu này:

- **RMR-OBS-1** [A]: Mentor muốn xem hồ sơ Mentee phải gõ URL `/employees/:id`; MEN-02/03 không có liên kết sang hồ sơ (BE cho phép) – tăng EMP-OBS-14.
- **RMR-OBS-2** [A]: Trên môi trường chạy tab "Nhân sự tôi hướng dẫn" luôn lỗi 404 (`my-mentees`), Mentor không có danh sách Mentee ở màn chính; muốn mở MEN-03 phải biết đường dẫn (ảnh `ducanh/mentoring.png`, `haidang/mentoring.png`).
- **RMR-OBS-3** [A, code]: Mentor cũ (phân công kết thúc) vẫn mở được MEN-03 và API chi tiết trả mục tiêu/IDP/kết quả/phản hồi của Mentee (code `GetByIdAsync` không kiểm tra hiệu lực), trong khi hồ sơ/tracking/`/goals` đã 403/0. Hai chuẩn quyền khác nhau cho cùng một người.
- **RMR-OBS-4** [A]: Mentor tạo IDP cho cả kết quả kỳ Q1/Q2 đã đóng (eligible 11 cho ducanh); không có chỉ báo kỳ/độ cũ khi chọn.
- **RMR-OBS-5** [A]: Head là Mentor (head1) được dẫn vào MEN-01 với breadcrumb "Phối hợp > Hướng dẫn (Mentoring)" nhưng menu Head không có nhóm "Phối hợp" và mục sáng là "Phát triển & báo cáo" (ảnh `head1/mentoring.png`).
- **RMR-OBS-6** [A]: Chấm xanh trên "Nhiệm vụ đánh giá" xuất hiện cả khi `pendingTasksCount=0` (ducanh, thihuong, head1).
- **RMR-OBS-7** [A]: Mentor `ducanh` có 5 Mentee nhưng chỉ 1 mục tiêu Mentee tồn tại; không có widget "Mentee chưa có mục tiêu / mục tiêu chờ xác nhận" ở Dashboard (DSH-OBS-19).
- **RMR-OBS-8** [E]: Mentor `thanhcong` (Tín từ 14/09/2026) và `ducanh` (Tâm từ 15/06/2026): Q3 chỉ có phiếu Mentor cho 3 và 5 người (Tín không có phiếu Q3; Tâm Q2 không có) – lý do (có thể do ngưỡng ngày/loại khỏi kỳ) chưa xác minh.
- **RMR-OBS-9** [A]: Bản đầu của `MEN.md` mô tả MEN-02 có 5 thẻ KPI và hàng mở rộng; code hiện tại (`MyMentoringPage.tsx`) đã bỏ, và `MentoringPage` đã đổi sang 2 tab + Drawer 3 tab (`MEN.md` đã được cập nhật 09:30). Ảnh crawl của `ducanh` (không tab, bộ lọc "Tìm theo tên Mentee...") và `quynhtrang` (có thanh tab) thuộc hai phiên bản giao diện khác nhau.

## 10. Chưa xác minh

1. **Lệch build BE/FE**: API đang chạy (build 08:08) không có `/mentor-assignments/my-mentees`, `isCurrentMentee`, DTO `overview/plans/results`, và `GET /mentors` mở cho mọi người; working tree khác nhau → mọi mô tả "theo code" cho các mục này chưa chạy thực tế [E].
2. Mọi thao tác **ghi** của Mentor (tạo mục tiêu/IDP, xác nhận, nghiệm thu, hủy, gửi phản hồi, nộp phiếu Mentor) chưa chạy – cấm ghi; mô tả theo code. Không có kỳ `Open` để điền phiếu.
3. Mentor thấy mục tiêu `Draft`: dữ liệu không có mục tiêu Draft/Pending/Cancelled; chỉ suy từ code (`ListAsync` không lọc status) [E].
4. `quochuy` không có thư mục ảnh (`screenshots/quochuy/`); quan sát dựa API và code.
5. Giao diện `/goals`, `/plans`, `/employees/:id` khi **Head** là Mentor (head1) gõ URL: chưa duyệt đủ bằng ảnh.
6. Mentor là HRBP: không có dữ liệu demo [E].
7. Việc mentee của Mentor cũ thực sự bị lộ dữ liệu ở MEN-03 (RMR-OBS-3) chưa chứng kiến bằng dữ liệu (Mentee Trúc không có mục tiêu/IDP) [E].
8. Lý do một số Mentee không có phiếu Mentor ở kỳ (RMR-OBS-8) [E].
