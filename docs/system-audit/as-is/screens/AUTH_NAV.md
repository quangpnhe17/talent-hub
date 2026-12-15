# AUTH + NAV – Đăng nhập, phiên làm việc, khung ứng dụng, sidebar, header

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

Phạm vi: nhóm màn AUTH (đăng nhập / đổi mật khẩu bắt buộc / làm mới phiên) và NAV (MainLayout, sidebar, header, menu tài khoản, drawer mobile, thu gọn, 403, route dự phòng).
Nguồn sự thật: code working tree tại thời điểm khảo sát (có nhiều file đang `M` chưa commit, gồm `MainLayout.tsx`, `App.tsx`, `AuthService.cs`, `AuthDtos.cs`). Cây sidebar chi tiết từng tổ hợp: xem `../_evidence/sidebar-by-role.md`.

## Mục lục màn

| Mã | Tên | Route | Role | Số tab | Số popup |
|---|---|---|---|---|---|
| AUTH-01 | Đăng nhập | `/login` | Chưa đăng nhập (route công khai) | 0 | 0 |
| AUTH-02 | Đổi mật khẩu bắt buộc (biến thể của `/login`) | `/login` khi `user.mustChangePassword=true` | Mọi tài khoản bị đặt cờ `MustChangePassword` | 0 | 0 |
| AUTH-03 | Làm mới phiên / đăng xuất (không có giao diện riêng) | không có route; gọi `POST /api/v1/auth/refresh`, `/auth/logout` | Mọi role | 0 | 0 |
| NAV-01 | Khung ứng dụng `MainLayout` | mọi route con của `/` | Đã đăng nhập | 0 | 1 (NAV-01.M1 Đổi mật khẩu) |
| NAV-02 | Sidebar (thanh điều hướng trái, có thu gọn) | trong `MainLayout` | Đã đăng nhập (nội dung theo capability) | 0 | 0 |
| NAV-03 | Header `WorkspaceHeader` + menu tài khoản | trong `MainLayout` | Đã đăng nhập | 0 | 0 (dropdown; mở NAV-01.M1) |
| NAV-04 | Drawer điều hướng mobile | trong `MainLayout` khi rộng < 992px | Đã đăng nhập | 0 | 0 (drawer) |
| NAV-05 | Trang 403 `ForbiddenPage` | hiển thị tại chỗ (không có route riêng) | Người bị chặn | 0 | 0 |
| NAV-06 | Route dự phòng `*` | mọi URL lạ | Mọi | 0 | 0 |

Tổng: 9 màn/khối, 0 tab, 1 popup (modal) + 1 drawer + 2 dropdown.

---

## AUTH-01 – Đăng nhập
**Phân loại**: [A]. **Bằng chứng**: `frontend/src/features/auth/LoginPage.tsx:11-131`, `frontend/src/app/AuthContext.tsx:144-154`, `backend/.../Controllers/AuthController.cs:32-40`, `Services/AuthService.cs:80-138`. (ảnh: chờ `screenshots/public/login.png`)

### 1. Thông tin chung
- Route: `/login` (`App.tsx:35`), nằm NGOÀI `ProtectedRoute` và NGOÀI `MainLayout`.
- Role: không yêu cầu. BE `POST /auth/login` là `[AllowAnonymous]` (`AuthController.cs:32-34`).
- Điều hướng tới: `ProtectedRoute` tự chuyển về `/login` (kèm `state.from` = đường dẫn + query + hash cũ) khi chưa có `user` (`ProtectedRoute.tsx:28-30`); sau đăng xuất (`MainLayout.tsx:228-231`).
- Mục đích: nhập email công việc + mật khẩu để lấy `accessToken` (lưu trong bộ nhớ, không `localStorage`) và cookie refresh `th_refresh` (HttpOnly).
- Đối tượng: mọi người dùng.

### 2. Bố cục
Hai cột: trái là khối thương hiệu `AppLogo variant="login"` (`LoginPage.tsx:58-60`); phải là thẻ `pc-login-card`: tiêu đề "Đăng nhập" → (Alert đỏ nếu có lỗi) → trường "Email công việc" (icon thư, `autoComplete=username`) → trường "Mật khẩu" (ẩn/hiện) → nút "Đăng nhập" full-width. Không có liên kết "Quên mật khẩu", không có checkbox "Ghi nhớ", không có chọn ngôn ngữ trên màn này.

### 3. Phạm vi dữ liệu
Không hiển thị dữ liệu nghiệp vụ. BE tra user theo `Employee.NormalizedEmail` (không phân biệt hoa/thường, `AuthService.cs:~91-100`), kiểm tra hash mật khẩu, rồi `user.Active && Employee.Status==Active`. Trả `AuthUserDto` gồm `rolesMask`, `mustChangePassword` và `capabilities` (xem NAV-01 mục 3).

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup/chuyển màn | API | Loại |
|---|---|---|---|---|---|---|---|
| Đăng nhập | Mọi | Chính mình | Email đúng định dạng (FE `type:'email'`), mật khẩu không rỗng | Lưu token vào bộ nhớ, `qc.clear()`, set `user`; nếu `mustChangePassword=false` → `navigate(from)` (nếu `from==='/login'` thì `/`) | Chuyển về `from` hoặc `/` | `POST /api/v1/auth/login` | [A] |
| Giới hạn thử sai | BE | Theo email và theo IP | ≥ 5 lần sai trong 1 phút (`LoginRateLimiter`, `AuthService.cs:~20-40`) | HTTP 429 `RATE_LIMITED` "Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau 1 phút." Hiện ở Alert | – | cùng API | [A] |
| Tài khoản bị khóa | BE | – | `User.Active=false` hoặc `Employee.Status!=Active` (kiểm tra SAU khi mật khẩu đúng) | 401 `ACCOUNT_INACTIVE` "Tài khoản đã bị vô hiệu hóa." | – | cùng API | [A] |
| Ghi audit | BE | – | Đăng nhập thành công | `AUTH_LOGIN` (entity `User`) vào `AuditLogs` | – | – | [A] |

Mật khẩu: FE/BE KHÔNG kiểm tra độ dài khi đăng nhập (chỉ khi đặt/đổi). Mật khẩu demo `123456` (6 ký tự) đăng nhập được, trái với chính sách 12–128 ký tự áp dụng khi đổi/cấp/reset (`AuthService.cs:268-273`).

### 5. Điều hướng & liên kết
- Đến từ: redirect của `ProtectedRoute`, đăng xuất, gõ URL.
- Đi tới: `from` (route gốc người dùng muốn vào) hoặc `/`.
- Người ĐÃ đăng nhập (không bị `mustChangePassword`) mở `/login` vẫn thấy form đăng nhập; không có redirect tự động về `/` (`LoginPage.tsx` không đọc `user` để redirect trừ khi `mustChange`).

### 6. Từng tab
Không có tab.

### 7. Popup
Không có popup. Lỗi hiện bằng `Alert` inline (`LoginPage.tsx:68-70`), dịch qua `tError` (`shared/i18n/I18nContext.tsx:26-39`: thứ tự `messageCode` → `code` → `ERR.<code>` → theo status → `detail`).

### 8. Khác biệt giữa các role
Không có khác biệt trên màn này. Khác biệt chỉ xuất hiện SAU đăng nhập (sidebar/dashboard).

### 9. Quan sát UI/UX
- AUTH-OBS-1: Không có luồng "Quên mật khẩu"; khôi phục chỉ qua Reset của SysAdmin (ACC-01.M3; từ 09:15 HRBP/Head không còn quyền reset). Bằng chứng: `LoginPage.tsx` không có liên kết; `UsersController.cs` `reset-password`.
- AUTH-OBS-2: Chính sách mật khẩu không nhất quán giữa đăng nhập (không kiểm tra) và các nơi khác (≥12 ký tự): demo dùng `123456` (docs/demo-data/DEMO_ACCOUNTS.md) nhưng biểu mẫu đổi mật khẩu yêu cầu ≥12.
- AUTH-OBS-3: Người đã đăng nhập vẫn vào được `/login` và thấy form đăng nhập (không điều hướng về trang chủ).
- AUTH-OBS-4: Thông báo lỗi BE "Mật khẩu hiện tại không đóng." (lỗi chính tả "không đóng") tại `AuthService.cs:~233` (hiện ở AUTH-02/NAV-01.M1; FE có thể ghi đè bằng bản dịch nếu có `messageCode`).
- AUTH-OBS-5: `LoginPage` hard-code tiếng Việt, không dùng bộ i18n cho nhãn (chỉ lỗi API và `AUTH.PASSWORD_CHANGED` qua i18n).

### 10. Chưa xác minh
- Hành vi hiển thị thực tế của 429 (cần gửi ≥5 lần đăng nhập sai – bị cấm theo brief vì tạo lockout trên tài khoản demo): [E] chỉ đọc code.
- Giao diện thực/ảnh chụp: chờ agent browser.

---

## AUTH-02 – Đổi mật khẩu bắt buộc (biến thể của `/login`)
**Phân loại**: [A] (FE) / [D] (cưỡng chế chỉ ở FE – xem mục 3). **Bằng chứng**: `LoginPage.tsx:24,41-53,63-66,103-126`, `ProtectedRoute.tsx:32-34`, `AuthService.cs:221-266`, `EmployeeService.cs:~631,~711` (nơi đặt cờ).

### 1. Thông tin chung
- Route: `/login` (cùng component). Hiển thị khi `user?.mustChangePassword === true` (`LoginPage.tsx:24`).
- Cờ `MustChangePassword=true` được đặt khi: SysAdmin cấp tài khoản mới (`CreateAccountAsync`, `EmployeeService.cs:631`) hoặc đặt lại mật khẩu (`ResetPasswordAsync`, `:711`) – hai thao tác này nay chỉ SysAdmin được phép (`:602`, `:693`; trước đây cả HRBP/Head). Xóa về `false` khi `ChangePasswordAsync` (`AuthService.cs:243`).
- Đối tượng: người vừa được cấp/reset mật khẩu tạm.

### 2. Bố cục
Cùng thẻ đăng nhập nhưng: tiêu đề "Đổi mật khẩu"; dòng phụ "Cập nhật mật khẩu mới trước khi tiếp tục sử dụng hệ thống."; trường "Mật khẩu tạm thời hiện tại"; trường "Mật khẩu mới (tối thiểu 12 ký tự)"; nút "Đổi mật khẩu & Tiếp tục". Không có nút Hủy/Đăng xuất trên form này.

### 3. Phạm vi dữ liệu / cưỡng chế
- FE: `ProtectedRoute` chuyển MỌI route có bảo vệ về `/login` nếu `mustChangePassword` (`ProtectedRoute.tsx:32-34`). Vì `LoginPage` đọc `user` từ `AuthContext` nên sau F5 (refresh phiên trả lại `user.mustChangePassword=true`) vẫn thấy form đổi mật khẩu.
- BE: KHÔNG có middleware/filter nào chặn API theo `MustChangePassword` (grep chỉ thấy cờ được đọc ở `AuthService.cs:320`, `EmployeeService.cs:777`, `ReportingService.cs:318`). Người có cờ này gọi API trực tiếp bằng token hợp lệ vẫn dùng được toàn bộ API theo role. → cưỡng chế chỉ ở giao diện [D].

### 4. Chức năng
| Chức năng | Ai | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|
| Đổi mật khẩu bắt buộc | Chính chủ | Mật khẩu cũ đúng; mật khẩu mới 12–128 ký tự (FE rule `min:12,max:128`; BE `ValidatePasswordPolicy`); mật khẩu mới ≠ cũ (BE) | BE: đổi hash, `MustChangePassword=false`, `TokenVersion+1`, THU HỒI mọi refresh token cũ, cấp phiên mới (cookie mới + access token mới); FE set `user`, toast "Đổi mật khẩu thành công.", `navigate('/')` (bỏ `from`) | `POST /api/v1/auth/change-password` (Authorize) | [A] |
| Ghi audit | BE | – | `AUTH_CHANGE_PASSWORD` | – | [A] |

### 5. Điều hướng
Đến từ: AUTH-01 ngay sau đăng nhập khi cờ bật (không `navigate`, chỉ render lại form theo `user`), hoặc `ProtectedRoute` redirect. Đi tới `/` (không về `from`).

### 6/7. Tab / popup
Không có.

### 8. Khác biệt role
Không có.

### 9. Quan sát
- AUTH-OBS-6: Người bị buộc đổi mật khẩu không có đường "Đăng xuất" trên form (chỉ có thể đóng tab hoặc điều hướng thủ công) – form không có nút thoát. Bằng chứng: `LoginPage.tsx:103-126`.
- AUTH-OBS-7: Cưỡng chế chỉ ở FE (xem mục 3).
- AUTH-OBS-8: Sau đổi mật khẩu bắt buộc, `from` bị bỏ (luôn về `/`), khác với đăng nhập thường.

### 10. Chưa xác minh
- Chưa thử thực tế (cần POST đổi mật khẩu/reset – brief cấm). Kết luận từ code.

---

## AUTH-03 – Làm mới phiên (refresh) và đăng xuất
**Phân loại**: [A]. Không có giao diện. **Bằng chứng**: `AuthContext.tsx:129-142,156-164`, `shared/api/http.ts:48-72,109-119`, `AuthController.cs:42-62,81-111`, `AuthService.cs:140-209`, `Program.cs:127-160`.

### 1. Thông tin chung
- Không có route. Hai nơi kích hoạt refresh:
  1. Khi tải app (`AuthProvider` useEffect): gọi `POST /auth/refresh` (cookie `th_refresh`, `credentials:'include'`). Nếu thành công → có `user`; thất bại → `user=null` (→ `/login`). Trong lúc chờ, `ProtectedRoute` hiện `Spin` toàn trang (`ProtectedRoute.tsx:20-26`).
  2. Khi một API trả 401 (trừ `/auth/login`, `/auth/refresh`, hoặc có `skipAuthRefresh`): thử refresh 1 lần rồi gọi lại request; nếu refresh thất bại → `clearAuth()` (xóa token, user, toàn bộ cache react-query) và ném lỗi (`http.ts:111-119`). Các lần refresh đồng thời dùng chung 1 promise (`refreshPromise`).
- Access token sống mặc định 15 phút, refresh token 7 ngày (`AuthService.cs:~76-77`, cấu hình `Jwt:AccessTokenMinutes`, `Jwt:RefreshTokenDays`).
- Cookie: `th_refresh`, HttpOnly, SameSite=Lax, Path `/api/v1/auth`, `Secure` chỉ khi HTTPS (`AuthController.cs:90-100`).
- BE xác thực mỗi request: `OnTokenValidated` đọc lại user từ DB; từ chối (401) nếu `Active=false`, nhân sự không còn `Active`, hoặc `TokenVersion` khác claim `token_ver`; đồng thời GHI ĐÈ claim `roles_mask` bằng giá trị mới nhất trong DB nên đổi quyền có hiệu lực ngay trên BE (`Program.cs:127-160`). Tuy nhiên `capabilities` ở FE chỉ cập nhật khi đăng nhập/refresh/đổi mật khẩu; hàm `refreshUser()` (`GET /auth/me`) có trong context nhưng grep không thấy nơi nào gọi ngoài định nghĩa → `pendingTasksCount` (badge sidebar) KHÔNG tự cập nhật trong phiên.

### 4. Chức năng
| Chức năng | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|
| Refresh | Cookie hợp lệ, chưa hết hạn, chưa bị thu hồi, `ValidateOrigin` đạt | Xoay vòng refresh token (token cũ `RevokedAt`, `ReplacedById`), trả access token + `user` mới | `POST /auth/refresh` | [A] |
| Phát hiện dùng lại refresh token | Token đã bị thu hồi/đã thay thế mà bị gửi lại | Thu hồi cả "family", `TokenVersion+1`, audit `AUTH_REFRESH_REUSE_DETECTED`, 401 `REFRESH_TOKEN_REUSE` | cùng API | [A] |
| Đăng xuất | Menu tài khoản → "Đăng xuất" | Gọi `POST /auth/logout` (bỏ qua lỗi mạng), xóa token/user/cache, `navigate('/login',{replace:true})`; BE thu hồi refresh token hiện tại, audit `AUTH_LOGOUT`, xóa cookie | `POST /auth/logout` (AllowAnonymous + `ValidateOrigin`) | [A] |
| Lấy thông tin hiện tại | – | Trả `AuthUserDto` | `GET /auth/me` | [B] (có hàm `refreshUser` nhưng không nơi nào gọi) |

### 9. Quan sát
- AUTH-OBS-9: Nhiều tab: refresh xoay vòng token; hai tab cùng refresh gần nhau có thể làm một tab gửi token đã thay thế → BE coi là "reuse" và thu hồi cả family (đăng xuất mọi tab). [E] chưa tái hiện (chỉ suy luận từ `AuthService.cs:~150-170`).
- AUTH-OBS-10: Badge "Nhiệm vụ đánh giá" lấy từ `capabilities.pendingTasksCount` chỉ nạp lúc đăng nhập/refresh (không refetch sau khi nộp phiếu nếu không có `refreshUser`). Bằng chứng: `MainLayout.tsx:70`, `AuthContext.tsx:176-179` (không có nơi gọi).

### 10. Chưa xác minh
- Khẳng định "không nơi nào gọi `refreshUser`": dựa trên grep trong `frontend/src` (chỉ thấy định nghĩa trong `AuthContext.tsx`); [E] nếu có gọi động.

---

## NAV-01 – Khung ứng dụng `MainLayout`
**Phân loại**: [A]. **Bằng chứng**: `frontend/src/app/MainLayout.tsx:29-328`, `App.tsx:36-43`, `ProtectedRoute.tsx`, `workspaceAccess.ts:3-8`. (ảnh: chờ `screenshots/<role>/layout.png`)

### 1. Thông tin chung
- Bọc mọi route con của `/` (`App.tsx:36-43`), kèm `ProtectedRoute` không tham số `access` (chỉ yêu cầu đăng nhập và không bị `mustChangePassword`).
- Route con và guard (FE) – bảng đầy đủ:

| Route | Guard FE (`ProtectedRoute access`) | Ghi chú |
|---|---|---|
| `/` | – | Dashboard (DSH) |
| `/employees` | `employees` (mới, `App.tsx:46-52`) | HRBP, Head hoặc SysAdmin (`workspaceAccess.ts:5`) |
| `/employees/:id` | – (không guard) | BE quyết định (EMP-02) |
| `/accounts` | `accounts` | SysAdmin hoặc HRBP hoặc Head |
| `/audit-logs` | `audit` | SysAdmin |
| `/projects`, `/projects/:id`, `/mentoring`, `/mentoring/:id`, `/goals`, `/goals/:id`, `/tasks`, `/tasks/participant/:participantId`, `/tasks/:id`, `/my/results`, `/plans`, `/plans/:id`, `/my/history` | không guard | Ai gõ URL cũng vào được khung; BE trả dữ liệu/403 |
| `/cycles`, `/cycles/:id/setup|progress|results|nine-box`, `/results/:id/review`, `/reports` | `people` | HRBP hoặc Head; SysAdmin/nhân viên thấy 403 (NAV-05) |

- `workspaceAccess` (`workspaceAccess.ts:3-8`): `people = isHrbp||isHead`; `employees = isHrbp||isHead||isSysAdmin` (mới); `accounts = isSysAdmin||isHrbp||isHead`; `audit = isSysAdmin`. Lưu ý `audit` được dùng như "là SysAdmin" ở sidebar (`MainLayout.tsx:49`) và nhãn vai trò.
- Phần tử: Sider/Drawer (NAV-02/04), Header (NAV-03), `Layout.Content` chứa `<Outlet/>`, Modal đổi mật khẩu (NAV-01.M1).
- Breakpoint: `mobile = !Grid.useBreakpoint().lg` (< 992px) (`MainLayout.tsx:35`).

### 2. Bố cục
Desktop: Sider rộng 276px (thu gọn 76px) bên trái; bên phải là Header (cao cố định) + vùng nội dung. Mobile: không có Sider; Header có nút ☰ mở Drawer 276px từ trái.

### 3. Phạm vi dữ liệu – capability điều khiển khung
FE lấy `user.capabilities` từ `AuthUserDto` (BE `AuthService.BuildUserDtoAsync`, `AuthService.cs:276-310`):
- `isEmployee/isHrbp/isHead/isSysAdmin`: từ bit `RolesMask` (1/2/4/8).
- `isCurrentMentor`: có `MentorAssignment` với `MentorId=tôi`, `StartOn<=hôm nay` và (`EndExclusive` null hoặc `> hôm nay`).
- `isCurrentMentee`: tương tự với `MenteeId=tôi` (MỚI, chưa commit: `AuthService.cs:284`, `AuthDtos.cs` `IsCurrentMentee=false` mặc định).
- `isCurrentPmOrTl`: có `ProjectAssignment` vai trò PM hoặc TL đang hiệu lực hôm nay.
- `pendingTasksCount`: số `AssessmentTask` có `EvaluatorId=tôi`, trạng thái Pending/Draft, thuộc kỳ `Open`. `totalTasksCount`: mọi task của tôi khác `Superseded`.

**Lệch phiên bản đã quan sát**: API đang chạy tại `localhost:5270` (build `TalentHub.API.dll` 08:08) KHÔNG trả `isCurrentMentee` (quan sát qua `POST /auth/login` – chỉ có 8 trường capabilities, thiếu `isCurrentMentee`; kiểm lại lúc 09:2x với head1: vẫn thiếu), còn source (sửa lúc 08:11, chưa commit) có. Phần quyền "chỉ SysAdmin" của Nhân sự/Tài khoản (09:15–09:22) cũng chỉ có ở source. Hệ quả trên instance đang chạy: `caps.isCurrentMentee` = `undefined` → người chỉ là Mentee (không phải Mentor/PM/TL) KHÔNG thấy mục "Hướng dẫn (Mentoring)" trên sidebar. [D]: đúng theo source chỉ sau khi build lại API.
Ngoài ra `/auth/me` cũng tính lại các cờ này mỗi lần gọi.

Truy vấn phụ: Head gọi `GET /cycles?pageSize=10` (key `nav-cycles`, `enabled: caps.isHead`, staleTime 60s) để dựng liên kết "Ma trận 9-Box" và "Rà soát & phê duyệt" (`MainLayout.tsx:51-64`): `cycleId` = (đang ở `/cycles/:id/(nine-box|results)` thì `id` đó) ∥ kỳ đầu tiên có trạng thái `Reviewing/Approved/Published/Closed` ∥ kỳ đầu tiên không `Cancelled`. Chưa có kỳ nào → liên kết `/cycles?tab=nine-box` / `/cycles?tab=results`, nhưng `onClick` luôn cắt thành `/cycles` (`MainLayout.tsx:267-270`) và `CyclesPage` không đọc `tab` → hai mục này dẫn về danh sách kỳ.

### 4. Chức năng
| Chức năng | Ai | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|
| Điều hướng bằng sidebar | Mọi | – | `navigate(key)`; mobile đóng Drawer | – | [A] |
| Thu gọn/mở rộng sidebar | Desktop | Nút ở đầu sidebar, tooltip "Thu gọn/Mở rộng thanh điều hướng", `data-testid="sidebar-collapse-toggle"` | Lưu `localStorage['th:sidebar:collapsed']='1'/'0'` | – | [A] |
| Đổi mật khẩu tự nguyện | Mọi | Menu tài khoản → "Đổi mật khẩu" | Mở NAV-01.M1 | `POST /auth/change-password` | [A] |
| Đăng xuất | Mọi | – | Xem AUTH-03 | `POST /auth/logout` | [A] |
| Đổi ngôn ngữ (vi/en) | Mọi | Menu tài khoản | `setLocale` (chỉ trong state, không lưu) | – | [D] chỉ dịch các khóa có trong từ điển; phần lớn nhãn hard-code tiếng Việt |

### 5. Điều hướng & liên kết
Logo/brand ở đầu sidebar → `/`. Highlight mục đang chọn: xem `sidebar-by-role.md` mục "Quy tắc highlight". Mục "Hồ sơ cá nhân" → `/employees/<employeeId của tôi>`.

### 6. Tab
Không có.

### 7. Popup
#### NAV-01.M1 – Modal "Đổi mật khẩu"
- Mở từ: Menu tài khoản (NAV-03) → "Đổi mật khẩu" (`MainLayout.tsx:220`; modal `300-325`).
- Trường: "Mật khẩu hiện tại" (bắt buộc), "Mật khẩu mới" (bắt buộc, 12–128 ký tự). Nút "Cập nhật"/"Hủy".
- Validate: FE như trên; BE `ValidatePasswordPolicy` (12–128) + mật khẩu cũ phải đúng (`Validation oldPassword`) + mới ≠ cũ (`Validation newPassword`). Lỗi trường được gắn vào form qua `handleApiFormError`.
- Kết quả: toast "Đổi mật khẩu thành công.", đóng modal, reset form; BE thu hồi mọi phiên khác, FE nhận token mới. Hủy: đóng modal (không reset trường – `onCancel` chỉ `setPasswordOpen(false)`).
- Không đòi nhập lại mật khẩu mới lần hai (không có trường xác nhận).

### 8. Khác biệt giữa các role
Nhãn trong Header và dòng nhỏ dưới logo (`MainLayout.tsx:243,293`):

| Điều kiện (ưu tiên từ trên xuống) | Nhãn vai trò (Header) | Dòng nhỏ dưới logo |
|---|---|---|
| `isHead` | BU Head | BU Management |
| `isHrbp` | HRBP | HR Operations |
| `isSysAdmin` (audit) | SysAdmin | System Admin |
| còn lại | Nhân viên | My Workspace |

→ Người vừa là PM/TL hoặc Mentor chỉ hiện "Nhân viên"; người vừa HRBP+SysAdmin hiện "HRBP"; Head+SysAdmin hiện "BU Head". Nhãn chỉ có 4 giá trị dù có nhiều tổ hợp.

### 9. Quan sát UI/UX
- NAV-OBS-1: Nhãn vai trò chỉ phản ánh role cao nhất; không thể biết user đang kiêm HRBP/SysAdmin/PM/Mentor từ Header. `MainLayout.tsx:243,293`.
- NAV-OBS-2: Trên sidebar, `Tài khoản` xuất hiện ở các chỗ khác nhau theo role (nhóm QUẢN LÝ NHÂN SỰ cho HRBP-không-Head; nhóm QUẢN TRỊ cho SysAdmin; chỉ trong menu tài khoản cho Head – Head CÓ mục "Tài khoản & Phân quyền" ở menu này) với nhãn khác nhau ("Tài khoản" cứng vs "Tài khoản & Phân quyền" i18n). Từ 09:15 chỉ SysAdmin còn thao tác được trên màn đó; HRBP/Head chỉ xem. Tương tự "Nhân sự" nay xuất hiện ở 2 nhóm tuỳ role (QUẢN LÝ NHÂN SỰ cho HRBP/Head; QUẢN TRỊ HỆ THỐNG cho SysAdmin). `MainLayout.tsx:81-82,144-145,217-219`.
- NAV-OBS-3: SysAdmin kiêm HRBP có `/accounts` xuất hiện HAI lần (nhóm nhân sự và nhóm quản trị) cùng một `key`; SysAdmin kiêm HRBP hoặc Head (mask 11/13/15) còn có `/employees` xuất hiện HAI lần (nhóm QUẢN LÝ NHÂN SỰ và nhóm QUẢN TRỊ HỆ THỐNG) → antd có thể cảnh báo trùng key, cả hai cùng highlight. `MainLayout.tsx:81-82,144-145`. (suy ra từ code; không có tài khoản demo mask 11/13/15) [E].
- NAV-OBS-4: Head mở `/mentoring` thì mục được highlight là "Phát triển & báo cáo" thay vì "Hướng dẫn (Mentoring)" (biến `active` tại `MainLayout.tsx:210` gộp `mentoring` vào `/reports`, trong khi `activeKey` tại `:151-159` thì không; mục Mentoring có trong nhóm QUẢN LÝ NHÂN SỰ của Head).
- NAV-OBS-5: Các mục phụ thuộc kỳ ("Ma trận 9-Box", "Rà soát & phê duyệt") trỏ động sang kỳ khác nhau tùy dữ liệu; khi chưa có kỳ thì cả hai dẫn về `/cycles` (tab bị bỏ). `MainLayout.tsx:58-64,267-270`.
- NAV-OBS-6: Mục "Lịch sử đánh giá" (`NAV.MY_HISTORY`) có trong từ điển nhưng KHÔNG có trong sidebar; chỉ vào `/my/history` được qua nút "Xem lịch sử các kỳ" trên dashboard nhân viên. `vi.ts:143`, `DashboardPage.tsx:256`.
- NAV-OBS-7: Các nhãn nhóm menu (QUẢN LÝ NHÂN SỰ, ĐÁNH GIÁ NHÂN TÀI, PHÁT TRIỂN, CÔNG VIỆC CÁ NHÂN, PHỐI HỢP, CÁ NHÂN, QUẢN TRỊ HỆ THỐNG) và vài nhãn mục ("Tài khoản", "Ma trận 9-Box", "Rà soát & phê duyệt", "Phát triển & báo cáo") là chuỗi cứng tiếng Việt, không qua i18n; đổi sang English chỉ đổi một phần menu. `MainLayout.tsx:78-103`.
- NAV-OBS-8: Hai nhóm tên khác nhau chứa cùng một mục: nhóm "CÁ NHÂN" (người có vai trò quản lý) và "CÔNG VIỆC CÁ NHÂN" (nhân viên) đều chứa "Nhiệm vụ đánh giá". Với HRBP/Head, các mục cá nhân khác (Mục tiêu, Kế hoạch, Kết quả cá nhân) không có trên sidebar nhưng route vẫn mở được (Dashboard HRBP/Head có link `/plans`).
- NAV-OBS-9: Route không có guard FE (`/projects`, `/mentoring`, `/goals`, `/plans`, `/tasks`, `/my/*`) mở được với mọi role gồm SysAdmin: BE trả 200 rỗng (đã quan sát `GET /projects`, `/mentor-assignments`, `/goals`, `/development-plans` bằng token sysadmin → 200, total 0) nên SysAdmin gõ URL sẽ thấy trang trống chứ không phải 403. Chỉ `/cycles` trả 403 (BE) – khớp FE.

### 10. Chưa xác minh
- Hiển thị thật khi thu gọn (popup submenu), bố cục mobile: [E] chờ ảnh agent browser.
- Cảnh báo trùng key antd ở NAV-OBS-3: [E] không có tài khoản mask 11 để thử.

---

## NAV-02 – Sidebar
**Phân loại**: [A]. **Bằng chứng**: `MainLayout.tsx:66-177,237-274`. Chi tiết cây từng tổ hợp: `_evidence/sidebar-by-role.md`.

### 1-3. Tóm tắt cấu trúc
- Mục đầu luôn có: "Tổng quan" (`/`, icon Dashboard) – không thuộc nhóm.
- Sau đó là các NHÓM (antd `Menu` inline, theme dark). Nhóm có thể xuất hiện: `grp-people`, `grp-assessment`, `grp-development` (khi `people`), `grp-personal` và `grp-collab` (khi KHÔNG `people` và KHÔNG SysAdmin), `grp-tasks` ("CÁ NHÂN"), `grp-admin` ("QUẢN TRỊ HỆ THỐNG", khi SysAdmin).
- Nhánh quyết định (`MainLayout.tsx:74-149`):
  1. `people` (HRBP||Head) → 3 nhóm quản lý.
  2. ngược lại, nếu không phải SysAdmin → `CÔNG VIỆC CÁ NHÂN` (+ `PHỐI HỢP` nếu PM/TL, Mentor hoặc Mentee).
  3. (người vừa SysAdmin vừa nhân viên thường: KHÔNG có nhóm công việc cá nhân.)
  4. `grp-tasks` nếu (`people` hoặc SysAdmin) VÀ (Head hoặc `totalTasksCount>0` hoặc `pendingTasksCount>0` hoặc PM/TL hoặc Mentor).
  5. `grp-admin` nếu SysAdmin: 3 mục "Nhân sự" (`/employees`), "Tài khoản & Phân quyền" (`/accounts`), "Nhật ký hệ thống" (`/audit-logs`) (`:138-149`; mục "Nhân sự" mới thêm).
- Mặc định mở hết nhóm; nhóm chứa mục đang xem tự mở; trạng thái đóng/mở không lưu (chỉ nhớ trong phiên component). Thu gọn: hiển thị icon nhóm (`icon` chỉ gán khi `!mobile && collapsed`), `openKeys` bị bỏ.
- Badge số: chỉ trên mục "Nhiệm vụ đánh giá" (`pendingTasksCount`, màu `#366de5`, ẩn khi 0 theo mặc định `Badge`).

### 4. Chức năng
Chọn mục → `navigate`; Head: mục "Ma trận 9-Box"/"Rà soát & phê duyệt" cập nhật theo kỳ. Thu gọn xem NAV-01.

### 9. Quan sát
- NAV-OBS-10: Mục "Nhiệm vụ đánh giá" ở HRBP không phải Head chỉ hiện khi đã từng có phiếu (`totalTasksCount>0`) hoặc PM/TL/Mentor; HRBP không có phiếu mà bị gán phiếu sau đó sẽ thấy mục xuất hiện sau lần đăng nhập/refresh tiếp theo (cờ chỉ nạp lúc đăng nhập). `MainLayout.tsx:130`.
- NAV-OBS-11: Điều kiện nhóm "Phối hợp" cho nhân viên thường dùng `isCurrentPmOrTl/Mentor/Mentee` = vai trò HIỆN TẠI theo ngày; khi hết hiệu lực mục tự biến mất ở lần nạp sau, nhưng dữ liệu lịch sử vẫn truy cập được bằng URL.

---

## NAV-03 – Header và menu tài khoản
**Phân loại**: [A]. **Bằng chứng**: `WorkspaceHeader.tsx:1-51`, `MainLayout.tsx:215-233,290-297`.

### 2. Bố cục
Header (`th-global-header`): mobile có nút ☰ (aria-label "Mở menu") + logo; giữa là khoảng trống; phải là nút tài khoản (Avatar chữ cái đầu + tên + nhãn vai trò + mũi tên, `data-testid="account-menu-trigger"`). Không có chuông thông báo, không có ô tìm kiếm toàn cục, không có breadcrumb ở cấp khung (breadcrumb nằm trong từng trang qua `WorkspacePageHeader`).

### 4. Menu tài khoản (dropdown click)
Khối danh tính (không bấm được): họ tên, nhãn vai trò, email. Sau đó:

| Mục | Hiện khi | Hành động |
|---|---|---|
| Hồ sơ cá nhân | luôn | `navigate('/employees/<employeeId>')` → EMP-02, tab mặc định "Kết quả đánh giá" (không phải tab hồ sơ) |
| Tài khoản & Phân quyền | `accounts(caps) && !audit` = (HRBP hoặc Head) và KHÔNG phải SysAdmin | `navigate('/accounts')` |
| Đổi mật khẩu | luôn | mở NAV-01.M1 |
| English / Tiếng Việt | luôn | đổi locale |
| Đăng xuất (đỏ) | luôn | `logout()` rồi `/login` |

→ HRBP-không-SysAdmin thấy "Tài khoản & Phân quyền" ở CẢ sidebar ("Tài khoản") lẫn menu này; Head chỉ thấy ở menu này (Head CÓ mục này); SysAdmin chỉ thấy ở sidebar (nhóm QUẢN TRỊ HỆ THỐNG). Cả HRBP lẫn Head mở ra chỉ xem được danh sách (ACC-01).

### 9. Quan sát
- NAV-OBS-12: "Hồ sơ cá nhân" mở màn theo dõi năng lực (tab Kết quả đánh giá) chứ không phải thông tin cá nhân; muốn xem thông tin cơ bản/kỹ năng của mình phải bấm tab "Thông tin nhân viên". Không có chỗ nào để nhân viên tự sửa hồ sơ/kỹ năng (chỉ SysAdmin sửa qua EMP-01.M1; HRBP không còn). `EmployeeDetailPage.tsx:7`, `EmployeesPage.tsx`.
- NAV-OBS-13: Ngôn ngữ không được lưu (reset về `vi` mỗi lần tải). `I18nContext.tsx:50-56`.

---

## NAV-04 – Drawer điều hướng mobile
**Phân loại**: [A]. **Bằng chứng**: `MainLayout.tsx:239,283-288`. Khi `Grid.useBreakpoint().lg` = false: Sider bị ẩn; nút ☰ trên Header (`openNavigation`) mở `Drawer` placement trái, rộng 276, header antd ẩn, thân không padding, chứa CÙNG cây sidebar (một nút X `th-mobile-menu-close` ở góc). Bấm mục hoặc logo → đóng Drawer. Không có nút thu gọn trong chế độ này, `isCollapsed` luôn false khi mobile. [A]. (ảnh: chờ)

---

## NAV-05 – Trang 403 `ForbiddenPage`
**Phân loại**: [A]. **Bằng chứng**: `shared/components/ForbiddenPage.tsx`, `ProtectedRoute.tsx:36-38`, `shared/components/WorkspaceQueryError.tsx`.
- Hiện thay nội dung (trong khung) khi (a) `ProtectedRoute access=...` không đạt, hoặc (b) một truy vấn trả 403 và trang dùng `WorkspaceQueryError` (ví dụ EMP-02).
- Nội dung: Result 403 "403 — Không có quyền truy cập", phụ đề "Bạn không có quyền xem hoặc thực hiện thao tác trên màn hình này.", nút "Về trang tổng quan" → `/`.
- 404 từ BE hiển thị Alert info "Không tìm thấy dữ liệu." (không có nút thử lại).

---

## NAV-06 – Route dự phòng
**Phân loại**: [A]. `App.tsx:140`: `<Route path="*">` → `Navigate to="/" replace`. Mọi URL không khớp (ví dụ `/cycles/abc` sai cấu trúc, `/my/foo`) quay về `/`; không có trang 404 riêng. Sau đó, nếu chưa đăng nhập → `/login`.

### Ghi chú chung cho NAV-02..06 – 10. Chưa xác minh
Ảnh chụp thực tế từng role/độ rộng màn hình: chờ `_evidence/browser-observations.md` (chưa tồn tại lúc viết).
