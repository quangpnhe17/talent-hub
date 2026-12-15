# EMP – Nhân sự: danh sách, hồ sơ/theo dõi năng lực

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

Gồm: `EmployeesPage` (container + modal), `HeadEmployeeDirectory` (bảng danh sách), `EmployeeDetailPage` (route), `EmployeeTrackingView` (thân màn hồ sơ; còn được tái sử dụng ở `/my/results`, `/my/history` và dạng nhúng trong màn rà soát kết quả của Head).

Nguồn FE: `frontend/src/features/employees/*`, `frontend/src/shared/list/*` (`DataTable`, `FilterBar`, `PageHeader`, `ActionCell`). Nguồn BE: `Controllers/EmployeesController.cs`, `Services/EmployeeService.cs`, `Services/ResultService.cs` (`BuildResultDetailDto`).

## Mục lục màn

| Mã | Tên | Route | Role | Số tab | Số popup |
|---|---|---|---|---|---|
| EMP-01 | Danh sách nhân sự (`EmployeesPage` + `HeadEmployeeDirectory`) | `/employees` | HRBP, Head, SysAdmin (FE guard `employees` = `isHrbp||isHead||isSysAdmin`, `App.tsx:46-52`; BE `directory`/`ListAsync` cho `IsHrbp||IsHead||IsSysAdmin`). Ghi (thêm/sửa/vô hiệu/kích hoạt): chỉ SysAdmin | 0 | 2 (EMP-01.M1 Thêm/Sửa hồ sơ; EMP-01.M2 Xác nhận vô hiệu hóa/kích hoạt) + 1 dropdown thao tác dòng (chỉ SysAdmin) |
| EMP-02 | Hồ sơ / Theo dõi năng lực (`EmployeeDetailPage`→`EmployeeTrackingView`) | `/employees/:id` (+`?tab=&cycleId=`) | Chính chủ; HRBP; Head; Mentor đang hướng dẫn người đó (BE `/tracking`). FE không guard. SysAdmin: chỉ hồ sơ của mình (`/tracking` 403 với người khác dù `GET /employees/{id}` đã cho phép SysAdmin) | 5 (T1..T5) | 0 |
| EMP-03 | Khối kết quả đánh giá trong tab T2 + biến thể tái sử dụng (nhúng, `/my/results`, `/my/history`) | trong EMP-02; `/my/results`; `/my/history`; màn rà soát kết quả Head | Như EMP-02 | 0 (nằm trong EMP-02.T2) | 1 (EMP-03.M1 Xác nhận phê duyệt) + 2 form nội tuyến |

Tổng: 3 màn, 5 tab, 3 popup.

---

## EMP-01 – Danh sách nhân sự
**Phân loại**: [A] (xem/tìm/lọc: HRBP, Head, SysAdmin); thao tác Thêm/Sửa/Vô hiệu hóa: [D] chỉ SysAdmin (từ 09:15; trước đó là HRBP). **Bằng chứng**: `EmployeesPage.tsx:13-215`, `HeadEmployeeDirectory.tsx:35-152`, `EmployeeService.cs:93-142` (`ListHeadDirectoryAsync`), `:34-91` (`ListAsync`), `:365-456,458-575`. (ảnh: `screenshots/hrbp1/employees.png`, `screenshots/head1/employees.png` chụp TRƯỚC khi đổi bố cục bảng – cột Mã NV/Cấp bậc cũ; chưa có ảnh cho SysAdmin)

### 1. Thông tin chung
- Route `/employees` (`App.tsx:46-52`) có `ProtectedRoute access="employees"` = `isHrbp||isHead||isSysAdmin` (`workspaceAccess.ts:5`; trước đây `people`); BE `GET /employees/directory`: `if (!IsHead && !IsHrbp && !IsSysAdmin) Forbidden` (`EmployeeService.cs:97`) – khớp. SysAdmin nay vào được màn này (trước: FE 403). Quan sát cũ trên API build 08:08: sysadmin `GET /employees/directory` → 403 (build chưa có thay đổi), `GET /employees` → 200 (60 bản ghi); [E] với `directory` của SysAdmin trên code mới (chưa build lại).
- Sidebar: "Quản lý nhân sự → Nhân sự" (HRBP, Head; `MainLayout.tsx:81`); "Quản trị hệ thống → Nhân sự" (SysAdmin; `MainLayout.tsx:144`). Dashboard HRBP/Head: thẻ "Tổng nhân sự" → `/employees`.
- `canManage` = `isSysAdmin` (`EmployeesPage.tsx:17,138`; trước đây `isHrbp`): chỉ SysAdmin thấy chế độ QUẢN LÝ; HRBP (kể cả HRBP+Head) và Head chỉ xem.
- Tiêu đề (`HeadEmployeeDirectory.tsx:82-87`): SysAdmin "Quản lý nhân sự" / mô tả "Quản lý hồ sơ, cấp bậc và trạng thái làm việc của nhân sự trong BU."; HRBP và Head "Danh sách nhân sự" / "Tra cứu và xem thông tin chi tiết nhân sự trong BU." Breadcrumb "Nhân sự › {tiêu đề}".

### 2. Bố cục
1. Header + nút "Thêm nhân sự" (chỉ `canManage` = SysAdmin).
2. Thanh lọc (`FilterBar`, nhãn nằm phía trên mỗi ô): ô tìm "Tìm theo mã, họ tên, email..."; "Dự án" (Select, "Tất cả" + dự án `Active`); "Cấp bậc"; "Trạng thái" (Tất cả / Đang làm việc / Ngừng hoạt động); nút "Đặt lại" (bật khi khác mặc định). Mọi bộ lọc VÀ cỡ trang (`pageSize`) đồng bộ lên URL (`useListQueryState('/employees')`) và nhớ qua `sessionStorage` để nút "Quay lại" từ hồ sơ trở về đúng bộ lọc.
3. Cảnh báo vàng "Không thể tải bộ lọc dự án." + nút "Thử lại" nếu tải dự án lỗi.
4. Bảng (`DataTable`, cuộn ngang) – cột theo thứ tự: `#` | Nhân sự (avatar + họ tên là link tới hồ sơ; dòng phụ = Cấp bậc) | Mã NV (CHỈ SysAdmin; `canManage`) | Dự án | Mentor | Performance | Potential | Ô 9-Box | Trạng thái | Thao tác. Không còn cột "Cấp bậc" riêng (đã chuyển thành dòng phụ dưới tên) và nhãn cột Box nay là "Ô 9-Box". Tiêu đề cột có `dataIndex` bấm được để sắp xếp (▲▼⇅); cột `#`/Nhân sự và cột Thao tác được ghim khi bảng rộng.
5. Chân bảng: "Hiển thị a – b trên N nhân sự", chọn "Số dòng/trang" 10 / 20 / 50 / 100 + phân trang số trang.
- Cột Thao tác: biểu tượng "Xem chi tiết" (mắt, link hồ sơ); SysAdmin có thêm menu "⋯" gồm "Sửa hồ sơ", "Vô hiệu hóa" (đỏ) hoặc "Kích hoạt lại"; HRBP/Head chỉ có biểu tượng xem.
- Biến thể theo role (`HeadEmployeeDirectory.tsx:46-56`): mặc định lọc `status` – SysAdmin: "Tất cả" (hiện cả ngừng hoạt động), cỡ trang 20; HRBP và Head: "Đang làm việc", cỡ trang 10 (trước đây HRBP giống SysAdmin bây giờ).

### 3. Phạm vi dữ liệu
- BE `ListHeadDirectoryAsync`: gọi `ListAsync(...,"code",...)` → TOÀN BỘ nhân sự (bảng `Employees`), không lọc theo BU/dự án mình quản lý. Bộ lọc: `search` (Code, FullName, Email, **Title**), `status`, `grade` (so khớp chuỗi chính xác), `projectId` (có phân công hiện hành tại dự án `Active`: `StartOn<=hôm nay` và `EndExclusive` null hoặc `> hôm nay`). Sắp xếp cố định theo `Code`.
- Cột phụ (chỉ cho trang hiện tại): Dự án = tên các dự án `Active` đang tham gia, sắp theo tên; Mentor = mentor hiện hành (nếu nhiều chỉ lấy người có `StartOn` mới nhất); Performance/Potential/Box = điểm CUỐI của kết quả ở kỳ `Published/Closed` mới nhất (`ObservationStart` giảm dần).
- Quan sát thực: tổng 60 bản ghi (58 `Active` + 2 `Inactive`: DEV8-043, DEV8-044). Danh sách gồm cả SysAdmin (DEV8-000), HRBP, Head (cấp "Director"). Trong 58 người đang làm việc: 41 có Box, 48 có Mentor, 53 có dự án. Mặc định mới: SysAdmin (không lọc) tổng 60; HRBP/Head (lọc Active) 58 (số liệu lấy lúc build API 08:08; không đổi theo chỉnh sửa FE).
- FE vs BE: sắp xếp cột chạy hoàn toàn ở FE trên các dòng của TRANG hiện tại (sorter mặc định của `shared/list/DataTable.tsx:44-52`, so sánh `localeCompare('vi')`), không gửi lên BE, không lưu URL → sắp xếp "toàn danh sách" không có.
- Danh sách dự án cho bộ lọc: FE tự phân trang `GET /projects?status=Active&pageSize=100&page=n` cho tới hết (`loadProjects`).
- Tùy chọn Cấp bậc (`GRADE_OPTIONS`): Fresher, Junior, Middle, Senior, Lead, Manager, Head of Department. Dữ liệu thực có cấp "Director" (2 người) và "Intern" (2 người) KHÔNG nằm trong tùy chọn ⇒ không lọc được 4 người này theo cấp bậc (quan sát: `GET /employees?pageSize=100` phân bố Senior 16, Middle 14, Junior 15, Fresher 6, Lead 5, Director 2, Intern 2).

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup/chuyển màn | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem danh sách | HRBP, Head, SysAdmin | mọi nhân sự | – | bảng phân trang | – | `GET /employees/directory?page&pageSize&search&projectId&grade&status` | [A] (SysAdmin: [E], chưa kiểm trên build chạy) |
| Tìm / lọc | HRBP, Head, SysAdmin | – | – | lọc phía BE, về trang 1 | – | như trên | [A] |
| Sắp xếp theo cột | HRBP, Head, SysAdmin | trang hiện tại | bấm tiêu đề (asc → desc → bỏ) | chỉ sắp trong trang | – | (không gọi API) | [A] (phạm vi hạn chế) |
| Mở hồ sơ | HRBP, Head, SysAdmin | 1 nhân sự | click tên hoặc biểu tượng "Xem chi tiết" | mở EMP-02 (SysAdmin: lỗi 403 trừ hồ sơ của chính mình) | chuyển `/employees/:id` | `GET /employees/{id}/tracking` | [A] HRBP/Head; [C] SysAdmin (nút có nhưng đích 403; [E] đọc code `EmployeeService.cs:211-222`) |
| Thêm nhân sự | SysAdmin | – | `canManage` | tạo hồ sơ (chưa có tài khoản) | EMP-01.M1 | `POST /employees` | [D] SysAdmin |
| Sửa hồ sơ | SysAdmin | 1 nhân sự | menu "⋯" | cập nhật | EMP-01.M1 | `GET /employees/{id}` rồi `PATCH /employees/{id}` (+`If-Match` `rowVersion`) | [D] SysAdmin |
| Vô hiệu hóa / Kích hoạt lại | SysAdmin | 1 nhân sự | menu "⋯" | đổi trạng thái | EMP-01.M2 | `GET /employees/{id}` rồi `POST /employees/{id}/deactivate|activate` (+`If-Match`) | [D] SysAdmin |

HRBP và Head không có bất kỳ nút ghi nào; BE cũng chặn bằng mã `SYSADMIN_REQUIRED` (`EmployeeService.cs:367-368,414-415,460-461,552-553`; trước 09:15 là `HRBP_REQUIRED`/chỉ HRBP). SysAdmin gọi `GET /employees/{id}` (form sửa) được nhờ `:147`.

### 5. Điều hướng & liên kết
- Đến từ: sidebar, dashboard (thẻ Tổng nhân sự), link nhân sự của các màn khác quay về qua `resolveListBackPath('/employees')` (giữ bộ lọc).
- Click dòng: chỉ tên (link) và biểu tượng "Xem chi tiết" (mắt) mở hồ sơ; click ô khác không làm gì.
- Hồ sơ có nút "Danh sách nhân sự" quay lại đúng bộ lọc đã lưu.

### 6. Tab
Không có tab.

### 7. Popup
#### EMP-01.M1 – Modal "Thêm nhân sự mới" / "Cập nhật hồ sơ — {mã}"
- Mở từ: nút "Thêm nhân sự" (tạo) hoặc "Sửa hồ sơ" (sửa; FE gọi `GET /employees/{id}` để đổ form và lấy `rowVersion`) – chỉ SysAdmin thấy.
- Nhóm thông tin: Mã nhân viên (bắt buộc; bị khóa khi sửa, placeholder "VD: EMP045"), Họ và tên, Email, Chức danh, Cấp bậc (Select 7 giá trị), Ngày vào làm (DatePicker DD/MM/YYYY), và 4 ô tag tự do: Kỹ năng kỹ thuật (Technical), Ngoại ngữ, Kỹ năng khác (Other), Chứng chỉ (Certificate).
- Validate FE: tất cả trường chính bắt buộc; email đúng định dạng.
- Validate BE (`ValidateEmployeeFields`, `EmployeeService.cs:~725-743`): mã ≤30 ký tự; họ tên ≤150; email hợp lệ ≤254; chức danh ≤100; cấp bậc ≤30; ngày vào làm trong [1990-01-01, hôm nay + 1 năm]. Trùng mã → 409 `DUPLICATE_EMPLOYEE_CODE`; trùng email → 409 `DUPLICATE_EMPLOYEE_EMAIL`. Sửa dùng `If-Match`; lệch version → 412.
- Lưu trữ kỹ năng: mảng thẻ được gộp thành chuỗi ngăn cách bằng dấu phẩy, bỏ trùng không phân biệt hoa/thường, cắt âm thầm nếu quá 500 ký tự (ngoại ngữ 300) (`SerializeSkills`, `EmployeeService.cs:751-761`). Thẻ có chứa dấu phẩy sẽ tách thành nhiều thẻ khi đọc lại.
- Kết quả: toast "đã tạo/cập nhật", đóng modal, làm mới danh sách. Hủy: đóng. Audit `EMPLOYEE_CREATE`/`EMPLOYEE_UPDATE`.
- Lưu ý: email của nhân sự CHÍNH LÀ tên đăng nhập (BE đăng nhập theo `Employee.NormalizedEmail`, `AuthService.cs:~97`), nên sửa email đổi luôn email đăng nhập; modal không cảnh báo.
- Tạo nhân sự KHÔNG tạo tài khoản; việc cấp tài khoản ở ACC-01.M1.

#### EMP-01.M2 – Hộp xác nhận Vô hiệu hóa / Kích hoạt lại
- Mở từ menu "⋯" (FE gọi `GET /employees/{id}` để lấy trạng thái và `rowVersion` trước khi hiện).
- Vô hiệu hóa: tiêu đề "Vô hiệu hóa {tên}?"; nội dung "Thao tác này sẽ đóng các phân công hiện tại, hủy phân công tương lai và thu hồi phiên đăng nhập."; nút đỏ "Vô hiệu hóa". Kích hoạt: "Kích hoạt lại {tên}?" / "Kích hoạt lại nhân sự sẽ không khôi phục các phân công cũ.".
- Lý do gửi lên là chuỗi cố định ("Ngừng hoạt động theo quản lý nhân sự" / "Kích hoạt lại nhân sự"), người dùng không nhập lý do.
- BE vô hiệu hóa (`EmployeeService.cs:458-548`): chỉ SysAdmin (trước 09:15: chỉ HRBP); chặn nếu là Head hoạt động cuối cùng (`LAST_HEAD_PROTECTED`); chặn nếu còn phiếu đánh giá bắt buộc (không phải tự đánh giá) ở trạng thái Pending/Draft của kỳ `Open` (`UNRESOLVED_ASSESSMENT_TASKS`); đóng phân công dự án và mentoring hiện hành (xóa phân công tương lai); `Employee.Status=Inactive`; nếu có tài khoản: `User.Active=false`, `TokenVersion+1`, thu hồi refresh token. Kích hoạt: `Status=Active`, `User.Active=true`, KHÔNG khôi phục phân công. Audit `EMPLOYEE_DEACTIVATE/ACTIVATE`.
- Đây là cách DUY NHẤT trong hệ thống để "khóa" tài khoản (xem ACC-01).

### 8. Khác biệt role
| | HRBP | Head | SysAdmin | Khác |
|---|---|---|---|---|
| Vào màn | Có | Có | Có (mới; trước: 403 FE) | Nhân viên/PM/Mentor: 403 |
| Nút Thêm/Sửa/Vô hiệu | Không (mới; trước: Có) | Không | Có | |
| Cột "Mã NV" | Ẩn | Ẩn | Hiện | |
| Lọc trạng thái mặc định | Đang làm việc | Đang làm việc | Tất cả | |
| Cỡ trang mặc định | 10 | 10 | 20 | |
| Tiêu đề/mô tả | "Danh sách nhân sự" | "Danh sách nhân sự" | "Quản lý nhân sự" | |
| Dữ liệu | như nhau (toàn bộ) | như nhau | như nhau (toàn bộ) | |

### 9. Quan sát UI/UX
- EMP-OBS-1: (đã đổi) Trước đây cột đầu là `#` rồi "Mã NV" rồi "Họ và tên". Nay tên (cùng cấp bậc) ở cột thứ 2 ngay sau `#`; "Mã NV" chỉ hiện cho SysAdmin, HRBP/Head không còn thấy mã nhân viên trong bảng. `HeadEmployeeDirectory.tsx:108-114`.
- EMP-OBS-2: Cột Performance/Potential/Box là kết quả của kỳ đã công bố gần nhất nhưng bảng không ghi rõ kỳ nào; người xem không biết điểm thuộc kỳ nào (nếu một người vắng kỳ gần nhất vẫn hiện điểm kỳ cũ hơn). `EmployeeService.cs:~118-127`.
- EMP-OBS-3: Sắp xếp theo cột chỉ trong trang hiện tại (10/20/50 dòng) trong khi phân trang ở BE; không phản ánh trong URL. `shared/list/DataTable.tsx:44-52`.
- EMP-OBS-4: Bộ lọc Cấp bậc thiếu "Director"/"Intern" dù có trong dữ liệu (xem mục 3); biểu mẫu thêm/sửa cũng chỉ cho 7 cấp bậc, nên sửa hồ sơ người "Director" hiển thị giá trị thô không nằm trong danh sách.
- EMP-OBS-5: Ô tìm kiếm ghi "mã, họ tên, email" nhưng BE còn khớp theo Chức danh. `EmployeeService.cs:~50-55`.
- EMP-OBS-6: Danh sách trộn cả tài khoản quản trị (SysAdmin/HRBP/Head) và nhân viên; mặc định HRBP còn hiện cả người đã ngừng hoạt động. `HeadEmployeeDirectory.tsx:51`.
- EMP-OBS-7: Dữ liệu "trong BU" nhưng không có khái niệm BU/đơn vị: toàn bộ nhân sự. Head và HRBP thấy cùng một tập.
- EMP-OBS-8: Giá trị mặc định khác nhau (trạng thái, cỡ trang) cho cùng một bảng giữa SysAdmin (Tất cả/20) và HRBP/Head (Đang làm việc/10); HRBP/Head mặc định ẩn người ngừng hoạt động (trước đây chỉ Head).
- EMP-OBS-9: Hộp xác nhận vô hiệu hóa không cho nhập lý do, không hiển thị trước các điều kiện chặn (chỉ biết khi BE báo lỗi). `EmployeesPage.tsx:71-84,115-133`.
- EMP-OBS-10: Sửa email âm thầm đổi tên đăng nhập; tạo nhân sự và cấp tài khoản là hai thao tác ở hai màn khác nhau (nay cùng do SysAdmin làm) không có gợi ý nối tiếp. `AuthService.cs:~97`, `EmployeesPage.tsx:61-67`.
- EMP-OBS-11: Mỗi trang gọi riêng `GET /employees/{id}` chỉ để lấy trạng thái/`rowVersion` khi bấm "⋯" (độ trễ trước khi hộp thoại mở). `EmployeesPage.tsx:92-133`.

### 10. Chưa xác minh
- Hành vi vô hiệu hóa/kích hoạt/thêm/sửa trên máy thật (brief cấm ghi); kết luận dựa vào code. Quyền "chỉ SysAdmin" và việc SysAdmin vào `/employees` + `/employees/directory` là mã mới chưa chạy trên API đang chạy (build 08:08) [E].
- Giao diện thật của bảng mới cho SysAdmin (cột Mã NV, menu ⋯) chưa có ảnh; ảnh hrbp1/head1 cũ hơn code.
- Hiển thị khi một người có nhiều Mentor đang hiệu lực đồng thời (dữ liệu thực chưa quan sát).

---

## EMP-02 – Hồ sơ / Theo dõi năng lực nhân sự
**Phân loại**: [A] (SysAdmin xem người khác: [C]). **Bằng chứng**: `EmployeeDetailPage.tsx:1-12`, `EmployeeTrackingView.tsx:41-585`, `EmployeeService.cs:211-363` (`GetTrackingAsync`), `:144-209` (`GetByIdAsync`). (ảnh: chờ `screenshots/<role>/employee-detail.png`)

### 1. Thông tin chung
- Route `/employees/:id`, KHÔNG có `ProtectedRoute access` (`App.tsx:53`); quyền do BE quyết định, FE hiển thị 403/404 qua `WorkspaceQueryError`.
- Query string: `?cycleId=` (chọn sẵn kỳ), `?tab=profile|results|history|development|projects` (mặc định `results`). Không có liên kết nào trong UI tạo ra `tab=` (chỉ gõ URL).
- Điều hướng tới: (a) danh sách EMP-01 (HRBP/Head/SysAdmin); (b) menu tài khoản "Hồ sơ cá nhân" → hồ sơ CỦA MÌNH; (c) link tên người ở màn Dự án (`ProjectDetailPage.tsx:350`, `HeadProjects.tsx:246`), báo cáo phát triển của Head (`HeadDevelopment.tsx:144,150` "Xem hồ sơ"); (d) HRBP/Head từ màn rà soát (nút "Mở toàn màn" của EMP-03 nhúng). Mentor KHÔNG có link tới hồ sơ mentee trên UI (`MyMentoringPage.tsx`, `MentoringDetailPage.tsx` không có), dù BE cho phép.
- Cùng thân màn còn được dùng cho `/my/results` (EMP-03) – tức "Hồ sơ cá nhân", "Kết quả cá nhân" và "Lịch sử đánh giá" là CÙNG một component với tab mặc định khác nhau.

### 2. Bố cục
Header (`WorkspacePageHeader`) thay đổi theo người xem:
| Người xem | Nút quay lại | Breadcrumb |
|---|---|---|
| Chính chủ (`user.employeeId===id`) | "Tổng quan" → `/` | Tổng quan › "Theo dõi năng lực cá nhân" |
| HRBP/Head xem người khác | "Danh sách nhân sự" → `/employees` (giữ bộ lọc) | Nhân sự › "{tên} ({mã})" |
| Người khác (Mentor đang hướng dẫn) | "Quay lại" (`navigate(-1)`) | Tổng quan › "{tên}" |
Tiêu đề: avatar + tên + (mã); dòng phụ: "{chức danh} · {cấp bậc}", pill trạng thái (Đang làm việc/Ngừng hoạt động), pill "Phân bổ: x% (n dự án)" (đỏ khi >100%), pill vàng "Cần xác nhận Allocation" khi `hasAllocationConflicts`. Bên dưới là panel chứa 5 tab.
Trạng thái tải: Skeleton 8 dòng; lỗi: `WorkspaceQueryError` "Không thể tải dữ liệu theo dõi nhân sự." (403 → trang 403, 404 → "Không tìm thấy dữ liệu.").

### 3. Phạm vi dữ liệu và QUYỀN XEM (BE `GetTrackingAsync`)
Quyền truy cập (`EmployeeService.cs:211-231`, đã kiểm chứng bằng API):
| Người xem → hồ sơ của | Kết quả (quan sát) |
|---|---|
| Chính mình (mọi role kể cả SysAdmin) | 200 |
| HRBP → bất kỳ ai | 200 |
| Head → bất kỳ ai | 200 |
| Mentor ĐANG hướng dẫn (assignment hiệu lực hôm nay) → mentee đó | 200 (quan sát `ducanh` → `thihuong`) |
| Mentee → mentor của mình | 403 (`thihuong` → `ducanh`) |
| Nhân viên → người khác | 403 (`hoaian` → `quochuy`) |
| PM/TL → thành viên dự án | 403 (`quynhtrang` → `hoaian`) |
| SysAdmin → người khác | 403 (từ `/tracking`; xem ghi chú dưới) |
`GET /employees/{id}` (chi tiết cơ bản, dùng cho form sửa) có điều kiện gần như tương tự NHƯNG đã thêm SysAdmin (`EmployeeService.cs:147`: `IsHrbp||IsHead||IsSysAdmin||chính mình`, mã mới từ 09:15) – còn `GET /employees/{id}/tracking` (màn này) KHÔNG thêm SysAdmin (`:215-222`). Vì `EmployeeTrackingView` chỉ gọi `/tracking`, SysAdmin bấm tên/"Xem chi tiết" ở danh sách sẽ thấy `ForbiddenPage` (trừ hồ sơ của chính mình). [E] đọc code; bản API 08:08 cũng cho kết quả 403 như cũ.

Dữ liệu trả về theo người xem:
- Kỳ/kết quả hiển thị (`:254-275`): nếu người xem là HRBP hoặc Head và KHÔNG phải chính chủ ⇒ các kỳ có kết quả ở trạng thái `Reviewing/Approved/Published/Closed` (thấy cả kết quả CHƯA công bố); ngược lại (chính chủ, mentor, và Head/HRBP xem chính mình) ⇒ chỉ `Published/Closed`.
- `selectedResult` = `ResultService.BuildResultDetailDto(...)` (xem EMP-03 mục 3): chi tiết từng phiếu/nguồn/điểm thành phần chỉ khi người xem là HRBP hoặc Head và không phải chính chủ. Quan sát: `hrbp1`/`head1` xem `hoaian` → có 5 phiếu chi tiết, PM score 4; `hoaian` xem chính mình → không có phiếu chi tiết, PM/raw = null; mentor xem mentee → không có.
- Các tab Phát triển, Dự án & Mentoring dùng TOÀN BỘ dữ liệu của người đó, KHÔNG lọc theo người xem: mọi `DevelopmentGoal` (kể cả `Draft`, `Cancelled`), mọi `DevelopmentPlan`, toàn bộ phân công dự án (cả đã kết thúc, kèm Allocation %) và toàn bộ lịch sử mentoring (cả khi người này là mentor của người khác). Vì vậy mentor xem mentee thấy mọi thứ đó (quan sát: mentee `thihuong`, 4 phân công dự án, 1 quan hệ mentoring, 3 kỳ kết quả, 1 mục tiêu, 2 IDP).
- `employee` trong phản hồi kèm cả `rolesMask`, `hasAccount`, `userId`, `active` (không hiển thị trên UI nhưng có trong JSON cho mọi người xem được hồ sơ, kể cả mentor).
- Quan sát dữ liệu: SysAdmin xem chính mình: không có kỳ/kết quả/dự án (0). Head `head1` xem chính mình: không có kỳ, 1 quan hệ mentoring. `hoaian`: 3 kỳ (Q1-Q3 2026), 3 dòng lịch sử, 2 mục tiêu, 3 IDP, 1 phân công dự án, 1 quan hệ mentoring.
- FE gọi API MỘT lần `GET /employees/{id}/tracking[?cycleId=]`; đổi kỳ ở T2 gọi lại với `cycleId`.

### 4. Chức năng
| Chức năng | Ai | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|
| Xem hồ sơ/kỹ năng | Người có quyền (mục 3) | – | T1 | `GET /employees/{id}/tracking` | [A] |
| Chọn kỳ đánh giá | Như trên | có ≥1 kỳ | tải lại kết quả kỳ đó | `…/tracking?cycleId=` | [A] |
| Hiệu chỉnh, nhận xét, phê duyệt kết quả | Head | kết quả không phải của mình, kỳ đang `Reviewing`, chưa `Approved` | EMP-03 | `POST /results/{id}/calibrate|review|approve` | [D] |
| Mở IDP/mục tiêu/dự án liên kết | Như trên | link trong bảng | chuyển màn `/plans/:id`, `/goals/:id`, `/projects/:id` | – | [A] |
| Sửa hồ sơ/kỹ năng | KHÔNG có trên màn này | – | – | – | – |

### 5. Điều hướng & liên kết
Link ra: `/projects/:projectId` (tag dự án, tên dự án), `/plans/:id` ("Xem IDP liên kết", tên kế hoạch), `/goals/:id` (tên mục tiêu), `/employees` (quay lại), `/` (chính chủ). Dạng nhúng có nút "Mở toàn màn" → `/employees/:id`.

### 6. Từng tab
Tab chung: chuyển tab chỉ đổi `activeTab` (state), dữ liệu đã có sẵn từ một lần gọi API; riêng bộ chọn kỳ ở T2 gọi lại API. `initialTab` từ `?tab=` đồng bộ lại khi URL đổi. Mã tab = `EMP-02.T<n>`.

#### EMP-02.T1 – "Thông tin nhân viên" (`profile`)
- Hiển thị: mọi người xem hợp lệ. KHÔNG phải tab mặc định (mặc định là T2).
- Mục đích: thông tin cơ bản và kỹ năng.
- Nội dung:
  - Thẻ "Thông tin cơ bản" (Descriptions có viền, 3 cột): Mã nhân viên, Họ và tên, Email, Chức danh, Cấp bậc (tag xanh), Ngày vào làm, Trạng thái (pill), Phân bổ hiện tại ("{x}% ({n} dự án)"), Mentor hiện tại (tên hoặc "Chưa có"), Dự án đang tham gia (tag link "{mã} — {tên} ({vai trò} · {x}%)" hoặc "Chưa tham gia dự án nào"), và "Đang hướng dẫn (Mentor)" (tag tím từng mentee, CHỈ hiện khi có mentee đang hiệu lực).
  - Thẻ "Kỹ năng & Chứng chỉ" (4 hàng): Kỹ năng kỹ thuật (Technical) – tag xanh dương; Ngoại ngữ – tag xanh lá; Kỹ năng khác (Other) – tag trung tính; Chứng chỉ (Certificate) – tag vàng; trống → "Chưa cập nhật".
- Tìm kiếm/lọc: không. Chức năng: chỉ xem. Phạm vi: dữ liệu hồ sơ của người đó (xem mục 3).
- Dữ liệu thực: kỹ năng/ngoại ngữ/kỹ năng khác/chứng chỉ của cả 60 nhân sự đều rỗng (đếm qua `GET /employees?pageSize=100`) ⇒ mọi người xem "Chưa cập nhật".
- Trùng lặp: "Dự án đang tham gia", "Mentor hiện tại" lặp lại nội dung T5 và cột trong EMP-01.
- Không có khái niệm "năng lực/competency" của nhân sự trong tab này; "kỹ năng" là chuỗi tag tự do do SysAdmin nhập (EMP-01.M1). Các thành phần `CompetencyCell/CompetencyFields` (shared) chỉ dùng cho Mục tiêu và IDP, không dùng ở hồ sơ.

#### EMP-02.T2 – "Kết quả đánh giá" (`results`, MẶC ĐỊNH)
- Hiển thị: mọi người xem hợp lệ.
- Mục đích: xem kết quả một kỳ (điểm, 9-Box, nhận xét) và, với Head, hiệu chỉnh/phê duyệt.
- Nội dung: bộ chọn "Kỳ đánh giá:" (chỉ hiện nếu có kỳ; nhãn "{tên kỳ} ({ngày bắt đầu} – {ngày kết thúc quan sát})", `data-testid="tracking-cycle-selector"`); bên phải tag trạng thái kết quả và link "Xem IDP liên kết" (nếu kết quả có IDP); sau đó khối EMP-03 (`CycleResultSection`) hoặc `Empty` "Chưa có kết quả đánh giá nào khả dụng cho nhân sự này." nếu không có.
- Bộ lọc: chỉ chọn kỳ (không dùng chung với tab khác). Chuyển tab rồi quay lại giữ kỳ đã chọn (state ở cha).
- Phạm vi: các kỳ theo quy tắc mục 3 (Head/HRBP xem người khác thấy cả kỳ chưa công bố; còn lại chỉ `Published/Closed`).

#### EMP-02.T3 – "Lịch sử năng lực (n)" (`history`)
- Hiển thị: luôn (n = số kỳ đã công bố/đóng). Rỗng → "Chưa có lịch sử kỳ đánh giá đã công bố."
- Nội dung: biểu đồ đường (Hiệu suất xanh dương, Tiềm năng xanh lá; trục 1–5 có vạch 2.5 và 3.75; cũ → mới) và bảng "Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box (pill 'Ô n · tên' hoặc 'Thiếu dữ liệu') | Nhận xét tổng hợp".
- Phạm vi: chỉ kỳ `Published/Closed` (kể cả khi Head/HRBP xem người khác – kỳ Reviewing/Approved không vào lịch sử, khác T2).
- Đây cũng là nội dung của `/my/history` (tab mặc định `history`).
- Tên tab nói "năng lực" nhưng nội dung là điểm Performance/Potential tổng hợp, không có năng lực/kỹ năng.

#### EMP-02.T4 – "Phát triển cá nhân (n)" (`development`)
- n = số IDP + số mục tiêu (kể cả Draft/Cancelled).
- Bảng 1 "Kế hoạch phát triển (IDP)": Kế hoạch (link `/plans/:id`) | Kỳ đánh giá | Mentor | "Tiến độ mục tiêu" (thanh tiến độ % = mục hoàn thành/tổng mục; trước đây chữ "x/y", `EmployeeTrackingView.tsx:426`) | Trạng thái. Rỗng: "{tên} chưa có kế hoạch phát triển (IDP) nào." + gợi ý "IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi Mentor hiện tại."
- Bảng 2 "Mục tiêu phát triển (Goals)": Năng lực cần phát triển (link `/goals/:id`, kèm "Hoạt động: …") | Hạn hoàn thành (chỉ ngày hạn; trước đây "Thời hạn" bắt đầu → hạn) | Tiến độ (thanh % thay cho số) | Trạng thái (`EmployeeTrackingView.tsx:461-462`). Rỗng: gợi ý tùy có IDP hay chưa.
- Phạm vi: toàn bộ IDP/mục tiêu của người đó, không lọc theo người xem/kỳ (xem mục 3).
- Trùng với màn Mục tiêu (`/goals`) và Kế hoạch (`/plans`) và mentoring.

#### EMP-02.T5 – "Dự án & Mentoring (n)" (`projects`)
- n = số phân công dự án + số quan hệ mentoring (cả đã kết thúc).
- Bảng "Timeline Dự án, Vai trò & Tỷ lệ phân bổ (Allocation %)": Dự án (link; chỉ hiện TÊN dự án, bỏ mã dự án ở đầu, `:496-503`) | Vai trò | Allocation (số % hoặc pill vàng "Cần xác nhận" khi `needsAllocationReview` hoặc chưa có %) | Từ ngày | Đến ngày ("Hiện tại" nếu mở) | Hiệu lực (Đang tham gia/Đã kết thúc). Rỗng: "…chưa được phân công vào dự án nào." + gợi ý "Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL."
- Bảng "Timeline Mentoring (Minh chứng năng lực)" kèm ghi chú "Hoạt động Mentoring độc lập với tỷ lệ Allocation dự án và được dùng làm minh chứng phát triển, không tạo trục điểm riêng trên 9-Box.": Quan hệ ("Là Mentor của X" tím / "Được hướng dẫn bởi Y" xanh) | Từ ngày | Đến ngày | Lý do | Trạng thái (Đang hiệu lực/Đã kết thúc). Rỗng: "…chưa có quan hệ Mentoring nào…" + "HRBP phân công tại màn Mentoring."
- Phạm vi: toàn bộ phân công dự án (mọi trạng thái dự án) và mentoring của người đó.

### 7. Popup
EMP-02 không có modal; modal xác nhận phê duyệt nằm trong EMP-03.M1.

### 8. Khác biệt giữa các người xem
| | Chính chủ | HRBP (xem người khác) | Head (xem người khác) | Mentor (xem mentee) |
|---|---|---|---|---|
| Kỳ thấy được | Published/Closed | Reviewing/Approved/Published/Closed | như HRBP | Published/Closed |
| Điểm từng nguồn (PM/TL/Mentor/Head), độ phủ | Ẩn (BE trả null) | Có | Có | Ẩn |
| Phiếu chi tiết từng người đánh giá (+ nhận xét, tiêu chí, link minh chứng) | Không | Có | Có | Không |
| Lịch sử hiệu chỉnh | Không (BE trả rỗng) | Có | Có | Không |
| Hiệu chỉnh/Phê duyệt | Không | Không | Có (kỳ Reviewing, chưa Approved, không phải của mình) | Không |
| Dự án/mentoring/IDP/mục tiêu đầy đủ | Có | Có | Có | Có |
| Quay lại | Tổng quan | Danh sách nhân sự | Danh sách nhân sự | Quay lại (history -1) |
| Sửa hồ sơ | Không | Không (HRBP không còn quyền sửa; chỉ SysAdmin sửa ở EMP-01) | Không | Không |

### 9. Quan sát UI/UX
- EMP-OBS-12: Menu "Hồ sơ cá nhân" mở thẳng tab "Kết quả đánh giá"; thông tin cá nhân/kỹ năng ở tab thứ nhất nhưng không mặc định. `EmployeeDetailPage.tsx:7`, `MainLayout.tsx:216`.
- EMP-OBS-13: Ba lối vào cho cùng một thân màn của bản thân: "Hồ sơ cá nhân" (`/employees/<tôi>`), "Kết quả cá nhân" (`/my/results`), "Lịch sử các kỳ" (`/my/history`). Header luôn ghi "Theo dõi năng lực cá nhân" cho chính chủ.
- EMP-OBS-14: Mentor xem mentee thấy toàn bộ kết quả đã công bố của mọi kỳ (kể cả trước khi quan hệ mentoring bắt đầu), mọi mục tiêu (kể cả Draft), mọi phân công dự án và Allocation – phạm vi rộng hơn vai trò hướng dẫn; đồng thời không có link nào dẫn tới trang này. `EmployeeService.cs:211-231,300-345`.
- EMP-OBS-15: HRBP có cùng quyền xem phiếu/điểm chi tiết từng người đánh giá như Head (`canViewPrivate=(Head||HRBP)&&!own`), trong khi chú thích trong code (`ResultService.cs:179-182`) mô tả HRBP chỉ thấy bản đã làm sạch. Thực tế quan sát: `hrbp1` xem `hoaian` có 5 phiếu chi tiết, PM=4. 
- EMP-OBS-16: Tab "Lịch sử năng lực" thực chất là lịch sử điểm Performance/Potential; kỹ năng/năng lực nằm rải ở T1 (tag kỹ năng tự do) và T4 (năng lực trong mục tiêu). `EmployeeTrackingView.tsx:351-400`.
- EMP-OBS-17: Hồ sơ không có hành động tiếp theo cho người xem: không ai sửa/vô hiệu hóa được từ đây (SysAdmin phải quay lại danh sách; HRBP không còn quyền sửa), Mentor không thể tạo mục tiêu/IDP từ đây; pill "Cần xác nhận Allocation" không dẫn tới nơi xử lý.
- EMP-OBS-18: Cấu trúc tab 5 nhóm trộn dữ liệu bản thân/người khác chung một giao diện (cùng bố cục cho chính chủ và cho HRBP/Head/Mentor). Các khối riêng tư (EMP-03) ẩn theo cờ BE nhưng khung vẫn như nhau.
- EMP-OBS-19: Với Head/HRBP xem CHÍNH MÌNH, BE vẫn trả `pmScore/tlScore/headScore/mentorScore/rawPerformance...` (chỉ bị làm sạch khi người xem không phải Head/HRBP: `ResultService.cs:~235-248`) và lịch sử hiệu chỉnh; FE không render do `canViewPrivateDetails=false` nên không hiện, nhưng JSON có. [E] chưa có dữ liệu (Head/HRBP demo không có kết quả).
- EMP-OBS-20: Trường `employee` trả về cả `rolesMask`, `hasAccount`, `userId` cho mọi người xem (kể cả mentor) – không hiển thị UI. `EmployeeService.cs:769-773`.
- EMP-OBS-27 (mới): SysAdmin thấy danh sách nhân sự với nút "Sửa hồ sơ/Vô hiệu hóa" nhưng bấm "Xem chi tiết"/tên → 403 (BE `/tracking` không cho SysAdmin), nên SysAdmin quản lý được hồ sơ nhưng không đọc được hồ sơ chi tiết của người khác. `HeadEmployeeDirectory.tsx:112,140`, `EmployeeService.cs:215-222`. [E]
- EMP-OBS-21: `?tab=` và `?cycleId=` có hỗ trợ nhưng không có chỗ nào trên UI sinh liên kết kèm `tab=`, nên không thể "mở thẳng" tab Phát triển/Dự án từ màn khác.

### 10. Chưa xác minh
- Giao diện thực của từng tab (chờ ảnh); hành vi khi kỳ `Reviewing/Approved` (dữ liệu hiện có 3 kỳ `Closed` + 1 `Draft`) nên Head chưa có dữ liệu để quan sát nút Hiệu chỉnh/Phê duyệt; mô tả từ code.
- Mentor ↔ mentee trong dữ liệu thực: đã xác nhận `ducanh`→`thihuong` 200; các cặp khác chưa quét.

---

## EMP-03 – Khối kết quả đánh giá (`CycleResultSection`) và biến thể tái sử dụng
**Phân loại**: [A] (xem); [D] (hiệu chỉnh/nhận xét/phê duyệt: chỉ Head + kỳ `Reviewing`). **Bằng chứng**: `EmployeeTrackingView.tsx:587-944,946-1049`, `ResultService.cs:130-262`. Nằm trong EMP-02.T2.

### 1. Thông tin chung / biến thể
- Biến thể: (a) trang đầy đủ EMP-02; (b) `embedded` – dùng trong màn rà soát kết quả của Head (`features/results/HeadReviewDetail.tsx`, `initialTab="results"`): header gọn (avatar, tên (mã), "{chức danh} · {cấp bậc} · Phân bổ hiện tại x% (n dự án)") + link "Mở toàn màn →"; không bọc panel; lưới điểm dùng lớp `is-embedded`; nhận `bulkPending` (khóa form khi đang thao tác hàng loạt) và `onCalibrated`; (c) `/my/results` (`MyResultsPage.tsx`, nhận `?cycleId=`, `?tab=`) và (d) `/my/history` (`MyHistoryPage.tsx`, `initialTab="history"`) – người xem là chính chủ.

### 2. Bố cục (trên → xuống, mỗi khối có điều kiện)
1. Alert lỗi mutation (nếu có).
2. Alert xanh "Nhận diện người đánh giá kiêm nhiều nguồn" (chỉ khi `canViewPrivateDetails` và có người kiêm nhiều nguồn): "{tên} đánh giá đồng thời: PM + TL…".
3. Alert vàng "Chưa đủ dữ liệu để tính điểm & phân loại 9-Box" + danh sách lý do (hoặc câu mặc định "…độ phủ tối thiểu 70%.") khi `isInsufficientData`.
4. Lưới hai thẻ: (i) "Kết quả tổng hợp" (tag "Đã hiệu chỉnh" nếu có hiệu chỉnh): ba ô "Hiệu suất (Performance) x / 5.0" + thanh, "Tiềm năng (Potential) x / 5.0" + thanh, "Phân loại 9-Box" (pill "Ô n — tên"; xanh nếu ≥8, đỏ nếu ≤2 hoặc =4, xanh dương còn lại; "Thiếu dữ liệu" nếu chưa có; dòng nhỏ "Gốc: p / q (Ô r)" khi có `rawBox` – chỉ Head/HRBP nhận được); hàng "pill nguồn" (PM/TL/Mentor: điểm + độ phủ %; "BU Head: …" nếu có; "Độ phủ Perf · Dự án" nếu `scoringVersion=2`) CHỈ khi `canViewPrivateDetails`; "Nhận xét tổng hợp" (summary hoặc mô tả mặc định theo ô); "Gợi ý phát triển (IDP)" (nếu có). (ii) "Ma trận 9-Box (3×3)" (`PersonalNineBoxMatrix`, hiển thị Ô cuối và Ô gốc; khi đang nhập điểm hiệu chỉnh hiển thị Ô xem trước tính ngay ở FE bằng ngưỡng 2.5/3.75).
5. Bảng "Chi tiết theo Dự án, Vai trò & Giai đoạn" (nếu có segment): Dự án | Vai trò | Giai đoạn (ngày–ngày, số ngày) | Allocation | Ngày quy đổi | [PM | TL | BU Head | Điểm Segment: chỉ khi private] | Độ phủ hợp lệ.
6. Thẻ "Chi tiết phiếu đánh giá theo từng nguồn (n phiếu)" (chỉ private): mỗi `EvaluatorFormCard`: tag nguồn, tên người đánh giá, tag "Kiêm nhiều nguồn", trạng thái phiếu; dòng phụ dự án (vai trò) · khoảng ngày · số ngày · "Phân bổ x%"; điểm "x / 5.0"; nhận xét chung hoặc "Không có nhận xét chung."; "Minh chứng: Liên kết 1…"; nút mở rộng "Xem điểm chi tiết từng tiêu chí (n tiêu chí)" → danh sách tiêu chí (nhãn, trọng số %, thanh điểm, điểm/5, nhận xét).
7. Form "Hiệu chỉnh (Calibration)" (chỉ `canCalibrate`): xem 7. 
8. Form "Nhận xét tổng hợp & Phê duyệt" (chỉ `canReviewOrApprove`): xem 7.
9. "Lịch sử hiệu chỉnh (n)" (nếu có): người, thời gian, "Perf a → b, Pot c → d, Ô x → y" + lý do.

### 3. Phạm vi dữ liệu (BE `BuildResultDetailDto`, `ResultService.cs:130-262`)
- `canViewPrivate = (Head || HRBP) && !isOwn` → quyết định phiếu chi tiết, `segmentBreakdown` đầy đủ (kèm điểm PM/TL/Head), `roleSummaries`, `multiSourceEvaluators`.
- Người xem là chính chủ: `segmentBreakdown` được làm sạch (PM/TL/Head/điểm segment = null) (`:195-206`); mentor (không phải Head/HRBP/chính chủ): không có `segmentBreakdown`.
- `calibrations` trả về nếu người xem là Head hoặc HRBP (kể cả xem chính mình); người khác: rỗng.
- Làm sạch điểm nguồn/raw: nếu người xem không phải Head/HRBP thì `PmScore/TlScore/HeadScore/MentorScore/RawPerformance/RawPotential/RawBox = null` (`:~235-248`).
- `canReviewOrApprove = IsHead && !isOwn && cycle.Status==Reviewing && result.Status!=Approved`; `canCalibrate = canReviewOrApprove && RawBox != null` (không hiệu chỉnh khi thiếu dữ liệu) (`:224-225`).
- Dữ liệu quan sát: các kỳ Q1–Q3/2026 đều `Closed`; `canCalibrate`/`canReviewOrApprove` đều false ở mọi lần quan sát.

### 4. Chức năng
| Chức năng | Ai | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|
| Xem điểm, 9-Box, nhận xét | Người xem hợp lệ | – | – | `GET /employees/{id}/tracking` | [A] |
| Xem phiếu/điểm chi tiết từng nguồn | HRBP, Head | không phải của mình | – | cùng API | [A] |
| Hiệu chỉnh điểm | Head | `canCalibrate`; Performance và Potential 1–5 (bước 0.05); lý do 20–2000 ký tự | Lưu hiệu chỉnh, ghi lịch sử, đổi ô; toast "Đã lưu hiệu chỉnh." | `POST /results/{id}/calibrate` (`If-Match`) | [D] |
| Lưu nhận xét tổng hợp | Head | `canReviewOrApprove`; 10–2000 ký tự | toast "Đã lưu nhận xét tổng hợp." | `POST /results/{id}/review` | [D] |
| Phê duyệt kết quả | Head | `canReviewOrApprove` và nhận xét đã lưu ≥10 ký tự | khóa kết quả + snapshot; toast "Đã phê duyệt kết quả." | `POST /results/{id}/approve` | [D] |
| Mở IDP liên kết | người xem | kết quả có `developmentPlanId` | `/plans/:id` | – | [A] |

Sau thao tác thành công: làm mới danh sách rà soát của kỳ (`refreshReview`), vô hiệu hóa cache `employee-tracking`, gọi `onCalibrated`. Lỗi 412 (xung đột phiên bản) tự tải lại dữ liệu.

### 5. Điều hướng
Từ EMP-02.T2, từ màn rà soát (nhúng). Đi tới IDP liên kết. Sau phê duyệt ở lại cùng màn (dữ liệu làm mới).

### 6. Tab
Không có tab riêng (thuộc EMP-02.T2).

### 7. Popup / form
#### EMP-03.M1 – Hộp xác nhận "Phê duyệt kết quả của {tên}?"
- Mở từ nút "Phê duyệt kết quả" (bị khóa nếu chưa có nhận xét đã lưu ≥10 ký tự; tooltip "Lưu nhận xét tổng hợp (≥10 ký tự) trước khi phê duyệt").
- Nội dung: "Kết quả sẽ được khóa và chụp snapshot sau khi phê duyệt." Nút "Phê duyệt".
- Kết quả: gọi `POST /results/{id}/approve`; thành công làm mới.

#### Form nội tuyến (không phải popup)
- "Hiệu chỉnh (Calibration)": ô Performance, Potential (số, 1–5, bước 0.05; bắt buộc); nhãn "Ô sau hiệu chỉnh" tính trực tiếp; "Lý do hiệu chỉnh (20 – 2000 ký tự)" bắt buộc; nút "Đặt lại", "Lưu hiệu chỉnh". BE kiểm lại: hiệu suất/tiềm năng 1–5, lý do 20–2000, chỉ Head, kỳ phải `Reviewing` (`ResultService.cs:~268-290`).
- "Nhận xét tổng hợp & Phê duyệt": một ô văn bản "Nhận xét tổng hợp hiển thị sau khi công bố (10 – 2000 ký tự)"; nút "Lưu nhận xét", "Phê duyệt kết quả".

### 8. Khác biệt giữa các role
Xem bảng EMP-02 mục 8. Thêm: chỉ Head có form; HRBP chỉ xem (không có nút nào, kể cả khi kỳ `Approved` – việc công bố ở màn kỳ).

### 9. Quan sát UI/UX
- EMP-OBS-22: Cùng một khối hiển thị cho chính chủ (xem điểm của mình) và cho Head (rà soát, hiệu chỉnh, phê duyệt) – mục đích khác nhau nhưng dùng chung một component dài, ẩn/hiện bằng cờ BE.
- EMP-OBS-23: Kết quả tổng hợp thể hiện hai cách (ô số + ma trận 3×3 + pill) cho cùng một Ô; Ô xem trước ở FE tự tính bằng ngưỡng 2.5/3.75 trong khi Ô thật do BE tính khi lưu (không có cảnh báo nếu hai bên lệch). `EmployeeTrackingView.tsx:35-39,606-609`.
- EMP-OBS-24: Nhận xét tổng hợp vừa hiển thị cho người được đánh giá sau công bố vừa được Head nhập ở đây; ô chỉ có một bản, không phân biệt nội dung gửi nhân viên với nội dung nội bộ.
- EMP-OBS-25: Với kết quả "thiếu dữ liệu" Head không hiệu chỉnh được (form ẩn do `RawBox == null`) và không có hướng dẫn hành động tiếp ngoài cảnh báo; nút phê duyệt vẫn hiện nếu nhận xét đủ dài.
- EMP-OBS-26: Thuật ngữ kỹ thuật lộ ra: "Calibration", "Performance/Potential", "Segment", "Allocation", "scoringVersion" (ẩn), "Ô n", "Độ phủ Perf". `EmployeeTrackingView.tsx:671-752,790-810`.

### 10. Chưa xác minh
- Toàn bộ hành vi form Hiệu chỉnh/Nhận xét/Phê duyệt (cần kỳ `Reviewing` và thao tác ghi bị cấm): [E] chỉ đọc code.
- Hiển thị cảnh báo "người đánh giá kiêm nhiều nguồn" (cần dữ liệu có breakdown JSON tương ứng): chưa đối chiếu.
