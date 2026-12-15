# DSH – Dashboard (Tổng quan)

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

Một route `/` duy nhất, `DashboardPage` rẽ sang 4 giao diện khác nhau theo capability. Dữ liệu từ MỘT endpoint `GET /api/v1/dashboard[?cycleId=]` (`ReportsController.cs:22-26` → `ReportingService.GetDashboardAsync`, `ReportingService.cs:104-365`); riêng HrbpDashboard gọi thêm 3 API.

## Mục lục màn

| Mã | Tên | Route | Role hiển thị | Số tab | Số popup |
|---|---|---|---|---|---|
| DSH-01 | `DashboardPage` – bộ chọn biến thể + trạng thái tải/lỗi | `/` | Mọi user đăng nhập | 0 | 0 |
| DSH-02 | Console Quản trị hệ thống | `/` | `isSysAdmin && !isHead && !isHrbp` | 0 | 0 |
| DSH-03 | `HeadDashboard` – Tổng quan BU | `/` | `isHead` (kể cả Head+HRBP, Head+SysAdmin) | 0 | 0 |
| DSH-04 | `HrbpDashboard` – Tổng quan vận hành | `/` | `isHrbp && !isHead` (kể cả HRBP+SysAdmin) | 0 | 0 |
| DSH-05 | Dashboard cá nhân (nhân viên / PM / TL / Mentor / Mentee) | `/` | mọi người còn lại | 0 | 0 |

Tổng: 5 mục, 0 tab, 0 popup.

---

## DSH-01 – `DashboardPage` (chọn biến thể)
**Phân loại**: [A]. **Bằng chứng**: `frontend/src/features/dashboard/DashboardPage.tsx:38-166`.

### 1. Thông tin chung
- Route `/` (route `index` của `MainLayout`, `App.tsx:44`), không guard riêng. Sidebar: mục "Tổng quan" (luôn hiện). BE: `[Authorize]` chung của `ReportsController`, không giới hạn role.
- Thứ tự ưu tiên chọn giao diện (`DashboardPage.tsx:63-165`): 1) `isSysAdminOnly` = `isSysAdmin && !isHead && !isHrbp`; 2) `isHead`; 3) `isHrbp`; 4) còn lại = cá nhân. → Người có nhiều role chỉ thấy giao diện của role ưu tiên cao nhất; Head+HRBP luôn thấy dashboard Head; SysAdmin+HRBP thấy dashboard HRBP (không thấy console SysAdmin, và không có số liệu tài khoản dù BE vẫn trả).
- Trạng thái: đang tải → `Skeleton` 10 dòng; lỗi/không có dữ liệu → `WorkspaceQueryError` "Không thể tải dữ liệu tổng quan." kèm "Thử lại" (403 → trang 403).
- Chọn kỳ: state `selectedCycleId` nằm ở `DashboardPage`; đổi kỳ đổi `queryKey ['dashboard', id]` → vì không giữ dữ liệu cũ, toàn trang (cả bộ chọn kỳ) bị thay bằng Skeleton trong lúc tải lại; state này mất khi rời trang.

### 3. Phạm vi dữ liệu (BE – `GetDashboardAsync`)
BE tính LUÔN phần cá nhân cho mọi role (task, mục tiêu, kết quả, IDP của chính mình: `ReportingService.cs:110-135`), rồi thêm khối theo role:
- `IsHrbp || IsHead` (`:163`): số liệu TOÀN HỆ THỐNG (không lọc theo BU/đơn vị – truy vấn `Employees`, `Projects`, `MentorAssignments`, `DevelopmentPlans`, `AssessmentCycles` không có điều kiện đơn vị): tổng nhân sự `Status=Active`, phân bố cấp bậc, dự án `Active`, thiếu PM/TL, chưa Mentor, chưa IDP (Draft/Active/NeedsAttention), danh sách kỳ không `Cancelled` (mới → cũ, kể cả `Draft`), tiến độ phiếu của kỳ chọn, kết quả 9-Box của "kỳ đã chấm", xu hướng điểm TB các kỳ.
- `IsSysAdmin` (`:314`): `totalAccountsCount`, `activeAccountsCount`, `mustChangePasswordCount`, `recentAuditCount` (7 ngày).
- Kỳ mặc định (`cycleId` không truyền): kỳ ĐẦU TIÊN theo `ObservationStart` giảm dần, không `Cancelled` (kể cả `Draft`): ở dữ liệu hiện tại là `DEV8 · Q4/2026` trạng thái `Draft`.
- "Kỳ đã chấm" (`scoredCycle`, `:~265-275`): kỳ đã chọn nếu trạng thái Reviewing/Approved/Published/Closed; ngược lại kỳ gần nhất có trạng thái đó. Trả vào `latestPublishedCycleId/Name` (tên trường gây hiểu nhầm: có cả kỳ chưa công bố).

### 9. Quan sát chung
- DSH-OBS-1: Tên trường BE `latestPublishedCycle*` thực chất là "kỳ đã chấm" (gồm Reviewing/Approved). FE Head hiển thị lời chú "Số liệu kết quả đánh giá từ kỳ …" khi khác kỳ đang chọn. `ReportingService.cs:~265`, `HeadDashboard.tsx:33-34,81`.
- DSH-OBS-2: Số liệu HRBP/Head là toàn tổ chức nhưng tiêu đề màn ghi "của Business Unit" / "trong BU" (xem DSH-03/04). Bằng chứng: BE không lọc theo đơn vị; `HeadDashboard.tsx:69`, `HrbpDashboard.tsx:266`.
- DSH-OBS-3: Đổi kỳ làm nhấp nháy toàn trang (Skeleton thay cả header). `DashboardPage.tsx:43-51`.
- DSH-OBS-4: Người kiêm nhiều vai trò (Head+HRBP, SysAdmin+HRBP…) chỉ thấy một dashboard; phần số liệu của role còn lại (console SysAdmin; dữ liệu cá nhân) không có chỗ hiển thị. `DashboardPage.tsx:64-66`.
- DSH-OBS-5: HRBP/Head có dữ liệu cá nhân (phiếu, mục tiêu, kết quả) trả về nhưng dashboard của họ không hiển thị phần này; sidebar HRBP/Head cũng không có Mục tiêu/Kế hoạch/Kết quả cá nhân.

### 10. Chưa xác minh
Ảnh giao diện từng role: chờ agent browser.

---

## DSH-02 – Console Quản trị hệ thống
**Phân loại**: [A]. **Bằng chứng**: `DashboardPage.tsx:71-151`. (ảnh: chờ `screenshots/sysadmin/dashboard.png`)

### 1. Thông tin chung
Hiện cho `isSysAdmin && !isHead && !isHrbp` (ví dụ `sysadmin`, mask 9). Mục đích: lối tắt tới ACC-01, AUD-01 và 4 số liệu tài khoản/kiểm toán.

### 2. Bố cục
`WorkspacePageHeader` tiêu đề "Bảng điều khiển Quản trị hệ thống", phụ đề "Quản lý tài khoản, phân quyền vai trò và theo dõi nhật ký bảo mật.", hai nút: "Nhật ký hệ thống" (→ `/audit-logs`), "Quản lý tài khoản" (→ `/accounts`, nút chính). Hàng 4 thẻ số liệu (mỗi thẻ là liên kết): 
1. "Tổng tài khoản" (`totalAccountsCount`, "Tài khoản trong hệ thống") → `/accounts`.
2. "Đang hoạt động" (`activeAccountsCount`, "Tài khoản được phép đăng nhập") → `/accounts`.
3. "Chờ đổi mật khẩu" (`mustChangePasswordCount`, "Tài khoản dùng mật khẩu tạm"; màu cam khi > 0) → `/accounts`.
4. "Thao tác kiểm toán" (`recentAuditCount`, "Trong 7 ngày gần nhất") → `/audit-logs`.
Dưới: hai panel mô tả tĩnh "Tài khoản & Phân quyền" (link "Mở quản lý") và "Nhật ký hệ thống (Audit Logs)" (link "Xem nhật ký").

### 3. Phạm vi dữ liệu
Toàn bộ bảng `Users` (đếm) và `AuditLogs` 7 ngày (`ReportingService.cs:314-320`). Giá trị quan sát (sysadmin): tổng 60, hoạt động 58, chờ đổi MK 0, thao tác 7 ngày 236 (số tăng theo mỗi lần đăng nhập vì `AUTH_LOGIN` cũng được ghi).

### 4. Chức năng
| Chức năng | Ai | API | Loại |
|---|---|---|---|
| Xem 4 chỉ số | SysAdmin | `GET /dashboard` | [A] |
| Chuyển tới Tài khoản / Nhật ký | SysAdmin | – | [A] |

Không có bộ chọn kỳ; không có số liệu nhân sự/đánh giá; ô "Chờ đổi mật khẩu" dẫn tới `/accounts` nhưng trang đó không tự lọc theo "Cần đổi mật khẩu" (không truyền tham số).

### 5-7. Điều hướng/Tab/Popup
Chỉ liên kết tới `/accounts`, `/audit-logs`. Không tab, không popup. (Đối chiếu 09:30: sidebar SysAdmin nay có thêm mục "Nhân sự" `/employees` – `MainLayout.tsx:144` – nhưng console này KHÔNG có lối tắt/thẻ nào tới `/employees`; mã `DashboardPage.tsx` không đổi so với lúc khảo sát.)

### 8. Khác biệt role
Chỉ SysAdmin thuần thấy.

### 9. Quan sát
- DSH-OBS-6: Ô "Chờ đổi mật khẩu" và "Tổng tài khoản" cùng trỏ `/accounts` không kèm bộ lọc; người dùng phải tự lọc "Cần đổi mật khẩu" (ACC-01). `DashboardPage.tsx:106-113`.
- DSH-OBS-7: Hai panel dưới chỉ là đoạn mô tả + liên kết trùng với hai nút ở tiêu đề (lặp điều hướng). `DashboardPage.tsx:124-148`.
- DSH-OBS-8: Mô tả nói tra cứu "công bố kỳ đánh giá và hiệu chỉnh điểm 9-Box", nhưng bộ lọc "Nhóm đối tượng" của audit không có đủ các nhóm (xem AUD-01). 

---

## DSH-03 – `HeadDashboard` ("Tổng quan BU")
**Phân loại**: [A]. **Bằng chứng**: `features/dashboard/HeadDashboard.tsx:21-146`, `CycleTrendChart.tsx`, `ReportingService.cs:163-312`. (ảnh: chờ `screenshots/head1/dashboard.png`)

### 1. Thông tin chung
Hiện khi `caps.isHead` (ưu tiên trên HRBP/SysAdmin). Đối tượng: BU Head (demo: `head1`, `head2`). Tiêu đề "Tổng quan BU", mô tả "Cập nhật tình hình nhân sự, đánh giá và phát triển của Business Unit."

### 2. Bố cục (trên → xuống)
1. Header: tiêu đề + bộ chọn "Kỳ đánh giá" (`Select`, hiện khi có ≥1 kỳ; giá trị `activeCycleId`; liệt kê MỌI kỳ không hủy, mới → cũ, kể cả `Draft`).
2. Dòng chú (nếu có): "Số liệu kết quả đánh giá từ kỳ {tên}." khi kỳ đã chấm ≠ kỳ đang chọn.
3. Hàng 4 thẻ số (mỗi thẻ là Link):
   - "Tổng nhân sự" = `totalActiveEmployees`; mô tả "{activeProjectsCount} dự án đang hoạt động" → `/employees`.
   - "Nhân tài tiềm năng cao" = tổng `nineBoxSummary` các ô 7,8,9; mô tả "% tổng nhân sự" (chia cho tổng nhân sự đang hoạt động, không chia cho số người đã chấm) → trang 9-Box của kỳ đã chấm (hoặc `/cycles` nếu chưa có).
   - "Cần hỗ trợ phát triển" = ô 1,2,4; "% tổng nhân sự" → 9-Box.
   - "Chờ phê duyệt" = `pendingApprovalCount` ("Kết quả đánh giá") → `/cycles/{kỳ đã chấm}/results`.
4. Hàng giữa: panel "Phân bố cấp bậc nhân sự" (donut conic-gradient + chú giải từng cấp bậc: số lượng, %; rỗng → "Chưa có dữ liệu cấp bậc") và panel "Tiến độ kỳ đánh giá" (thanh "Đã hoàn thành {completed}/{eligible} nhân viên (x%)" nếu BE có `activeCycleEligibleParticipants`, ngược lại "Phiếu bắt buộc đã nộp … phiếu"; bên dưới "Tiến độ theo nguồn đánh giá" từng nguồn PM / TL / Mentor / Self với %, "—" khi tổng 0; không có kỳ → "Chưa có số liệu hoàn thành theo nhân viên.").
5. Hàng dưới: panel "Công việc cần xử lý" (4 dòng, mỗi dòng là Link kèm số): "Kết quả cần rà soát" (`pendingReviewCount`) → results; "Nhân viên thiếu dữ liệu đánh giá" (`insufficientDataCount`) → results; "Nhân viên chưa có Mentor" (`employeesWithoutMentorCount`) → `/mentoring`; "Nhân viên chưa có IDP" (`employeesWithoutIdpCount`) → `/plans`. Và panel "Xu hướng Performance & Potential (TB)" (biểu đồ đường 2 series, trục 1–5, tối đa 4 kỳ gần nhất từ kỳ đang chọn trở về trước; rỗng → "Chưa có kết quả để hiển thị xu hướng").

### 3. Phạm vi dữ liệu
- BE `GetDashboardAsync` nhánh `IsHrbp||IsHead` (xem DSH-01 mục 3): toàn tổ chức, không lọc BU.
- Quan sát thực (head1/hrbp1 trả cùng số): nhân sự hoạt động 58, dự án hoạt động 6, chưa có Mentor 10, chưa có IDP 41; kỳ mặc định `DEV8 · Q4/2026` (`Draft`): tiến độ 0/52 nhân viên đủ điều kiện, mọi nguồn 0/0 ("—"); kỳ đã chấm `DEV8 · Q3/2026`: 9-Box {1:2, 3:1, 4:1, 5:27, 6:2, 7:1, 8:4, 9:4} (41 người có hộp), thiếu dữ liệu 6, chờ phê duyệt 0, cần rà soát 0 → "Nhân tài tiềm năng cao" 9 (16%), "Cần hỗ trợ" 3 (5%). Phân bố cấp bậc: Fresher 6, Junior 14, Middle 13, Senior 16, Lead 5, Director 2, Intern 2. Xu hướng: Q1 3.15/3.05, Q2 3.08/3.07, Q3 3.08/3.16.
- FE thêm: `percent()` làm tròn; xu hướng chỉ lấy các kỳ từ kỳ đang chọn trở về trước (`HeadDashboard.tsx:47-49`).
- Khớp BE/FE: nguồn "Head" có trong từ điển `sourceNames` nhưng BE chỉ trả PM/TL/Mentor/Self (`ReportingService.cs:~225`), nên không có dòng "BU Head".

### 4. Chức năng
| Chức năng | Ai | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|
| Chọn kỳ | Head | có ≥1 kỳ | tải lại dashboard theo kỳ | `GET /dashboard?cycleId=` | [A] |
| Mở nhân sự / 9-Box / kết quả / mentoring / IDP | Head | click thẻ hoặc dòng | điều hướng (xem mục 5) | – | [A] |
| Xem xu hướng, phân bố | Head | – | chỉ xem | – | [A] |

### 5. Điều hướng
Thẻ → `/employees` (EMP-01), 9-Box (`/cycles/:id/nine-box`), `/cycles/:id/results`; Công việc: results, `/mentoring`, `/plans`. Nếu chưa có kỳ đã chấm → `/cycles`. Không có link tới hồ sơ từng người.

### 8. So với HRBP
Head: có 9-Box/kết quả/xu hướng/phân bố cấp bậc, không có "Phân bổ theo dự án", "Tình trạng Mentoring", quy trình kỳ.

### 9. Quan sát
- DSH-OBS-9: Mặc định chọn kỳ mới nhất kể cả `Draft`; ở dữ liệu hiện tại màn mở lên toàn số 0 cho phần tiến độ (0/52, nguồn "—") trong khi phần kết quả lại là của kỳ Q3 (có chú thích nhỏ). `ReportingService.cs:~212`.
- DSH-OBS-10: Tỉ lệ "tiềm năng cao"/"cần hỗ trợ" tính trên tổng nhân sự (58) chứ không trên số người đã có kết quả (41): 9/58=16%. `HeadDashboard.tsx:53-54`.
- DSH-OBS-11: Thẻ "Chờ phê duyệt" đếm kết quả `Status != Approved` của kỳ đã chấm — kỳ đã `Closed` (Q3) vẫn có thể báo 0, nhưng với kỳ `Published/Closed` nếu có bản ghi chưa `Approved` sẽ báo nhầm là "chờ phê duyệt". `ReportingService.cs:~290`.
- DSH-OBS-12: "Công việc cần xử lý" trộn việc Head tự làm được (rà soát) với việc Head chỉ xem (chưa có Mentor/IDP do HRBP/Mentor xử lý); đích đến `/plans` là màn của nhân viên/mentor (không có trên sidebar Head).
- DSH-OBS-13: Tiêu đề nói "BU" nhưng dữ liệu toàn tổ chức (DSH-OBS-2).

### 10. Chưa xác minh
- Giá trị khi chọn kỳ `Open/Reviewing` (dữ liệu demo chỉ có Draft + 3 Closed; không tạo/đổi kỳ theo brief).

---

## DSH-04 – `HrbpDashboard` ("Tổng quan")
**Phân loại**: [A]. **Bằng chứng**: `features/dashboard/HrbpDashboard.tsx:185-427`. (ảnh: chờ `screenshots/hrbp1/dashboard.png`)

### 1. Thông tin chung
Hiện khi `isHrbp && !isHead` (HRBP, kể cả HRBP+SysAdmin). Tiêu đề "Tổng quan", mô tả "Điều phối nhân sự và vận hành các quy trình đánh giá trong BU." Có bộ chọn "Kỳ đánh giá" (như Head).

### 2. Bố cục
1. Hàng 4 thẻ KPI (Link): "Tổng nhân sự" (`totalActiveEmployees`) → `/employees`; "Dự án đang hoạt động" (`activeProjectsCount`) → `/projects`; "Mentor" (số mentor khác nhau trong `GET /mentor-assignments?activeOnly=true&pageSize=100`) → `/mentoring`; "Mentee" (số mentee khác nhau; fallback = số có Mentor khi chưa tải xong) → `/mentoring`.
2. Panel "Quy trình kỳ đánh giá {tên kỳ}" (chỉ khi có kỳ): khoảng ngày quan sát (từ `GET /cycles?pageSize=20`), nhãn trạng thái (Open hiển thị "Đang thu thập đánh giá"), stepper 5 bước: Chuẩn bị → Thu thập đánh giá → Rà soát → Phê duyệt → Công bố; ánh xạ `Draft=0, Open=1, Reviewing=2, Approved=3, Published=5, Closed=5, Cancelled=-1` (Published/Closed = cả 5 bước "Hoàn thành"; `Approved` = bước 4 "Phê duyệt" đang "Đang thực hiện"; `Cancelled` → "Kỳ đánh giá đã bị hủy.").
3. Lưới dưới 3 panel: "Phân bổ nhân sự theo dự án" (thanh ngang top 4 dự án theo `activeMemberCount`, link sang `/projects/:id`, dòng "Chưa phân bổ" = tổng nhân sự − tổng thành viên các dự án); "Tình trạng Mentoring" (donut % "Đã phân công" = (tổng − chưa có Mentor)/tổng; chú giải Có/Chưa có Mentor); "Công việc cần xử lý" (+ link "Xem tất cả" → `/cycles`): "Phiếu đánh giá chưa hoàn thành" (= tổng phiếu bắt buộc − đã nộp của kỳ chọn) → `/cycles/{kỳ}/progress`; "Nhân viên chưa có Mentor" → `/mentoring`; "Kỳ đánh giá chờ công bố" (số kỳ `Approved` trong 20 kỳ đầu) → `/cycles`; "Nhân viên chưa có IDP" → `/plans`.

### 3. Phạm vi dữ liệu
- `GET /dashboard`: như DSH-01 (toàn tổ chức). Thêm: `GET /projects?status=Active&pageSize=100` (tối đa 100 dự án), `GET /mentor-assignments?activeOnly=true&pageSize=100` (tối đa 100 quan hệ), `GET /cycles?pageSize=20` (staleTime 30s).
- Quan sát (hrbp1): 58 nhân sự, 6 dự án, chưa Mentor 10 ⇒ Có Mentor 48 (83%); active mentor assignments tổng 48; 41 chưa IDP; kỳ chọn Q4 `Draft` → stepper bước 1 đang thực hiện.
- Số lệch có thể: "Chưa phân bổ" = tổng nhân sự − Σ `activeMemberCount` nên nhân viên tham gia nhiều dự án làm giảm số này (đếm thành viên-dự án, không phải người duy nhất); quan sát thực: 53/58 người có dự án trong danh bạ nhưng Σ thành viên có thể khác. [E] chưa đối chiếu số.
- Mentor/Mentee đếm từ tối đa 100 dòng đầu; hiện tổng 48 < 100 nên đủ.

### 4. Chức năng
Chọn kỳ; click KPI/thanh dự án/việc cần xử lý để điều hướng. Không có thao tác ghi. [A]

### 8. So với Head (DSH-03)
HRBP: không có 9-Box/kết quả/xu hướng/phân bố cấp bậc/chờ phê duyệt; có stepper quy trình kỳ, phân bổ dự án, mentoring.

### 9. Quan sát
- DSH-OBS-14: Stepper cho `Approved` đánh dấu bước "Phê duyệt" là "Đang thực hiện" dù kỳ đã được phê duyệt (chờ công bố); `Published`/`Closed` đều hiện "Hoàn thành" cả 5 bước, không phân biệt đã đóng. `HrbpDashboard.tsx:171-179,330-340`.
- DSH-OBS-15: "Kỳ đánh giá chờ công bố" đếm từ 20 kỳ đầu, không phụ thuộc kỳ đang chọn; link `/cycles` (không lọc). `HrbpDashboard.tsx:225,247-252`.
- DSH-OBS-16: Nhãn "trong BU" nhưng số liệu toàn tổ chức (DSH-OBS-2).
- DSH-OBS-17: "Nhân viên chưa có IDP" dẫn tới `/plans` – màn không có trên sidebar HRBP (xem sidebar-by-role).
- DSH-OBS-18: Thanh phân bổ dự án chỉ hiện top 4; không có liên kết "xem tất cả" (nhãn tiêu đề không có link). `HrbpDashboard.tsx:227-229,347-377`.

### 10. Chưa xác minh
Ảnh giao diện; hành vi khi có kỳ `Open` (không có trong dữ liệu).

---

## DSH-05 – Dashboard cá nhân
**Phân loại**: [A]. **Bằng chứng**: `DashboardPage.tsx:170-335`. (ảnh: chờ `screenshots/hoaian/dashboard.png`)

### 1. Thông tin chung
Hiện cho mọi user không phải Head, không phải HRBP và không phải SysAdmin: nhân viên, PM/TL, Mentor, Mentee (cùng một giao diện – không có widget riêng cho PM/TL hay Mentor/Mentee). SysAdmin (kể cả mask 9 = Employee+SysAdmin) luôn thấy console DSH-02, không bao giờ thấy giao diện cá nhân này.

### 2. Bố cục
1. `WorkspacePageHeader`: "Xin chào, {họ tên}", phụ đề "{chức danh} · {cấp bậc}"; nút "Mục tiêu phát triển" (→ `/goals`) và "Nhiệm vụ đánh giá (n)" (→ `/tasks`, chính, kèm số khi `pendingTasksCount>0`).
2. 4 thẻ: "Phiếu đánh giá chờ nộp" (`pendingTasksCount`; mô tả "Cần hoàn thành trước hạn"/"Đã hoàn thành tất cả") → `/tasks`; "Mục tiêu đang thực hiện" (`activeGoalsCount`; mô tả "n mục tiêu quá hạn"/"Đúng tiến độ") → `/goals`; "Kế hoạch phát triển (IDP)" (`activePlansCount`) → `/plans`; "Kết quả gần nhất" ("Ô n" hoặc "—") → `/my/results`.
3. Panel "Kết quả đánh giá gần nhất" (link "Chi tiết" → `/my/results`): tên kỳ, nhãn "Ô n · tên nhóm" hoặc "Chưa đủ dữ liệu"; hai ô Hiệu suất/Tiềm năng "x / 5"; nút "Kế hoạch phát triển (n)" (→ `/plans`), liên kết "Xem lịch sử các kỳ" (→ `/my/history`). Không có kết quả → "Chưa có kỳ đánh giá nào được công bố cho bạn."
4. Panel "Mục tiêu phát triển hiện tại (n)" (link "Quản lý" → `/goals`): tối đa 6 mục tiêu gần hạn nhất: tên năng lực (hoặc tiêu đề) + "Hoạt động: …", pill trạng thái, "Quá hạn", thanh tiến độ, "Hạn: …"; mỗi dòng link `/goals/:id`. Rỗng → "Bạn chưa có mục tiêu phát triển nào đang thực hiện."
5. Panel "Phiếu đánh giá sắp đến hạn" (chỉ khi có): tối đa 8 phiếu (Pending/Draft, kỳ `Open`, sắp xếp theo hạn nộp): pill nguồn (PM/TL/Mentor/…), tên người được đánh giá, "{kỳ} · Hạn nộp: …", nút "Thực hiện" → `/tasks/:id`.

### 3. Phạm vi dữ liệu
BẢN THÂN: `GetDashboardAsync` đầu hàm (`ReportingService.cs:110-135`): task có `EvaluatorId=tôi` trạng thái Pending/Draft thuộc kỳ `Open`; goal `EmployeeId=tôi` chưa Completed/Cancelled; kết quả của tôi ở kỳ `Published/Closed` (mới nhất trước); IDP của tôi ở Draft/Active/NeedsAttention. `publishedResultsCount` có trong DTO nhưng không hiển thị.
Quan sát: `hoaian`: 1 mục tiêu đang thực hiện, 2 IDP, 3 kết quả đã công bố, kết quả gần nhất Ô 9 (4.0/4.0, Q3/2026), phiếu chờ 0; `haidang`: 1 mục tiêu (1 quá hạn), 1 IDP, Ô 9 (3.9788/4.0).
Lưu ý: "Phiếu chờ" gồm cả phiếu mà tôi là người đánh giá cho người khác (PM/TL/Mentor) lẫn tự đánh giá; FE hiển thị chung dưới tên "Phiếu đánh giá".
Hiệu suất/Tiềm năng của chính mình là điểm cuối (`FinalPerformance/Potential`); BE không trả điểm nguồn riêng (xem EMP-03 về vai trò xem hồ sơ).

### 4. Chức năng
Chỉ xem + điều hướng. [A]

### 8. Khác biệt role
Nhân viên / PM/TL / Mentor / Mentee: giao diện giống nhau; khác biệt chỉ ở sidebar và dữ liệu (ví dụ người có phiếu nhiều nguồn sẽ thấy nhiều dòng phiếu).

### 9. Quan sát
- DSH-OBS-19: PM/TL và Mentor không có chỉ số/danh sách công việc theo vai trò (thành viên dự án, mentee đang hướng dẫn, mục tiêu mentee chờ xác nhận) trên dashboard; chỉ có phiếu đánh giá. Bằng chứng: toàn bộ `DashboardPage.tsx:170-335` chỉ dùng trường cá nhân.
- DSH-OBS-20: "Kế hoạch phát triển (IDP)" và "Mục tiêu phát triển" xuất hiện lặp: thẻ số, nút tiêu đề, nút trong panel kết quả, panel mục tiêu (nhiều lối vào cùng đích `/goals`, `/plans`, `/my/results`). `DashboardPage.tsx:177,196-219,255,267`.
- DSH-OBS-21: Thẻ "Kết quả gần nhất" và panel bên dưới cùng hiển thị một thông tin (Ô và tên nhóm). `DashboardPage.tsx:212-219,225-258`.
- DSH-OBS-22: Mô tả "Cần hoàn thành trước hạn" hiển thị mà không nêu hạn; hạn chỉ có ở panel dưới khi mở.
- DSH-OBS-23: Mentee-only không thấy gì về mentor của mình; IDP/mục tiêu chỉ qua thẻ chung.

### 10. Chưa xác minh
Giao diện với trường hợp có phiếu chờ (dữ liệu hiện `pendingTasksCount=0` cho mọi tài khoản vì không có kỳ `Open`). [E] đọc code.
