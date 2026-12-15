# Reconcile log – cụm A (đối chiếu lại lúc 09:30 15/12/2026, snapshot: `_evidence/code-snapshot-1.txt`)

Phạm vi: `screens/AUTH_NAV.md`, `screens/ACC_AUD.md`, `screens/EMP.md`, `screens/DSH.md`, `_evidence/sidebar-by-role.md`, `03_NAVIGATION_INVENTORY.md` (dựng lại = header cũ + nội dung sidebar-by-role mới), `05_PERMISSION_DATA_SCOPE_MATRIX.md`, `roles/ROLE_SYSADMIN.md`, `roles/ROLE_HRBP.md`, `roles/ROLE_BU_HEAD.md`.
Code đã đọc lại: `App.tsx`, `MainLayout.tsx`, `workspaceAccess.ts`, `ProtectedRoute.tsx`, `AccountsPage.tsx`, `AuditLogsPage.tsx`, `EmployeesPage.tsx`, `HeadEmployeeDirectory.tsx`, `EmployeeTrackingView.tsx` (diff), `shared/list/*`, BE `EmployeeService.cs`, `AuthService.cs`, `AuthDtos.cs`, `MentorProfileService.cs`, `CycleService.cs`/`MentoringService.cs` (diff). `DashboardPage.tsx`, `HeadDashboard.tsx`, `HrbpDashboard.tsx` KHÔNG đổi (mtime 07:37) nên DSH.md chỉ thêm 1 ghi chú. API đang chạy (build 08:08) kiểm lại bằng `POST /auth/login` head1: vẫn KHÔNG trả `isCurrentMentee`, tức chưa phản ánh code mới.

## A. Thay đổi nghiệp vụ / phân quyền (BE, nguồn: `EmployeeService.cs`)
| Mục | Trước (tài liệu cũ) | Sau (code hiện tại) | File tài liệu đã sửa |
|---|---|---|---|
| Thêm/Sửa/Vô hiệu hóa/Kích hoạt nhân sự (`:367,414,460,552`) | chỉ HRBP (`HRBP_REQUIRED`) | chỉ SysAdmin (`SYSADMIN_REQUIRED`) | EMP, ACC_AUD, 05, 3 role, sidebar |
| Cấp tài khoản (`:602`) | SysAdmin/HRBP/Head | chỉ SysAdmin | ACC_AUD, AUTH_NAV, 05, 3 role |
| Đổi vai trò (`:646`) | SysAdmin/Head | chỉ SysAdmin | như trên |
| Reset mật khẩu (`:693`) | SysAdmin/HRBP/Head | chỉ SysAdmin | như trên |
| `GET /employees/directory` (`:97`), `GET /employees/{id}` (`:147`) | SysAdmin 403 | SysAdmin 200 (code mới; build chạy 08:08 vẫn 403 [E]) | EMP, 05, ROLE_SYSADMIN |
| `GET /employees/{id}/tracking` (`:215-222`) | SysAdmin chỉ mình | KHÔNG đổi: SysAdmin chỉ mình ⇒ SysAdmin bấm hồ sơ người khác từ danh sách mới → 403 (EMP-OBS-27 mới, [E]) | EMP, 05, ROLE_SYSADMIN |
| `GET /users` | SysAdmin/HRBP/Head | không đổi (HRBP/Head chỉ đọc) | ACC_AUD |
| `capabilities.isCurrentMentee` | có trong source | có trong source (`AuthService.cs:284-309`), vẫn thiếu ở API chạy | sidebar, AUTH_NAV |

## B. Thay đổi FE / UI
| File | Mục | Trước → Sau |
|---|---|---|
| sidebar-by-role / 03 | Nhóm QUẢN TRỊ HỆ THỐNG (`MainLayout.tsx:138-149`) | 2 mục (Tài khoản & Phân quyền, Nhật ký) → 3 mục (+ **Nhân sự** `/employees` đứng đầu). Tổng mục sidebar SysAdmin thuần: 3 → 4 (kể cả Tổng quan) |
| sidebar-by-role | Tổ hợp S+H / S+D / S+H+D | chỉ `/accounts` trùng key → `/employees` cũng trùng key |
| sidebar-by-role | highlight hồ sơ của mình | SysAdmin không mục nào sáng → "Nhân sự" sáng |
| sidebar-by-role / AUTH_NAV / 05 | guard route `/employees` (`App.tsx:46-52`, `workspaceAccess.ts:5`) | `people` (HRBP/Head) → `employees` (HRBP/Head/SysAdmin); thêm khóa mới `employees` trong `workspaceAccess` (số khóa 3 → 4) |
| sidebar-by-role / 05 / ROLE_BU_HEAD | Menu avatar Head | khẳng định Head CÓ "Tài khoản & Phân quyền" (`MainLayout.tsx:217-219`); dòng ~145 của 05 (mục 3.2 #10) sửa; menu này nay chỉ mở danh sách chỉ-đọc |
| ACC_AUD ACC-01 | Bảng | 7 cột (Mã NV, Họ tên, Email, Vai trò, Trạng thái TK, Yêu cầu đổi MK, Thao tác) → 5 cột (Nhân sự [tên+email], Vai trò, Trạng thái, Mật khẩu, Thao tác) |
| ACC_AUD ACC-01 | Nút/cột ghi | "Cấp tài khoản", Phân quyền, Reset hiện với mọi role vào được → chỉ SysAdmin; HRBP/Head cột Thao tác trống |
| ACC_AUD ACC-01 | Ma trận quyền | bảng 9 dòng × 4 cột → 4 dòng × 4 cột (chỉ SysAdmin ghi) ; ACC-OBS-3, ACC-OBS-8 thay/đánh dấu lỗi thời |
| ACC_AUD ACC-01 | Chân bảng / lọc | "Tổng n tài khoản" → "Hiển thị a – b trên N tài khoản" + chọn 10/20/50/100; ô tìm "mã, họ tên, email" → "họ tên, email" (BE vẫn khớp mã); thêm breadcrumb, nút "Đặt lại" |
| ACC_AUD AUD-01 | Nhãn cột | "Phân hệ" → "Đối tượng"; "Ghi chú / Lý do" → "Lý do / Ghi chú"; "Người thực hiện" bỏ mã NV |
| ACC_AUD AUD-01 | Phân trang | 20 cố định → chọn 10/20/50/100 (mặc định 20); chân "Tổng n bản ghi" → "Hiển thị a – b trên N bản ghi"; Select "Nhóm đối tượng" không còn nút xóa (có "Tất cả" + "Đặt lại") |
| ACC_AUD AUD-01 | Nhãn hành động | `ACTION_LABELS` 18 → 19 mã (thêm `AUTH_LOGIN` = "Đăng nhập"); tỷ lệ hiện mã thô ≈32% → ≈10% (ước tính từ phân bố đã quan sát) |
| EMP EMP-01 | Bảng | `#`, Mã NV, Họ tên, Cấp bậc, Dự án, Mentor, Performance, Potential, Box, Trạng thái, Thao tác (11) → `#`, Nhân sự (tên + cấp bậc dòng phụ), [Mã NV chỉ SysAdmin], Dự án, Mentor, Performance, Potential, Ô 9-Box, Trạng thái, Thao tác (9 cột với HRBP/Head, 10 với SysAdmin) |
| EMP EMP-01 | Mặc định theo role | HRBP: Tất cả/20; Head: Active/10 → SysAdmin: Tất cả/20; HRBP & Head: Active/10; `canManage` = `isSysAdmin` (trước `isHrbp`) |
| EMP EMP-01 | Tiêu đề | HRBP "Quản lý nhân sự" → chỉ SysAdmin; HRBP/Head "Danh sách nhân sự" |
| EMP EMP-01 | Chân bảng/URL | "Hiển thị a–b của N nhân sự" → "Hiển thị a – b trên N nhân sự"; `pageSize` nay vào URL; nút "Đặt lại"; nhãn bộ lọc nằm trên ô (bỏ "Dự án:") |
| EMP EMP-02.T4 | Bảng IDP / Goals | "Tiến độ mục tiêu" chữ x/y → thanh %; Goals: "Thời hạn (bắt đầu → hạn)" → "Hạn hoàn thành"; Tiến độ % → thanh |
| EMP EMP-02.T5 | Cột Dự án | "{mã} — {tên}" → chỉ tên dự án |
| EMP EMP-02 | Truy cập | SysAdmin chỉ hồ sơ mình (giữ) + ghi chú mới: nút từ danh sách dẫn tới 403 |
| AUTH_NAV | Số dòng code | `MainLayout.tsx` 66-176 → 66-177, modal đổi mật khẩu 299-324 → 300-325, nhãn vai trò 242/292 → 243/293, `workspaceAccess.ts:3-7` → 3-8, `onClick` 266-269 → 267-270 |
| AUTH_NAV | AUTH-OBS-1, AUTH-02 | "reset/cấp bởi HRBP/Head/SysAdmin" → chỉ SysAdmin |
| 05 | Ma trận 1.1, 1.2, 2, 3.1 #1/#5, 3.2 #9/#10, 3.4, 4.4 | cập nhật như mục A (ô có "code mới" khác "đã thử" trên build cũ) |

## C. Số liệu bị ảnh hưởng (route / tab / popup / sidebar)
- Route: số route không đổi (không thêm/bớt route); guard của `/employees` đổi (`people` → `employees`).
- Tab: không đổi (EMP-02 vẫn 5 tab; EMP-01/ACC-01/AUD-01 0 tab).
- Popup: số popup không đổi (ACC-01: 3, EMP-01: 2) nhưng người mở được thu hẹp còn SysAdmin. Với HRBP/Head: 0 popup mở được ở EMP-01 và ACC-01.
- Sidebar: SysAdmin thuần 4 mục (Tổng quan + 3 mục nhóm quản trị), trước đó 3. Số lần trùng `key` trong tổ hợp S+H/S+D/S+H+D: 1 → 2 (`/accounts`, `/employees`).
- Cột bảng: ACC-01 7 → 5; EMP-01 11 → 9/10.
- Các file NGOÀI cụm A có thể còn số liệu/câu chữ cũ (chưa rà theo yêu cầu): `02_ROLE_INVENTORY.md`, `04_SCREEN_INVENTORY.md`, `06_BUSINESS_WORKFLOWS.md`, `08_UI_UX_OBSERVATIONS.md`, `roles/ROLE_EMPLOYEE|MENTOR|MENTEE|PM_TL|MULTI_ROLE_CASES.md` (vd còn nói HRBP cấp tài khoản/CRUD nhân sự, SysAdmin 403 ở `/employees`, ACC-OBS-8).

## D. Chưa xác minh [E]
- Hành vi thực của `/employees` + `/employees/directory` + `GET /employees/{id}` với SysAdmin và 403 `SYSADMIN_REQUIRED` với HRBP/Head: chỉ đọc code (API chạy là build 08:08, ghi bị cấm theo brief).
- Cảnh báo trùng key antd cho `/employees` ở tổ hợp S+H/S+D/S+H+D (không có tài khoản demo).
- Tỷ lệ ≈10% mã thô trong nhật ký: ước tính từ phân bố cũ (≈109/1133), không quét lại.
- Ảnh `screenshots/{sysadmin,hrbp1,head1}/` (sidebar, employees, accounts) chụp trước các thay đổi 09:15–09:22 nên không còn khớp; đã ghi chú trong role docs, chưa chụp lại.
