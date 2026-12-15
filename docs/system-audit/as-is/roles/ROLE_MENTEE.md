# ROLE_MENTEE – Vai trò Mentee (AS-IS)

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). MEN-02 chỉ còn bảng/khối thông tin (không KPI, không hàng mở rộng); thanh tab chỉ khi ≥ 2 tab; IDP-01/GOL-01 đổi cột. API đang chạy vẫn thiếu `isCurrentMentee` (kiểm tra lại 09:24: `my-mentees` vẫn 404).

Ngày khảo sát: 15/12/2026. Nguồn sự thật: code (BE `backend/src/TalentHub.API`, FE `frontend/src`), API GET trên môi trường chạy (`localhost:5270`), ảnh crawl `screenshots/`. Tài khoản demo: `thihuong` (Mentee thuần), `haidang` và `quochuy` (vừa Mentee vừa Mentor).

Ký hiệu: [A] đã triển khai & quan sát được; [B] có trong code, không có UI; [C] có trên UI nhưng lỗi/không chạy; [D] chỉ chạy có điều kiện; [E] chưa xác minh được.

**Quy ước "lệch build" (quan trọng):** API đang chạy là bản build cũ hơn working tree (khởi động 08:08; file BE sửa 08:11). Trên bản chạy, `capabilities` **không có `isCurrentMentee`** (đã gọi lại `POST /auth/login` hôm nay: chỉ 8 trường). Vì vậy tài liệu này tách rõ:
- **Theo code** = hành vi của working tree (FE `MainLayout.tsx:118,125`, `MyMentoringPage.tsx`; BE `AuthService.cs:276-309` có `IsCurrentMentee`).
- **Theo môi trường chạy** = hành vi quan sát được trên instance đang chạy (ảnh + API).

---

## 1. Mục đích

Mentee là nhân sự **được hướng dẫn** bởi một Mentor trong một khoảng thời gian. Với Mentee, hệ thống phục vụ:
1. Biết ai đang hướng dẫn mình (tên, lĩnh vực, chuyên môn, "mục tiêu hướng dẫn") và đọc góp ý của Mentor (MEN-02 tab "Người hướng dẫn của tôi", MEN-03).
2. Xác nhận / trả về mục tiêu do Mentor lập; tự lập mục tiêu (Nháp) và gửi Mentor xác nhận; cập nhật tiến độ, thêm minh chứng, gửi nghiệm thu (GOL).
3. Xác nhận & kích hoạt IDP do Mentor lập (IDP-02).
4. Nhận Mentor phiếu Potential (do Mentor chấm) – nhưng không thấy chi tiết phiếu.

Mentee **không phải role hệ thống**: không có bit trong `RolesMask`; chỉ là quan hệ dữ liệu `MentorAssignment`. Luồng Mentor→Mentee là một chiều (MEN-OBS-14).

## 2. Điều kiện phát sinh

| Khái niệm | Điều kiện | Nguồn |
|---|---|---|
| Là Mentee | HRBP tạo `MentorAssignment` (Mentor Active có `MentorProfile` Active, Mentee Active, 1 Mentee chỉ 1 Mentor tại 1 thời điểm – `MENTEE_OVERLAP`) | `MentoringService.CreateAsync` |
| **`isCurrentMentee`** | Tồn tại phân công `MenteeId=tôi`, `StartOn ≤ hôm nay`, (`EndExclusive` null hoặc `> hôm nay`) | **Theo code**: `AuthService.cs:284-309`. **Theo môi trường chạy**: field không có trong phản hồi → FE đọc `undefined` = false |
| Mentee có "Mentor hiện tại" (cho quyền goal/IDP) | cùng điều kiện, tính lại mỗi lần gọi | `GoalService.GetActiveMentorAssignmentAsync`, `IdpService.IsCurrentMentorOfAsync` |

Số liệu [A] (GET): 58 nhân sự Active, 48 có Mentor (= 48 Mentee), 10 chưa có Mentor (gồm 2 HRBP, 2 Head, 1 SysAdmin). 14/15 Mentor cũng là Mentee → Mentee thuần ≈ 34 người. Phân công "sắp hiệu lực" (bắt đầu tương lai) và "đã kết thúc" (3) không bật cờ.

Demo:

| Tài khoản | Họ tên | Mentor hiện tại | Ghi chú |
|---|---|---|---|
| `thihuong` | Lê Thị Hương | Nguyễn Đức Anh (`ducanh`, từ 01/01/2026) | Member BNK 40% + ERP 60%; chỉ là Mentee (T5) |
| `haidang` | Bùi Hải Đăng | Trần Quốc Bảo (`head1`, BU Head) | Đồng thời Mentor 4 người; TL BNK / PM DAT / Member ERP |
| `quochuy` | Huỳnh Quốc Huy | Bùi Hải Đăng (`haidang`) | Mentor 5 người; Member BNK. Không có thư mục ảnh |

## 3. Phạm vi dữ liệu (điều kiện BE)

| Dữ liệu | Mentee thấy | Điều kiện BE | Quan sát |
|---|---|---|---|
| Phân công của mình `GET /mentor-assignments` | Phân công mình là Mentee (mọi thời điểm) | `MentoringService.ListAsync:40-44` | [A] thihuong: 1 (Đức Anh→Hương) |
| Chi tiết `GET /mentor-assignments/{id}` | Tên Mentor, lĩnh vực, chuyên môn, `reason`, **toàn bộ mục tiêu của mình** (kể cả Cancelled), **phản hồi** của phân công, (code mới) tổng quan năng lực, IDP, kết quả | Người tham gia: `canViewFeedbacks = isParticipant`; `canWriteFeedback` chỉ Mentor (`GetByIdAsync`) | [A] thihuong 200, `canViewFeedbacks=true`, `canWriteFeedback=false`, 1 mục tiêu, 1 phản hồi; quochuy (là Mentee của haidang) `view=true write=false`. `overview/plans/results` **không có** trong phản hồi môi trường chạy |
| Hồ sơ Mentor `GET /employees/{mentor}` | **Không** (403) | chỉ chính chủ / HRBP / Head / Mentor hiện tại của người đó | [A] thihuong→ducanh 403 (profile + tracking), quochuy→haidang 403 |
| Mục tiêu `GET /goals` | Mục tiêu của mình (và mentee nếu cũng là Mentor) | `GoalService.ListAsync:32-58` | [A] thihuong 1 (do ducanh tạo, InProgress); haidang 3; quochuy 5 |
| IDP `GET /development-plans` | IDP của mình | `IdpService.ListAsync:51-86` | [A] thihuong 2: "Q3 · Nghiệp vụ đối soát ERP – Core Banking" **Active**, "Q1 · …" **Draft** (`isOwner=true`) |
| Kết quả `/me/results`, tracking của mình | Kỳ Published/Closed, điểm cuối; **không** điểm theo nguồn | `ResultService` sanitize | [A] thihuong: 3 kỳ (Q1–Q3) |
| Phiếu | Chỉ phiếu mình điền: **Self** (và phiếu nếu mình cũng là PM/TL/Mentor/Head). Không thấy phiếu Mentor chấm về mình | `EvaluatorId=tôi` | [A] thihuong `my-grouped`: 3 nhóm (Self Q1/Q2/Q3 đã nộp) |
| Danh sách Mentor `GET /mentors` | Theo code: 403. Môi trường chạy: 200, 15 hồ sơ | `MentorProfileService.cs:32-34` | [A] thihuong 200 (lệch build); FE không gọi ở màn Mentee |

## 4. Sidebar và route

**Theo code** (`MainLayout.tsx:105-128`): Mentee (không HRBP/Head/SysAdmin) có CÔNG VIỆC CÁ NHÂN (Nhiệm vụ đánh giá, Mục tiêu phát triển, Kế hoạch phát triển, Kết quả cá nhân) và nhóm **PHỐI HỢP → Hướng dẫn (Mentoring)** khi `isCurrentMentee` (cộng "Dự án" nếu PM/TL).

**Theo môi trường chạy** [A]: do thiếu `isCurrentMentee`:

| Tài khoản | Sidebar thực tế | Ảnh |
|---|---|---|
| `thihuong` (Mentee thuần) | Tổng quan + CÔNG VIỆC CÁ NHÂN (4 mục). **Không có PHỐI HỢP, không có Mentoring** (T5) | `screenshots/thihuong/mentoring.png` (đã xem) |
| `haidang` (Mentee+Mentor+TL/PM) | + PHỐI HỢP: Dự án, Hướng dẫn (có do `isCurrentMentor`) | `screenshots/haidang/mentoring.png` (đã xem) |
| `quochuy` (Mentee+Mentor) | PHỐI HỢP: Hướng dẫn (có do `isCurrentMentor`) | không có ảnh |

Route Mentee truy cập: `/`, `/tasks*`, `/goals`, `/goals/:id` (mục tiêu của mình), `/plans`, `/plans/:id` (IDP của mình), `/my/results`, `/my/history`, `/employees/:id` **chỉ của chính mình** (menu tài khoản → "Hồ sơ cá nhân"), `/mentoring`, `/mentoring/:id` (phân công của mình). `/mentoring` vẫn mở bằng URL kể cả khi không có menu.

## 5. Màn hình Mentee truy cập

### 5.1 MEN-02 – tab "Người hướng dẫn của tôi" (`/mentoring`, `MyMentoringPage.tsx` – `MyMentor`) – chi tiết: `screens/MEN.md`
- **Theo code**: hiển thị khi `isCurrentMentee`. Mentee thuần: tab mặc định là Mentee, **không hiện thanh tab** vì chỉ có 1 tab (`tabs.length > 1` mới vẽ `PageTabs`) → người dùng thấy ngay nội dung, không thấy chữ "Người hướng dẫn của tôi". Mentee+Mentor: 2 tab, mặc định "Nhân sự tôi hướng dẫn".
- **Theo môi trường chạy** [A]: Mentee thuần → khung rỗng "Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu." – sai sự thật (thihuong có Mentor). Ảnh `screenshots/thihuong/mentoring.png`. Mentee+Mentor (haidang, quochuy): chỉ thấy phần Mentor (bảng lỗi "Không tìm thấy dữ liệu" vì `my-mentees` 404) – ảnh `screenshots/haidang/mentoring.png`; phần Mentee không hiển thị. Phân loại: [D] theo code / [C] theo môi trường chạy.
- Nội dung tab (code): 
  1. Khối Mentor: avatar + tên, "Hướng dẫn bạn từ dd/mm/yyyy", Lĩnh vực hướng dẫn, Chuyên môn, Mục tiêu hướng dẫn (= `reason` HRBP nhập khi phân công).
  2. "Mục tiêu phát triển của tôi (n)": bảng Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác "Xem chi tiết" → `/goals/:id`; link "Xem tất cả mục tiêu" → `/goals`. n lấy từ `GET /mentor-assignments/{id}` – **gồm cả mục tiêu đã hủy**.
  3. "Góp ý từ người hướng dẫn (n)": danh sách tác giả, giờ, nhãn mục tiêu, nội dung (chỉ đọc).
  4. "Người hướng dẫn trước đây": mọi phân công `!isActive` (kể cả chưa bắt đầu) – chỉ tên + khoảng thời gian.
  5. Không có phân công hiện tại: "Bạn chưa được phân công người hướng dẫn."
- API: `GET /mentor-assignments?menteeId=<tôi>&pageSize=50` (chọn `isActive`) rồi `GET /mentor-assignments/{id}` – **cả hai chạy được trên môi trường chạy** [A]; chỉ thiếu cờ để hiện tab.
- Không có popup, không có nút nào ghi dữ liệu: Mentee không đổi/yêu cầu Mentor, không đánh giá Mentor.

### 5.2 MEN-03 – Chi tiết Mentoring (`/mentoring/:id`)
- Mentee không có đường dẫn trên UI trên môi trường chạy (menu ẩn); **vào được bằng URL** [A]: `thihuong` mở phân công của mình (4 tab): ảnh `screenshots/thihuong/mentoring-ID__own.png`, `...__tab-tong-quan-nang-luc.png`, `...__tab-ket-qua-danh-gia.png`, `...__tab-ke-hoach-muc-tieu.png`, `...__tab-lich-su-huong-dan.png` (đã xem: 1 phản hồi 08/11/2026 của Nguyễn Đức Anh, gắn mục tiêu "Thực hành đối soát UAT giữa ERP và Banking", không có form gửi).
- Theo code (MEN-03 chi tiết trong `screens/MEN.md`): tiêu đề = tên **chính Mentee**; phụ đề "Người hướng dẫn: X · từ – hiện tại"; tab: T1 Tổng quan năng lực (hồ sơ của chính mình), T2 Kết quả đánh giá (đã công bố), T3 Kế hoạch & mục tiêu, T4 Lịch sử hướng dẫn (phản hồi, **không có form** vì `canWriteFeedback=false`).
- Phân công của người khác → 403 (ForbiddenPage) [A] (crawl `hoaian` → phân công `99357695…` Gia Phúc→Hải Yến; ảnh `screenshots/hoaian/mentoring-ID__pool.png`).

### 5.3 GOL-01 / GOL-02 – Mục tiêu – chi tiết: `screens/GOL.md`
Mentee là **chủ mục tiêu**:

| Thao tác | Điều kiện | Loại |
|---|---|---|
| Xem "Mục tiêu của tôi" | mọi mục tiêu có `EmployeeId=tôi`, kể cả do Mentor tạo (22/22 mục tiêu hiện tại do Mentor tạo – GOL-01-OBS-7); bảng có cột STT, không có cột "Mức độ" | [A] |
| Tạo mục tiêu cho mình (Nháp) | popup chỉ có "Bản thân" nếu không là Mentor | [A] (mở popup); tạo thật [E] |
| **Gửi xác nhận** (Draft→Pending) | người tạo = Mentee **và** Mentee phải có Mentor hiện tại (`NO_ACTIVE_MENTOR`) | [A]/[D], ghi [E] |
| **Xác nhận / Trả về** (Pending) | khi **Mentor là người tạo** → Mentee là bên đối ứng (`EnsureCounterpartyPermissionAsync:645-659`; FE `GoalDetailPage.tsx:118-121`); trả về cần lý do | [A]/[D] – hiện **không có mục tiêu Pending/Draft** trong dữ liệu → chưa quan sát bước này [E] |
| Cập nhật tiến độ | chỉ chủ, mục tiêu `InProgress` (`GoalService.cs:288`) | [A] |
| Thêm minh chứng (Text/Link/File) | chỉ chủ, `InProgress` (`:324`, `:364`) | [A] |
| Gửi nghiệm thu (InProgress→InReview) | chủ; tiến độ 100%, ≥1 minh chứng, có Mentor hiện tại (`:450`) | [A] |
| Hủy mục tiêu | **Không** (chủ không tự hủy; chỉ Mentor) | giới hạn |
| Xem tab "Phản hồi" của mục tiêu | chủ, Mentor hiện tại, Head (`canViewFeedbacks`) | [A] |

Ảnh: `screenshots/thihuong/goals-ID__own.png`, `...goals-ID__own__tab-phan-hoi.png`, `...goals-ID__own__tab-tien-do-minh-chung.png`, `...goals__tab-muc-tieu-duoc-giao-0__muc-tieu-cua-toi-1.png`.

### 5.4 IDP-01 / IDP-02 – Kế hoạch phát triển – chi tiết: `screens/IDP.md`
- IDP-01: Mentee thấy IDP của mình (bảng: Kế hoạch phát triển | Mentor | Tiến độ | Hạn | Trạng thái | Thao tác); Mentee thuần **không thấy thanh tab** (tab "Kế hoạch của nhân sự/của tôi" chỉ có với Mentor hiện tại/HRBP/Head); **không** có nút "Tạo IDP" (chỉ Mentor). Ảnh `screenshots/thihuong/plans.png` (có thể thuộc giao diện cũ [E]).
- IDP-02: nút **"Xác nhận & Kích hoạt IDP"** chỉ khi IDP `Draft` và `isOwner` (`IDP-02`): BE `ActivateAsync` (`IdpService.cs:204-254`): `Draft→Active`, tự tạo **một mục tiêu `InProgress` cho mỗi hạng mục** (`CreatedById` = Mentor của IDP). Popup xác nhận IDP-02.M1. Mentee không có "Từ chối / Yêu cầu sửa IDP" (IDP-02-OBS-1).
- Xác nhận hạng mục thay thế (khi IDP `NeedsAttention`) → tạo mục tiêu mới.
- Quan sát [A]: `thihuong` có 1 IDP Draft Q1 ("Q1 · Nghiệp vụ đối soát ERP – Core Banking") chưa kích hoạt dù đã có IDP Q3 Active – chờ thao tác Mentee; kích hoạt thật [E] (ghi).
- Ảnh: `screenshots/thihuong/plans-ID__own.png`, `plans.png`.

### 5.5 Các màn cá nhân khác
- TSK-01/02: phiếu Self (và nếu cũng là Mentor/PM/TL thì phiếu khác). `thihuong`: 3 phiếu Self Q1–Q3 đã nộp (Q3 `Submitted`); `haidang`, `quochuy` Q3 Self `Expired` (không nộp) [A].
- `/my/results`, `/my/history` (EmployeeTrackingView của chính mình): kết quả cuối kỳ Published/Closed, không có điểm theo nguồn; ảnh `screenshots/thihuong/my-results.png`, `my-history.png`.
- Dashboard cá nhân: không có widget "Mentor của tôi" (DSH-OBS-23).

## 6. Không vào được

| Mục | Kết quả | Ghi chú |
|---|---|---|
| Hồ sơ/tracking của **Mentor** (`/employees/{mentor}`) | 403 [A] | EMP.md:140; ảnh trang lỗi; xem mục 3 |
| Hồ sơ người khác (không phải mình) | 403 | `EmployeeService.cs:143-158` |
| `/mentoring/:id` của phân công người khác | 403 [A] | |
| `/goals/:id`, `/plans/:id` của người khác | 403 | |
| `/employees` (danh sách), `/accounts`, `/audit-logs`, `/cycles*`, `/reports` | ForbiddenPage [A] (đã xem ảnh `ducanh/employees.png` và crawl `hoaian` cùng quyền Employee; ảnh `thihuong/employees.png`, `cycles.png`, `reports.png` tồn tại, chưa mở xem) | |
| Quản lý Mentor/phân công, `mentors/coverage` | 403 | chỉ HRBP/Head |
| Phiếu PM/TL/Mentor/Head chấm về mình | không có API cho Mentee | |
| Kết quả chưa công bố | không | |

## 7. Giới hạn quyền (những gì Mentee không làm được)

1. **Không đánh giá / phản hồi Mentor**; không trả lời góp ý; không có entity "đánh giá Mentor" (MEN-OBS-14).
2. Không đề nghị đổi Mentor, không tự kết thúc quan hệ (chỉ HRBP `replace`/`end`).
3. Không xem hồ sơ Mentor (403) – chỉ thấy tên, lĩnh vực, chuyên môn, "mục tiêu hướng dẫn" trong MEN-02/03.
4. Không hủy / nghiệm thu / yêu cầu sửa mục tiêu; không tạo IDP; không sửa/hủy IDP.
5. Không từ chối/chỉnh sửa IDP (chỉ kích hoạt cả gói).
6. Không thấy điểm theo nguồn, độ phủ, phiếu Mentor chấm mình; chỉ điểm cuối đã công bố.
7. Mục tiêu do Mentor tạo: người tạo không tự xác nhận → Mentee xác nhận/trả về; Mentee không sửa Nháp (BE `PATCH` có, FE không – GOL-02-OBS-3 [B]).
8. Một Mentee chỉ có **1 Mentor tại một thời điểm** (`MENTEE_OVERLAP`); có thể có Mentor kế tiếp qua `replace`.
9. Khi Mentor đổi (`replace`): Mentee tự mất quyền của Mentor cũ và được Mentor mới; IDP mở chuyển `MentorId` nhưng mục tiêu giữ `CreatedBy` cũ (IDP-02-OBS-6).
10. Với phân công đã kết thúc: MEN-02 chỉ liệt kê tên Mentor trước đây + khoảng thời gian, không có liên kết mở chi tiết (MEN-03 của phân công cũ vẫn mở được bằng URL vì BE chỉ kiểm tra "là người tham gia", không kiểm tra còn hiệu lực).

## 8. Quan hệ với role khác

- **HRBP**: phân công/đổi/kết thúc; không thấy nội dung phản hồi.
- **Head**: xem toàn bộ, kể cả phản hồi. Head có thể là Mentor của Mentee (head1→Hải Đăng).
- **Mentor**: nguồn mọi hành động chính với Mentee (tạo mục tiêu, IDP, xác nhận/nghiệm thu, phản hồi, phiếu Potential) – xem `ROLE_MENTOR.md`.
- **PM/TL**: không tham gia mentoring; Mentee có thể cùng lúc là Member/TL/PM (haidang: TL BNK, PM DAT, Member ERP).
- **Vừa Mentor vừa Mentee** (14/15 Mentor): quyền cộng hợp; MEN-02 2 tab (theo code), mặc định tab Mentor, không có chỉ báo số việc ở tab còn lại (MEN-OBS-16). Quan hệ chuỗi hiện thực [A]: Trần Quốc Bảo → Bùi Hải Đăng → {Huỳnh Quốc Huy, Vũ Thành Công, …}; Huy → Nguyễn Đức Anh → {Hương, Tâm, …}; Công → Trần Quang Minh. Cấm vòng khép kín (`MENTORING_CYCLE_DETECTED`).
- **Phiếu phát sinh cho Mentee** [A] (Q3, qua `GET /assessment-tasks` bằng HRBP, đếm phiếu **nhận**): thihuong 7 (Mentor 1 + PM×Member 2 + TL×Member 3 + Self 1); haidang 6 (Mentor 1, PM×Member 1, TL×Member 2, PM×TL 1, Self 1); quochuy 4 (Mentor 1, PM×Member BNK 1, TL×Member BNK 1, Self 1). Mỗi Mentee nhận đúng **1 phiếu Mentor mỗi kỳ** (mỗi quan hệ giao kỳ → 1 phiếu).

## 9. Quan sát UI/UX (mã OBS)

Đã có: MEN-OBS-11, 12, 13, 14, 15, 16, 17, 18; DSH-OBS-23; GOL-01-OBS-7; GOL-02-OBS-3, 5; IDP-02-OBS-1, 6; NAV-OBS-11. Mới của tài liệu này:

- **RME-OBS-1** [A]: Môi trường chạy – Mentee thuần không có menu Mentoring; `/mentoring` hiện câu "chưa được phân công … và chưa có người hướng dẫn" dù đang có Mentor (ảnh `thihuong/mentoring.png`). Trong khi `/mentoring/:id` của chính mình vẫn mở được bằng URL (ảnh `thihuong/mentoring-ID__own*.png`) → hai trạng thái mâu thuẫn.
- **RME-OBS-2** [A, code]: Mentee thuần theo code không thấy thanh tab (chỉ 1 tab); tên tab "Người hướng dẫn của tôi" không bao giờ hiển thị cho nhóm này.
- **RME-OBS-3** [A]: Mentee không có đường dẫn trên UI tới MEN-03; tab "Kế hoạch & mục tiêu", "Tổng quan năng lực" chỉ hiển thị lại dữ liệu mình đã có ở `/goals`, `/plans`, `/my/results` (MEN-OBS-13, 21).
- **RME-OBS-4** [A, code]: Số "Mục tiêu phát triển của tôi (n)" ở MEN-02 đếm cả mục tiêu đã hủy (`GetByIdAsync` không lọc status), khớp với `/goals` (cũng không lọc status) nhưng **khác** bảng của Mentor ở MEN-02.T1 (`my-mentees` loại mục tiêu hủy) – cùng mục tiêu, hai con số tùy người xem (MEN-OBS-12).
- **RME-OBS-5** [A]: "Mục tiêu hướng dẫn" ở khối Mentor chính là `reason` HRBP nhập khi phân công (MEN-OBS-9); Mentee thấy ghi chú quản trị chứ không phải mục tiêu của chính mình.
- **RME-OBS-6** [A]: `thihuong` có IDP Q1 `Draft` cùng IDP Q3 `Active`; UI không cảnh báo IDP Draft quá cũ (Q1 của năm) đang chờ kích hoạt.
- **RME-OBS-7** [A, code]: "Người hướng dẫn trước đây" gộp phân công đã kết thúc và phân công chưa bắt đầu (MEN-OBS-15).

## 10. Chưa xác minh

1. Hành vi MEN-02 tab Mentee **theo code** chưa chạy trên instance thật (build chưa có `isCurrentMentee`); nội dung 5.1 là theo code + ảnh môi trường chạy (khung rỗng).
2. Bước xác nhận / trả về mục tiêu và kích hoạt IDP chưa quan sát bằng thao tác thật (cấm ghi) và dữ liệu hiện không có mục tiêu Pending/Draft [E].
3. Nội dung `overview/plans/results` trong MEN-03 cho Mentee: chưa có trong API đang chạy [E].
4. `quochuy` không có ảnh; mô tả theo API/code. `haidang` ảnh MEN-03 (`mentoring-ID__own.png`) chưa xem nội dung (chỉ xác nhận tồn tại bằng `ls`).
5. Số Mentee thuần ≈ 34 là suy ra (48 Mentee − 14 Mentor-kiêm-Mentee), chưa liệt kê tên.
6. Hành vi khi Mentee có phân công bắt đầu tương lai (không có dữ liệu thật; theo code không bật cờ, không có menu) [E].
