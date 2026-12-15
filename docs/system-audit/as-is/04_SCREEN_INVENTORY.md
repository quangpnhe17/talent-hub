# 04 – Danh mục màn hình, tab, popup – AS-IS

> Mục lục tra cứu. Mô tả đầy đủ theo mẫu (thông tin chung, bố cục, phạm vi dữ liệu, chức năng, điều hướng, từng tab, popup, khác biệt role, quan sát UI/UX, chưa xác minh) nằm ở `screens/*.md` (cột "Nơi mô tả"). Ảnh: `screenshots/INDEX.md`.

**Tổng**: 49 mục màn/khối (gồm khối dùng chung và biến thể theo role), 42 tab/bước đánh mã, 37 popup/form đánh mã. Một số tab/popup không đánh mã nhưng được mô tả trong mục "Từng tab"/"Popup" của màn (xem 09_COVERAGE_REPORT).

## 1. Màn hình

| Mã | Tên | Nơi mô tả |
|---|---|---|
| ACC-01 | Quản lý Tài khoản & Phân quyền | `screens/ACC_AUD.md` dòng 14 |
| AUD-01 | Nhật ký hệ thống | `screens/ACC_AUD.md` dòng 115 |
| AUTH-01 | Đăng nhập | `screens/AUTH_NAV.md` dòng 24 |
| AUTH-02 | Đổi mật khẩu bắt buộc (biến thể của `/login`) | `screens/AUTH_NAV.md` dòng 77 |
| AUTH-03 | Làm mới phiên (refresh) và đăng xuất | `screens/AUTH_NAV.md` dòng 117 |
| NAV-01 | Khung ứng dụng `MainLayout` | `screens/AUTH_NAV.md` dòng 145 |
| NAV-02 | Sidebar | `screens/AUTH_NAV.md` dòng 234 |
| NAV-03 | Header và menu tài khoản | `screens/AUTH_NAV.md` dòng 258 |
| NAV-04 | Drawer điều hướng mobile | `screens/AUTH_NAV.md` dòng 283 |
| NAV-05 | Trang 403 `ForbiddenPage` | `screens/AUTH_NAV.md` dòng 288 |
| NAV-06 | Route dự phòng | `screens/AUTH_NAV.md` dòng 296 |
| CYC-01 | Danh sách kỳ đánh giá | `screens/CYC.md` dòng 20 |
| CYC-02 | Thiết lập kỳ (wizard 5 bước) | `screens/CYC.md` dòng 89 |
| CYC-03 | Theo dõi kỳ (Tổng quan / Phiếu đánh giá / Tiến độ) | `screens/CYC.md` dòng 191 |
| CYC-04 | Thanh tiêu đề kỳ & tab điều hướng (`HrbpCycleHeader`) | `screens/CYC.md` dòng 283 |
| DSH-01 | `DashboardPage` (chọn biến thể) | `screens/DSH.md` dòng 19 |
| DSH-02 | Console Quản trị hệ thống | `screens/DSH.md` dòng 47 |
| DSH-03 | `HeadDashboard` ("Tổng quan BU") | `screens/DSH.md` dòng 85 |
| DSH-04 | `HrbpDashboard` ("Tổng quan") | `screens/DSH.md` dòng 133 |
| DSH-05 | Dashboard cá nhân | `screens/DSH.md` dòng 168 |
| EMP-01 | Danh sách nhân sự | `screens/EMP.md` dòng 19 |
| EMP-02 | Hồ sơ / Theo dõi năng lực nhân sự | `screens/EMP.md` dòng 113 |
| EMP-03 | Khối kết quả đánh giá (`CycleResultSection`) và biến thể tái sử dụng | `screens/EMP.md` dòng 240 |
| GOL-01 | Danh sách mục tiêu phát triển | `screens/GOL.md` dòng 18 |
| GOL-02 | Chi tiết mục tiêu phát triển | `screens/GOL.md` dòng 125 |
| HIS-01 | Lịch sử cá nhân | `screens/HIS_RPT.md` dòng 21 |
| RPT-01 | Báo cáo Nhân tài & Độ phủ Đánh giá (bản HRBP) | `screens/HIS_RPT.md` dòng 94 |
| RPT-02 | Phát triển & báo cáo (bản Head) | `screens/HIS_RPT.md` dòng 155 |
| IDP-01 | Danh sách kế hoạch phát triển (IDP) | `screens/IDP.md` dòng 18 |
| IDP-02 | Chi tiết kế hoạch phát triển (IDP) | `screens/IDP.md` dòng 107 |
| MEN-00 | MentoringHome (bộ chọn) | `screens/MEN.md` dòng 32 |
| MEN-01 | Mentoring (quản lý Mentor / ghép cặp) – HRBP và Head | `screens/MEN.md` dòng 37 |
| MEN-02 | Hướng dẫn nhân sự (Mentor / Mentee) | `screens/MEN.md` dòng 140 |
| MEN-03 | Chi tiết Mentoring | `screens/MEN.md` dòng 207 |
| MEN-04 | Mentoring nhúng trong "Phát triển & báo cáo" (Head) | `screens/MEN.md` dòng 278 |
| PRJ-01 | Dự án (góc nhìn HRBP / BU Head) | `screens/PRJ.md` dòng 19 |
| PRJ-02 | Dự án của tôi (nhân sự thường) | `screens/PRJ.md` dòng 127 |
| PRJ-03 | Chi tiết dự án | `screens/PRJ.md` dòng 188 |
| RES-01 | Trang kết quả kỳ (khung) | `screens/RES.md` dòng 58 |
| RES-02 | Tổng hợp kết quả (HRBP + Head) | `screens/RES.md` dòng 86 |
| RES-03 | Rà soát & phê duyệt (Head, kỳ `Reviewing`) | `screens/RES.md` dòng 129 |
| RES-04 | Chi tiết kết quả cá nhân (panel dùng chung) | `screens/RES.md` dòng 175 |
| RES-05 | Chi tiết kết quả đánh giá nhân sự (`/results/:id/review`) | `screens/RES.md` dòng 215 |
| RES-06 | Kết quả cá nhân của tôi (`/my/results`) | `screens/RES.md` dòng 224 |
| RES-07 | Ma trận 9-Box của kỳ (`/cycles/:id/nine-box`) | `screens/RES.md` dòng 236 |
| RES-08 | Ma trận 9-Box cá nhân (`PersonalNineBoxMatrix`) | `screens/RES.md` dòng 282 |
| TSK-01 | Nhiệm vụ đánh giá của tôi | `screens/TSK.md` dòng 18 |
| TSK-02 | Form chấm phiếu theo nhân sự (`/tasks/participant/:participantId`) | `screens/TSK.md` dòng 87 |
| TSK-03 | Form phiếu theo mã phiếu (`/tasks/:id`, route "legacy") | `screens/TSK.md` dòng 149 |

## 2. Tab / bước (kể cả tab con)

| Mã | Tên | Nơi mô tả |
|---|---|---|
| CYC-02.T1 | Thông tin chung** (bước 1, mặc định) | `screens/CYC.md` dòng 138 |
| CYC-02.T2 | Phạm vi đánh giá** (bước 2) | `screens/CYC.md` dòng 144 |
| CYC-02.T3 | Tiêu chí & thang điểm** (bước 3 → tab nội bộ `templates`, nhãn "Biểu mẫu & Trọng số (6)") | `screens/CYC.md` dòng 148 |
| CYC-02.T4 | Mẫu phiếu đánh giá** (bước 4 → tab nội bộ `preview-tasks`, nhãn "Xem trước phiếu (n)") | `screens/CYC.md` dòng 153 |
| CYC-02.T5 | Xác nhận & kích hoạt** (bước 5, `summary`) | `screens/CYC.md` dòng 157 |
| CYC-03.T1 | Tổng quan** (`tab=overview`, mặc định; `HrbpOverview.tsx`) | `screens/CYC.md` dòng 224 |
| CYC-03.T2 | Phiếu đánh giá** (`tab=tasks`; `HrbpTasks.tsx`) | `screens/CYC.md` dòng 235 |
| CYC-03.T3 | Tiến độ** (`tab=coverage`; `HrbpProgress.tsx`) | `screens/CYC.md` dòng 242 |
| EMP-02.T1 | "Thông tin nhân viên" (`profile`) | `screens/EMP.md` dòng 169 |
| EMP-02.T2 | "Kết quả đánh giá" (`results`, MẶC ĐỊNH) | `screens/EMP.md` dòng 180 |
| EMP-02.T3 | "Lịch sử năng lực (n)" (`history`) | `screens/EMP.md` dòng 187 |
| EMP-02.T4 | "Phát triển cá nhân (n)" (`development`) | `screens/EMP.md` dòng 194 |
| EMP-02.T5 | "Dự án & Mentoring (n)" (`projects`) | `screens/EMP.md` dòng 201 |
| GOL-01.T1 | Mục tiêu của tôi | `screens/GOL.md` dòng 72 |
| GOL-01.T2 | Mục tiêu được giao | `screens/GOL.md` dòng 80 |
| GOL-02.T1 | Tổng quan | `screens/GOL.md` dòng 170 |
| GOL-02.T2 | Tiến độ & minh chứng | `screens/GOL.md` dòng 175 |
| GOL-02.T3 | Phản hồi | `screens/GOL.md` dòng 181 |
| HIS-01.T1 | Thông tin nhân viên | `screens/HIS_RPT.md` dòng 58 |
| HIS-01.T2 | Kết quả đánh giá | `screens/HIS_RPT.md` dòng 60 |
| HIS-01.T3 | Lịch sử năng lực (n) (mặc định ở route này) | `screens/HIS_RPT.md` dòng 62 |
| HIS-01.T4 | Phát triển cá nhân (n) | `screens/HIS_RPT.md` dòng 65 |
| HIS-01.T5 | Dự án & Mentoring (n) | `screens/HIS_RPT.md` dòng 67 |
| RPT-02.T1 | Tổng quan | `screens/HIS_RPT.md` dòng 198 |
| RPT-02.T2 | IDP | `screens/HIS_RPT.md` dòng 202 |
| RPT-02.T3 | Mentoring | `screens/HIS_RPT.md` dòng 204 |
| RPT-02.T4 | Báo cáo | `screens/HIS_RPT.md` dòng 206 |
| MEN-01.T1 | Thông tin (mặc định) | `screens/MEN.md` dòng 87 |
| MEN-01.T2 | Danh sách mentee (N) | `screens/MEN.md` dòng 90 |
| MEN-01.T3 | Lịch sử | `screens/MEN.md` dòng 92 |
| MEN-02.T1 | Nhân sự tôi hướng dẫn | `screens/MEN.md` dòng 170 |
| MEN-02.T2 | Người hướng dẫn của tôi | `screens/MEN.md` dòng 176 |
| MEN-03.T1 | Tổng quan năng lực | `screens/MEN.md` dòng 244 |
| MEN-03.T2 | Kết quả đánh giá | `screens/MEN.md` dòng 246 |
| MEN-03.T3 | Kế hoạch & mục tiêu | `screens/MEN.md` dòng 248 |
| MEN-03.T4 | Lịch sử hướng dẫn | `screens/MEN.md` dòng 250 |
| PRJ-01.T1 | Danh sách dự án | `screens/PRJ.md` dòng 65 |
| PRJ-01.T2 | Phân bổ nhân sự | `screens/PRJ.md` dòng 75 |
| PRJ-03.T1 | Tổng quan | `screens/PRJ.md` dòng 231 |
| PRJ-03.T2 | Phân bổ nhân sự | `screens/PRJ.md` dòng 235 |
| TSK-01.T1 | Nhân sự cần đánh giá** (`tab=people`, mặc định; `?tab=` lưu URL) | `screens/TSK.md` dòng 56 |
| TSK-01.T2 | Tự đánh giá** (`tab=self`) | `screens/TSK.md` dòng 62 |

## 3. Popup / Modal / Form / Drawer

| Mã | Tên | Nơi mô tả |
|---|---|---|
| ACC-01.M1 | "Cấp tài khoản đăng nhập" | `screens/ACC_AUD.md` dòng 72 |
| ACC-01.M2 | "Cập nhật vai trò — {họ tên}" | `screens/ACC_AUD.md` dòng 78 |
| ACC-01.M3 | "Đặt lại mật khẩu — {họ tên}" | `screens/ACC_AUD.md` dòng 83 |
| NAV-01.M1 | Modal "Đổi mật khẩu" | `screens/AUTH_NAV.md` dòng 198 |
| CYC-01.M1 | Tạo kỳ đánh giá mới** (`CyclesPage.tsx:51-77`) | `screens/CYC.md` dòng 62 |
| CYC-02.M1 | Thêm nhân sự vào kỳ** (`CycleSetupPage.tsx:433-462`): multi-select nhân sự Active chưa có  | `screens/CYC.md` dòng 162 |
| CYC-02.M2 | Loại trừ khỏi kỳ**: 1 trường "Lý do loại trừ" bắt buộc (FE & BE). Ghi audit `CYCLE_EXCLUDE | `screens/CYC.md` dòng 163 |
| CYC-02.M3 | Chỉnh sửa biểu mẫu** (`:481-555`): với mỗi tiêu chí: tên (bắt buộc), trọng số % (1–100), 5 | `screens/CYC.md` dòng 164 |
| CYC-02.M4 | Xác nhận mở kỳ** (`modal.confirm`): "Hệ thống sẽ chốt snapshot cho N nhân sự đủ điều kiện  | `screens/CYC.md` dòng 165 |
| EMP-01.M1 | Modal "Thêm nhân sự mới" / "Cập nhật hồ sơ — {mã}" | `screens/EMP.md` dòng 67 |
| EMP-01.M2 | Hộp xác nhận Vô hiệu hóa / Kích hoạt lại | `screens/EMP.md` dòng 77 |
| EMP-03.M1 | Hộp xác nhận "Phê duyệt kết quả của {tên}?" | `screens/EMP.md` dòng 284 |
| GOL-01.M1 | Tạo mục tiêu phát triển (Nháp) | `screens/GOL.md` dòng 87 |
| GOL-02.M1 | Nhập lý do (Trả về / Yêu cầu chỉnh sửa / Hủy mục tiêu) | `screens/GOL.md` dòng 187 |
| GOL-02.M2 | Form "Cập nhật tiến độ" (nội tuyến, tab T2) | `screens/GOL.md` dòng 191 |
| GOL-02.M3 | Form "Thêm minh chứng" (link/text, nội tuyến T2) | `screens/GOL.md` dòng 195 |
| GOL-02.M4 | Tải tệp minh chứng (nội tuyến T2) | `screens/GOL.md` dòng 199 |
| IDP-01.M1 | Tạo kế hoạch phát triển (IDP) | `screens/IDP.md` dòng 73 |
| IDP-02.M1 | Xác nhận kích hoạt | `screens/IDP.md` dòng 141 |
| IDP-02.M2 | Tạo hạng mục thay thế cho mục tiêu đã hủy | `screens/IDP.md` dòng 143 |
| MEN-01.M1 | Đăng ký Mentor (`:864-891`) | `screens/MEN.md` dòng 98 |
| MEN-01.M2 | Sửa hồ sơ Mentor (`:893-922`) | `screens/MEN.md` dòng 101 |
| MEN-01.M3 | Xác nhận Tạm ngưng / Kích hoạt lại (`Modal.confirm`, `:215-237`) | `screens/MEN.md` dòng 103 |
| MEN-01.M4 | Phân công Mentee (`:925-958`) | `screens/MEN.md` dòng 105 |
| MEN-01.M5 | Đổi Mentor (`:960-984`) | `screens/MEN.md` dòng 108 |
| MEN-01.M6 | Kết thúc Mentoring (`:986-1004`) | `screens/MEN.md` dòng 110 |
| PRJ-01.M1 | Tạo dự án mới | `screens/PRJ.md` dòng 86 |
| PRJ-01.M2 | Đóng dự án | `screens/PRJ.md` dòng 92 |
| PRJ-01.M3 | Đổi loại dự án | `screens/PRJ.md` dòng 97 |
| PRJ-03.M1 | Phân công nhân sự vào dự án (`:524-568`) | `screens/PRJ.md` dòng 241 |
| PRJ-03.M2 | Thay thế PM/TL (`:570-596`) | `screens/PRJ.md` dòng 245 |
| PRJ-03.M3 | Đổi vai trò / Allocation (`:598-627`) | `screens/PRJ.md` dòng 247 |
| PRJ-03.M4 | Gán / Đổi BU Head (`:629-657`) | `screens/PRJ.md` dòng 249 |
| PRJ-03.M5 | Kết thúc phân công (`:659-677`) | `screens/PRJ.md` dòng 252 |
| PRJ-03.M6 | Chuyển đổi đồng loạt (`:679-841`, rộng 880) | `screens/PRJ.md` dòng 254 |
| PRJ-03.M7 | Xử lý xung đột Allocation (`:843-898`) | `screens/PRJ.md` dòng 256 |
| TSK-02.M1 | Xác nhận nộp phiếu** (`modal.confirm`): "Xác nhận nộp phiếu đánh giá này? Sau khi nộp, bạn | `screens/TSK.md` dòng 129 |
