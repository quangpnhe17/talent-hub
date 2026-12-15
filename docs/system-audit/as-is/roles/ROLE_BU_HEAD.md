# ROLE – BU Head (Trưởng phòng ban / BU Head) – AS-IS

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

> Tài liệu hiện trạng, góc nhìn người dùng. Tổng hợp từ `02_ROLE_INVENTORY`, `03_NAVIGATION_INVENTORY`, `05_PERMISSION_DATA_SCOPE_MATRIX`, `06_BUSINESS_WORKFLOWS`, `07_STATUS_LIFECYCLE`, `08_UI_UX_OBSERVATIONS`, `screens/*.md`, `_evidence/*` và kiểm chứng lại bằng code + API GET (đăng nhập `head1`, `head2`, chỉ đọc) ngày 15/12/2026. Không ghi dữ liệu, không sửa code.
> Phân loại: [A] hoạt động · [B] có ở code, không có trên UI · [C] có trên UI nhưng chưa chạy · [D] có điều kiện · [E] chưa xác minh được.
> Mã màn (CYC-01, RES-03...) theo `screens/*.md`; mã quan sát (CYC-OBS-1...) theo `08_UI_UX_OBSERVATIONS.md`.
> Lưu ý nguồn: working tree đang sửa dở (đợt "list-redesign"; `HeadEmployeeDirectory.tsx`, `AccountsPage.tsx`, `MainLayout.tsx`... sửa đến 09:22). Đã đối chiếu lại lúc 09:30 15/12/2026: mục dưới ghi theo **code hiện tại**; ảnh `screenshots/head1/*` chụp trước đợt đổi nên có chỗ không còn khớp (bảng Nhân sự, trang Tài khoản). Từ 09:15 Head CHỈ XEM danh sách nhân sự và tài khoản (mọi quyền ghi hai nhóm này thuộc SysAdmin).

---

## 1. Mục đích và trách nhiệm

Theo code, BU Head là người **chốt kết quả đánh giá** và **theo dõi toàn cảnh nhân tài/phát triển**:

| Trách nhiệm | Cụ thể | Loại |
|---|---|---|
| Rà soát nhận xét | Viết "Nhận xét tổng hợp" (10–2000 ký tự) cho từng kết quả khi kỳ `Reviewing` | [D] cần kỳ Reviewing, chưa Approved, không phải kết quả của mình |
| Hiệu chỉnh (calibration) | Ghi đè Performance/Potential (1–5, bước 0,05) + lý do 20–2000 ký tự; ô 9-Box tính lại | [D] như trên + kết quả có đủ dữ liệu (`RawBox != null`) |
| Phê duyệt | Từng kết quả (cần nhận xét đã lưu ≥10 ký tự) và **toàn kỳ** (khi mọi người đủ điều kiện đã `Approved`) | [D] |
| Chấm phiếu | Là **người đánh giá nguồn `Head`**: chấm **PM** của dự án mình được gán (phiếu Head→PM); đồng thời có thể là Mentor | [A] khi kỳ Open (hiện chưa có kỳ Open) |
| Theo dõi | Dashboard "Tổng quan BU", Nhân sự, Dự án, Mentoring (chỉ xem), Kỳ/tiến độ (chỉ xem), 9-Box, "Phát triển & báo cáo" | [A] |
| Xem tài khoản | Xem danh sách tài khoản (chỉ đọc; Head KHÔNG còn Cấp tài khoản / Đổi vai trò / Đặt lại mật khẩu – từ 09:15 chỉ SysAdmin; trước đó làm được) | [A] xem (xem mục 5.14) |

Không làm được: tạo/mở/huỷ/công bố/đóng kỳ, CRUD nhân sự/dự án/phân công/Mentor (nhân sự: chỉ SysAdmin; dự án/Mentor/kỳ: chỉ HRBP), cấp tài khoản/phân quyền/reset mật khẩu (chỉ SysAdmin), đọc nhật ký hệ thống (chỉ SysAdmin). Chi tiết mục 8.

## 2. Điều kiện có role

### 2.1 Role hệ thống (`RolesMask` bit 4 = BUHead)
- `Models/Enums.cs:3-11`: `Employee=1, HRBP=2, BUHead=4, SysAdmin=8`. Mọi tài khoản luôn có bit 1. Head thuần = mask **5**.
- Gán bởi: tạo tài khoản và đổi role (`POST /employees/{id}/account`, `PATCH /users/{id}/roles`) – CHỈ SysAdmin (`EmployeeService.cs:602,646`; trước 09:15 SysAdmin/Head cấp, đổi được bit Head; HRBP không). Hiệu lực ngay (`TokenVersion+1`). Bảo vệ: không thu hồi/khoá **Head cuối cùng** (`LAST_HEAD_PROTECTED`). [A] (đọc code; không POST thử)
- Cờ FE: `capabilities.isHead` (tính ở `AuthService.BuildUserDtoAsync`). API thực: `head1` → `rolesMask=5, isHead=true, isCurrentMentor=true, isCurrentPmOrTl=false, pendingTasksCount=0, totalTasksCount=14`; `head2` → `isHead=true`, mọi cờ khác false, `totalTasksCount=7` (đã GET lại ngày 15/12/2026). Nhãn góc phải: "BU Head"; dòng dưới logo: "BU Management" (ảnh `screenshots/head1/dashboard.png`).

### 2.2 Phân biệt "Head hệ thống" và "Head của dự án"
| | Head hệ thống (`RolesMask & 4`) | Head của dự án (`ProjectHeadAssignment`) |
|---|---|---|
| Là gì | Quyền chức năng: duyệt kết quả, xem toàn bộ, báo cáo phát triển (đổi role: chỉ còn SysAdmin từ 09:15) | Quan hệ theo thời gian dự án ↔ Head `[StartOn, EndExclusive)` |
| Ai gán | SysAdmin | **HRBP** (PRJ-03.M4 "Gán/Đổi BU Head"); người được gán phải Active + có bit BUHead **tại thời điểm gán** |
| Tác dụng | Toàn bộ quyền của role | **Chỉ** để sinh phiếu `Head → PM` khi Open kỳ (và hiển thị "BU Head phụ trách"). **Không** lọc dữ liệu, **không** cấp thêm quyền |
| Có cờ trên FE? | Có (`isHead`) | **Không** có cờ nào (`02_ROLE_INVENTORY §6`) |
- Hệ quả: Head2 vẫn thấy/duyệt dự án và nhân sự do Head1 phụ trách (xem mục 3). Gỡ bit Head sau khi đã gán dự án không tự gỡ assignment [E – chỉ đọc code `EmployeeService.cs:644-689`].
- Dữ liệu thật (GET `/projects/{id}`): ERP: Trần Quốc Bảo (head1) `2025-10-06 → 2026-09-30`, Lê Hoàng Nam (head2) từ `2026-10-01`. Còn lại: head1 giữ DOC (từ 17/11/2025), MFG (từ 13/04/2026), LRN (01/01→25/09/2026, đã đóng); head2 giữ BNK (từ 05/01/2026), DAT (từ 23/11/2026), SUP (từ 02/02/2026), COM (06/07→29/09/2026, đã đóng). [A]

### 2.3 Tài khoản demo và chuyển giao ERP
| Tài khoản | Họ tên | Mã | Grade | Mask | Ghi chú |
|---|---|---|---|---|---|
| `head1@dev8.example.test` | Trần Quốc Bảo | DEV8-001 | Director | 5 | **Mentor** của Bùi Hải Đăng; 14 phiếu (11 `Head` + 3 `Mentor`, đều Submitted) |
| `head2@dev8.example.test` | Lê Hoàng Nam | DEV8-002 | Director | 5 | không Mentor; 7 phiếu `Head` (Submitted) |
Mật khẩu 123456. Cả hai **không có phân công dự án** và **không là participant** của kỳ nào (`02_ROLE_INVENTORY §3.3, §8.3`) ⇒ không có kết quả cá nhân.
- Chuyển giao ERP: Head1 → Head2 từ 01/10/2026. Theo quy tắc sinh phiếu (giao khoảng ngày), phiếu `Head → PM` của ERP trong kỳ quan sát đến 30/09 thuộc Head1, từ 01/10 thuộc Head2 [E: suy từ code `ComputeParticipantPlanV2` + dữ liệu; Q4 chưa Open nên chưa có phiếu thật]. Q3 (quan sát 01/07–30/09) phiếu Head→ERP PM do Head1 chấm: ảnh `screenshots/head1/tasks-participant-ID__own.png` (phiếu "Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%)", đã nộp, đánh giá Nguyễn Đức Anh DEV8-005).

## 3. Phạm vi dữ liệu: BE thực tế và nhãn "BU" trên FE

| Khía cạnh | BE thực tế (code + API) | Nhãn/mô tả trên FE |
|---|---|---|
| Nhân sự (`/employees/directory`) | **Toàn bộ** 60 bản ghi (mặc định Head lọc `Active` ⇒ 58) | "Tra cứu … nhân sự **trong BU**" |
| Dự án | Toàn bộ 8 dự án; head2 thấy cả dự án head1 phụ trách | "…phân bổ nhân sự **trong BU**" |
| Kỳ/kết quả/9-Box | Toàn bộ kỳ & kết quả của tổ chức (kể cả kết quả của chính Head) | "…kết quả đánh giá của **toàn BU**" |
| Dashboard | Cùng số liệu với HRBP (58 nhân sự, 6 dự án active, 10 chưa Mentor...) | "Tổng quan BU", "…của Business Unit" |
| Mentoring/IDP/Goals | Toàn tổ chức | "…của BU" |
- Không có thực thể BU/đơn vị trong DB; không có dòng code nào lọc theo `ProjectHeadAssignment` (`05_… §Nhận xét`, `DSH-OBS-2`, `PRJ-OBS-1`, `EMP-OBS-7`, `CYC-OBS-5`, `RPT-02-OBS-7`). Nhãn "BU" chỉ là chữ trên giao diện. [A – đã xác minh qua API: head1 và head2 thấy cùng tập]

## 4. Sidebar thật (dạng cây) và route

Nguồn: `MainLayout.tsx:66-177` (sidebar Head không đổi trong đợt sửa 09:15); ảnh `screenshots/head1/dashboard.png` (khớp).

```
Tổng quan                           /
QUẢN LÝ NHÂN SỰ
 ├ Nhân sự                          /employees
 ├ Dự án                            /projects
 └ Hướng dẫn (Mentoring)            /mentoring      (không có "Tài khoản": chỉ HRBP không-Head mới có)
ĐÁNH GIÁ NHÂN TÀI
 ├ Kỳ đánh giá                      /cycles
 ├ Ma trận 9-Box                    /cycles/<kỳ có điểm gần nhất>/nine-box
 └ Rà soát & phê duyệt              /cycles/<kỳ có điểm gần nhất>/results
PHÁT TRIỂN
 └ Phát triển & báo cáo             /reports
CÁ NHÂN
 └ Nhiệm vụ đánh giá               /tasks           (luôn hiện với Head)
```
- "Kỳ có điểm gần nhất" = kỳ đầu danh sách có trạng thái Reviewing/Approved/Published/Closed ⇒ hiện tại **Q3/2026 (Closed)**; chưa có kỳ nào thì trỏ `/cycles?tab=...` rồi bị đưa về `/cycles` (`MainLayout.tsx:60-64`). [D]
- Không có trên sidebar nhưng Head vào được: `/accounts` (chỉ qua menu avatar "Tài khoản & Phân quyền", ảnh `head1/_account-menu.png`), `/goals`, `/plans`, `/my/results`, `/my/history`, `/employees/<tôi>` ("Hồ sơ cá nhân"), `/results/:id/review`, `/tasks/:id`, `/tasks/participant/:id`, `/projects/:id`, `/mentoring/:id`, `/goals/:id`, `/plans/:id`.
- Highlight: vào `/plans`, `/goals`, `/mentoring` thì **sáng "Phát triển & báo cáo"** (không sáng Mentoring) – NAV-OBS-4; ảnh `head1/goals.png`, `head1/mentoring.png`.
- Menu avatar (ảnh `head1/_account-menu.png`): Hồ sơ cá nhân, Tài khoản & Phân quyền, Đổi mật khẩu, English/Tiếng Việt, Đăng xuất. Head CÓ mục "Tài khoản & Phân quyền" ở menu avatar (`MainLayout.tsx:217-219`, điều kiện `accounts(caps) && !audit`) và mục này mở danh sách tài khoản CHỈ ĐỌC. (Dòng ~145 của `05_…` cũ nói Head "không thấy menu Tài khoản" đã được sửa lúc 09:30.)

## 5. Tất cả màn Head truy cập

Chú giải cột "so với": **HRBP** (cùng màn nhưng khác quyền) / **NV** = nhân viên thường.

### 5.1 `/` – Tổng quan BU (DSH-03) [A]
- Chỉ Head thấy bản này (ưu tiên cao hơn HRBP; Head+HRBP vẫn là bản Head). Ảnh: `screenshots/head1/dashboard.png`.
- Bố cục: header + bộ chọn "Kỳ đánh giá" (mọi kỳ không huỷ, kể cả Draft; mặc định Q4/2026 Draft) + lời chú "Số liệu kết quả đánh giá từ kỳ DEV8 · Q3/2026"; 4 thẻ (Tổng nhân sự 58 · 6 dự án; Nhân tài tiềm năng cao 9 – 16%; Cần hỗ trợ phát triển 3 – 5%; Chờ phê duyệt 0); "Phân bố cấp bậc" (donut 7 cấp); "Tiến độ kỳ đánh giá" (0/52; PM/TL/Mentor/Self đều "—"); "Công việc cần xử lý" (Kết quả cần rà soát 0, Nhân viên thiếu dữ liệu đánh giá 6, chưa Mentor, chưa IDP…); "Xu hướng Performance & Potential".
- Không tab/popup. Điều hướng: thẻ → `/employees`, 9-Box, `/cycles/:id/results`, `/mentoring`, `/plans`.
- Khác HRBP: HRBP có thêm "Phân bổ theo dự án", "Tình trạng Mentoring", quy trình kỳ; Head thì không (DSH-03 §Khác biệt). Số liệu cùng nguồn. Khác NV: NV thấy dashboard cá nhân.
- Quan sát: DSH-OBS-2 (nhãn BU = toàn tổ chức), -4, -5 (không có phần cá nhân của Head), -10 (9/58 thay vì trên 41), -12 (đích `/plans`).

### 5.2 `/employees` – Danh sách nhân sự (EMP-01) [A xem; ghi: không]
- Toàn bộ nhân sự; Head mặc định lọc "Đang làm việc" (58), cỡ trang 10; lọc: ô tìm (mã, tên, email, chức danh), Dự án, Cấp bậc, Trạng thái, nút "Đặt lại". Cột (code hiện tại): `#`, Nhân sự (tên + dòng phụ cấp bậc, là link), Dự án, Mentor, Performance, Potential, Ô 9-Box, Trạng thái, Thao tác ("Xem chi tiết"); cột "Mã NV" và menu "Sửa/Vô hiệu hóa" chỉ khi `canManage` = `isSysAdmin` (Head KHÔNG thấy mã nhân viên). Chân bảng "Hiển thị a – b trên N nhân sự", 10/20/50/100 dòng/trang. Ảnh: `head1/employees.png` (chụp trước khi đổi bố cục).
- Không nút Thêm/Sửa/Vô hiệu hóa (BE cũng chặn bằng `SYSADMIN_REQUIRED`, `EmployeeService.cs:367,414,460,552`). Sắp xếp cột chỉ trong trang hiện tại (EMP-OBS-3). Bộ lọc Cấp bậc thiếu `Director`/`Intern` (danh mục `GRADE_OPTIONS` của FE không có 2 giá trị này dù dữ liệu có – `02_ROLE_INVENTORY §2`).
- Khác HRBP: không khác (HRBP từ 09:15 cũng chỉ xem, cùng mặc định "Đang làm việc"/10 dòng). Khác SysAdmin: SysAdmin có "Thêm nhân sự", mặc định "Tất cả" trạng thái, 20 dòng/trang, cột Mã NV. NV: 403.

### 5.3 `/employees/:id` – Hồ sơ / theo dõi năng lực (EMP-02) [A]
- Head xem **bất kỳ ai** (200); xem người khác thấy cả kỳ `Reviewing/Approved/Published/Closed` (kể cả chưa công bố). Xem **chính mình** chỉ thấy kỳ đã Published/Closed. Ảnh: `head1/employees-ID__other.png`, `employees-ID__self.png` (chụp lúc đang tải – chỉ thấy sidebar sáng "Nhân sự", không thấy nội dung).
- 5 tab (mặc định **T2**, không phải T1): **T1 Thông tin nhân viên** (hồ sơ, kỹ năng – hiện toàn "Chưa cập nhật"), **T2 Kết quả đánh giá** (chọn kỳ; khối EMP-03; Head có form Hiệu chỉnh/Nhận xét/Phê duyệt khi kỳ Reviewing), **T3 Lịch sử năng lực (n)** (chỉ Published/Closed), **T4 Phát triển cá nhân (n)** (IDP + mục tiêu, toàn bộ), **T5 Dự án & Mentoring (n)**.
- Head thấy: điểm từng nguồn (PM/TL/Mentor/Head) + độ phủ, raw/final, phiếu chi tiết từng người đánh giá (nhận xét, tiêu chí, link minh chứng, cả phiếu Self), lịch sử hiệu chỉnh. HRBP thấy phần xem tương tự (EMP-OBS-15) nhưng **không** có form thao tác. NV/Mentee chỉ thấy bản đã làm sạch.
- Popup EMP-03.M1 "Xác nhận phê duyệt".

### 5.4 `/cycles` – Danh sách kỳ (CYC-01) [A xem]
- Thấy mọi kỳ: Q1, Q2, Q3 = `Closed`, Q4 = `Draft` (GET). Bộ lọc tên (chỉ trang hiện tại) + trạng thái; bảng có tiến độ nộp, thao tác "Xem chi tiết" + menu (Thiết lập/Tiến độ/Tổng hợp kết quả/9-Box tuỳ trạng thái). Ảnh `head1/cycles.png`: nút **"Tạo kỳ đánh giá" bị mờ** (tooltip "Chỉ HRBP có quyền tạo kỳ đánh giá"); bảng đang tải.
- Không tab. Popup CYC-01.M1 "Tạo kỳ" – Head không mở được.
- Khác HRBP: HRBP tạo kỳ nháp. Hủy kỳ [B] (cả hai không có UI).

### 5.5 `/cycles/:id/setup` – Thiết lập kỳ (CYC-02) [D chỉ xem]
- Wizard 5 bước (T1 Thông tin chung, T2 Phạm vi đánh giá, T3 Tiêu chí & thang điểm – "Biểu mẫu & Trọng số (6)", T4 Xem trước phiếu, T5 Xác nhận & kích hoạt). Head: form **disabled**, không thêm/loại trừ/xoá participant, không sửa biểu mẫu, không có nút "Mở kỳ". Xem được 6 mẫu (gồm Head→PM: project_delivery 35, risk_client_management 25, resource_management 20, value_ownership 20) và preview phiếu. Ảnh: `head1/cycles-q{1..4}-setup.png` (đều có; chưa mở xem nội dung từng ảnh).
- Preview tính theo phân công hiện tại, có thể lệch phiếu thật của kỳ đã mở (CYC-02 §3).

### 5.6 `/cycles/:id/progress` – Theo dõi kỳ (CYC-03) [A xem]
- Tab: **T1 Tổng quan** (mặc định), **T2 Phiếu đánh giá**, **T3 Tiến độ** (sub-tab T3a theo dự án, T3b theo nhân sự). Head: xem + Xuất CSV + Làm mới; **không** Chuyển rà soát/Thay người/Miễn trừ/Soạn nhắc nhở (HRBP, kỳ Open). Thấy metadata mọi phiếu (người đánh giá, trạng thái) nhưng popup CYC-03.M3 không có điểm/nhận xét. Ảnh: `head1/cycles-q{1..4}-progress.png`.
- Quan sát: CYC-OBS-3.1 (hai % khác nhau), 3.2, 3.3 (tab Tổng quan thiếu dòng "BU Head" dù có phiếu Head), 3.5.

### 5.7 `/cycles/:id/results` – Tổng hợp kết quả (RES-01/02) và Rà soát (RES-03) [A / D]
**RES-02 Tổng hợp** (cả HRBP và Head): 3 thẻ (Kết quả tổng quan, Phân bố 4 hạng Xuất sắc ≥4.5/Tốt ≥4.0/Đạt ≥3.0/Cần cải thiện, Top kết quả), lọc (tìm, Xếp loại, Dự án, Chức danh), bảng (Nhân viên, Chức danh, Dự án, Điểm hiệu suất, Xếp loại, So kỳ trước), "Xuất báo cáo" CSV, nút "Xem biểu đồ 9-Box". Không có cột Potential/Box/trạng thái duyệt (RES-OBS-6).
Nút hành động kỳ (chân trang): Head thấy **"Phê duyệt toàn kỳ"** (bật khi kỳ Reviewing và mọi kết quả `Approved`); "Công bố"/"Đóng kỳ" là của HRBP (Head chỉ thấy nút "Công bố" disabled – RES-OBS-1).

**RES-03 Rà soát & phê duyệt** (`?view=review`, chỉ Head + kỳ `Reviewing`; ngoài điều kiện này tự rơi về RES-02):
| Tab | Nội dung |
|---|---|
| **T1 Danh sách rà soát (n)** – mặc định | chưa Approved và chưa hiệu chỉnh |
| **T2 Đã hiệu chỉnh (n)** | chưa Approved, có calibration (tự nhảy sang sau khi lưu hiệu chỉnh) |
| **T3 Đã phê duyệt (n)** | Approved |
- Lưới 2 cột: trái = bảng (checkbox; Nhân sự | Perf | Pot | Box | Trạng thái; tìm tên/mã; lọc cấp bậc; "Đã chọn: n"; nút "Yêu cầu bổ sung" **disabled** [C] tooltip "Hệ thống chưa hỗ trợ yêu cầu bổ sung trong kỳ đang rà soát"; "Phê duyệt" hàng loạt – gọi tuần tự từng approve; "Xuất danh sách" CSV); phải = chi tiết người đang chọn (RES-04).
- Popup RES-03.M1 "Phê duyệt n kết quả?" ("kết quả duyệt thành công sẽ bị khoá").
- **Calibrate** (form trong RES-04): Performance, Potential 1.0–5.0 bước 0,05; xem trước "Ô sau hiệu chỉnh"; Lý do 20–2000 ký tự; "Đặt lại"/"Lưu hiệu chỉnh". Raw giữ nguyên, Final đổi, ghi `CalibrationLog`. Không với kết quả thiếu dữ liệu. 
- **Nhận xét**: textarea 10–2000 ký tự, "Lưu nhận xét" → result `Reviewed`; nội dung này hiển thị cho nhân sự sau công bố (EMP-OBS-24: chỉ một bản, không tách nội bộ/gửi NV).
- **Phê duyệt 1 kết quả**: cần nhận xét đã lưu; confirm "Kết quả sẽ được khóa và chụp snapshot"; sau đó không đảo/hủy (RES-OBS-12). Hàng của chính Head vẫn nằm trong danh sách nhưng không thao tác được (RES-OBS-10).
- **Hiện tại không quan sát được trên dữ liệu thật** (không có kỳ Reviewing): toàn bộ mô tả từ code [E]. Chỉ xác nhận được: lời gọi sidebar "Rà soát & phê duyệt" đi vào kỳ Q3 (Closed) → hiển thị RES-02 chứ không phải RES-03; ảnh `head1/cycles-q3-results.png` (đang tải), `head1/cycles-q4-results.png`.
- Sai khác HRBP: HRBP **không** có màn rà soát; gọi API calibrate/review/approve → 403 `HEAD_REQUIRED`.

### 5.8 `/results/:id/review` – Chi tiết kết quả một nhân sự (RES-05) [A]
- Từ nút mắt ở RES-02 hoặc drawer 9-Box. Nhúng RES-04 (tab "Kết quả đánh giá" của EmployeeTrackingView) nên Head vẫn calibrate/duyệt tại đây khi kỳ Reviewing. Ảnh: `head1/results-ID-review__pool.png` (đang tải).

### 5.9 `/cycles/:id/nine-box` – Ma trận 9-Box (RES-07) [A]
- Lọc: Kỳ (mọi kỳ, kể cả Draft/Open → ma trận trống), Dự án, Cấp bậc; "Xuất báo cáo" CSV. Lưới 3×3 + chi tiết ô + donut phân bố + "Biến động so với kỳ trước". Popup: Drawer RES-07.M1 (danh sách người trong ô + gợi ý IDP), M2 (nhân sự chưa đủ dữ liệu). Không có thao tác dời ô thủ công (chỉ calibration). Dữ liệu Q3: ô5=27, ô8=4, ô9=4, ô6=2, ô1=2, ô3=1, ô4=1, ô7=1; 6 người thiếu dữ liệu. Ảnh `head1/cycles-q3-nine-box.png` (đang tải).
- Quan sát: RES-OBS-23 (3 bộ tên ô 9-Box), -24, -25, -27. Head và HRBP thấy giống nhau; chỉ khác đường vào (sidebar).

### 5.10 `/reports` – Phát triển & báo cáo (RPT-02) [A] – 4 tab
Header "Phát triển & báo cáo" + bộ chọn Kỳ (mặc định Q4 Draft). Ảnh: `head1/reports__tab-tong-quan.png`, `reports__tab-idp.png`, `reports__tab-mentoring.png`, `reports__tab-bao-cao.png` (chụp lúc đang tải; xác nhận tên 4 tab "Tổng quan / IDP / Mentoring / Báo cáo" và sidebar).
| Tab | Mặc định | Nội dung / phạm vi |
|---|---|---|
| **T1 Tổng quan** | có | 4 thẻ (Nhân viên có IDP 19/58, Mục tiêu hoàn thành 23% (5/22), Mục tiêu quá hạn 13 (59%), Chưa có Mentor 10); xu hướng Performance & Potential; "Biến động phân loại nhân tài" (chỉ đúng khi kỳ chọn là kỳ có điểm mới nhất; Q4 → "Chưa đủ kết quả để so sánh"); Tiến độ mục tiêu IDP theo cấp bậc; "Top nhân sự cần quan tâm" (≤4 dòng, mỗi loại một người; gồm cả SysAdmin và chính head1). API `GET /reports/development` – chỉ Head (HRBP 403) |
| **T2 IDP** (`?tab=idp`) | | nhúng `PlansPage embedded`: toàn bộ 30 IDP; nút "Tạo IDP" chỉ khi Head là Mentor có kết quả đủ điều kiện (head1: 2) |
| **T3 Mentoring** (`?tab=mentoring`) | | nhúng `MentoringPage embedded` (xem 5.13) |
| **T4 Báo cáo** (`?tab=report`) | | nhúng `TalentReport` theo kỳ ở header (lọc Cấp bậc/Dự án); mặc định Q4 → toàn số 0 |
- Bộ chọn kỳ chỉ tác động T1 (một phần) và T4; không tác động T2/T3 (RPT-02-OBS-1, -2). Không có xuất dữ liệu (không nút tải). Số "chưa có IDP" 41 (dashboard) vs 39 (T1) – RPT-02-OBS-3.
- Khác HRBP: HRBP vào `/reports` chỉ thấy `TalentReport` một trang ("Báo cáo nhân tài"), không có T1/T2/T3, không `GET /reports/development`.

### 5.11 `/tasks`, `/tasks/participant/:id`, `/tasks/:id` – Nhiệm vụ đánh giá (TSK) [A]
- **TSK-01** (`/tasks`): bộ chọn Năm + Q1–Q4; 2 tab **T1 "Nhân sự cần đánh giá (n)"** (mặc định; thẻ thống kê, lọc tên/Vai trò đánh giá/Trạng thái; cột vai trò hiện nhãn "BU Head"/"Mentor") và **T2 "Tự đánh giá (n)"**. Với Head hiện kỳ mặc định Q4 (Draft) → cả 2 tab (0); ảnh `head1/tasks.png`, `tasks__tab-nhan-su-can-danh-gia-0.png`, `tasks__tab-tu-danh-gia-0.png`. Dữ liệu thật (đổi sang Q1–Q3): head1 12 nhóm (11 phiếu Head + 3 Mentor), head2 6 nhóm (7 phiếu Head), đều Submitted (GET `my-grouped`).
- **TSK-02** (`/tasks/participant/:participantId`): form theo người; mỗi phiếu một tab; phiếu Head→PM có 4 tiêu chí (35/25/20/20, thang 1–5, điểm 1 hoặc 5 phải giải trình), nhận xét chung bắt buộc, link minh chứng HTTPS; nút "Lưu nháp"/"Nộp phiếu này" chỉ khi kỳ Open + trong cửa sổ nộp. Ảnh thật: `head1/tasks-participant-ID__own.png` (phiếu Q3 đã nộp ở chế độ chỉ đọc).
- **TSK-03** (`/tasks/:id`): Head mở được phiếu của người khác ở chế độ **chỉ đọc có nội dung** (HRBP chỉ thấy metadata); không có menu dẫn tới (TSK-OBS-16). Mở participant của người khác ngoài quan hệ → 403 `TASK_ACCESS_FORBIDDEN` (ảnh `head1/tasks-participant-ID__pool.png`, `tasks-ID__pool.png` – chưa xem).
- Khác HRBP: HRBP hiện mục này chỉ khi có phiếu/PM-TL/Mentor; Head luôn hiện. Khác NV: giống hệt về giao diện, khác về nguồn phiếu.

### 5.12 `/projects`, `/projects/:id` – Dự án (PRJ-01, PRJ-03) [A xem]
- **PRJ-01** có 2 tab: **T1 Danh sách dự án** (mặc định; lọc tên/Trạng thái/Loại; bảng: Dự án, Quản lý (PM), Bắt đầu, Kết thúc, Nhân sự, Trạng thái, Thao tác; **không** có cột TL với Head; ảnh `head1/projects.png`, `projects__tab-danh-sach-du-an.png`) và **T2 Phân bổ nhân sự** (chọn 1 dự án; lọc Vai trò/Trạng thái; ảnh `projects__tab-phan-bo-nhan-su.png`). "Tạo dự án" mờ, menu hàng chỉ còn "Phân bổ nhân sự" (không "Đổi loại"/"Đóng dự án"); thao tác ở T2 disabled.
- **PRJ-03** `/projects/:id`: 2 tab **T1 Tổng quan** (có dòng "BU Head phụ trách"; link "Gán Head/Đổi Head" chỉ HRBP) và **T2 Phân bổ nhân sự** (lịch sử phân công + Allocation %). Popup M1–M7 là của HRBP. Lịch sử BU Head có trong DTO nhưng UI chỉ hiện Head hiện tại [B] (PRJ-OBS-19). Ảnh `head1/projects-ID__own.png`.
- Phạm vi: toàn bộ dự án; Head không phải "Head của dự án" vẫn xem như nhau.

### 5.13 `/mentoring`, `/mentoring/:id` – Mentoring (MEN-01, MEN-03, MEN-04) [A xem]
- **MEN-01** (code hiện tại): 2 tab trang **"Mentor (n)"** (mặc định; lọc tìm Mentor/Mentee/chuyên môn, Lĩnh vực, Trạng thái) và **"Nhân sự chưa có Mentor (n)"**; bấm một Mentor mở **Drawer** với 3 tab: **Thông tin**, **Mentee đang hướng dẫn (n)**, **Lịch sử phân công**. Ảnh `head1/mentoring.png`, `mentoring__tab-mentor-0.png`, `mentoring__tab-nhan-su-chua-co-mentor.png` (đang tải; khung "Mentor (0)" là số đếm lúc tải, không phải dữ liệu thật). Head: **không** có nút Đăng ký Mentor/Phân công/Sửa/Tạm ngưng/Đổi Mentor/Kết thúc (HRBP có).
- Cùng nội dung nhúng ở `/reports?tab=mentoring` (MEN-04): Head có 2 đường vào.
- **MEN-03** `/mentoring/:id`: Head xem mọi phân công; 3–4 tab: T1 Tổng quan năng lực, T2 Kết quả đánh giá (đã công bố), T3 Kế hoạch & mục tiêu, **T4 Lịch sử hướng dẫn** (Head xem được phản hồi; HRBP không tham gia thì không). Form phản hồi chỉ Mentor hiện tại. Breadcrumb Head: "Phát triển & báo cáo > <mentee>" nhưng nút Quay lại về `/mentoring` (MEN-OBS-19). Ảnh `head1/mentoring-ID__own.png` (phân công của head1, xem mục 6).
- Số liệu thật: 15 Mentor, 48/58 có Mentor, 10 chưa (gồm HRBP×2, SysAdmin, head1, head2 + 5 người). 

### 5.14 `/accounts` – Tài khoản & Phân quyền (ACC-01) [A]
- Chỉ qua menu avatar. Danh sách 60 tài khoản (20/trang; "Hiển thị a – b trên N tài khoản"), lọc Vai trò/Trạng thái/Mật khẩu; bảng `Nhân sự` (tên + email) | `Vai trò` | `Trạng thái` | `Mật khẩu` | `Thao tác` (TRỐNG với Head). Ảnh `head1/accounts.png`, `accounts__modal-cap-tai-khoan.png`, `accounts__modal-phan-quyen.png` chụp TRƯỚC khi Head mất quyền ghi – không còn khớp.
- Popup: KHÔNG có popup nào mở được cho Head (từ 09:15): M1 Cấp tài khoản, M2 Phân quyền, M3 Đặt lại mật khẩu chỉ SysAdmin (nút "Cấp tài khoản" `AccountsPage.tsx:150`; cột Thao tác `:240-250`; BE `EmployeeService.cs:602,646,693` → 403).
- Khác HRBP/SysAdmin: HRBP và Head giống nhau (chỉ xem); SysAdmin làm được tất cả. Các quan sát cũ ACC-OBS-8 (Head tự đổi role/sửa dòng SysAdmin) không còn hiệu lực. Thao tác ghi [E] (không thử).

### 5.15 Màn cá nhân mà Head vào được bằng URL
- `/goals`, `/plans` (GOL-01, IDP-01): BE trả **toàn bộ** mục tiêu (22) và IDP (30) của tổ chức; tab "Mục tiêu của tôi (0)" / "Mục tiêu được giao (n)" (với Head = mọi người khác). Nút "Tạo mục tiêu" vẫn hiện nhưng chỉ tạo cho mình/mentee (BE `GOAL_CREATE_FORBIDDEN` cho người khác). Ảnh `head1/goals.png` (đang tải), `goals-ID__own*.png`, `plans.png`, `plans-ID__own.png`. Chi tiết `/goals/:id`, `/plans/:id`: **chỉ xem**; tab "Phản hồi" Head đọc được (HRBP không); Head tải được minh chứng file (HRBP bị 403 – GOL-02). Back-link IDP của Head về `/reports?tab=idp`.
- `/my/results`, `/my/history`: Head không có kết quả cá nhân → trống ("Chưa có kết quả…"); không có menu. Ảnh `head1/my-results.png`, `my-history.png` (đang tải).

## 6. Vai trò kép của Head

### 6.1 Head là người được đánh giá
- Head có thể là participant như mọi nhân viên (cần ≥30 ngày làm việc, và có phân công dự án/Mentor mới sinh phiếu). Demo: head1/head2 **không** có dự án, không là participant ⇒ không có kết quả cá nhân [A].
- Quy tắc BE: Head **không** calibrate/review/approve kết quả của chính mình (`ResultService.cs:304-305, 357-358, 384-385`: `CANNOT_CALIBRATE_OWN_RESULT`, `CANNOT_REVIEW_OWN_RESULT`, `CANNOT_APPROVE_OWN_RESULT`). Kết quả của Head do **Head còn lại** duyệt; nếu hệ thống chỉ có 1 Head hoạt động mà Head đó nằm trong danh sách Eligible → HRBP **không Mở được kỳ** (`SOLE_HEAD_INCLUDED`). Hiện có 2 Head nên không bị chặn.
- Trên UI: hàng kết quả của chính Head có trong danh sách RES-03 nhưng form calibrate/nhận xét/phê duyệt ẩn/disabled (RES-OBS-10). Head xem kết quả của mình (qua `/employees/<tôi>`) chỉ khi kỳ Published/Closed (`canSeeUnpublished = (isHead||isHrbp) && !isOwn`). [E: không có dữ liệu để quan sát]
- Rủi ro quan sát được ở BE: `GET /results/{id}` không chặn Head đọc kết quả chưa công bố của chính mình (UI chặn ở màn tracking) – `06_BUSINESS_WORKFLOWS` dòng 111 [E: chỉ đọc code].
- "Phê duyệt toàn kỳ" yêu cầu **mọi** participant Eligible `Approved`; do đó kết quả của Head cũng phải được Head kia duyệt trước.

### 6.2 Head vừa là Mentor (head1)
- head1 là Mentor của Bùi Hải Đăng (`isCurrentMentor=true`; 3 phiếu Mentor đã nộp trong Q1–Q3). Quyền Mentor tính độc lập, cộng với quyền Head (OR).
- Hệ quả giao diện: `MentoringHome` đưa Head sang **MEN-01 (quản lý)** chứ không phải "Nhân sự tôi hướng dẫn" (MEN-OBS-1); head1 chỉ tìm mentee bằng cách chọn Mentor là chính mình (Drawer → "Mentee đang hướng dẫn") rồi mở MEN-03. Tại MEN-03.T4 head1 là Mentor hiện tại nên có form "Gửi phản hồi" [A theo code; không POST thử].
- IDP: head1 có 2 "kết quả đủ điều kiện" ⇒ nút "Tạo IDP" xuất hiện ở tab IDP của `/reports` và `/plans` (chỉ Mentor mới tạo được). head2 không có nút. Mục tiêu: Head-Mentor tạo/xác nhận/nghiệm thu mục tiêu của mentee ở `/goals` (không có menu; sáng "Phát triển & báo cáo").
- Phiếu Mentor xuất hiện trong `/tasks` cùng phiếu Head (pill "Mentor" cạnh "BU Head").

### 6.3 Phiếu Head → PM trong `/tasks`
- Sinh khi HRBP Open kỳ: với mỗi **PM** của dự án (participant ở vai PM), mỗi `ProjectHeadAssignment` giao khoảng ngày của segment → 1 phiếu `Source=Head`, người chấm = Head đó, `EvaluateeRole=PM`; bỏ nếu Head chính là PM đó. Nhãn trong form: "Trưởng phòng ban (BU Head) · <dự án> · Quản lý dự án (<alloc>%)". 4 tiêu chí: Kết quả bàn giao (Project Delivery 35%), Quản lý rủi ro và khách hàng (25%), Quản lý nguồn lực (20%), Giá trị & trách nhiệm (20%). Trục: **Performance** (đoạn PM của PM lấy điểm = điểm Head).
- Hiện không có phiếu chờ nộp (không kỳ Open); 11 (head1) + 7 (head2) phiếu Head đã `Submitted`. Q4 preview: 6 phiếu Head (HRBP preview, `02_… §8.3`).
- Đổi Head giữa chừng: sau Open **không** sinh lại; HRBP chỉ "Thay người đánh giá" (người mới phải có bit BU Head). Gỡ bit Head sau khi sinh phiếu không đổi chủ phiếu [E].
- Dashboard/CYC-03.T1 không có dòng "BU Head" trong "tiến độ theo nguồn" (DSH-03 mục 106; CYC-OBS-3.3).

## 7. Route / màn Head không vào được hoặc bị hạn chế
| Route / chức năng | Kết quả | Bằng chứng |
|---|---|---|
| `/audit-logs` | **403** (FE `ForbiddenPage` + BE 403) | ảnh `head1/audit-logs.png`; GET → 403 |
| Nút "Tạo kỳ đánh giá" | disabled; BE `HRBP_REQUIRED` | `head1/cycles.png` |
| "Tạo dự án", "Đóng dự án", "Đổi loại", mọi popup PRJ-03.M1–M7 | ẩn/disabled; BE chỉ HRBP | `head1/projects.png` |
| "Thêm nhân sự", Sửa/Vô hiệu hoá | không hiển thị; BE `SYSADMIN_REQUIRED` (trước 09:15: `HRBP_REQUIRED`) | EMP-01 |
| Đăng ký Mentor, Phân công, Đổi, Kết thúc Mentoring | không hiển thị | MEN-01 |
| Mở kỳ, Chuyển rà soát, Thay người, Miễn trừ, Công bố, Đóng kỳ | không có/disabled | CYC-02/03, RES-01 |
| Hủy kỳ | [B] không có UI cho ai | CYC-OBS-3 |
| Yêu cầu bổ sung (RES-03) | [C] disabled | `HeadCycleReview.tsx:340` |
| Cấp tài khoản / Phân quyền / Đặt lại mật khẩu (kể cả bit SysAdmin) | không có nút (cột Thao tác trống); BE 403 (chỉ SysAdmin) | ACC-01 |
| Phiếu/participant của người khác khi không phải evaluator (`/tasks/participant/:id`) | 403 `TASK_ACCESS_FORBIDDEN` | TSK-02 |
| Route không tồn tại | `*` → về `/` | `head1/unknown-route-catchall.png` (hiện Tổng quan BU) |
| API GET Head được (xác nhận 15/12): `/reports/development` 200, `/employees/directory` 200, `/users` 200, `/mentors` 200 | | GET head1/head2 |

## 8. Giới hạn quyền (tóm tắt)
1. Không tự calibrate/nhận xét/phê duyệt kết quả của mình; không công bố/đóng kỳ (chỉ HRBP).
2. Chỉ duyệt khi kỳ `Reviewing`; Approved/Published/Closed: khoá, không mở lại (RES-OBS-3, -12).
3. Chỉ xem: nhân sự, dự án, phân công, Mentoring, thiết lập/tiến độ kỳ. Không ghi nhật ký (không đọc audit).
4. Ngược lại với "chỉ xem": Head **đọc được** nội dung mọi phiếu (kể cả phiếu Self) qua RES-04 và `/tasks/:id` (HRBP bị chặn ở `/tasks/:id` nhưng vẫn đọc được qua RES-04 – TSK-OBS-16).
5. Phạm vi xem: toàn tổ chức (xem mục 3); không bị giới hạn theo dự án/BU mình phụ trách.
6. Không có thao tác "yêu cầu bổ sung" [C]; không xuất Excel/PDF (chỉ CSV client ở CYC/RES/9-Box).

## 9. Quan hệ với HRBP / PM / Mentor
- **HRBP**: HRBP vận hành (tạo/mở kỳ, chuyển rà soát, gán Head cho dự án, công bố, đóng); Head chốt (duyệt). Chuỗi kỳ: Draft →(HRBP Open)→ Open →(HRBP Start-review)→ Reviewing →(**Head** Approve)→ Approved →(HRBP Publish)→ Published →(HRBP Close)→ Closed. Hai role dùng chung màn `/cycles`, `/employees`, `/projects`, `/mentoring`, `/reports` nhưng khác nút. HRBP gán Head cho dự án (PRJ-03.M4) – quyết định Head nào chấm PM nào.
- **PM**: Head chấm PM (Head→PM). PM không thấy điểm Head chấm. Head thấy PM/TL của mọi dự án ở PRJ-03 (không sửa).
- **Mentor**: Head xem toàn bộ mentoring + phản hồi (MEN-03.T4); Head không nghiệm thu goal (chỉ Mentor hiện tại); Head xem toàn bộ IDP/Goals nhưng chỉ Mentor tạo IDP.
- **Head khác**: duyệt kết quả của nhau (rule không tự duyệt); cả hai thấy cùng dữ liệu.

## 10. Tổ hợp role (không có tài khoản demo → [E], suy từ code)
- **Head + HRBP (mask 7)**: sidebar như Head (không có "Tài khoản" vì `H && !D` sai; chỉ qua menu avatar, chỉ xem); dashboard luôn là bản Head; `/reports` luôn là `HeadDevelopment` (mất `TalentReport` – `ReportsPage.tsx:24`); `ProjectsPage`/`CyclesPage` ở chế độ quản lý (nút Tạo hiện); `EmployeesPage` KHÔNG ở chế độ quản lý nữa (`canManage = isSysAdmin`). Một người có thể tạo + mở kỳ rồi duyệt kết quả của người khác (không có tách nhiệm vụ ngoài rule không-tự-duyệt – `05_… §Nhận xét 2`; RES-OBS-2: thấy cả nút Phê duyệt toàn kỳ và Công bố).
- **Head + SysAdmin (mask 13)**: sidebar Head + nhóm "QUẢN TRỊ HỆ THỐNG" (Nhân sự, Tài khoản & Phân quyền, Nhật ký hệ thống; `/employees` trùng key với nhóm nhân sự); dashboard Head (không thấy console SysAdmin); nhãn "BU Head"; được vào `/audit-logs`; menu avatar không có "Tài khoản & Phân quyền" (do `!audit`). Khi đó (nhờ bit SysAdmin) người này cấp/đổi vai trò/reset và quản lý nhân sự được. Cả hai tổ hợp: `PT/MR/ME` không tạo nhóm PHỐI HỢP (nhánh `else if`).
- Head + Head đồng thời là Mentor/PM: quyền tính theo OR; chỉ khác ở sidebar "Nhiệm vụ" (Head luôn có).

## 11. Quan sát UI/UX riêng của Head (tham chiếu mã)
- Nhãn "BU/Business Unit/toàn BU" trong khi dữ liệu toàn tổ chức: DSH-OBS-2, PRJ-OBS-1, EMP-OBS-7, CYC-OBS-5, RPT-02-OBS-7.
- Menu: NAV-OBS-2 (Tài khoản chỉ ở avatar), NAV-OBS-4 (highlight lệch), 9-Box/Rà soát luôn trỏ kỳ "có điểm gần nhất" (Q3 Closed) nên không có kỳ Reviewing nào để rà soát; sidebar "Rà soát & phê duyệt" mở RES-02, không phải RES-03 (`?view=review` phải qua nút "Rà soát từng kết quả").
- Kết quả: RES-OBS-1 (nút Công bố disabled hiển thị cho Head), RES-OBS-5/6, -10, -11, -12, -13 (duyệt hàng loạt tuần tự), -15 (panel trộn hồ sơ), -23 (3 bộ tên ô 9-Box), -29 (NV không biết bị điều chỉnh).
- Báo cáo: RPT-02-OBS-1..9 (kỳ mặc định Draft làm trống, top 4, hai số "chưa có IDP"), DSH-OBS-12.
- IDP/Mentoring: IDP-01-OBS-1 (hai giao diện IDP), MEN-OBS-1, -19.
- Danh sách "Công việc cần xử lý" dẫn tới `/plans` không có trên sidebar Head.
- Ảnh head1: chấm xanh nhỏ cạnh "Nhiệm vụ đánh giá" xuất hiện dù `pendingTasksCount=0` [E: chưa đối chiếu code của Badge].

## 12. Chưa xác minh
1. Toàn bộ calibrate/nhận xét/phê duyệt/phê duyệt toàn kỳ trên dữ liệu thật – không có kỳ `Reviewing/Approved` và cấm ghi [E].
2. Giao diện RES-03 (3 tab, bảng, panel) chưa thấy bằng ảnh; ảnh `head1/cycles-q3-results.png`, `cycles-q3-nine-box.png`, `results-ID-review__pool.png`, `employees-ID__other.png`, `my-results.png`, `reports__tab-*.png`, `mentoring.png`, `goals.png` chụp ở trạng thái tải (skeleton) nên chỉ chứng minh sidebar/tiêu đề/tab, không chứng minh dữ liệu.
3. Ảnh `head1/*` **chưa được liệt kê** trong `screenshots/INDEX.md` (INDEX hiện chỉ có `hoaian`); **không có thư mục `screenshots/head2`**. Một số ảnh khác (`cycles-q*-setup/progress.png`, `goals-ID__own*.png`, `plans*.png`, `projects-ID__own.png`, `tasks-ID__pool.png`) tôi chỉ xác nhận file tồn tại, chưa mở xem.
4. Phiếu Head→PM trong Q4 sau chuyển giao ERP (Head1→Head2): chỉ suy từ code.
5. Hành vi Head+HRBP, Head+SysAdmin (mục 10) và gỡ bit Head khi còn `ProjectHeadAssignment`.
6. `isCurrentMentee` chưa có trong API đang chạy (build cũ hơn source) – không ảnh hưởng Head (cờ này không tạo nhóm PHỐI HỢP cho Head).
7. UI `MentoringPage`/`HeadEmployeeDirectory`/`HeadProjects` đang đổi trong working tree; các `screens/*.md` cũ có thể lệch với UI mới.
