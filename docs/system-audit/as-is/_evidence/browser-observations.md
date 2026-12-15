# Browser observations (AS-IS) — PeopleCore
Sinh tự động từ JSON thô `_evidence/crawl/<role>.json` bằng Playwright (1440x900, chỉ đọc; mọi request ghi bị chặn ở trình duyệt). Ngày: 2026-12-15.

## Thống kê
- Role đã duyệt: 17
- Lượt mở route bằng browser: 562 (trong đó hiển thị ForbiddenPage: 152)
- Lượt chuyển tab/sub-tab: 408
- Modal/drawer đã mở rồi đóng: 88
- Ảnh: 1109 file png
- Chưa duyệt được: không có route lỗi script.

# Role: sysadmin — Võ Thanh Bình (Quản trị hệ thống, Senior)
- rolesMask=9; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":true,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":0}
- Header: tên="Võ Thanh Bình", role badge="SysAdmin", brand phụ="System Admin"
- Menu avatar: Võ Thanh Bình SysAdmin sysadmin@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/sysadmin/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/sysadmin/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (sysadmin)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| QUẢN TRỊ HỆ THỐNG (mở) | Tài khoản & Phân quyền | /accounts |  |  |
| QUẢN TRỊ HỆ THỐNG (mở) | Nhật ký hệ thống | /audit-logs |  |  |

## Tổng hợp route (sysadmin)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Bảng điều khiển Quản trị hệ thống |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | mở được | Quản lý Tài khoản & Phân quyền |  |  |  |
| `/audit-logs` (audit-logs) | mở được | Nhật ký hệ thống |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá |  |  |  |
| `/my/results` (my-results) | mở được | TB Võ Thanh Bình (DEV8-000) | 5 |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) |  |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__self) | mở được | TB Võ Thanh Bình (DEV8-000) | 5 |  |  |
| `/employees/ae950125-0f4a-4c73-8160-8a0328f9298b` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | mở được |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | mở được |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/mentor-assignments/:id; 403 GET /api/v1/goals/:id |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id; 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id; 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Bảng điều khiển Quản trị hệ thống |  | / |  |

## Chi tiết route (sysadmin)

### [sysadmin] `/` — static — dashboard
- Ảnh: screenshots/sysadmin/dashboard.png
- Tiêu đề h1: Bảng điều khiển Quản trị hệ thống | h2: Tài khoản & Phân quyền; Nhật ký hệ thống (Audit Logs)
- Mô tả/nội dung đầu: Bảng điều khiển Quản trị hệ thống Quản lý tài khoản, phân quyền vai trò và theo dõi nhật ký bảo mật. Nhật ký hệ thống Quản lý tài khoản Tổng tài khoản 60 Tài khoản trong hệ thống Đang hoạt động 58 Tài khoản được phép đăn
- Nút: Nhật ký hệ thống / Quản lý tài khoản
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhật ký hệ thống / Quản lý tài khoản
- Click-through: {"via":"first-content-link","href":"/accounts","to":"/accounts"}

### [sysadmin] `/employees` — static — employees
- Ảnh: screenshots/sysadmin/employees.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/accounts` — static — accounts
- Ảnh: screenshots/sysadmin/accounts.png
- Tiêu đề h1: Quản lý Tài khoản & Phân quyền
- Mô tả/nội dung đầu: / Quản trị hệ thống / Tài khoản & Phân quyền Quản lý Tài khoản & Phân quyền Cấp tài khoản đăng nhập, phân quyền vai trò và đặt lại mật khẩu tạm thời. Cấp tài khoản Vai trò Tất cả Trạng thái Tất cả Mật khẩu Tất cả Đặt lại
- Nút: Cấp tài khoản / Đặt lại(disabled) / Phân quyền / Hành động cho Võ Thanh Bình / Hành động cho Trần Quốc Bảo / Hành động cho Lê Hoàng Nam / Hành động cho Phạm Minh Châu / Hành động cho Hồ Thảo Nguyên / Hành động cho Nguyễn Đức Anh / Hành động cho Đỗ Quỳnh Trang / Hành động cho Phan Tuấn Vũ / Hành động cho Đặng Ngọc Hà / Hành động cho Trịnh Việt Khang / Hành động cho Vũ Thành Công / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Bùi Hải Đăng / Hành động cho Ngô Thanh Tùng / Hành động cho Mai Thùy Dương / Hành động cho Lý Gia Phúc / Hành động cho Võ Đình Khôi
- Bộ lọc/điều khiển: ô "Tìm theo họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò | Trạng thái | Mật khẩu | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: TB Võ Thanh Bình sysadmin@dev8.example.test \| Quản trị hệ thống Nhân viên \| Hoạt động \| — \| Phân quyền
- Phân trang: 1 2 3
- Scroll trang: không
- Modal/Drawer "Cấp tài khoản": tiêu đề "Cấp tài khoản đăng nhập"; field [Nhân sự, Mật khẩu tạm thời (12-128 ký tự), Vai trò]; nút [Close, Hủy, Tạo tài khoản]; ảnh screenshots/sysadmin/accounts__modal-cap-tai-khoan.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Phân quyền": tiêu đề "Cập nhật vai trò — Võ Thanh Bình"; field [Vai trò hệ thống]; nút [Close, Hủy, Lưu thay đổi]; ảnh screenshots/sysadmin/accounts__modal-phan-quyen.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho Võ Thanh Bình / Hành động cho Trần Quốc Bảo / Hành động cho Lê Hoàng Nam / Hành động cho Phạm Minh Châu / Hành động cho Hồ Thảo Nguyên / Hành động cho Nguyễn Đức Anh / Hành động cho Đỗ Quỳnh Trang / Hành động cho Phan Tuấn Vũ / Hành động cho Đặng Ngọc Hà / Hành động cho Trịnh Việt Khang / Hành động cho Vũ Thành Công / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Bùi Hải Đăng / Hành động cho Ngô Thanh Tùng / Hành động cho Mai Thùy Dương / Hành động cho Lý Gia Phúc / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh / Hành động cho Huỳnh Quốc Huy / Hành động cho Phạm Yến Nhi
- Click-through: {"via":"click-first-row","href":null,"to":"/accounts","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [sysadmin] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/sysadmin/audit-logs.png
- Tiêu đề h1: Nhật ký hệ thống
- Mô tả/nội dung đầu: / Quản trị hệ thống / Nhật ký hệ thống Nhật ký hệ thống Theo dõi thao tác phân quyền, tài khoản và thay đổi nghiệp vụ quan trọng. Nhóm đối tượng Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo người thực hiện, lý do..."; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [sysadmin] `/projects` — static — projects
- Ảnh: screenshots/sysadmin/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [sysadmin] `/mentoring` — static — mentoring
- Ảnh: screenshots/sysadmin/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu.
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ p ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi c
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [sysadmin] `/goals` — static — goals
- Ảnh: screenshots/sysadmin/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/sysadmin/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/sysadmin/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/sysadmin/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/sysadmin/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/sysadmin/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [sysadmin] `/cycles` — static — cycles
- Ảnh: screenshots/sysadmin/cycles.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/tasks` — static — tasks
- Ảnh: screenshots/sysadmin/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ.
- Scroll trang: không

### [sysadmin] `/my/results` — static — my-results
- Ảnh: screenshots/sysadmin/my-results.png
- Tiêu đề h1: TB Võ Thanh Bình (DEV8-000)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/sysadmin/my-results__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/sysadmin/my-results__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/sysadmin/my-results__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/sysadmin/my-results__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào.  ; th-state: Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, b ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa ; th-state: Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính n
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/sysadmin/my-results__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự c ; th-state: Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng c ; th-state: Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại m
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [sysadmin] `/plans` — static — plans
- Ảnh: screenshots/sysadmin/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Năm 2026 Kỳ đánh giá Tất cả Q1 Q2 Q3 Q4 Trạng thái IDP Ô 9-Box Nhân sự Kế hoạch phát triển Ô 9-Box Hạn hoàn thành Tr
- Bộ lọc/điều khiển: ô "Tìm tiêu đề IDP, nhân sự, Mentor..."; select ""=2026; select "Trạng thái IDP"=-; select "Ô 9-Box"=-; segmented[Tất cả*,Q1,Q2,Q3,Q4]
- Bảng 1: cột [Nhân sự | Kế hoạch phát triển | Ô 9-Box | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: Nhân sự Kế hoạch phát triển Ô 9-Box Hạn hoàn thành Trạng thái Thao tác Chưa có dữ liệu. ; th-state: Chưa có dữ liệu. ; anticon: 
- Scroll trang: không

### [sysadmin] `/my/history` — static — my-history
- Ảnh: screenshots/sysadmin/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [sysadmin] `/reports` — static — reports
- Ảnh: screenshots/sysadmin/reports.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail — employees-ID__self
- Ảnh: screenshots/sysadmin/employees-ID__self.png
- Tiêu đề h1: TB Võ Thanh Bình (DEV8-000)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/sysadmin/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/sysadmin/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/sysadmin/employees-ID__self__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/sysadmin/employees-ID__self__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào.  ; th-state: Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, b ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa ; th-state: Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính n
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/sysadmin/employees-ID__self__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự c ; th-state: Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng c ; th-state: Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại m
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [sysadmin] `/employees/ae950125-0f4a-4c73-8160-8a0328f9298b` — detail-xscope — employees-ID__other
- Ảnh: screenshots/sysadmin/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/ae950125-0f4a-4c73-8160-8a0328f9298b/tracking
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [sysadmin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/sysadmin/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/sysadmin/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/sysadmin/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/sysadmin/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/sysadmin/projects-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [sysadmin] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/sysadmin/mentoring-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [sysadmin] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/sysadmin/goals-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389 ; 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [sysadmin] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/sysadmin/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [sysadmin] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/sysadmin/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69 ; 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712

### [sysadmin] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/sysadmin/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712 ; 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3

### [sysadmin] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/sysadmin/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [sysadmin] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/sysadmin/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Bảng điều khiển Quản trị hệ thống | h2: Tài khoản & Phân quyền; Nhật ký hệ thống (Audit Logs)
- Mô tả/nội dung đầu: Bảng điều khiển Quản trị hệ thống Quản lý tài khoản, phân quyền vai trò và theo dõi nhật ký bảo mật. Nhật ký hệ thống Quản lý tài khoản Tổng tài khoản 60 Tài khoản trong hệ thống Đang hoạt động 58 Tài khoản được phép đăn
- Nút: Nhật ký hệ thống / Quản lý tài khoản
- Scroll trang: không

## Đối chiếu API GET (sysadmin)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 200 | 60 |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 200 | 60 |
| /audit-logs?pageSize=5 | 200 | 1247 |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 0 |
| /goals?pageSize=5 | 200 | 0 |
| /development-plans?pageSize=5 | 200 | 0 |
| /mentor-assignments?pageSize=5 | 200 | 0 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 0 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 0 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/ae950125… | 403 | object |

# Role: hrbp1 — Phạm Minh Châu (HR Business Partner, Senior)
- rolesMask=3; capabilities(login)={"isEmployee":true,"isHrbp":true,"isHead":false,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":0}
- Header: tên="Phạm Minh Châu", role badge="HRBP", brand phụ="HR Operations"
- Menu avatar: Phạm Minh Châu HRBP hrbp1@dev8.example.test | Hồ sơ cá nhân | Tài khoản & Phân quyền | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/hrbp1/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/hrbp1/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (hrbp1)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| QUẢN LÝ NHÂN SỰ (mở) | Nhân sự | /employees |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Tài khoản | /accounts |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Dự án | /projects |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Kỳ đánh giá | /cycles |  |  |
| PHÁT TRIỂN (mở) | Báo cáo nhân tài | /reports |  |  |

## Tổng hợp route (hrbp1)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Tổng quan |  |  |  |
| `/employees` (employees) | mở được | Quản lý nhân sự |  |  |  |
| `/accounts` (accounts) | mở được | Quản lý Tài khoản & Phân quyền |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án | 2 |  |  |
| `/mentoring` (mentoring) | mở được | Mentoring | 2 |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | mở được | Kỳ đánh giá nhân sự |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | mở được | Báo cáo Nhân tài & Độ phủ Đánh giá |  |  |  |
| `/employees/4f994caa-3205-44ef-b3b1-0e51e82378f8` (employees-ID__self) | mở được | MC Phạm Minh Châu (DEV8-003) | 5 |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được | TB Võ Thanh Bình (DEV8-000) | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` (cycles-q4-setup) | mở được |  |  |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` (cycles-q4-progress) | mở được |  |  |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` (cycles-q4-results) | mở được |  |  |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` (cycles-q4-nine-box) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` (cycles-q2-setup) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` (cycles-q2-progress) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` (cycles-q2-results) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` (cycles-q2-nine-box) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` (cycles-q1-setup) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` (cycles-q1-progress) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` (cycles-q1-results) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` (cycles-q1-nine-box) | mở được |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được |  |  |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__own) | mở được |  |  |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__own) | mở được | Code review & dẫn dắt buổi review kỹ thu | 2 |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Playwright – k |  |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | mở được |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Tổng quan |  | / |  |

## Chi tiết route (hrbp1)

### [hrbp1] `/` — static — dashboard
- Ảnh: screenshots/hrbp1/dashboard.png
- Tiêu đề h1: Tổng quan | h2: Quy trình kỳ đánh giá DEV8 · Q4/2026; Phân bổ nhân sự theo dự án; Tình trạng Mentoring; Công việc cần xử lý
- Mô tả/nội dung đầu: Tổng quan Điều phối nhân sự và vận hành các quy trình đánh giá trong BU. DEV8 · Q4/2026 Tổng nhân sự 58 Dự án đang hoạt động 6 Mentor 15 Mentee 48 Quy trình kỳ đánh giá DEV8 · Q4/2026 01/10/2026 – 31/12/2026 Bản nháp 1 C
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/employees","to":"/employees"}

### [hrbp1] `/employees` — static — employees
- Ảnh: screenshots/hrbp1/employees.png
- Tiêu đề h1: Quản lý nhân sự
- Mô tả/nội dung đầu: / Nhân sự / Quản lý nhân sự Quản lý nhân sự Quản lý hồ sơ, cấp bậc và trạng thái làm việc của nhân sự trong BU. Thêm nhân sự Dự án Tất cả Cấp bậc Tất cả Trạng thái Tất cả Đặt lại
- Nút: Thêm nhân sự / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo mã, họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Modal/Drawer "Thêm nhân sự": tiêu đề "Thêm nhân sự mới"; field [Mã nhân viên, Họ và tên, Email, Chức danh, Cấp bậc, Ngày vào làm, Kỹ năng kỹ thuật (Technical), Ngoại ngữ, Kỹ năng khác (Other), Chứng chỉ (Certificate)]; nút [Close, Hủy, Tạo nhân sự]; ảnh screenshots/hrbp1/employees__modal-them-nhan-su.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","to":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp1] `/accounts` — static — accounts
- Ảnh: screenshots/hrbp1/accounts.png
- Tiêu đề h1: Quản lý Tài khoản & Phân quyền
- Mô tả/nội dung đầu: / Quản trị hệ thống / Tài khoản & Phân quyền Quản lý Tài khoản & Phân quyền Cấp tài khoản đăng nhập, phân quyền vai trò và đặt lại mật khẩu tạm thời. Cấp tài khoản Vai trò Tất cả Trạng thái Tất cả Mật khẩu Tất cả Đặt lại
- Nút: Cấp tài khoản / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Modal/Drawer "Cấp tài khoản": tiêu đề "Cấp tài khoản đăng nhập"; field [Nhân sự, Mật khẩu tạm thời (12-128 ký tự), Vai trò]; nút [Close, Hủy, Tạo tài khoản]; ảnh screenshots/hrbp1/accounts__modal-cap-tai-khoan.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp1] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/hrbp1/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [hrbp1] `/projects` — static — projects
- Ảnh: screenshots/hrbp1/projects.png
- Tiêu đề h1: Dự án
- Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý dự án Trưởng nhóm kỹ thuật Bắt đầu 
- Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
- Nút: Tạo dự án / Đặt lại(disabled) / Hành động cho Banking Gateway / Hành động cho E-commerce Platform / Hành động cho Data Integration Hub / Hành động cho Document Workflow / Hành động cho ERP Portal / Hành động cho Smart Learning / Hành động cho Manufacturing Dashboard / Hành động cho Customer Support Platform
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=10
- Bảng 1: cột [Dự án | Quản lý dự án | Trưởng nhóm kỹ thuật | Bắt đầu | Kết thúc | Nhân sự | Trạng thái | Thao tác]; 8 dòng hiển thị; cột sort=7; mẫu: Banking Gateway Khách hàng \| Phan Tuấn Vũ \| Bùi Hải Đăng \| 05/01/2026 \| Chưa xác định \| 15 \| Đang thực hiện \| Xem
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Danh sách dự án
  - Tab "Danh sách dự án": URL /projects?search=an → /projects?search=an (URL KHÔNG đổi); ảnh screenshots/hrbp1/projects__tab-danh-sach-du-an.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại
    - Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
    - Nút: Tạo dự án / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."=an; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo dự án": tiêu đề "Tạo dự án mới", field [Mã dự án, Tên dự án, Loại dự án, Mô tả, Ngày bắt đầu, Ngày kết thúc dự kiến (tùy chọn)], nút [Close, Hủy, Đồng ý]; ảnh screenshots/hrbp1/projects__tab-danh-sach-du-an__modal-tao-du-an.png
    - Nút "Đặt lại": /projects
  - Tab "Phân bổ nhân sự": URL /projects?search=an → /projects?tab=allocations; ảnh screenshots/hrbp1/projects__tab-phan-bo-nhan-su.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Dự án / Phân bổ nhân sự Phân bổ nhân sự Theo dõi kế hoạch và phân bổ nhân sự theo từng dự án trong BU. Thêm phân bổ Danh sách dự án Phân bổ nhân sự Dự án Banking Gateway Vai trò Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Danh sách dự án / Phân bổ nhân sự [mặc định]
    - Nút: Thêm phân bổ / Đặt lại(disabled)
    - Bộ lọc/điều khiển: select ""=Banking Gateway; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Thêm phân bổ": tiêu đề "Phân công nhân sự vào dự án", field [Nhân sự, Vai trò, Tỷ lệ phân bổ (Allocation %, 1–100), Từ ngày, Đến ngày (tùy chọn)], nút [Close, Increase Value, Decrease Value, Hủy, Phân công]; ảnh screenshots/hrbp1/projects__tab-phan-bo-nhan-su__modal-them-phan-bo.png
- Modal/Drawer "Tạo dự án": tiêu đề "Tạo dự án mới"; field [Mã dự án, Tên dự án, Loại dự án, Mô tả, Ngày bắt đầu, Ngày kết thúc dự kiến (tùy chọn)]; nút [Close, Hủy, Đồng ý]; ảnh screenshots/hrbp1/projects__modal-tao-du-an.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho Banking Gateway / Hành động cho E-commerce Platform / Hành động cho Data Integration Hub / Hành động cho Document Workflow / Hành động cho ERP Portal / Hành động cho Smart Learning / Hành động cho Manufacturing Dashboard / Hành động cho Customer Support Platform
- Click-through: {"via":"link-in-first-row","href":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","to":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp1] `/mentoring` — static — mentoring
- Ảnh: screenshots/hrbp1/mentoring.png
- Tiêu đề h1: Mentoring
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Đăng ký Mentor Phân công Mentee Mentor (0) Nhân sự chưa có Mentor Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại
- Tab: Mentor (0) [mặc định] / Nhân sự chưa có Mentor
- Nút: Đăng ký Mentor / Phân công Mentee / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mentor (0)
  - Tab "Mentor (0)": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/hrbp1/mentoring__tab-mentor-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Đăng ký Mentor Phân công Mentee Mentor (15) Nhân sự chưa có Mentor (10) Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Mentor (15) [mặc định] / Nhân sự chưa có Mentor (10)
    - Nút: Đăng ký Mentor / Phân công Mentee / Đặt lại / Xem chi tiết / Hành động cho Nguyễn Đức Anh / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Huỳnh Quốc Huy / Hành động cho Đỗ Quỳnh Trang / Hành động cho Vũ Thành Công / Hành động cho Phan Tuấn Vũ / Hành động cho Ngô Thanh Tùng / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh / Hành động cho Phạm Yến Nhi / Hành động cho Đặng Ngọc Hà
    - Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."=an; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Mentor | Lĩnh vực hướng dẫn | Chuyên môn | Số Mentee | Trạng thái | Thao tác]; 11 dòng hiển thị; cột sort=5; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án · Senior \| Quản trị dự án \| Quản lý dự án \| 5/5 \| Đang hoạt động \| Xem chi tiết
    - Phân trang: 1
    - Scroll trang: không
    - Modal "Phân công Mentee": tiêu đề "Phân công Mentee", field [Mentor, Mentee, Từ ngày, Đến ngày (tùy chọn), Mục tiêu hướng dẫn], nút [Close, Hủy, Phân công]; ảnh screenshots/hrbp1/mentoring__tab-mentor-0__modal-phan-cong-mentee.png
    - Nút "Đặt lại": không mở gì
    - Modal "Xem chi tiết": tiêu đề "ĐA Nguyễn Đức Anh Quản lý dự án · Senior", field [], nút [Close, Sửa hồ sơ, Đã đầy slot]; ảnh screenshots/hrbp1/mentoring__tab-mentor-0__modal-xem-chi-tiet.png
    - Sub-tab "Mentor (15)": URL /mentoring; ảnh screenshots/hrbp1/mentoring__tab-mentor-0__mentor-15.png; / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướn
    - Sub-tab "Nhân sự chưa có Mentor (10)": URL /mentoring; ảnh screenshots/hrbp1/mentoring__tab-mentor-0__nhan-su-chua-co-mentor-10.png; / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướn
  - Tab "Nhân sự chưa có Mentor": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/hrbp1/mentoring__tab-nhan-su-chua-co-mentor.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Đăng ký Mentor Phân công Mentee Mentor (15) Nhân sự chưa có Mentor (10) Đặt lại Nhân sự Chức danh Cấp bậc Thao tá
    - Tab: Mentor (15) / Nhân sự chưa có Mentor (10) [mặc định]
    - Nút: Đăng ký Mentor / Phân công Mentee / Đặt lại(disabled) / Phân công Mentor
    - Bộ lọc/điều khiển: ô "Tìm theo tên, chức danh..."; select ""=20
    - Bảng 1: cột [Nhân sự | Chức danh | Cấp bậc | Thao tác]; 10 dòng hiển thị; cột sort=3; mẫu: LP Phạm Lê Phương Kỹ sư Frontend · Middle \| Kỹ sư Frontend \| Middle \| Phân công Mentor
    - Phân trang: 1
    - Scroll trang: không
    - Modal "Phân công Mentee": tiêu đề "Phân công Mentee", field [Mentor, Mentee, Từ ngày, Đến ngày (tùy chọn), Mục tiêu hướng dẫn], nút [Close, Hủy, Phân công]; ảnh screenshots/hrbp1/mentoring__tab-nhan-su-chua-co-mentor__modal-phan-cong-mentee.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Modal "Phân công Mentor": tiêu đề "Phân công Mentee", field [Mentor, Mentee, Từ ngày, Đến ngày (tùy chọn), Mục tiêu hướng dẫn], nút [Close, Hủy, Phân công]; ảnh screenshots/hrbp1/mentoring__tab-nhan-su-chua-co-mentor__modal-phan-cong-mentor.png
    - Sub-tab "Mentor (15)": URL /mentoring; ảnh screenshots/hrbp1/mentoring__tab-nhan-su-chua-co-mentor__mentor-15.png; / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướn
    - Sub-tab "Nhân sự chưa có Mentor (10)": URL /mentoring; ảnh screenshots/hrbp1/mentoring__tab-nhan-su-chua-co-mentor__nhan-su-chua-co-mentor-10.png; / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướn
- Modal/Drawer "Phân công Mentee": tiêu đề "Phân công Mentee"; field [Mentor, Mentee, Từ ngày, Đến ngày (tùy chọn), Mục tiêu hướng dẫn]; nút [Close, Hủy, Phân công]; ảnh screenshots/hrbp1/mentoring__modal-phan-cong-mentee.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Đăng ký Mentor
- Click-through: {"via":"click-first-row","href":null,"to":"/mentoring","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp1] `/goals` — static — goals
- Ảnh: screenshots/hrbp1/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (20) Trạng thái Tất cả Loại nă
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (20)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát tr ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/hrbp1/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hrbp1/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Mục tiêu được giao (0)": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content
  - Tab "Mục tiêu được giao (20)": URL /goals → /goals?tab=assigned; ảnh screenshots/hrbp1/goals__tab-muc-tieu-duoc-giao-20.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (20) Trạng thái Tất cả Loại nă
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (20) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: 1 \| HA Nguyễn Hoài An \| Điều phối review mô-đun đối soát Mục tiêu phát tri \| Code review & dẫn dắt buổi review kỹ thu
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hrbp1/goals__tab-muc-tieu-duoc-giao-20__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hrbp1/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp1] `/cycles` — static — cycles
- Ảnh: screenshots/hrbp1/cycles.png
- Tiêu đề h1: Kỳ đánh giá nhân sự
- Mô tả/nội dung đầu: / Đánh giá nhân sự / Kỳ đánh giá Kỳ đánh giá nhân sự Quản lý các kỳ đánh giá, theo dõi tiến độ và kết quả đánh giá của toàn BU. Tạo kỳ đánh giá Trạng thái Tất cả Đặt lại
- Nút: Tạo kỳ đánh giá / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên kỳ đánh giá..."; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Modal/Drawer "Tạo kỳ đánh giá": tiêu đề "Tạo kỳ đánh giá mới"; field [Tên kỳ đánh giá, Khoảng thời gian quan sát, Khoảng thời gian nộp phiếu đánh giá]; nút [Close, Hủy, Đồng ý]; ảnh screenshots/hrbp1/cycles__modal-tao-ky-danh-gia.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp1] `/tasks` — static — tasks
- Ảnh: screenshots/hrbp1/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Năm 2026 Kỳ đánh giá Q1 Q2 Q3 Q4 Kỳ đánh giá Q3/2026 Thời gian đánh giá: 01/07/2026 – 30/09/2026 \| Hạn nộp: 12/10/2026 Đã kết thúc Nhân sự cần đánh giá
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Bộ lọc/điều khiển: select ""=2026; segmented[Q1,Q2,Q3*,Q4]
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; ant-empty-image: Trống ; ant-empty-description: Bạn không có nhân sự nào cần đánh giá trong kỳ này.
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks → /tasks (URL KHÔNG đổi); ảnh screenshots/hrbp1/tasks__tab-nhan-su-can-danh-gia-0.png
    - Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Năm 2026 Kỳ đánh giá Q1 Q2 Q3 Q4 Kỳ đánh giá Q3/2026 Thời gian đánh giá: 01/07/2026 – 30/09/2026 \| Hạn nộp: 12/10/2026 Đã kết thúc Nhân sự cần đánh giá
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Bộ lọc/điều khiển: select ""=2026; segmented[Q1,Q2,Q3*,Q4]
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; ant-empty-image: Trống ; ant-empty-description: Bạn không có nhân sự nào cần đánh giá trong kỳ này.
    - Scroll trang: không
  - Tab "Tự đánh giá (0)": URL /tasks → /tasks?tab=self; ảnh screenshots/hrbp1/tasks__tab-tu-danh-gia-0.png
    - Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Năm 2026 Kỳ đánh giá Q1 Q2 Q3 Q4 Kỳ đánh giá Q3/2026 Thời gian đánh giá: 01/07/2026 – 30/09/2026 \| Hạn nộp: 12/10/2026 Đã kết thúc Nhân sự cần đánh giá
    - Tab: Nhân sự cần đánh giá (0) / Tự đánh giá (0) [mặc định]
    - Bộ lọc/điều khiển: select ""=2026; segmented[Q1,Q2,Q3*,Q4]
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa có phiếu tự đánh giá trong kỳ này. ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa có phiếu tự đánh giá trong kỳ này.
    - Scroll trang: không

### [hrbp1] `/my/results` — static — my-results
- Ảnh: screenshots/hrbp1/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/plans` — static — plans
- Ảnh: screenshots/hrbp1/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/hrbp1/plans__tab-ke-hoach-cua-nhan-su-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (21) Kế hoạch của tôi (0) Năm 2026 Kỳ
    - Tab: Kế hoạch của nhân sự (21) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Kế hoạch phát triển | Mentor | Số năng lực | Tiến độ | Hạn hoàn thành | Ô 9-Box | Trạng thái | Thao tác]; 20 dòng hiển thị; cột sort=8; mẫu: QM Trần Quang Minh \| Q3 · Thiết kế phân quyền (RBAC) & code review \| Vũ Thành Công \| 1 \| 0% \| 25/11/2026 \| Ô 8 \| 
    - Phân trang: 1 2
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Kế hoạch của nhân sự (21)": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/hrbp1/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (30) Kế hoạch của tôi (0) Năm 2026 Kỳ
    - Tab: Kế hoạch của nhân sự (30) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Kế hoạch phát triển | Mentor | Số năng lực | Tiến độ | Hạn hoàn thành | Ô 9-Box | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=7
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kế hoạch phát triển Mentor Số năng lực Tiến độ Hạn hoàn thành Ô 9-Box Trạng thái Thao tác Bạn chưa có kế hoạc ; th-state: Bạn chưa có kế hoạch phát triển cá nhân nào. Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Sub-tab "Kế hoạch của nhân sự (30)": URL /plans?tab=team; ảnh screenshots/hrbp1/plans__tab-ke-hoach-cua-toi-0__ke-hoach-cua-nhan-su-30.png; / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp1] `/my/history` — static — my-history
- Ảnh: screenshots/hrbp1/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/reports` — static — reports
- Ảnh: screenshots/hrbp1/reports.png
- Tiêu đề h1: Báo cáo Nhân tài & Độ phủ Đánh giá
- Mô tả/nội dung đầu: / Báo cáo / Báo cáo nhân tài Báo cáo Nhân tài & Độ phủ Đánh giá Tổng hợp phân bổ 9-Box, độ phủ theo nguồn đánh giá và điểm trung bình theo cấp bậc. Kỳ đánh giá Chọn kỳ đánh giá Cấp bậc Tất cả Dự án Tất cả Đặt lại Chọn mộ
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: select "Chọn kỳ đánh giá"=-; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: ant-alert: Chọn một kỳ đánh giá để xem báo cáo.
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp1] `/employees/4f994caa-3205-44ef-b3b1-0e51e82378f8` — detail — employees-ID__self
- Ảnh: screenshots/hrbp1/employees-ID__self.png
- Tiêu đề h1: MC Phạm Minh Châu (DEV8-003)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân MC Phạm Minh Châu (DEV8-003) HR Business Partner · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 → /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân MC Phạm Minh Châu (DEV8-003) HR Business Partner · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 → /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân MC Phạm Minh Châu (DEV8-003) HR Business Partner · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 → /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__self__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân MC Phạm Minh Châu (DEV8-003) HR Business Partner · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 → /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__self__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân MC Phạm Minh Châu (DEV8-003) HR Business Partner · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Phạm Minh Châu chưa có kế hoạch phát triển (IDP) nào. ; th-state: Phạm Minh Châu chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố,  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Phạm Minh Châu chưa có mục tiêu phát triển nào. Chư ; th-state: Phạm Minh Châu chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính 
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 → /employees/4f994caa-3205-44ef-b3b1-0e51e82378f8 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__self__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân MC Phạm Minh Châu (DEV8-003) HR Business Partner · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Phạm Minh Châu chưa được phân công vào dự án nào. Nhân sự  ; th-state: Phạm Minh Châu chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/T ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Phạm Minh Châu chưa có quan hệ Mentoring nào (chưa có Mentor, cũng  ; th-state: Phạm Minh Châu chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại 
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp1] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/hrbp1/employees-ID__other.png
- Tiêu đề h1: TB Võ Thanh Bình (DEV8-000)
- Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Danh sách nhân sự
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__other__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__other__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__other__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__other__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào.  ; th-state: Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, b ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa ; th-state: Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính n
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp1/employees-ID__other__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Danh sách nhân sự
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự c ; th-state: Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng c ; th-state: Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại m
    - Scroll trang: không (content có scroll nội bộ)

### [hrbp1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` — detail — cycles-q4-setup
- Ảnh: screenshots/hrbp1/cycles-q4-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` — detail — cycles-q4-progress
- Ảnh: screenshots/hrbp1/cycles-q4-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` — detail — cycles-q4-results
- Ảnh: screenshots/hrbp1/cycles-q4-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` — detail — cycles-q4-nine-box
- Ảnh: screenshots/hrbp1/cycles-q4-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/hrbp1/cycles-q3-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/hrbp1/cycles-q3-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/hrbp1/cycles-q3-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/hrbp1/cycles-q3-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` — detail — cycles-q2-setup
- Ảnh: screenshots/hrbp1/cycles-q2-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` — detail — cycles-q2-progress
- Ảnh: screenshots/hrbp1/cycles-q2-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` — detail — cycles-q2-results
- Ảnh: screenshots/hrbp1/cycles-q2-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` — detail — cycles-q2-nine-box
- Ảnh: screenshots/hrbp1/cycles-q2-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` — detail — cycles-q1-setup
- Ảnh: screenshots/hrbp1/cycles-q1-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` — detail — cycles-q1-progress
- Ảnh: screenshots/hrbp1/cycles-q1-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` — detail — cycles-q1-results
- Ảnh: screenshots/hrbp1/cycles-q1-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` — detail — cycles-q1-nine-box
- Ảnh: screenshots/hrbp1/cycles-q1-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/hrbp1/projects-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail — mentoring-ID__own
- Ảnh: screenshots/hrbp1/mentoring-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail — goals-ID__own
- Ảnh: screenshots/hrbp1/goals-ID__own.png
- Tiêu đề h1: Code review & dẫn dắt buổi review kỹ thuật
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Bản nháp Chờ xác n
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng
- Nút: Mục tiêu phát triển
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/hrbp1/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Bản nháp Chờ xác n
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/hrbp1/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Lịch sử cập nhật t
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định]
    - Nút: Mục tiêu phát triển
    - Empty/alert/result: ant-list-empty-text: Chưa có minh chứng.
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp1] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail — plans-ID__own
- Ảnh: screenshots/hrbp1/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Playwright – kiểm thử hồi quy tự động Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động Chờ nhân viên xác nhận DEV8 · Q3/2026 · DEV8-027 — Võ Nhật Vy Nhân sự
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Tiêu chí hoàn thành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=6; mẫu: Playwright – kiểm thử hồi quy tự động Công nghệ /  \| Cơ bản → Đang phát triển \| Thực hành kiểm thử hồi quy \| Trong bu
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"click-first-row","href":null,"to":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","modalOrDrawer":false}

### [hrbp1] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/hrbp1/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3

### [hrbp1] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/hrbp1/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [hrbp1] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/hrbp1/results-ID-review__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp1] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/hrbp1/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Tổng quan | h2: Quy trình kỳ đánh giá DEV8 · Q4/2026; Phân bổ nhân sự theo dự án; Tình trạng Mentoring; Công việc cần xử lý
- Mô tả/nội dung đầu: Tổng quan Điều phối nhân sự và vận hành các quy trình đánh giá trong BU. DEV8 · Q4/2026 Tổng nhân sự 58 Dự án đang hoạt động 6 Mentor 15 Mentee 48 Quy trình kỳ đánh giá DEV8 · Q4/2026 Bản nháp 1 Chuẩn bị Đang thực hiện 2
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026
- Scroll trang: không

## Đối chiếu API GET (hrbp1)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 200 | 60 |
| /employees/directory?pageSize=5 | 200 | 60 |
| /users?pageSize=5 | 200 | 60 |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 200 | 4 |
| /projects?pageSize=5 | 200 | 8 |
| /goals?pageSize=5 | 200 | 22 |
| /development-plans?pageSize=5 | 200 | 30 |
| /mentor-assignments?pageSize=5 | 200 | 51 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 200 | object |
| /assessment-tasks/my-grouped | 200 | 0 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 0 |
| /reports/talent | 404 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 200 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 200 | 48 |
| /cycles/fd3070ac…/nine-box | 200 | object |
| /cycles/fd3070ac…/progress | 200 | object |
| /cycles/fd3070ac…/preview | 200 | object |
| /goals/7fc9b8ea… | 200 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 200 | 1 |
| /mentor-assignments/99357695… | 200 | object |
| /results/07d296f5… | 200 | object |
| /assessment-tasks/d5856b09… | 200 | object |
| /employees/77cfe37c… | 200 | object |

# Role: hrbp2 — Hồ Thảo Nguyên (HR Business Partner, Middle)
- rolesMask=3; capabilities(login)={"isEmployee":true,"isHrbp":true,"isHead":false,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":0}
- Header: tên="Hồ Thảo Nguyên", role badge="HRBP", brand phụ="HR Operations"
- Menu avatar: Hồ Thảo Nguyên HRBP hrbp2@dev8.example.test | Hồ sơ cá nhân | Tài khoản & Phân quyền | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/hrbp2/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/hrbp2/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (hrbp2)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| QUẢN LÝ NHÂN SỰ (mở) | Nhân sự | /employees |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Tài khoản | /accounts |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Dự án | /projects |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Kỳ đánh giá | /cycles |  |  |
| PHÁT TRIỂN (mở) | Báo cáo nhân tài | /reports |  |  |

## Tổng hợp route (hrbp2)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Tổng quan |  |  |  |
| `/employees` (employees) | mở được | Danh sách nhân sự |  |  |  |
| `/accounts` (accounts) | mở được | Quản lý Tài khoản & Phân quyền |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án | 2 |  |  |
| `/mentoring` (mentoring) | mở được | Mentoring | 2 |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | mở được | Kỳ đánh giá nhân sự |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được | TN Hồ Thảo Nguyên (DEV8-004) | 5 |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được | TN Hồ Thảo Nguyên (DEV8-004) | 5 |  |  |
| `/reports` (reports) | mở được | Báo cáo Nhân tài & Độ phủ Đánh giá |  |  |  |
| `/employees/a88f4bd2-b972-4d07-b504-2431efc2427e` (employees-ID__self) | mở được | TN Hồ Thảo Nguyên (DEV8-004) | 5 |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được | TB Võ Thanh Bình (DEV8-000) | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` (cycles-q4-setup) | mở được | DEV8 · Q4/2026 Bản nháp | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` (cycles-q4-progress) | mở được | DEV8 · Q4/2026 Bản nháp | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` (cycles-q4-results) | mở được | DEV8 · Q4/2026 Bản nháp | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` (cycles-q4-nine-box) | mở được | Ma trận nhân tài (9-Box) |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | mở được | DEV8 · Q3/2026 Đã kết thúc | 5 |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | mở được | DEV8 · Q3/2026 Đã kết thúc | 5 |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | mở được | DEV8 · Q3/2026 Đã kết thúc | 5 |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | mở được | Ma trận nhân tài (9-Box) |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` (cycles-q2-setup) | mở được | DEV8 · Q2/2026 Đã kết thúc | 5 |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` (cycles-q2-progress) | mở được | DEV8 · Q2/2026 Đã kết thúc | 5 |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` (cycles-q2-results) | mở được | DEV8 · Q2/2026 Đã kết thúc | 5 |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` (cycles-q2-nine-box) | mở được | Ma trận nhân tài (9-Box) |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` (cycles-q1-setup) | mở được | DEV8 · Q1/2026 Đã kết thúc | 5 |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` (cycles-q1-progress) | mở được | DEV8 · Q1/2026 Đã kết thúc | 5 |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` (cycles-q1-results) | mở được | DEV8 · Q1/2026 Đã kết thúc | 5 |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` (cycles-q1-nine-box) | mở được |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được | DEV8-BNK — Banking Gateway | 2 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__own) | mở được | Đỗ Hải Yến | 3 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__own) | mở được | Code review & dẫn dắt buổi review kỹ thu | 2 |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Playwright – k |  |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | mở được | Chi tiết kết quả đánh giá | 5 |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Tổng quan |  | / |  |

## Chi tiết route (hrbp2)

### [hrbp2] `/` — static — dashboard
- Ảnh: screenshots/hrbp2/dashboard.png
- Tiêu đề h1: Tổng quan | h2: Quy trình kỳ đánh giá DEV8 · Q4/2026; Phân bổ nhân sự theo dự án; Tình trạng Mentoring; Công việc cần xử lý
- Mô tả/nội dung đầu: Tổng quan Điều phối nhân sự và vận hành các quy trình đánh giá trong BU. DEV8 · Q4/2026 Tổng nhân sự 58 Dự án đang hoạt động 6 Mentor 15 Mentee 48 Quy trình kỳ đánh giá DEV8 · Q4/2026 01/10/2026 – 31/12/2026 Bản nháp 1 C
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/employees","to":"/employees"}

### [hrbp2] `/employees` — static — employees
- Ảnh: screenshots/hrbp2/employees.png
- Tiêu đề h1: Danh sách nhân sự
- Mô tả/nội dung đầu: / Nhân sự / Danh sách nhân sự Danh sách nhân sự Tra cứu và xem thông tin chi tiết nhân sự trong BU. Dự án Tất cả Cấp bậc Tất cả Trạng thái Đang làm việc Đặt lại # Nhân sự Dự án Mentor Performance Potential Ô 9-Box Trạng 
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo mã, họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Đang làm việc; select ""=10
- Bảng 1: cột [# | Nhân sự | Dự án | Mentor | Performance | Potential | Ô 9-Box | Trạng thái | Thao tác]; 10 dòng hiển thị; cột sort=7; mẫu: 1 \| TB Võ Thanh Bình Senior \| — \| — \| — \| — \| — \| Đang làm việc \| 
- Phân trang: 1 2 3 4 5 6
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","to":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","modalOrDrawer":false}

### [hrbp2] `/accounts` — static — accounts
- Ảnh: screenshots/hrbp2/accounts.png
- Tiêu đề h1: Quản lý Tài khoản & Phân quyền
- Mô tả/nội dung đầu: / Quản trị hệ thống / Tài khoản & Phân quyền Quản lý Tài khoản & Phân quyền Cấp tài khoản đăng nhập, phân quyền vai trò và đặt lại mật khẩu tạm thời. Vai trò Tất cả Trạng thái Tất cả Mật khẩu Tất cả Đặt lại Nhân sự Vai t
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò | Trạng thái | Mật khẩu | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: TB Võ Thanh Bình sysadmin@dev8.example.test \| Quản trị hệ thống Nhân viên \| Hoạt động \| — \| 
- Phân trang: 1 2 3
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"click-first-row","href":null,"to":"/accounts","modalOrDrawer":false}

### [hrbp2] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/hrbp2/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [hrbp2] `/projects` — static — projects
- Ảnh: screenshots/hrbp2/projects.png
- Tiêu đề h1: Dự án
- Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Trưởng nhóm (TL) Bắt đầu Kết t
- Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
- Nút: Tạo dự án / Đặt lại(disabled) / Hành động cho Banking Gateway / Hành động cho E-commerce Platform / Hành động cho Data Integration Hub / Hành động cho Document Workflow / Hành động cho ERP Portal / Hành động cho Smart Learning / Hành động cho Manufacturing Dashboard / Hành động cho Customer Support Platform
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=10
- Bảng 1: cột [Dự án | Quản lý (PM) | Trưởng nhóm (TL) | Bắt đầu | Kết thúc | Nhân sự | Trạng thái | Thao tác]; 8 dòng hiển thị; cột sort=7; mẫu: Banking Gateway Khách hàng \| Phan Tuấn Vũ \| Bùi Hải Đăng \| 05/01/2026 \| — \| 15 \| Đang thực hiện \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Danh sách dự án
  - Tab "Danh sách dự án": URL /projects?search=an → /projects?search=an (URL KHÔNG đổi); ảnh screenshots/hrbp2/projects__tab-danh-sach-du-an.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Trưởng nhóm (TL) Bắt đầu Kết t
    - Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
    - Nút: Tạo dự án / Đặt lại / Hành động cho Banking Gateway / Hành động cho Manufacturing Dashboard
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."=an; select ""=Tất cả; select ""=Tất cả; select ""=10
    - Bảng 1: cột [Dự án | Quản lý (PM) | Trưởng nhóm (TL) | Bắt đầu | Kết thúc | Nhân sự | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=7; mẫu: Banking Gateway Khách hàng \| Phan Tuấn Vũ \| Bùi Hải Đăng \| 05/01/2026 \| — \| 15 \| Đang thực hiện \| 
    - Phân trang: 1
    - Scroll trang: không
    - Modal "Tạo dự án": tiêu đề "Tạo dự án mới", field [Mã dự án, Tên dự án, Loại dự án, Mô tả, Ngày bắt đầu, Ngày kết thúc dự kiến (tùy chọn)], nút [Close, Hủy, Đồng ý]; ảnh screenshots/hrbp2/projects__tab-danh-sach-du-an__modal-tao-du-an.png
    - Nút "Đặt lại": /projects
  - Tab "Phân bổ nhân sự": URL /projects?search=an → /projects?tab=allocations; ảnh screenshots/hrbp2/projects__tab-phan-bo-nhan-su.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Dự án / Phân bổ nhân sự Phân bổ nhân sự Theo dõi kế hoạch và phân bổ nhân sự theo từng dự án trong BU. Thêm phân bổ Danh sách dự án Phân bổ nhân sự Dự án Banking Gateway Vai trò Tất cả Trạng thái Tất cả Đặt lại Nhân sự
    - Tab: Danh sách dự án / Phân bổ nhân sự [mặc định]
    - Nút: Thêm phân bổ / Đặt lại(disabled) / Hành động cho Bùi Hải Đăng / Hành động cho Đinh Bảo Linh / Hành động cho Võ Đình Khôi / Hành động cho Phan Đức Long / Hành động cho Nguyễn Hữu Tín / Hành động cho Lê Thị Hương / Hành động cho Trần Thu Giang / Hành động cho Phan Tuấn Vũ / Hành động cho Hồ Kim Chi
    - Bộ lọc/điều khiển: select ""=Banking Gateway; select ""=Tất cả; select ""=Tất cả; select ""=10
    - Bảng 1: cột [Nhân sự | Vai trò trong dự án | Bắt đầu | Kết thúc | Phân công bởi | Trạng thái | Thao tác]; 10 dòng hiển thị; cột sort=6; mẫu: HĐ Bùi Hải Đăng Kiến trúc sư tích hợp \| Trưởng nhóm kỹ thuật (TL) \| 23/11/2026 \| — \| — \| Đang tham gia \| 
    - Phân trang: 1 2
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Thêm phân bổ": tiêu đề "Phân công nhân sự vào dự án", field [Nhân sự, Vai trò, Tỷ lệ phân bổ (Allocation %, 1–100), Từ ngày, Đến ngày (tùy chọn)], nút [Close, Increase Value, Decrease Value, Hủy, Phân công]; ảnh screenshots/hrbp2/projects__tab-phan-bo-nhan-su__modal-them-phan-bo.png
- Modal/Drawer "Tạo dự án": tiêu đề "Tạo dự án mới"; field [Mã dự án, Tên dự án, Loại dự án, Mô tả, Ngày bắt đầu, Ngày kết thúc dự kiến (tùy chọn)]; nút [Close, Hủy, Đồng ý]; ảnh screenshots/hrbp2/projects__modal-tao-du-an.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho Banking Gateway / Hành động cho E-commerce Platform / Hành động cho Data Integration Hub / Hành động cho Document Workflow / Hành động cho ERP Portal / Hành động cho Smart Learning / Hành động cho Manufacturing Dashboard / Hành động cho Customer Support Platform
- Click-through: {"via":"link-in-first-row","href":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","to":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/mentoring` — static — mentoring
- Ảnh: screenshots/hrbp2/mentoring.png
- Tiêu đề h1: Mentoring
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Đăng ký Mentor Phân công Mentee Mentor (15) Nhân sự chưa có Mentor (10) Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại
- Tab: Mentor (15) [mặc định] / Nhân sự chưa có Mentor (10)
- Nút: Đăng ký Mentor / Phân công Mentee / Đặt lại(disabled) / Xem chi tiết / Hành động cho Nguyễn Đức Anh / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Huỳnh Quốc Huy / Hành động cho Đỗ Quỳnh Trang / Hành động cho Vũ Thành Công / Hành động cho Bùi Hải Đăng / Hành động cho Phan Tuấn Vũ / Hành động cho Ngô Thanh Tùng / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh / Hành động cho Phạm Yến Nhi / Hành động cho Đặng Ngọc Hà / Hành động cho Lý Gia Phúc / Hành động cho Trần Quốc Bảo / Hành động cho Mai Thùy Dương
- Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Mentor | Lĩnh vực hướng dẫn | Chuyên môn | Số Mentee | Trạng thái | Thao tác]; 15 dòng hiển thị; cột sort=5; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án · Senior \| Quản trị dự án \| Quản lý dự án \| 5/5 \| Đang hoạt động \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Mentor (15)
  - Tab "Mentor (15)": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/hrbp2/mentoring__tab-mentor-15.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Đăng ký Mentor Phân công Mentee Mentor (15) Nhân sự chưa có Mentor (10) Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Mentor (15) [mặc định] / Nhân sự chưa có Mentor (10)
    - Nút: Đăng ký Mentor / Phân công Mentee / Đặt lại / Xem chi tiết / Hành động cho Nguyễn Đức Anh / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Huỳnh Quốc Huy / Hành động cho Đỗ Quỳnh Trang / Hành động cho Vũ Thành Công / Hành động cho Phan Tuấn Vũ / Hành động cho Ngô Thanh Tùng / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh / Hành động cho Phạm Yến Nhi / Hành động cho Đặng Ngọc Hà
    - Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."=an; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Mentor | Lĩnh vực hướng dẫn | Chuyên môn | Số Mentee | Trạng thái | Thao tác]; 11 dòng hiển thị; cột sort=5; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án · Senior \| Quản trị dự án \| Quản lý dự án \| 5/5 \| Đang hoạt động \| 
    - Phân trang: 1
    - Scroll trang: không
    - Modal "Phân công Mentee": tiêu đề "Phân công Mentee", field [Mentor, Mentee, Từ ngày, Đến ngày (tùy chọn), Mục tiêu hướng dẫn], nút [Close, Hủy, Phân công]; ảnh screenshots/hrbp2/mentoring__tab-mentor-15__modal-phan-cong-mentee.png
    - Nút "Đặt lại": không mở gì
  - Tab "Nhân sự chưa có Mentor (10)": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/hrbp2/mentoring__tab-nhan-su-chua-co-mentor-10.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Đăng ký Mentor Phân công Mentee Mentor (15) Nhân sự chưa có Mentor (10) Đặt lại Nhân sự Chức danh Cấp bậc Thao tá
    - Tab: Mentor (15) / Nhân sự chưa có Mentor (10) [mặc định]
    - Nút: Đăng ký Mentor / Phân công Mentee / Đặt lại(disabled) / Phân công Mentor
    - Bộ lọc/điều khiển: ô "Tìm theo tên, chức danh..."; select ""=20
    - Bảng 1: cột [Nhân sự | Chức danh | Cấp bậc | Thao tác]; 10 dòng hiển thị; cột sort=3; mẫu: LP Phạm Lê Phương \| Kỹ sư Frontend \| Middle \| 
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Phân công Mentee": tiêu đề "Phân công Mentee", field [Mentor, Mentee, Từ ngày, Đến ngày (tùy chọn), Mục tiêu hướng dẫn], nút [Close, Hủy, Phân công]; ảnh screenshots/hrbp2/mentoring__tab-nhan-su-chua-co-mentor-10__modal-phan-cong-mentee.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Phân công Mentee": tiêu đề "Phân công Mentee"; field [Mentor, Mentee, Từ ngày, Đến ngày (tùy chọn), Mục tiêu hướng dẫn]; nút [Close, Hủy, Phân công]; ảnh screenshots/hrbp2/mentoring__modal-phan-cong-mentee.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Đăng ký Mentor / Hành động cho Nguyễn Đức Anh / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Huỳnh Quốc Huy / Hành động cho Đỗ Quỳnh Trang / Hành động cho Vũ Thành Công / Hành động cho Bùi Hải Đăng / Hành động cho Phan Tuấn Vũ / Hành động cho Ngô Thanh Tùng / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh / Hành động cho Phạm Yến Nhi / Hành động cho Đặng Ngọc Hà / Hành động cho Lý Gia Phúc / Hành động cho Trần Quốc Bảo / Hành động cho Mai Thùy Dương
- Click-through: {"via":"click-first-row","href":null,"to":"/mentoring","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/goals` — static — goals
- Ảnh: screenshots/hrbp2/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (20) Trạng thái Tất cả Loại nă
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (20)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/hrbp2/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (22) Trạng thái Tất cả Loại nă
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (22)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hrbp2/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Mục tiêu được giao (22)": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content
  - Tab "Mục tiêu được giao (20)": URL /goals → /goals?tab=assigned; ảnh screenshots/hrbp2/goals__tab-muc-tieu-duoc-giao-20.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (20) Trạng thái Tất cả Loại nă
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (20) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: 1 \| HA Nguyễn Hoài An \| Điều phối review mô-đun đối soát Mục tiêu phát tri \| Code review & dẫn dắt buổi review kỹ thu
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hrbp2/goals__tab-muc-tieu-duoc-giao-20__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hrbp2/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles` — static — cycles
- Ảnh: screenshots/hrbp2/cycles.png
- Tiêu đề h1: Kỳ đánh giá nhân sự
- Mô tả/nội dung đầu: / Đánh giá nhân sự / Kỳ đánh giá Kỳ đánh giá nhân sự Quản lý các kỳ đánh giá, theo dõi tiến độ và kết quả đánh giá của toàn BU. Tạo kỳ đánh giá Trạng thái Tất cả Đặt lại Kỳ đánh giá Kỳ quan sát Thời gian nộp phiếu Trạng 
- Nút: Tạo kỳ đánh giá / Đặt lại(disabled) / Hành động cho DEV8 · Q4/2026 / Hành động cho DEV8 · Q3/2026 / Hành động cho DEV8 · Q2/2026 / Hành động cho DEV8 · Q1/2026
- Bộ lọc/điều khiển: ô "Tìm theo tên kỳ đánh giá..."; select ""=Tất cả; select ""=10
- Bảng 1: cột [Kỳ đánh giá | Kỳ quan sát | Thời gian nộp phiếu | Trạng thái | Tiến độ nộp phiếu | Nhân sự | Thao tác]; 4 dòng hiển thị; cột sort=6; mẫu: DEV8 · Q4/2026 \| 01/10/2026 – 31/12/2026 \| 01/01/2027 – 12/01/2027 \| Bản nháp \| 0% \| 52 \| 
- Phân trang: 1
- Scroll trang: không
- Modal/Drawer "Tạo kỳ đánh giá": tiêu đề "Tạo kỳ đánh giá mới"; field [Tên kỳ đánh giá, Khoảng thời gian quan sát, Khoảng thời gian nộp phiếu đánh giá]; nút [Close, Hủy, Đồng ý]; ảnh screenshots/hrbp2/cycles__modal-tao-ky-danh-gia.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho DEV8 · Q4/2026 / Hành động cho DEV8 · Q3/2026 / Hành động cho DEV8 · Q2/2026 / Hành động cho DEV8 · Q1/2026
- Click-through: {"via":"link-in-first-row","href":"/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup","to":"/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/tasks` — static — tasks
- Ảnh: screenshots/hrbp2/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=2
- Phân trang: 1
- Empty/alert/result: ant-table: Nhân sự Vai trò đánh giá của bạn Dự án Tiến độ Trạng thái Thao tác Bạn không có nhân sự nào cần đánh giá tron ; th-state: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; anticon: 
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/hrbp2/tasks__tab-nhan-su-can-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=2
    - Phân trang: 1
    - Empty/alert/result: ant-table: Nhân sự Vai trò đánh giá của bạn Dự án Tiến độ Trạng thái Thao tác Bạn không có nhân sự nào cần đánh giá tron ; th-state: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; anticon: 
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/hrbp2/tasks__tab-tu-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Kỳ đánh giá Hạn nộp Đã nộ
    - Tab: Nhân sự cần đánh giá (0) / Tự đánh giá (0) [mặc định]
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q3; select ""=20
    - Bảng 1: cột [Kỳ đánh giá | Hạn nộp | Đã nộp lúc | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=0
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kỳ đánh giá Hạn nộp Đã nộp lúc Trạng thái Thao tác Bạn chưa có phiếu tự đánh giá trong kỳ này. ; th-state: Bạn chưa có phiếu tự đánh giá trong kỳ này. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp2] `/my/results` — static — my-results
- Ảnh: screenshots/hrbp2/my-results.png
- Tiêu đề h1: TN Hồ Thảo Nguyên (DEV8-004)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-results__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-results__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-results__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-results__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Hồ Thảo Nguyên chưa có kế hoạch phát triển (IDP) nào. ; th-state: Hồ Thảo Nguyên chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố,  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Hồ Thảo Nguyên chưa có mục tiêu phát triển nào. Chư ; th-state: Hồ Thảo Nguyên chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính 
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-results__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Hồ Thảo Nguyên chưa được phân công vào dự án nào. Nhân sự  ; th-state: Hồ Thảo Nguyên chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/T ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Hồ Thảo Nguyên chưa có quan hệ Mentoring nào (chưa có Mentor, cũng  ; th-state: Hồ Thảo Nguyên chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại 
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp2] `/plans` — static — plans
- Ảnh: screenshots/hrbp2/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (30) Kế hoạch của tôi (0) Năm 2026 Kỳ
- Tab: Kế hoạch của nhân sự (30) [mặc định] / Kế hoạch của tôi (0)
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Kế hoạch phát triển | Mentor | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: NV Võ Nhật Vy \| Q3 · Playwright – kiểm thử hồi quy tự động \| Lý Gia Phúc \| 0% \| 25/11/2026 \| Chờ nhân viên xác nhận
- Phân trang: 1 2
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (30)
  - Tab "Kế hoạch của nhân sự (30)": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/hrbp2/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (21) Kế hoạch của tôi (0) Năm 2026 Kỳ
    - Tab: Kế hoạch của nhân sự (21) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Kế hoạch phát triển | Mentor | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kế hoạch phát triển Mentor Tiến độ Hạn hoàn thành Trạng thái Thao tác Bạn chưa có kế hoạch phát triển cá nhân ; th-state: Bạn chưa có kế hoạch phát triển cá nhân nào. Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố. ; anticon: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Kế hoạch của nhân sự (21)": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"link-in-first-row","href":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","to":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/my/history` — static — my-history
- Ảnh: screenshots/hrbp2/my-history.png
- Tiêu đề h1: TN Hồ Thảo Nguyên (DEV8-004)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
- Scroll trang: không
- Tab mặc định: Lịch sử năng lực (0)
  - Tab "Thông tin nhân viên": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-history__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-history__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-history__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-history__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Hồ Thảo Nguyên chưa có kế hoạch phát triển (IDP) nào. ; th-state: Hồ Thảo Nguyên chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố,  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Hồ Thảo Nguyên chưa có mục tiêu phát triển nào. Chư ; th-state: Hồ Thảo Nguyên chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính 
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/hrbp2/my-history__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Hồ Thảo Nguyên chưa được phân công vào dự án nào. Nhân sự  ; th-state: Hồ Thảo Nguyên chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/T ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Hồ Thảo Nguyên chưa có quan hệ Mentoring nào (chưa có Mentor, cũng  ; th-state: Hồ Thảo Nguyên chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại 
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp2] `/reports` — static — reports
- Ảnh: screenshots/hrbp2/reports.png
- Tiêu đề h1: Báo cáo Nhân tài & Độ phủ Đánh giá | h2: Phân bổ theo 9-Box; Tổng hợp theo Cấp bậc
- Mô tả/nội dung đầu: / Báo cáo / Báo cáo nhân tài Báo cáo Nhân tài & Độ phủ Đánh giá Tổng hợp phân bổ 9-Box, độ phủ theo nguồn đánh giá và điểm trung bình theo cấp bậc. Kỳ đánh giá DEV8 · Q3/2026 — Đã kết thúc Cấp bậc Tất cả Dự án Tất cả Đặt
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 — Đã kết thúc; select ""=Tất cả; select ""=Tất cả
- Bảng 1: cột [Cấp bậc | Tổng tham gia | Đủ dữ liệu | Thiếu dữ liệu | TB Hiệu suất | TB Tiềm năng]; 5 dòng hiển thị; cột sort=6; mẫu: Fresher \| 4 \| 3 \| 1 \| 2.67 \| 3.02
- Scroll trang: không (content có scroll nội bộ)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"click-first-row","href":null,"to":"/reports","modalOrDrawer":false}

### [hrbp2] `/employees/a88f4bd2-b972-4d07-b504-2431efc2427e` — detail — employees-ID__self
- Ảnh: screenshots/hrbp2/employees-ID__self.png
- Tiêu đề h1: TN Hồ Thảo Nguyên (DEV8-004)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/a88f4bd2-b972-4d07-b504-2431efc2427e → /employees/a88f4bd2-b972-4d07-b504-2431efc2427e (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/a88f4bd2-b972-4d07-b504-2431efc2427e → /employees/a88f4bd2-b972-4d07-b504-2431efc2427e (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/a88f4bd2-b972-4d07-b504-2431efc2427e → /employees/a88f4bd2-b972-4d07-b504-2431efc2427e (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__self__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/a88f4bd2-b972-4d07-b504-2431efc2427e → /employees/a88f4bd2-b972-4d07-b504-2431efc2427e (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__self__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Hồ Thảo Nguyên chưa có kế hoạch phát triển (IDP) nào. ; th-state: Hồ Thảo Nguyên chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố,  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Hồ Thảo Nguyên chưa có mục tiêu phát triển nào. Chư ; th-state: Hồ Thảo Nguyên chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính 
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /employees/a88f4bd2-b972-4d07-b504-2431efc2427e → /employees/a88f4bd2-b972-4d07-b504-2431efc2427e (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__self__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TN Hồ Thảo Nguyên (DEV8-004) HR Business Partner · Middle Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Hồ Thảo Nguyên chưa được phân công vào dự án nào. Nhân sự  ; th-state: Hồ Thảo Nguyên chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/T ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Hồ Thảo Nguyên chưa có quan hệ Mentoring nào (chưa có Mentor, cũng  ; th-state: Hồ Thảo Nguyên chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại 
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp2] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/hrbp2/employees-ID__other.png
- Tiêu đề h1: TB Võ Thanh Bình (DEV8-000)
- Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Danh sách nhân sự
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__other__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__other__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__other__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__other__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào.  ; th-state: Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, b ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa ; th-state: Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính n
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/hrbp2/employees-ID__other__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Danh sách nhân sự
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự c ; th-state: Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng c ; th-state: Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại m
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách nhân sự
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` — detail — cycles-q4-setup
- Ảnh: screenshots/hrbp2/cycles-q4-setup.png
- Tiêu đề h1: DEV8 · Q4/2026 Bản nháp | h2: Thiết lập thông tin chung; Thông tin thiết lập
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Chỉnh sửa Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đ
- Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Chỉnh sửa / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Lưu và tiếp tục
- Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
- Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
- Scroll trang: không
- Tab mặc định: Thiết lập
  - Tab "Tổng quan": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q4-setup__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
  - Tab "Thiết lập": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup; ảnh screenshots/hrbp2/cycles-q4-setup__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Chỉnh sửa Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đ
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Chỉnh sửa / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Lưu và tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Chỉnh sửa": không mở gì
  - Tab "Phiếu đánh giá": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Tiến độ": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kết quả": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút "Chỉnh sửa": không mở gì
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Lưu và tiếp tục
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` — detail — cycles-q4-progress
- Ảnh: screenshots/hrbp2/cycles-q4-progress.png
- Tiêu đề h1: DEV8 · Q4/2026 Bản nháp | h2: Quy trình đánh giá; Chuẩn bị; Tiến độ hoàn thành; Tình trạng nhân sự; Thông tin kỳ đánh giá
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
- Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress (URL KHÔNG đổi); ảnh screenshots/hrbp2/cycles-q4-progress__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
  - Tab "Thiết lập": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup; ảnh screenshots/hrbp2/cycles-q4-progress__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Chỉnh sửa Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đ
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Chỉnh sửa / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Lưu và tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Chỉnh sửa": không mở gì
  - Tab "Phiếu đánh giá": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Tiến độ": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kết quả": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút "Xem thiết lập": điều hướng → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` — detail — cycles-q4-results
- Ảnh: screenshots/hrbp2/cycles-q4-results.png
- Tiêu đề h1: DEV8 · Q4/2026 Bản nháp | h2: Kết quả tổng quan; Phân bố kết quả đánh giá; Top kết quả
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan — / 5.0
- Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled) / 0 nhân sự xuất sắc / 0 nhân sự xếp loại tốt / 0 nhân sự cần cải thiện / Đặt lại(disabled) / Xem chi tiết(disabled) / Xem biểu đồ 9-Box(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án \| — \| — \| Chưa có kết quả \| — \| 
- Phân trang: 1 2 3
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả
  - Tab "Tổng quan": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q4-results__tab-tong-quan.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
  - Tab "Thiết lập": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup; ảnh screenshots/hrbp2/cycles-q4-results__tab-thiet-lap.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Chỉnh sửa Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đ
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Chỉnh sửa / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Lưu và tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Chỉnh sửa": không mở gì
  - Tab "Phiếu đánh giá": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Tiến độ": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kết quả": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút "Xem thiết lập": điều hướng → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Xem biểu đồ 9-Box": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 0 nhân sự xuất sắc / 0 nhân sự xếp loại tốt / 0 nhân sự cần cải thiện
- Click-through: {"via":"click-first-row","href":null,"to":"/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` — detail — cycles-q4-nine-box
- Ảnh: screenshots/hrbp2/cycles-q4-nine-box.png
- Tiêu đề h1: Ma trận nhân tài (9-Box) | h2: Box 9 - Nhân tài xuất sắc; Phân bố nhân sự theo 9-Box; Biến động so với kỳ trước (DEV8 · Q3/2026 → DEV8 · Q4/2026)
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 / Ma trận 9-Box Ma trận nhân tài (9-Box) Phân loại nhân sự theo Hiệu suất (Performance) và Tiềm năng (Potential) để định hướng phát triển. Kỳ đánh giá DEV8 · Q4/2026 Dự án Tất cả
- Nút: Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 0 / Box 8 Tiềm năng cao 0 / Box 9 Nhân tài xuất sắc 0 / Box 4 Cần cải thiện hiệu suất 0 / Box 5 Nhân sự nòng cốt 0 / Box 6 Hiệu suất cao 0 / Box 1 Cần hỗ trợ đặc biệt 0 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 0 / Xem danh sách nhân viên
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026; select "Tất cả"=-; select "Tất cả"=-
- Empty/alert/result: head-nine-empty: Chưa có nhân sự đủ dữ liệu ở cả hai kỳ.
- Scroll trang: không (content có scroll nội bộ)
- Modal/Drawer "Xem danh sách nhân viên": tiêu đề "Ô 9 — Ngôi sao kế cận (0 nhân sự)"; field []; nút [Close]; ảnh screenshots/hrbp2/cycles-q4-nine-box__modal-xem-danh-sach-nhan-vien.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 0 / Box 8 Tiềm năng cao 0 / Box 9 Nhân tài xuất sắc 0 / Box 4 Cần cải thiện hiệu suất 0 / Box 5 Nhân sự nòng cốt 0 / Box 6 Hiệu suất cao 0 / Box 1 Cần hỗ trợ đặc biệt 0 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 0
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/hrbp2/cycles-q3-setup.png
- Tiêu đề h1: DEV8 · Q3/2026 Đã kết thúc | h2: Thiết lập thông tin chung; Thông tin thiết lập
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
- Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q3/2026; ô "Ngày bắt đầu"=01/07/2026; ô "Ngày kết thúc"=30/09/2026; ô "Chọn thời điểm"=01/10/2026; ô "Chọn thời điểm"=12/10/2026; ô "Mẫu đánh giá"=v1
- Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
- Scroll trang: không
- Tab mặc định: Thiết lập
  - Tab "Tổng quan": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q3-setup__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Xem kết quả": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results
  - Tab "Thiết lập": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=overview → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup; ảnh screenshots/hrbp2/cycles-q3-setup__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q3/2026; ô "Ngày bắt đầu"=01/07/2026; ô "Ngày kết thúc"=30/09/2026; ô "Chọn thời điểm"=01/10/2026; ô "Chọn thời điểm"=12/10/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q3-setup__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 188 / 197 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/10/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 10
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-setup__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 9 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 0 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 8 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 93 \| 84 \| 9 \| 90%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-setup__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-setup__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
  - Tab "Kết quả": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results; ảnh screenshots/hrbp2/cycles-q3-setup__tab-ket-qua.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 3 nhân sự xếp loại tốt / 24 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: XV Trương Xuân Vinh Kỹ sư Backend \| Banking Gateway \| 4.13 \| Tốt \| ▲ +0.20 \| 
    - Phân trang: 1 2 3
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}

### [hrbp2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/hrbp2/cycles-q3-progress.png
- Tiêu đề h1: DEV8 · Q3/2026 Đã kết thúc | h2: Quy trình đánh giá; Đã kết thúc; Tiến độ hoàn thành; Tình trạng nhân sự; Thông tin kỳ đánh giá
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
- Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress (URL KHÔNG đổi); ảnh screenshots/hrbp2/cycles-q3-progress__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Xem kết quả": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results
  - Tab "Thiết lập": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup; ảnh screenshots/hrbp2/cycles-q3-progress__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q3/2026; ô "Ngày bắt đầu"=01/07/2026; ô "Ngày kết thúc"=30/09/2026; ô "Chọn thời điểm"=01/10/2026; ô "Chọn thời điểm"=12/10/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q3-progress__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 188 / 197 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/10/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 10
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-progress__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 9 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 0 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 8 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 93 \| 84 \| 9 \| 90%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-progress__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-progress__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
  - Tab "Kết quả": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results; ảnh screenshots/hrbp2/cycles-q3-progress__tab-ket-qua.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 3 nhân sự xếp loại tốt / 24 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: XV Trương Xuân Vinh Kỹ sư Backend \| Banking Gateway \| 4.13 \| Tốt \| ▲ +0.20 \| 
    - Phân trang: 1 2 3
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box
- Nút "Xem thiết lập": điều hướng → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
- Nút "Xem kết quả": điều hướng → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/hrbp2/cycles-q3-results.png
- Tiêu đề h1: DEV8 · Q3/2026 Đã kết thúc | h2: Kết quả tổng quan; Phân bố kết quả đánh giá; Top kết quả
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
- Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 3 nhân sự xếp loại tốt / 24 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
- Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: XV Trương Xuân Vinh Kỹ sư Backend \| Banking Gateway \| 4.13 \| Tốt \| ▲ +0.20 \| 
- Phân trang: 1 2 3
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả
  - Tab "Tổng quan": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q3-results__tab-tong-quan.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Xem kết quả": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results
  - Tab "Thiết lập": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=overview → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup; ảnh screenshots/hrbp2/cycles-q3-results__tab-thiet-lap.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q3/2026; ô "Ngày bắt đầu"=01/07/2026; ô "Ngày kết thúc"=30/09/2026; ô "Chọn thời điểm"=01/10/2026; ô "Chọn thời điểm"=12/10/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q3-results__tab-phieu-danh-gia.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 188 / 197 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/10/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 10
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-results__tab-tien-do.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 9 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 0 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 8 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 93 \| 84 \| 9 \| 90%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-results__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q3-results__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
  - Tab "Kết quả": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results; ảnh screenshots/hrbp2/cycles-q3-results__tab-ket-qua.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 3 nhân sự xếp loại tốt / 24 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: XV Trương Xuân Vinh Kỹ sư Backend \| Banking Gateway \| 4.13 \| Tốt \| ▲ +0.20 \| 
    - Phân trang: 1 2 3
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box
- Nút "Xem thiết lập": điều hướng → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Xem biểu đồ 9-Box": điều hướng → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 0 nhân sự xuất sắc / 3 nhân sự xếp loại tốt / 24 nhân sự cần cải thiện
- Click-through: {"via":"link-in-first-row","href":"/results/bf82aa49-6005-47ce-8e1d-111384b0d8d7/review","to":"/results/bf82aa49-6005-47ce-8e1d-111384b0d8d7/review","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/hrbp2/cycles-q3-nine-box.png
- Tiêu đề h1: Ma trận nhân tài (9-Box) | h2: Box 9 - Nhân tài xuất sắc; Phân bố nhân sự theo 9-Box; Biến động so với kỳ trước (DEV8 · Q2/2026 → DEV8 · Q3/2026)
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 / Ma trận 9-Box Ma trận nhân tài (9-Box) Phân loại nhân sự theo Hiệu suất (Performance) và Tiềm năng (Potential) để định hướng phát triển. Kỳ đánh giá DEV8 · Q3/2026 Dự án Tất cả
- Nút: Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 1 / Box 8 Tiềm năng cao 4 / Box 9 Nhân tài xuất sắc 4 / Box 4 Cần cải thiện hiệu suất 1 / Box 5 Nhân sự nòng cốt 27 / Box 6 Hiệu suất cao 2 / Box 1 Cần hỗ trợ đặc biệt 2 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 1 / Xem danh sách nhân viên / Chưa đủ dữ liệu đánh giá (6)
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026; select "Tất cả"=-; select "Tất cả"=-
- Scroll trang: không (content có scroll nội bộ)
- Modal/Drawer "Xem danh sách nhân viên": tiêu đề "Ô 9 — Ngôi sao kế cận (4 nhân sự)"; field []; nút [Close]; ảnh screenshots/hrbp2/cycles-q3-nine-box__modal-xem-danh-sach-nhan-vien.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 1 / Box 8 Tiềm năng cao 4 / Box 9 Nhân tài xuất sắc 4 / Box 4 Cần cải thiện hiệu suất 1 / Box 5 Nhân sự nòng cốt 27 / Box 6 Hiệu suất cao 2 / Box 1 Cần hỗ trợ đặc biệt 2 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 1 / Chưa đủ dữ liệu đánh giá (6)
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` — detail — cycles-q2-setup
- Ảnh: screenshots/hrbp2/cycles-q2-setup.png
- Tiêu đề h1: DEV8 · Q2/2026 Đã kết thúc | h2: Thiết lập thông tin chung; Thông tin thiết lập
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
- Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q2/2026; ô "Ngày bắt đầu"=01/04/2026; ô "Ngày kết thúc"=30/06/2026; ô "Chọn thời điểm"=01/07/2026; ô "Chọn thời điểm"=12/07/2026; ô "Mẫu đánh giá"=v1
- Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
- Scroll trang: không
- Tab mặc định: Thiết lập
  - Tab "Tổng quan": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q2-setup__tab-tong-quan.png
    - Mô tả/nội dung đầu: 
    - Scroll trang: không
  - Tab "Thiết lập": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Phiếu đánh giá": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=overview → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q2-setup__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 157 / 165 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/07/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 9
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=tasks → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-setup__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 8 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 1 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 7 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 85 \| 77 \| 8 \| 91%
    - Scroll trang: không (content có scroll nội bộ)
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-setup__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-setup__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân
  - Tab "Kết quả": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results; ảnh screenshots/hrbp2/cycles-q2-setup__tab-ket-qua.png
    - Mô tả/nội dung đầu: 
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}

### [hrbp2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` — detail — cycles-q2-progress
- Ảnh: screenshots/hrbp2/cycles-q2-progress.png
- Tiêu đề h1: DEV8 · Q2/2026 Đã kết thúc | h2: Quy trình đánh giá; Đã kết thúc; Tiến độ hoàn thành; Tình trạng nhân sự; Thông tin kỳ đánh giá
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
- Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress (URL KHÔNG đổi); ảnh screenshots/hrbp2/cycles-q2-progress__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Xem kết quả": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results
  - Tab "Thiết lập": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup; ảnh screenshots/hrbp2/cycles-q2-progress__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q2/2026; ô "Ngày bắt đầu"=01/04/2026; ô "Ngày kết thúc"=30/06/2026; ô "Chọn thời điểm"=01/07/2026; ô "Chọn thời điểm"=12/07/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q2-progress__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 157 / 165 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/07/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 9
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=tasks → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-progress__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 8 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 1 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 7 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 85 \| 77 \| 8 \| 91%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-progress__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-progress__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân
  - Tab "Kết quả": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results; ảnh screenshots/hrbp2/cycles-q2-progress__tab-ket-qua.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 2 nhân sự xếp loại tốt / 22 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án \| ERP Portal \| 4.35 \| Tốt \| ▲ +0.45 \| 
    - Phân trang: 1 2 3
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box

### [hrbp2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` — detail — cycles-q2-results
- Ảnh: screenshots/hrbp2/cycles-q2-results.png
- Tiêu đề h1: DEV8 · Q2/2026 Đã kết thúc | h2: Kết quả tổng quan; Phân bố kết quả đánh giá; Top kết quả
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
- Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 2 nhân sự xếp loại tốt / 22 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
- Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án \| ERP Portal \| 4.35 \| Tốt \| ▲ +0.45 \| 
- Phân trang: 1 2 3
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả
  - Tab "Tổng quan": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q2-results__tab-tong-quan.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Xem kết quả": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results
  - Tab "Thiết lập": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=overview → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup; ảnh screenshots/hrbp2/cycles-q2-results__tab-thiet-lap.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q2/2026; ô "Ngày bắt đầu"=01/04/2026; ô "Ngày kết thúc"=30/06/2026; ô "Chọn thời điểm"=01/07/2026; ô "Chọn thời điểm"=12/07/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q2-results__tab-phieu-danh-gia.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 157 / 165 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/07/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 9
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=tasks → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-results__tab-tien-do.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 8 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 1 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 7 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 85 \| 77 \| 8 \| 91%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-results__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q2-results__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân
  - Tab "Kết quả": URL /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress?tab=coverage → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results; ảnh screenshots/hrbp2/cycles-q2-results__tab-ket-qua.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 DEV8 · Q2/2026 Đã kết thúc 01/04/2026 – 30/06/2026 44 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 2 nhân sự xếp loại tốt / 22 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án \| ERP Portal \| 4.35 \| Tốt \| ▲ +0.45 \| 
    - Phân trang: 1 2 3
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box
- Nút "Xem thiết lập": điều hướng → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Xem biểu đồ 9-Box": điều hướng → /cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 0 nhân sự xuất sắc / 2 nhân sự xếp loại tốt / 22 nhân sự cần cải thiện
- Click-through: {"via":"link-in-first-row","href":"/results/2889d898-1a6c-4e7d-8779-0b900c67d579/review","to":"/results/2889d898-1a6c-4e7d-8779-0b900c67d579/review","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` — detail — cycles-q2-nine-box
- Ảnh: screenshots/hrbp2/cycles-q2-nine-box.png
- Tiêu đề h1: Ma trận nhân tài (9-Box) | h2: Box 9 - Nhân tài xuất sắc; Phân bố nhân sự theo 9-Box; Biến động so với kỳ trước (DEV8 · Q1/2026 → DEV8 · Q2/2026)
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q2/2026 / Ma trận 9-Box Ma trận nhân tài (9-Box) Phân loại nhân sự theo Hiệu suất (Performance) và Tiềm năng (Potential) để định hướng phát triển. Kỳ đánh giá DEV8 · Q2/2026 Dự án Tất cả
- Nút: Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 1 / Box 8 Tiềm năng cao 4 / Box 9 Nhân tài xuất sắc 1 / Box 4 Cần cải thiện hiệu suất 0 / Box 5 Nhân sự nòng cốt 26 / Box 6 Hiệu suất cao 5 / Box 1 Cần hỗ trợ đặc biệt 2 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 1 / Xem danh sách nhân viên / Chưa đủ dữ liệu đánh giá (4)
- Bộ lọc/điều khiển: select ""=DEV8 · Q2/2026; select "Tất cả"=-; select "Tất cả"=-
- Scroll trang: không (content có scroll nội bộ)
- Modal/Drawer "Xem danh sách nhân viên": tiêu đề "Ô 9 — Ngôi sao kế cận (1 nhân sự)"; field []; nút [Close]; ảnh screenshots/hrbp2/cycles-q2-nine-box__modal-xem-danh-sach-nhan-vien.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 1 / Box 8 Tiềm năng cao 4 / Box 9 Nhân tài xuất sắc 1 / Box 4 Cần cải thiện hiệu suất 0 / Box 5 Nhân sự nòng cốt 26 / Box 6 Hiệu suất cao 5 / Box 1 Cần hỗ trợ đặc biệt 2 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 1 / Chưa đủ dữ liệu đánh giá (4)
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` — detail — cycles-q1-setup
- Ảnh: screenshots/hrbp2/cycles-q1-setup.png
- Tiêu đề h1: DEV8 · Q1/2026 Đã kết thúc | h2: Thiết lập thông tin chung; Thông tin thiết lập
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
- Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q1/2026; ô "Ngày bắt đầu"=01/01/2026; ô "Ngày kết thúc"=31/03/2026; ô "Chọn thời điểm"=01/04/2026; ô "Chọn thời điểm"=12/04/2026; ô "Mẫu đánh giá"=v1
- Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
- Scroll trang: không
- Tab mặc định: Thiết lập
  - Tab "Tổng quan": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q1-setup__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Xem kết quả": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results
  - Tab "Thiết lập": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=overview → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup; ảnh screenshots/hrbp2/cycles-q1-setup__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q1/2026; ô "Ngày bắt đầu"=01/01/2026; ô "Ngày kết thúc"=31/03/2026; ô "Chọn thời điểm"=01/04/2026; ô "Chọn thời điểm"=12/04/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q1-setup__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 139 / 146 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/04/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 8
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=tasks → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-setup__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 7 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 3 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 6 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 78 \| 71 \| 7 \| 91%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-setup__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-setup__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân
  - Tab "Kết quả": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results; ảnh screenshots/hrbp2/cycles-q1-setup__tab-ket-qua.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.15
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 1 nhân sự xếp loại tốt / 15 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: KD Lương Khánh Duy Kỹ sư Fullstack \| ERP Portal \| 4.13 \| Tốt \| — \| 
    - Phân trang: 1 2
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}

### [hrbp2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` — detail — cycles-q1-progress
- Ảnh: screenshots/hrbp2/cycles-q1-progress.png
- Tiêu đề h1: DEV8 · Q1/2026 Đã kết thúc | h2: Quy trình đánh giá; Đã kết thúc; Tiến độ hoàn thành; Tình trạng nhân sự; Thông tin kỳ đánh giá
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
- Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress (URL KHÔNG đổi); ảnh screenshots/hrbp2/cycles-q1-progress__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Xem kết quả": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results
  - Tab "Thiết lập": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup; ảnh screenshots/hrbp2/cycles-q1-progress__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q1/2026; ô "Ngày bắt đầu"=01/01/2026; ô "Ngày kết thúc"=31/03/2026; ô "Chọn thời điểm"=01/04/2026; ô "Chọn thời điểm"=12/04/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q1-progress__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 139 / 146 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/04/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 8
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=tasks → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-progress__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 7 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 3 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 6 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 78 \| 71 \| 7 \| 91%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-progress__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-progress__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân
  - Tab "Kết quả": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results; ảnh screenshots/hrbp2/cycles-q1-progress__tab-ket-qua.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.15
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 1 nhân sự xếp loại tốt / 15 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: KD Lương Khánh Duy Kỹ sư Fullstack \| ERP Portal \| 4.13 \| Tốt \| — \| 
    - Phân trang: 1 2
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box
- Nút "Xem thiết lập": điều hướng → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
- Nút "Xem kết quả": điều hướng → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` — detail — cycles-q1-results
- Ảnh: screenshots/hrbp2/cycles-q1-results.png
- Tiêu đề h1: DEV8 · Q1/2026 Đã kết thúc | h2: Kết quả tổng quan; Phân bố kết quả đánh giá; Top kết quả
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.15
- Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 1 nhân sự xếp loại tốt / 15 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
- Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: KD Lương Khánh Duy Kỹ sư Fullstack \| ERP Portal \| 4.13 \| Tốt \| — \| 
- Phân trang: 1 2
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả
  - Tab "Tổng quan": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=overview; ảnh screenshots/hrbp2/cycles-q1-results__tab-tong-quan.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Xem kết quả": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results
  - Tab "Thiết lập": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=overview → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup; ảnh screenshots/hrbp2/cycles-q1-results__tab-thiet-lap.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q1/2026; ô "Ngày bắt đầu"=01/01/2026; ô "Ngày kết thúc"=31/03/2026; ô "Chọn thời điểm"=01/04/2026; ô "Chọn thời điểm"=12/04/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=tasks; ảnh screenshots/hrbp2/cycles-q1-results__tab-phieu-danh-gia.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 139 / 146 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/04/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 8
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=tasks → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-results__tab-tien-do.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 7 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 3 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 6 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 78 \| 71 \| 7 \| 91%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-results__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage; ảnh screenshots/hrbp2/cycles-q1-results__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân
  - Tab "Kết quả": URL /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress?tab=coverage → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results; ảnh screenshots/hrbp2/cycles-q1-results__tab-ket-qua.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q1/2026 DEV8 · Q1/2026 Đã kết thúc 01/01/2026 – 31/03/2026 40 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.15
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 1 nhân sự xếp loại tốt / 15 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: KD Lương Khánh Duy Kỹ sư Fullstack \| ERP Portal \| 4.13 \| Tốt \| — \| 
    - Phân trang: 1 2
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box
- Nút "Xem thiết lập": điều hướng → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Xem biểu đồ 9-Box": điều hướng → /cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 0 nhân sự xuất sắc / 1 nhân sự xếp loại tốt / 15 nhân sự cần cải thiện
- Click-through: {"via":"link-in-first-row","href":"/results/c26f0346-f057-431f-98ba-870dc08b45b8/review","to":"/results/c26f0346-f057-431f-98ba-870dc08b45b8/review","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` — detail — cycles-q1-nine-box
- Ảnh: screenshots/hrbp2/cycles-q1-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hrbp2] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/hrbp2/projects-ID__own.png
- Tiêu đề h1: DEV8-BNK — Banking Gateway
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Chuyển đổi đồng loạt Thay PM/TL Phân công nhân sự Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thá
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án / Chuyển đổi đồng loạt / Thay PM/TL / Phân công nhân sự / Đổi Head
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/hrbp2/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Chuyển đổi đồng loạt Thay PM/TL Phân công nhân sự Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thá
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án / Chuyển đổi đồng loạt / Thay PM/TL / Phân công nhân sự / Đổi Head
    - Scroll trang: không
    - Modal "Chuyển đổi đồng loạt": tiêu đề "Chuyển đổi phân công đồng loạt (1 giao dịch)", field [], nút [Close, + Thêm nhân sự mới, Hủy, Xác nhận chuyển đổi]; ảnh screenshots/hrbp2/projects-ID__own__tab-tong-quan__modal-chuyen-doi-dong-loat.png
    - Modal "Thay PM/TL": tiêu đề "Thay thế Quản lý dự án / Trưởng nhóm kỹ thuật", field [Vai trò cần thay, Người đảm nhiệm mới, Tỷ lệ phân bổ (%), Ngày hiệu lực, Lý do thay thế], nút [Close, Increase Value, Decrease Value, Hủy, Xác nhận]; ảnh screenshots/hrbp2/projects-ID__own__tab-tong-quan__modal-thay-pm-tl.png
    - Modal "Phân công nhân sự": tiêu đề "Phân công nhân sự vào dự án", field [Nhân sự, Vai trò, Tỷ lệ phân bổ (Allocation %, 1–100), Từ ngày, Đến ngày (tùy chọn)], nút [Close, Increase Value, Decrease Value, Hủy, Phân công]; ảnh screenshots/hrbp2/projects-ID__own__tab-tong-quan__modal-phan-cong-nhan-su.png
    - Modal "Đổi Head": tiêu đề "Đổi BU Head phụ trách dự án", field [BU Head phụ trách, Ngày hiệu lực, Lý do thay đổi], nút [Close, Hủy, Xác nhận]; ảnh screenshots/hrbp2/projects-ID__own__tab-tong-quan__modal-doi-head.png
  - Tab "Phân bổ nhân sự": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/hrbp2/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Chuyển đổi đồng loạt Thay PM/TL Phân công nhân sự Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (19) Nhân sự Vai tr
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án / Chuyển đổi đồng loạt / Thay PM/TL / Phân công nhân sự / Đổi vai trò/% / Hành động cho Bùi Hải Đăng / Hành động cho Đinh Bảo Linh / Hành động cho Võ Đình Khôi / Hành động cho Phan Đức Long / Hành động cho Nguyễn Hữu Tín / Hành động cho Lê Thị Hương / Hành động cho Trần Thu Giang / Hành động cho Phan Tuấn Vũ / Hành động cho Hồ Kim Chi / Hành động cho Bùi Minh Đức / Hành động cho Trương Xuân Vinh / Hành động cho Đặng Gia Hân / Hành động cho Nguyễn Tường Vi / Hành động cho Huỳnh Quốc Huy / Hành động cho Cao Hồng Phúc
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực | Thao tác]; 19 dòng hiển thị; cột sort=5; mẫu: HĐ Bùi Hải Đăng Kiến trúc sư tích hợp \| Trưởng nhóm kỹ thuật \| 40% \| 23/11/2026 \| Hiện tại \| Đang tham gia \| 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Chuyển đổi đồng loạt": tiêu đề "Chuyển đổi phân công đồng loạt (1 giao dịch)", field [], nút [Close, + Thêm nhân sự mới, Hủy, Xác nhận chuyển đổi]; ảnh screenshots/hrbp2/projects-ID__own__tab-phan-bo-nhan-su__modal-chuyen-doi-dong-loat.png
    - Modal "Thay PM/TL": tiêu đề "Thay thế Quản lý dự án / Trưởng nhóm kỹ thuật", field [Vai trò cần thay, Người đảm nhiệm mới, Tỷ lệ phân bổ (%), Ngày hiệu lực, Lý do thay thế], nút [Close, Increase Value, Decrease Value, Hủy, Xác nhận]; ảnh screenshots/hrbp2/projects-ID__own__tab-phan-bo-nhan-su__modal-thay-pm-tl.png
    - Modal "Phân công nhân sự": tiêu đề "Phân công nhân sự vào dự án", field [Nhân sự, Vai trò, Tỷ lệ phân bổ (Allocation %, 1–100), Từ ngày, Đến ngày (tùy chọn)], nút [Close, Increase Value, Decrease Value, Hủy, Phân công]; ảnh screenshots/hrbp2/projects-ID__own__tab-phan-bo-nhan-su__modal-phan-cong-nhan-su.png
- Modal/Drawer "Chuyển đổi đồng loạt": tiêu đề "Chuyển đổi phân công đồng loạt (1 giao dịch)"; field []; nút [Close, + Thêm nhân sự mới, Hủy, Xác nhận chuyển đổi]; ảnh screenshots/hrbp2/projects-ID__own__modal-chuyen-doi-dong-loat.png (đã đóng, không lưu)
- Modal/Drawer "Thay PM/TL": tiêu đề "Thay thế Quản lý dự án / Trưởng nhóm kỹ thuật"; field [Vai trò cần thay, Người đảm nhiệm mới, Tỷ lệ phân bổ (%), Ngày hiệu lực, Lý do thay thế]; nút [Close, Increase Value, Decrease Value, Hủy, Xác nhận]; ảnh screenshots/hrbp2/projects-ID__own__modal-thay-pm-tl.png (đã đóng, không lưu)
- Modal/Drawer "Phân công nhân sự": tiêu đề "Phân công nhân sự vào dự án"; field [Nhân sự, Vai trò, Tỷ lệ phân bổ (Allocation %, 1–100), Từ ngày, Đến ngày (tùy chọn)]; nút [Close, Increase Value, Decrease Value, Hủy, Phân công]; ảnh screenshots/hrbp2/projects-ID__own__modal-phan-cong-nhan-su.png (đã đóng, không lưu)
- Modal/Drawer "Đổi Head": tiêu đề "Đổi BU Head phụ trách dự án"; field [BU Head phụ trách, Ngày hiệu lực, Lý do thay đổi]; nút [Close, Hủy, Xác nhận]; ảnh screenshots/hrbp2/projects-ID__own__modal-doi-head.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hrbp2] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail — mentoring-ID__own
- Ảnh: screenshots/hrbp2/mentoring-ID__own.png
- Tiêu đề h1: Đỗ Hải Yến
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/hrbp2/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/hrbp2/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Kỳ đánh giá Hiệu suất Tiềm năng Phân loại N
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Đỗ Hải Yến chưa có kết quả đánh giá nào được công ; th-state: Đỗ Hải Yến chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/hrbp2/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Kế hoạch phát triển (0) Kế hoạch phát triển
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định]
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Đỗ Hải Yến chưa có kế hoạch phát ; th-state: Đỗ Hải Yến chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Đỗ Hải Yến chưa có mục tiêu phát triển. ; th-state: Đỗ Hải Yến chưa có mục tiêu phát triển.
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp2] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail — goals-ID__own
- Ảnh: screenshots/hrbp2/goals-ID__own.png
- Tiêu đề h1: Code review & dẫn dắt buổi review kỹ thuật
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Bản nháp Chờ xác n
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng
- Nút: Mục tiêu phát triển
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/hrbp2/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Bản nháp Chờ xác n
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/hrbp2/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Lịch sử cập nhật t
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định]
    - Nút: Mục tiêu phát triển
    - Empty/alert/result: ant-list-empty-text: Chưa có minh chứng.
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hrbp2] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail — plans-ID__own
- Ảnh: screenshots/hrbp2/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Playwright – kiểm thử hồi quy tự động Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động Chờ nhân viên xác nhận DEV8 · Q3/2026 · Võ Nhật Vy Nhân sự Võ Nhật Vy
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: Playwright – kiểm thử hồi quy tự động Công nghệ /  \| Cơ bản → Đang phát triển \| Thực hành kiểm thử hồi quy \| 25/11/20
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"click-first-row","href":null,"to":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","modalOrDrawer":false}

### [hrbp2] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/hrbp2/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3

### [hrbp2] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/hrbp2/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [hrbp2] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/hrbp2/results-ID-review__pool.png
- Tiêu đề h1: Chi tiết kết quả đánh giá | h2: Nguyễn Đức Anh (DEV8-005)
- Mô tả/nội dung đầu: Danh sách tổng hợp / Kỳ đánh giá / DEV8 · Q3/2026 / Nguyễn Đức Anh Chi tiết kết quả đánh giá DEV8 · Q3/2026 Đã phê duyệt ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior · Phân bổ hiện tại: 100% (1 dự án) Mở toàn màn 
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8)
- Nút: Danh sách tổng hợp / Xem điểm chi tiết từng tiêu chí (5 tiêu chí) / Xem điểm chi tiết từng tiêu chí (4 tiêu chí)
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
- Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | PM | TL | BU Head | Điểm Segment | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=8; mẫu: ERP Portal \| Quản lý dự án \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| — \| — \| 3.80 \| 3.80 \| 100%
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review → /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review (URL KHÔNG đổi); ảnh screenshots/hrbp2/results-ID-review__pool__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Danh sách tổng hợp / Kỳ đánh giá / DEV8 · Q3/2026 / Nguyễn Đức Anh Chi tiết kết quả đánh giá DEV8 · Q3/2026 Đã phê duyệt ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior · Phân bổ hiện tại: 100% (1 dự án) Mở toàn màn 
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8)
    - Nút: Danh sách tổng hợp
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Kết quả đánh giá": URL /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review → /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review (URL KHÔNG đổi); ảnh screenshots/hrbp2/results-ID-review__pool__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách tổng hợp / Kỳ đánh giá / DEV8 · Q3/2026 / Nguyễn Đức Anh Chi tiết kết quả đánh giá DEV8 · Q3/2026 Đã phê duyệt ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior · Phân bổ hiện tại: 100% (1 dự án) Mở toàn màn 
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8)
    - Nút: Danh sách tổng hợp / Xem điểm chi tiết từng tiêu chí (5 tiêu chí) / Xem điểm chi tiết từng tiêu chí (4 tiêu chí)
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | PM | TL | BU Head | Điểm Segment | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=8; mẫu: ERP Portal \| Quản lý dự án \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| — \| — \| 3.80 \| 3.80 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem điểm chi tiết từng tiêu chí (5 tiêu chí)": không mở gì
    - Nút "Xem điểm chi tiết từng tiêu chí (4 tiêu chí)": không mở gì
  - Tab "Lịch sử năng lực (3)": URL /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review → /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review (URL KHÔNG đổi); ảnh screenshots/hrbp2/results-ID-review__pool__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Danh sách tổng hợp / Kỳ đánh giá / DEV8 · Q3/2026 / Nguyễn Đức Anh Chi tiết kết quả đánh giá DEV8 · Q3/2026 Đã phê duyệt ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior · Phân bổ hiện tại: 100% (1 dự án) Mở toàn màn 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (3) / Dự án & Mentoring (8)
    - Nút: Danh sách tổng hợp
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.80 \| 4.10 \| Ô 9 · Ngôi sao kế cận \| Nguyễn Đức Anh · Q3 · kế hoạch khóa sổ ERP. Trong 
    - Scroll trang: không
  - Tab "Phát triển cá nhân (3)": URL /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review → /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review (URL KHÔNG đổi); ảnh screenshots/hrbp2/results-ID-review__pool__tab-phat-trien-ca-nhan-3.png
    - Mô tả/nội dung đầu: Danh sách tổng hợp / Kỳ đánh giá / DEV8 · Q3/2026 / Nguyễn Đức Anh Chi tiết kết quả đánh giá DEV8 · Q3/2026 Đã phê duyệt ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior · Phân bổ hiện tại: 100% (1 dự án) Mở toàn màn 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (3) [mặc định] / Dự án & Mentoring (8)
    - Nút: Danh sách tổng hợp
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 2 dòng hiển thị; cột sort=3; mẫu: Q3 · Quản lý rủi ro & kế hoạch cắt chuyển (cutover \| DEV8 · Q3/2026 \| Huỳnh Quốc Huy \| 100% \| Hoàn thành
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 1 dòng hiển thị; cột sort=3; mẫu: Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Hoạ \| 20/12/2026 \| 100% \| Hoàn thành
    - Scroll trang: không
  - Tab "Dự án & Mentoring (8)": URL /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review → /results/07d296f5-a916-4689-830c-d7e2f600ff2a/review (URL KHÔNG đổi); ảnh screenshots/hrbp2/results-ID-review__pool__tab-du-an-mentoring-8.png
    - Mô tả/nội dung đầu: Danh sách tổng hợp / Kỳ đánh giá / DEV8 · Q3/2026 / Nguyễn Đức Anh Chi tiết kết quả đánh giá DEV8 · Q3/2026 Đã phê duyệt ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior · Phân bổ hiện tại: 100% (1 dự án) Mở toàn màn 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8) [mặc định]
    - Nút: Danh sách tổng hợp
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 2 dòng hiển thị; cột sort=5; mẫu: Manufacturing Dashboard \| Thành viên \| 100% \| 01/10/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 6 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Hoàng Minh Tâm \| 15/06/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang hiệ
    - Scroll trang: không (content có scroll nội bộ)

### [hrbp2] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/hrbp2/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Tổng quan | h2: Quy trình kỳ đánh giá DEV8 · Q4/2026; Phân bổ nhân sự theo dự án; Tình trạng Mentoring; Công việc cần xử lý
- Mô tả/nội dung đầu: Tổng quan Điều phối nhân sự và vận hành các quy trình đánh giá trong BU. DEV8 · Q4/2026 Tổng nhân sự 58 Dự án đang hoạt động 6 Mentor 15 Mentee 48 Quy trình kỳ đánh giá DEV8 · Q4/2026 01/10/2026 – 31/12/2026 Bản nháp 1 C
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026
- Scroll trang: không

## Đối chiếu API GET (hrbp2)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 200 | 60 |
| /employees/directory?pageSize=5 | 200 | 60 |
| /users?pageSize=5 | 200 | 60 |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 200 | 4 |
| /projects?pageSize=5 | 200 | 8 |
| /goals?pageSize=5 | 200 | 22 |
| /development-plans?pageSize=5 | 200 | 30 |
| /mentor-assignments?pageSize=5 | 200 | 51 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 200 | object |
| /assessment-tasks/my-grouped | 200 | 0 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 0 |
| /reports/talent | 404 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 200 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 200 | 48 |
| /cycles/fd3070ac…/nine-box | 200 | object |
| /cycles/fd3070ac…/progress | 200 | object |
| /cycles/fd3070ac…/preview | 200 | object |
| /goals/7fc9b8ea… | 200 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 200 | 1 |
| /mentor-assignments/99357695… | 200 | object |
| /results/07d296f5… | 200 | object |
| /assessment-tasks/d5856b09… | 200 | object |
| /employees/77cfe37c… | 200 | object |

# Role: head1 — Trần Quốc Bảo (Giám đốc đơn vị, Director)
- rolesMask=5; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":true,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":14}
- Header: tên="Trần Quốc Bảo", role badge="BU Head", brand phụ="BU Management"
- Menu avatar: Trần Quốc Bảo BU Head head1@dev8.example.test | Hồ sơ cá nhân | Tài khoản & Phân quyền | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/head1/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/head1/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (head1)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| QUẢN LÝ NHÂN SỰ (mở) | Nhân sự | /employees |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Dự án | /projects |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Kỳ đánh giá | /cycles |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Ma trận 9-Box | /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Rà soát & phê duyệt | /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results |  |  |
| PHÁT TRIỂN (mở) | Phát triển & báo cáo | /reports |  |  |
| CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |

## Tổng hợp route (head1)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Tổng quan BU |  |  |  |
| `/employees` (employees) | mở được | Danh sách nhân sự |  |  |  |
| `/accounts` (accounts) | mở được | Quản lý Tài khoản & Phân quyền |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án | 2 |  |  |
| `/mentoring` (mentoring) | mở được | Mentoring | 2 |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | mở được | Kỳ đánh giá nhân sự |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | mở được | Phát triển & báo cáo | 4 |  |  |
| `/employees/ae950125-0f4a-4c73-8160-8a0328f9298b` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` (cycles-q4-setup) | mở được |  |  |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` (cycles-q4-progress) | mở được |  |  |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` (cycles-q4-results) | mở được |  |  |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` (cycles-q4-nine-box) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` (cycles-q2-setup) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` (cycles-q2-progress) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` (cycles-q2-results) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` (cycles-q2-nine-box) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` (cycles-q1-setup) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` (cycles-q1-progress) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` (cycles-q1-results) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` (cycles-q1-nine-box) | mở được |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được |  |  |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__own) | mở được |  |  |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__own) | mở được | Code review & dẫn dắt buổi review kỹ thu | 3 |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Playwright – k |  |  |  |
| `/tasks/e492e868-1844-49a8-b635-50b03cf81ccc` (tasks-ID__own) | mở được | Đánh giá nhân sự — Nguyễn Đức Anh (DEV8- | 1 |  |  |
| `/tasks/participant/28d3fef6-bf4f-484c-9e22-449f667a0df0` (tasks-participant-ID__own) | mở được | Đánh giá nhân sự — Nguyễn Đức Anh (DEV8- | 1 |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  |  |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | mở được |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Tổng quan BU |  | / |  |

## Chi tiết route (head1)

### [head1] `/` — static — dashboard
- Ảnh: screenshots/head1/dashboard.png
- Tiêu đề h1: Tổng quan BU | h2: Phân bố cấp bậc nhân sự; Tiến độ kỳ đánh giá; Công việc cần xử lý; Xu hướng Performance & Potential (TB)
- Mô tả/nội dung đầu: Tổng quan BU Cập nhật tình hình nhân sự, đánh giá và phát triển của Business Unit. DEV8 · Q4/2026 Số liệu kết quả đánh giá từ kỳ DEV8 · Q3/2026. Tổng nhân sự 58 6 dự án đang hoạt động Nhân tài tiềm năng cao 9 16% tổng nh
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026
- Scroll trang: không (content có scroll nội bộ)
- Click-through: {"via":"first-content-link","href":"/employees","to":"/employees"}

### [head1] `/employees` — static — employees
- Ảnh: screenshots/head1/employees.png
- Tiêu đề h1: Danh sách nhân sự
- Mô tả/nội dung đầu: / Nhân sự / Danh sách nhân sự Danh sách nhân sự Tra cứu và xem thông tin chi tiết nhân sự trong BU. Dự án Tất cả Cấp bậc Tất cả Trạng thái Đang làm việc Đặt lại # Nhân sự Dự án Mentor Performance Potential Ô 9-Box Trạng 
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo mã, họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Đang làm việc; select ""=10
- Bảng 1: cột [# | Nhân sự | Dự án | Mentor | Performance | Potential | Ô 9-Box | Trạng thái | Thao tác]; 10 dòng hiển thị; cột sort=7; mẫu: 1 \| TB Võ Thanh Bình Senior \| — \| — \| — \| — \| — \| Đang làm việc \| Xem chi tiết
- Phân trang: 1 2 3 4 5 6
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","to":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","modalOrDrawer":false}

### [head1] `/accounts` — static — accounts
- Ảnh: screenshots/head1/accounts.png
- Tiêu đề h1: Quản lý Tài khoản & Phân quyền
- Mô tả/nội dung đầu: / Quản trị hệ thống / Tài khoản & Phân quyền Quản lý Tài khoản & Phân quyền Cấp tài khoản đăng nhập, phân quyền vai trò và đặt lại mật khẩu tạm thời. Cấp tài khoản Vai trò Tất cả Trạng thái Tất cả Mật khẩu Tất cả Đặt lại
- Nút: Cấp tài khoản / Đặt lại(disabled) / Phân quyền / Hành động cho Trần Quốc Bảo / Hành động cho Lê Hoàng Nam / Hành động cho Phạm Minh Châu / Hành động cho Hồ Thảo Nguyên / Hành động cho Nguyễn Đức Anh / Hành động cho Đỗ Quỳnh Trang / Hành động cho Phan Tuấn Vũ / Hành động cho Đặng Ngọc Hà / Hành động cho Trịnh Việt Khang / Hành động cho Vũ Thành Công / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Bùi Hải Đăng / Hành động cho Ngô Thanh Tùng / Hành động cho Mai Thùy Dương / Hành động cho Lý Gia Phúc / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh
- Bộ lọc/điều khiển: ô "Tìm theo họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò | Trạng thái | Mật khẩu | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: TB Võ Thanh Bình sysadmin@dev8.example.test \| Quản trị hệ thống Nhân viên \| Hoạt động \| — \| Phân quyền
- Phân trang: 1 2 3
- Scroll trang: không
- Modal/Drawer "Cấp tài khoản": tiêu đề "Cấp tài khoản đăng nhập"; field [Nhân sự, Mật khẩu tạm thời (12-128 ký tự), Vai trò]; nút [Close, Hủy, Tạo tài khoản]; ảnh screenshots/head1/accounts__modal-cap-tai-khoan.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Phân quyền": tiêu đề "Cập nhật vai trò — Võ Thanh Bình"; field [Vai trò hệ thống]; nút [Close, Hủy, Lưu thay đổi]; ảnh screenshots/head1/accounts__modal-phan-quyen.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho Trần Quốc Bảo / Hành động cho Lê Hoàng Nam / Hành động cho Phạm Minh Châu / Hành động cho Hồ Thảo Nguyên / Hành động cho Nguyễn Đức Anh / Hành động cho Đỗ Quỳnh Trang / Hành động cho Phan Tuấn Vũ / Hành động cho Đặng Ngọc Hà / Hành động cho Trịnh Việt Khang / Hành động cho Vũ Thành Công / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Bùi Hải Đăng / Hành động cho Ngô Thanh Tùng / Hành động cho Mai Thùy Dương / Hành động cho Lý Gia Phúc / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh / Hành động cho Huỳnh Quốc Huy / Hành động cho Phạm Yến Nhi
- Click-through: {"via":"click-first-row","href":null,"to":"/accounts","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head1] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/head1/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [head1] `/projects` — static — projects
- Ảnh: screenshots/head1/projects.png
- Tiêu đề h1: Dự án
- Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại
- Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
- Nút: Tạo dự án(disabled) / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Danh sách dự án
  - Tab "Danh sách dự án": URL /projects?search=an → /projects?search=an (URL KHÔNG đổi); ảnh screenshots/head1/projects__tab-danh-sach-du-an.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Bắt đầu Kết thúc Nhân sự Trạng
    - Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
    - Nút: Tạo dự án(disabled) / Đặt lại / Hành động cho Banking Gateway / Hành động cho Manufacturing Dashboard
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."=an; select ""=Tất cả; select ""=Tất cả; select ""=10
    - Bảng 1: cột [Dự án | Quản lý (PM) | Bắt đầu | Kết thúc | Nhân sự | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=6; mẫu: Banking Gateway Khách hàng \| Phan Tuấn Vũ \| 05/01/2026 \| — \| 15 \| Đang thực hiện \| Xem chi tiết
    - Phân trang: 1
    - Scroll trang: không
    - Nút "Tạo dự án": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Đặt lại": /projects
  - Tab "Phân bổ nhân sự": URL /projects?search=an → /projects?tab=allocations; ảnh screenshots/head1/projects__tab-phan-bo-nhan-su.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Dự án / Phân bổ nhân sự Phân bổ nhân sự Theo dõi kế hoạch và phân bổ nhân sự theo từng dự án trong BU. Danh sách dự án Phân bổ nhân sự Dự án Chọn dự án Vai trò Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Danh sách dự án / Phân bổ nhân sự [mặc định]
    - Nút: Đặt lại(disabled)
    - Bộ lọc/điều khiển: select "Chọn dự án"=-; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Thêm phân bổ": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Tạo dự án": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho Banking Gateway / Hành động cho E-commerce Platform / Hành động cho Data Integration Hub / Hành động cho Document Workflow / Hành động cho ERP Portal / Hành động cho Smart Learning / Hành động cho Manufacturing Dashboard / Hành động cho Customer Support Platform
- Click-through: {"via":"link-in-first-row","href":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","to":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","modalOrDrawer":false}

### [head1] `/mentoring` — static — mentoring
- Ảnh: screenshots/head1/mentoring.png
- Tiêu đề h1: Mentoring
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Mentor (0) Nhân sự chưa có Mentor Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại
- Tab: Mentor (0) [mặc định] / Nhân sự chưa có Mentor
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mentor (0)
  - Tab "Mentor (0)": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/head1/mentoring__tab-mentor-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Mentor (0) Nhân sự chưa có Mentor Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Mentor (0) [mặc định] / Nhân sự chưa có Mentor
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."=an; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Nhân sự chưa có Mentor": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/head1/mentoring__tab-nhan-su-chua-co-mentor.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Mentor (0) Nhân sự chưa có Mentor Đặt lại
    - Tab: Mentor (0) / Nhân sự chưa có Mentor [mặc định]
    - Nút: Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên, chức danh..."
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head1] `/goals` — static — goals
- Ảnh: screenshots/head1/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/head1/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/head1/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/head1/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/head1/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/head1/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head1] `/cycles` — static — cycles
- Ảnh: screenshots/head1/cycles.png
- Tiêu đề h1: Kỳ đánh giá nhân sự
- Mô tả/nội dung đầu: / Đánh giá nhân sự / Kỳ đánh giá Kỳ đánh giá nhân sự Quản lý các kỳ đánh giá, theo dõi tiến độ và kết quả đánh giá của toàn BU. Tạo kỳ đánh giá Trạng thái Tất cả Đặt lại
- Nút: Tạo kỳ đánh giá(disabled) / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên kỳ đánh giá..."; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Tạo kỳ đánh giá": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head1] `/tasks` — static — tasks
- Ảnh: screenshots/head1/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q4 Vai trò đánh giá Tất cả Trạng thái Tất cả Đặt lại
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q4; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/head1/tasks__tab-nhan-su-can-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q4 Vai trò đánh giá Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q4; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/head1/tasks__tab-tu-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q4
    - Tab: Nhân sự cần đánh giá (0) / Tự đánh giá (0) [mặc định]
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q4
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head1] `/my/results` — static — my-results
- Ảnh: screenshots/head1/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/plans` — static — plans
- Ảnh: screenshots/head1/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/head1/plans__tab-ke-hoach-cua-nhan-su-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
    - Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/head1/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
    - Tab: Kế hoạch của nhân sự (0) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head1] `/my/history` — static — my-history
- Ảnh: screenshots/head1/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/reports` — static — reports
- Ảnh: screenshots/head1/reports.png
- Tiêu đề h1: Phát triển & báo cáo
- Mô tả/nội dung đầu: Phát triển & báo cáo Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp của BU. Tổng quan IDP Mentoring Báo cáo
- Tab: Tổng quan [mặc định] / IDP / Mentoring / Báo cáo
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /reports → /reports (URL KHÔNG đổi); ảnh screenshots/head1/reports__tab-tong-quan.png
    - Mô tả/nội dung đầu: Phát triển & báo cáo Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp của BU. Tổng quan IDP Mentoring Báo cáo
    - Tab: Tổng quan [mặc định] / IDP / Mentoring / Báo cáo
    - Scroll trang: không
  - Tab "IDP": URL /reports → /reports?tab=idp; ảnh screenshots/head1/reports__tab-idp.png
    - Mô tả/nội dung đầu: Phát triển & báo cáo Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp của BU. Tổng quan IDP Mentoring Báo cáo Năm 2026 Kỳ đánh giá Tất cả Trạng thái Tất cả Bộ lọc nâng cao Đặt lại
    - Tab: Tổng quan / IDP [mặc định] / Mentoring / Báo cáo
    - Nút: Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Mentoring": URL /reports?tab=idp → /reports?tab=mentoring; ảnh screenshots/head1/reports__tab-mentoring.png
    - Mô tả/nội dung đầu: Phát triển & báo cáo Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp của BU. Tổng quan IDP Mentoring Báo cáo Mentor (0) Nhân sự chưa có Mentor Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Tổng quan / IDP / Mentoring [mặc định] / Báo cáo / Mentor (0) [mặc định] / Nhân sự chưa có Mentor
    - Nút: Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Sub-tab "Mentor (0)": URL /reports?tab=mentoring; ảnh screenshots/head1/reports__tab-mentoring__mentor-0.png; Phát triển & báo cáo Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp c
    - Sub-tab "Nhân sự chưa có Mentor": URL /reports?tab=mentoring; ảnh screenshots/head1/reports__tab-mentoring__nhan-su-chua-co-mentor.png; Phát triển & báo cáo Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp c
  - Tab "Báo cáo": URL /reports?tab=mentoring → /reports?tab=report; ảnh screenshots/head1/reports__tab-bao-cao.png
    - Mô tả/nội dung đầu: Phát triển & báo cáo Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp của BU. Tổng quan IDP Mentoring Báo cáo Cấp bậc Tất cả Dự án Tất cả Đặt lại Chọn một kỳ đánh giá để xem báo cáo.
    - Tab: Tổng quan / IDP / Mentoring / Báo cáo [mặc định]
    - Nút: Đặt lại(disabled)
    - Bộ lọc/điều khiển: select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: ant-alert: Chọn một kỳ đánh giá để xem báo cáo.
    - Scroll trang: không
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa

### [head1] `/employees/ae950125-0f4a-4c73-8160-8a0328f9298b` — detail — employees-ID__self
- Ảnh: screenshots/head1/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/head1/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` — detail — cycles-q4-setup
- Ảnh: screenshots/head1/cycles-q4-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` — detail — cycles-q4-progress
- Ảnh: screenshots/head1/cycles-q4-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` — detail — cycles-q4-results
- Ảnh: screenshots/head1/cycles-q4-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` — detail — cycles-q4-nine-box
- Ảnh: screenshots/head1/cycles-q4-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/head1/cycles-q3-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/head1/cycles-q3-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/head1/cycles-q3-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/head1/cycles-q3-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` — detail — cycles-q2-setup
- Ảnh: screenshots/head1/cycles-q2-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` — detail — cycles-q2-progress
- Ảnh: screenshots/head1/cycles-q2-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` — detail — cycles-q2-results
- Ảnh: screenshots/head1/cycles-q2-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` — detail — cycles-q2-nine-box
- Ảnh: screenshots/head1/cycles-q2-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` — detail — cycles-q1-setup
- Ảnh: screenshots/head1/cycles-q1-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` — detail — cycles-q1-progress
- Ảnh: screenshots/head1/cycles-q1-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` — detail — cycles-q1-results
- Ảnh: screenshots/head1/cycles-q1-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` — detail — cycles-q1-nine-box
- Ảnh: screenshots/head1/cycles-q1-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/head1/projects-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail — mentoring-ID__own
- Ảnh: screenshots/head1/mentoring-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail — goals-ID__own
- Ảnh: screenshots/head1/goals-ID__own.png
- Tiêu đề h1: Code review & dẫn dắt buổi review kỹ thuật
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Phản hồi Bản nháp 
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
- Nút: Mục tiêu phát triển
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/head1/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Phản hồi Bản nháp 
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/head1/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Phản hồi Lịch sử c
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định] / Phản hồi
    - Nút: Mục tiêu phát triển
    - Empty/alert/result: ant-list-empty-text: Chưa có minh chứng.
    - Scroll trang: không
  - Tab "Phản hồi": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/head1/goals-ID__own__tab-phan-hoi.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Tổng quan Tiến độ & minh chứng Phản hồi Phản hồi 
    - Tab: Tổng quan / Tiến độ & minh chứng / Phản hồi [mặc định]
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head1] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail — plans-ID__own
- Ảnh: screenshots/head1/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Phát triển & báo cáo / Q3 · Playwright – kiểm thử hồi quy tự động Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động Chờ nhân viên xác nhận DEV8 · Q3/2026 · Võ Nhật Vy Nhân sự Võ Nhật Vy Ment
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: Playwright – kiểm thử hồi quy tự động Công nghệ /  \| Cơ bản → Đang phát triển \| Thực hành kiểm thử hồi quy \| 25/11/20
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"click-first-row","href":null,"to":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","modalOrDrawer":false}

### [head1] `/tasks/e492e868-1844-49a8-b635-50b03cf81ccc` — detail — tasks-ID__own
- Ảnh: screenshots/head1/tasks-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Nguyễn Đức Anh (DEV8-005)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Nguyễn Đức Anh (DEV8-005) Đánh giá nhân sự — Nguyễn Đức Anh (DEV8-005) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu [Performance] Trưởng phòng ban (BU Head) · ERP Portal
- Tab: [Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%) Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."; ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."; ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: [Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%) Đã nộp
  - Tab "[Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%) Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head1] `/tasks/participant/28d3fef6-bf4f-484c-9e22-449f667a0df0` — detail — tasks-participant-ID__own
- Ảnh: screenshots/head1/tasks-participant-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Nguyễn Đức Anh (DEV8-005)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Nguyễn Đức Anh (DEV8-005) Đánh giá nhân sự — Nguyễn Đức Anh (DEV8-005) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu [Performance] Trưởng phòng ban (BU Head) · ERP Portal
- Tab: [Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%) Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."; ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."; ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: [Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%) Đã nộp
  - Tab "[Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%) Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head1] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/head1/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/head1/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [head1] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/head1/results-ID-review__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [head1] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/head1/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Tổng quan BU | h2: Phân bố cấp bậc nhân sự; Tiến độ kỳ đánh giá; Công việc cần xử lý; Xu hướng Performance & Potential (TB)
- Mô tả/nội dung đầu: Tổng quan BU Cập nhật tình hình nhân sự, đánh giá và phát triển của Business Unit. DEV8 · Q4/2026 Số liệu kết quả đánh giá từ kỳ DEV8 · Q3/2026. Tổng nhân sự 58 6 dự án đang hoạt động Nhân tài tiềm năng cao 9 16% tổng nh
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026
- Scroll trang: không (content có scroll nội bộ)
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error) ; [vite] Failed to reload /src/features/tasks/TaskFormPage.tsx. This could be due to syntax errors or 

## Đối chiếu API GET (head1)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 200 | 60 |
| /employees/directory?pageSize=5 | 200 | 60 |
| /users?pageSize=5 | 200 | 60 |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 200 | 4 |
| /projects?pageSize=5 | 200 | 8 |
| /goals?pageSize=5 | 200 | 22 |
| /development-plans?pageSize=5 | 200 | 30 |
| /mentor-assignments?pageSize=5 | 200 | 51 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 200 | object |
| /assessment-tasks/my-grouped | 200 | 12 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 0 |
| /reports/talent | 404 | object |
| /reports/development | 200 | object |
| /cycles/fd3070ac… | 200 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 200 | 48 |
| /cycles/fd3070ac…/nine-box | 200 | object |
| /cycles/fd3070ac…/progress | 200 | object |
| /cycles/fd3070ac…/preview | 200 | object |
| /goals/7fc9b8ea… | 200 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 200 | 1 |
| /mentor-assignments/99357695… | 200 | object |
| /results/07d296f5… | 200 | object |
| /assessment-tasks/d5856b09… | 200 | object |
| /employees/77cfe37c… | 200 | object |

# Role: head2 — Lê Hoàng Nam (Phó giám đốc đơn vị, Director)
- rolesMask=5; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":true,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":7}
- Header: tên="Lê Hoàng Nam", role badge="BU Head", brand phụ="BU Management"
- Menu avatar: Lê Hoàng Nam BU Head head2@dev8.example.test | Hồ sơ cá nhân | Tài khoản & Phân quyền | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/head2/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/head2/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (head2)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| QUẢN LÝ NHÂN SỰ (mở) | Nhân sự | /employees |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Dự án | /projects |  |  |
| QUẢN LÝ NHÂN SỰ (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Kỳ đánh giá | /cycles |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Ma trận 9-Box | /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box |  |  |
| ĐÁNH GIÁ NHÂN TÀI (mở) | Rà soát & phê duyệt | /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results |  |  |
| PHÁT TRIỂN (mở) | Phát triển & báo cáo | /reports |  |  |
| CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |

## Tổng hợp route (head2)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Tổng quan BU |  |  |  |
| `/employees` (employees) | mở được | Danh sách nhân sự |  |  |  |
| `/accounts` (accounts) | mở được | Quản lý Tài khoản & Phân quyền |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án | 2 |  |  |
| `/mentoring` (mentoring) | mở được | Mentoring | 2 |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | mở được | Kỳ đánh giá nhân sự |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được | HN Lê Hoàng Nam (DEV8-002) | 5 |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được | HN Lê Hoàng Nam (DEV8-002) | 5 |  |  |
| `/reports` (reports) | mở được |  |  |  |  |
| `/employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2` (employees-ID__self) | mở được | HN Lê Hoàng Nam (DEV8-002) | 5 |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được | TB Võ Thanh Bình (DEV8-000) | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` (cycles-q4-setup) | mở được | DEV8 · Q4/2026 Bản nháp | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` (cycles-q4-progress) | mở được | DEV8 · Q4/2026 Bản nháp | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` (cycles-q4-results) | mở được | DEV8 · Q4/2026 Bản nháp | 5 |  |  |
| `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` (cycles-q4-nine-box) | mở được | Ma trận nhân tài (9-Box) |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | mở được | DEV8 · Q3/2026 Đã kết thúc | 5 |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | mở được | DEV8 · Q3/2026 Đã kết thúc | 5 |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | mở được |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` (cycles-q2-setup) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` (cycles-q2-progress) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` (cycles-q2-results) | mở được |  |  |  |  |
| `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` (cycles-q2-nine-box) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` (cycles-q1-setup) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` (cycles-q1-progress) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` (cycles-q1-results) | mở được |  |  |  |  |
| `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` (cycles-q1-nine-box) | mở được |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được |  |  |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__own) | mở được |  |  |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__own) | mở được |  |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__own) | mở được |  |  |  |  |
| `/tasks/b9118d12-ea55-4e5d-914a-649e823ddaf2` (tasks-ID__own) | mở được |  |  |  |  |
| `/tasks/participant/7d34a363-7f3e-4554-b793-e83589235e8d` (tasks-participant-ID__own) | mở được |  |  |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  |  |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  |  |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | mở được |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | mở được |  |  |  |  |

## Chi tiết route (head2)

### [head2] `/` — static — dashboard
- Ảnh: screenshots/head2/dashboard.png
- Tiêu đề h1: Tổng quan BU | h2: Phân bố cấp bậc nhân sự; Tiến độ kỳ đánh giá; Công việc cần xử lý; Xu hướng Performance & Potential (TB)
- Mô tả/nội dung đầu: Tổng quan BU Cập nhật tình hình nhân sự, đánh giá và phát triển của Business Unit. DEV8 · Q4/2026 Số liệu kết quả đánh giá từ kỳ DEV8 · Q3/2026. Tổng nhân sự 58 6 dự án đang hoạt động Nhân tài tiềm năng cao 9 16% tổng nh
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026
- Scroll trang: không (content có scroll nội bộ)
- Click-through: {"via":"first-content-link","href":"/employees","to":"/employees"}

### [head2] `/employees` — static — employees
- Ảnh: screenshots/head2/employees.png
- Tiêu đề h1: Danh sách nhân sự
- Mô tả/nội dung đầu: / Nhân sự / Danh sách nhân sự Danh sách nhân sự Tra cứu và xem thông tin chi tiết nhân sự trong BU. Dự án Tất cả Cấp bậc Tất cả Trạng thái Đang làm việc Đặt lại # Nhân sự Dự án Mentor Performance Potential Ô 9-Box Trạng 
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo mã, họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Đang làm việc; select ""=10
- Bảng 1: cột [# | Nhân sự | Dự án | Mentor | Performance | Potential | Ô 9-Box | Trạng thái | Thao tác]; 10 dòng hiển thị; cột sort=7; mẫu: 1 \| TB Võ Thanh Bình Senior \| — \| — \| — \| — \| — \| Đang làm việc \| 
- Phân trang: 1 2 3 4 5 6
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"error":"locator.click: Timeout 3000ms exceeded.\nCall log:\n\u001b[2m  - waiting for locator('.th-workspace-content"}

### [head2] `/accounts` — static — accounts
- Ảnh: screenshots/head2/accounts.png
- Tiêu đề h1: Quản lý Tài khoản & Phân quyền
- Mô tả/nội dung đầu: / Quản trị hệ thống / Tài khoản & Phân quyền Quản lý Tài khoản & Phân quyền Cấp tài khoản đăng nhập, phân quyền vai trò và đặt lại mật khẩu tạm thời. Cấp tài khoản Vai trò Tất cả Trạng thái Tất cả Mật khẩu Tất cả Đặt lại
- Nút: Cấp tài khoản / Đặt lại(disabled) / Phân quyền / Hành động cho Trần Quốc Bảo / Hành động cho Lê Hoàng Nam / Hành động cho Phạm Minh Châu / Hành động cho Hồ Thảo Nguyên / Hành động cho Nguyễn Đức Anh / Hành động cho Đỗ Quỳnh Trang / Hành động cho Phan Tuấn Vũ / Hành động cho Đặng Ngọc Hà / Hành động cho Trịnh Việt Khang / Hành động cho Vũ Thành Công / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Bùi Hải Đăng / Hành động cho Ngô Thanh Tùng / Hành động cho Mai Thùy Dương / Hành động cho Lý Gia Phúc / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh
- Bộ lọc/điều khiển: ô "Tìm theo họ tên, email..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò | Trạng thái | Mật khẩu | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: TB Võ Thanh Bình sysadmin@dev8.example.test \| Quản trị hệ thống Nhân viên \| Hoạt động \| — \| Phân quyền
- Phân trang: 1 2 3
- Scroll trang: không
- Modal/Drawer "Cấp tài khoản": tiêu đề "Cấp tài khoản đăng nhập"; field [Nhân sự, Mật khẩu tạm thời (12-128 ký tự), Vai trò]; nút [Close, Hủy, Tạo tài khoản]; ảnh screenshots/head2/accounts__modal-cap-tai-khoan.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Phân quyền": tiêu đề "Cập nhật vai trò — Võ Thanh Bình"; field [Vai trò hệ thống]; nút [Close, Hủy, Lưu thay đổi]; ảnh screenshots/head2/accounts__modal-phan-quyen.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho Trần Quốc Bảo / Hành động cho Lê Hoàng Nam / Hành động cho Phạm Minh Châu / Hành động cho Hồ Thảo Nguyên / Hành động cho Nguyễn Đức Anh / Hành động cho Đỗ Quỳnh Trang / Hành động cho Phan Tuấn Vũ / Hành động cho Đặng Ngọc Hà / Hành động cho Trịnh Việt Khang / Hành động cho Vũ Thành Công / Hành động cho Hoàng Tuấn Kiệt / Hành động cho Bùi Hải Đăng / Hành động cho Ngô Thanh Tùng / Hành động cho Mai Thùy Dương / Hành động cho Lý Gia Phúc / Hành động cho Võ Đình Khôi / Hành động cho Đinh Bảo Linh / Hành động cho Huỳnh Quốc Huy / Hành động cho Phạm Yến Nhi
- Click-through: {"via":"click-first-row","href":null,"to":"/accounts","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head2] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/head2/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [head2] `/projects` — static — projects
- Ảnh: screenshots/head2/projects.png
- Tiêu đề h1: Dự án
- Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Bắt đầu Kết thúc Nhân sự Trạng
- Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
- Nút: Tạo dự án(disabled) / Đặt lại(disabled) / Hành động cho Banking Gateway / Hành động cho E-commerce Platform / Hành động cho Data Integration Hub / Hành động cho Document Workflow / Hành động cho ERP Portal / Hành động cho Smart Learning / Hành động cho Manufacturing Dashboard / Hành động cho Customer Support Platform
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=10
- Bảng 1: cột [Dự án | Quản lý (PM) | Bắt đầu | Kết thúc | Nhân sự | Trạng thái | Thao tác]; 8 dòng hiển thị; cột sort=6; mẫu: Banking Gateway Khách hàng \| Phan Tuấn Vũ \| 05/01/2026 \| — \| 15 \| Đang thực hiện \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Danh sách dự án
  - Tab "Danh sách dự án": URL /projects?search=an → /projects?search=an (URL KHÔNG đổi); ảnh screenshots/head2/projects__tab-danh-sach-du-an.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Dự án / Danh sách dự án Dự án Quản lý danh sách dự án và phân bổ nhân sự trong BU. Tạo dự án Danh sách dự án Phân bổ nhân sự Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Bắt đầu Kết thúc Nhân sự Trạng
    - Tab: Danh sách dự án [mặc định] / Phân bổ nhân sự
    - Nút: Tạo dự án(disabled) / Đặt lại / Hành động cho Banking Gateway / Hành động cho Manufacturing Dashboard
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."=an; select ""=Tất cả; select ""=Tất cả; select ""=10
    - Bảng 1: cột [Dự án | Quản lý (PM) | Bắt đầu | Kết thúc | Nhân sự | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=6; mẫu: Banking Gateway Khách hàng \| Phan Tuấn Vũ \| 05/01/2026 \| — \| 15 \| Đang thực hiện \| 
    - Phân trang: 1
    - Scroll trang: không
    - Nút "Tạo dự án": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Đặt lại": /projects
  - Tab "Phân bổ nhân sự": URL /projects?search=an → /projects?tab=allocations; ảnh screenshots/head2/projects__tab-phan-bo-nhan-su.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Dự án / Phân bổ nhân sự Phân bổ nhân sự Theo dõi kế hoạch và phân bổ nhân sự theo từng dự án trong BU. Thêm phân bổ Danh sách dự án Phân bổ nhân sự Dự án Banking Gateway Vai trò Tất cả Trạng thái Tất cả Đặt lại Nhân sự
    - Tab: Danh sách dự án / Phân bổ nhân sự [mặc định]
    - Nút: Thêm phân bổ(disabled) / Đặt lại(disabled)
    - Bộ lọc/điều khiển: select ""=Banking Gateway; select ""=Tất cả; select ""=Tất cả; select ""=10
    - Bảng 1: cột [Nhân sự | Vai trò trong dự án | Bắt đầu | Kết thúc | Phân công bởi | Trạng thái | Thao tác]; 10 dòng hiển thị; cột sort=6; mẫu: HĐ Bùi Hải Đăng Kiến trúc sư tích hợp \| Trưởng nhóm kỹ thuật (TL) \| 23/11/2026 \| — \| — \| Đang tham gia \| 
    - Phân trang: 1 2
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Thêm phân bổ": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Tạo dự án": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head2] `/mentoring` — static — mentoring
- Ảnh: screenshots/head2/mentoring.png
- Tiêu đề h1: Mentoring
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Mentor (15) Nhân sự chưa có Mentor (10) Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại Mentor Lĩnh vực hướng dẫn Chuyê
- Tab: Mentor (15) [mặc định] / Nhân sự chưa có Mentor (10)
- Nút: Đặt lại(disabled) / Xem chi tiết
- Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Mentor | Lĩnh vực hướng dẫn | Chuyên môn | Số Mentee | Trạng thái | Thao tác]; 15 dòng hiển thị; cột sort=5; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án · Senior \| Quản trị dự án \| Quản lý dự án \| 5/5 \| Đang hoạt động \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Mentor (15)
  - Tab "Mentor (15)": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/head2/mentoring__tab-mentor-15.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Mentor (15) Nhân sự chưa có Mentor (10) Lĩnh vực Tất cả Trạng thái Tất cả Đặt lại Mentor Lĩnh vực hướng dẫn Chuyê
    - Tab: Mentor (15) [mặc định] / Nhân sự chưa có Mentor (10)
    - Nút: Đặt lại / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm Mentor, Mentee, chuyên môn..."=an; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Mentor | Lĩnh vực hướng dẫn | Chuyên môn | Số Mentee | Trạng thái | Thao tác]; 11 dòng hiển thị; cột sort=5; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án · Senior \| Quản trị dự án \| Quản lý dự án \| 5/5 \| Đang hoạt động \| 
    - Phân trang: 1
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Nhân sự chưa có Mentor (10)": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/head2/mentoring__tab-nhan-su-chua-co-mentor-10.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Mentoring Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn. Mentor (15) Nhân sự chưa có Mentor (10) Đặt lại Nhân sự Chức danh Cấp bậc LP Phạm Lê Phương Kỹ sư Frontend Middle
    - Tab: Mentor (15) / Nhân sự chưa có Mentor (10) [mặc định]
    - Nút: Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên, chức danh..."; select ""=20
    - Bảng 1: cột [Nhân sự | Chức danh | Cấp bậc]; 10 dòng hiển thị; cột sort=3; mẫu: LP Phạm Lê Phương \| Kỹ sư Frontend \| Middle
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"click-first-row","href":null,"to":"/mentoring","modalOrDrawer":false}

### [head2] `/goals` — static — goals
- Ảnh: screenshots/head2/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (20) Trạng thái Tất cả Loại nă
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (20)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát tr ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/head2/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (22) Trạng thái Tất cả Loại nă
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (22)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát tr ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/head2/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Mục tiêu được giao (22)": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content
  - Tab "Mục tiêu được giao (20)": URL /goals → /goals?tab=assigned; ảnh screenshots/head2/goals__tab-muc-tieu-duoc-giao-20.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (20) Trạng thái Tất cả Loại nă
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (20) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: 1 \| HA Nguyễn Hoài An \| Điều phối review mô-đun đối soát Mục tiêu phát tri \| Code review & dẫn dắt buổi review kỹ thu
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/head2/goals__tab-muc-tieu-duoc-giao-20__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/head2/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head2] `/cycles` — static — cycles
- Ảnh: screenshots/head2/cycles.png
- Tiêu đề h1: Kỳ đánh giá nhân sự
- Mô tả/nội dung đầu: / Đánh giá nhân sự / Kỳ đánh giá Kỳ đánh giá nhân sự Quản lý các kỳ đánh giá, theo dõi tiến độ và kết quả đánh giá của toàn BU. Tạo kỳ đánh giá Trạng thái Tất cả Đặt lại Kỳ đánh giá Kỳ quan sát Thời gian nộp phiếu Trạng 
- Nút: Tạo kỳ đánh giá(disabled) / Đặt lại(disabled) / Hành động cho DEV8 · Q4/2026 / Hành động cho DEV8 · Q3/2026 / Hành động cho DEV8 · Q2/2026 / Hành động cho DEV8 · Q1/2026
- Bộ lọc/điều khiển: ô "Tìm theo tên kỳ đánh giá..."; select ""=Tất cả; select ""=10
- Bảng 1: cột [Kỳ đánh giá | Kỳ quan sát | Thời gian nộp phiếu | Trạng thái | Tiến độ nộp phiếu | Nhân sự | Thao tác]; 4 dòng hiển thị; cột sort=6; mẫu: DEV8 · Q4/2026 \| 01/10/2026 – 31/12/2026 \| 01/01/2027 – 12/01/2027 \| Bản nháp \| 0% \| 52 \| 
- Phân trang: 1
- Scroll trang: không
- Nút "Tạo kỳ đánh giá": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Hành động cho DEV8 · Q4/2026 / Hành động cho DEV8 · Q3/2026 / Hành động cho DEV8 · Q2/2026 / Hành động cho DEV8 · Q1/2026
- Click-through: {"via":"link-in-first-row","href":"/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup","to":"/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup","modalOrDrawer":false}

### [head2] `/tasks` — static — tasks
- Ảnh: screenshots/head2/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (2) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (2) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled) / Xem chi tiết
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=2; mẫu: TV Phan Tuấn Vũ Senior \| BU Head \| Banking Gateway \| 100% 1/1 phiếu đã nộp \| Đã hoàn thành \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (2)
  - Tab "Nhân sự cần đánh giá (2)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/head2/tasks__tab-nhan-su-can-danh-gia-2.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (2) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (2) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=2; mẫu: TV Phan Tuấn Vũ Senior \| BU Head \| Banking Gateway \| 100% 1/1 phiếu đã nộp \| Đã hoàn thành \| 
    - Phân trang: 1
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/head2/tasks__tab-tu-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (2) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Kỳ đánh giá Hạn nộp Đã nộ
    - Tab: Nhân sự cần đánh giá (2) / Tự đánh giá (0) [mặc định]
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q3; select ""=20
    - Bảng 1: cột [Kỳ đánh giá | Hạn nộp | Đã nộp lúc | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=0
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kỳ đánh giá Hạn nộp Đã nộp lúc Trạng thái Thao tác Bạn chưa có phiếu tự đánh giá trong kỳ này. ; th-state: Bạn chưa có phiếu tự đánh giá trong kỳ này. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"click-first-row","href":null,"to":"/tasks","modalOrDrawer":false}

### [head2] `/my/results` — static — my-results
- Ảnh: screenshots/head2/my-results.png
- Tiêu đề h1: HN Lê Hoàng Nam (DEV8-002)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/head2/my-results__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/head2/my-results__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/head2/my-results__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/head2/my-results__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Lê Hoàng Nam chưa có kế hoạch phát triển (IDP) nào. I ; th-state: Lê Hoàng Nam chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bở ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Lê Hoàng Nam chưa có mục tiêu phát triển nào. Chưa  ; th-state: Lê Hoàng Nam chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nh
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/head2/my-results__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Lê Hoàng Nam chưa được phân công vào dự án nào. Nhân sự ch ; th-state: Lê Hoàng Nam chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL. ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Lê Hoàng Nam chưa có quan hệ Mentoring nào (chưa có Mentor, cũng ch ; th-state: Lê Hoàng Nam chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại mà
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head2] `/plans` — static — plans
- Ảnh: screenshots/head2/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/head2/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (21) Kế hoạch của tôi (0) Năm 2026 Kỳ
    - Tab: Kế hoạch của nhân sự (21) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Kế hoạch phát triển | Mentor | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kế hoạch phát triển Mentor Tiến độ Hạn hoàn thành Trạng thái Thao tác Bạn chưa có kế hoạch phát triển cá nhân ; th-state: Bạn chưa có kế hoạch phát triển cá nhân nào. Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố. ; anticon: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Kế hoạch của nhân sự (21)": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"link-in-first-row","href":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","to":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head2] `/my/history` — static — my-history
- Ảnh: screenshots/head2/my-history.png
- Tiêu đề h1: HN Lê Hoàng Nam (DEV8-002)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
- Scroll trang: không
- Tab mặc định: Lịch sử năng lực (0)
  - Tab "Thông tin nhân viên": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/head2/my-history__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/head2/my-history__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/head2/my-history__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/head2/my-history__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Lê Hoàng Nam chưa có kế hoạch phát triển (IDP) nào. I ; th-state: Lê Hoàng Nam chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bở ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Lê Hoàng Nam chưa có mục tiêu phát triển nào. Chưa  ; th-state: Lê Hoàng Nam chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nh
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/head2/my-history__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Lê Hoàng Nam chưa được phân công vào dự án nào. Nhân sự ch ; th-state: Lê Hoàng Nam chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL. ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Lê Hoàng Nam chưa có quan hệ Mentoring nào (chưa có Mentor, cũng ch ; th-state: Lê Hoàng Nam chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại mà
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head2] `/reports` — static — reports
- Ảnh: screenshots/head2/reports.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- Nút "Xem IDP": điều hướng → /reports?tab=idp
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mentoring
- Click-through: {"via":"link-in-first-row","href":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","to":"/employees/77cfe37c-b044-47d7-b489-03cb715e79b4","modalOrDrawer":false}

### [head2] `/employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2` — detail — employees-ID__self
- Ảnh: screenshots/head2/employees-ID__self.png
- Tiêu đề h1: HN Lê Hoàng Nam (DEV8-002)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 → /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 → /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 → /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__self__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 → /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__self__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Lê Hoàng Nam chưa có kế hoạch phát triển (IDP) nào. I ; th-state: Lê Hoàng Nam chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bở ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Lê Hoàng Nam chưa có mục tiêu phát triển nào. Chưa  ; th-state: Lê Hoàng Nam chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nh
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 → /employees/3f55a3dd-2b0d-4b95-aab6-6579551f67e2 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__self__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HN Lê Hoàng Nam (DEV8-002) Phó giám đốc đơn vị · Director Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Lê Hoàng Nam chưa được phân công vào dự án nào. Nhân sự ch ; th-state: Lê Hoàng Nam chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL. ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Lê Hoàng Nam chưa có quan hệ Mentoring nào (chưa có Mentor, cũng ch ; th-state: Lê Hoàng Nam chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại mà
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head2] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/head2/employees-ID__other.png
- Tiêu đề h1: TB Võ Thanh Bình (DEV8-000)
- Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
- Nút: Danh sách nhân sự
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__other__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__other__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__other__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__other__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (0)
    - Nút: Danh sách nhân sự
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào.  ; th-state: Võ Thanh Bình chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, b ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa ; th-state: Võ Thanh Bình chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính n
    - Scroll trang: không
  - Tab "Dự án & Mentoring (0)": URL /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 → /employees/77cfe37c-b044-47d7-b489-03cb715e79b4 (URL KHÔNG đổi); ảnh screenshots/head2/employees-ID__other__tab-du-an-mentoring-0.png
    - Mô tả/nội dung đầu: Danh sách nhân sự / Nhân sự / Võ Thanh Bình (DEV8-000) TB Võ Thanh Bình (DEV8-000) Quản trị hệ thống · Senior Đang làm việc Phân bổ: 0% (0 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nh
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (0) [mặc định]
    - Nút: Danh sách nhân sự
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 0 dòng hiển thị; cột sort=5
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Dự án Vai trò Allocation Từ ngày Đến ngày Hiệu lực Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự c ; th-state: Võ Thanh Bình chưa được phân công vào dự án nào. Nhân sự chưa có dự án nên sẽ không có phiếu đánh giá từ PM/TL ; anticon:  ; ant-table: Quan hệ Từ ngày Đến ngày Lý do Trạng thái Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng c ; th-state: Võ Thanh Bình chưa có quan hệ Mentoring nào (chưa có Mentor, cũng chưa là Mentor của ai). HRBP phân công tại m
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách nhân sự
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [head2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup` — detail — cycles-q4-setup
- Ảnh: screenshots/head2/cycles-q4-setup.png
- Tiêu đề h1: DEV8 · Q4/2026 Bản nháp | h2: Thiết lập thông tin chung; Thông tin thiết lập
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá 3 
- Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
- Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
- Scroll trang: không
- Tab mặc định: Thiết lập
  - Tab "Tổng quan": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview; ảnh screenshots/head2/cycles-q4-setup__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
  - Tab "Thiết lập": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup; ảnh screenshots/head2/cycles-q4-setup__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá 3 
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Tiến độ": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kết quả": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}

### [head2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress` — detail — cycles-q4-progress
- Ảnh: screenshots/head2/cycles-q4-progress.png
- Tiêu đề h1: DEV8 · Q4/2026 Bản nháp | h2: Quy trình đánh giá; Chuẩn bị; Tiến độ hoàn thành; Tình trạng nhân sự; Thông tin kỳ đánh giá
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
- Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress (URL KHÔNG đổi); ảnh screenshots/head2/cycles-q4-progress__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
  - Tab "Thiết lập": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup; ảnh screenshots/head2/cycles-q4-progress__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá 3 
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Tiến độ": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kết quả": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút "Xem thiết lập": điều hướng → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results` — detail — cycles-q4-results
- Ảnh: screenshots/head2/cycles-q4-results.png
- Tiêu đề h1: DEV8 · Q4/2026 Bản nháp | h2: Kết quả tổng quan; Phân bố kết quả đánh giá; Top kết quả
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan — / 5.0
- Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled) / 0 nhân sự xuất sắc / 0 nhân sự xếp loại tốt / 0 nhân sự cần cải thiện / Đặt lại(disabled) / Xem chi tiết(disabled) / Xem biểu đồ 9-Box(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: ĐA Nguyễn Đức Anh Quản lý dự án \| — \| — \| Chưa có kết quả \| — \| 
- Phân trang: 1 2 3
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả
  - Tab "Tổng quan": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview; ảnh screenshots/head2/cycles-q4-results__tab-tong-quan.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá 1 Chuẩ
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo(disabled)
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
  - Tab "Thiết lập": URL /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/progress?tab=overview → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup; ảnh screenshots/head2/cycles-q4-results__tab-thiet-lap.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 DEV8 · Q4/2026 Bản nháp 01/10/2026 – 31/12/2026 52 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá 3 
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo(disabled) / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q4/2026; ô "Ngày bắt đầu"=01/10/2026; ô "Ngày kết thúc"=31/12/2026; ô "Chọn thời điểm"=01/01/2027; ô "Chọn thời điểm"=12/01/2027; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Tiến độ": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Kết quả": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút "Xem thiết lập": điều hướng → /cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/setup
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Xem biểu đồ 9-Box": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 0 nhân sự xuất sắc / 0 nhân sự xếp loại tốt / 0 nhân sự cần cải thiện
- Click-through: {"via":"click-first-row","href":null,"to":"/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/results","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head2] `/cycles/7d1332ae-924e-4a88-80ba-fb8c22357426/nine-box` — detail — cycles-q4-nine-box
- Ảnh: screenshots/head2/cycles-q4-nine-box.png
- Tiêu đề h1: Ma trận nhân tài (9-Box) | h2: Box 9 - Nhân tài xuất sắc; Phân bố nhân sự theo 9-Box; Biến động so với kỳ trước (DEV8 · Q3/2026 → DEV8 · Q4/2026)
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q4/2026 / Ma trận 9-Box Ma trận nhân tài (9-Box) Phân loại nhân sự theo Hiệu suất (Performance) và Tiềm năng (Potential) để định hướng phát triển. Kỳ đánh giá DEV8 · Q4/2026 Dự án Tất cả
- Nút: Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 0 / Box 8 Tiềm năng cao 0 / Box 9 Nhân tài xuất sắc 0 / Box 4 Cần cải thiện hiệu suất 0 / Box 5 Nhân sự nòng cốt 0 / Box 6 Hiệu suất cao 0 / Box 1 Cần hỗ trợ đặc biệt 0 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 0 / Xem danh sách nhân viên
- Bộ lọc/điều khiển: select ""=DEV8 · Q4/2026; select "Tất cả"=-; select "Tất cả"=-
- Empty/alert/result: head-nine-empty: Chưa có nhân sự đủ dữ liệu ở cả hai kỳ.
- Scroll trang: không (content có scroll nội bộ)
- Modal/Drawer "Xem danh sách nhân viên": tiêu đề "Ô 9 — Ngôi sao kế cận (0 nhân sự)"; field []; nút [Close]; ảnh screenshots/head2/cycles-q4-nine-box__modal-xem-danh-sach-nhan-vien.png (đã đóng, không lưu)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / Box 7 Tiềm năng chưa khai thác 0 / Box 8 Tiềm năng cao 0 / Box 9 Nhân tài xuất sắc 0 / Box 4 Cần cải thiện hiệu suất 0 / Box 5 Nhân sự nòng cốt 0 / Box 6 Hiệu suất cao 0 / Box 1 Cần hỗ trợ đặc biệt 0 / Box 2 Cần định hướng 0 / Box 3 Chuyên gia ổn định 0
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [head2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/head2/cycles-q3-setup.png
- Tiêu đề h1: DEV8 · Q3/2026 Đã kết thúc | h2: Thiết lập thông tin chung; Thông tin thiết lập
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
- Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q3/2026; ô "Ngày bắt đầu"=01/07/2026; ô "Ngày kết thúc"=30/09/2026; ô "Chọn thời điểm"=01/10/2026; ô "Chọn thời điểm"=12/10/2026; ô "Mẫu đánh giá"=v1
- Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
- Scroll trang: không
- Tab mặc định: Thiết lập
  - Tab "Tổng quan": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=overview; ảnh screenshots/head2/cycles-q3-setup__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Xem kết quả": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results
  - Tab "Thiết lập": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=overview → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup; ảnh screenshots/head2/cycles-q3-setup__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q3/2026; ô "Ngày bắt đầu"=01/07/2026; ô "Ngày kết thúc"=30/09/2026; ô "Chọn thời điểm"=01/10/2026; ô "Chọn thời điểm"=12/10/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks; ảnh screenshots/head2/cycles-q3-setup__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 188 / 197 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/10/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 10
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/head2/cycles-q3-setup__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 9 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 0 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 8 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 93 \| 84 \| 9 \| 90%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/head2/cycles-q3-setup__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/head2/cycles-q3-setup__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
  - Tab "Kết quả": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results; ảnh screenshots/head2/cycles-q3-setup__tab-ket-qua.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 3 nhân sự xếp loại tốt / 24 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: XV Trương Xuân Vinh Kỹ sư Backend \| Banking Gateway \| 4.13 \| Tốt \| ▲ +0.20 \| 
    - Phân trang: 1 2 3
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
- Click-through: {"via":"first-content-link","href":"/cycles","to":"/cycles"}

### [head2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/head2/cycles-q3-progress.png
- Tiêu đề h1: DEV8 · Q3/2026 Đã kết thúc | h2: Quy trình đánh giá; Đã kết thúc; Tiến độ hoàn thành; Tình trạng nhân sự; Thông tin kỳ đánh giá
- Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
- Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
- Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress (URL KHÔNG đổi); ảnh screenshots/head2/cycles-q3-progress__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Quy trình đánh giá Chu
    - Tab: Tổng quan [mặc định] / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Xem kết quả
    - Scroll trang: không
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Xem kết quả": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results
  - Tab "Thiết lập": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup; ảnh screenshots/head2/cycles-q3-progress__tab-thiet-lap.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 1 Thông tin chung 2 Phạm vi đánh giá
    - Tab: Tổng quan / Thiết lập [mặc định] / Phiếu đánh giá / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xuất báo cáo / 1 Thông tin chung / 2 Phạm vi đánh giá / 3 Tiêu chí & thang điểm / 4 Mẫu phiếu đánh giá / 5 Xác nhận & kích hoạt / Hủy / Tiếp tục
    - Bộ lọc/điều khiển: ô "Tên kỳ đánh giá"=DEV8 · Q3/2026; ô "Ngày bắt đầu"=01/07/2026; ô "Ngày kết thúc"=30/09/2026; ô "Chọn thời điểm"=01/10/2026; ô "Chọn thời điểm"=12/10/2026; ô "Mẫu đánh giá"=v1
    - Field label: Tên kỳ đánh giá, Thời gian đánh giá, Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
  - Tab "Phiếu đánh giá": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks; ảnh screenshots/head2/cycles-q3-progress__tab-phieu-danh-gia.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả 95% 188 / 197 phiếu Tì
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá [mặc định] / Tiến độ / Kết quả
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, người đánh giá..."; select ""=Tất cả; select ""=Phiếu được tính; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự được đánh giá | Vai trò đánh giá | Người đánh giá | Dự án | Trạng thái | Ngày gửi | Thao tác]; 20 dòng hiển thị; cột sort=6; mẫu: ĐA Nguyễn Đức Anh Senior \| Mentor \| Huỳnh Quốc Huy \| — \| Đã hoàn thành \| 08/10/2026 \| 
    - Phân trang: 1 2 3 4 5 ••• 10
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
  - Tab "Tiến độ": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=tasks → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/head2/cycles-q3-progress__tab-tien-do.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Tiến độ tổng thể 95% 1
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ [mặc định] / Kết quả / Chi tiết theo dự án [mặc định] / Chi tiết theo nhân sự
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / Đặt lại(disabled) / Phiếu đánh giá quá hạn 9 / Nhân sự thiếu dữ liệu Mentor 0 / Nhân sự thiếu dữ liệu PM và TL 0 / Phiếu đang lưu nháp 0 / Cập nhật tiến độ
    - Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả
    - Bảng 1: cột [Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ]; 8 dòng hiển thị; cột sort=5; mẫu: Không gắn dự án \| 93 \| 84 \| 9 \| 90%
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Cập nhật tiến độ": không mở gì
    - Sub-tab "Chi tiết theo dự án": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/head2/cycles-q3-progress__tab-tien-do__chi-tiet-theo-du-an.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
    - Sub-tab "Chi tiết theo nhân sự": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage; ảnh screenshots/head2/cycles-q3-progress__tab-tien-do__chi-tiet-theo-nhan-su.png; Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân
  - Tab "Kết quả": URL /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress?tab=coverage → /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results; ảnh screenshots/head2/cycles-q3-progress__tab-ket-qua.png
    - Mô tả/nội dung đầu: Danh sách kỳ Kỳ đánh giá / DEV8 · Q3/2026 DEV8 · Q3/2026 Đã kết thúc 01/07/2026 – 30/09/2026 48 nhân sự Mẫu đánh giá v1 Xem thiết lập Xuất báo cáo Tổng quan Thiết lập Phiếu đánh giá Tiến độ Kết quả Kết quả tổng quan 3.08
    - Tab: Tổng quan / Thiết lập / Phiếu đánh giá / Tiến độ / Kết quả [mặc định]
    - Nút: Danh sách kỳ / Xem thiết lập / Xuất báo cáo / 0 nhân sự xuất sắc / 3 nhân sự xếp loại tốt / 24 nhân sự cần cải thiện / Đặt lại(disabled) / Xem biểu đồ 9-Box
    - Bộ lọc/điều khiển: ô "Tìm theo nhân viên, chức danh, dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Dự án | Điểm hiệu suất | Xếp loại | So với kỳ trước | Thao tác]; 20 dòng hiển thị; cột sort=4; mẫu: XV Trương Xuân Vinh Kỹ sư Backend \| Banking Gateway \| 4.13 \| Tốt \| ▲ +0.20 \| 
    - Phân trang: 1 2 3
    - Scroll trang: không (content có scroll nội bộ)
    - Nút "Xem thiết lập": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Nút "Xem biểu đồ 9-Box": /cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/head2/cycles-q3-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/head2/cycles-q3-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/setup` — detail — cycles-q2-setup
- Ảnh: screenshots/head2/cycles-q2-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/progress` — detail — cycles-q2-progress
- Ảnh: screenshots/head2/cycles-q2-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/results` — detail — cycles-q2-results
- Ảnh: screenshots/head2/cycles-q2-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/4a486b13-859d-4671-97e1-c18f7b1273bc/nine-box` — detail — cycles-q2-nine-box
- Ảnh: screenshots/head2/cycles-q2-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/setup` — detail — cycles-q1-setup
- Ảnh: screenshots/head2/cycles-q1-setup.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/progress` — detail — cycles-q1-progress
- Ảnh: screenshots/head2/cycles-q1-progress.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/results` — detail — cycles-q1-results
- Ảnh: screenshots/head2/cycles-q1-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/cycles/85c2e387-d83a-46f9-b1dd-54897b908acc/nine-box` — detail — cycles-q1-nine-box
- Ảnh: screenshots/head2/cycles-q1-nine-box.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/head2/projects-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail — mentoring-ID__own
- Ảnh: screenshots/head2/mentoring-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail — goals-ID__own
- Ảnh: screenshots/head2/goals-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail — plans-ID__own
- Ảnh: screenshots/head2/plans-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/tasks/b9118d12-ea55-4e5d-914a-649e823ddaf2` — detail — tasks-ID__own
- Ảnh: screenshots/head2/tasks-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/tasks/participant/7d34a363-7f3e-4554-b793-e83589235e8d` — detail — tasks-participant-ID__own
- Ảnh: screenshots/head2/tasks-participant-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/head2/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/head2/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/head2/results-ID-review__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [head2] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/head2/unknown-route-catchall.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

## Đối chiếu API GET (head2)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 200 | 60 |
| /employees/directory?pageSize=5 | 200 | 60 |
| /users?pageSize=5 | 200 | 60 |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 200 | 4 |
| /projects?pageSize=5 | 200 | 8 |
| /goals?pageSize=5 | 200 | 22 |
| /development-plans?pageSize=5 | 200 | 30 |
| /mentor-assignments?pageSize=5 | 200 | 51 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 200 | object |
| /assessment-tasks/my-grouped | 200 | 6 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 0 |
| /reports/talent | 404 | object |
| /reports/development | 200 | object |
| /cycles/fd3070ac… | 200 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 200 | 48 |
| /cycles/fd3070ac…/nine-box | 200 | object |
| /cycles/fd3070ac…/progress | 200 | object |
| /cycles/fd3070ac…/preview | 200 | object |
| /goals/7fc9b8ea… | 200 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 200 | 1 |
| /mentor-assignments/99357695… | 200 | object |
| /results/07d296f5… | 200 | object |
| /assessment-tasks/d5856b09… | 200 | object |
| /employees/77cfe37c… | 200 | object |

# Role: quynhtrang — Đỗ Quỳnh Trang (Quản lý dự án, Senior)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":true,"pendingTasksCount":0,"totalTasksCount":39}
- Header: tên="Đỗ Quỳnh Trang", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Đỗ Quỳnh Trang Nhân viên quynhtrang@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/quynhtrang/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/quynhtrang/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (quynhtrang)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Dự án | /projects |  |  |
| PHỐI HỢP (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |

## Tổng hợp route (quynhtrang)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Đỗ Quỳnh Trang |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự | 1 |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá |  |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) |  |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/9b1fc070-ed49-411b-b605-d1377b1e35e2` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/7b6a6cec-7618-47ae-a614-74ac227c456a` (projects-ID__own) | mở được | DEV8-DOC — Document Workflow | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | mở được |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/f52f7552-059c-4078-b390-4c84237e526a` (mentoring-ID__own) | mở được | Vũ Hà Phương | 4 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | mở được |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/5c577f88-2c0f-4603-8882-abb9736f60d7` (goals-ID__own) | mở được | Quản lý stakeholder & phụ thuộc giữa các | 3 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | mở được |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/b215feda-1863-497d-8394-6d9d28002f32` (plans-ID__own) | mở được | Kế hoạch phát triển: Q2 · Quản lý stakeh |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/8d3dc515-6289-4498-945c-1f3e080e41ca` (tasks-ID__own) | mở được | Đánh giá nhân sự — Đỗ Quỳnh Trang (DEV8- | 1 |  |  |
| `/tasks/participant/ed02b6ec-d0bc-4f17-b1f0-ed90206f12c8` (tasks-participant-ID__own) | mở được | Đánh giá nhân sự — Đỗ Quỳnh Trang (DEV8- | 1 |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được | Đánh giá nhân sự — Vũ Thành Công (DEV8-0 | 1 |  |  |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Xin chào, Đỗ Quỳnh Trang |  | / |  |

## Chi tiết route (quynhtrang)

### [quynhtrang] `/` — static — dashboard
- Ảnh: screenshots/quynhtrang/dashboard.png
- Tiêu đề h1: Xin chào, Đỗ Quỳnh Trang | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Đỗ Quỳnh Trang Quản lý dự án · Senior Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độ
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0) / Xem lịch sử các kỳ
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [quynhtrang] `/employees` — static — employees
- Ảnh: screenshots/quynhtrang/employees.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/accounts` — static — accounts
- Ảnh: screenshots/quynhtrang/accounts.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/quynhtrang/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/projects` — static — projects
- Ảnh: screenshots/quynhtrang/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý dự án (PM) Trưởng nhóm (TL) Thành viên Bắ
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Dự án | Quản lý dự án (PM) | Trưởng nhóm (TL) | Thành viên | Bắt đầu | Kết thúc | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=7; mẫu: Document Workflow Nội bộ \| QT Đỗ Quỳnh Trang \| TK Hoàng Tuấn Kiệt \| 10 \| 17/11/2025 \| Đang mở \| Đang thực hiện \| 
- Phân trang: 1
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/7b6a6cec-7618-47ae-a614-74ac227c456a","to":"/projects/7b6a6cec-7618-47ae-a614-74ac227c456a","modalOrDrawer":false}

### [quynhtrang] `/mentoring` — static — mentoring
- Ảnh: screenshots/quynhtrang/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Nhân sự tôi hướng dẫn Không tìm thấy dữ liệu.
- Tab: Nhân sự tôi hướng dẫn [mặc định]
- Empty/alert/result: ant-alert: Không tìm thấy dữ liệu.
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Tab mặc định: Nhân sự tôi hướng dẫn
  - Tab "Nhân sự tôi hướng dẫn": URL /mentoring → /mentoring (URL KHÔNG đổi); ảnh screenshots/quynhtrang/mentoring__tab-nhan-su-toi-huong-dan.png
    - Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Nhân sự tôi hướng dẫn Không tìm thấy dữ liệu.
    - Tab: Nhân sự tôi hướng dẫn [mặc định]
    - Empty/alert/result: ant-alert: Không tìm thấy dữ liệu.
    - Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees

### [quynhtrang] `/goals` — static — goals
- Ảnh: screenshots/quynhtrang/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (1) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: 1 \| Thực hành kế hoạch bàn giao Mục tiêu phát triển từ \| Quản lý stakeholder & phụ thuộc giữa các nhóm Quản \| Đang ph
- Phân trang: 1
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Tab mặc định: Mục tiêu của tôi (1)
  - Tab "Mục tiêu của tôi (1)": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/quynhtrang/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quynhtrang/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Mục tiêu của tôi (0)": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quynhtrang/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [quynhtrang] `/cycles` — static — cycles
- Ảnh: screenshots/quynhtrang/cycles.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/tasks` — static — tasks
- Ảnh: screenshots/quynhtrang/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ.
- Scroll trang: không

### [quynhtrang] `/my/results` — static — my-results
- Ảnh: screenshots/quynhtrang/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quynhtrang] `/plans` — static — plans
- Ảnh: screenshots/quynhtrang/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Năm 2026 Kỳ đánh giá Tất cả Q1 Q2 Q3 Q4 Trạng thái IDP Ô 9-Box
- Bộ lọc/điều khiển: ô "Tìm tiêu đề IDP, nhân sự, Mentor..."; select ""=2026; select "Trạng thái IDP"=-; select "Ô 9-Box"=-; segmented[Tất cả*,Q1,Q2,Q3,Q4]
- Empty/alert/result: th-state-loading: 
- Scroll trang: không

### [quynhtrang] `/my/history` — static — my-history
- Ảnh: screenshots/quynhtrang/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quynhtrang] `/reports` — static — reports
- Ảnh: screenshots/quynhtrang/reports.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/employees/9b1fc070-ed49-411b-b605-d1377b1e35e2` — detail — employees-ID__self
- Ảnh: screenshots/quynhtrang/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quynhtrang] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/quynhtrang/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking

### [quynhtrang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/quynhtrang/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/quynhtrang/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/quynhtrang/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/quynhtrang/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/projects/7b6a6cec-7618-47ae-a614-74ac227c456a` — detail — projects-ID__own
- Ảnh: screenshots/quynhtrang/projects-ID__own.png
- Tiêu đề h1: DEV8-DOC — Document Workflow
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Document Workflow DEV8-DOC — Document Workflow Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-DOC Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đỗ Quỳnh Trang TL hiện tạ
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/7b6a6cec-7618-47ae-a614-74ac227c456a → /projects/7b6a6cec-7618-47ae-a614-74ac227c456a (URL KHÔNG đổi); ảnh screenshots/quynhtrang/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Document Workflow DEV8-DOC — Document Workflow Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-DOC Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đỗ Quỳnh Trang TL hiện tạ
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/7b6a6cec-7618-47ae-a614-74ac227c456a → /projects/7b6a6cec-7618-47ae-a614-74ac227c456a (URL KHÔNG đổi); ảnh screenshots/quynhtrang/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Document Workflow DEV8-DOC — Document Workflow Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (10) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực Ghi chú kết
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực | Ghi chú kết thúc]; 10 dòng hiển thị; cột sort=6; mẫu: QM Võ Quỳnh Mai Chuyên viên phân tích nghiệp vụ \| Thành viên \| 85% \| 05/10/2026 \| Hiện tại \| Đang tham gia \| 
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quynhtrang] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/quynhtrang/projects-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [quynhtrang] `/mentoring/f52f7552-059c-4078-b390-4c84237e526a` — detail — mentoring-ID__own
- Ảnh: screenshots/quynhtrang/mentoring-ID__own.png
- Tiêu đề h1: Vũ Hà Phương
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Vũ Hà Phương Vũ Hà Phương Người hướng dẫn: Đỗ Quỳnh Trang · 06/07/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/f52f7552-059c-4078-b390-4c84237e526a → /mentoring/f52f7552-059c-4078-b390-4c84237e526a (URL KHÔNG đổi); ảnh screenshots/quynhtrang/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Vũ Hà Phương Vũ Hà Phương Người hướng dẫn: Đỗ Quỳnh Trang · 06/07/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/f52f7552-059c-4078-b390-4c84237e526a → /mentoring/f52f7552-059c-4078-b390-4c84237e526a (URL KHÔNG đổi); ảnh screenshots/quynhtrang/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Vũ Hà Phương Vũ Hà Phương Người hướng dẫn: Đỗ Quỳnh Trang · 06/07/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hiệu s
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Vũ Hà Phương chưa có kết quả đánh giá nào được cô ; th-state: Vũ Hà Phương chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/f52f7552-059c-4078-b390-4c84237e526a → /mentoring/f52f7552-059c-4078-b390-4c84237e526a (URL KHÔNG đổi); ảnh screenshots/quynhtrang/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Vũ Hà Phương Vũ Hà Phương Người hướng dẫn: Đỗ Quỳnh Trang · 06/07/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát triể
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch | Định hướng phát triển | Hạn | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Định hướng phát triển Hạn Trạng thái Vũ Hà Phương chưa có kế hoạch phát triển. ; th-state: Vũ Hà Phương chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Chưa có dữ liệu. ; th-state: Chưa có dữ liệu.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/f52f7552-059c-4078-b390-4c84237e526a → /mentoring/f52f7552-059c-4078-b390-4c84237e526a (URL KHÔNG đổi); ảnh screenshots/quynhtrang/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Vũ Hà Phương Vũ Hà Phương Người hướng dẫn: Đỗ Quỳnh Trang · 06/07/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản hồi &
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại / Gửi phản hồi
    - Bộ lọc/điều khiển: ô "Ghi nhận trao đổi, góp ý, định hướng cho mentee..."; select "Liên kết mục tiêu (tùy chọn)"=-
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Field label: Liên kết mục tiêu (tùy chọn), Nội dung phản hồi
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quynhtrang] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/quynhtrang/mentoring-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [quynhtrang] `/goals/5c577f88-2c0f-4603-8882-abb9736f60d7` — detail — goals-ID__own
- Ảnh: screenshots/quynhtrang/goals-ID__own.png
- Tiêu đề h1: Quản lý stakeholder & phụ thuộc giữa các nhóm
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý stakeholder & phụ thuộc giữa các nhóm Quản lý stakeholder & phụ thuộc giữa các nhóm Hoàn thành DEV8-006 — Đỗ Quỳnh Trang Tổng quan Tiến độ & minh chứng Phản hồi Bản nhá
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
- Nút: Mục tiêu phát triển
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/5c577f88-2c0f-4603-8882-abb9736f60d7 → /goals/5c577f88-2c0f-4603-8882-abb9736f60d7 (URL KHÔNG đổi); ảnh screenshots/quynhtrang/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý stakeholder & phụ thuộc giữa các nhóm Quản lý stakeholder & phụ thuộc giữa các nhóm Hoàn thành DEV8-006 — Đỗ Quỳnh Trang Tổng quan Tiến độ & minh chứng Phản hồi Bản nhá
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/5c577f88-2c0f-4603-8882-abb9736f60d7 → /goals/5c577f88-2c0f-4603-8882-abb9736f60d7 (URL KHÔNG đổi); ảnh screenshots/quynhtrang/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý stakeholder & phụ thuộc giữa các nhóm Quản lý stakeholder & phụ thuộc giữa các nhóm Hoàn thành DEV8-006 — Đỗ Quỳnh Trang Tổng quan Tiến độ & minh chứng Phản hồi Lịch sử
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định] / Phản hồi
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
  - Tab "Phản hồi": URL /goals/5c577f88-2c0f-4603-8882-abb9736f60d7 → /goals/5c577f88-2c0f-4603-8882-abb9736f60d7 (URL KHÔNG đổi); ảnh screenshots/quynhtrang/goals-ID__own__tab-phan-hoi.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý stakeholder & phụ thuộc giữa các nhóm Quản lý stakeholder & phụ thuộc giữa các nhóm Hoàn thành DEV8-006 — Đỗ Quỳnh Trang Tổng quan Tiến độ & minh chứng Phản hồi Phản hồ
    - Tab: Tổng quan / Tiến độ & minh chứng / Phản hồi [mặc định]
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quynhtrang] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/quynhtrang/goals-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [quynhtrang] `/plans/b215feda-1863-497d-8394-6d9d28002f32` — detail — plans-ID__own
- Ảnh: screenshots/quynhtrang/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q2 · Quản lý stakeholder & phụ thuộc giữa các nhóm | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q2 · Quản lý stakeholder & phụ thuộc giữa các nhóm Kế hoạch phát triển: Q2 · Quản lý stakeholder & phụ thuộc giữa các nhóm Hoàn thành DEV8 · Q2/2026 · DEV8-006 — Đỗ Quỳnh Trang
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực cần phát triển | Tiêu chí hoàn thành | Hạn | Mục tiêu liên kết | Thao tác]; 1 dòng hiển thị; cột sort=2; mẫu: Quản lý stakeholder & phụ thuộc giữa các nhóm Quản \| Trong buổi bàn giao, trình bày cách chốt trước điề \| 25/08/2026 \
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"link-in-first-row","href":"/goals/5c577f88-2c0f-4603-8882-abb9736f60d7","to":"/goals/5c577f88-2c0f-4603-8882-abb9736f60d7","modalOrDrawer":false}

### [quynhtrang] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/quynhtrang/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [quynhtrang] `/tasks/8d3dc515-6289-4498-945c-1f3e080e41ca` — detail — tasks-ID__own
- Ảnh: screenshots/quynhtrang/tasks-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Đỗ Quỳnh Trang (DEV8-006)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Đỗ Quỳnh Trang (DEV8-006) Đánh giá nhân sự — Đỗ Quỳnh Trang (DEV8-006) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 0/1 phiếu [Tự đánh giá] Tự đánh giá Đã hết hạn Nguồn đánh giá T
- Tab: [Tự đánh giá] Tự đánh giá Đã hết hạn [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."; ô "https://..."
- Scroll trang: không
- Tab mặc định: [Tự đánh giá] Tự đánh giá Đã hết hạn
  - Tab "[Tự đánh giá] Tự đánh giá Đã hết hạn": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quynhtrang] `/tasks/participant/ed02b6ec-d0bc-4f17-b1f0-ed90206f12c8` — detail — tasks-participant-ID__own
- Ảnh: screenshots/quynhtrang/tasks-participant-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Đỗ Quỳnh Trang (DEV8-006)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Đỗ Quỳnh Trang (DEV8-006) Đánh giá nhân sự — Đỗ Quỳnh Trang (DEV8-006) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 0/1 phiếu [Tự đánh giá] Tự đánh giá Đã hết hạn Nguồn đánh giá T
- Tab: [Tự đánh giá] Tự đánh giá Đã hết hạn [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."; ô "https://..."
- Scroll trang: không
- Tab mặc định: [Tự đánh giá] Tự đánh giá Đã hết hạn
  - Tab "[Tự đánh giá] Tự đánh giá Đã hết hạn": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter

### [quynhtrang] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/quynhtrang/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [quynhtrang] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/quynhtrang/tasks-participant-ID__pool.png
- Tiêu đề h1: Đánh giá nhân sự — Vũ Thành Công (DEV8-010)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Vũ Thành Công (DEV8-010) Đánh giá nhân sự — Vũ Thành Công (DEV8-010) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu [Performance] Quản lý dự án (PM) · Document Workflow · 
- Tab: [Performance] Quản lý dự án (PM) · Document Workflow · Thành viên (100%) Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."; ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."; ô "Nhận xét chi tiết theo tiêu chí (tùy chọn)..."
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: [Performance] Quản lý dự án (PM) · Document Workflow · Thành viên (100%) Đã nộp
  - Tab "[Performance] Quản lý dự án (PM) · Document Workflow · Thành viên (100%) Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quynhtrang] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/quynhtrang/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [quynhtrang] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/quynhtrang/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Xin chào, Đỗ Quỳnh Trang | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Đỗ Quỳnh Trang Quản lý dự án · Senior Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độ
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0) / Xem lịch sử các kỳ
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không

## Đối chiếu API GET (quynhtrang)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 2 |
| /goals?pageSize=5 | 200 | 1 |
| /development-plans?pageSize=5 | 200 | 1 |
| /mentor-assignments?pageSize=5 | 200 | 5 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 36 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: quangminh — Trần Quang Minh (Kỹ sư Backend, Middle)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":true,"pendingTasksCount":0,"totalTasksCount":10}
- Header: tên="Trần Quang Minh", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Trần Quang Minh Nhân viên quangminh@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/quangminh/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/quangminh/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (quangminh)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Dự án | /projects |  |  |

## Tổng hợp route (quangminh)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Trần Quang Minh |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá |  |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) |  |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/9155afc4-cac2-4cb6-a4a2-5f46a6ffcb90` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/872211a6-fc38-4e5e-bad7-59208d71d39f` (projects-ID__own) | mở được | DEV8-ERP — ERP Portal | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | mở được |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/1ac06abc-0279-4484-9e60-a8ff444c0367` (mentoring-ID__own) | mở được |  |  |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | mở được |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/b98844ed-962f-4c87-b83c-31e653c59b0c` (goals-ID__own) | mở được |  |  |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | mở được |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/6d1280ea-f7bd-4c0b-8b7b-53ae4b8c237c` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Thiết kế phân  |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  |  |
| `/tasks/f469a71f-b4b3-4188-8d90-1bbfee83aa33` (tasks-ID__own) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/participant/22580f52-71c7-43f0-a4b5-8c3e3d866c85` (tasks-participant-ID__own) | mở được |  |  |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  |  |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / |  |  | / |  |

## Chi tiết route (quangminh)

### [quangminh] `/` — static — dashboard
- Ảnh: screenshots/quangminh/dashboard.png
- Tiêu đề h1: Xin chào, Trần Quang Minh | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Trần Quang Minh Kỹ sư Backend · Middle Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 1 mục tiêu quá hạn Kế hoạch phát triển (IDP) 2 Kế hoạch đang 
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (2) / Xem lịch sử các kỳ
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (2)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [quangminh] `/employees` — static — employees
- Ảnh: screenshots/quangminh/employees.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/accounts` — static — accounts
- Ảnh: screenshots/quangminh/accounts.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/quangminh/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/projects` — static — projects
- Ảnh: screenshots/quangminh/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/872211a6-fc38-4e5e-bad7-59208d71d39f","to":"/projects/872211a6-fc38-4e5e-bad7-59208d71d39f","modalOrDrawer":false}

### [quangminh] `/mentoring` — static — mentoring
- Ảnh: screenshots/quangminh/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu.
- Empty/alert/result: th-state: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu. ; anticon: 
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quangminh] `/goals` — static — goals
- Ảnh: screenshots/quangminh/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (1) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: 1 \| Thực hành mô-đun phân quyền ERP Mục tiêu phát triể \| Thiết kế phân quyền (RBAC) & code review Kỹ năng k \| Đang ph
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (1)
  - Tab "Mục tiêu của tôi (1)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/quangminh/goals__tab-muc-tieu-cua-toi-1.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (1) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: 1 \| Thực hành mô-đun phân quyền ERP Mục tiêu phát triể \| Thiết kế phân quyền (RBAC) & code review Kỹ năng k \| Đang ph
    - Phân trang: 1
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quangminh/goals__tab-muc-tieu-cua-toi-1__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/quangminh/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (1) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=6
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Nhân sự Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Chưa có mục tiêu nào ; th-state: Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quangminh/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quangminh/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [quangminh] `/cycles` — static — cycles
- Ảnh: screenshots/quangminh/cycles.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/tasks` — static — tasks
- Ảnh: screenshots/quangminh/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ.
- Scroll trang: không

### [quangminh] `/my/results` — static — my-results
- Ảnh: screenshots/quangminh/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/plans` — static — plans
- Ảnh: screenshots/quangminh/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Năm 2026 Kỳ đánh giá Tất cả Trạng thái Tất cả Bộ lọc nâng 
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quangminh] `/my/history` — static — my-history
- Ảnh: screenshots/quangminh/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/reports` — static — reports
- Ảnh: screenshots/quangminh/reports.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/employees/9155afc4-cac2-4cb6-a4a2-5f46a6ffcb90` — detail — employees-ID__self
- Ảnh: screenshots/quangminh/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/quangminh/employees-ID__other.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking

### [quangminh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/quangminh/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/quangminh/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/quangminh/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/quangminh/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/projects/872211a6-fc38-4e5e-bad7-59208d71d39f` — detail — projects-ID__own
- Ảnh: screenshots/quangminh/projects-ID__own.png
- Tiêu đề h1: DEV8-ERP — ERP Portal
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-ERP Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đặng Ngọc Hà TL hiện tại Trần Quang Min
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/872211a6-fc38-4e5e-bad7-59208d71d39f → /projects/872211a6-fc38-4e5e-bad7-59208d71d39f (URL KHÔNG đổi); ảnh screenshots/quangminh/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-ERP Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đặng Ngọc Hà TL hiện tại Trần Quang Min
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/872211a6-fc38-4e5e-bad7-59208d71d39f → /projects/872211a6-fc38-4e5e-bad7-59208d71d39f (URL KHÔNG đổi); ảnh screenshots/quangminh/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (15) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực Ghi chú kết thúc KL Lưu K
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực | Ghi chú kết thúc]; 15 dòng hiển thị; cột sort=6; mẫu: KL Lưu Khánh Linh Kỹ sư kiểm thử \| Thành viên \| 100% \| 09/11/2026 \| Hiện tại \| Đang tham gia \| 
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quangminh] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/quangminh/projects-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [quangminh] `/mentoring/1ac06abc-0279-4484-9e60-a8ff444c0367` — detail — mentoring-ID__own
- Ảnh: screenshots/quangminh/mentoring-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/quangminh/mentoring-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [quangminh] `/goals/b98844ed-962f-4c87-b83c-31e653c59b0c` — detail — goals-ID__own
- Ảnh: screenshots/quangminh/goals-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/quangminh/goals-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [quangminh] `/plans/6d1280ea-f7bd-4c0b-8b7b-53ae4b8c237c` — detail — plans-ID__own
- Ảnh: screenshots/quangminh/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Thiết kế phân quyền (RBAC) & code review | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Thiết kế phân quyền (RBAC) & code review Kế hoạch phát triển: Q3 · Thiết kế phân quyền (RBAC) & code review Chờ nhân viên xác nhận DEV8 · Q3/2026 · DEV8-021 — Trần Quang M
- Nút: Danh sách IDP / Xác nhận & Kích hoạt IDP
- Bảng 1: cột [Năng lực cần phát triển | Tiêu chí hoàn thành | Hạn | Mục tiêu liên kết | Thao tác]; 1 dòng hiển thị; cột sort=2; mẫu: Thiết kế phân quyền (RBAC) & code review Kỹ năng k \| Trong buổi bàn giao, trình bày cách giao lại phần  \| 25/11/2026 \
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP / Xác nhận & Kích hoạt IDP
- Click-through: {"via":"click-first-row","href":null,"to":"/plans/6d1280ea-f7bd-4c0b-8b7b-53ae4b8c237c","modalOrDrawer":false}

### [quangminh] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/quangminh/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/tasks/f469a71f-b4b3-4188-8d90-1bbfee83aa33` — detail — tasks-ID__own
- Ảnh: screenshots/quangminh/tasks-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [quangminh] `/tasks/participant/22580f52-71c7-43f0-a4b5-8c3e3d866c85` — detail — tasks-participant-ID__own
- Ảnh: screenshots/quangminh/tasks-participant-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/quangminh/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712

### [quangminh] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/quangminh/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quangminh] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/quangminh/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [quangminh] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/quangminh/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

## Đối chiếu API GET (quangminh)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 1 |
| /goals?pageSize=5 | 200 | 1 |
| /development-plans?pageSize=5 | 200 | 2 |
| /mentor-assignments?pageSize=5 | 200 | 1 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 10 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: hoaian — Nguyễn Hoài An (Kỹ sư Backend, Junior)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":3}
- Header: tên="Nguyễn Hoài An", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Nguyễn Hoài An Nhân viên hoaian@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/hoaian/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/hoaian/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (hoaian)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |

## Tổng hợp route (hoaian)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Nguyễn Hoài An |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá |  |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) |  |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/22dd48de-8521-4e12-b09c-b3f0192775ec` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/872211a6-fc38-4e5e-bad7-59208d71d39f` (projects-ID__own) | mở được | DEV8-ERP — ERP Portal | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/c39425ff-e7c0-4995-922c-393f9abf2ec5` (mentoring-ID__own) | mở được |  |  |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__own) | mở được |  |  |  |  |
| `/plans/c0241005-100d-495f-a66b-d14a0cf0ffa2` (plans-ID__own) | mở được |  |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  |  |
| `/tasks/d2666bc2-6480-4d4e-bf73-da2268cdb618` (tasks-ID__own) | mở được |  |  |  |  |
| `/tasks/participant/a8d616bd-787b-4bf5-9721-f8c19407149d` (tasks-participant-ID__own) | mở được | Đánh giá nhân sự — Nguyễn Hoài An (DEV8- | 1 |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  |  |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / |  |  | / |  |

## Chi tiết route (hoaian)

### [hoaian] `/` — static — dashboard
- Ảnh: screenshots/hoaian/dashboard.png
- Tiêu đề h1: Xin chào, Nguyễn Hoài An | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Nguyễn Hoài An Kỹ sư Backend · Junior Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 Đúng tiến độ Kế hoạch phát triển (IDP) 2 Kế hoạch đang hoạt độ
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (2) / Xem lịch sử các kỳ
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (2)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [hoaian] `/employees` — static — employees
- Ảnh: screenshots/hoaian/employees.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/accounts` — static — accounts
- Ảnh: screenshots/hoaian/accounts.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/hoaian/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/projects` — static — projects
- Ảnh: screenshots/hoaian/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hoaian] `/mentoring` — static — mentoring
- Ảnh: screenshots/hoaian/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu.
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ p ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi c
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hoaian] `/goals` — static — goals
- Ảnh: screenshots/hoaian/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/hoaian/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hoaian/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/hoaian/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hoaian/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/hoaian/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e","to":"/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [hoaian] `/cycles` — static — cycles
- Ảnh: screenshots/hoaian/cycles.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/tasks` — static — tasks
- Ảnh: screenshots/hoaian/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ.
- Scroll trang: không

### [hoaian] `/my/results` — static — my-results
- Ảnh: screenshots/hoaian/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/plans` — static — plans
- Ảnh: screenshots/hoaian/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Năm 2026 Kỳ đánh giá Tất cả Q1 Q2 Q3 Q4 Trạng thái IDP Ô 9-Box
- Bộ lọc/điều khiển: ô "Tìm tiêu đề IDP, nhân sự, Mentor..."; select ""=2026; select "Trạng thái IDP"=-; select "Ô 9-Box"=-; segmented[Tất cả*,Q1,Q2,Q3,Q4]
- Empty/alert/result: th-state-loading: 
- Scroll trang: không

### [hoaian] `/my/history` — static — my-history
- Ảnh: screenshots/hoaian/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/reports` — static — reports
- Ảnh: screenshots/hoaian/reports.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/employees/22dd48de-8521-4e12-b09c-b3f0192775ec` — detail — employees-ID__self
- Ảnh: screenshots/hoaian/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/hoaian/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [hoaian] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/hoaian/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/hoaian/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/hoaian/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/hoaian/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/projects/872211a6-fc38-4e5e-bad7-59208d71d39f` — detail — projects-ID__own
- Ảnh: screenshots/hoaian/projects-ID__own.png
- Tiêu đề h1: DEV8-ERP — ERP Portal
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-ERP Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đặng Ngọc Hà TL hiện tại Trần Quang Min
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/872211a6-fc38-4e5e-bad7-59208d71d39f → /projects/872211a6-fc38-4e5e-bad7-59208d71d39f (URL KHÔNG đổi); ảnh screenshots/hoaian/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-ERP Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đặng Ngọc Hà TL hiện tại Trần Quang Min
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/872211a6-fc38-4e5e-bad7-59208d71d39f → /projects/872211a6-fc38-4e5e-bad7-59208d71d39f (URL KHÔNG đổi); ảnh screenshots/hoaian/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (15) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực Ghi chú kết thúc KL Lưu K
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực | Ghi chú kết thúc]; 15 dòng hiển thị; cột sort=6; mẫu: KL Lưu Khánh Linh Kỹ sư kiểm thử \| Thành viên \| 100% \| 09/11/2026 \| Hiện tại \| Đang tham gia \| 
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hoaian] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/hoaian/projects-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01

### [hoaian] `/mentoring/c39425ff-e7c0-4995-922c-393f9abf2ec5` — detail — mentoring-ID__own
- Ảnh: screenshots/hoaian/mentoring-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/hoaian/mentoring-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [hoaian] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail — goals-ID__own
- Ảnh: screenshots/hoaian/goals-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/plans/c0241005-100d-495f-a66b-d14a0cf0ffa2` — detail — plans-ID__own
- Ảnh: screenshots/hoaian/plans-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/hoaian/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/tasks/d2666bc2-6480-4d4e-bf73-da2268cdb618` — detail — tasks-ID__own
- Ảnh: screenshots/hoaian/tasks-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/tasks/participant/a8d616bd-787b-4bf5-9721-f8c19407149d` — detail — tasks-participant-ID__own
- Ảnh: screenshots/hoaian/tasks-participant-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Nguyễn Hoài An (DEV8-022)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Nguyễn Hoài An (DEV8-022) Đánh giá nhân sự — Nguyễn Hoài An (DEV8-022) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu [Tự đánh giá] Tự đánh giá Đã nộp Nguồn đánh giá Tự đá
- Tab: [Tự đánh giá] Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Nguyễn Hoài An · Q3. Phần tôi theo dõi trong kỳ là API đối soát chi phí. Tôi sẽ phụ trách trọn một thay đổi từ phân tích đến bàn giao.; ô "https://..."
- Scroll trang: không
- Tab mặc định: [Tự đánh giá] Tự đánh giá Đã nộp
  - Tab "[Tự đánh giá] Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [hoaian] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/hoaian/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [hoaian] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/hoaian/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [hoaian] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/hoaian/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [hoaian] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/hoaian/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

## Đối chiếu API GET (hoaian)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 1 |
| /goals?pageSize=5 | 200 | 2 |
| /development-plans?pageSize=5 | 200 | 3 |
| /mentor-assignments?pageSize=5 | 200 | 1 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 3 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 200 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: ducanh — Nguyễn Đức Anh (Quản lý dự án, Senior)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":46}
- Header: tên="Nguyễn Đức Anh", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Nguyễn Đức Anh Nhân viên ducanh@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/ducanh/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/ducanh/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (ducanh)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |

## Tổng hợp route (ducanh)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được |  |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được | ĐA Nguyễn Đức Anh (DEV8-005) | 5 |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/5c298104-f8ef-4190-921a-d531fbdcd989` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/872211a6-fc38-4e5e-bad7-59208d71d39f` (projects-ID__own) | mở được | DEV8-ERP — ERP Portal | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | mở được |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f` (mentoring-ID__own) | mở được | Hoàng Minh Tâm | 4 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d` (goals-ID__own) | mở được | Nghiệp vụ đối soát ERP – Core Banking | 3 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/aa0e2054-3465-457e-a9ad-790e234d99aa` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Nghiệp vụ đối  |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/e3ef6ae6-8c63-43fb-a3d1-46315c5b9645` (tasks-ID__own) | mở được |  |  |  |  |
| `/tasks/participant/28d3fef6-bf4f-484c-9e22-449f667a0df0` (tasks-participant-ID__own) | mở được |  |  |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  |  |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / |  |  | / |  |

## Chi tiết route (ducanh)

### [ducanh] `/` — static — dashboard
- Ảnh: screenshots/ducanh/dashboard.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [ducanh] `/employees` — static — employees
- Ảnh: screenshots/ducanh/employees.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/accounts` — static — accounts
- Ảnh: screenshots/ducanh/accounts.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/ducanh/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/projects` — static — projects
- Ảnh: screenshots/ducanh/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [ducanh] `/mentoring` — static — mentoring
- Ảnh: screenshots/ducanh/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Trạng thái Tất cả Năng lực Tất cả Đặt lại Không tìm thấy dữ liệu.
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên Mentee..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state: Không tìm thấy dữ liệu. ; anticon: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees

### [ducanh] `/goals` — static — goals
- Ảnh: screenshots/ducanh/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (1) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (1) [mặc định] / Mục tiêu được giao (1)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: 1 \| Thực hành kế hoạch khóa sổ ERP Mục tiêu phát triển \| Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Quả \| Đang ph
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (1)
  - Tab "Mục tiêu của tôi (1)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/ducanh/goals__tab-muc-tieu-cua-toi-1.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (1) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (1) [mặc định] / Mục tiêu được giao (1)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: 1 \| Thực hành kế hoạch khóa sổ ERP Mục tiêu phát triển \| Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Quả \| Đang ph
    - Phân trang: 1
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/ducanh/goals__tab-muc-tieu-cua-toi-1__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (1)": URL /goals → /goals?tab=assigned; ảnh screenshots/ducanh/goals__tab-muc-tieu-duoc-giao-1.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (1) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (1) / Mục tiêu được giao (1) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=6; mẫu: 1 \| TH Lê Thị Hương \| Thực hành đối soát UAT giữa ERP và Banking Mục tiê \| Nghiệp vụ đối soát ERP – Core Banking Nghi
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/ducanh/goals__tab-muc-tieu-duoc-giao-1__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/ducanh/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/goals/3b0d0e18-b668-432f-b3bd-17af34afc14a","to":"/goals/3b0d0e18-b668-432f-b3bd-17af34afc14a","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [ducanh] `/cycles` — static — cycles
- Ảnh: screenshots/ducanh/cycles.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/tasks` — static — tasks
- Ảnh: screenshots/ducanh/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/ducanh/tasks__tab-nhan-su-can-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [ducanh] `/my/results` — static — my-results
- Ảnh: screenshots/ducanh/my-results.png
- Tiêu đề h1: ĐA Nguyễn Đức Anh (DEV8-005)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (3)
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8)
- Nút: Tổng quan
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
- Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: ERP Portal \| Quản lý dự án \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/ducanh/my-results__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (3)
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/ducanh/my-results__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (3)
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: ERP Portal \| Quản lý dự án \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/ducanh/my-results__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (3)
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (3) / Dự án & Mentoring (8)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.80 \| 4.10 \| Ô 9 · Ngôi sao kế cận \| Nguyễn Đức Anh · Q3 · kế hoạch khóa sổ ERP. Trong 
    - Scroll trang: không
  - Tab "Phát triển cá nhân (3)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/ducanh/my-results__tab-phat-trien-ca-nhan-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (3)
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (3) [mặc định] / Dự án & Mentoring (8)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 2 dòng hiển thị; cột sort=3; mẫu: Q3 · Quản lý rủi ro & kế hoạch cắt chuyển (cutover \| DEV8 · Q3/2026 \| Huỳnh Quốc Huy \| 100% \| Hoàn thành
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 1 dòng hiển thị; cột sort=3; mẫu: Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Hoạ \| 20/12/2026 \| 100% \| Hoàn thành
    - Scroll trang: không
  - Tab "Dự án & Mentoring (8)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/ducanh/my-results__tab-du-an-mentoring-8.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân ĐA Nguyễn Đức Anh (DEV8-005) Quản lý dự án · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (3)
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (3) / Dự án & Mentoring (8) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 2 dòng hiển thị; cột sort=5; mẫu: Manufacturing Dashboard \| Thành viên \| 100% \| 01/10/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 6 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Hoàng Minh Tâm \| 15/06/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang hiệ
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/my/results","modalOrDrawer":false}

### [ducanh] `/plans` — static — plans
- Ảnh: screenshots/ducanh/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (0) Kế 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/ducanh/plans__tab-ke-hoach-cua-nhan-su-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (0) Kế 
    - Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/ducanh/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (0) Kế 
    - Tab: Kế hoạch của nhân sự (0) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [ducanh] `/my/history` — static — my-history
- Ảnh: screenshots/ducanh/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [ducanh] `/reports` — static — reports
- Ảnh: screenshots/ducanh/reports.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/employees/5c298104-f8ef-4190-921a-d531fbdcd989` — detail — employees-ID__self
- Ảnh: screenshots/ducanh/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [ducanh] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/ducanh/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [ducanh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/ducanh/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/ducanh/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/ducanh/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/ducanh/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/projects/872211a6-fc38-4e5e-bad7-59208d71d39f` — detail — projects-ID__own
- Ảnh: screenshots/ducanh/projects-ID__own.png
- Tiêu đề h1: DEV8-ERP — ERP Portal
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-ERP Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đặng Ngọc Hà TL hiện tại Trần Quang Min
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/872211a6-fc38-4e5e-bad7-59208d71d39f → /projects/872211a6-fc38-4e5e-bad7-59208d71d39f (URL KHÔNG đổi); ảnh screenshots/ducanh/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-ERP Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đặng Ngọc Hà TL hiện tại Trần Quang Min
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/872211a6-fc38-4e5e-bad7-59208d71d39f → /projects/872211a6-fc38-4e5e-bad7-59208d71d39f (URL KHÔNG đổi); ảnh screenshots/ducanh/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / ERP Portal DEV8-ERP — ERP Portal Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (15) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực Ghi chú kết thúc KL Lưu K
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực | Ghi chú kết thúc]; 15 dòng hiển thị; cột sort=6; mẫu: KL Lưu Khánh Linh Kỹ sư kiểm thử \| Thành viên \| 100% \| 09/11/2026 \| Hiện tại \| Đang tham gia \| 
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [ducanh] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/ducanh/projects-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [ducanh] `/mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f` — detail — mentoring-ID__own
- Ảnh: screenshots/ducanh/mentoring-ID__own.png
- Tiêu đề h1: Hoàng Minh Tâm
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Hoàng Minh Tâm Hoàng Minh Tâm Người hướng dẫn: Nguyễn Đức Anh · 15/06/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f → /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f (URL KHÔNG đổi); ảnh screenshots/ducanh/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Hoàng Minh Tâm Hoàng Minh Tâm Người hướng dẫn: Nguyễn Đức Anh · 15/06/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f → /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f (URL KHÔNG đổi); ảnh screenshots/ducanh/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Hoàng Minh Tâm Hoàng Minh Tâm Người hướng dẫn: Nguyễn Đức Anh · 15/06/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hi
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Hoàng Minh Tâm chưa có kết quả đánh giá nào được  ; th-state: Hoàng Minh Tâm chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f → /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f (URL KHÔNG đổi); ảnh screenshots/ducanh/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Hoàng Minh Tâm Hoàng Minh Tâm Người hướng dẫn: Nguyễn Đức Anh · 15/06/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát 
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Hoàng Minh Tâm chưa có kế hoạch  ; th-state: Hoàng Minh Tâm chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Hoàng Minh Tâm chưa có mục tiêu phát triển ; th-state: Hoàng Minh Tâm chưa có mục tiêu phát triển.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f → /mentoring/e0d110fe-b35e-4382-a0fb-4e9041881a3f (URL KHÔNG đổi); ảnh screenshots/ducanh/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Hoàng Minh Tâm Hoàng Minh Tâm Người hướng dẫn: Nguyễn Đức Anh · 15/06/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản h
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại / Gửi phản hồi
    - Bộ lọc/điều khiển: ô "Ghi nhận trao đổi, góp ý, định hướng cho mentee..."; select "Liên kết mục tiêu (tùy chọn)"=-
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Field label: Liên kết mục tiêu (tùy chọn), Nội dung phản hồi
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [ducanh] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/ducanh/mentoring-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [ducanh] `/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d` — detail — goals-ID__own
- Ảnh: screenshots/ducanh/goals-ID__own.png
- Tiêu đề h1: Nghiệp vụ đối soát ERP – Core Banking
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản hồi Bản nháp
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
- Nút: Mục tiêu phát triển / Hủy mục tiêu
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d → /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d (URL KHÔNG đổi); ảnh screenshots/ducanh/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản hồi Bản nháp
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d → /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d (URL KHÔNG đổi); ảnh screenshots/ducanh/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản hồi Lịch sử 
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định] / Phản hồi
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Empty/alert/result: ant-list-empty-text: Chưa có minh chứng.
    - Scroll trang: không
  - Tab "Phản hồi": URL /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d → /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d (URL KHÔNG đổi); ảnh screenshots/ducanh/goals-ID__own__tab-phan-hoi.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản hồi Phản hồi
    - Tab: Tổng quan / Tiến độ & minh chứng / Phản hồi [mặc định]
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Scroll trang: không

### [ducanh] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/ducanh/goals-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [ducanh] `/plans/aa0e2054-3465-457e-a9ad-790e234d99aa` — detail — plans-ID__own
- Ảnh: screenshots/ducanh/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Nghiệp vụ đối soát ERP – Core Banking | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Nghiệp vụ đối soát ERP – Core Banking Kế hoạch phát triển: Q3 · Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8 · Q3/2026 · DEV8-023 — Lê Thị Hương Nhân sự DEV8-
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Tiêu chí hoàn thành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=6; mẫu: Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ (D \| Đang phát triển → Thành thạo \| Thực hành đối soát UAT giữa ERP và
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"link-in-first-row","href":"/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d","to":"/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d","modalOrDrawer":false}

### [ducanh] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/ducanh/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [ducanh] `/tasks/e3ef6ae6-8c63-43fb-a3d1-46315c5b9645` — detail — tasks-ID__own
- Ảnh: screenshots/ducanh/tasks-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [ducanh] `/tasks/participant/28d3fef6-bf4f-484c-9e22-449f667a0df0` — detail — tasks-participant-ID__own
- Ảnh: screenshots/ducanh/tasks-participant-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [ducanh] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/ducanh/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712

### [ducanh] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/ducanh/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [ducanh] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/ducanh/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [ducanh] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/ducanh/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

## Đối chiếu API GET (ducanh)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 2 |
| /goals?pageSize=5 | 200 | 2 |
| /development-plans?pageSize=5 | 200 | 4 |
| /mentor-assignments?pageSize=5 | 200 | 6 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 39 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: thanhcong — Vũ Thành Công (Kỹ sư Backend, Lead)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":38}
- Header: tên="Vũ Thành Công", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Vũ Thành Công Nhân viên thanhcong@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/thanhcong/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/thanhcong/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (thanhcong)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |

## Tổng hợp route (thanhcong)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Vũ Thành Công |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/488acad7-5b94-43d1-bf01-f2a38c6ba74c` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/7b6a6cec-7618-47ae-a614-74ac227c456a` (projects-ID__own) | mở được | DEV8-DOC — Document Workflow | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/7cfc389c-2740-430b-ba41-522f15524ce3` (mentoring-ID__own) | mở được | Nguyễn Hữu Tín | 4 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | mở được |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__own) | mở được | Code review & dẫn dắt buổi review kỹ thu | 3 |  |  |
| `/plans/6d1280ea-f7bd-4c0b-8b7b-53ae4b8c237c` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Thiết kế phân  |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/1d8028ca-652c-417a-9dce-7eec60d821e7` (tasks-ID__own) | mở được | Đánh giá nhân sự — Vũ Thành Công (DEV8-0 | 1 |  |  |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__own) | mở được | Đánh giá nhân sự — Vũ Thành Công (DEV8-0 | 1 |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Xin chào, Vũ Thành Công |  | / |  |

## Chi tiết route (thanhcong)

### [thanhcong] `/` — static — dashboard
- Ảnh: screenshots/thanhcong/dashboard.png
- Tiêu đề h1: Xin chào, Vũ Thành Công | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Vũ Thành Công Kỹ sư Backend · Lead Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 1 mục tiêu quá hạn Kế hoạch phát triển (IDP) 1 Kế hoạch đang hoạt
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (1) / Xem lịch sử các kỳ
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (1)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [thanhcong] `/employees` — static — employees
- Ảnh: screenshots/thanhcong/employees.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: net::ERR_QUIC_PROTOCOL_ERROR

### [thanhcong] `/accounts` — static — accounts
- Ảnh: screenshots/thanhcong/accounts.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/thanhcong/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/projects` — static — projects
- Ảnh: screenshots/thanhcong/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Trưởng nhóm (TL) Nhân sự Bắt đầu Kết
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Dự án | Quản lý (PM) | Trưởng nhóm (TL) | Nhân sự | Bắt đầu | Kết thúc | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=7; mẫu: Document Workflow Nội bộ \| Đỗ Quỳnh Trang \| Hoàng Tuấn Kiệt \| 10 \| 17/11/2025 \| — \| Đang thực hiện \| Xem chi tiết
- Phân trang: 1
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/7b6a6cec-7618-47ae-a614-74ac227c456a","to":"/projects/7b6a6cec-7618-47ae-a614-74ac227c456a","modalOrDrawer":false}

### [thanhcong] `/mentoring` — static — mentoring
- Ảnh: screenshots/thanhcong/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Trạng thái Tất cả Năng lực Tất cả Đặt lại Không tìm thấy dữ liệu.
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên Mentee..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state: Không tìm thấy dữ liệu. ; anticon: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees

### [thanhcong] `/goals` — static — goals
- Ảnh: screenshots/thanhcong/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/thanhcong/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thanhcong/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/thanhcong/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thanhcong/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thanhcong/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/goals/146161c4-69d6-49f3-8983-ce24c8715b33","to":"/goals/146161c4-69d6-49f3-8983-ce24c8715b33","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [thanhcong] `/cycles` — static — cycles
- Ảnh: screenshots/thanhcong/cycles.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/tasks` — static — tasks
- Ảnh: screenshots/thanhcong/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q4 Vai trò đánh giá Tất cả Trạng thái Tất cả Đặt lại
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q4; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/thanhcong/tasks__tab-nhan-su-can-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q4 Vai trò đánh giá Tất cả Trạng thái Tất cả Đặt lại
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q4; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/thanhcong/tasks__tab-tu-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q4
    - Tab: Nhân sự cần đánh giá (0) / Tự đánh giá (0) [mặc định]
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q4
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhcong] `/my/results` — static — my-results
- Ảnh: screenshots/thanhcong/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [thanhcong] `/plans` — static — plans
- Ảnh: screenshots/thanhcong/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/thanhcong/plans__tab-ke-hoach-cua-nhan-su-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
    - Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/thanhcong/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
    - Tab: Kế hoạch của nhân sự (0) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhcong] `/my/history` — static — my-history
- Ảnh: screenshots/thanhcong/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [thanhcong] `/reports` — static — reports
- Ảnh: screenshots/thanhcong/reports.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/employees/488acad7-5b94-43d1-bf01-f2a38c6ba74c` — detail — employees-ID__self
- Ảnh: screenshots/thanhcong/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [thanhcong] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/thanhcong/employees-ID__other.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking

### [thanhcong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/thanhcong/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/thanhcong/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/thanhcong/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/thanhcong/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/projects/7b6a6cec-7618-47ae-a614-74ac227c456a` — detail — projects-ID__own
- Ảnh: screenshots/thanhcong/projects-ID__own.png
- Tiêu đề h1: DEV8-DOC — Document Workflow
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Document Workflow DEV8-DOC — Document Workflow Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-DOC Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đỗ Quỳnh Trang TL hiện tạ
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/7b6a6cec-7618-47ae-a614-74ac227c456a → /projects/7b6a6cec-7618-47ae-a614-74ac227c456a (URL KHÔNG đổi); ảnh screenshots/thanhcong/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Document Workflow DEV8-DOC — Document Workflow Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-DOC Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Đỗ Quỳnh Trang TL hiện tạ
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/7b6a6cec-7618-47ae-a614-74ac227c456a → /projects/7b6a6cec-7618-47ae-a614-74ac227c456a (URL KHÔNG đổi); ảnh screenshots/thanhcong/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Document Workflow DEV8-DOC — Document Workflow Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (10) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực QM Võ Quỳnh
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 10 dòng hiển thị; cột sort=5; mẫu: QM Võ Quỳnh Mai Chuyên viên phân tích nghiệp vụ \| Thành viên \| 85% \| 05/10/2026 \| Hiện tại \| Đang tham gia
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhcong] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/thanhcong/projects-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01

### [thanhcong] `/mentoring/7cfc389c-2740-430b-ba41-522f15524ce3` — detail — mentoring-ID__own
- Ảnh: screenshots/thanhcong/mentoring-ID__own.png
- Tiêu đề h1: Nguyễn Hữu Tín
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/thanhcong/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/thanhcong/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hiệ
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Nguyễn Hữu Tín chưa có kết quả đánh giá nào được  ; th-state: Nguyễn Hữu Tín chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/thanhcong/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát t
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Nguyễn Hữu Tín chưa có kế hoạch  ; th-state: Nguyễn Hữu Tín chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Nguyễn Hữu Tín chưa có mục tiêu phát triển ; th-state: Nguyễn Hữu Tín chưa có mục tiêu phát triển.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/thanhcong/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản hồ
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại / Gửi phản hồi
    - Bộ lọc/điều khiển: ô "Ghi nhận trao đổi, góp ý, định hướng cho mentee..."; select "Liên kết mục tiêu (tùy chọn)"=-
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Field label: Liên kết mục tiêu (tùy chọn), Nội dung phản hồi
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhcong] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/thanhcong/mentoring-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thanhcong] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail — goals-ID__own
- Ảnh: screenshots/thanhcong/goals-ID__own.png
- Tiêu đề h1: Code review & dẫn dắt buổi review kỹ thuật
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản 
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
- Nút: Mục tiêu phát triển / Hủy mục tiêu
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/thanhcong/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản 
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/thanhcong/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản 
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định] / Phản hồi
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Empty/alert/result: ant-list-empty-text: Chưa có minh chứng.
    - Scroll trang: không
  - Tab "Phản hồi": URL /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e → /goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e (URL KHÔNG đổi); ảnh screenshots/thanhcong/goals-ID__own__tab-phan-hoi.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Code review & dẫn dắt buổi review kỹ thuật Code review & dẫn dắt buổi review kỹ thuật Đang thực hiện DEV8-022 — Nguyễn Hoài An Hủy mục tiêu Tổng quan Tiến độ & minh chứng Phản 
    - Tab: Tổng quan / Tiến độ & minh chứng / Phản hồi [mặc định]
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Hủy mục tiêu
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhcong] `/plans/6d1280ea-f7bd-4c0b-8b7b-53ae4b8c237c` — detail — plans-ID__own
- Ảnh: screenshots/thanhcong/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Thiết kế phân quyền (RBAC) & code review | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Thiết kế phân quyền (RBAC) & code review Kế hoạch phát triển: Q3 · Thiết kế phân quyền (RBAC) & code review Chờ nhân viên xác nhận DEV8 · Q3/2026 · DEV8-021 — Trần Quang M
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Tiêu chí hoàn thành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=6; mẫu: Thiết kế phân quyền (RBAC) & code review Kỹ năng k \| Đang phát triển → Thành thạo \| Thực hành mô-đun phân quyền ERP \|
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"click-first-row","href":null,"to":"/plans/6d1280ea-f7bd-4c0b-8b7b-53ae4b8c237c","modalOrDrawer":false}

### [thanhcong] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/thanhcong/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [thanhcong] `/tasks/1d8028ca-652c-417a-9dce-7eec60d821e7` — detail — tasks-ID__own
- Ảnh: screenshots/thanhcong/tasks-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Vũ Thành Công (DEV8-010)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Vũ Thành Công (DEV8-010) Đánh giá nhân sự — Vũ Thành Công (DEV8-010) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu [Tự đánh giá] Tự đánh giá Đã nộp Nguồn đánh giá Tự đánh
- Tab: [Tự đánh giá] Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Vũ Thành Công · Q3. Phần tôi theo dõi trong kỳ là đợt tách quyền duyệt ERP. Tôi sẽ giao dần quyền phê duyệt thay đổi cho Minh.; ô "https://..."
- Scroll trang: không
- Tab mặc định: [Tự đánh giá] Tự đánh giá Đã nộp
  - Tab "[Tự đánh giá] Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhcong] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail — tasks-participant-ID__own
- Ảnh: screenshots/thanhcong/tasks-participant-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Vũ Thành Công (DEV8-010)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Vũ Thành Công (DEV8-010) Đánh giá nhân sự — Vũ Thành Công (DEV8-010) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu [Tự đánh giá] Tự đánh giá Đã nộp Nguồn đánh giá Tự đánh
- Tab: [Tự đánh giá] Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Vũ Thành Công · Q3. Phần tôi theo dõi trong kỳ là đợt tách quyền duyệt ERP. Tôi sẽ giao dần quyền phê duyệt thay đổi cho Minh.; ô "https://..."
- Scroll trang: không
- Tab mặc định: [Tự đánh giá] Tự đánh giá Đã nộp
  - Tab "[Tự đánh giá] Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhcong] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/thanhcong/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thanhcong] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/thanhcong/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [thanhcong] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/thanhcong/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Xin chào, Vũ Thành Công | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Vũ Thành Công Kỹ sư Backend · Lead Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 1 mục tiêu quá hạn Kế hoạch phát triển (IDP) 1 Kế hoạch đang hoạt
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (1) / Xem lịch sử các kỳ
- Scroll trang: không

## Đối chiếu API GET (thanhcong)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 2 |
| /goals?pageSize=5 | 200 | 4 |
| /development-plans?pageSize=5 | 200 | 6 |
| /mentor-assignments?pageSize=5 | 200 | 5 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 32 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 200 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: quochuy — Huỳnh Quốc Huy (Kỹ sư Backend, Senior)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":17}
- Header: tên="Huỳnh Quốc Huy", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Huỳnh Quốc Huy Nhân viên quochuy@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/quochuy/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/quochuy/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (quochuy)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |

## Tổng hợp route (quochuy)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Huỳnh Quốc Huy |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363` (employees-ID__self) | mở được | QH Huỳnh Quốc Huy (DEV8-018) | 5 |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được | DEV8-BNK — Banking Gateway | 2 |  |  |
| `/mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f` (mentoring-ID__own) | mở được | Ngô Đức Thiện | 4 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/3b0d0e18-b668-432f-b3bd-17af34afc14a` (goals-ID__own) | mở được | Quản lý rủi ro & kế hoạch cắt chuyển (cu | 3 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | mở được |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/d87a1393-abd4-4f4a-93bf-a54da914b5d9` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Điều phối xử l |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/e4679644-1b6b-441f-82b7-63370ed8bb29` (tasks-ID__own) | mở được |  |  |  |  |
| `/tasks/participant/28d3fef6-bf4f-484c-9e22-449f667a0df0` (tasks-participant-ID__own) | mở được |  |  |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  |  |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / |  |  | / |  |

## Chi tiết route (quochuy)

### [quochuy] `/` — static — dashboard
- Ảnh: screenshots/quochuy/dashboard.png
- Tiêu đề h1: Xin chào, Huỳnh Quốc Huy | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Huỳnh Quốc Huy Kỹ sư Backend · Senior Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 1 mục tiêu quá hạn Kế hoạch phát triển (IDP) 1 Kế hoạch đang h
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (1) / Xem lịch sử các kỳ
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (1)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [quochuy] `/employees` — static — employees
- Ảnh: screenshots/quochuy/employees.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/accounts` — static — accounts
- Ảnh: screenshots/quochuy/accounts.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/quochuy/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/projects` — static — projects
- Ảnh: screenshots/quochuy/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quochuy] `/mentoring` — static — mentoring
- Ảnh: screenshots/quochuy/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Trạng thái Tất cả Năng lực Tất cả Đặt lại Không tìm thấy dữ liệu.
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên Mentee..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state: Không tìm thấy dữ liệu. ; anticon: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees

### [quochuy] `/goals` — static — goals
- Ảnh: screenshots/quochuy/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/quochuy/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quochuy/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/quochuy/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quochuy/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/quochuy/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/goals/41a8c7d4-79b0-4f25-a0ab-cee0cecd91f3","to":"/goals/41a8c7d4-79b0-4f25-a0ab-cee0cecd91f3","modalOrDrawer":false}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [quochuy] `/cycles` — static — cycles
- Ảnh: screenshots/quochuy/cycles.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/tasks` — static — tasks
- Ảnh: screenshots/quochuy/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/quochuy/tasks__tab-nhan-su-can-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/quochuy/tasks__tab-tu-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (5) Tự đánh giá (1) Năm 2026 Kỳ đánh giá Q3 Kỳ đánh giá Hạn nộp Đã nộ
    - Tab: Nhân sự cần đánh giá (5) / Tự đánh giá (1) [mặc định]
    - Nút: Xem phiếu
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q3; select ""=20
    - Bảng 1: cột [Kỳ đánh giá | Hạn nộp | Đã nộp lúc | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=0; mẫu: Q3/2026 \| 12/10/2026 \| — \| Đã hết hạn \| 
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Sub-tab "Nhân sự cần đánh giá (5)": URL /tasks?q=an; ảnh screenshots/quochuy/tasks__tab-tu-danh-gia-0__nhan-su-can-danh-gia-5.png; / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30
    - Sub-tab "Tự đánh giá (1)": URL /tasks?q=an&tab=self; ảnh screenshots/quochuy/tasks__tab-tu-danh-gia-0__tu-danh-gia-1.png; / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quochuy] `/my/results` — static — my-results
- Ảnh: screenshots/quochuy/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quochuy] `/plans` — static — plans
- Ảnh: screenshots/quochuy/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/quochuy/plans__tab-ke-hoach-cua-nhan-su-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (0) Kế 
    - Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/quochuy/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (0) Kế 
    - Tab: Kế hoạch của nhân sự (0) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao
- Click-through: {"via":"link-in-first-row","href":"/plans/d87a1393-abd4-4f4a-93bf-a54da914b5d9","to":"/plans/d87a1393-abd4-4f4a-93bf-a54da914b5d9","modalOrDrawer":false}

### [quochuy] `/my/history` — static — my-history
- Ảnh: screenshots/quochuy/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quochuy] `/reports` — static — reports
- Ảnh: screenshots/quochuy/reports.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363` — detail — employees-ID__self
- Ảnh: screenshots/quochuy/employees-ID__self.png
- Tiêu đề h1: QH Huỳnh Quốc Huy (DEV8-018)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân QH Huỳnh Quốc Huy (DEV8-018) Kỹ sư Backend · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (2)
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (2) / Dự án & Mentoring (7)
- Nút: Tổng quan
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
- Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Banking Gateway \| Thành viên \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 → /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 (URL KHÔNG đổi); ảnh screenshots/quochuy/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân QH Huỳnh Quốc Huy (DEV8-018) Kỹ sư Backend · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (2)
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (2) / Dự án & Mentoring (7)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 → /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 (URL KHÔNG đổi); ảnh screenshots/quochuy/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân QH Huỳnh Quốc Huy (DEV8-018) Kỹ sư Backend · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (2)
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (2) / Dự án & Mentoring (7)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Banking Gateway \| Thành viên \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 → /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 (URL KHÔNG đổi); ảnh screenshots/quochuy/employees-ID__self__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân QH Huỳnh Quốc Huy (DEV8-018) Kỹ sư Backend · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (2)
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (2) / Dự án & Mentoring (7)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 4.08 \| 2.95 \| Ô 6 · Chuyên gia nâng cao \| Huỳnh Quốc Huy · Q3 · pipeline đối soát. Trong kỳ,
    - Scroll trang: không
  - Tab "Phát triển cá nhân (2)": URL /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 → /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 (URL KHÔNG đổi); ảnh screenshots/quochuy/employees-ID__self__tab-phat-trien-ca-nhan-2.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân QH Huỳnh Quốc Huy (DEV8-018) Kỹ sư Backend · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (2)
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (2) [mặc định] / Dự án & Mentoring (7)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 1 dòng hiển thị; cột sort=3; mẫu: Q1 · SQL Server – tối ưu truy vấn dữ liệu đối soát \| DEV8 · Q1/2026 \| Bùi Hải Đăng \| 0% \| Đang thực hiện
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 1 dòng hiển thị; cột sort=3; mẫu: SQL Server – tối ưu truy vấn dữ liệu đối soát Hoạt \| 26/05/2026 \| 0% \| Đang thực hiện
    - Scroll trang: không
  - Tab "Dự án & Mentoring (7)": URL /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 → /employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363 (URL KHÔNG đổi); ảnh screenshots/quochuy/employees-ID__self__tab-du-an-mentoring-7.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân QH Huỳnh Quốc Huy (DEV8-018) Kỹ sư Backend · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (2)
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (2) / Dự án & Mentoring (7) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 1 dòng hiển thị; cột sort=5; mẫu: Banking Gateway \| Thành viên \| 100% \| 05/01/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 6 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Ngô Đức Thiện \| 04/05/2026 \| Hiện tại \| Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm  \| Đang hiệu
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/employees/8ee1aff7-d4de-4ffd-8503-78246ebe6363","modalOrDrawer":false}

### [quochuy] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/quochuy/employees-ID__other.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking

### [quochuy] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/quochuy/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/quochuy/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/quochuy/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/quochuy/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/quochuy/projects-ID__own.png
- Tiêu đề h1: DEV8-BNK — Banking Gateway
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/quochuy/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/quochuy/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (19) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực HĐ Bùi Hải 
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 19 dòng hiển thị; cột sort=5; mẫu: HĐ Bùi Hải Đăng Kiến trúc sư tích hợp \| Trưởng nhóm kỹ thuật \| 40% \| 23/11/2026 \| Hiện tại \| Đang tham gia
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### [quochuy] `/mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f` — detail — mentoring-ID__own
- Ảnh: screenshots/quochuy/mentoring-ID__own.png
- Tiêu đề h1: Ngô Đức Thiện
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Ngô Đức Thiện Ngô Đức Thiện Người hướng dẫn: Huỳnh Quốc Huy · 04/05/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f → /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f (URL KHÔNG đổi); ảnh screenshots/quochuy/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Ngô Đức Thiện Ngô Đức Thiện Người hướng dẫn: Huỳnh Quốc Huy · 04/05/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f → /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f (URL KHÔNG đổi); ảnh screenshots/quochuy/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Ngô Đức Thiện Ngô Đức Thiện Người hướng dẫn: Huỳnh Quốc Huy · 04/05/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hiệu
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Ngô Đức Thiện chưa có kết quả đánh giá nào được c ; th-state: Ngô Đức Thiện chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f → /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f (URL KHÔNG đổi); ảnh screenshots/quochuy/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Ngô Đức Thiện Ngô Đức Thiện Người hướng dẫn: Huỳnh Quốc Huy · 04/05/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát tr
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Ngô Đức Thiện chưa có kế hoạch p ; th-state: Ngô Đức Thiện chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Ngô Đức Thiện chưa có mục tiêu phát triển. ; th-state: Ngô Đức Thiện chưa có mục tiêu phát triển.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f → /mentoring/167d8e65-7cc2-4e1a-9ce1-e92f5e98c76f (URL KHÔNG đổi); ảnh screenshots/quochuy/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Ngô Đức Thiện Ngô Đức Thiện Người hướng dẫn: Huỳnh Quốc Huy · 04/05/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản hồi
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại / Gửi phản hồi
    - Bộ lọc/điều khiển: ô "Ghi nhận trao đổi, góp ý, định hướng cho mentee..."; select "Liên kết mục tiêu (tùy chọn)"=-
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Field label: Liên kết mục tiêu (tùy chọn), Nội dung phản hồi
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quochuy] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/quochuy/mentoring-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [quochuy] `/goals/3b0d0e18-b668-432f-b3bd-17af34afc14a` — detail — goals-ID__own
- Ảnh: screenshots/quochuy/goals-ID__own.png
- Tiêu đề h1: Quản lý rủi ro & kế hoạch cắt chuyển (cutover)
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Hoàn thành DEV8-005 — Nguyễn Đức Anh Tổng quan Tiến độ & minh chứng Phản hồi Bản n
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
- Nút: Mục tiêu phát triển
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/3b0d0e18-b668-432f-b3bd-17af34afc14a → /goals/3b0d0e18-b668-432f-b3bd-17af34afc14a (URL KHÔNG đổi); ảnh screenshots/quochuy/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Hoàn thành DEV8-005 — Nguyễn Đức Anh Tổng quan Tiến độ & minh chứng Phản hồi Bản n
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/3b0d0e18-b668-432f-b3bd-17af34afc14a → /goals/3b0d0e18-b668-432f-b3bd-17af34afc14a (URL KHÔNG đổi); ảnh screenshots/quochuy/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Hoàn thành DEV8-005 — Nguyễn Đức Anh Tổng quan Tiến độ & minh chứng Phản hồi Lịch 
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định] / Phản hồi
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
  - Tab "Phản hồi": URL /goals/3b0d0e18-b668-432f-b3bd-17af34afc14a → /goals/3b0d0e18-b668-432f-b3bd-17af34afc14a (URL KHÔNG đổi); ảnh screenshots/quochuy/goals-ID__own__tab-phan-hoi.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Quản lý rủi ro & kế hoạch cắt chuyển (cutover) Hoàn thành DEV8-005 — Nguyễn Đức Anh Tổng quan Tiến độ & minh chứng Phản hồi Phản 
    - Tab: Tổng quan / Tiến độ & minh chứng / Phản hồi [mặc định]
    - Nút: Mục tiêu phát triển
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [quochuy] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/quochuy/goals-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [quochuy] `/plans/d87a1393-abd4-4f4a-93bf-a54da914b5d9` — detail — plans-ID__own
- Ảnh: screenshots/quochuy/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Điều phối xử lý sự cố (incident management) | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Điều phối xử lý sự cố (incident management) Kế hoạch phát triển: Q3 · Điều phối xử lý sự cố (incident management) Đang thực hiện DEV8 · Q3/2026 · Trương Xuân Vinh Nhân sự 
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: Điều phối xử lý sự cố (incident management) Quản l \| Thành thạo → Nâng cao \| Thực hành khôi phục giao dịch gửi lại \| 
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"link-in-first-row","href":"/goals/a60eb17d-9115-4b9f-bf4b-48dabd3311e7","to":"/goals/a60eb17d-9115-4b9f-bf4b-48dabd3311e7","modalOrDrawer":false}

### [quochuy] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/quochuy/plans-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [quochuy] `/tasks/e4679644-1b6b-441f-82b7-63370ed8bb29` — detail — tasks-ID__own
- Ảnh: screenshots/quochuy/tasks-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quochuy] `/tasks/participant/28d3fef6-bf4f-484c-9e22-449f667a0df0` — detail — tasks-participant-ID__own
- Ảnh: screenshots/quochuy/tasks-participant-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quochuy] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/quochuy/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [quochuy] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/quochuy/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [quochuy] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/quochuy/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [quochuy] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/quochuy/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

## Đối chiếu API GET (quochuy)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 1 |
| /goals?pageSize=5 | 200 | 5 |
| /development-plans?pageSize=5 | 200 | 6 |
| /mentor-assignments?pageSize=5 | 200 | 6 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 17 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: thihuong — Lê Thị Hương (Kỹ sư kiểm thử, Middle)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":3}
- Header: tên="Lê Thị Hương", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Lê Thị Hương Nhân viên thihuong@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/thihuong/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/thihuong/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (thihuong)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |

## Tổng hợp route (thihuong)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Lê Thị Hương |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá |  |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) |  |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/14a24d81-3940-4adb-8a26-7d192f234f5a` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được | DEV8-BNK — Banking Gateway | 2 |  |  |
| `/mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd` (mentoring-ID__own) | mở được | Lê Thị Hương | 4 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d` (goals-ID__own) | mở được | Nghiệp vụ đối soát ERP – Core Banking | 3 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/aa0e2054-3465-457e-a9ad-790e234d99aa` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Nghiệp vụ đối  |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/11d1bcaa-02be-4301-a473-d4322ba49d37` (tasks-ID__own) | mở được |  |  |  |  |
| `/tasks/participant/627d9844-b0db-4c77-92ed-253c5c0f5ece` (tasks-participant-ID__own) | mở được | Đánh giá nhân sự — Lê Thị Hương (DEV8-02 | 1 |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Xin chào, Lê Thị Hương |  | / |  |

## Chi tiết route (thihuong)

### [thihuong] `/` — static — dashboard
- Ảnh: screenshots/thihuong/dashboard.png
- Tiêu đề h1: Xin chào, Lê Thị Hương | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Lê Thị Hương Kỹ sư kiểm thử · Middle Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 Đúng tiến độ Kế hoạch phát triển (IDP) 2 Kế hoạch đang hoạt độn
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (2) / Xem lịch sử các kỳ
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (2)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [thihuong] `/employees` — static — employees
- Ảnh: screenshots/thihuong/employees.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/accounts` — static — accounts
- Ảnh: screenshots/thihuong/accounts.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/thihuong/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/projects` — static — projects
- Ảnh: screenshots/thihuong/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý dự án (PM) Trưởng nhóm (TL) Thành viên Bắ
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Dự án | Quản lý dự án (PM) | Trưởng nhóm (TL) | Thành viên | Bắt đầu | Kết thúc | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=7; mẫu: Banking Gateway Khách hàng \| TV Phan Tuấn Vũ \| HĐ Bùi Hải Đăng \| 15 \| 05/01/2026 \| Đang mở \| Đang thực hiện \| Xem
- Phân trang: 1
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","to":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","modalOrDrawer":false}

### [thihuong] `/mentoring` — static — mentoring
- Ảnh: screenshots/thihuong/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu.
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ p ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi c
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thihuong] `/goals` — static — goals
- Ảnh: screenshots/thihuong/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/thihuong/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (1) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=6
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Nhân sự Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Chưa có mục tiêu nào ; th-state: Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách. ; anticon: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thihuong/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
    - Sub-tab "Mục tiêu của tôi (1)": URL /goals; ảnh screenshots/thihuong/goals__tab-muc-tieu-duoc-giao-0__muc-tieu-cua-toi-1.png; / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo 
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thihuong/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [thihuong] `/cycles` — static — cycles
- Ảnh: screenshots/thihuong/cycles.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/tasks` — static — tasks
- Ảnh: screenshots/thihuong/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ.
- Scroll trang: không

### [thihuong] `/my/results` — static — my-results
- Ảnh: screenshots/thihuong/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [thihuong] `/plans` — static — plans
- Ảnh: screenshots/thihuong/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Năm 2026 Kỳ đánh giá Tất cả Q1 Q2 Q3 Q4 Trạng thái IDP Ô 9-Box
- Bộ lọc/điều khiển: ô "Tìm tiêu đề IDP, nhân sự, Mentor..."; select ""=2026; select "Trạng thái IDP"=-; select "Ô 9-Box"=-; segmented[Tất cả*,Q1,Q2,Q3,Q4]
- Empty/alert/result: th-state-loading: 
- Scroll trang: không

### [thihuong] `/my/history` — static — my-history
- Ảnh: screenshots/thihuong/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [thihuong] `/reports` — static — reports
- Ảnh: screenshots/thihuong/reports.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/employees/14a24d81-3940-4adb-8a26-7d192f234f5a` — detail — employees-ID__self
- Ảnh: screenshots/thihuong/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [thihuong] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/thihuong/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thihuong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/thihuong/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/thihuong/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/thihuong/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/thihuong/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/thihuong/projects-ID__own.png
- Tiêu đề h1: DEV8-BNK — Banking Gateway
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/thihuong/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/thihuong/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (19) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực Ghi chú kết
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực | Ghi chú kết thúc]; 19 dòng hiển thị; cột sort=6; mẫu: HĐ Bùi Hải Đăng Kiến trúc sư tích hợp \| Trưởng nhóm kỹ thuật \| 40% \| 23/11/2026 \| Hiện tại \| Đang tham gia \| 
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thihuong] `/mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd` — detail — mentoring-ID__own
- Ảnh: screenshots/thihuong/mentoring-ID__own.png
- Tiêu đề h1: Lê Thị Hương
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Lê Thị Hương Lê Thị Hương Người hướng dẫn: Nguyễn Đức Anh · 01/01/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí · Năng lực 
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd → /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd (URL KHÔNG đổi); ảnh screenshots/thihuong/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Lê Thị Hương Lê Thị Hương Người hướng dẫn: Nguyễn Đức Anh · 01/01/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí · Năng lực 
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd → /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd (URL KHÔNG đổi); ảnh screenshots/thihuong/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Lê Thị Hương Lê Thị Hương Người hướng dẫn: Nguyễn Đức Anh · 01/01/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hiệu s
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Lê Thị Hương chưa có kết quả đánh giá nào được cô ; th-state: Lê Thị Hương chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd → /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd (URL KHÔNG đổi); ảnh screenshots/thihuong/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Lê Thị Hương Lê Thị Hương Người hướng dẫn: Nguyễn Đức Anh · 01/01/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát triể
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch | Định hướng phát triển | Hạn | Trạng thái]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 1 dòng hiển thị; cột sort=3; mẫu: Nghiệp vụ đối soát ERP – Core Banking Hoạt động: T \| 20/12/2026 \| 35% \| Đang thực hiện
    - Empty/alert/result: ant-table: Kế hoạch Định hướng phát triển Hạn Trạng thái Lê Thị Hương chưa có kế hoạch phát triển. ; th-state: Lê Thị Hương chưa có kế hoạch phát triển. ; anticon: 
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd → /mentoring/20f9438f-49ad-4286-ad4b-b9b1750071fd (URL KHÔNG đổi); ảnh screenshots/thihuong/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Lê Thị Hương Lê Thị Hương Người hướng dẫn: Nguyễn Đức Anh · 01/01/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản hồi &
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thihuong] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/thihuong/mentoring-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [thihuong] `/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d` — detail — goals-ID__own
- Ảnh: screenshots/thihuong/goals-ID__own.png
- Tiêu đề h1: Nghiệp vụ đối soát ERP – Core Banking
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Gửi nghiệm thu Tổng quan Tiến độ & minh chứng Phản hồi Bản nh
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
- Nút: Mục tiêu phát triển / Gửi nghiệm thu(disabled)
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d → /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d (URL KHÔNG đổi); ảnh screenshots/thihuong/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Gửi nghiệm thu Tổng quan Tiến độ & minh chứng Phản hồi Bản nh
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
    - Nút: Mục tiêu phát triển / Gửi nghiệm thu(disabled)
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d → /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d (URL KHÔNG đổi); ảnh screenshots/thihuong/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Gửi nghiệm thu Tổng quan Tiến độ & minh chứng Phản hồi Cập nh
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định] / Phản hồi
    - Nút: Mục tiêu phát triển / Gửi nghiệm thu(disabled) / Increase Value / Decrease Value / Lưu tiến độ / Lưu minh chứng / Tải tệp (PDF/PNG/JPEG, ≤10MB)
    - Bộ lọc/điều khiển: ô "Tiến độ (%)"=35; ô "Ghi chú tiến độ (bắt buộc)"; ô "https://..."; select "Loại minh chứng"=Đường dẫn tài liệu (HTTPS)
    - Empty/alert/result: ant-list-empty-text: Chưa có minh chứng.
    - Field label: Tiến độ (%), Ghi chú tiến độ (bắt buộc), Loại minh chứng, Nội dung hoặc đường dẫn
    - Scroll trang: không
  - Tab "Phản hồi": URL /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d → /goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d (URL KHÔNG đổi); ảnh screenshots/thihuong/goals-ID__own__tab-phan-hoi.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8-023 — Lê Thị Hương Gửi nghiệm thu Tổng quan Tiến độ & minh chứng Phản hồi Phản h
    - Tab: Tổng quan / Tiến độ & minh chứng / Phản hồi [mặc định]
    - Nút: Mục tiêu phát triển / Gửi nghiệm thu(disabled)
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Gửi nghiệm thu
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thihuong] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/thihuong/goals-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [thihuong] `/plans/aa0e2054-3465-457e-a9ad-790e234d99aa` — detail — plans-ID__own
- Ảnh: screenshots/thihuong/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Nghiệp vụ đối soát ERP – Core Banking | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Nghiệp vụ đối soát ERP – Core Banking Kế hoạch phát triển: Q3 · Nghiệp vụ đối soát ERP – Core Banking Đang thực hiện DEV8 · Q3/2026 · DEV8-023 — Lê Thị Hương Nhân sự DEV8-
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực cần phát triển | Tiêu chí hoàn thành | Hạn | Mục tiêu liên kết | Thao tác]; 1 dòng hiển thị; cột sort=2; mẫu: Nghiệp vụ đối soát ERP – Core Banking Nghiệp vụ (D \| Trong buổi bàn giao, trình bày cách chốt bộ dữ liệ \| 20/12/2026 \
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"link-in-first-row","href":"/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d","to":"/goals/59f37e0d-ce5c-4ec8-b9a4-b5e1b5ef6c7d","modalOrDrawer":false}

### [thihuong] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/thihuong/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thihuong] `/tasks/11d1bcaa-02be-4301-a473-d4322ba49d37` — detail — tasks-ID__own
- Ảnh: screenshots/thihuong/tasks-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [thihuong] `/tasks/participant/627d9844-b0db-4c77-92ed-253c5c0f5ece` — detail — tasks-participant-ID__own
- Ảnh: screenshots/thihuong/tasks-participant-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Lê Thị Hương (DEV8-023)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Lê Thị Hương (DEV8-023) Đánh giá nhân sự — Lê Thị Hương (DEV8-023) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu [Tự đánh giá] Tự đánh giá Đã nộp Nguồn đánh giá Tự đánh g
- Tab: [Tự đánh giá] Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Lê Thị Hương · Q3. Phần tôi theo dõi trong kỳ là đối soát UAT giữa ERP và Banking. Tôi sẽ chốt bộ dữ liệu mẫu với BA trước khi đổi dự án.; ô "https://..."
- Scroll trang: không
- Tab mặc định: [Tự đánh giá] Tự đánh giá Đã nộp
  - Tab "[Tự đánh giá] Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thihuong] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/thihuong/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712

### [thihuong] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/thihuong/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thihuong] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/thihuong/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [thihuong] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/thihuong/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Xin chào, Lê Thị Hương | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Lê Thị Hương Kỹ sư kiểm thử · Middle Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 Đúng tiến độ Kế hoạch phát triển (IDP) 2 Kế hoạch đang hoạt độn
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (2) / Xem lịch sử các kỳ
- Scroll trang: không

## Đối chiếu API GET (thihuong)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 2 |
| /goals?pageSize=5 | 200 | 1 |
| /development-plans?pageSize=5 | 200 | 2 |
| /mentor-assignments?pageSize=5 | 200 | 1 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 3 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: haidang — Bùi Hải Đăng (Kiến trúc sư tích hợp, Lead)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":true,"pendingTasksCount":0,"totalTasksCount":45}
- Header: tên="Bùi Hải Đăng", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Bùi Hải Đăng Nhân viên haidang@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/haidang/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/haidang/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (haidang)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Dự án | /projects |  |  |
| PHỐI HỢP (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |

## Tổng hợp route (haidang)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Bùi Hải Đăng |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá |  |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được | HĐ Bùi Hải Đăng (DEV8-012) | 5 |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/58add148-7652-4d87-a865-c4335723775f` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được | DEV8-BNK — Banking Gateway | 2 |  |  |
| `/mentoring/28ae3465-6d91-40e2-b6d1-029a0560e7e3` (mentoring-ID__own) | mở được |  |  |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | mở được |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/c8b40ee1-1579-4f57-8df0-3a882774f653` (goals-ID__own) | mở được |  |  |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/e37664c1-72fc-475b-b871-672edd80e126` (plans-ID__own) | mở được | Kế hoạch phát triển: Q2 · Kafka + Outbox |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__own) | mở được |  |  |  |  |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__own) | mở được |  |  |  |  |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / |  |  | / |  |

## Chi tiết route (haidang)

### [haidang] `/` — static — dashboard
- Ảnh: screenshots/haidang/dashboard.png
- Tiêu đề h1: Xin chào, Bùi Hải Đăng | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (1)
- Mô tả/nội dung đầu: Xin chào, Bùi Hải Đăng Kiến trúc sư tích hợp · Lead Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 1 1 mục tiêu quá hạn Kế hoạch phát triển (IDP) 1 Kế hoạch đa
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (1) / Xem lịch sử các kỳ
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (1)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [haidang] `/employees` — static — employees
- Ảnh: screenshots/haidang/employees.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/accounts` — static — accounts
- Ảnh: screenshots/haidang/accounts.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/haidang/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/projects` — static — projects
- Ảnh: screenshots/haidang/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haidang] `/mentoring` — static — mentoring
- Ảnh: screenshots/haidang/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Trạng thái Tất cả Năng lực Tất cả Đặt lại Không tìm thấy dữ liệu.
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên Mentee..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state: Không tìm thấy dữ liệu. ; anticon: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees

### [haidang] `/goals` — static — goals
- Ảnh: screenshots/haidang/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/haidang/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/haidang/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/haidang/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (1) Mục tiêu được giao (2) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (1) / Mục tiêu được giao (2) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=6; mẫu: 1 \| TC Vũ Thành Công \| Thực hành đợt tách quyền duyệt ERP Mục tiêu phát t \| Ủy quyền & phân công review kỹ thuật cho 
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/haidang/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Sub-tab "Mục tiêu của tôi (1)": URL /goals; ảnh screenshots/haidang/goals__tab-muc-tieu-duoc-giao-0__muc-tieu-cua-toi-1.png; / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo 
    - Sub-tab "Mục tiêu được giao (2)": URL /goals?tab=assigned; ảnh screenshots/haidang/goals__tab-muc-tieu-duoc-giao-0__muc-tieu-duoc-giao-2.png; / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo 
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/haidang/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [haidang] `/cycles` — static — cycles
- Ảnh: screenshots/haidang/cycles.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/tasks` — static — tasks
- Ảnh: screenshots/haidang/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ.
- Scroll trang: không

### [haidang] `/my/results` — static — my-results
- Ảnh: screenshots/haidang/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [haidang] `/plans` — static — plans
- Ảnh: screenshots/haidang/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/haidang/plans__tab-ke-hoach-cua-nhan-su-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
    - Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/haidang/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Kế hoạch của nhân sự (0) Kế hoạch của tôi (0) Năm 2026 Kỳ 
    - Tab: Kế hoạch của nhân sự (0) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haidang] `/my/history` — static — my-history
- Ảnh: screenshots/haidang/my-history.png
- Tiêu đề h1: HĐ Bùi Hải Đăng (DEV8-012)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HĐ Bùi Hải Đăng (DEV8-012) Kiến trúc sư tích hợp · Lead Đang làm việc Phân bổ: 100% (3 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân
- Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (2) / Dự án & Mentoring (9)
- Nút: Tổng quan
- Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.98 \| 4.00 \| Ô 9 · Ngôi sao kế cận \| Bùi Hải Đăng · Q3 · dịch vụ tích hợp giao dịch. Tr
- Scroll trang: không
- Tab mặc định: Lịch sử năng lực (3)
  - Tab "Thông tin nhân viên": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haidang/my-history__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HĐ Bùi Hải Đăng (DEV8-012) Kiến trúc sư tích hợp · Lead Đang làm việc Phân bổ: 100% (3 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (2) / Dự án & Mentoring (9)
    - Nút: Tổng quan
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Kết quả đánh giá": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haidang/my-history__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HĐ Bùi Hải Đăng (DEV8-012) Kiến trúc sư tích hợp · Lead Đang làm việc Phân bổ: 100% (3 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (2) / Dự án & Mentoring (9)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 2 dòng hiển thị; cột sort=4; mẫu: Banking Gateway \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 30/09/2026 (92d) \| 65% \| 59.80 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haidang/my-history__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HĐ Bùi Hải Đăng (DEV8-012) Kiến trúc sư tích hợp · Lead Đang làm việc Phân bổ: 100% (3 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (2) / Dự án & Mentoring (9)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.98 \| 4.00 \| Ô 9 · Ngôi sao kế cận \| Bùi Hải Đăng · Q3 · dịch vụ tích hợp giao dịch. Tr
    - Scroll trang: không
  - Tab "Phát triển cá nhân (2)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haidang/my-history__tab-phat-trien-ca-nhan-2.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HĐ Bùi Hải Đăng (DEV8-012) Kiến trúc sư tích hợp · Lead Đang làm việc Phân bổ: 100% (3 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (2) [mặc định] / Dự án & Mentoring (9)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 1 dòng hiển thị; cột sort=3; mẫu: Q2 · Kafka + Outbox pattern cho tích hợp giao dịch \| DEV8 · Q2/2026 \| Trần Quốc Bảo \| 0% \| Đang thực hiện
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 1 dòng hiển thị; cột sort=3; mẫu: Kafka + Outbox pattern cho tích hợp giao dịch Hoạt \| 25/08/2026 \| 35% \| Đang thực hiện
    - Scroll trang: không
  - Tab "Dự án & Mentoring (9)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haidang/my-history__tab-du-an-mentoring-9.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HĐ Bùi Hải Đăng (DEV8-012) Kiến trúc sư tích hợp · Lead Đang làm việc Phân bổ: 100% (3 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (2) / Dự án & Mentoring (9) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 4 dòng hiển thị; cột sort=5; mẫu: Banking Gateway \| Trưởng nhóm kỹ thuật \| 40% \| 23/11/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 5 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Võ Quỳnh Mai \| 05/10/2026 \| Hiện tại \| Luyện trình bày lựa chọn kỹ thuật trong buổi bàn g \| Đang hiệu 
    - Scroll trang: không (content có scroll nội bộ)

### [haidang] `/reports` — static — reports
- Ảnh: screenshots/haidang/reports.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/employees/58add148-7652-4d87-a865-c4335723775f` — detail — employees-ID__self
- Ảnh: screenshots/haidang/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [haidang] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/haidang/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [haidang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/haidang/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/haidang/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/haidang/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/haidang/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/haidang/projects-ID__own.png
- Tiêu đề h1: DEV8-BNK — Banking Gateway
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/haidang/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/haidang/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (19) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực Ghi chú kết
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực | Ghi chú kết thúc]; 19 dòng hiển thị; cột sort=6; mẫu: HĐ Bùi Hải Đăng Kiến trúc sư tích hợp \| Trưởng nhóm kỹ thuật \| 40% \| 23/11/2026 \| Hiện tại \| Đang tham gia \| 
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haidang] `/mentoring/28ae3465-6d91-40e2-b6d1-029a0560e7e3` — detail — mentoring-ID__own
- Ảnh: screenshots/haidang/mentoring-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [haidang] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/haidang/mentoring-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [haidang] `/goals/c8b40ee1-1579-4f57-8df0-3a882774f653` — detail — goals-ID__own
- Ảnh: screenshots/haidang/goals-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [haidang] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/haidang/goals-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [haidang] `/plans/e37664c1-72fc-475b-b871-672edd80e126` — detail — plans-ID__own
- Ảnh: screenshots/haidang/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q2 · Kafka + Outbox pattern cho tích hợp giao dịch | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q2 · Kafka + Outbox pattern cho tích hợp giao dịch Kế hoạch phát triển: Q2 · Kafka + Outbox pattern cho tích hợp giao dịch Đang thực hiện DEV8 · Q2/2026 · DEV8-012 — Bùi Hải Đă
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực cần phát triển | Tiêu chí hoàn thành | Hạn | Mục tiêu liên kết | Thao tác]; 1 dòng hiển thị; cột sort=2; mẫu: Kafka + Outbox pattern cho tích hợp giao dịch Công \| Trong buổi bàn giao, trình bày cách thống nhất SLA \| 25/08/2026 \
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"link-in-first-row","href":"/goals/c8b40ee1-1579-4f57-8df0-3a882774f653","to":"/goals/c8b40ee1-1579-4f57-8df0-3a882774f653","modalOrDrawer":false}

### [haidang] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/haidang/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [haidang] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail — tasks-ID__own
- Ảnh: screenshots/haidang/tasks-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [haidang] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail — tasks-participant-ID__own
- Ảnh: screenshots/haidang/tasks-participant-ID__own.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [haidang] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/haidang/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [haidang] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/haidang/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

## Đối chiếu API GET (haidang)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 3 |
| /goals?pageSize=5 | 200 | 3 |
| /development-plans?pageSize=5 | 200 | 3 |
| /mentor-assignments?pageSize=5 | 200 | 5 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 41 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 200 | object |
| /employees/77cfe37c… | 403 | object |

# Role: giaphuc — Lý Gia Phúc (Kỹ sư Fullstack, Senior)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":true,"pendingTasksCount":0,"totalTasksCount":16}
- Header: tên="Lý Gia Phúc", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Lý Gia Phúc Nhân viên giaphuc@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/giaphuc/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/giaphuc/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (giaphuc)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Dự án | /projects |  |  |
| PHỐI HỢP (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |

## Tổng hợp route (giaphuc)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Lý Gia Phúc |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được | GP Lý Gia Phúc (DEV8-015) | 5 |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được | GP Lý Gia Phúc (DEV8-015) | 5 |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/cac848a6-2145-405b-9279-5c91e87da519` (employees-ID__self) | mở được | GP Lý Gia Phúc (DEV8-015) | 5 |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/9d938019-655e-465e-acb2-9867d14ddc45` (projects-ID__own) | mở được | DEV8-MFG — Manufacturing Dashboard | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | mở được |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__own) | mở được | Đỗ Hải Yến | 4 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | mở được |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · Playwright – k |  |  |  |
| `/tasks/2476b9f3-b1c4-4797-a6fa-705ec7d0e47d` (tasks-ID__own) | mở được | Đánh giá nhân sự — Lý Gia Phúc (DEV8-015 | 1 |  |  |
| `/tasks/participant/cd1e4797-ea40-4bad-be1f-ef24f504846d` (tasks-participant-ID__own) | mở được | Đánh giá nhân sự — Lý Gia Phúc (DEV8-015 | 1 |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Xin chào, Lý Gia Phúc |  | / |  |

## Chi tiết route (giaphuc)

### [giaphuc] `/` — static — dashboard
- Ảnh: screenshots/giaphuc/dashboard.png
- Tiêu đề h1: Xin chào, Lý Gia Phúc | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Lý Gia Phúc Kỹ sư Fullstack · Senior Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độn
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0) / Xem lịch sử các kỳ
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [giaphuc] `/employees` — static — employees
- Ảnh: screenshots/giaphuc/employees.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/accounts` — static — accounts
- Ảnh: screenshots/giaphuc/accounts.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/giaphuc/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/projects` — static — projects
- Ảnh: screenshots/giaphuc/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Trưởng nhóm (TL) Nhân sự Bắt đầu Kết
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Dự án | Quản lý (PM) | Trưởng nhóm (TL) | Nhân sự | Bắt đầu | Kết thúc | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=7; mẫu: Manufacturing Dashboard Khách hàng \| Đỗ Quỳnh Trang \| Lý Gia Phúc \| 11 \| 13/04/2026 \| — \| Đang thực hiện \| 
- Phân trang: 1
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/9d938019-655e-465e-acb2-9867d14ddc45","to":"/projects/9d938019-655e-465e-acb2-9867d14ddc45","modalOrDrawer":false}

### [giaphuc] `/mentoring` — static — mentoring
- Ảnh: screenshots/giaphuc/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Trạng thái Tất cả Năng lực Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên Mentee..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees

### [giaphuc] `/goals` — static — goals
- Ảnh: screenshots/giaphuc/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/giaphuc/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/giaphuc/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/giaphuc/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=6
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Nhân sự Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Chưa có mục tiêu nào được g ; th-state: Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/giaphuc/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/giaphuc/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [giaphuc] `/cycles` — static — cycles
- Ảnh: screenshots/giaphuc/cycles.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/tasks` — static — tasks
- Ảnh: screenshots/giaphuc/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (6) Tự đánh giá (1) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (6) [mặc định] / Tự đánh giá (1)
- Nút: Đặt lại(disabled) / Xem chi tiết
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 6 dòng hiển thị; cột sort=2; mẫu: NV Võ Nhật Vy Junior \| Mentor \| — \| 100% 1/1 phiếu đã nộp \| Đã hoàn thành \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (6)
  - Tab "Nhân sự cần đánh giá (6)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/giaphuc/tasks__tab-nhan-su-can-danh-gia-6.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (6) Tự đánh giá (1) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (6) [mặc định] / Tự đánh giá (1)
    - Nút: Đặt lại / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=2; mẫu: TT Dương Thanh Trúc Junior \| Mentor \| — \| 100% 1/1 phiếu đã nộp \| Đã hoàn thành \| 
    - Phân trang: 1
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (1)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/giaphuc/tasks__tab-tu-danh-gia-1.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (6) Tự đánh giá (1) Năm 2026 Kỳ đánh giá Q3 Kỳ đánh giá Hạn nộp Đã nộ
    - Tab: Nhân sự cần đánh giá (6) / Tự đánh giá (1) [mặc định]
    - Nút: Xem phiếu
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q3; select ""=20
    - Bảng 1: cột [Kỳ đánh giá | Hạn nộp | Đã nộp lúc | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=0; mẫu: Q3/2026 \| 12/10/2026 \| — \| Đã nộp \| 
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"click-first-row","href":null,"to":"/tasks","modalOrDrawer":false}

### [giaphuc] `/my/results` — static — my-results
- Ảnh: screenshots/giaphuc/my-results.png
- Tiêu đề h1: GP Lý Gia Phúc (DEV8-015)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
- Nút: Tổng quan
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
- Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-results__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-results__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-results__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.00 \| 2.90 \| Ô 5 · Nhân sự nòng cốt \| Lý Gia Phúc · Q3 · xử lý lỗi tích hợp. Trong kỳ, đ
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-results__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Lý Gia Phúc chưa có kế hoạch phát triển (IDP) nào. ID ; th-state: Lý Gia Phúc chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Lý Gia Phúc chưa có mục tiêu phát triển nào. Chưa c ; th-state: Lý Gia Phúc chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nhâ
    - Scroll trang: không
  - Tab "Dự án & Mentoring (5)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-results__tab-du-an-mentoring-5.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 1 dòng hiển thị; cột sort=5; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 100% \| 13/04/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 4 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Đỗ Hải Yến \| 07/12/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang hiệu lự
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/my/results","modalOrDrawer":false}

### [giaphuc] `/plans` — static — plans
- Ảnh: screenshots/giaphuc/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (0) Kế 
- Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
- Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (0)
  - Tab "Kế hoạch của nhân sự (0)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/giaphuc/plans__tab-ke-hoach-cua-nhan-su-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (0) Kế 
    - Tab: Kế hoạch của nhân sự (0) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Kế hoạch phát triển | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: Nhân sự Kế hoạch phát triển Tiến độ Hạn hoàn thành Trạng thái Thao tác Chưa có kế hoạch phát triển nào của nh ; th-state: Chưa có kế hoạch phát triển nào của nhân sự bạn phụ trách. ; anticon: 
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/giaphuc/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (1) Kế 
    - Tab: Kế hoạch của nhân sự (1) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Kế hoạch phát triển | Mentor | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kế hoạch phát triển Mentor Tiến độ Hạn hoàn thành Trạng thái Thao tác Bạn chưa có kế hoạch phát triển cá nhân ; th-state: Bạn chưa có kế hoạch phát triển cá nhân nào. Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
    - Sub-tab "Kế hoạch của nhân sự (1)": URL /plans?tab=team; ảnh screenshots/giaphuc/plans__tab-ke-hoach-cua-toi-0__ke-hoach-cua-nhan-su-1.png; / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [giaphuc] `/my/history` — static — my-history
- Ảnh: screenshots/giaphuc/my-history.png
- Tiêu đề h1: GP Lý Gia Phúc (DEV8-015)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
- Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (5)
- Nút: Tổng quan
- Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.00 \| 2.90 \| Ô 5 · Nhân sự nòng cốt \| Lý Gia Phúc · Q3 · xử lý lỗi tích hợp. Trong kỳ, đ
- Scroll trang: không
- Tab mặc định: Lịch sử năng lực (3)
  - Tab "Thông tin nhân viên": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-history__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-history__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-history__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.00 \| 2.90 \| Ô 5 · Nhân sự nòng cốt \| Lý Gia Phúc · Q3 · xử lý lỗi tích hợp. Trong kỳ, đ
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-history__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Lý Gia Phúc chưa có kế hoạch phát triển (IDP) nào. ID ; th-state: Lý Gia Phúc chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Lý Gia Phúc chưa có mục tiêu phát triển nào. Chưa c ; th-state: Lý Gia Phúc chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nhâ
    - Scroll trang: không
  - Tab "Dự án & Mentoring (5)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/giaphuc/my-history__tab-du-an-mentoring-5.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 1 dòng hiển thị; cột sort=5; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 100% \| 13/04/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 4 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Đỗ Hải Yến \| 07/12/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang hiệu lự
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/my/history","modalOrDrawer":false}

### [giaphuc] `/reports` — static — reports
- Ảnh: screenshots/giaphuc/reports.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/employees/cac848a6-2145-405b-9279-5c91e87da519` — detail — employees-ID__self
- Ảnh: screenshots/giaphuc/employees-ID__self.png
- Tiêu đề h1: GP Lý Gia Phúc (DEV8-015)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
- Nút: Tổng quan
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
- Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/cac848a6-2145-405b-9279-5c91e87da519 → /employees/cac848a6-2145-405b-9279-5c91e87da519 (URL KHÔNG đổi); ảnh screenshots/giaphuc/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/cac848a6-2145-405b-9279-5c91e87da519 → /employees/cac848a6-2145-405b-9279-5c91e87da519 (URL KHÔNG đổi); ảnh screenshots/giaphuc/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 30/09/2026 (92d) \| 100% \| 92.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /employees/cac848a6-2145-405b-9279-5c91e87da519 → /employees/cac848a6-2145-405b-9279-5c91e87da519 (URL KHÔNG đổi); ảnh screenshots/giaphuc/employees-ID__self__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.00 \| 2.90 \| Ô 5 · Nhân sự nòng cốt \| Lý Gia Phúc · Q3 · xử lý lỗi tích hợp. Trong kỳ, đ
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/cac848a6-2145-405b-9279-5c91e87da519 → /employees/cac848a6-2145-405b-9279-5c91e87da519 (URL KHÔNG đổi); ảnh screenshots/giaphuc/employees-ID__self__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (5)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Lý Gia Phúc chưa có kế hoạch phát triển (IDP) nào. ID ; th-state: Lý Gia Phúc chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Lý Gia Phúc chưa có mục tiêu phát triển nào. Chưa c ; th-state: Lý Gia Phúc chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nhâ
    - Scroll trang: không
  - Tab "Dự án & Mentoring (5)": URL /employees/cac848a6-2145-405b-9279-5c91e87da519 → /employees/cac848a6-2145-405b-9279-5c91e87da519 (URL KHÔNG đổi); ảnh screenshots/giaphuc/employees-ID__self__tab-du-an-mentoring-5.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân GP Lý Gia Phúc (DEV8-015) Kỹ sư Fullstack · Senior Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (5) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 1 dòng hiển thị; cột sort=5; mẫu: Manufacturing Dashboard \| Trưởng nhóm kỹ thuật \| 100% \| 13/04/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 4 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Đỗ Hải Yến \| 07/12/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang hiệu lự
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/employees/cac848a6-2145-405b-9279-5c91e87da519","modalOrDrawer":false}

### [giaphuc] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/giaphuc/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [giaphuc] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/giaphuc/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/giaphuc/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/giaphuc/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/giaphuc/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/projects/9d938019-655e-465e-acb2-9867d14ddc45` — detail — projects-ID__own
- Ảnh: screenshots/giaphuc/projects-ID__own.png
- Tiêu đề h1: DEV8-MFG — Manufacturing Dashboard
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Manufacturing Dashboard DEV8-MFG — Manufacturing Dashboard Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-MFG Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Đỗ Qu
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/9d938019-655e-465e-acb2-9867d14ddc45 → /projects/9d938019-655e-465e-acb2-9867d14ddc45 (URL KHÔNG đổi); ảnh screenshots/giaphuc/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Manufacturing Dashboard DEV8-MFG — Manufacturing Dashboard Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-MFG Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Đỗ Qu
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/9d938019-655e-465e-acb2-9867d14ddc45 → /projects/9d938019-655e-465e-acb2-9867d14ddc45 (URL KHÔNG đổi); ảnh screenshots/giaphuc/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Manufacturing Dashboard DEV8-MFG — Manufacturing Dashboard Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (12) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 12 dòng hiển thị; cột sort=5; mẫu: KD Lương Khánh Duy Kỹ sư Fullstack \| Thành viên \| 100% \| 12/10/2026 \| Hiện tại \| Đang tham gia
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [giaphuc] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/giaphuc/projects-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [giaphuc] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail — mentoring-ID__own
- Ảnh: screenshots/giaphuc/mentoring-ID__own.png
- Tiêu đề h1: Đỗ Hải Yến
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/giaphuc/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/giaphuc/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hiệu suất Tiề
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Đỗ Hải Yến chưa có kết quả đánh giá nào được công ; th-state: Đỗ Hải Yến chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/giaphuc/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát triển (0) K
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Đỗ Hải Yến chưa có kế hoạch phát ; th-state: Đỗ Hải Yến chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Đỗ Hải Yến chưa có mục tiêu phát triển. ; th-state: Đỗ Hải Yến chưa có mục tiêu phát triển.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/giaphuc/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản hồi & Trao đ
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại / Gửi phản hồi
    - Bộ lọc/điều khiển: ô "Ghi nhận trao đổi, góp ý, định hướng cho mentee..."; select "Liên kết mục tiêu (tùy chọn)"=-
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Field label: Liên kết mục tiêu (tùy chọn), Nội dung phản hồi
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [giaphuc] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/giaphuc/goals-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [giaphuc] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail — plans-ID__own
- Ảnh: screenshots/giaphuc/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · Playwright – kiểm thử hồi quy tự động Kế hoạch phát triển: Q3 · Playwright – kiểm thử hồi quy tự động Chờ nhân viên xác nhận DEV8 · Q3/2026 · Võ Nhật Vy Nhân sự Võ Nhật Vy
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: Playwright – kiểm thử hồi quy tự động Công nghệ /  \| Cơ bản → Đang phát triển \| Thực hành kiểm thử hồi quy \| 25/11/20
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"click-first-row","href":null,"to":"/plans/6f94f307-2cca-4b8a-b619-393e54abab69","modalOrDrawer":false}

### [giaphuc] `/tasks/2476b9f3-b1c4-4797-a6fa-705ec7d0e47d` — detail — tasks-ID__own
- Ảnh: screenshots/giaphuc/tasks-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Lý Gia Phúc (DEV8-015)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Lý Gia Phúc (DEV8-015) Đánh giá nhân sự — Lý Gia Phúc (DEV8-015) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu Tự đánh giá Đã nộp Nguồn đánh giá Tự đánh giá Vai trò được 
- Tab: Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Lý Gia Phúc · Q3. Phần tôi theo dõi trong kỳ là xử lý lỗi tích hợp. Tôi sẽ bổ sung ca kiểm thử cho dữ liệu đầu vào không đầy đủ.; ô "https://..."
- Empty/alert/result: ant-alert: Phiếu đã hoàn thành — không thể chỉnh sửa.
- Scroll trang: không
- Tab mặc định: Tự đánh giá Đã nộp
  - Tab "Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [giaphuc] `/tasks/participant/cd1e4797-ea40-4bad-be1f-ef24f504846d` — detail — tasks-participant-ID__own
- Ảnh: screenshots/giaphuc/tasks-participant-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Lý Gia Phúc (DEV8-015)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Lý Gia Phúc (DEV8-015) Đánh giá nhân sự — Lý Gia Phúc (DEV8-015) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu Tự đánh giá Đã nộp Nguồn đánh giá Tự đánh giá Vai trò được 
- Tab: Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Lý Gia Phúc · Q3. Phần tôi theo dõi trong kỳ là xử lý lỗi tích hợp. Tôi sẽ bổ sung ca kiểm thử cho dữ liệu đầu vào không đầy đủ.; ô "https://..."
- Empty/alert/result: ant-alert: Phiếu đã hoàn thành — không thể chỉnh sửa.
- Scroll trang: không
- Tab mặc định: Tự đánh giá Đã nộp
  - Tab "Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [giaphuc] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/giaphuc/tasks-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712

### [giaphuc] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/giaphuc/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [giaphuc] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/giaphuc/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [giaphuc] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/giaphuc/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Xin chào, Lý Gia Phúc | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Lý Gia Phúc Kỹ sư Fullstack · Senior Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độn
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0) / Xem lịch sử các kỳ
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không

## Đối chiếu API GET (giaphuc)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 1 |
| /goals?pageSize=5 | 200 | 0 |
| /development-plans?pageSize=5 | 200 | 1 |
| /mentor-assignments?pageSize=5 | 200 | 4 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 16 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 200 | 1 |
| /mentor-assignments/99357695… | 200 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: haiyen — Đỗ Hải Yến (Kỹ sư Frontend, Fresher) — chỉ Mentee (không nhiệm vụ)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":0}
- Header: tên="Đỗ Hải Yến", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Đỗ Hải Yến Nhân viên haiyen@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/haiyen/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/haiyen/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (haiyen)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |

## Tổng hợp route (haiyen)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Đỗ Hải Yến |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được | HY Đỗ Hải Yến (DEV8-059) | 5 |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) |  |  |  |
| `/my/history` (my-history) | mở được | HY Đỗ Hải Yến (DEV8-059) | 5 |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6` (employees-ID__self) | mở được | HY Đỗ Hải Yến (DEV8-059) | 5 |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/1e2736ed-8701-4565-8d05-814d3f99e702` (projects-ID__own) | mở được | DEV8-DAT — Data Integration Hub | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | mở được |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__own) | mở được | Đỗ Hải Yến | 4 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | mở được |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Xin chào, Đỗ Hải Yến |  | / |  |

## Chi tiết route (haiyen)

### [haiyen] `/` — static — dashboard
- Ảnh: screenshots/haiyen/dashboard.png
- Tiêu đề h1: Xin chào, Đỗ Hải Yến | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Đỗ Hải Yến Kỹ sư Frontend · Fresher Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt động
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kỳ đánh giá nào được công bố cho bạn. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kỳ đánh giá nào được công bố cho bạn. ; css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [haiyen] `/employees` — static — employees
- Ảnh: screenshots/haiyen/employees.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/accounts` — static — accounts
- Ảnh: screenshots/haiyen/accounts.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/haiyen/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/projects` — static — projects
- Ảnh: screenshots/haiyen/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Trưởng nhóm (TL) Nhân sự Bắt đầu Kết
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Dự án | Quản lý (PM) | Trưởng nhóm (TL) | Nhân sự | Bắt đầu | Kết thúc | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=7; mẫu: Data Integration Hub Nội bộ \| Bùi Hải Đăng \| Đinh Bảo Linh \| 4 \| 23/11/2026 \| — \| Đang thực hiện \| 
- Phân trang: 1
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/1e2736ed-8701-4565-8d05-814d3f99e702","to":"/projects/1e2736ed-8701-4565-8d05-814d3f99e702","modalOrDrawer":false}

### [haiyen] `/mentoring` — static — mentoring
- Ảnh: screenshots/haiyen/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu.
- Empty/alert/result: th-state: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu. ; anticon: 
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/goals` — static — goals
- Ảnh: screenshots/haiyen/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/haiyen/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/haiyen/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/haiyen/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=6
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Nhân sự Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Chưa có mục tiêu nào được g ; th-state: Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/haiyen/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/haiyen/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [haiyen] `/cycles` — static — cycles
- Ảnh: screenshots/haiyen/cycles.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/tasks` — static — tasks
- Ảnh: screenshots/haiyen/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=2
- Phân trang: 1
- Empty/alert/result: ant-table: Nhân sự Vai trò đánh giá của bạn Dự án Tiến độ Trạng thái Thao tác Bạn không có nhân sự nào cần đánh giá tron ; th-state: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; anticon: 
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/haiyen/tasks__tab-nhan-su-can-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=2
    - Phân trang: 1
    - Empty/alert/result: ant-table: Nhân sự Vai trò đánh giá của bạn Dự án Tiến độ Trạng thái Thao tác Bạn không có nhân sự nào cần đánh giá tron ; th-state: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; anticon: 
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/haiyen/tasks__tab-tu-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Kỳ đánh giá Hạn nộp Đã nộ
    - Tab: Nhân sự cần đánh giá (0) / Tự đánh giá (0) [mặc định]
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q3; select ""=20
    - Bảng 1: cột [Kỳ đánh giá | Hạn nộp | Đã nộp lúc | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=0
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kỳ đánh giá Hạn nộp Đã nộp lúc Trạng thái Thao tác Bạn chưa có phiếu tự đánh giá trong kỳ này. ; th-state: Bạn chưa có phiếu tự đánh giá trong kỳ này. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/my/results` — static — my-results
- Ảnh: screenshots/haiyen/my-results.png
- Tiêu đề h1: HY Đỗ Hải Yến (DEV8-059)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/haiyen/my-results__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/haiyen/my-results__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/haiyen/my-results__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/haiyen/my-results__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Đỗ Hải Yến chưa có kế hoạch phát triển (IDP) nào. IDP ; th-state: Đỗ Hải Yến chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Đỗ Hải Yến chưa có mục tiêu phát triển nào. Chưa có ; th-state: Đỗ Hải Yến chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nhân
    - Scroll trang: không
  - Tab "Dự án & Mentoring (2)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/haiyen/my-results__tab-du-an-mentoring-2.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 1 dòng hiển thị; cột sort=5; mẫu: Data Integration Hub \| Thành viên \| 100% \| 07/12/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 1 dòng hiển thị; cột sort=4; mẫu: Được hướng dẫn bởi Lý Gia Phúc \| 07/12/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang h
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/plans` — static — plans
- Ảnh: screenshots/haiyen/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Năm 2026 Kỳ đánh giá Tất cả Trạng thái Tất cả Bộ lọc nâng 
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Kế hoạch phát triển | Mentor | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: Kế hoạch phát triển Mentor Tiến độ Hạn hoàn thành Trạng thái Thao tác Bạn chưa có kế hoạch phát triển cá nhân ; th-state: Bạn chưa có kế hoạch phát triển cá nhân nào. Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố. ; anticon: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/my/history` — static — my-history
- Ảnh: screenshots/haiyen/my-history.png
- Tiêu đề h1: HY Đỗ Hải Yến (DEV8-059)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
- Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (2)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
- Scroll trang: không
- Tab mặc định: Lịch sử năng lực (0)
  - Tab "Thông tin nhân viên": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haiyen/my-history__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haiyen/my-history__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haiyen/my-history__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haiyen/my-history__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Đỗ Hải Yến chưa có kế hoạch phát triển (IDP) nào. IDP ; th-state: Đỗ Hải Yến chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Đỗ Hải Yến chưa có mục tiêu phát triển nào. Chưa có ; th-state: Đỗ Hải Yến chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nhân
    - Scroll trang: không
  - Tab "Dự án & Mentoring (2)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/haiyen/my-history__tab-du-an-mentoring-2.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 1 dòng hiển thị; cột sort=5; mẫu: Data Integration Hub \| Thành viên \| 100% \| 07/12/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 1 dòng hiển thị; cột sort=4; mẫu: Được hướng dẫn bởi Lý Gia Phúc \| 07/12/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang h
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/reports` — static — reports
- Ảnh: screenshots/haiyen/reports.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6` — detail — employees-ID__self
- Ảnh: screenshots/haiyen/employees-ID__self.png
- Tiêu đề h1: HY Đỗ Hải Yến (DEV8-059)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
- Nút: Tổng quan
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
- Scroll trang: không
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 → /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 (URL KHÔNG đổi); ảnh screenshots/haiyen/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 → /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 (URL KHÔNG đổi); ảnh screenshots/haiyen/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kết quả đánh giá nào khả dụng cho nhân sự này.
    - Scroll trang: không
  - Tab "Lịch sử năng lực (0)": URL /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 → /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 (URL KHÔNG đổi); ảnh screenshots/haiyen/employees-ID__self__tab-lich-su-nang-luc-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có lịch sử kỳ đánh giá đã công bố. ; ant-empty-image: Trống ; ant-empty-description: Chưa có lịch sử kỳ đánh giá đã công bố.
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 → /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 (URL KHÔNG đổi); ảnh screenshots/haiyen/employees-ID__self__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (2)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Đỗ Hải Yến chưa có kế hoạch phát triển (IDP) nào. IDP ; th-state: Đỗ Hải Yến chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố, bởi  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Đỗ Hải Yến chưa có mục tiêu phát triển nào. Chưa có ; th-state: Đỗ Hải Yến chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính nhân
    - Scroll trang: không
  - Tab "Dự án & Mentoring (2)": URL /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 → /employees/88c44a30-4b98-4958-940c-bdd9e6b4bab6 (URL KHÔNG đổi); ảnh screenshots/haiyen/employees-ID__self__tab-du-an-mentoring-2.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân HY Đỗ Hải Yến (DEV8-059) Kỹ sư Frontend · Fresher Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (0) Phát triển cá nhân (0) D
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (0) / Phát triển cá nhân (0) / Dự án & Mentoring (2) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 1 dòng hiển thị; cột sort=5; mẫu: Data Integration Hub \| Thành viên \| 100% \| 07/12/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 1 dòng hiển thị; cột sort=4; mẫu: Được hướng dẫn bởi Lý Gia Phúc \| 07/12/2026 \| Hiện tại \| Chuẩn bị walkthrough cho phần việc đầu tiên phụ tr \| Đang h
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/haiyen/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [haiyen] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/haiyen/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/haiyen/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/haiyen/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/haiyen/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/projects/1e2736ed-8701-4565-8d05-814d3f99e702` — detail — projects-ID__own
- Ảnh: screenshots/haiyen/projects-ID__own.png
- Tiêu đề h1: DEV8-DAT — Data Integration Hub
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Data Integration Hub DEV8-DAT — Data Integration Hub Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-DAT Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Bùi Hải Đăng TL hiệ
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/1e2736ed-8701-4565-8d05-814d3f99e702 → /projects/1e2736ed-8701-4565-8d05-814d3f99e702 (URL KHÔNG đổi); ảnh screenshots/haiyen/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Data Integration Hub DEV8-DAT — Data Integration Hub Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-DAT Loại dự án Nội bộ Trạng thái Đang hoạt động PM hiện tại Bùi Hải Đăng TL hiệ
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/1e2736ed-8701-4565-8d05-814d3f99e702 → /projects/1e2736ed-8701-4565-8d05-814d3f99e702 (URL KHÔNG đổi); ảnh screenshots/haiyen/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Data Integration Hub DEV8-DAT — Data Integration Hub Đang hoạt động Nội bộ Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (4) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực HY Đỗ 
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 4 dòng hiển thị; cột sort=5; mẫu: HY Đỗ Hải Yến Kỹ sư Frontend \| Thành viên \| 100% \| 07/12/2026 \| Hiện tại \| Đang tham gia
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/haiyen/projects-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [haiyen] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail — mentoring-ID__own
- Ảnh: screenshots/haiyen/mentoring-ID__own.png
- Tiêu đề h1: Đỗ Hải Yến
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/haiyen/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/haiyen/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hiệu suất Tiề
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Đỗ Hải Yến chưa có kết quả đánh giá nào được công ; th-state: Đỗ Hải Yến chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/haiyen/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát triển (0) K
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Đỗ Hải Yến chưa có kế hoạch phát ; th-state: Đỗ Hải Yến chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Đỗ Hải Yến chưa có mục tiêu phát triển. ; th-state: Đỗ Hải Yến chưa có mục tiêu phát triển.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 → /mentoring/99357695-a46c-4ae3-91d0-f7808d195389 (URL KHÔNG đổi); ảnh screenshots/haiyen/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Đỗ Hải Yến Đỗ Hải Yến Người hướng dẫn: Lý Gia Phúc · 07/12/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản hồi & Trao đ
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [haiyen] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/haiyen/goals-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [haiyen] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/haiyen/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [haiyen] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/haiyen/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [haiyen] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/haiyen/tasks-participant-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3

### [haiyen] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/haiyen/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [haiyen] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/haiyen/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Xin chào, Đỗ Hải Yến | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Đỗ Hải Yến Kỹ sư Frontend · Fresher Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt động
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kỳ đánh giá nào được công bố cho bạn. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kỳ đánh giá nào được công bố cho bạn. ; css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không

## Đối chiếu API GET (haiyen)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 1 |
| /goals?pageSize=5 | 200 | 0 |
| /development-plans?pageSize=5 | 200 | 0 |
| /mentor-assignments?pageSize=5 | 200 | 1 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 0 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 0 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 200 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: huutin — Nguyễn Hữu Tín (Kỹ sư Backend, Intern) — empty-state (không nhiệm vụ, không vai trò)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":false,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":0}
- Header: tên="Nguyễn Hữu Tín", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Nguyễn Hữu Tín Nhân viên huutin@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/huutin/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/huutin/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (huutin)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |

## Tổng hợp route (huutin)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Nguyễn Hữu Tín |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  |  |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được |  |  |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) |  |  |  |
| `/my/history` (my-history) | mở được |  |  |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/30cc9f4c-4f92-423f-807c-6bdaa8c184bd` (employees-ID__self) | mở được |  |  |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__own) | mở được | DEV8-BNK — Banking Gateway | 2 |  |  |
| `/mentoring/7cfc389c-2740-430b-ba41-522f15524ce3` (mentoring-ID__own) | mở được | Nguyễn Hữu Tín | 4 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Xin chào, Nguyễn Hữu Tín |  | / |  |

## Chi tiết route (huutin)

### [huutin] `/` — static — dashboard
- Ảnh: screenshots/huutin/dashboard.png
- Tiêu đề h1: Xin chào, Nguyễn Hữu Tín | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Nguyễn Hữu Tín Kỹ sư Backend · Intern Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độ
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kỳ đánh giá nào được công bố cho bạn. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kỳ đánh giá nào được công bố cho bạn. ; css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [huutin] `/employees` — static — employees
- Ảnh: screenshots/huutin/employees.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/accounts` — static — accounts
- Ảnh: screenshots/huutin/accounts.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/huutin/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/projects` — static — projects
- Ảnh: screenshots/huutin/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Trưởng nhóm (TL) Nhân sự Bắt đầu Kết
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Dự án | Quản lý (PM) | Trưởng nhóm (TL) | Nhân sự | Bắt đầu | Kết thúc | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=7; mẫu: Banking Gateway Khách hàng \| Phan Tuấn Vũ \| Bùi Hải Đăng \| 15 \| 05/01/2026 \| — \| Đang thực hiện \| Xem chi tiết
- Phân trang: 1
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","to":"/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01","modalOrDrawer":false}

### [huutin] `/mentoring` — static — mentoring
- Ảnh: screenshots/huutin/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu.
- Empty/alert/result: th-state: Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu. ; anticon: 
- Scroll trang: không
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [huutin] `/goals` — static — goals
- Ảnh: screenshots/huutin/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát tr ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/huutin/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (0)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát tr ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/huutin/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (0)": URL /goals → /goals?tab=assigned; ảnh screenshots/huutin/goals__tab-muc-tieu-duoc-giao-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (0) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (0) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Mức độ | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=6
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Nhân sự Mục tiêu phát triển Năng lực Mức độ Hạn hoàn thành Tiến độ Trạng thái Thao tác Chưa có mục tiêu nào ; th-state: Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/huutin/goals__tab-muc-tieu-duoc-giao-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/huutin/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [huutin] `/cycles` — static — cycles
- Ảnh: screenshots/huutin/cycles.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/tasks` — static — tasks
- Ảnh: screenshots/huutin/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=2
- Phân trang: 1
- Empty/alert/result: ant-table: Nhân sự Vai trò đánh giá của bạn Dự án Tiến độ Trạng thái Thao tác Bạn không có nhân sự nào cần đánh giá tron ; th-state: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; anticon: 
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (0)
  - Tab "Nhân sự cần đánh giá (0)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/huutin/tasks__tab-nhan-su-can-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (0) [mặc định] / Tự đánh giá (0)
    - Nút: Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=2
    - Phân trang: 1
    - Empty/alert/result: ant-table: Nhân sự Vai trò đánh giá của bạn Dự án Tiến độ Trạng thái Thao tác Bạn không có nhân sự nào cần đánh giá tron ; th-state: Bạn không có nhân sự nào cần đánh giá trong kỳ này. ; anticon: 
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (0)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/huutin/tasks__tab-tu-danh-gia-0.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Quản lý các phiếu đánh giá của bạn trong từng kỳ. Nhân sự cần đánh giá (0) Tự đánh giá (0) Năm 2026 Kỳ đánh giá Q4
    - Tab: Nhân sự cần đánh giá (0) / Tự đánh giá (0) [mặc định]
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q4
    - Empty/alert/result: th-state-loading: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [huutin] `/my/results` — static — my-results
- Ảnh: screenshots/huutin/my-results.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [huutin] `/plans` — static — plans
- Ảnh: screenshots/huutin/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Năm 2026 Kỳ đánh giá Tất cả Trạng thái Tất cả Bộ lọc nâng 
- Nút: Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [huutin] `/my/history` — static — my-history
- Ảnh: screenshots/huutin/my-history.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [huutin] `/reports` — static — reports
- Ảnh: screenshots/huutin/reports.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/employees/30cc9f4c-4f92-423f-807c-6bdaa8c184bd` — detail — employees-ID__self
- Ảnh: screenshots/huutin/employees-ID__self.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không

### [huutin] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/huutin/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking

### [huutin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/huutin/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/huutin/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/huutin/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/huutin/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail — projects-ID__own
- Ảnh: screenshots/huutin/projects-ID__own.png
- Tiêu đề h1: DEV8-BNK — Banking Gateway
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/huutin/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Mã dự án DEV8-BNK Loại dự án Khách hàng Trạng thái Đang hoạt động PM hiện tại Phan Tuấn Vũ TL hiện 
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 → /projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01 (URL KHÔNG đổi); ảnh screenshots/huutin/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Banking Gateway DEV8-BNK — Banking Gateway Đang hoạt động Khách hàng Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (19) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực HĐ Bùi Hải 
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 19 dòng hiển thị; cột sort=5; mẫu: HĐ Bùi Hải Đăng Kiến trúc sư tích hợp \| Trưởng nhóm kỹ thuật \| 40% \| 23/11/2026 \| Hiện tại \| Đang tham gia
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [huutin] `/mentoring/7cfc389c-2740-430b-ba41-522f15524ce3` — detail — mentoring-ID__own
- Ảnh: screenshots/huutin/mentoring-ID__own.png
- Tiêu đề h1: Nguyễn Hữu Tín
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/huutin/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/huutin/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hiệ
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Nguyễn Hữu Tín chưa có kết quả đánh giá nào được  ; th-state: Nguyễn Hữu Tín chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/huutin/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát t
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Nguyễn Hữu Tín chưa có kế hoạch  ; th-state: Nguyễn Hữu Tín chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Nguyễn Hữu Tín chưa có mục tiêu phát triển ; th-state: Nguyễn Hữu Tín chưa có mục tiêu phát triển.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 → /mentoring/7cfc389c-2740-430b-ba41-522f15524ce3 (URL KHÔNG đổi); ảnh screenshots/huutin/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Nguyễn Hữu Tín Nguyễn Hữu Tín Người hướng dẫn: Vũ Thành Công · 14/09/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản hồ
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [huutin] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/huutin/mentoring-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389

### [huutin] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/huutin/goals-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [huutin] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/huutin/plans-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [huutin] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/huutin/tasks-ID__pool.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712

### [huutin] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/huutin/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3

### [huutin] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/huutin/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [huutin] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/huutin/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Xin chào, Nguyễn Hữu Tín | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Nguyễn Hữu Tín Kỹ sư Backend · Intern Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độ
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Chưa có kỳ đánh giá nào được công bố cho bạn. ; ant-empty-image: Trống ; ant-empty-description: Chưa có kỳ đánh giá nào được công bố cho bạn. ; css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không

## Đối chiếu API GET (huutin)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 1 |
| /goals?pageSize=5 | 200 | 0 |
| /development-plans?pageSize=5 | 200 | 0 |
| /mentor-assignments?pageSize=5 | 200 | 1 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 0 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 0 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 200 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |

# Role: thanhtung — Ngô Thanh Tùng (Kỹ sư Frontend, Lead) — chỉ Mentor (không PM/TL)
- rolesMask=1; capabilities(login)={"isEmployee":true,"isHrbp":false,"isHead":false,"isSysAdmin":false,"isCurrentMentor":true,"isCurrentPmOrTl":false,"pendingTasksCount":0,"totalTasksCount":21}
- Header: tên="Ngô Thanh Tùng", role badge="Nhân viên", brand phụ="My Workspace"
- Menu avatar: Ngô Thanh Tùng Nhân viên thanhtung@dev8.example.test | Hồ sơ cá nhân | Đổi mật khẩu | English | Đăng xuất  (ảnh: screenshots/thanhtung/_account-menu.png)
- Modal Đổi mật khẩu: tiêu đề "Đổi mật khẩu", field [Mật khẩu hiện tại, Mật khẩu mới], nút [Close, Hủy, Cập nhật] (ảnh screenshots/thanhtung/_modal-change-password.png) — đã Hủy
- Chặn ghi: 0 request ghi bị chặn

## Sidebar thật (thanhtung)
| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |
|---|---|---|---|---|
| (không nhóm) | Tổng quan | / |  | x |
| CÔNG VIỆC CÁ NHÂN (mở) | Nhiệm vụ đánh giá | /tasks |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Mục tiêu phát triển | /goals |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kế hoạch phát triển | /plans |  |  |
| CÔNG VIỆC CÁ NHÂN (mở) | Kết quả cá nhân | /my/results |  |  |
| PHỐI HỢP (mở) | Hướng dẫn (Mentoring) | /mentoring |  |  |

## Tổng hợp route (thanhtung)
| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |
|---|---|---|---|---|---|
| `/` (dashboard) | mở được | Xin chào, Ngô Thanh Tùng |  |  |  |
| `/employees` (employees) | 403 ForbiddenPage |  |  |  |  |
| `/accounts` (accounts) | 403 ForbiddenPage |  |  |  |  |
| `/audit-logs` (audit-logs) | 403 ForbiddenPage |  |  |  |  |
| `/projects` (projects) | mở được | Dự án của tôi |  |  |  |
| `/mentoring` (mentoring) | mở được | Hướng dẫn nhân sự |  |  | 404 GET /api/v1/mentor-assignments/my-mentees |
| `/goals` (goals) | mở được | Mục tiêu phát triển | 2 |  |  |
| `/cycles` (cycles) | 403 ForbiddenPage |  |  |  |  |
| `/tasks` (tasks) | mở được | Nhiệm vụ đánh giá | 2 |  |  |
| `/my/results` (my-results) | mở được | TT Ngô Thanh Tùng (DEV8-013) | 5 |  |  |
| `/plans` (plans) | mở được | Kế hoạch phát triển cá nhân (IDP) | 2 |  |  |
| `/my/history` (my-history) | mở được | TT Ngô Thanh Tùng (DEV8-013) | 5 |  |  |
| `/reports` (reports) | 403 ForbiddenPage |  |  |  |  |
| `/employees/43ef248b-d2d6-465c-bfe4-773843c44d8b` (employees-ID__self) | mở được | TT Ngô Thanh Tùng (DEV8-013) | 5 |  |  |
| `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` (employees-ID__other) | mở được |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` (cycles-q3-setup) | 403 ForbiddenPage |  |  |  | 403 GET /api/v1/employees/:id/tracking |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` (cycles-q3-progress) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` (cycles-q3-results) | 403 ForbiddenPage |  |  |  |  |
| `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` (cycles-q3-nine-box) | 403 ForbiddenPage |  |  |  |  |
| `/projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73` (projects-ID__own) | mở được | DEV8-LRN — Smart Learning | 2 |  |  |
| `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` (projects-ID__pool) | mở được |  |  |  | 403 GET /api/v1/projects/:id |
| `/mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf` (mentoring-ID__own) | mở được | Phạm Đăng Khoa | 4 |  |  |
| `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` (mentoring-ID__pool) | mở được |  |  |  | 403 GET /api/v1/mentor-assignments/:id |
| `/goals/36e4bdea-93e2-413c-b536-7a3ffc836055` (goals-ID__own) | mở được | React + TypeScript – quản lý state biểu  | 3 |  |  |
| `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` (goals-ID__pool) | mở được |  |  |  | 403 GET /api/v1/goals/:id |
| `/plans/af0a7f64-59d2-4669-b965-7e9edc5562b1` (plans-ID__own) | mở được | Kế hoạch phát triển: Q3 · React – xử lý  |  |  |  |
| `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` (plans-ID__pool) | mở được |  |  |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/0d9adb40-3778-4de3-b029-f29706284853` (tasks-ID__own) | mở được | Đánh giá nhân sự — Ngô Thanh Tùng (DEV8- | 1 |  | 403 GET /api/v1/development-plans/:id |
| `/tasks/participant/714145ef-d841-4bf8-8d51-b32ed18490a6` (tasks-participant-ID__own) | mở được | Đánh giá nhân sự — Ngô Thanh Tùng (DEV8- | 1 |  |  |
| `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` (tasks-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/:id |
| `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` (tasks-participant-ID__pool) | mở được |  |  |  | 403 GET /api/v1/assessment-tasks/by-participant/:id |
| `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` (results-ID-review__pool) | 403 ForbiddenPage |  |  |  |  |
| `/khong-ton-tai` (unknown-route-catchall) | redirect → / | Xin chào, Ngô Thanh Tùng |  | / |  |

## Chi tiết route (thanhtung)

### [thanhtung] `/` — static — dashboard
- Ảnh: screenshots/thanhtung/dashboard.png
- Tiêu đề h1: Xin chào, Ngô Thanh Tùng | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Ngô Thanh Tùng Kỹ sư Frontend · Lead Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độn
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0) / Xem lịch sử các kỳ
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không
- Nút "Xem lịch sử các kỳ": điều hướng → /my/history
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0)
- Click-through: {"via":"first-content-link","href":"/tasks","to":"/tasks"}

### [thanhtung] `/employees` — static — employees
- Ảnh: screenshots/thanhtung/employees.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/accounts` — static — accounts
- Ảnh: screenshots/thanhtung/accounts.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/audit-logs` — static — audit-logs
- Ảnh: screenshots/thanhtung/audit-logs.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/projects` — static — projects
- Ảnh: screenshots/thanhtung/projects.png
- Tiêu đề h1: Dự án của tôi
- Mô tả/nội dung đầu: / Dự án / Dự án của tôi Dự án của tôi Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL). Trạng thái Tất cả Loại dự án Tất cả Đặt lại Dự án Quản lý (PM) Trưởng nhóm (TL) Nhân sự Bắt đầu Kết
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên dự án..."; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Dự án | Quản lý (PM) | Trưởng nhóm (TL) | Nhân sự | Bắt đầu | Kết thúc | Trạng thái | Thao tác]; 2 dòng hiển thị; cột sort=7; mẫu: Smart Learning Nội bộ \| Thiếu PM \| Thiếu TL \| 0 \| 01/01/2026 \| 25/09/2026 \| Đã hoàn thành \| 
- Phân trang: 1
- Scroll trang: không
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"link-in-first-row","href":"/projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73","to":"/projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73","modalOrDrawer":false}

### [thanhtung] `/mentoring` — static — mentoring
- Ảnh: screenshots/thanhtung/mentoring.png
- Tiêu đề h1: Hướng dẫn nhân sự
- Mô tả/nội dung đầu: / Phối hợp / Hướng dẫn (Mentoring) Hướng dẫn nhân sự Đồng hành cùng nhân sự trong quá trình phát triển năng lực. Trạng thái Tất cả Năng lực Tất cả Đặt lại
- Nút: Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên Mentee..."; select ""=Tất cả; select ""=Tất cả
- Empty/alert/result: th-state-loading: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Failed to load resource: the server responded with a status of 404 (Not Found) || API lỗi: 404 GET /api/v1/mentor-assignments/my-mentees

### [thanhtung] `/goals` — static — goals
- Ảnh: screenshots/thanhtung/goals.png
- Tiêu đề h1: Mục tiêu phát triển
- Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (3) Trạng thái Tất cả Loại năn
- Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (3)
- Nút: Tạo mục tiêu / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
- Phân trang: 1
- Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
- Scroll trang: không
- Tab mặc định: Mục tiêu của tôi (0)
  - Tab "Mục tiêu của tôi (0)": URL /goals → /goals (URL KHÔNG đổi); ảnh screenshots/thanhtung/goals__tab-muc-tieu-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (3) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) [mặc định] / Mục tiêu được giao (3)
    - Nút: Tạo mục tiêu / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."=an; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: # Mục tiêu phát triển Năng lực Hạn hoàn thành Tiến độ Trạng thái Thao tác Bạn chưa có mục tiêu phát triển nào ; th-state: Bạn chưa có mục tiêu phát triển nào. Chọn "Tạo mục tiêu" để thiết lập mục tiêu đầu tiên. ; anticon: 
    - Scroll trang: không
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thanhtung/goals__tab-muc-tieu-cua-toi-0__modal-tao-muc-tieu.png
    - Nút "Đặt lại": không mở gì
  - Tab "Mục tiêu được giao (3)": URL /goals → /goals?tab=assigned; ảnh screenshots/thanhtung/goals__tab-muc-tieu-duoc-giao-3.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Mục tiêu phát triển Mục tiêu phát triển Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân. Tạo mục tiêu Mục tiêu của tôi (0) Mục tiêu được giao (3) Trạng thái Tất cả Loại năn
    - Tab: Mục tiêu của tôi (0) / Mục tiêu được giao (3) [mặc định]
    - Nút: Tạo mục tiêu / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo tên mục tiêu, năng lực..."; select ""=Tất cả; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [# | Nhân sự | Mục tiêu phát triển | Năng lực | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 3 dòng hiển thị; cột sort=6; mẫu: 1 \| HN Đoàn Hữu Nghĩa \| Thực hành màn hình duyệt chi Mục tiêu phát triển t \| React + TypeScript – quản lý state biểu 
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Modal "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)", field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành], nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thanhtung/goals__tab-muc-tieu-duoc-giao-3__modal-tao-muc-tieu.png
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Modal/Drawer "Tạo mục tiêu": tiêu đề "Tạo mục tiêu phát triển (Nháp)"; field [Nhân sự sở hữu mục tiêu, Loại năng lực, Năng lực cần phát triển, Mức hiện tại, Mức mục tiêu, Hoạt động thực hành, Mô tả chi tiết, Tiêu chí hoàn thành, Ngày bắt đầu, Hạn hoàn thành]; nút [Close, Hủy, Tạo mục tiêu]; ảnh screenshots/thanhtung/goals__modal-tao-muc-tieu.png (đã đóng, không lưu)
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"first-content-link","href":"/","to":"/"}
- (sau tương tác) Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for

### [thanhtung] `/cycles` — static — cycles
- Ảnh: screenshots/thanhtung/cycles.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/tasks` — static — tasks
- Ảnh: screenshots/thanhtung/tasks.png
- Tiêu đề h1: Nhiệm vụ đánh giá
- Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (6) Tự đánh giá (1) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
- Tab: Nhân sự cần đánh giá (6) [mặc định] / Tự đánh giá (1)
- Nút: Đặt lại(disabled) / Xem chi tiết
- Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 6 dòng hiển thị; cột sort=2; mẫu: MD Đào Mạnh Duy Senior \| Team Leader \| Smart Learning \| 100% 1/1 phiếu đã nộp \| Đã hoàn thành \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Nhân sự cần đánh giá (6)
  - Tab "Nhân sự cần đánh giá (6)": URL /tasks?q=an → /tasks?q=an (URL KHÔNG đổi); ảnh screenshots/thanhtung/tasks__tab-nhan-su-can-danh-gia-6.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (6) Tự đánh giá (1) Năm 2026 Kỳ đánh giá Q3 Vai trò đánh giá Tất cả T
    - Tab: Nhân sự cần đánh giá (6) [mặc định] / Tự đánh giá (1)
    - Nút: Đặt lại / Xem chi tiết
    - Bộ lọc/điều khiển: ô "Tìm theo tên nhân sự..."=an; select ""=2026; select ""=Q3; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Vai trò đánh giá của bạn | Dự án | Tiến độ | Trạng thái | Thao tác]; 3 dòng hiển thị; cột sort=2; mẫu: NA Hà Ngọc Anh Junior \| Mentor \| — \| 100% 1/1 phiếu đã nộp \| Đã hoàn thành \| 
    - Phân trang: 1
    - Scroll trang: không
    - Nút "Đặt lại": /tasks
  - Tab "Tự đánh giá (1)": URL /tasks?q=an → /tasks?q=an&tab=self; ảnh screenshots/thanhtung/tasks__tab-tu-danh-gia-1.png; ô tìm sau khi gõ "an" ở tab đầu = []
    - Mô tả/nội dung đầu: / Đánh giá / Nhiệm vụ đánh giá Nhiệm vụ đánh giá Kỳ Q3/2026 (Đã kết thúc) · Quan sát 01/07/2026 – 30/09/2026 · Hạn nộp 12/10/2026 Nhân sự cần đánh giá (6) Tự đánh giá (1) Năm 2026 Kỳ đánh giá Q3 Kỳ đánh giá Hạn nộp Đã nộ
    - Tab: Nhân sự cần đánh giá (6) / Tự đánh giá (1) [mặc định]
    - Nút: Xem phiếu
    - Bộ lọc/điều khiển: select ""=2026; select ""=Q3; select ""=20
    - Bảng 1: cột [Kỳ đánh giá | Hạn nộp | Đã nộp lúc | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=0; mẫu: Q3/2026 \| 12/10/2026 \| — \| Đã nộp \| 
    - Phân trang: 1
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Click-through: {"via":"click-first-row","href":null,"to":"/tasks","modalOrDrawer":false}

### [thanhtung] `/my/results` — static — my-results
- Ảnh: screenshots/thanhtung/my-results.png
- Tiêu đề h1: TT Ngô Thanh Tùng (DEV8-013)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
- Nút: Tổng quan
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
- Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Smart Learning \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 25/09/2026 (87d) \| 100% \| 87.00 \| 100%
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-results__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-results__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Smart Learning \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 25/09/2026 (87d) \| 100% \| 87.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-results__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.35 \| 2.95 \| Ô 5 · Nhân sự nòng cốt \| Ngô Thanh Tùng · Q3 · luồng nhập liệu. Trong kỳ, đ
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-results__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Ngô Thanh Tùng chưa có kế hoạch phát triển (IDP) nào. ; th-state: Ngô Thanh Tùng chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố,  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Ngô Thanh Tùng chưa có mục tiêu phát triển nào. Chư ; th-state: Ngô Thanh Tùng chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính 
    - Scroll trang: không
  - Tab "Dự án & Mentoring (6)": URL /my/results → /my/results (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-results__tab-du-an-mentoring-6.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 2 dòng hiển thị; cột sort=5; mẫu: Customer Support Platform \| Thành viên \| 100% \| 01/10/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 4 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Phạm Đăng Khoa \| 19/10/2026 \| Hiện tại \| Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm  \| Đang hiệ
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/my/results","modalOrDrawer":false}

### [thanhtung] `/plans` — static — plans
- Ảnh: screenshots/thanhtung/plans.png
- Tiêu đề h1: Kế hoạch phát triển cá nhân (IDP)
- Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (4) Kế 
- Tab: Kế hoạch của nhân sự (4) [mặc định] / Kế hoạch của tôi (0)
- Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại(disabled)
- Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
- Bảng 1: cột [Nhân sự | Kế hoạch phát triển | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 4 dòng hiển thị; cột sort=5; mẫu: NA Hà Ngọc Anh \| Q3 · React – xử lý trạng thái lỗi & loading \| 0% \| 25/11/2026 \| Chờ nhân viên xác nhận \| 
- Phân trang: 1
- Scroll trang: không
- Tab mặc định: Kế hoạch của nhân sự (4)
  - Tab "Kế hoạch của nhân sự (4)": URL /plans → /plans (URL KHÔNG đổi); ảnh screenshots/thanhtung/plans__tab-ke-hoach-cua-nhan-su-4.png; ô tìm sau khi gõ "an" ở tab đầu = ["an"]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (4) Kế 
    - Tab: Kế hoạch của nhân sự (4) [mặc định] / Kế hoạch của tôi (0)
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."=an; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Nhân sự | Kế hoạch phát triển | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 4 dòng hiển thị; cột sort=5; mẫu: NA Hà Ngọc Anh \| Q3 · React – xử lý trạng thái lỗi & loading \| 0% \| 25/11/2026 \| Chờ nhân viên xác nhận \| 
    - Phân trang: 1
    - Scroll trang: không
    - Nút "Đặt lại": không mở gì
  - Tab "Kế hoạch của tôi (0)": URL /plans → /plans?tab=mine; ảnh screenshots/thanhtung/plans__tab-ke-hoach-cua-toi-0.png; ô tìm sau khi gõ "an" ở tab đầu = [""]
    - Mô tả/nội dung đầu: / Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP) Kế hoạch phát triển cá nhân (IDP) Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box. Tạo IDP từ kết quả đã công bố Kế hoạch của nhân sự (4) Kế 
    - Tab: Kế hoạch của nhân sự (4) / Kế hoạch của tôi (0) [mặc định]
    - Nút: Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao / Đặt lại(disabled)
    - Bộ lọc/điều khiển: ô "Tìm theo kế hoạch, nhân sự, Mentor..."; select ""=2026; select ""=Tất cả; select ""=Tất cả; select ""=20
    - Bảng 1: cột [Kế hoạch phát triển | Mentor | Tiến độ | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=5
    - Phân trang: 1
    - Empty/alert/result: ant-table: Kế hoạch phát triển Mentor Tiến độ Hạn hoàn thành Trạng thái Thao tác Bạn chưa có kế hoạch phát triển cá nhân ; th-state: Bạn chưa có kế hoạch phát triển cá nhân nào. Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố. ; anticon: 
    - Scroll trang: không
    - Lỗi: console: Warning: [antd: compatible] antd v5 support React is 16 ~ 18. see https://u.ant.design/v5-for-19 for
    - Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút "Đặt lại": locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content button, .th-workspa
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tạo IDP từ kết quả đã công bố / Bộ lọc nâng cao
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhtung] `/my/history` — static — my-history
- Ảnh: screenshots/thanhtung/my-history.png
- Tiêu đề h1: TT Ngô Thanh Tùng (DEV8-013)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
- Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (6)
- Nút: Tổng quan
- Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.35 \| 2.95 \| Ô 5 · Nhân sự nòng cốt \| Ngô Thanh Tùng · Q3 · luồng nhập liệu. Trong kỳ, đ
- Scroll trang: không
- Tab mặc định: Lịch sử năng lực (3)
  - Tab "Thông tin nhân viên": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-history__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-history__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Smart Learning \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 25/09/2026 (87d) \| 100% \| 87.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-history__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.35 \| 2.95 \| Ô 5 · Nhân sự nòng cốt \| Ngô Thanh Tùng · Q3 · luồng nhập liệu. Trong kỳ, đ
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-history__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Ngô Thanh Tùng chưa có kế hoạch phát triển (IDP) nào. ; th-state: Ngô Thanh Tùng chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố,  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Ngô Thanh Tùng chưa có mục tiêu phát triển nào. Chư ; th-state: Ngô Thanh Tùng chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính 
    - Scroll trang: không
  - Tab "Dự án & Mentoring (6)": URL /my/history → /my/history (URL KHÔNG đổi); ảnh screenshots/thanhtung/my-history__tab-du-an-mentoring-6.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 2 dòng hiển thị; cột sort=5; mẫu: Customer Support Platform \| Thành viên \| 100% \| 01/10/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 4 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Phạm Đăng Khoa \| 19/10/2026 \| Hiện tại \| Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm  \| Đang hiệ
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/my/history","modalOrDrawer":false}

### [thanhtung] `/reports` — static — reports
- Ảnh: screenshots/thanhtung/reports.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/employees/43ef248b-d2d6-465c-bfe4-773843c44d8b` — detail — employees-ID__self
- Ảnh: screenshots/thanhtung/employees-ID__self.png
- Tiêu đề h1: TT Ngô Thanh Tùng (DEV8-013)
- Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
- Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
- Nút: Tổng quan
- Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
- Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Smart Learning \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 25/09/2026 (87d) \| 100% \| 87.00 \| 100%
- Scroll trang: không (content có scroll nội bộ)
- Tab mặc định: Kết quả đánh giá
  - Tab "Thông tin nhân viên": URL /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b → /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b (URL KHÔNG đổi); ảnh screenshots/thanhtung/employees-ID__self__tab-thong-tin-nhan-vien.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên [mặc định] / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b → /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b (URL KHÔNG đổi); ảnh screenshots/thanhtung/employees-ID__self__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá [mặc định] / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bộ lọc/điều khiển: select ""=DEV8 · Q3/2026 (01/07/2026 – 30/09/2026)
    - Bảng 1: cột [Dự án | Vai trò | Giai đoạn | Allocation | Ngày quy đổi | Độ phủ hợp lệ]; 1 dòng hiển thị; cột sort=4; mẫu: Smart Learning \| Trưởng nhóm kỹ thuật \| 01/07/2026 → 25/09/2026 (87d) \| 100% \| 87.00 \| 100%
    - Scroll trang: không (content có scroll nội bộ)
  - Tab "Lịch sử năng lực (3)": URL /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b → /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b (URL KHÔNG đổi); ảnh screenshots/thanhtung/employees-ID__self__tab-lich-su-nang-luc-3.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) [mặc định] / Phát triển cá nhân (0) / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét tổng hợp]; 3 dòng hiển thị; cột sort=5; mẫu: DEV8 · Q3/2026 \| 3.35 \| 2.95 \| Ô 5 · Nhân sự nòng cốt \| Ngô Thanh Tùng · Q3 · luồng nhập liệu. Trong kỳ, đ
    - Scroll trang: không
  - Tab "Phát triển cá nhân (0)": URL /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b → /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b (URL KHÔNG đổi); ảnh screenshots/thanhtung/employees-ID__self__tab-phat-trien-ca-nhan-0.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) [mặc định] / Dự án & Mentoring (6)
    - Nút: Tổng quan
    - Bảng 1: cột [Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái]; 0 dòng hiển thị; cột sort=3
    - Empty/alert/result: ant-table: Kế hoạch Kỳ đánh giá Mentor Tiến độ mục tiêu Trạng thái Ngô Thanh Tùng chưa có kế hoạch phát triển (IDP) nào. ; th-state: Ngô Thanh Tùng chưa có kế hoạch phát triển (IDP) nào. IDP chỉ tạo được từ kết quả của kỳ đánh giá đã công bố,  ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Ngô Thanh Tùng chưa có mục tiêu phát triển nào. Chư ; th-state: Ngô Thanh Tùng chưa có mục tiêu phát triển nào. Chưa có IDP nên cũng chưa sinh ra mục tiêu. Mentor hoặc chính 
    - Scroll trang: không
  - Tab "Dự án & Mentoring (6)": URL /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b → /employees/43ef248b-d2d6-465c-bfe4-773843c44d8b (URL KHÔNG đổi); ảnh screenshots/thanhtung/employees-ID__self__tab-du-an-mentoring-6.png
    - Mô tả/nội dung đầu: Tổng quan / Tổng quan / Theo dõi năng lực cá nhân TT Ngô Thanh Tùng (DEV8-013) Kỹ sư Frontend · Lead Đang làm việc Phân bổ: 100% (1 dự án) Thông tin nhân viên Kết quả đánh giá Lịch sử năng lực (3) Phát triển cá nhân (0) 
    - Tab: Thông tin nhân viên / Kết quả đánh giá / Lịch sử năng lực (3) / Phát triển cá nhân (0) / Dự án & Mentoring (6) [mặc định]
    - Nút: Tổng quan
    - Bảng 1: cột [Dự án | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 2 dòng hiển thị; cột sort=5; mẫu: Customer Support Platform \| Thành viên \| 100% \| 01/10/2026 \| Hiện tại \| Đang tham gia
    - Bảng 2: cột [Quan hệ | Từ ngày | Đến ngày | Lý do | Trạng thái]; 4 dòng hiển thị; cột sort=4; mẫu: Là Mentor của Phạm Đăng Khoa \| 19/10/2026 \| Hiện tại \| Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm  \| Đang hiệ
    - Scroll trang: không (content có scroll nội bộ)
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Tổng quan
- Click-through: {"via":"click-first-row","href":null,"to":"/employees/43ef248b-d2d6-465c-bfe4-773843c44d8b","modalOrDrawer":false}

### [thanhtung] `/employees/77cfe37c-b044-47d7-b489-03cb715e79b4` — detail-xscope — employees-ID__other
- Ảnh: screenshots/thanhtung/employees-ID__other.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking

### [thanhtung] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/setup` — detail — cycles-q3-setup
- Ảnh: screenshots/thanhtung/cycles-q3-setup.png
- Hiển thị: ForbiddenPage (403)
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/employees/77cfe37c-b044-47d7-b489-03cb715e79b4/tracking

### [thanhtung] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/progress` — detail — cycles-q3-progress
- Ảnh: screenshots/thanhtung/cycles-q3-progress.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/results` — detail — cycles-q3-results
- Ảnh: screenshots/thanhtung/cycles-q3-results.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/cycles/fd3070ac-5674-48c4-8534-674dc8a94ea5/nine-box` — detail — cycles-q3-nine-box
- Ảnh: screenshots/thanhtung/cycles-q3-nine-box.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73` — detail — projects-ID__own
- Ảnh: screenshots/thanhtung/projects-ID__own.png
- Tiêu đề h1: DEV8-LRN — Smart Learning
- Mô tả/nội dung đầu: Danh sách dự án / Dự án / Smart Learning DEV8-LRN — Smart Learning Đã đóng Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-LRN Loại dự án Nội bộ Trạng thái Đã đóng PM hiện tại Chưa có TL hiện tại Chưa có BU Head phụ trách
- Tab: Tổng quan [mặc định] / Phân bổ nhân sự
- Nút: Danh sách dự án
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73 → /projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73 (URL KHÔNG đổi); ảnh screenshots/thanhtung/projects-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Smart Learning DEV8-LRN — Smart Learning Đã đóng Nội bộ Tổng quan Phân bổ nhân sự Mã dự án DEV8-LRN Loại dự án Nội bộ Trạng thái Đã đóng PM hiện tại Chưa có TL hiện tại Chưa có BU Head phụ trách
    - Tab: Tổng quan [mặc định] / Phân bổ nhân sự
    - Nút: Danh sách dự án
    - Scroll trang: không
  - Tab "Phân bổ nhân sự": URL /projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73 → /projects/f6fd95c5-05e4-4e2c-bfb4-27ceb111ca73 (URL KHÔNG đổi); ảnh screenshots/thanhtung/projects-ID__own__tab-phan-bo-nhan-su.png
    - Mô tả/nội dung đầu: Danh sách dự án / Dự án / Smart Learning DEV8-LRN — Smart Learning Đã đóng Nội bộ Tổng quan Phân bổ nhân sự Danh sách & Lịch sử phân công (6) Nhân sự Vai trò Allocation Từ ngày Đến ngày Hiệu lực NH Đặng Ngọc Hà Quản lý d
    - Tab: Tổng quan / Phân bổ nhân sự [mặc định]
    - Nút: Danh sách dự án
    - Bảng 1: cột [Nhân sự | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực]; 6 dòng hiển thị; cột sort=5; mẫu: NH Đặng Ngọc Hà Quản lý dự án \| Quản lý dự án \| 100% \| 01/01/2026 \| 25/09/2026 \| Đã kết thúc
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách dự án
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhtung] `/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01` — detail-xscope — projects-ID__pool
- Ảnh: screenshots/thanhtung/projects-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/projects/4d1f6cc9-3af5-414a-be02-c921bf6f3a01
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thanhtung] `/mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf` — detail — mentoring-ID__own
- Ảnh: screenshots/thanhtung/mentoring-ID__own.png
- Tiêu đề h1: Phạm Đăng Khoa
- Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Phạm Đăng Khoa Phạm Đăng Khoa Người hướng dẫn: Ngô Thanh Tùng · 19/10/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
- Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
- Nút: Quay lại
- Scroll trang: không
- Tab mặc định: Tổng quan năng lực
  - Tab "Tổng quan năng lực": URL /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf → /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf (URL KHÔNG đổi); ảnh screenshots/thanhtung/mentoring-ID__own__tab-tong-quan-nang-luc.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Phạm Đăng Khoa Phạm Đăng Khoa Người hướng dẫn: Ngô Thanh Tùng · 19/10/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Vị trí ·
    - Tab: Tổng quan năng lực [mặc định] / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Scroll trang: không
  - Tab "Kết quả đánh giá": URL /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf → /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf (URL KHÔNG đổi); ảnh screenshots/thanhtung/mentoring-ID__own__tab-ket-qua-danh-gia.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Phạm Đăng Khoa Phạm Đăng Khoa Người hướng dẫn: Ngô Thanh Tùng · 19/10/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kỳ đánh giá Hi
    - Tab: Tổng quan năng lực / Kết quả đánh giá [mặc định] / Kế hoạch & mục tiêu / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại | Nhận xét tổng hợp]; 0 dòng hiển thị; cột sort=5
    - Empty/alert/result: ant-table: Kỳ đánh giá Hiệu suất Tiềm năng Phân loại Nhận xét tổng hợp Phạm Đăng Khoa chưa có kết quả đánh giá nào được  ; th-state: Phạm Đăng Khoa chưa có kết quả đánh giá nào được công bố. ; anticon: 
    - Scroll trang: không
  - Tab "Kế hoạch & mục tiêu": URL /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf → /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf (URL KHÔNG đổi); ảnh screenshots/thanhtung/mentoring-ID__own__tab-ke-hoach-muc-tieu.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Phạm Đăng Khoa Phạm Đăng Khoa Người hướng dẫn: Ngô Thanh Tùng · 19/10/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Kế hoạch phát 
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu [mặc định] / Lịch sử hướng dẫn
    - Nút: Quay lại
    - Bảng 1: cột [Kế hoạch phát triển | Định hướng phát triển | Hạn hoàn thành | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Bảng 2: cột [Năng lực cần phát triển | Hạn hoàn thành | Tiến độ | Trạng thái | Thao tác]; 0 dòng hiển thị; cột sort=4
    - Empty/alert/result: ant-table: Kế hoạch phát triển Định hướng phát triển Hạn hoàn thành Trạng thái Thao tác Phạm Đăng Khoa chưa có kế hoạch  ; th-state: Phạm Đăng Khoa chưa có kế hoạch phát triển. ; anticon:  ; ant-table: Năng lực cần phát triển Hạn hoàn thành Tiến độ Trạng thái Thao tác Phạm Đăng Khoa chưa có mục tiêu phát triển ; th-state: Phạm Đăng Khoa chưa có mục tiêu phát triển.
    - Scroll trang: không
  - Tab "Lịch sử hướng dẫn": URL /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf → /mentoring/59f8ead4-a01d-4ebe-816d-1f2a50874fbf (URL KHÔNG đổi); ảnh screenshots/thanhtung/mentoring-ID__own__tab-lich-su-huong-dan.png
    - Mô tả/nội dung đầu: Quay lại / Phối hợp / Hướng dẫn (Mentoring) / Phạm Đăng Khoa Phạm Đăng Khoa Người hướng dẫn: Ngô Thanh Tùng · 19/10/2026 – hiện tại Tổng quan năng lực Kết quả đánh giá Kế hoạch & mục tiêu Lịch sử hướng dẫn Lịch sử phản h
    - Tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu / Lịch sử hướng dẫn [mặc định]
    - Nút: Quay lại / Gửi phản hồi
    - Bộ lọc/điều khiển: ô "Ghi nhận trao đổi, góp ý, định hướng cho mentee..."; select "Liên kết mục tiêu (tùy chọn)"=-
    - Empty/alert/result: ant-list-empty-text: Chưa có phản hồi nào.
    - Field label: Liên kết mục tiêu (tùy chọn), Nội dung phản hồi
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Quay lại
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhtung] `/mentoring/99357695-a46c-4ae3-91d0-f7808d195389` — detail-xscope — mentoring-ID__pool
- Ảnh: screenshots/thanhtung/mentoring-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/mentor-assignments/99357695-a46c-4ae3-91d0-f7808d195389
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thanhtung] `/goals/36e4bdea-93e2-413c-b536-7a3ffc836055` — detail — goals-ID__own
- Ảnh: screenshots/thanhtung/goals-ID__own.png
- Tiêu đề h1: React + TypeScript – quản lý state biểu mẫu
- Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / React + TypeScript – quản lý state biểu mẫu React + TypeScript – quản lý state biểu mẫu Đang thực hiện Quá hạn DEV8-024 — Đoàn Hữu Nghĩa Hủy mục tiêu Tổng quan Tiến độ & minh c
- Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
- Nút: Mục tiêu phát triển / Hủy mục tiêu
- Scroll trang: không
- Tab mặc định: Tổng quan
  - Tab "Tổng quan": URL /goals/36e4bdea-93e2-413c-b536-7a3ffc836055 → /goals/36e4bdea-93e2-413c-b536-7a3ffc836055 (URL KHÔNG đổi); ảnh screenshots/thanhtung/goals-ID__own__tab-tong-quan.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / React + TypeScript – quản lý state biểu mẫu React + TypeScript – quản lý state biểu mẫu Đang thực hiện Quá hạn DEV8-024 — Đoàn Hữu Nghĩa Hủy mục tiêu Tổng quan Tiến độ & minh c
    - Tab: Tổng quan [mặc định] / Tiến độ & minh chứng / Phản hồi
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Scroll trang: không
  - Tab "Tiến độ & minh chứng": URL /goals/36e4bdea-93e2-413c-b536-7a3ffc836055 → /goals/36e4bdea-93e2-413c-b536-7a3ffc836055 (URL KHÔNG đổi); ảnh screenshots/thanhtung/goals-ID__own__tab-tien-do-minh-chung.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / React + TypeScript – quản lý state biểu mẫu React + TypeScript – quản lý state biểu mẫu Đang thực hiện Quá hạn DEV8-024 — Đoàn Hữu Nghĩa Hủy mục tiêu Tổng quan Tiến độ & minh c
    - Tab: Tổng quan / Tiến độ & minh chứng [mặc định] / Phản hồi
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Empty/alert/result: ant-list-empty-text: Chưa có minh chứng.
    - Scroll trang: không
  - Tab "Phản hồi": URL /goals/36e4bdea-93e2-413c-b536-7a3ffc836055 → /goals/36e4bdea-93e2-413c-b536-7a3ffc836055 (URL KHÔNG đổi); ảnh screenshots/thanhtung/goals-ID__own__tab-phan-hoi.png
    - Mô tả/nội dung đầu: Mục tiêu phát triển / Mục tiêu phát triển / React + TypeScript – quản lý state biểu mẫu React + TypeScript – quản lý state biểu mẫu Đang thực hiện Quá hạn DEV8-024 — Đoàn Hữu Nghĩa Hủy mục tiêu Tổng quan Tiến độ & minh c
    - Tab: Tổng quan / Tiến độ & minh chứng / Phản hồi [mặc định]
    - Nút: Mục tiêu phát triển / Hủy mục tiêu
    - Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Mục tiêu phát triển / Hủy mục tiêu
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhtung] `/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e` — detail-xscope — goals-ID__pool
- Ảnh: screenshots/thanhtung/goals-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/goals/7fc9b8ea-8ce8-4735-820e-aa92f3b2d88e

### [thanhtung] `/plans/af0a7f64-59d2-4669-b965-7e9edc5562b1` — detail — plans-ID__own
- Ảnh: screenshots/thanhtung/plans-ID__own.png
- Tiêu đề h1: Kế hoạch phát triển: Q3 · React – xử lý trạng thái lỗi & loading | h2: Hạng mục phát triển & Mục tiêu liên kết (1)
- Mô tả/nội dung đầu: Danh sách IDP / Kế hoạch phát triển (IDP) / Q3 · React – xử lý trạng thái lỗi & loading Kế hoạch phát triển: Q3 · React – xử lý trạng thái lỗi & loading Chờ nhân viên xác nhận DEV8 · Q3/2026 · Hà Ngọc Anh Nhân sự Hà Ngọc
- Nút: Danh sách IDP
- Bảng 1: cột [Năng lực | Mức mục tiêu | Hoạt động thực hành | Hạn | Tiến độ | Trạng thái | Thao tác]; 1 dòng hiển thị; cột sort=5; mẫu: React – xử lý trạng thái lỗi & loading Công nghệ / \| Cơ bản → Đang phát triển \| Bổ sung ca lỗi cho danh sách ticket \|
- Scroll trang: không
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Danh sách IDP
- Click-through: {"via":"click-first-row","href":null,"to":"/plans/af0a7f64-59d2-4669-b965-7e9edc5562b1","modalOrDrawer":false}

### [thanhtung] `/plans/6f94f307-2cca-4b8a-b619-393e54abab69` — detail-xscope — plans-ID__pool
- Ảnh: screenshots/thanhtung/plans-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69

### [thanhtung] `/tasks/0d9adb40-3778-4de3-b029-f29706284853` — detail — tasks-ID__own
- Ảnh: screenshots/thanhtung/tasks-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Ngô Thanh Tùng (DEV8-013)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Ngô Thanh Tùng (DEV8-013) Đánh giá nhân sự — Ngô Thanh Tùng (DEV8-013) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu Tự đánh giá Đã nộp Nguồn đánh giá Tự đánh giá Vai trò
- Tab: Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Ngô Thanh Tùng · Q3. Phần tôi theo dõi trong kỳ là luồng nhập liệu. Tôi sẽ bổ sung kiểm tra bàn phím cho biểu mẫu chính.; ô "https://..."
- Empty/alert/result: ant-alert: Phiếu đã hoàn thành — không thể chỉnh sửa.
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/development-plans/6f94f307-2cca-4b8a-b619-393e54abab69
- Tab mặc định: Tự đánh giá Đã nộp
  - Tab "Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhtung] `/tasks/participant/714145ef-d841-4bf8-8d51-b32ed18490a6` — detail — tasks-participant-ID__own
- Ảnh: screenshots/thanhtung/tasks-participant-ID__own.png
- Tiêu đề h1: Đánh giá nhân sự — Ngô Thanh Tùng (DEV8-013)
- Mô tả/nội dung đầu: Nhiệm vụ đánh giá / Nhiệm vụ đánh giá / Ngô Thanh Tùng (DEV8-013) Đánh giá nhân sự — Ngô Thanh Tùng (DEV8-013) DEV8 · Q3/2026 · Hạn nộp: 12/10/2026 · Đã nộp 1/1 phiếu Tự đánh giá Đã nộp Nguồn đánh giá Tự đánh giá Vai trò
- Tab: Tự đánh giá Đã nộp [mặc định]
- Nút: Nhiệm vụ đánh giá
- Bộ lọc/điều khiển: ô "Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển..."=Ngô Thanh Tùng · Q3. Phần tôi theo dõi trong kỳ là luồng nhập liệu. Tôi sẽ bổ sung kiểm tra bàn phím cho biểu mẫu chính.; ô "https://..."
- Empty/alert/result: ant-alert: Phiếu đã hoàn thành — không thể chỉnh sửa.
- Scroll trang: không
- Tab mặc định: Tự đánh giá Đã nộp
  - Tab "Tự đánh giá Đã nộp": lỗi locator.click: Timeout 3000ms exceeded.
Call log:
[2m  - waiting for locator('.th-workspace-content [role=tab]').filter
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Nhiệm vụ đánh giá
- Click-through: {"via":"first-content-link","href":"/","to":"/"}

### [thanhtung] `/tasks/d5856b09-b59c-46ec-aa8b-d73392e00712` — detail-xscope — tasks-ID__pool
- Ảnh: screenshots/thanhtung/tasks-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/d5856b09-b59c-46ec-aa8b-d73392e00712
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thanhtung] `/tasks/participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3` — detail-xscope — tasks-participant-ID__pool
- Ảnh: screenshots/thanhtung/tasks-participant-ID__pool.png
- Tiêu đề h1: (trống)
- Mô tả/nội dung đầu: 
- Scroll trang: không
- Lỗi: console: Failed to load resource: the server responded with a status of 403 (Forbidden) || API lỗi: 403 GET /api/v1/assessment-tasks/by-participant/769b6cc8-32d2-45c4-bdff-3779d39d73a3
- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): Về trang tổng quan

### [thanhtung] `/results/07d296f5-a916-4689-830c-d7e2f600ff2a/review` — detail-xscope — results-ID-review__pool
- Ảnh: screenshots/thanhtung/results-ID-review__pool.png
- Hiển thị: ForbiddenPage (403)

### [thanhtung] `/khong-ton-tai` — catchall — unknown-route-catchall
- Ảnh: screenshots/thanhtung/unknown-route-catchall.png | redirect tới /
- Tiêu đề h1: Xin chào, Ngô Thanh Tùng | h2: Kết quả đánh giá gần nhất; Mục tiêu phát triển hiện tại (0)
- Mô tả/nội dung đầu: Xin chào, Ngô Thanh Tùng Kỹ sư Frontend · Lead Mục tiêu phát triển Nhiệm vụ đánh giá Phiếu đánh giá chờ nộp 0 Đã hoàn thành tất cả Mục tiêu đang thực hiện 0 Đúng tiến độ Kế hoạch phát triển (IDP) 0 Kế hoạch đang hoạt độn
- Nút: Mục tiêu phát triển / Nhiệm vụ đánh giá / Kế hoạch phát triển (0) / Xem lịch sử các kỳ
- Empty/alert/result: css-dev-only-do-not-override-phxszh: Bạn chưa có mục tiêu phát triển nào đang thực hiện. ; ant-empty-image: Trống ; ant-empty-description: Bạn chưa có mục tiêu phát triển nào đang thực hiện.
- Scroll trang: không

## Đối chiếu API GET (thanhtung)
| Endpoint | HTTP | Số dòng |
|---|---|---|
| /dashboard | 200 | object |
| /employees?pageSize=5 | 403 | object |
| /employees/directory?pageSize=5 | 403 | object |
| /users?pageSize=5 | 403 | object |
| /audit-logs?pageSize=5 | 403 | object |
| /cycles?pageSize=5 | 403 | object |
| /projects?pageSize=5 | 200 | 2 |
| /goals?pageSize=5 | 200 | 3 |
| /development-plans?pageSize=5 | 200 | 4 |
| /mentor-assignments?pageSize=5 | 200 | 4 |
| /mentor-assignments/my-mentees | 404 |  |
| /mentors?pageSize=5 | 200 | 15 |
| /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5 | 403 | object |
| /assessment-tasks/my-grouped | 200 | 21 |
| /assessment-tasks/my-cycles | 200 | 4 |
| /me/results | 200 | 3 |
| /reports/talent | 403 | object |
| /reports/development | 403 | object |
| /cycles/fd3070ac… | 403 | object |
| /cycles/fd3070ac…/results?pageSize=5 | 403 | object |
| /cycles/fd3070ac…/nine-box | 403 | object |
| /cycles/fd3070ac…/progress | 403 | object |
| /cycles/fd3070ac…/preview | 403 | object |
| /goals/7fc9b8ea… | 403 | object |
| /projects/4d1f6cc9… | 403 | object |
| /development-plans/6f94f307… | 403 | object |
| /mentor-assignments/99357695… | 403 | object |
| /results/07d296f5… | 403 | object |
| /assessment-tasks/d5856b09… | 403 | object |
| /employees/77cfe37c… | 403 | object |
---
# Phát hiện nổi bật & hạn chế của đợt crawl (tổng hợp tay từ JSON)
- Chặn ghi: 0 request ghi nào bị chặn trong toàn bộ crawl (không có nút nào tự ghi khi chỉ mở modal).
- FE vs BE khớp ở nhóm trang quản trị: hoaian/ducanh/... (nhân viên) vào /employees,/accounts,/audit-logs,/cycles,/reports đều ForbiddenPage, API tương ứng 403. sysadmin: /accounts & /audit-logs mở được (API 200: users=60, audit-logs=1247); /employees,/cycles,/reports -> ForbiddenPage (FE) nhưng API `GET /employees` của sysadmin trả 200 (60 dòng) -> BE rộng hơn FE.
- head1/head2/hrbp1/hrbp2: FE mở được `/accounts` (kể cả Head, dù sidebar Head KHÔNG có menu Tài khoản; trang hiện 20 dòng); API `GET /users` = 200 (60) cho cả Head. `/audit-logs` = 403 ở cả FE và BE.
- `GET /api/v1/reports/talent` không kèm tham số trả 404 cho HRBP/Head (FE gọi kèm tham số; probe chỉ ghi nhận).
- `GET /api/v1/mentor-assignments/my-mentees` trả 404 (xuất hiện cả khi quochuy vào /mentoring: lỗi console 404 + trang hiện "Không tìm thấy dữ liệu").
- Trang chi tiết ngoài phạm vi (cột `__pool`/`__xscope`): hoaian vào `projects/:id`,`mentoring/:id`,`results/:id/review` của người khác -> ForbiddenPage; `plans/:id`, `tasks/:id`, `tasks/participant/:id` ngoài phạm vi KHÔNG hiện ForbiddenPage dù API 403 (xem ảnh/`desc` trong từng mục để biết text lỗi thực tế).
- Nhiều trang không có `h1` (my-results, my-history, tasks chi tiết, employees detail...): tiêu đề nằm ở thành phần khác; cột "h1" trống không có nghĩa là không có tiêu đề.
- Tab bộ lọc: URL đổi theo tab ở goals (`?tab=assigned`), plans (`?tab=mine`), projects (`?tab=allocations`), tasks (`?q=...&tab=self` — ô tìm kiếm được giữ trong query string giữa các tab). Các tab còn lại không đổi URL (xem "URL KHÔNG đổi" từng tab).
- Số đếm trên nhãn tab (vd "Mục tiêu của tôi (0)") có thể là 0 dù API trả dữ liệu (hoaian: `/goals` API 2 bản ghi nhưng nhãn tab "(0)") — cần đối chiếu từng ảnh.
- Nhiễu môi trường: trong lúc crawl có agent khác sửa frontend (Vite HMR) -> head1 `unknown-route-catchall` có lỗi `[vite] Failed to reload` + 500 của module; thanhtung bị `PlanDetailPage ... does not provide an export named 'default'` ở lần chạy đầu -> đã chạy lại thanhtung, kết quả trong file là lần chạy lại. haiyen lần 1 lỗi timeout đăng nhập (dev-server bận) -> chạy lại thành công.
- Hạn chế: modal chỉ mở với nút có nhãn thuộc whitelist (Thêm/Tạo/Sửa/Xem/Gán/Thay/Cập nhật/Đặt lại…) và loại trừ Lưu/Gửi/Xóa/Duyệt/Công bố/Đóng/Hủy kỳ/Kích hoạt/…; tối đa 5 nút/màn/tab; chỉ 1 cấp sub-tab; mỗi `cycles/:id/*` chỉ Q3 (và Q4 cho HRBP/Head); modal/drawer mở từ click dòng bảng chỉ thử ở dòng đầu. Không chụp trạng thái sidebar thu gọn/mobile. Các thao tác ghi (tạo, lưu, gửi phiếu, phê duyệt, công bố, reset mật khẩu...) KHÔNG được thực hiện nên màn kết quả/validation sau submit chưa xác minh [E].
