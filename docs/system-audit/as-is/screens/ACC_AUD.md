# ACC + AUD – Tài khoản & Phân quyền, Nhật ký hệ thống

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

Nguồn FE: `features/accounts/AccountsPage.tsx`, `features/audit/AuditLogsPage.tsx`, `app/workspaceAccess.ts`, `shared/list/*` (`DataTable`, `FilterBar`, `PageHeader`, `ActionCell`). Nguồn BE: `Controllers/UsersController.cs`, `Controllers/EmployeesController.cs` (`POST /employees/{id}/account`), `Services/EmployeeService.cs:577-743` (list `:577`, cấp `:599-641`, đổi vai trò `:644`, reset `:691`), `Controllers/ReportsController.cs:56-65` + `Services/ReportingService.cs:368-415` (audit), `Services/AuditService.cs`.

## Mục lục màn

| Mã | Tên | Route | Role | Số tab | Số popup |
|---|---|---|---|---|---|
| ACC-01 | Quản lý Tài khoản & Phân quyền | `/accounts` | FE guard `accounts` = SysAdmin hoặc HRBP hoặc Head (vào xem danh sách); thao tác ghi (cấp/phân quyền/reset) CHỈ SysAdmin (BE + FE) – xem mục 4 | 0 | 3 (ACC-01.M1 Cấp tài khoản; ACC-01.M2 Cập nhật vai trò; ACC-01.M3 Đặt lại mật khẩu) – chỉ SysAdmin mở được |
| AUD-01 | Nhật ký hệ thống (Audit logs) | `/audit-logs` | SysAdmin (FE guard `audit`; BE chỉ `IsSysAdmin`) | 0 | 0 |

---

## ACC-01 – Quản lý Tài khoản & Phân quyền
**Phân loại**: [A] cho xem/cấp tài khoản/phân quyền/reset mật khẩu; "Khóa tài khoản": [B]/không tồn tại như một chức năng độc lập (xem mục 4). **Bằng chứng**: `AccountsPage.tsx:13-345`, `UsersController.cs:20-41`, `EmployeeService.cs:577-743`. **Thay đổi so với bản đầu của tài liệu (code 09:15–09:22)**: HRBP và Head chỉ còn XEM danh sách; mọi thao tác ghi chuyển về SysAdmin; bảng đổi bố cục (bỏ cột Mã NV, gộp tên+email). (ảnh: chờ `screenshots/sysadmin/accounts.png`, `screenshots/hrbp1/accounts.png`, `screenshots/head1/accounts.png`)

### 1. Thông tin chung
- Route `/accounts`; FE `ProtectedRoute access="accounts"` = `isSysAdmin || isHrbp || isHead` (`App.tsx:54-61`, `workspaceAccess.ts:6`). Quan sát: BE `GET /users` cho `hrbp1`, `head1`, `sysadmin` → 200; nhân viên (`hoaian`) → 403.
- Cách vào:
  - SysAdmin: sidebar "Quản trị hệ thống → Tài khoản & Phân quyền"; nút "Quản lý tài khoản" và 3 thẻ số liệu trên console DSH-02.
  - HRBP (không phải Head): sidebar "Quản lý nhân sự → Tài khoản" (nhãn cứng, `MainLayout.tsx:82`) và menu tài khoản "Tài khoản & Phân quyền" (`:217-219`) – CHỈ ĐỂ XEM.
  - Head (kể cả Head+HRBP): CHỈ qua menu tài khoản (avatar ở header) "Tài khoản & Phân quyền" (`MainLayout.tsx:217-219`, Head CÓ mục này) – không có mục sidebar; CHỈ ĐỂ XEM.
  - SysAdmin kiêm HRBP: cả hai nhóm sidebar (hai mục cùng route); menu tài khoản KHÔNG có mục này (`accounts(caps) && !audit`).
- Mục đích hiện tại: SysAdmin cấp tài khoản đăng nhập cho nhân sự đã có hồ sơ, đổi vai trò hệ thống (Nhân viên/HRBP/Head/SysAdmin), đặt lại mật khẩu tạm; HRBP/Head chỉ tra cứu danh sách tài khoản (không có nút ghi nào).
- Phạm vi nghiệp vụ: không giới hạn theo BU; mọi tài khoản trong hệ thống.

### 2. Bố cục
1. `PageHeader` (shared/list): breadcrumb "Quản trị hệ thống › Tài khoản & Phân quyền"; tiêu đề "Quản lý Tài khoản & Phân quyền"; phụ đề "Cấp tài khoản đăng nhập, phân quyền vai trò và đặt lại mật khẩu tạm thời."; nút chính "Cấp tài khoản" CHỈ hiện cho SysAdmin (`isSysAdmin`, `AccountsPage.tsx:150`). Breadcrumb "Quản trị hệ thống" hiện cả khi HRBP/Head mở trang.
2. Thanh lọc (`FilterBar`): ô tìm "Tìm theo họ tên, email..." (BE vẫn khớp cả Mã NV); Select "Vai trò" (Tất cả / Nhân viên / HRBP / BU Head / Quản trị hệ thống); Select "Trạng thái" (Tất cả / Đang hoạt động / Đã khóa); Select "Mật khẩu" (Tất cả / Cần đổi mật khẩu / Bình thường); nút "Đặt lại" (chỉ bật khi có bộ lọc/từ khóa).
3. Bảng (`DataTable`, cỡ nhỏ, có viền) – 5 cột theo thứ tự: Nhân sự (avatar + họ tên, dòng phụ là email; KHÔNG còn cột "Mã NV" và cột "Email" riêng) | Vai trò (pill theo từng vai trò: Quản trị hệ thống tím, Trưởng phòng ban xanh dương, Nhân sự (HRBP) xanh lá, Nhân viên xám; một người có thể có nhiều pill) | Trạng thái ("Hoạt động"/"Đã khóa") | Mật khẩu ("Bắt buộc đổi" hoặc "—") | Thao tác (SysAdmin: biểu tượng "Phân quyền" + menu ⋯ chứa "Đặt lại mật khẩu"; HRBP/Head: ô trống). Mỗi cột có `dataIndex` bấm tiêu đề để sắp xếp (chỉ trong dữ liệu đang tải); cột đầu và cột Thao tác được ghim khi bảng rộng. Chân bảng: "Hiển thị a – b trên N tài khoản", chọn "Số dòng/trang" 10/20/50/100 (mặc định 20) + phân trang (ẩn khi có bộ lọc FE).
4. Ba modal (mục 7).

### 3. Phạm vi dữ liệu
- BE `ListUsersAsync` (`EmployeeService.cs:577-598`): cho SysAdmin/HRBP/Head, trả TẤT CẢ `Users` (JOIN `Employee`), tìm theo Mã/Họ tên/Email, sắp theo mã nhân viên, tối đa 100/trang. Không có tham số lọc vai trò, trạng thái, mật khẩu.
- FE lọc Vai trò/Trạng thái/Mật khẩu hoàn toàn phía client (`AccountsPage.tsx:35-59`): khi có bất kỳ bộ lọc nào, FE chuyển sang tải `page=1&pageSize=100` rồi lọc và phân trang cục bộ 20/dòng – nghĩa là chỉ lọc trên 100 tài khoản đầu theo mã; phần còn lại không bao giờ được xét (hiện chưa lộ do chỉ có 60 tài khoản). Bộ lọc Vai trò dùng phép `(rolesMask & giá trị) == giá trị`, nên chọn "Nhân viên" khớp mọi tài khoản (ai cũng có bit 1). Bộ lọc chỉ lưu trong state (không vào URL); từ khóa tìm và số trang có vào URL (`useListQueryState('/accounts')`).
- Danh sách nhân sự để cấp tài khoản (M1; `AccountsPage.tsx:61-65,122`): `GET /employees?status=Active&pageSize=100` rồi lọc `!hasAccount` ở client – chỉ 100 nhân sự đầu theo mã, và chỉ nhân sự `Active`.
- Quan sát thực (sysadmin): 60 tài khoản = 55 chỉ Nhân viên (mask 1), 2 HRBP (mask 3), 2 Head (mask 5), 1 SysAdmin (mask 9); 58 `Hoạt động`, 2 `Đã khóa` (DEV8-043, DEV8-044 – nhân sự `Inactive`); 0 tài khoản bắt buộc đổi mật khẩu; 60/60 nhân sự đều đã có tài khoản (`/employees` → `hasAccount`), nên danh sách chọn nhân sự trong M1 hiện RỖNG.
- Cột "Trạng thái TK" = `User.Active`; không hiện `employeeStatus` (có trong API).

### 4. Chức năng (ai được làm gì – FE và BE)
| Chức năng | Ai thấy nút (FE) | Ai được (BE) | Quy tắc BE | API | Loại |
|---|---|---|---|---|---|
| Xem danh sách | SysAdmin, HRBP, Head | như vậy (`EmployeeService.cs:579`) | – | `GET /users` | [A] |
| Cấp tài khoản | SysAdmin (nút `isSysAdmin`, `AccountsPage.tsx:150`) | CHỈ SysAdmin (`EmployeeService.cs:602`; trước đây SysAdmin/HRBP/Head) | Nhân sự phải `Active`, chưa có tài khoản; mật khẩu tạm 12–128; `rolesMask` 1..15 và luôn có bit Nhân viên; tài khoản tạo ra `Active=true`, `MustChangePassword=true`. (Các nhánh chặn "chỉ SysAdmin gán bit SysAdmin/Head" ở `:619-623` còn trong code nhưng không bao giờ chạy tới vì cổng `:602`) | `POST /employees/{id}/account` | [A] |
| Cập nhật vai trò (Phân quyền) | SysAdmin (`canManageRoles = isSysAdmin`, `AccountsPage.tsx:17,246`) | CHỈ SysAdmin (`:646`, mã lỗi `SYSADMIN_REQUIRED`; trước đây SysAdmin/Head) | Không thu hồi SysAdmin cuối cùng (`LAST_SYSADMIN_PROTECTED`) hoặc Head cuối cùng (`LAST_HEAD_PROTECTED`); `TokenVersion+1` (token cũ vô hiệu, FE tự refresh nhận quyền mới); audit `USER_ROLES_UPDATE` | `PATCH /users/{id}/roles` (`If-Match`) | [A] |
| Đặt lại mật khẩu | SysAdmin (mọi dòng; `canReset = isSysAdmin`, `AccountsPage.tsx:245`) | CHỈ SysAdmin (`:693`; trước đây SysAdmin/HRBP/Head) | Mật khẩu 12–128; đặt `MustChangePassword=true`, `TokenVersion+1`, thu hồi MỌI refresh token; audit `USER_RESET_PASSWORD` (không ghi lý do). (Các nhánh chặn reset SysAdmin/Head `:703-707` không còn tác dụng) | `POST /users/{id}/reset-password` (`If-Match`) | [A] |
| Khóa / mở khóa tài khoản | Không có nút nào | Không có API riêng | `User.Active` chỉ đổi qua vô hiệu hóa/kích hoạt NHÂN SỰ (nay chỉ SysAdmin, EMP-01.M2): `Active=false` + thu hồi phiên | `POST /employees/{id}/deactivate|activate` | [B]/không có trong màn này (chỉ hiển thị nhãn "Đã khóa" và bộ lọc) |
| Xóa tài khoản / sửa email / đổi mật khẩu người khác không qua reset | Không có | Không có | – | – | – |
| Tìm kiếm, lọc | Mọi người vào được | – | tìm ở BE; lọc vai trò/trạng thái/mật khẩu ở FE | `GET /users?search=` | [A] |

Ma trận quyền thực tế (kết hợp FE+BE) – sau đổi 09:15–09:22:
| Thao tác | SysAdmin | Head | HRBP (không Head) | Head+HRBP |
|---|---|---|---|---|
| Xem danh sách tài khoản | ✔ | ✔ (chỉ đọc) | ✔ (chỉ đọc) | ✔ (chỉ đọc) |
| Cấp tài khoản (mọi vai trò kể cả SysAdmin) | ✔ | ✘ (không thấy nút; BE 403) | ✘ | ✘ |
| Đổi vai trò (kể cả bit SysAdmin) | ✔ | ✘ (không thấy icon; BE 403 `SYSADMIN_REQUIRED`) | ✘ | ✘ |
| Reset mật khẩu (mọi tài khoản) | ✔ | ✘ | ✘ | ✘ |
(Ghi chú: các ràng buộc cũ "Head không đổi bit SysAdmin", "HRBP không cấp bit Head", "không reset Head/SysAdmin" không còn ý nghĩa vì chỉ SysAdmin được ghi. Kiểm chứng: đọc code [E]; build API đang chạy (08:08) CHƯA phản ánh thay đổi này – các lời gọi ghi không được thử theo brief.)

### 5. Điều hướng & liên kết
Đến từ sidebar/menu tài khoản/console. Dòng không có liên kết sang hồ sơ nhân sự (tên không phải link; `EmployeeCell` không truyền `to`). Sau thao tác thành công: đóng modal và làm mới danh sách (`['users']`, và `['employees']` với cấp/đổi quyền).

### 6. Tab
Không có tab.

### 7. Popup / Modal
#### ACC-01.M1 – "Cấp tài khoản đăng nhập"
- Mở từ nút "Cấp tài khoản" (đầu trang; chỉ SysAdmin thấy). Nạp danh sách nhân sự chỉ khi modal mở.
- Trường: "Nhân sự" (Select tìm kiếm; nhãn "{mã} — {tên} ({email})"; chỉ nhân sự Active chưa có tài khoản; bắt buộc); "Mật khẩu tạm thời (12-128 ký tự)" (bắt buộc, `min 12, max 128`); "Vai trò" (Checkbox group: "Nhân viên (Mặc định)" luôn chọn và khóa; "Nhân sự (HRBP)"; "Trưởng phòng ban (Head of Department)" – khóa khi `!canManageRoles` (= không phải SysAdmin); "Quản trị hệ thống (SysAdmin)" – khóa khi không phải SysAdmin; vì chỉ SysAdmin mở được modal nên thực tế cả 3 ô đều bật) (`AccountsPage.tsx:285-293`).
- Kết quả: `rolesMask` = OR các bit + 1; toast "Đã tạo tài khoản thành công."; đóng modal, reset form. Lỗi BE gắn vào trường hoặc toast (`handleApiFormError`; mã `ACCOUNT_EXISTS`, `EMPLOYEE_INACTIVE`, `FORBIDDEN_ROLE_ASSIGNMENT`…). Audit `USER_CREATE`.
- Mật khẩu tạm do người cấp tự đặt và tự chuyển cho người dùng; hệ thống không gửi email. Người dùng sẽ bị buộc đổi ở lần đăng nhập đầu (AUTH-02).

#### ACC-01.M2 – "Cập nhật vai trò — {họ tên}"
- Mở từ icon "Phân quyền" (chỉ SysAdmin; `AccountsPage.tsx:246`). Form đổ sẵn các bit hiện có.
- Trường: Checkbox "Vai trò hệ thống": Nhân viên (khóa), HRBP, Trưởng phòng ban, Quản trị hệ thống (khóa nếu không phải SysAdmin – luôn bật vì chỉ SysAdmin mở được) (`:308-317`).
- Điều kiện lưu: `If-Match` bằng `rowVersion` của dòng; xung đột → 412. Kết quả: toast "Đã cập nhật phân quyền."; quyền mới áp dụng ngay ở BE (claim `roles_mask` đọc lại mỗi request) và ở FE khi người đó refresh/đăng nhập lại.

#### ACC-01.M3 – "Đặt lại mật khẩu — {họ tên}"
- Mở từ icon "Đặt lại mật khẩu". Một trường "Mật khẩu tạm thời mới (12-128 ký tự)".
- Kết quả: toast "Đã đặt lại mật khẩu tạm thời."; người đó bị đăng xuất mọi nơi (thu hồi refresh token, `TokenVersion+1`) và phải đổi mật khẩu khi đăng nhập lại.

### 8. Khác biệt giữa các role trên cùng màn
| | SysAdmin | Head | HRBP |
|---|---|---|---|
| Nút "Cấp tài khoản" | Có | Không | Không |
| Ô chọn vai trò trong M1 | Cả 3 (HRBP, Head, SysAdmin) | – | – |
| Icon "Phân quyền" | Có (mọi dòng) | Không | Không |
| Icon / menu "Đặt lại mật khẩu" | Mọi dòng | Không | Không |
| Cột "Thao tác" | Có nút | Trống | Trống |
| Vị trí truy cập | Sidebar nhóm Quản trị hệ thống | Menu tài khoản (avatar) | Sidebar nhóm Nhân sự ("Tài khoản") + menu tài khoản |
| Nhãn menu | "Tài khoản & Phân quyền" | "Tài khoản & Phân quyền" | "Tài khoản" (sidebar) / "Tài khoản & Phân quyền" (menu) |

### 9. Quan sát UI/UX
- ACC-OBS-1: Người dùng kỳ vọng có "Khóa/Mở khóa tài khoản" (nhãn "Đã khóa", bộ lọc "Đã khóa" đều có) nhưng màn không có hành động nào làm việc đó; khóa chỉ xảy ra khi HRBP vô hiệu hóa NHÂN SỰ ở màn Nhân sự (kéo theo đóng phân công và thu hồi phiên). Bằng chứng: `AccountsPage.tsx:226-250` vs `EmployeeService.cs:~520-545`; `UsersController.cs` chỉ có list/roles/reset-password. Từ 09:15 việc vô hiệu hóa nhân sự cũng chỉ còn SysAdmin (không còn HRBP).
- ACC-OBS-2: Màn nằm ở 2–3 nơi khác nhau với nhãn khác nhau tuỳ role ("Tài khoản" cứng cho HRBP / "Tài khoản & Phân quyền" cho SysAdmin và menu avatar); Head chỉ tìm thấy trong menu avatar. `MainLayout.tsx:82,145,217-219`.
- ACC-OBS-3: HRBP/Head vào được trang "Quản lý Tài khoản & Phân quyền" (tiêu đề/phụ đề nói về cấp tài khoản, phân quyền, đặt lại mật khẩu) nhưng không có nút nào dùng được: không "Cấp tài khoản", cột "Thao tác" trống, không có giải thích "chỉ xem". (Thay thế quan sát cũ về bất đối xứng "cấp được HRBP nhưng không sửa vai trò", đã hết hiệu lực khi HRBP mất quyền cấp.) `AccountsPage.tsx:146-155,240-250`.
- ACC-OBS-4: Bộ lọc Vai trò/Trạng thái/Mật khẩu chỉ lọc trên 100 dòng đầu; không lưu vào URL; "Nhân viên" luôn khớp tất cả. `AccountsPage.tsx:35-59`.
- ACC-OBS-5: Danh sách chọn nhân sự bị giới hạn 100 nhân sự đầu theo mã (`pageSize=100`), không tìm/phân trang phía BE; khi tất cả đã có tài khoản (hiện tại), dropdown rỗng không giải thích. `AccountsPage.tsx:61-65,122,264-274`.
- ACC-OBS-6: Mật khẩu tạm do người cấp nhập và trao tay (không sinh ngẫu nhiên, không gửi mail); thông báo không hiển thị lại mật khẩu sau khi lưu. `AccountsPage.tsx:275-284,331-340`.
- ACC-OBS-7: Cột "Vai trò" luôn hiện pill "Nhân viên" cho cả HRBP/Head/SysAdmin (vì bit 1 luôn có) – người SysAdmin hiện 2 pill; không phân biệt vai trò gốc với vai trò thêm. `format.ts:29-37`.
- ACC-OBS-8: (ĐÃ LỖI THỜI từ 09:15) Trước đây Head có thể mở "Phân quyền" trên dòng SysAdmin/chính mình; nay Head không có nút Phân quyền và BE chặn (`SYSADMIN_REQUIRED`, `EmployeeService.cs:646`). Quan sát thay thế: chỉ SysAdmin được đổi vai trò và có thể tự đổi vai trò của chính mình (chỉ bị chặn bởi "SysAdmin cuối cùng"/"Head cuối cùng", `:664-680`). [E] chưa thử ghi.
- ACC-OBS-9: Reset mật khẩu không yêu cầu lý do, không có xác nhận phụ ngoài modal; ghi audit không kèm lý do. `EmployeeService.cs:~691-715`.
- ACC-OBS-10: Chuỗi lỗi chính tả "Tháng tin nhân sự không hợp lệ." (BE `ValidateEmployeeFields`) và "Mật khẩu hiện tại không đóng." (BE `ChangePasswordAsync`) có thể hiện trực tiếp. `EmployeeService.cs:~742`, `AuthService.cs:~233`.

### 10. Chưa xác minh
- Mọi thao tác ghi (cấp/đổi quyền/reset): [E] chỉ đọc code, không thực thi theo brief. Quyền ghi "chỉ SysAdmin" (BE `EmployeeService.cs:602,646,693`) là mã mới chưa commit; API đang chạy (build 08:08) chưa chắc phản ánh nó nên chưa có bằng chứng GET/HTTP cho việc HRBP/Head bị 403 khi ghi.
- Hiển thị M1 khi danh sách nhân sự rỗng (chưa xem trên trình duyệt).

---

## AUD-01 – Nhật ký hệ thống
**Phân loại**: [A] cho danh sách/tìm/lọc; một số khía cạnh là [C] (nhãn/bộ lọc nhóm không khớp dữ liệu thật). **Bằng chứng**: `AuditLogsPage.tsx:1-118`, `ReportsController.cs:56-65`, `ReportingService.cs:368-415`, `AuditService.cs`. (ảnh: chờ `screenshots/sysadmin/audit-logs.png`)

### 1. Thông tin chung
- Route `/audit-logs` (`App.tsx:62-69`); FE `ProtectedRoute access="audit"` = SysAdmin (`workspaceAccess.ts:7`); BE `ListAuditLogsAsync`: `if (!IsSysAdmin) Forbidden` (`ReportingService.cs:370`). Quan sát: `hrbp1`, `head1` → 403; `sysadmin` → 200.
- Cách vào: sidebar "Quản trị hệ thống → Nhật ký hệ thống"; nút/thẻ "Thao tác kiểm toán" trên console DSH-02.
- Mục đích: tra cứu lịch sử thao tác (đăng nhập, cấp/đổi quyền tài khoản, kỳ đánh giá, kết quả, mục tiêu, IDP, phiếu…).

### 2. Bố cục
`PageHeader` (breadcrumb "Quản trị hệ thống › Nhật ký hệ thống") "Nhật ký hệ thống" / "Theo dõi thao tác phân quyền, tài khoản và thay đổi nghiệp vụ quan trọng." (đã bỏ chữ "toàn bộ") → `FilterBar`: ô "Tìm theo người thực hiện, lý do..." + Select "Nhóm đối tượng" (nhãn nằm trên ô; mặc định "Tất cả", không còn nút xóa `allowClear`) + nút "Đặt lại" → bảng 5 cột: Thời gian | Người thực hiện | Hành động (pill) | **Đối tượng** (trước ghi "Phân hệ") | **Lý do / Ghi chú** (trước ghi "Ghi chú / Lý do") → chân bảng "Hiển thị a – b trên N bản ghi" + chọn "Số dòng/trang" 10/20/50/100 (mặc định 20; trước đây cố định 20). Mới nhất trước. Cột "Người thực hiện" nay bỏ phần mã nhân viên, chỉ hiện họ tên (hoặc "Hệ thống" khi không có người) (`AuditLogsPage.tsx:101`). Các cột có `dataIndex` bấm tiêu đề để sắp xếp (chỉ trong trang đang tải).

### 3. Phạm vi dữ liệu
- Toàn bộ bảng `AuditLogs` (không lọc theo role người thực hiện hay theo thời gian). Sắp xếp `CreatedAt` giảm dần. `pageSize` do người dùng chọn (10/20/50/100, mặc định 20; không vào URL – chỉ `search`, `entityType`, `page` vào URL).
- Tìm kiếm BE: khớp `Action` (mã gốc tiếng Anh), `EntityType`, `Reason`, hoặc người thực hiện có Mã/Họ tên chứa từ khóa (`:~380-395`). Không tìm được theo nhãn tiếng Việt hiển thị (thử `search=Hệ thống` → 0 kết quả).
- DTO trả về: `id, actorId, actorName ("{mã} — {tên}" hoặc "Hệ thống"), action, entityType, entityId, reason, correlationId, createdAt`. Không có `before/after` dù được lưu (`BeforeJson/AfterJson` đã xóa trường nhạy cảm) → UI/API không cho xem nội dung thay đổi. `entityId` và `correlationId` có trong API nhưng KHÔNG hiện trên UI.
- Quan sát thực (sysadmin; tổng ≈1133 bản ghi tại lúc quét, tăng theo mỗi lần đăng nhập): AUTH_LOGIN/User 259, TASK_SUBMIT/AssessmentTask 484, RESULT_APPROVE 132, RESULT_REVIEW 132, IDP_CREATE 30, IDP_ACTIVATE 22, GOAL_PROGRESS_UPDATE 17, FEEDBACK_CREATE/Feedback 15, GOAL_COMPLETE 5, GOAL_REQUEST_REVIEW 5, GOAL_EVIDENCE_ADD/Evidence 5, CYCLE_CREATE 4, CYCLE_ADD_PARTICIPANTS 4, CYCLE_OPEN/START_REVIEW/APPROVE/PUBLISH/CLOSE mỗi loại 3, RESULT_CALIBRATE 2, AUTH_LOGOUT 1, DEV8_DEMO_2026_V1/DemoDataset 1. Chưa có bản ghi USER_*, EMPLOYEE_*, PROJECT_*, MENTOR_* trong dữ liệu seed.
- BE ghi nhật ký cho ≈57 mã hành động (AUTH_*, USER_*, EMPLOYEE_*, PROJECT_*, MENTOR_*, CYCLE_*, TASK_*, RESULT_*, GOAL_*, IDP_*, FEEDBACK_*, TEMPLATE_UPDATE…).
- FE đối chiếu nhãn: `ACTION_LABELS` nay có 19 mã (thêm `AUTH_LOGIN` → "Đăng nhập", `AuditLogsPage.tsx:12`); còn lại hiển thị mã gốc (ví dụ `GOAL_COMPLETE`, `IDP_CREATE`, `CYCLE_CREATE`); khoảng 10% bản ghi hiện có (≈109/1133 theo phân bố ở trên, trừ AUTH_LOGIN) hiển thị mã thô (trước khi có nhãn `AUTH_LOGIN` là ≈32%). Mã `TASK_REPLACE` trong FE KHÔNG khớp mã BE `TASK_REPLACE_EVALUATOR`.
- `ENTITY_LABELS` (10 nhóm, dùng làm tùy chọn Select, `AuditLogsPage.tsx:33-44`): User, Employee, Project, ProjectAssignment, MentorAssignment, Goal, AssessmentCycle, AssessmentTask, AssessmentResult, DevelopmentPlan. Khóa "Goal" KHÔNG khớp giá trị BE `DevelopmentGoal` ⇒ chọn "Mục tiêu phát triển" luôn ra 0 dòng. Các nhóm có trong dữ liệu mà không có trong Select: `DevelopmentGoal`, `Feedback`, `Evidence`, `DemoDataset`, và (theo code BE) `MentorProfile`, `ProjectHeadAssignment`, `CycleParticipant`, `AssessmentTemplate`.

### 4. Chức năng
| Chức năng | Ai | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|
| Xem nhật ký | SysAdmin | – | bảng phân trang | `GET /audit-logs?page&pageSize=20&search&entityType` | [A] |
| Tìm theo người/lý do/mã hành động | SysAdmin | – | lọc ở BE, về trang 1 | như trên | [A] |
| Lọc theo "Nhóm đối tượng" | SysAdmin | – | lọc BE theo `EntityType` chính xác | như trên | [A]/[C] (một số nhóm không khớp) |
| Chọn số dòng/trang, sắp xếp cột trong trang | SysAdmin | – | đổi `pageSize` (gọi lại BE, về trang 1); sắp xếp chỉ trên trang đang tải | như trên | [A] |
| Lọc theo thời gian, theo hành động, xuất file, xem chi tiết/diff | – | – | Không có | – | – |

### 5. Điều hướng
Không có link từ dòng log sang thực thể liên quan; không có chi tiết dòng. Từ đây chỉ quay về menu. Trạng thái lọc/trang lưu ở URL (`search`, `entityType`, `page`).

### 6/7. Tab/Popup
Không có.

### 8. Khác biệt role
Chỉ SysAdmin. HRBP/Head: FE 403, BE 403.

### 9. Quan sát UI/UX
- AUD-OBS-1: Không biết đối tượng nào bị tác động: UI không hiển thị `entityId`; ví dụ `USER_ROLES_UPDATE` chỉ cho thấy người thực hiện, không thấy tài khoản nào bị đổi, không thấy quyền trước/sau (dù BE đã lưu). `AuditLogsPage.tsx:99-114`, `ReportingService.cs:~400-410`.
- AUD-OBS-2: Nhiều hành động hiện mã thô (khoảng 10% bản ghi hiện có; `AUTH_LOGIN` đã có nhãn "Đăng nhập") (`IDP_CREATE`, `GOAL_COMPLETE`…); nhãn/nhóm FE lệch với mã BE (TASK_REPLACE vs TASK_REPLACE_EVALUATOR; Goal vs DevelopmentGoal). `AuditLogsPage.tsx:11-44`.
- AUD-OBS-3: Tìm kiếm khớp mã tiếng Anh gốc nhưng cột hiển thị nhãn tiếng Việt, nên gõ nhãn đang thấy không ra kết quả.
- AUD-OBS-4: Nhiều bản ghi nghiệp vụ trộn với nhật ký đăng nhập (AUTH_LOGIN chiếm ≈23% ở dữ liệu hiện có; nay hiện nhãn "Đăng nhập" nhưng vẫn lẫn), không có bộ lọc theo hành động/khoảng thời gian để loại nhiễu. `ReportingService.cs`/`AuthService.cs`.
- AUD-OBS-5: Mô tả "thao tác phân quyền, tài khoản và thay đổi nghiệp vụ quan trọng" nhưng dữ liệu có cả cập nhật tiến độ mục tiêu, phiếu đánh giá (TASK_SUBMIT 484 dòng) – chiếm phần lớn trang.
- AUD-OBS-6: Cột "Ghi chú / Lý do" gần như luôn "—" ở dữ liệu seed (lý do chỉ có ở một số hành động).
- AUD-OBS-7: Mô tả dashboard SysAdmin nói tra cứu "công bố kỳ đánh giá và hiệu chỉnh điểm 9-Box": các hành động này có trong log (CYCLE_PUBLISH, RESULT_CALIBRATE) nhưng không có bộ lọc "Kỳ đánh giá" riêng cho từng hành động (nhóm `AssessmentCycle` có).

### 10. Chưa xác minh
- Ảnh giao diện thực; thứ tự hiển thị múi giờ của `createdAt` (BE trả không kèm múi giờ, ví dụ `2026-12-14T03:00:00`; chưa xác định có bị lệch giờ khi `formatDateTime`).
- Số bản ghi tăng theo thời gian vì mỗi lần đăng nhập (kể cả khảo sát này) tạo bản ghi `AUTH_LOGIN`; số liệu phân bổ trên là ảnh chụp tại thời điểm quét.
