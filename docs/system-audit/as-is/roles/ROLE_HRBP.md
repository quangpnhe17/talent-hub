# ROLE_HRBP – HR Business Partner (vận hành nhân sự & kỳ đánh giá) – AS-IS

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

> Tài liệu hiện trạng theo góc nhìn người dùng. Tổng hợp từ `02_ROLE_INVENTORY.md`, `03_NAVIGATION_INVENTORY.md`, `05_PERMISSION_DATA_SCOPE_MATRIX.md`, `06_BUSINESS_WORKFLOWS.md`, `07_STATUS_LIFECYCLE.md`, `_evidence/sidebar-by-role.md`, `screens/{DSH,EMP,ACC_AUD,PRJ,MEN,CYC,TSK,RES,HIS_RPT,GOL,IDP,AUTH_NAV}.md`, `_evidence/crawl/hrbp1.json` (39 route, 27 tab, 15 modal, 82 ảnh, 0 request ghi) và kiểm chứng lại bằng code (`MainLayout.tsx:66-150`, `App.tsx`, `workspaceAccess.ts`, `EmployeeService.cs`, `ReportingService.cs`, `MentoringPage.tsx`, `PlansPage.tsx`, `AccountsPage.tsx`).
> Không có đề xuất. Phân loại: [A] hoạt động · [B] có code, không hiện UI · [C] hiện UI nhưng không chạy/lỗi · [D] có điều kiện · [E] chưa xác minh.
> Đường dẫn ảnh tính từ `docs/system-audit/as-is/`; chỉ dẫn các file đã `ls` thấy tồn tại.

---

## 1. Mục đích & trách nhiệm

HRBP là role **vận hành**: dựng dữ liệu nền (dự án, phân công, Mentor; nhân sự và tài khoản chỉ XEM từ 09:15) và **điều phối vòng đời kỳ đánh giá** (tạo → thiết lập → mở → theo dõi → chuyển rà soát → công bố → đóng).

| Nhóm việc | Làm được | Không làm được |
|---|---|---|
| Nhân sự | Xem danh sách + hồ sơ + kết quả (cả chưa công bố) của mọi người | Thêm/sửa hồ sơ, vô hiệu hoá/kích hoạt lại (từ 09:15 chỉ SysAdmin; trước đây HRBP làm được); sửa kỹ năng/hồ sơ của chính mình qua màn riêng (không có); đổi mã nhân viên |
| Tài khoản | Xem danh sách (chỉ đọc) | Cấp tài khoản, đặt lại mật khẩu, đổi vai trò (`Phân quyền`) – từ 09:15 chỉ SysAdmin (trước đây HRBP cấp được và reset được); xem audit log |
| Dự án | Tạo/đóng/đổi loại dự án; phân công PM/TL/Member + % allocation; thay PM/TL; đổi vai trò; kết thúc; chuyển đổi đồng loạt; gán/đổi BU Head cho dự án; xử lý xung đột allocation | – |
| Mentoring | Đăng ký/sửa/tạm ngưng Mentor; phân công Mentee; đổi Mentor; kết thúc | Xem nội dung feedback mentoring |
| Kỳ đánh giá | Tạo, sửa, chọn participant, sửa mẫu phiếu, mở kỳ, thay người đánh giá, miễn trừ, chuyển rà soát, **công bố**, **đóng**; (BE) huỷ kỳ | **Hiệu chỉnh/rà soát/phê duyệt** kết quả và phê duyệt toàn kỳ (chỉ BU Head) |
| Xem | Dashboard vận hành, báo cáo nhân tài, kết quả/9-Box toàn kỳ, phiếu (metadata) toàn org, mục tiêu/IDP toàn org (chỉ xem) | `/reports/development` (chỉ Head), audit log |

## 2. Điều kiện để có role

| Mục | Nội dung | Nguồn |
|---|---|---|
| Cờ | `RolesMask` bit 2 = `HRBP`; luôn kèm bit 1 `Employee` | `Models/Enums.cs:3-11`; `02 §1` |
| Tài khoản demo | `hrbp1@dev8.example.test` / `123456` – **Phạm Minh Châu** (DEV8-003, "HR Business Partner", Senior); `hrbp2@dev8.example.test` / `123456` – **Hồ Thảo Nguyên** (cùng phạm vi). `rolesMask=3`; capabilities `isHrbp=true`, các cờ khác `false`, `pending=0`, `total=0` | `docs/demo-data/DEMO_ACCOUNTS.md:8-9`; `hrbp1.json` `user` |
| Cách được cấp | Khi cấp tài khoản (`POST /employees/{id}/account`): chỉ SysAdmin (`EmployeeService.cs:602`; trước 09:15 SysAdmin/HRBP/Head). Đổi role sau đó (`PATCH /users/{id}/roles`): chỉ SysAdmin (`:646`; trước đó cả Head) – **HRBP không tự thêm/bớt HRBP cho ai** | `EmployeeService.cs:602-662` |
| Hiệu lực | BE tức thời (`TokenVersion+1`, middleware đọc lại `roles_mask`); FE (sidebar) cập nhật khi người đó đăng nhập/refresh | `Program.cs:127-160` |
| Nhãn UI | Header "HRBP"; dòng nhỏ dưới logo "HR Operations" | `hrbp1.json` `sidebar` |
| Không phải điều kiện | Cấp bậc (`Grade`) không cấp quyền; HRBP demo có `Grade=Senior` | `02 §2` |
| Số lượng demo | 2 HRBP (mask 3). Cả hai không có dự án/Mentor/Mentee/phiếu (`total=0`) và không phải participant | `02 §3.3` |

## 3. Phạm vi truy cập dữ liệu (điều kiện BE cụ thể)

Kiểm tra quyền nằm ở Service (`_currentUser.IsHrbp`); controller chỉ `[Authorize]`. **Không có khái niệm BU/đơn vị**: HRBP thấy toàn tổ chức (mô tả "trong BU" trên UI chỉ là câu chữ).

| Dữ liệu | Phạm vi HRBP | Điều kiện BE | Quan sát `hrbp1` |
|---|---|---|---|
| Nhân sự (danh sách) | Toàn org, cả Inactive (UI mặc định lọc "Đang làm việc" – 58; đổi "Tất cả" để thấy 60) | `GET /employees/directory`: `IsHrbp‖IsHead‖IsSysAdmin` (`EmployeeService.cs:97`); `GET /employees` (`:44`) | 60 (58 Active + 2 Inactive) |
| Hồ sơ + tracking | Mọi người; thấy cả kết quả `Reviewing/Approved` của người khác | `canAccess = IsHrbp‖IsHead‖self` (`:147`); `canSeeUnpublished=(HRBP‖Head)&&!own` | 200 mọi người |
| Ghi nhân sự | **Không** (từ 09:15: tạo/sửa/vô hiệu hoá/kích hoạt chỉ SysAdmin; trước đó chỉ HRBP) | `!IsSysAdmin` ⇒ 403 `SYSADMIN_REQUIRED` (`:367,414,460,552`) | – (code mới, [E]) |
| Tài khoản | Xem toàn bộ (chỉ đọc); **không** cấp, **không** reset, **không** đổi vai trò (từ 09:15; trước đó cấp được trừ bit Head/SysAdmin và reset được trừ SysAdmin/Head) | `:579` (xem); `:602,646,693` chỉ SysAdmin | `/users` 200, 60 |
| Dự án | Toàn bộ (kể cả Closed), không lọc BU/Head dự án | `ProjectService.cs:44-49`; ghi: `IsHrbp` (`:122,164,213,281,329…`) | 8 dự án |
| Mentor/Mentee | Toàn bộ hồ sơ Mentor, coverage, mentor-assignments; ghi chỉ HRBP | `MentorProfileService.cs:33,143,164`; `MentoringService.cs:187,241,320` | 15 Mentor, 51 assignment, 10 chưa có Mentor |
| Chi tiết assignment + feedback | Xem chi tiết, **không** xem feedback | `canViewFeedbacks = IsHead‖isParticipant` (`MentoringService.cs:132`) | `canViewFeedbacks=false` |
| Kỳ đánh giá | Toàn bộ 4 kỳ; ghi chỉ HRBP (tạo/sửa/participant/template/open/start-review/publish/close/cancel/replace/waive) | `CycleService.cs:35,87…` | Q1–Q3 Closed, Q4 Draft |
| Phiếu đánh giá | Danh sách toàn org (`GET /assessment-tasks` 508 phiếu, FE không dùng); mở `/tasks/:id` thấy metadata, **không** thấy response | `canViewPrivateResponse` chỉ Head/evaluator (`CycleService.cs:933`) | `response=null` |
| Kết quả/9-Box | Toàn org; **breakdown đầy đủ** (điểm từng nguồn, phiếu từng người đánh giá, lịch sử hiệu chỉnh) cho người khác | `canViewPrivate=(Head‖HRBP)&&!isOwn` (`ResultService.cs:133`) | `canViewPrivateDetails=true` |
| Duyệt kết quả | Không | calibrate/review/approve + approve kỳ: chỉ Head (403 `HEAD_REQUIRED`) | – |
| Báo cáo | `/reports/talent` toàn org; `/reports/development` **403** | `ReportingService.cs` | talent 200 (cần `cycleId`), development 403 |
| Audit log | Không | `IsSysAdmin` (`ReportingService.cs:370`) | 403 |
| Goals / IDP | Toàn org, **chỉ xem**; không xem feedback goal; không tải minh chứng file | `GoalService.cs:44-66,93-114,438`; `IdpService.ListAsync` | 22 goals, 30 IDP |
| Dashboard | Toàn org + KPI cá nhân (không hiển thị) | `ReportingService.cs:163` | 58 nhân sự, 6 dự án |
| Phần cá nhân | Như nhân viên: `me/results`, `me/history`, phiếu của mình (đều rỗng ở hrbp1) | – | 0 |

## 4. Sidebar thật (dạng cây + route)

Nguồn: `hrbp1.json` `sidebar.tree` + `MainLayout.tsx:74-105` (tổ hợp T2; sidebar HRBP không đổi trong đợt sửa 09:15).

```
[Logo PeopleCore] – "HR Operations"
├─ Tổng quan                          /                       (DSH-04 HrbpDashboard)
├─ QUẢN LÝ NHÂN SỰ
│  ├─ Nhân sự                         /employees              (EMP-01)
│  ├─ Tài khoản                       /accounts               (ACC-01)  ← chỉ khi HRBP *không* là Head; CHỈ XEM (không còn nút cấp/phân quyền/reset)
│  ├─ Dự án                           /projects               (PRJ-01)
│  └─ Hướng dẫn (Mentoring)           /mentoring              (MEN-01)
├─ ĐÁNH GIÁ NHÂN TÀI
│  └─ Kỳ đánh giá                     /cycles                 (CYC-01)
├─ PHÁT TRIỂN
│  └─ Báo cáo nhân tài                /reports                (RPT-01)
└─ (CÁ NHÂN → Nhiệm vụ đánh giá       /tasks                  (TSK-01)) ← chỉ khi totalTasksCount>0 ∥ pending>0 ∥ isCurrentPmOrTl ∥ isCurrentMentor; hrbp1/hrbp2 (tot=0) KHÔNG hiện
```
- Menu avatar: `Hồ sơ cá nhân` (`/employees/<mình>`), `Tài khoản & Phân quyền` (`/accounts`), `Đổi mật khẩu`, `English`, `Đăng xuất` (`hrbp1.json` `accountMenu`; `screenshots/hrbp1/_account-menu.png`).
- **Không có** trên sidebar: Mục tiêu (`/goals`), Kế hoạch (`/plans`), Kết quả cá nhân (`/my/results`), Lịch sử (`/my/history`), Ma trận 9-Box, Rà soát & phê duyệt (2 mục sau chỉ dành cho Head).
- Mục "Tài khoản" trên sidebar mang nhãn cứng "Tài khoản" (khác nhãn "Tài khoản & Phân quyền" ở menu avatar và ở sidebar SysAdmin) (`MainLayout.tsx:82`, `:217-219`). Mục "Nhân sự" mới trong sidebar thuộc nhóm QUẢN TRỊ HỆ THỐNG của SysAdmin, HRBP không bị ảnh hưởng.
- Route ngoài sidebar và cách vào: `/employees/:id` (click tên/mắt ở danh sách, link ở dự án/menu avatar), `/projects/:id`, `/mentoring/:id`, `/cycles/:id/{setup,progress,results,nine-box}` (menu "…" ở danh sách kỳ/tab header kỳ/link dashboard), `/results/:id/review` (nút mắt ở tổng hợp kết quả, drawer 9-Box), `/goals`, `/plans` (chỉ qua link dashboard "Nhân viên chưa có IDP" → `/plans`, link từ hồ sơ nhân sự/IDP), `/tasks/:id` (URL), `/my/results`, `/my/history` (URL).
- Ảnh: `screenshots/hrbp1/_account-menu.png`, `screenshots/hrbp1/_modal-change-password.png`.

## 5. Danh sách TẤT CẢ màn HRBP truy cập

Ký hiệu **WRITE** = chỉ HRBP làm được (Head chỉ xem). `Khác role khác` so với Head (H), nhân viên (E), SysAdmin (S).

### 5.0 Tổng hợp

| Mã | Route | Truy cập HRBP | Ghi (HRBP) | Ảnh chính |
|---|---|---|---|---|
| NAV-01..06, AUTH-01..03 | khung chung | có | – | `_account-menu.png` |
| DSH-04 | `/` | có (bản HRBP) | không | `dashboard.png` |
| EMP-01 | `/employees` | có | KHÔNG (chỉ xem; từ 09:15 ghi chỉ SysAdmin) | `employees.png` (ảnh cũ) |
| EMP-02 (+EMP-03) | `/employees/:id` | có, mọi người | không (xem) | `employees-ID__other.png` |
| ACC-01 | `/accounts` | có (chỉ xem) | KHÔNG (từ 09:15) | `accounts.png` (ảnh cũ có nút Cấp tài khoản) |
| PRJ-01 | `/projects` | có | WRITE | `projects.png` |
| PRJ-03 | `/projects/:id` | có | WRITE | `projects-ID__own.png` |
| MEN-01 | `/mentoring` | có | WRITE | `mentoring.png` |
| MEN-03 | `/mentoring/:id` | có (3/4 tab) | không | `mentoring-ID__own.png` |
| CYC-01 | `/cycles` | có | WRITE (tạo) | `cycles.png` |
| CYC-02 | `/cycles/:id/setup` | có | WRITE (kỳ Draft) | `cycles-q4-setup.png` |
| CYC-03 | `/cycles/:id/progress` | có | WRITE (kỳ Open) | `cycles-q3-progress.png` |
| RES-01/02 | `/cycles/:id/results` | có | WRITE (công bố/đóng) | `cycles-q3-results.png` |
| RES-05 (+RES-04) | `/results/:id/review` | có, chế độ đọc | không | `results-ID-review__pool.png` |
| RES-07 (+RES-08) | `/cycles/:id/nine-box` | có | không | `cycles-q3-nine-box.png` |
| RPT-01 | `/reports` | có (bản độc lập) | không | `reports.png` |
| TSK-01/02/03 | `/tasks`, `/tasks/participant/:id`, `/tasks/:id` | URL/điều kiện | chỉ khi được giao phiếu | `tasks.png` |
| GOL-01/02 | `/goals`, `/goals/:id` | URL | không (chỉ xem) | `goals.png` |
| IDP-01/02 | `/plans`, `/plans/:id` | URL/link dashboard | không | `plans.png` |
| RES-06 / HIS-01 | `/my/results`, `/my/history` | URL | không | `my-results.png`, `my-history.png` |

(Tất cả ảnh nằm trong `screenshots/hrbp1/`; `hrbp2` có bộ ảnh tương ứng.)

### 5.1 DSH-04 – Tổng quan vận hành (`/`) → `screens/DSH.md` DSH-04
- **Hiện cho**: `isHrbp && !isHead` (HRBP+SysAdmin cũng thấy bản này). Khác Head: không có 9-Box/kết quả/xu hướng/phân bố cấp bậc/chờ phê duyệt; có stepper quy trình kỳ, phân bổ dự án, tình trạng Mentoring. Khác SysAdmin/nhân viên: không có console tài khoản/KPI cá nhân.
- **Tab/Popup**: không. **Bộ chọn kỳ** "Kỳ đánh giá" (mặc định kỳ mới nhất, hiện `DEV8 · Q4/2026` – Draft).
- **Nội dung**: 4 thẻ KPI (Tổng nhân sự 58 → `/employees`; Dự án đang hoạt động 6 → `/projects`; Mentor 15, Mentee 48 → `/mentoring`); panel "Quy trình kỳ đánh giá" stepper 5 bước (Chuẩn bị → Thu thập → Rà soát → Phê duyệt → Công bố; Q4: bước 1 "Đang thực hiện", nhãn "Bản nháp"); 3 panel: "Phân bổ nhân sự theo dự án" (top 4, link `/projects/:id`), "Tình trạng Mentoring" (donut 83% đã phân công: 48 có / 10 chưa), "Công việc cần xử lý" (Phiếu chưa hoàn thành → `/cycles/{kỳ}/progress`; chưa có Mentor 10 → `/mentoring`; Kỳ chờ công bố → `/cycles`; chưa có IDP 41 → `/plans`).
- **Phạm vi**: toàn org (không BU); Mentor/Mentee đếm trên tối đa 100 assignment; chỉ xem [A]. DSH-OBS-2/14/15/16/17/18 (nhãn "trong BU"; stepper Approved/Closed; link `/plans` ngoài sidebar).
- Ảnh: `screenshots/hrbp1/dashboard.png` (đã đối chiếu nội dung).

### 5.2 EMP-01 – Quản lý nhân sự (`/employees`) → `screens/EMP.md` EMP-01
- **Giống Head (đổi từ 09:15)**: HRBP KHÔNG còn `canManage` (`canManage = isSysAdmin`, `EmployeesPage.tsx:17,138`) – không có nút "Thêm nhân sự" và menu "⋯" Sửa/Vô hiệu/Kích hoạt; tiêu đề "Danh sách nhân sự"; lọc trạng thái mặc định "Đang làm việc" (58), cỡ trang 10 (đổi "Tất cả" để thấy cả Inactive). SysAdmin (không phải HRBP) mới thấy "Quản lý nhân sự", Tất cả, 20/trang, cột Mã NV và nút ghi.
- **Tab**: không. **Bố cục**: ô tìm (mã/tên/email – BE khớp cả chức danh), lọc Dự án/Cấp bậc/Trạng thái + nút "Đặt lại"; bảng `#`, Nhân sự (tên + dòng phụ cấp bậc, là link), Dự án, Mentor, Performance, Potential, Ô 9-Box, Trạng thái, Thao tác (chỉ biểu tượng "Xem chi tiết"); KHÔNG có cột "Mã NV" cho HRBP; sắp xếp cột chỉ trong trang hiện tại; lọc + cỡ trang đồng bộ URL.
- **Phạm vi**: toàn org (60 bản ghi; 41 có Box, 48 có Mentor, 53 có dự án); lọc `Cấp bậc` FE chỉ 7 giá trị (thiếu Intern/Director).
- **Popup**:
  - (Chỉ SysAdmin mở được từ 09:15; HRBP KHÔNG thấy 2 popup dưới) **EMP-01.M1 "Thêm nhân sự mới"/"Cập nhật hồ sơ — {mã}"**: Mã NV (khoá khi sửa), Họ tên, Email (cũng là tên đăng nhập), Chức danh, Cấp bậc, Ngày vào làm, 4 ô tag kỹ năng (kỹ thuật, ngoại ngữ, khác, chứng chỉ). Lưu: `POST/PATCH /employees` (`If-Match`). Không tạo tài khoản. [A]
  - **EMP-01.M2 "Vô hiệu hóa / Kích hoạt lại"**: vô hiệu = đóng mọi phân công dự án/mentoring hiện tại, huỷ phân công tương lai, khoá tài khoản + thu hồi phiên; bị chặn nếu là Head cuối cùng hoặc còn phiếu bắt buộc Pending/Draft của kỳ Open; kích hoạt lại **không** khôi phục phân công. Lý do là chuỗi cố định, người dùng không nhập. [A]
- **Điều hướng**: tên/biểu tượng "Xem chi tiết" → EMP-02; nút Quay lại hồ sơ giữ bộ lọc.
- Ảnh: `screenshots/hrbp1/employees.png`, `screenshots/hrbp1/employees__modal-them-nhan-su.png` – CHỤP TRƯỚC khi quyền ghi chuyển sang SysAdmin và trước khi đổi bố cục bảng (còn cột "Mã NV", nút "Thêm nhân sự" với HRBP); không còn khớp UI hiện tại của HRBP. *Không có ảnh cho M2 và modal Sửa.*

### 5.3 EMP-02 / EMP-03 – Hồ sơ & theo dõi năng lực (`/employees/:id`) → `screens/EMP.md` EMP-02, EMP-03
- **Khác role khác**: HRBP xem **mọi người**; thấy thêm kỳ `Reviewing/Approved` (người khác), điểm từng nguồn + độ phủ, từng phiếu theo người đánh giá (kèm phiếu Self, Expired/Waived), bảng đoạn dự án có điểm PM/TL/Head, lịch sử hiệu chỉnh, cảnh báo "kiêm nhiều nguồn". Khi xem **chính mình**: như nhân viên (chỉ `Published/Closed`, không điểm nguồn). Head có thêm form Hiệu chỉnh/Nhận xét/Phê duyệt; HRBP **không có** form nào (kể cả kỳ Approved). SysAdmin chỉ xem chính mình.
- **5 tab** (mặc định `Kết quả đánh giá`; `?tab=profile|results|history|development|projects` chỉ gõ URL): T1 Thông tin nhân viên (cơ bản + 4 nhóm kỹ năng, hiện đều "Chưa cập nhật"); T2 Kết quả đánh giá (bộ chọn kỳ + khối EMP-03); T3 Lịch sử năng lực (n) (chỉ kỳ Published/Closed); T4 Phát triển cá nhân (n) (IDP + Goals, mọi trạng thái); T5 Dự án & Mentoring (n) (timeline allocation + mentoring, cả đã kết thúc). Dữ liệu T4/T5 **không lọc theo người xem**.
- **Popup**: không (modal phê duyệt EMP-03.M1 chỉ Head).
- **Chức năng HRBP**: chỉ xem [A]; HRBP không còn quyền sửa/vô hiệu hoá nhân sự (chỉ SysAdmin; EMP-OBS-17).
- **Điều hướng**: link dự án `/projects/:id`, `/plans/:id`, `/goals/:id`, quay lại `/employees` (giữ bộ lọc).
- Quan sát: HRBP nhận breakdown đầy đủ dù comment code ghi "sanitized" (EMP-OBS-15; `ResultService.cs:133`).
- Ảnh: `screenshots/hrbp1/employees-ID__other.png` (+ `…__other__tab-thong-tin-nhan-vien.png`, `…__tab-ket-qua-danh-gia.png`, `…__tab-lich-su-nang-luc-0.png`, `…__tab-phat-trien-ca-nhan-0.png`, `…__tab-du-an-mentoring-0.png`), `screenshots/hrbp1/employees-ID__self.png` (+ các tab `__self__tab-*.png`).

### 5.4 ACC-01 – Tài khoản (`/accounts`) → `screens/ACC_AUD.md` ACC-01
- **Khác role khác**: HRBP thấy cùng bảng 60 tài khoản như SysAdmin/Head nhưng quyền hẹp hơn.

| Thao tác | HRBP | Điều kiện BE |
|---|---|---|
| Xem/tìm/lọc | có | `EmployeeService.cs:579` |
| Cấp tài khoản (M1) | **không** (nút ẩn; BE 403 từ 09:15, `:602`) | chỉ SysAdmin |
| Đổi vai trò (M2 "Phân quyền") | **không** (ẩn) | `:646` chỉ SysAdmin |
| Đặt lại mật khẩu (M3) | **không** (từ 09:15; trước đó có, trừ dòng SysAdmin/Head) | `:693` chỉ SysAdmin |

- **Tab**: không. Bố cục: breadcrumb "Quản trị hệ thống › Tài khoản & Phân quyền", ô tìm "Tìm theo họ tên, email...", lọc Vai trò/Trạng thái/Mật khẩu, bảng `Nhân sự | Vai trò | Trạng thái | Mật khẩu | Thao tác`; với HRBP cột Thao tác TRỐNG (không còn hành động "Đặt lại mật khẩu"; `AccountsPage.tsx:240-250`). Không có nút "Cấp tài khoản" (`:150`).
- **Popup**: không mở được popup nào (M1/M2/M3 chỉ SysAdmin).
- Cách vào: sidebar "Tài khoản" **và** menu avatar "Tài khoản & Phân quyền".
- Ảnh: `screenshots/hrbp1/accounts.png`, `screenshots/hrbp1/accounts__modal-cap-tai-khoan.png` – CHỤP TRƯỚC khi HRBP mất quyền ghi (ảnh có nút "Cấp tài khoản" và modal M1); không còn khớp UI hiện tại. *Không có ảnh modal reset.*

### 5.5 PRJ-01 – Dự án (`/projects`) → `screens/PRJ.md` PRJ-01
- **Khác role khác**: HRBP dùng bản quản lý `WorkspaceProjects` (canManage). Head: cùng dữ liệu nhưng nút "Tạo dự án" bị khoá, ẩn cột "Trưởng nhóm kỹ thuật", ẩn menu Đổi loại/Đóng. PM/TL/nhân viên: bản "Dự án của tôi" (PRJ-02, chỉ dự án mình có assignment).
- **2 tab** (`?tab=allocations` cho T2): **T1 "Danh sách dự án"** (mặc định): lọc tìm (mã/tên), Trạng thái (Đang thực hiện/Sắp kết thúc/Đã hoàn thành), Loại dự án; cột `# | Tên dự án | Loại | Quản lý dự án | Trưởng nhóm kỹ thuật | Thời gian | Nhân sự | Trạng thái | Thao tác`; menu "…": Phân bổ nhân sự / Đổi loại dự án / Đóng dự án (dự án Active). **T2 "Phân bổ nhân sự"**: chọn 1 dự án, lọc Vai trò/Trạng thái (FE), bảng phân công (Nhân viên, Vai trò, Thời gian, Phân công bởi (luôn "—"), Trạng thái, 2 icon Thay người / Kết thúc), nút "Thêm phân bổ".
- **Popup**: **M1 Tạo dự án** (mã duy nhất ≤30, tên, loại, mô tả, ngày bắt đầu, ngày kết thúc dự kiến); **M2 Đóng dự án** (ngày kết thúc, lý do ≥3 ký tự; xoá vĩnh viễn phân công bắt đầu sau ngày đóng – hộp thoại không cảnh báo); **M3 Đổi loại dự án**.
- **Phạm vi**: toàn bộ 8 dự án; sắp xếp cột chỉ trong trang.
- Ảnh: `screenshots/hrbp1/projects.png`, `projects__tab-danh-sach-du-an.png`, `projects__tab-phan-bo-nhan-su.png`, `projects__modal-tao-du-an.png`, `projects__tab-phan-bo-nhan-su__modal-them-phan-bo.png`.

### 5.6 PRJ-03 – Chi tiết dự án (`/projects/:id`) → `screens/PRJ.md` PRJ-03
- **Khác role khác**: HRBP xem mọi dự án và là **người duy nhất** có nút ghi (`canManage = isHrbp && status==='Active'`). Head chỉ đọc; thành viên chỉ vào dự án mình thuộc; SysAdmin 403.
- **2 tab**: T1 Tổng quan (mã, loại, trạng thái, PM/TL hiện tại, BU Head phụ trách + "Gán/Đổi Head", thời gian, mô tả); T2 Phân bổ nhân sự (lịch sử + hiện hành, Allocation %, Hiệu lực, Ghi chú kết thúc; icon Đổi vai trò/% & Kết thúc cho dòng chưa có ngày kết thúc). Tab không lưu URL; tab mặc định `assignments` khi đến từ `from=allocations`.
- **7 popup** (chỉ HRBP): M1 Phân công nhân sự; M2 Thay PM/TL; M3 Đổi vai trò/Allocation; M4 Gán/Đổi BU Head; M5 Kết thúc phân công; M6 Chuyển đổi đồng loạt; M7 Xử lý xung đột allocation (hiện không có dữ liệu kích hoạt [D]). Ràng buộc BE: 1 vai/người/dự án/ngày, tối đa 1 PM + 1 TL, tổng allocation ≤100%, `startOn ≥ JoinedOn/dự án`.
- Quan sát: danh sách nhân sự trong popup chỉ 100 người đầu (PRJ-OBS-21); sau khi mở kỳ, đổi phân công không sinh lại phiếu (chỉ cảnh báo `retroactiveCycleWarning`).
- Ảnh: `screenshots/hrbp1/projects-ID__own.png`; ảnh modal ở bộ `hrbp2`: `screenshots/hrbp2/projects-ID__own__tab-phan-bo-nhan-su__modal-phan-cong-nhan-su.png`, `…__modal-thay-pm-tl.png`, `…__modal-doi-vai-tro.png`, `…__modal-chuyen-doi-dong-loat.png`, `screenshots/hrbp2/projects-ID__own__tab-tong-quan__modal-doi-head.png`, `…__tab-tong-quan__modal-thay-pm-tl.png`.

### 5.7 MEN-01 – Mentoring (`/mentoring`) → `screens/MEN.md` MEN-01 (**đã đối chiếu code hiện tại**)
- **Khác role khác**: HRBP/Head vào bản quản lý; mọi người khác vào `MyMentoringPage` (MEN-02). HRBP có toàn bộ nút ghi; Head chỉ xem. HRBP đồng thời là Mentor/Mentee vẫn chỉ thấy bản quản lý (MEN-OBS-1).
- **Bố cục hiện hành (code `MentoringPage.tsx` + ảnh)**: header "Mentoring" + 2 nút "Đăng ký Mentor", "Phân công Mentee" (khoá nếu chưa có Mentor active); **2 tab cấp trang**: `Mentor (15)` (mặc định) và `Nhân sự chưa có Mentor (10)`. Tab Mentor: lọc tìm (Mentor/Mentee/chuyên môn), Lĩnh vực, Trạng thái; bảng `Mentor | Lĩnh vực hướng dẫn | Chuyên môn | Số Mentee (x/y, đỏ khi đủ) | Trạng thái | Thao tác` (Xem chi tiết; menu: Phân công Mentee / Sửa hồ sơ Mentor / Tạm ngưng-Kích hoạt lại). Tab chưa có Mentor: bảng `Nhân sự | Chức danh | Cấp bậc | Thao tác "Phân công Mentor"` (HRBP).
- **Chi tiết Mentor** mở bằng **Drawer** (không còn panel 3 cột): 3 tab `Thông tin` | `Mentee đang hướng dẫn (n)` | `Lịch sử phân công` (Xem chi tiết → MEN-03; icon Đổi Mentor, Kết thúc cho assignment đang hiệu lực).
- **Popup (HRBP)**: M1 Đăng ký Mentor; M2 Sửa hồ sơ Mentor; M3 Xác nhận Tạm ngưng/Kích hoạt lại; M4 Phân công Mentee (Mentee Select **không loại** người đã có Mentor; "Mục tiêu hướng dẫn" lưu vào `reason`); M5 Đổi Mentor (chuyển luôn `MentorId` của IDP Draft/Active/NeedsAttention); M6 Kết thúc Mentoring.
- **Phạm vi**: 15 hồ sơ Mentor (tối đa 100 nạp), 10 nhân sự chưa có Mentor (gồm cả 2 HRBP, 2 Head, SysAdmin); KPI độ phủ như mô tả trong `MEN.md` **không còn hiển thị** ở bản hiện tại (không thấy thẻ KPI trong ảnh).
- **Lệch tài liệu**: `screens/MEN.md` mục 2/6 (3 cột, KPI, panel chi tiết) mô tả bản trước redesign; nghiệp vụ M1–M6, quyền, phạm vi vẫn khớp.
- Ảnh: `screenshots/hrbp1/mentoring.png` (*chụp lúc tải*), `mentoring__tab-mentor-0__mentor-15.png`, `mentoring__tab-mentor-0__modal-xem-chi-tiet.png` (Drawer), `mentoring__tab-mentor-0__modal-phan-cong-mentee.png`, `mentoring__tab-nhan-su-chua-co-mentor__nhan-su-chua-co-mentor-10.png`, `mentoring__tab-nhan-su-chua-co-mentor__modal-phan-cong-mentor.png`; bộ `hrbp2`: `screenshots/hrbp2/mentoring__tab-mentor-15.png`, `…__tab-nhan-su-chua-co-mentor-10.png`.

### 5.8 MEN-03 – Chi tiết một quan hệ Mentoring (`/mentoring/:id`) → `screens/MEN.md` MEN-03
- **Khác role khác**: HRBP xem được trang nhưng `canViewFeedbacks=false` → **chỉ 3 tab** (T1 Tổng quan năng lực, T2 Kết quả đánh giá đã công bố, T3 Kế hoạch & mục tiêu); **không có** T4 "Lịch sử hướng dẫn" và không có form phản hồi. Head/Mentor/Mentee thấy T4; chỉ Mentor hiện tại viết phản hồi.
- Không có nút Đổi/Kết thúc ở màn này (chỉ ở MEN-01); "Quay lại" luôn về `/mentoring`. Breadcrumb "Phối hợp > Hướng dẫn (Mentoring) > {mentee}".
- Dữ liệu `overview/plans/results` phụ thuộc BE bản mới (API đang chạy cũ chưa có) [D].
- Ảnh: `screenshots/hrbp1/mentoring-ID__own.png`.

### 5.9 CYC-01 – Danh sách kỳ (`/cycles`) → `screens/CYC.md` CYC-01
- **Khác Head**: HRBP bật nút "Tạo kỳ đánh giá"; Head thấy nút khoá + tooltip. Sidebar HRBP chỉ có "Kỳ đánh giá" (Head thêm 2 mục 9-Box/Rà soát). SysAdmin/nhân viên: 403.
- **Bố cục**: ô tìm tên kỳ (lọc client chỉ trang hiện tại), lọc Trạng thái (7), bảng `Kỳ đánh giá | Kỳ quan sát | Thời gian nộp phiếu | Trạng thái | Tiến độ nộp phiếu | Nhân sự | Thao tác`; phân trang 10/20/50/100. Link kỳ: Draft/Cancelled → `/setup`, Open+ → `/progress`; menu "…": Thiết lập, Tiến độ, Tổng hợp kết quả, 9-Box (theo trạng thái).
- **Popup CYC-01.M1 Tạo kỳ đánh giá**: tên (≤150), khoảng quan sát, khoảng nộp phiếu (nộp phải bắt đầu sau ngày kết thúc quan sát; không chồng kỳ quan sát với kỳ chưa huỷ); tạo `Draft` + 6 mẫu phiếu mặc định; không tự chuyển sang thiết lập.
- **Không có** nút Hủy kỳ trên UI dù API `POST /cycles/{id}/cancel` có [B].
- Phạm vi: toàn bộ 4 kỳ (Q1–Q3 Closed, Q4 Draft).
- Ảnh: `screenshots/hrbp1/cycles.png`, `screenshots/hrbp1/cycles__modal-tao-ky-danh-gia.png`.

### 5.10 CYC-02 – Thiết lập kỳ (`/cycles/:id/setup`) → `screens/CYC.md` CYC-02
- **Khác Head**: chỉ HRBP + kỳ `Draft` sửa được; Head và kỳ đã mở: chỉ đọc, bước 5 không có hành động.
- **Wizard 5 bước (không lưu URL)**: T1 Thông tin chung (mặc định) → T2 Phạm vi đánh giá (participant; Thêm nhân sự/Loại trừ/Xoá khỏi danh sách – xoá không hỏi xác nhận) → T3 Tiêu chí & thang điểm (6 mẫu, sửa trọng số/rubric, tổng 100%, không sửa mẫu Self) → T4 "Mẫu phiếu đánh giá" thực chất là Xem trước phiếu (216 phiếu Q4) → T5 Xác nhận & kích hoạt (nút "Mở kỳ đánh giá"). Nhãn bước 3/4 lệch nội dung (CYC-OBS-2.1).
- **Popup**: M1 Thêm nhân sự (chọn nhiều, tối đa 100 nhân sự Active đầu tiên); M2 Loại trừ (lý do bắt buộc); M3 Chỉnh sửa biểu mẫu; M4 Xác nhận mở kỳ (snapshot, sinh phiếu; chặn: không có Eligible, `SOLE_HEAD_INCLUDED`, xung đột allocation).
- Preview luôn tính trực tiếp từ phân công hiện tại (kỳ đã mở có thể khác phiếu thực).
- Ảnh: `screenshots/hrbp1/cycles-q4-setup.png` (Draft), `cycles-q3-setup.png`, `cycles-q2-setup.png`, `cycles-q1-setup.png`.

### 5.11 CYC-03/CYC-04 – Theo dõi kỳ (`/cycles/:id/progress`) → `screens/CYC.md` CYC-03, CYC-04
- **Khác Head**: HRBP (kỳ `Open`) có "Chuyển rà soát", Thay người đánh giá, Miễn trừ, Soạn nhắc nhở; Head chỉ xem + xuất CSV.
- **3 tab** (`?tab=overview|tasks|coverage`): T1 Tổng quan (mặc định; stepper, tiến độ theo nguồn PM/TL/Mentor/Self (không có dòng BU Head), tình trạng nhân sự, "Công việc cần xử lý"); T2 Phiếu đánh giá (lọc Vai trò/Trạng thái/Dự án, bảng, chi tiết phiếu chỉ metadata); T3 Tiến độ (khối theo vai trò + sub-tab "Chi tiết theo dự án" mặc định / "Chi tiết theo nhân sự").
- **Popup**: M1 Thay người đánh giá; M2 Miễn trừ phiếu (không giảm mẫu số, không tự cho 0 điểm); M3 Thông tin phiếu; M4 Soạn nhắc nhở (chỉ **sao chép văn bản**, không gửi); M5 Xác nhận chuyển rà soát (phiếu Pending/Draft → Expired, tính kết quả).
- CYC-04 header kỳ dùng chung CYC-02/03, RES-01/02: nút "Xem thiết lập", "Xuất báo cáo" (CSV phía client).
- Dữ liệu thực chỉ có kỳ Closed/Draft nên các thao tác trên kỳ Open chưa quan sát [E].
- Ảnh: `screenshots/hrbp1/cycles-q3-progress.png`, `cycles-q4-progress.png`, `cycles-q2-progress.png`, `cycles-q1-progress.png`.

### 5.12 RES-01/02 – Tổng hợp kết quả & hành động kỳ (`/cycles/:id/results`) → `screens/RES.md` RES-01, RES-02
- **Khác Head**: HRBP có nút "Công bố kết quả" (Approved→Published) và "Đóng kỳ đánh giá" (Published→Closed); Head có "Rà soát từng kết quả" (`?view=review`, RES-03) và "Phê duyệt toàn kỳ" – HRBP **không** vào được chế độ rà soát. Cùng danh sách/biểu đồ.
- **Tab/Popup**: không tab; xác nhận (confirm) cho Công bố/Đóng. Nội dung: 3 thẻ (kết quả tổng quan, phân bố 4 hạng, Top), lọc (Tìm, Xếp loại, Dự án, Chức danh), bảng (điểm hiệu suất, xếp loại, so kỳ trước), nút "Xem biểu đồ 9-Box", xuất CSV. Không hiển thị Potential/Box/trạng thái duyệt.
- Ảnh: `screenshots/hrbp1/cycles-q3-results.png`, `cycles-q4-results.png`, `cycles-q2-results.png`, `cycles-q1-results.png`.

### 5.13 RES-05 / RES-04 – Chi tiết kết quả một nhân sự (`/results/:id/review`)
- HRBP vào được (FE `people`; BE `GET /results/{id}`), **chế độ đọc**: thấy breakdown đầy đủ (người đánh giá, điểm từng tiêu chí, nhận xét, minh chứng, lịch sử hiệu chỉnh); không form Hiệu chỉnh/Nhận xét/Phê duyệt (`canReview={isHead}`). Nhân viên/SysAdmin: 403.
- Tiêu đề trang chung chung "Chi tiết kết quả đánh giá" (RES-OBS-20). Ảnh: `screenshots/hrbp1/results-ID-review__pool.png`.

### 5.14 RES-07 / RES-08 – Ma trận 9-Box của kỳ (`/cycles/:id/nine-box`)
- HRBP và Head cùng nội dung; HRBP vào qua menu "…" ở danh sách kỳ hoặc nút "Xem biểu đồ 9-Box" (sidebar không có). Bộ lọc Kỳ/Dự án/Cấp bậc, lưới 3×3, chi tiết ô, "Phân bố", "Biến động so với kỳ trước", xuất CSV. **Popup/Drawer**: M1 danh sách nhân viên của ô (kèm gợi ý IDP), M2 nhân sự chưa đủ dữ liệu. Không di chuyển nhân sự thủ công. 3 bộ tên ô 9-Box không thống nhất (RES-OBS-23).
- Ảnh: `screenshots/hrbp1/cycles-q3-nine-box.png`, `cycles-q4-nine-box.png`; modal drawer ở `hrbp2`: `screenshots/hrbp2/cycles-q3-nine-box__modal-xem-danh-sach-nhan-vien.png`.

### 5.15 RPT-01 – Báo cáo nhân tài (`/reports`) → `screens/HIS_RPT.md` RPT-01
- **Khác Head**: HRBP thấy trang độc lập "Báo cáo Nhân tài & Độ phủ Đánh giá" (không tab); Head thấy `HeadDevelopment` 4 tab. `GET /reports/development` với HRBP = 403.
- Lọc Kỳ (mặc định kỳ Published/Closed/Reviewing đầu tiên → Q3/2026), Cấp bậc (7 giá trị cố định), Dự án (100 đầu); 6 thẻ chỉ số + biểu đồ cột 9-Box + bảng cấp bậc (sắp theo chữ cái). Không xuất, không drill-down. Kỳ Draft vẫn chọn được và ra toàn số 0.
- Ảnh: `screenshots/hrbp1/reports.png`.

### 5.16 TSK-01/02/03 – Nhiệm vụ đánh giá → `screens/TSK.md`
- Sidebar chỉ hiện khi có điều kiện (mục 4); hrbp1/hrbp2 có 0 phiếu → vào bằng URL thấy `Nhân sự cần đánh giá (0)` / `Tự đánh giá (0)` (`tasks.png`).
- HRBP **không** chấm phiếu của người khác. `/tasks/participant/:id` của người khác → 403 `TASK_ACCESS_FORBIDDEN`. `/tasks/:id` (TSK-03): xem được metadata, nội dung chấm bị chặn ("bảo mật"); Head thì đọc được.
- Nếu HRBP được gán làm PM/TL/Mentor/Head (hoặc có phiếu Self) thì có đầy đủ TSK-01/02 như nhân viên (xem mục 9).
- Ảnh: `screenshots/hrbp1/tasks.png`, `tasks__tab-nhan-su-can-danh-gia-0.png`, `tasks__tab-tu-danh-gia-0.png`, `tasks-ID__pool.png`, `tasks-participant-ID__pool.png`.

### 5.17 GOL-01/02 – Mục tiêu (`/goals`, `/goals/:id`) → `screens/GOL.md`
- Không có menu; vào qua link hồ sơ nhân sự/IDP/dashboard. BE cho HRBP thấy **toàn bộ 22 mục tiêu**: tab `Mục tiêu của tôi (0)` rỗng, `Mục tiêu được giao (20)` (chỉ tải 20/22 khi không lọc – GOL-01-OBS-1). Nút "Tạo mục tiêu" hiện nhưng chỉ tạo được cho chính mình (BE chặn tạo cho người khác).
- Chi tiết (GOL-02, 2 tab `Tổng quan` | `Tiến độ & minh chứng`; tab Phản hồi **không bao giờ hiện** cho HRBP): chỉ xem; nút "Tải xuống" minh chứng hiện nhưng BE 403 (GOL-02-OBS-7) [C].
- Ảnh: `screenshots/hrbp1/goals.png`, `goals__tab-muc-tieu-cua-toi-0.png`, `goals__tab-muc-tieu-duoc-giao-20.png`, `goals__modal-tao-muc-tieu.png`, `goals-ID__own.png`, `goals-ID__own__tab-tong-quan.png`, `goals-ID__own__tab-tien-do-minh-chung.png`.

### 5.18 IDP-01/02 – Kế hoạch phát triển (`/plans`, `/plans/:id`) → `screens/IDP.md`
- Không có menu; link dashboard "Nhân viên chưa có IDP (41)" dẫn vào danh sách IDP đang có (không phải danh sách người chưa có IDP). BE: toàn bộ 30 IDP (Draft 8 / Active 17 / Completed 5).
- **Lệch tài liệu**: `IDP.md` ghi "không có tab"; code/ảnh hiện tại (`PlansPage.tsx:32,77`) hiện **2 tab** cho người quản lý (`Kế hoạch của nhân sự (n)` mặc định, `Kế hoạch của tôi`) + "Bộ lọc nâng cao". HRBP không tạo/kích hoạt IDP (chỉ Mentor tạo, chủ IDP kích hoạt). Chi tiết IDP chỉ xem.
- Ảnh: `screenshots/hrbp1/plans.png`, `plans__tab-ke-hoach-cua-nhan-su-0.png`, `plans__tab-ke-hoach-cua-toi-0.png`, `plans__tab-ke-hoach-cua-toi-0__ke-hoach-cua-nhan-su-30.png`, `plans-ID__own.png`.

### 5.19 RES-06 / HIS-01 – Kết quả/Lịch sử cá nhân (`/my/results`, `/my/history`)
- Cùng component hồ sơ của mình (5 tab). HRBP demo không là participant → trống ("Chưa có kết quả…"). Không có menu/link cho HRBP (gõ URL). Ảnh: `screenshots/hrbp1/my-results.png`, `screenshots/hrbp1/my-history.png`.

### 5.20 Khung chung
AUTH-01/02/03, NAV-01..06 (đổi mật khẩu NAV-01.M1, ForbiddenPage NAV-05, catch-all `*`→`/`): như mọi role. Đường vào "Hồ sơ cá nhân" → `/employees/<mình>` hiển thị với breadcrumb "Nhân sự" sáng trên sidebar (sidebar-by-role mục 5). Ảnh: `screenshots/hrbp1/unknown-route-catchall.png`, `_modal-change-password.png`.

## 6. Màn/route HRBP KHÔNG vào được (FE 403 vs BE)

| Route / chức năng | FE | BE | Ghi chú |
|---|---|---|---|
| `/audit-logs` | ForbiddenPage (`access="audit"`) | 403 | `screenshots/hrbp1/audit-logs.png` |
| `GET /reports/development` (RPT-02, "Phát triển & báo cáo" của Head) | `/reports` luôn hiện bản HRBP (không có UI tới API này) | 403 | đã thử |
| Chế độ rà soát `/cycles/:id/results?view=review` (RES-03), nút "Phê duyệt toàn kỳ", Hiệu chỉnh/Nhận xét/Phê duyệt kết quả | không hiện (FE điều kiện `isHead`) | 403 `HEAD_REQUIRED` | khớp |
| Sidebar "Ma trận 9-Box", "Rà soát & phê duyệt" | không dựng (chỉ Head) | – | vẫn vào được 9-Box qua danh sách kỳ |
| Đổi vai trò (ACC-01.M2) | không hiện | 403 | – |
| Cấp tài khoản, đặt lại mật khẩu (mọi tài khoản); Thêm/Sửa/Vô hiệu hóa/Kích hoạt nhân sự | không hiện nút (từ 09:15) | 403 `SYSADMIN_REQUIRED` (nhân sự, đổi role) / 403 `Forbidden()` (cấp tài khoản, reset) | `EmployeeService.cs:367,414,460,552,602,646,693` (code mới, [E]) |
| Nội dung phiếu đánh giá (`/tasks/:id` response) | hiển thị thông báo bảo mật | `response=null` | `CycleService.cs:933` |
| Chấm phiếu người khác `/tasks/participant/:id` | URL mở được, lỗi | 403 `TASK_ACCESS_FORBIDDEN` | – |
| Feedback mentoring, feedback goal, tải minh chứng file | tab ẩn; nút "Tải xuống" vẫn hiện [C] | 403 / mảng rỗng | – |
| Tạo goal/IDP cho người khác, nghiệm thu goal, kích hoạt IDP | – | 403 | chỉ chủ/Mentor |
| Viết feedback mentoring | không hiện | 403 | chỉ Mentor hiện tại |
| `/employees` cho vai trò khác: n/a (HRBP vào được; SysAdmin cũng vào được từ 09:15) | – | – | – |

## 7. Giới hạn quyền (tóm tắt)

1. Toàn quyền ghi trên dự án/Mentor/kỳ (nhân sự: chỉ xem từ 09:15) **nhưng không duyệt kết quả**: tách khỏi BU Head (không calibrate/review/approve, không phê duyệt toàn kỳ); chỉ công bố và đóng kỳ (trình tự: Head duyệt → HRBP công bố).
2. Quyền tài khoản: chỉ XEM danh sách (từ 09:15; trước đó cấp được tài khoản và reset mật khẩu, nhưng không đổi vai trò, không cấp/reset Head/SysAdmin). Thêm/sửa/vô hiệu hoá nhân sự cũng không còn.
3. Xem breakdown điểm đầy đủ nhưng không đọc nội dung phiếu ở màn phiếu; không xem feedback mentoring/goal, không tải minh chứng.
4. Không có phạm vi BU; mọi số liệu toàn org.
5. Thao tác "Nhắc nhở" chỉ sao chép văn bản; không có gửi email/thông báo.
6. Hủy kỳ chỉ ở API (không UI); xoá participant không hoàn tác/không xác nhận.
7. Không có chức năng xuất ngoài CSV client ở một số màn kỳ.
8. HRBP vẫn bị các quy tắc "không tự…" như người thường (vd không là evaluator của chính mình; kết quả của chính mình chỉ thấy sau Published/Closed).

## 8. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| BU Head | Cùng xem toàn org; **tách nhiệm vụ**: HRBP vận hành/công bố, Head duyệt/hiệu chỉnh. Vòng đời: HRBP mở → thu thập → HRBP chuyển rà soát → Head rà soát/hiệu chỉnh/duyệt từng kết quả → Head duyệt kỳ → HRBP công bố → HRBP đóng |
| SysAdmin | SysAdmin cấp/đổi vai trò HRBP, reset mật khẩu HRBP, xem audit mọi thao tác của HRBP. HRBP không thể tác động ngược |
| PM/TL | HRBP là người phân công PM/TL (PRJ-03); PM/TL không quản lý dự án trong hệ thống |
| Mentor/Mentee | HRBP đăng ký Mentor, ghép cặp, đổi Mentor (kéo theo đổi `MentorId` IDP đang mở); không xem feedback |
| Nhân viên (participant) | HRBP chọn participant, quyết định Eligible/Excluded (≥30 ngày), thay người đánh giá/miễn trừ phiếu, thấy kết quả của họ trước khi công bố |

## 9. Trường hợp HRBP kết hợp role khác

Dữ liệu demo **không có** tài khoản nhiều cờ đặc quyền → các dòng sau là **[E] suy ra từ code** (`sidebar-by-role.md` T4/T11/T12; `05 §4`; `DashboardPage.tsx:63-165`).

| Tổ hợp | Hiệu ứng |
|---|---|
| **HRBP + BU Head (mask 7)** | Sidebar = bản Head (có Ma trận 9-Box, Rà soát & phê duyệt, "Phát triển & báo cáo"); **mất mục "Tài khoản" ở sidebar** (`H&&!D`), chỉ còn menu avatar; Dashboard = `HeadDashboard` (không bao giờ thấy `HrbpDashboard`); `/reports` = `HeadDevelopment` (TalentReport chỉ còn ở tab "Báo cáo"); CYC/PRJ vẫn `canManage`/`canCreate` vì `isHrbp` (EMP-01 KHÔNG còn: `canManage = isSysAdmin`); MEN-01 quản lý; ACC chỉ xem (không còn `Phân quyền`/cấp tài khoản, BE chỉ SysAdmin); RES-01 thấy **cả** nút Head và HRBP khi trạng thái phù hợp; không có tách nhiệm vụ ngoài quy tắc không tự duyệt kết quả của chính mình |
| **HRBP + SysAdmin (mask 11)** | Sidebar HRBP + nhóm QUẢN TRỊ HỆ THỐNG (Nhân sự, Tài khoản & Phân quyền, Nhật ký); `/accounts` và `/employees` xuất hiện 2 lần (NAV-OBS-3); EMP-01 ở chế độ quản lý (`isSysAdmin`); Dashboard = HRBP (mất console); nhãn "HRBP"; ACC đầy đủ quyền SysAdmin + xem audit; menu avatar không có "Tài khoản & Phân quyền" |
| **HRBP + PM/TL** (được HRBP khác phân công) | Cờ `isCurrentPmOrTl` chỉ làm hiện mục "CÁ NHÂN → Nhiệm vụ đánh giá"; nhóm PHỐI HỢP **không** dựng cho role `people`; `/projects` vẫn là bản quản lý (không có bản "Dự án của tôi"); có thể bị sinh phiếu đánh giá khi mở kỳ |
| **HRBP + Mentor/Mentee** | `MentoringHome` rẽ theo `people` → chỉ thấy MEN-01, không có "Nhân sự tôi hướng dẫn"; `isCurrentMentor` chỉ bật mục Nhiệm vụ (HRBP Mentor có phiếu Mentor); `isCurrentMentee` không có tác dụng với HRBP |
| **HRBP là participant của kỳ** | Có phiếu Self và có thể có phiếu PM/TL/Mentor; BE sanitize kết quả chính mình; nếu là evaluator thì điền phiếu như nhân viên |
| **HRBP có phiếu được giao** | Mục "Nhiệm vụ đánh giá" xuất hiện ở lần đăng nhập/refresh sau (cờ chỉ nạp lúc đăng nhập – NAV-OBS-10) |

## 10. Quan sát UI/UX riêng của role (mã OBS)

- **Menu/điều hướng**: HRBP không có menu Mục tiêu/Kế hoạch/Kết quả cá nhân dù BE cho xem toàn bộ (GOL-01-OBS-3, IDP-01-OBS-2, `08_UI_UX_OBSERVATIONS.md`); mục "Tài khoản" nhãn cứng khác nhãn menu avatar (NAV-OBS-2) và mở ra chỉ để xem (ACC-OBS-3 mới); mục "Nhiệm vụ" ẩn nếu chưa có phiếu (NAV-OBS-10, TSK-OBS-6); nhãn vai trò chỉ một giá trị (NAV-OBS-1).
- **Dashboard** (DSH-OBS-2, 14–18): tiêu đề "trong BU" nhưng dữ liệu toàn org; stepper Approved/Closed; "Kỳ chờ công bố" đếm từ 20 kỳ đầu; "Nhân viên chưa có IDP" dẫn tới màn không có menu; chỉ top 4 dự án.
- **Nhân sự/Tài khoản** (EMP-OBS-1…11, ACC-OBS-3…6): HRBP không còn quyền ghi nhân sự/tài khoản (09:15) – màn Nhân sự và Tài khoản chỉ đọc; HRBP không thấy cột Mã NV; trang Tài khoản vẫn mang tiêu đề/phụ đề "cấp tài khoản, phân quyền, đặt lại mật khẩu" dù không có nút (ACC-OBS-3); các quan sát về vô hiệu hoá không lý do/sửa email đổi tên đăng nhập nay thuộc về SysAdmin.
- **Dự án** (PRJ-OBS-1…9, 15–22): sắp xếp chỉ trong trang; icon thùng rác = "Kết thúc phân công"; T2 không hiện Allocation; "Phân công bởi" luôn "—"; đóng dự án xoá phân công tương lai không cảnh báo; thuật ngữ trạng thái không đồng nhất.
- **Mentoring** (MEN-OBS-2…10): danh sách Mentee ở M4 không loại người đã có Mentor; sức chứa hiển thị theo ngày hôm nay nhưng BE kiểm theo khoảng thời gian; nhãn "Mục tiêu hướng dẫn" lưu vào `reason`; nhãn "Kết thúc" cho cả phân công chưa bắt đầu; HRBP không thấy phản hồi và không có thông báo vì sao tab ẩn (MEN-OBS-20).
- **Kỳ đánh giá** (CYC-OBS-1…6, 2.1…2.8, 3.1…3.9, 4.1/4.2): tìm theo tên chỉ trong trang; hai % hoàn thành khác nhau; không có Hủy kỳ trên UI; "Hủy" ở bước 1 chỉ điều hướng; xoá participant không xác nhận; "Nhắc nhở" chỉ sao chép; "Thiếu dữ liệu Mentor" luôn 0 ở kỳ V2; tab "Kết quả" bật cả khi Open; "Xuất báo cáo" xuất nội dung khác nhau tuỳ màn.
- **Kết quả/9-Box** (RES-OBS-1…9, 20, 23, 24, 25): hai thang xếp loại; bảng tổng hợp thiếu Potential/Box/trạng thái duyệt; 3 bộ tên ô 9-Box; nút "Công bố" disabled hiển thị với trạng thái chưa phù hợp; HRBP xem được breakdown + phiếu Self nhưng bị chặn nội dung ở TSK-03 (RES-OBS-16, TSK-OBS-16).
- **Báo cáo** (RPT-01-OBS-1…7): không xuất, không drill-down, lọc cấp bậc thiếu Director, bảng cấp bậc sắp theo chữ cái, kỳ Draft ra toàn số 0.

## 11. Mục chưa xác minh

1. Mọi thao tác ghi (brief cấm): Thêm/sửa/vô hiệu hoá nhân sự, cấp/reset tài khoản, tạo/đóng dự án, phân công, đăng ký Mentor/ghép cặp, tạo kỳ, mở kỳ, thay người đánh giá, miễn trừ, chuyển rà soát, công bố, đóng – [E] chỉ đọc code + tài liệu.
2. Trạng thái kỳ `Open/Reviewing/Approved/Published`: dữ liệu chỉ có Q1–Q3 `Closed` + Q4 `Draft` ⇒ giao diện CYC-03 (nút chuyển rà soát/thay/miễn trừ), RES-01 (Công bố/Đóng) chưa quan sát trên máy thật.
3. Tổ hợp HRBP + Head/SysAdmin/PM/TL/Mentor (mục 9): không có tài khoản demo.
4. `hrbp2` chưa so sánh riêng từng màn với `hrbp1` (cùng `rolesMask=3`, bộ ảnh `screenshots/hrbp2/` tương ứng); chỉ dùng ảnh modal dự án từ `hrbp2` vì `hrbp1` không có.
5. Lệch tài liệu so với code hiện tại (đã chỉnh trong tài liệu này, nhưng các file nguồn chưa sửa): `screens/MEN.md` MEN-01 (3 cột/KPI → 2 tab + Drawer), `screens/IDP.md` IDP-01 (không tab → 2 tab cho HRBP/Head/Mentor), `screens/ACC_AUD.md` (cột "Mã NV", nhãn cột audit) – các file nguồn này đã được sửa lúc 09:30 (khớp code hiện tại, kèm quyền ghi chuyển sang SysAdmin).
6. Lệch bản build: API đang chạy cũ hơn working tree (không trả `isCurrentMentee`; `GET /mentors` 200 cho mọi người trong khi code mới chỉ HRBP/Head; `my-mentees` 404; `GET /mentor-assignments/{id}` thiếu `overview/plans/results`) ⇒ MEN-03 T1–T3 của HRBP có thể rỗng trên bản chạy [D]. Probe `GET /reports/talent` không kèm `cycleId` trả 404 trong crawl `hrbp1` (tài liệu HIS_RPT ghi `cycleId` bắt buộc) – chưa phân biệt 400/404.
7. Ảnh: `mentoring.png` (hrbp1) chụp lúc đang tải (skeleton); không có ảnh cho EMP-01.M2, ACC-01.M3, CYC-03 popup (M1–M5), CYC-02 popup, RES drawer của `hrbp1`.
8. Hành vi vô hiệu hoá nhân sự khi còn phiếu bắt buộc (chặn `UNRESOLVED_ASSESSMENT_TASKS`), `SOLE_HEAD_INCLUDED` khi mở kỳ: suy từ code.
