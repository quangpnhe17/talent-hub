# ROLE_SYSADMIN – Quản trị hệ thống (SysAdmin) – AS-IS

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

> Tài liệu hiện trạng theo góc nhìn người dùng, tổng hợp từ `02_ROLE_INVENTORY.md`, `03_NAVIGATION_INVENTORY.md`, `05_PERMISSION_DATA_SCOPE_MATRIX.md`, `_evidence/sidebar-by-role.md`, `screens/{ACC_AUD,DSH,AUTH_NAV,EMP,...}.md`, `_evidence/crawl/sysadmin.json` (duyệt bằng trình duyệt, 27 route, 12 tab, 6 modal, không có request ghi) và kiểm chứng lại bằng code (`MainLayout.tsx:66-150`, `workspaceAccess.ts`, `App.tsx`, `EmployeeService.cs`, `ReportingService.cs`, `AccountsPage.tsx`, `AuditLogsPage.tsx`). **Đối chiếu lại 09:30**: sau khi tài liệu này được viết, code đổi (09:15–09:22) – SysAdmin được thêm mục "Nhân sự" vào nhóm QUẢN TRỊ HỆ THỐNG và trở thành role DUY NHẤT ghi nhân sự/tài khoản; các mục dưới đã sửa theo code hiện tại. Ảnh `screenshots/sysadmin/*` và crawl `sysadmin.json` được chụp TRƯỚC thay đổi này (sidebar trong ảnh chưa có "Nhân sự"; `employees.png` là ForbiddenPage).
> Không có đề xuất. Phân loại: [A] hoạt động · [B] có code, không hiện UI · [C] hiện UI nhưng không chạy/lỗi · [D] có điều kiện · [E] chưa xác minh.
> Ảnh: đường dẫn tương đối từ `docs/system-audit/as-is/` (đã `ls` kiểm tra tồn tại).

---

## 1. Mục đích & trách nhiệm

SysAdmin là role **quản trị tài khoản, hồ sơ nhân sự và nhật ký**, không phải role nghiệp vụ đánh giá/dự án/mentoring.

| Việc làm được trên UI | Màn | Loại |
|---|---|---|
| Xem 4 chỉ số tài khoản/kiểm toán (tổng tài khoản, đang hoạt động, chờ đổi mật khẩu, thao tác kiểm toán 7 ngày) | DSH-02 `/` | [A] |
| Xem danh sách tài khoản, tìm/lọc | ACC-01 `/accounts` | [A] |
| Xem danh sách nhân sự (toàn org; cột Mã NV chỉ SysAdmin thấy) | EMP-01 `/employees` | [A] (mới, code 09:15; [E] chưa chạy trên build 08:08) |
| Thêm / Sửa hồ sơ / Vô hiệu hóa / Kích hoạt lại nhân sự | EMP-01.M1, M2 | [D] chỉ SysAdmin (mới; trước đây chỉ HRBP) [E] |
| Cấp tài khoản cho nhân sự đã có hồ sơ (kể cả gán bit SysAdmin) | ACC-01.M1 | [A] (xem mục 11 về dữ liệu hiện tại: không còn nhân sự để chọn) |
| Đổi vai trò hệ thống (Nhân viên/HRBP/BU Head/SysAdmin) | ACC-01.M2 | [A] |
| Đặt lại mật khẩu tạm của mọi tài khoản (kể cả SysAdmin khác) | ACC-01.M3 | [A] |
| Tra cứu nhật ký hệ thống (audit log) | AUD-01 `/audit-logs` | [A] |
| Xem hồ sơ cá nhân của chính mình, đổi mật khẩu, đổi ngôn ngữ | NAV-03, EMP-02 | [A] |

SysAdmin **không** quản trị dự án, Mentor, kỳ đánh giá, kết quả, báo cáo (xem mục 6, 7). Quản trị hồ sơ nhân sự (thêm/sửa/vô hiệu hoá) trước là việc của HRBP, từ 09:15 chuyển sang SysAdmin (BE `EmployeeService.cs:367,414,460,552`).
Không có chức năng "khoá/mở khoá tài khoản" riêng cho SysAdmin: nhãn "Đã khóa" chỉ phản ánh `User.Active=false` do vô hiệu hoá nhân sự (nay chính SysAdmin làm, EMP-01.M2) (`screens/ACC_AUD.md` ACC-OBS-1) [B].

## 2. Điều kiện để có role

| Mục | Nội dung | Nguồn |
|---|---|---|
| Cờ | `RolesMask` bit 8 = `SysAdmin`; luôn kèm bit 1 `Employee` (DB check `CK_Users_RolesMask`) | `02_ROLE_INVENTORY.md §1`; `Models/Enums.cs:3-11` |
| Tài khoản demo | `sysadmin@dev8.example.test` / `123456` – Võ Thanh Bình, mã DEV8-000, chức danh "Quản trị hệ thống", cấp Senior, `rolesMask=9` (Employee+SysAdmin); capabilities: `isSysAdmin=true`, mọi cờ khác `false`, `pendingTasksCount=0`, `totalTasksCount=0` | `docs/demo-data/DEMO_ACCOUNTS.md:7`; `_evidence/crawl/sysadmin.json` (`user`) |
| Chỉ có 1 SysAdmin trong dữ liệu | 60 tài khoản: mask 9 ×1, mask 5 ×2, mask 3 ×2, mask 1 ×55 | `02 §1` |
| Cách được cấp | (1) Cấp tài khoản mới có bit 8: chỉ SysAdmin được cấp tài khoản (`EmployeeService.cs:602`). (2) Đổi role: CHỈ SysAdmin được gọi `PATCH /users/{id}/roles` (`:646`, mã lỗi `SYSADMIN_REQUIRED`; trước 09:15 Head cũng gọi được nhưng không đổi được bit 8). Head/HRBP không cấp được bit 8 | `EmployeeService.cs:602-689` |
| Bảo vệ | Không thu hồi SysAdmin cuối cùng đang Active (`LAST_SYSADMIN_PROTECTED`, `:664`) | `EmployeeService.cs:661-668` |
| Hiệu lực | Tức thì ở BE (`TokenVersion+1`, middleware ghi đè `roles_mask` mỗi request); FE (sidebar/capabilities) chỉ cập nhật khi người đó đăng nhập/refresh lại | `Program.cs:127-160`; `AUTH_NAV.md` AUTH-03 |
| Nhãn UI | Header "SysAdmin"; dòng nhỏ dưới logo "System Admin" | `sysadmin.json` `sidebar.headerRole/brandSub` |

## 3. Phạm vi truy cập dữ liệu (điều kiện BE cụ thể)

Mọi kiểm tra nằm ở Service (`_currentUser.IsSysAdmin`), controller chỉ `[Authorize]`.

| Dữ liệu | Phạm vi của SysAdmin | Điều kiện BE | Đã thử bằng GET (sysadmin) |
|---|---|---|---|
| Users (tài khoản) `GET /users` | Toàn bộ 60 tài khoản | `IsSysAdmin‖IsHrbp‖IsHead` (`EmployeeService.cs:579`) | 200, 60 |
| Cấp/đổi vai trò/reset mật khẩu | Mọi tài khoản; được đụng bit SysAdmin; ĐÂY LÀ ROLE DUY NHẤT được ghi (HRBP/Head chỉ xem `GET /users`) | `:602`, `:646`, `:693` (cổng `!IsSysAdmin` ⇒ 403) | (không ghi) |
| Audit log `GET /audit-logs` | Toàn bộ bảng `AuditLogs` (không lọc thời gian/vai) | `if (!IsSysAdmin) Forbidden` (`ReportingService.cs:370`) | 200, ≈1247 bản ghi lúc quét |
| Dashboard `GET /dashboard` | Phần cá nhân (rỗng) + 4 số tài khoản/kiểm toán | `ReportingService.cs:314-320` | 200 |
| Danh sách nhân sự `GET /employees` | Toàn org; FE có màn dùng (`/employees`, từ 09:15) | `EmployeeService.cs:44` (`IsHrbp‖IsHead‖IsSysAdmin`) | 200, 60 |
| `GET /employees/directory` | Toàn org (code mới); màn `/employees` dùng endpoint này | `:97` (`IsHead‖IsHrbp‖IsSysAdmin`) | 403 trên build 08:08 (chưa build lại) [E] |
| Hồ sơ cơ bản `GET /employees/{id}` | Toàn org (code mới) | `:147` (`IsHrbp‖IsHead‖IsSysAdmin‖EmployeeId==id`) | 403 trên build 08:08 [E] |
| Tracking `GET /employees/{id}/tracking` | **Chỉ chính mình** (người khác 403) – không thêm SysAdmin | `canAccess = isHrbp‖isHead‖isOwn` (`:215-222`) | self 200; người khác 403 |
| Kỳ đánh giá, kết quả, 9-Box, preview, tiến độ | Không | HRBP/Head | `/cycles*` 403; `/reports/*` 403 |
| `GET /assessment-tasks/my-cycles` | Mốc ngày/tên các kỳ (kể cả Draft) – mọi user đăng nhập | BE trả cho mọi người | 200, 4 kỳ |
| Dự án / Mentor-assignments / Goals / IDP / Phiếu của tôi | Chỉ phần liên quan chính mình (SysAdmin xử lý như nhân viên thường; chưa có dự án/mentee/phiếu) | `ProjectService.cs:44-49`; `GoalService.cs:44-66`; `IdpService.ListAsync` | đều 200, 0 dòng |
| `GET /mentors` | Bản API đang chạy: 200 (15 hồ sơ); source mới: chỉ HRBP/Head → bản chạy cũ hơn code (`MentorProfileService.cs:33`) | – | 200 |
| `/mentors/coverage`, `/reports/talent`, `/reports/development` | Không | – | 403 |

Kết luận phạm vi: **toàn org về tài khoản & nhật ký; chỉ bản thân về mọi thứ khác** (`05 §2`).

## 4. Sidebar thật (dạng cây + route)

Nguồn: `MainLayout.tsx:138-149` (code hiện tại, tổ hợp T1 trong `_evidence/sidebar-by-role.md`); `sysadmin.json` `sidebar.tree` là bản CŨ chưa có mục "Nhân sự".

```
[Logo PeopleCore] – "System Admin"
├─ Tổng quan                       /                (DSH-02 – Console Quản trị hệ thống)
└─ QUẢN TRỊ HỆ THỐNG
   ├─ Nhân sự                      /employees       (EMP-01)  ← MỚI (09:15), đứng đầu nhóm
   ├─ Tài khoản & Phân quyền       /accounts        (ACC-01)
   └─ Nhật ký hệ thống             /audit-logs      (AUD-01)
```
- Không có nhóm QUẢN LÝ NHÂN SỰ / ĐÁNH GIÁ NHÂN TÀI / PHÁT TRIỂN / CÔNG VIỆC CÁ NHÂN / PHỐI HỢP.
- Nhóm "CÁ NHÂN → Nhiệm vụ đánh giá" chỉ hiện khi `totalTasksCount>0 || pendingTasksCount>0 || isCurrentPmOrTl || isCurrentMentor` (`MainLayout.tsx:130`); với `sysadmin` (tot=0) **không hiện** (đã quan sát).
- Menu tài khoản (avatar): `Hồ sơ cá nhân` → `/employees/<mình>`; `Đổi mật khẩu`; `English`/`Tiếng Việt`; `Đăng xuất`. **Không có** "Tài khoản & Phân quyền" trong menu này (vì `accounts(caps) && !audit`) (`_account-menu.png`).
- Ảnh: `screenshots/sysadmin/_account-menu.png`, `screenshots/sysadmin/_modal-change-password.png`.

## 5. Danh sách TẤT CẢ màn SysAdmin truy cập

Quy ước: "Vào được" = vào được cả FE và BE trả dữ liệu hợp lệ. Mã màn theo `screens/*.md`.

### 5.1 Tổng hợp

| Mã | Route | Cách vào | Kết quả cho SysAdmin | Loại |
|---|---|---|---|---|
| AUTH-01/02/03 | `/login` (+refresh/logout) | chung mọi role | như mọi role | [A] |
| NAV-01..06 | khung, sidebar, header, drawer, 403, `*`→`/` | chung | sidebar rút gọn (mục 4) | [A] |
| DSH-02 | `/` | sidebar "Tổng quan" | Console quản trị | [A] |
| EMP-01 | `/employees` | sidebar "Quản trị hệ thống → Nhân sự" (mới) | danh sách + Thêm/Sửa/Vô hiệu hóa (chỉ role này ghi được) | [A] xem / [D] ghi; [E] chưa chạy trên build 08:08 |
| ACC-01 | `/accounts` | sidebar; nút/thẻ trên DSH-02 | đầy đủ quyền cao nhất; role duy nhất ghi | [A] |
| AUD-01 | `/audit-logs` | sidebar; nút/thẻ trên DSH-02 | chỉ role này | [A]/[C] một phần |
| EMP-02 | `/employees/:id` (chỉ id của mình dùng được) | menu avatar "Hồ sơ cá nhân" | thấy hồ sơ mình (trống dữ liệu nghiệp vụ); hồ sơ người khác (bấm từ danh sách EMP-01) → 403 | [A] mình / [C] người khác |
| RES-06 / HIS-01 | `/my/results`, `/my/history` | **không có link** (gõ URL) | hồ sơ của mình, tab trống | [D] |
| PRJ-02, MEN-02, GOL-01, IDP-01, TSK-01 | `/projects`, `/mentoring`, `/goals`, `/plans`, `/tasks` | **không có menu** (gõ URL) | mở được (FE không chặn), BE trả rỗng | [D] |

### 5.2 DSH-02 – Console Quản trị hệ thống (`/`) → `screens/DSH.md` DSH-02
- **Hiện cho**: `isSysAdmin && !isHead && !isHrbp` (`DashboardPage.tsx:63-66`). Khác role khác: HRBP thấy `HrbpDashboard`, Head thấy `HeadDashboard`, nhân viên thấy dashboard cá nhân (SysAdmin **không bao giờ** thấy dashboard cá nhân dù có bit Employee).
- **Tab**: không. **Popup**: không.
- **Nội dung**: tiêu đề "Bảng điều khiển Quản trị hệ thống"; 2 nút "Nhật ký hệ thống" (→`/audit-logs`), "Quản lý tài khoản" (→`/accounts`, nút chính); 4 thẻ liên kết: Tổng tài khoản (60) → `/accounts`; Đang hoạt động (58) → `/accounts`; Chờ đổi mật khẩu (0, cam khi >0) → `/accounts`; Thao tác kiểm toán 7 ngày (≈236, tăng theo mỗi lần đăng nhập) → `/audit-logs`; 2 panel mô tả tĩnh có link "Mở quản lý"/"Xem nhật ký".
- **Chức năng**: chỉ xem + điều hướng. Không có bộ chọn kỳ. [A]
- **Phạm vi**: toàn bảng `Users` (đếm) và `AuditLogs` 7 ngày.
- **Điều hướng đi**: `/accounts`, `/audit-logs`. Thẻ "Chờ đổi mật khẩu" không truyền bộ lọc sang `/accounts`.
- Catch-all: URL lạ (vd `/khong-ton-tai`) → `/` → console này (`unknown-route-catchall.png`).
- Ảnh: `screenshots/sysadmin/dashboard.png`, `screenshots/sysadmin/unknown-route-catchall.png`.

### 5.3 ACC-01 – Quản lý Tài khoản & Phân quyền (`/accounts`) → `screens/ACC_AUD.md` ACC-01
- **SysAdmin khác role khác** (ACC_AUD §8): SysAdmin là bản đầy đủ nhất.

| | SysAdmin | Head | HRBP (không Head) |
|---|---|---|---|
| Nút "Cấp tài khoản" | có | không | không |
| Ô vai trò trong M1 | Nhân viên (khoá), HRBP, Head, **SysAdmin** | – | – |
| Hành động "Phân quyền" (M2) | **có, mọi dòng** | không | không |
| "Đặt lại mật khẩu" (M3) | **mọi dòng kể cả SysAdmin** | không | không |
| Cách vào | sidebar nhóm quản trị | menu avatar (chỉ xem) | sidebar nhân sự + menu avatar (chỉ xem) |

- **Tab**: không có. **Bố cục hiện hành (kiểm chứng bằng code + ảnh)**: breadcrumb "Quản trị hệ thống › Tài khoản & Phân quyền" + header + nút "Cấp tài khoản" (chỉ SysAdmin); thanh lọc: ô tìm "Tìm theo họ tên, email...", Vai trò (Nhân viên/HRBP/BU Head/Quản trị hệ thống), Trạng thái (Đang hoạt động/Đã khóa), Mật khẩu (Cần đổi mật khẩu/Bình thường), nút "Đặt lại"; bảng cột `Nhân sự` (avatar+tên+email) | `Vai trò` (pill; người SysAdmin hiện 2 pill "Quản trị hệ thống" + "Nhân viên") | `Trạng thái` (Hoạt động/Đã khóa) | `Mật khẩu` (Bắt buộc đổi/—) | `Thao tác` (icon "Phân quyền" + menu ⋯ chứa "Đặt lại mật khẩu"); phân trang 10/20/50/100, mặc định 20, "Hiển thị 1 – 20 trên 60 tài khoản". (`AccountsPage.tsx:144-252`; `screenshots/sysadmin/accounts.png`.) *`screens/ACC_AUD.md` đã được cập nhật khớp code (cột Mã NV đã bỏ).*
- **Phạm vi dữ liệu**: `GET /users` trả cả 60 tài khoản; bộ lọc Vai trò/Trạng thái/Mật khẩu chạy ở FE trên tối đa 100 dòng đầu; bộ lọc "Nhân viên" khớp mọi tài khoản (ai cũng có bit 1) (ACC-OBS-4, [D]).
- **Popup**:
  - **ACC-01.M1 "Cấp tài khoản đăng nhập"** – Nhân sự (chọn trong nhân sự Active **chưa có tài khoản**; hiện 60/60 đã có tài khoản → danh sách rỗng), Mật khẩu tạm 12–128 ký tự, Vai trò (checkbox). SysAdmin được bật cả HRBP/Head/SysAdmin. Tạo xong: `Active=true`, `MustChangePassword=true`, audit `USER_CREATE`. [A]
  - **ACC-01.M2 "Cập nhật vai trò — {tên}"** – 4 checkbox (Nhân viên khoá). SysAdmin được đổi bit SysAdmin; chặn thu hồi SysAdmin/Head cuối cùng; dùng `If-Match` (`rowVersion`); audit `USER_ROLES_UPDATE`; `TokenVersion+1`. [A]
  - **ACC-01.M3 "Đặt lại mật khẩu — {tên}"** – mật khẩu tạm 12–128; đặt `MustChangePassword`, thu hồi mọi refresh token; audit `USER_RESET_PASSWORD` (không ghi lý do). [A]
- **Điều hướng**: không có link từ dòng sang hồ sơ nhân sự (tên không phải link); sau thao tác ghi: làm mới `['users']`, `['employees']`.
- **Chưa làm được**: khoá/mở khoá, xoá, sửa email, tạo nhân sự ([B]/không tồn tại).
- Ảnh: `screenshots/sysadmin/accounts.png`, `screenshots/sysadmin/accounts__modal-cap-tai-khoan.png`, `screenshots/sysadmin/accounts__modal-phan-quyen.png`. *Không có ảnh cho modal "Đặt lại mật khẩu".*

### 5.4 AUD-01 – Nhật ký hệ thống (`/audit-logs`) → `screens/ACC_AUD.md` AUD-01
- **Chỉ SysAdmin** (FE `access="audit"`; BE `IsSysAdmin`). HRBP/Head: FE ForbiddenPage + BE 403 (đã thử `hrbp1`, `head1`).
- **Tab/Popup**: không có.
- **Bố cục**: breadcrumb "Quản trị hệ thống › Nhật ký hệ thống"; tiêu đề "Nhật ký hệ thống"; ô tìm "Tìm theo người thực hiện, lý do..."; Select "Nhóm đối tượng"; nút "Đặt lại"; bảng (Thời gian | Người thực hiện (chỉ tên, không kèm mã) | Hành động (pill; `AUTH_LOGIN` nay có nhãn "Đăng nhập") | Đối tượng | Lý do / Ghi chú), 10/20/50/100 dòng/trang (mặc định 20), "Hiển thị a – b trên N bản ghi", mới nhất trước (`AuditLogsPage.tsx:64-116`).
- **Phạm vi**: toàn bộ `AuditLogs`; tìm khớp mã hành động gốc (tiếng Anh)/loại đối tượng/lý do/người thực hiện (mã hoặc tên), **không** khớp nhãn tiếng Việt đang hiển thị. DTO có `entityId`, `correlationId` nhưng **UI không hiển thị**; trước/sau (`BeforeJson/AfterJson`) không trả ra.
- **Khác role khác**: không có role nào khác dùng được.
- **Chức năng**: xem/tìm/lọc theo nhóm đối tượng [A]; lọc theo thời gian/hành động/xuất file/xem chi tiết/diff: không có. Một số nhóm trong Select không khớp giá trị BE (`Goal` vs `DevelopmentGoal`) và nhiều mã hành động hiện mã thô (AUD-OBS-2) [C] một phần.
- **Điều hướng**: không có link từ dòng log sang thực thể; không chi tiết dòng; lọc/trang lưu trên URL.
- Ảnh: `screenshots/sysadmin/audit-logs.png` (*ảnh chụp lúc đang tải – chỉ thấy khung và skeleton, không thấy dữ liệu*).

### 5.5 EMP-02 – Hồ sơ cá nhân của chính mình (`/employees/:id`, id = mình) → `screens/EMP.md` EMP-02
- Vào từ menu avatar "Hồ sơ cá nhân" (lúc này mục "Nhân sự" trên sidebar sáng – nhóm QUẢN TRỊ HỆ THỐNG). Khung 5 tab (`Thông tin nhân viên` | `Kết quả đánh giá` (mặc định) | `Lịch sử năng lực (0)` | `Phát triển cá nhân (0)` | `Dự án & Mentoring (0)`); nút "Tổng quan" quay về `/`.
- **Khác role khác**: SysAdmin chỉ xem được **chính mình** ở màn này (EMP-02 mục 3: "SysAdmin → người khác 403 từ `/tracking`"); không có hành động sửa trên màn hồ sơ (sửa nằm ở danh sách EMP-01). Dữ liệu trống (không là participant/dự án/mentor).
- Mở hồ sơ người khác (gõ URL HOẶC bấm tên/"Xem chi tiết" ở danh sách `/employees` mới): FE hiện lỗi/ForbiddenPage từ `GET …/tracking` 403 (`employees-ID__other.png`; log `403 GET /api/v1/employees/<id>/tracking`; `EmployeeService.cs:215-222`, không có SysAdmin).
- Ảnh: `screenshots/sysadmin/employees-ID__self.png`, `…__self__tab-thong-tin-nhan-vien.png`, `…__self__tab-ket-qua-danh-gia.png`, `…__self__tab-lich-su-nang-luc-0.png`, `…__self__tab-phat-trien-ca-nhan-0.png`, `…__self__tab-du-an-mentoring-0.png`, `screenshots/sysadmin/employees-ID__other.png`.
- `/my/results` (RES-06) và `/my/history` (HIS-01) là **cùng component** hồ sơ của mình (tab mặc định khác): `my-results.png` có đủ 5 tab; **không có link/menu** tới 2 route này cho SysAdmin (chỉ gõ URL) [D]. Ảnh: `screenshots/sysadmin/my-results.png`, `…/my-results__tab-*.png`, `screenshots/sysadmin/my-history.png`.

### 5.6 Các màn mở được bằng URL nhưng rỗng (không có menu) [D]
FE không đặt `ProtectedRoute` cho các route này nên SysAdmin vào được; BE xử lý SysAdmin như nhân viên thường nên dữ liệu rỗng (đã quan sát bằng browser + GET).

| Route / mã | Hiển thị cho SysAdmin | Ảnh |
|---|---|---|
| `/projects` – PRJ-02 | "Dự án của tôi", bảng rỗng (0 dự án vì không có assignment) | `screenshots/sysadmin/projects.png` |
| `/mentoring` – MEN-02 | "Hướng dẫn nhân sự", khung rỗng "Bạn chưa được phân công…" (vì không phải HRBP/Head; `MentoringHome` rẽ nhánh) | `screenshots/sysadmin/mentoring.png` |
| `/goals` – GOL-01 | "Mục tiêu phát triển", 2 tab `Mục tiêu của tôi (0)` / `Mục tiêu được giao (0)`, nút "Tạo mục tiêu" (chỉ cho bản thân) | `screenshots/sysadmin/goals.png`, `…goals__tab-muc-tieu-cua-toi-0.png`, `…goals__tab-muc-tieu-duoc-giao-0.png`, `…goals__modal-tao-muc-tieu.png` |
| `/plans` – IDP-01 | "Kế hoạch phát triển cá nhân (IDP)" **không có tab** (tab chỉ hiện cho Mentor/HRBP/Head: `PlansPage.tsx:32,77`), rỗng | `screenshots/sysadmin/plans.png` |
| `/tasks` – TSK-01 | "Nhiệm vụ đánh giá" rỗng (`my-grouped` 0; `my-cycles` 4 kỳ để dựng bộ chọn Năm/Quý) | `screenshots/sysadmin/tasks.png` |

Các route chi tiết (`/projects/:id`, `/mentoring/:id`, `/goals/:id`, `/plans/:id`, `/tasks/:id`, `/tasks/participant/:id`) cho dữ liệu của người khác → BE 403, FE hiện lỗi/ForbiddenPage (xem mục 6).

## 6. Màn/route SysAdmin KHÔNG vào được (FE 403 vs BE)

| Route | FE | BE | Ghi chú / ảnh |
|---|---|---|---|
| ~~`/employees` (EMP-01)~~ | (ĐÃ MỞ từ 09:15: `access="employees"` cho SysAdmin vào – xem mục 5.1) | `GET /employees` 200, `/employees/directory` 200 (code mới; build 08:08: 403) | Không còn thuộc nhóm "không vào được". Ảnh `screenshots/sysadmin/employees.png` (ForbiddenPage) là TRẠNG THÁI CŨ |
| `/cycles` (CYC-01) | ForbiddenPage | 403 | `screenshots/sysadmin/cycles.png` |
| `/cycles/:id/setup`, `/progress`, `/results`, `/nine-box` (CYC-02/03, RES-01/02/07) | ForbiddenPage | 403 | `screenshots/sysadmin/cycles-q3-{setup,progress,results,nine-box}.png` |
| `/results/:id/review` (RES-05) | ForbiddenPage | 403 | `screenshots/sysadmin/results-ID-review__pool.png` |
| `/reports` (RPT-01/02) | ForbiddenPage | `/reports/talent`, `/reports/development` 403 | `screenshots/sysadmin/reports.png` |
| `/employees/:id` (người khác; kể cả từ danh sách `/employees`) | **không guard FE**, hiện lỗi tải/403 | 403 `…/tracking` (dù `GET /employees/{id}` code mới cho 200) | `screenshots/sysadmin/employees-ID__other.png` |
| `/projects/:id` (dự án không có assignment của mình) | không guard | 403 | `screenshots/sysadmin/projects-ID__pool.png` |
| `/mentoring/:id` | không guard | 403 | `screenshots/sysadmin/mentoring-ID__pool.png` |
| `/goals/:id` | ForbiddenPage (qua lỗi 403 của query) | 403 | `screenshots/sysadmin/goals-ID__pool.png` |
| `/plans/:id` | không guard | 403 | `screenshots/sysadmin/plans-ID__pool.png` |
| `/tasks/:id`, `/tasks/participant/:id` | không guard | 403 `TASK_ACCESS_FORBIDDEN` | `screenshots/sysadmin/tasks-ID__pool.png`, `…/tasks-participant-ID__pool.png` |

## 7. Giới hạn quyền

- Xem hồ sơ năng lực (tracking) của người khác: 403 (`GET /employees/{id}/tracking`). Xem danh sách/hồ sơ cơ bản và thêm/sửa/vô hiệu hoá nhân sự: ĐƯỢC (mới, chỉ SysAdmin: `EmployeeService.cs:97,147,367,414,460,552`).
- Không tạo/mở/huỷ/công bố kỳ, không xem kết quả/9-Box/báo cáo (HRBP/Head).
- Không đọc nội dung phiếu, mục tiêu, IDP, minh chứng, feedback mentoring của người khác.
- Không có chức năng xuất dữ liệu ở bất kỳ màn nào.
- Reset mật khẩu/đổi vai trò: không có ràng buộc "không tự thao tác" cho chính mình ngoài quy tắc "SysAdmin cuối cùng" (ACC-OBS-8 áp dụng cho Head; với SysAdmin tự gỡ bit 8 của mình bị chặn chỉ khi là người cuối). [E] chưa thử ghi.
- Cưỡng chế `MustChangePassword` chỉ ở FE (AUTH-OBS-7): mật khẩu tạm do SysAdmin cấp/reset vẫn dùng API trực tiếp được.
- Mật khẩu tạm do SysAdmin tự nhập/tự chuyển; hệ thống không gửi email, không hiển thị lại sau khi lưu (ACC-OBS-6).

## 8. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| HRBP | Cùng được xem danh sách tài khoản và danh sách nhân sự (chỉ đọc); SysAdmin hơn ở: toàn bộ quyền ghi tài khoản (cấp, đổi vai trò, reset) và ghi nhân sự (thêm/sửa/vô hiệu hoá – trước 09:15 là việc của HRBP), audit log |
| BU Head | Cùng được xem danh sách tài khoản và nhân sự (chỉ đọc); không còn `Phân quyền`/reset (trước 09:15 có); không xem audit |
| Employee/PM/TL/Mentor | SysAdmin không có phiếu/mentee/dự án trong dữ liệu demo; về nghiệp vụ bị đối xử như nhân viên thuần nhưng sidebar **ẩn** toàn bộ mục cá nhân |
| Mọi tài khoản | SysAdmin là người duy nhất xem được dấu vết thao tác (ghi bởi mọi role) |

## 9. Trường hợp SysAdmin kết hợp role khác

Không có tài khoản demo nào mang ≥2 cờ đặc quyền → các dòng dưới là **[E] suy ra từ code** (`sidebar-by-role.md` T11; `DashboardPage.tsx:63-165`; `MainLayout.tsx`).

| Tổ hợp (mask) | Sidebar | Dashboard | Nhãn | Ghi chú |
|---|---|---|---|---|
| SysAdmin + HRBP (11) | QUẢN LÝ NHÂN SỰ (có "Tài khoản" vì `H&&!D`) + ĐÁNH GIÁ NHÂN TÀI (Kỳ đánh giá) + PHÁT TRIỂN (Báo cáo nhân tài) + (CÁ NHÂN nếu điều kiện) + QUẢN TRỊ HỆ THỐNG (Nhân sự, Tài khoản & Phân quyền, Nhật ký hệ thống) | `HrbpDashboard` (**mất** console SysAdmin; số liệu tài khoản vẫn được BE trả nhưng không hiển thị) | "HRBP" / "HR Operations" | `/accounts` và `/employees` đều xuất hiện **2 lần** (cùng `key`) (NAV-OBS-3); menu avatar không có "Tài khoản & Phân quyền" |
| SysAdmin + BU Head (13) / SysAdmin + HRBP + Head (15) | như Head (không có "Tài khoản" ở nhóm nhân sự) + thêm QUẢN TRỊ HỆ THỐNG (Nhân sự – trùng `/employees` với nhóm nhân sự –, Tài khoản & Phân quyền, Nhật ký); Ma trận 9-Box, Rà soát & phê duyệt | `HeadDashboard` | "BU Head" / "BU Management" | `/accounts` còn ở nhóm quản trị |
| SysAdmin + PM/TL/Mentor (nhân viên có vai) | thêm nhóm CÁ NHÂN → Nhiệm vụ đánh giá; **không** có Mục tiêu/Kế hoạch/Kết quả/Dự án/Mentoring trên sidebar (nhánh `else if (!audit)`) | Console SysAdmin | "SysAdmin" | PT/MR chỉ bật mục "Nhiệm vụ" |
| SysAdmin có phiếu đánh giá | CÁ NHÂN → Nhiệm vụ đánh giá (badge `pendingTasksCount`) | Console | | `GET /assessment-tasks` chỉ trả phiếu của mình |

## 10. Quan sát UI/UX riêng của role (tham chiếu mã OBS)

- **ACC-OBS-1** thiếu hành động "Khoá/Mở khoá" dù có nhãn/bộ lọc "Đã khóa" – khoá chỉ xảy ra khi HRBP vô hiệu hoá nhân sự.
- **ACC-OBS-4/5** lọc chỉ trên 100 dòng đầu; danh sách chọn nhân sự cho M1 bị giới hạn 100 và hiện rỗng không giải thích (hiện 60/60 đã có tài khoản).
- **ACC-OBS-6** mật khẩu tạm do người cấp nhập, không sinh ngẫu nhiên/không gửi mail/không hiển thị lại.
- **ACC-OBS-7** cột Vai trò luôn có pill "Nhân viên" cho cả SysAdmin (2 pill).
- **ACC-OBS-8/9/10** (OBS-8 đã lỗi thời: Head không còn sửa quyền được) reset không có lý do; chuỗi lỗi chính tả BE ("Tháng tin…", "không đóng"). **EMP-OBS-27 (mới)**: SysAdmin quản lý được danh sách nhân sự nhưng mở hồ sơ chi tiết người khác ra 403.
- **AUD-OBS-1..7** UI không cho biết đối tượng bị tác động/trước-sau; ~32% hành động hiện mã thô; nhãn/nhóm FE lệch mã BE; tìm kiếm theo mã gốc; nhật ký bị nhiễu bởi `AUTH_LOGIN`/`TASK_SUBMIT`.
- **DSH-OBS-6/7/8** thẻ "Chờ đổi mật khẩu" không dẫn kèm bộ lọc; panel dưới lặp điều hướng; mô tả nhắc "hiệu chỉnh 9-Box" nhưng bộ lọc nhóm không đủ.
- **NAV-OBS-1/2/9** nhãn vai trò chỉ một giá trị; `/accounts` ở nhiều vị trí/nhãn tuỳ role; route không guard cho SysAdmin vào thấy trang trống thay vì 403.
- **AUTH-OBS-1/2/6** không có "Quên mật khẩu" (SysAdmin là điểm cuối của khôi phục); mật khẩu demo `123456` đăng nhập được dù chính sách 12–128; form đổi mật khẩu bắt buộc không có nút thoát.
- (Lỗi thời – đã khắc phục bằng code 09:15) Khi khảo sát bằng trình duyệt, `/employees` cho SysAdmin hiện ForbiddenPage dù BE cho `GET /employees` (200); nay SysAdmin có mục "Nhân sự" trong sidebar và vào được `/employees`.

## 11. Mục chưa xác minh

1. Mọi thao tác ghi: cấp tài khoản, đổi vai trò, reset mật khẩu (brief cấm ghi) – [E] chỉ đọc code; đặc biệt SysAdmin tự gỡ bit 8 của mình khi còn SysAdmin khác, Head sửa vai trò dòng SysAdmin.
2. Modal M1 hiển thị khi danh sách nhân sự chọn rỗng (60/60 đã có tài khoản) – chưa xem trên trình duyệt; modal "Đặt lại mật khẩu" không có ảnh.
3. Ảnh `audit-logs.png` chụp lúc tải; múi giờ hiển thị của `createdAt` (BE trả không kèm múi giờ) chưa xác định.
4. Tổ hợp SysAdmin + HRBP/Head/PM/TL/Mentor (mục 9): không có tài khoản demo.
5. Hành vi `/goals`, `/plans`, `/mentoring`, `/projects` khi SysAdmin có mentee/dự án/IDP (chưa có dữ liệu).
6. Lệch bản build: API đang chạy (08:08) cũ hơn working tree (không trả `isCurrentMentee`, `GET /mentors` mở cho mọi người, `my-mentees` 404; và CHƯA có thay đổi "SysAdmin xem directory/hồ sơ cơ bản, chỉ SysAdmin ghi nhân sự/tài khoản") – làm kết quả `GET /mentors` (200) khác code mới (403) và làm mục "Nhân sự" của SysAdmin chỉ [E] (đọc code).
7. `screens/ACC_AUD.md`/`screens/EMP.md` đã được sửa khớp code hiện tại (09:30); ảnh `screenshots/sysadmin/*` và `employees.png` chụp trước đổi nên không còn khớp sidebar/trang Nhân sự.
8. Chưa có ảnh/quan sát trình duyệt cho màn `/employees` của SysAdmin (cột Mã NV, menu Sửa/Vô hiệu hóa) và hành vi bấm vào hồ sơ người khác (403) [E].
