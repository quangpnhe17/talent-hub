# 04 – Danh mục màn hình, tab, popup – AS-IS

> Mục lục tra cứu. Mô tả đầy đủ theo mẫu (thông tin chung, bố cục, phạm vi dữ liệu, chức năng, điều hướng, từng tab, popup, khác biệt role, quan sát UI/UX, chưa xác minh) nằm ở `screens/*.md` (cột "Nơi mô tả"). Ảnh: `screenshots/INDEX.md`.

**Tổng**: 49 mục màn/khối (gồm khối dùng chung và biến thể theo role), 43 tab/bước đánh mã, 38 popup/form đánh mã. Một số tab/popup không đánh mã nhưng được mô tả trong mục "Từng tab"/"Popup" của màn (xem 09_COVERAGE_REPORT).

## 1. Màn hình

| Mã | Tên | Nơi mô tả |
|---|---|---|
| ACC-01 | Quản lý Tài khoản & Phân quyền | `screens/ACC_AUD.md` dòng 16 |
| AUD-01 | Nhật ký hệ thống | `screens/ACC_AUD.md` dòng 113 |
| AUTH-01 | Đăng nhập | `screens/AUTH_NAV.md` dòng 26 |
| AUTH-02 | Đổi mật khẩu bắt buộc (biến thể của `/login`) | `screens/AUTH_NAV.md` dòng 79 |
| AUTH-03 | Làm mới phiên (refresh) và đăng xuất | `screens/AUTH_NAV.md` dòng 119 |
| NAV-01 | Khung ứng dụng `MainLayout` | `screens/AUTH_NAV.md` dòng 147 |
| NAV-02 | Sidebar | `screens/AUTH_NAV.md` dòng 236 |
| NAV-03 | Header và menu tài khoản | `screens/AUTH_NAV.md` dòng 260 |
| NAV-04 | Drawer điều hướng mobile | `screens/AUTH_NAV.md` dòng 285 |
| NAV-05 | Trang 403 `ForbiddenPage` | `screens/AUTH_NAV.md` dòng 290 |
| NAV-06 | Route dự phòng | `screens/AUTH_NAV.md` dòng 298 |
| CYC-01 | Danh sách kỳ đánh giá | `screens/CYC.md` dòng 23 |
| CYC-02 | Thiết lập kỳ (wizard 5 bước) | `screens/CYC.md` dòng 94 |
| CYC-03 | Theo dõi kỳ (Tổng quan / Phiếu đánh giá / Tiến độ) | `screens/CYC.md` dòng 196 |
| CYC-04 | Thanh tiêu đề kỳ & tab điều hướng (`HrbpCycleHeader`) | `screens/CYC.md` dòng 289 |
| DSH-01 | `DashboardPage` (chọn biến thể) | `screens/DSH.md` dòng 21 |
| DSH-02 | Console Quản trị hệ thống | `screens/DSH.md` dòng 49 |
| DSH-03 | `HeadDashboard` ("Tổng quan BU") | `screens/DSH.md` dòng 87 |
| DSH-04 | `HrbpDashboard` ("Tổng quan") | `screens/DSH.md` dòng 135 |
| DSH-05 | Dashboard cá nhân | `screens/DSH.md` dòng 170 |
| EMP-01 | Danh sách nhân sự | `screens/EMP.md` dòng 21 |
| EMP-02 | Hồ sơ / Theo dõi năng lực nhân sự | `screens/EMP.md` dòng 117 |
| EMP-03 | Khối kết quả đánh giá (`CycleResultSection`) và biến thể tái sử dụng | `screens/EMP.md` dòng 245 |
| GOL-01 | Danh sách mục tiêu phát triển | `screens/GOL.md` dòng 20 |
| GOL-02 | Chi tiết mục tiêu phát triển | `screens/GOL.md` dòng 129 |
| HIS-01 | Lịch sử cá nhân | `screens/HIS_RPT.md` dòng 23 |
| RPT-01 | Báo cáo Nhân tài & Độ phủ Đánh giá (bản HRBP) | `screens/HIS_RPT.md` dòng 96 |
| RPT-02 | Phát triển & báo cáo (bản Head) | `screens/HIS_RPT.md` dòng 157 |
| IDP-01 | Danh sách kế hoạch phát triển (IDP) | `screens/IDP.md` dòng 20 |
| IDP-02 | Chi tiết kế hoạch phát triển (IDP) | `screens/IDP.md` dòng 119 |
| MEN-00 | MentoringHome (bộ chọn) | `screens/MEN.md` dòng 35 |
| MEN-01 | Mentoring (quản lý Mentor / ghép cặp) – HRBP và Head | `screens/MEN.md` dòng 40 |
| MEN-02 | Hướng dẫn nhân sự (Mentor / Mentee) | `screens/MEN.md` dòng 157 |
| MEN-03 | Chi tiết Mentoring | `screens/MEN.md` dòng 225 |
| MEN-04 | Mentoring nhúng trong "Phát triển & báo cáo" (Head) | `screens/MEN.md` dòng 298 |
| PRJ-01 | Dự án (góc nhìn HRBP / BU Head) | `screens/PRJ.md` dòng 21 |
| PRJ-02 | Dự án của tôi (nhân sự thường) | `screens/PRJ.md` dòng 131 |
| PRJ-03 | Chi tiết dự án | `screens/PRJ.md` dòng 195 |
| RES-01 | Trang kết quả kỳ (khung) | `screens/RES.md` dòng 61 |
| RES-02 | Tổng hợp kết quả (HRBP + Head) | `screens/RES.md` dòng 89 |
| RES-03 | Rà soát & phê duyệt (Head, kỳ `Reviewing`) | `screens/RES.md` dòng 133 |
| RES-04 | Chi tiết kết quả cá nhân (panel dùng chung) | `screens/RES.md` dòng 180 |
| RES-05 | Chi tiết kết quả đánh giá nhân sự (`/results/:id/review`) | `screens/RES.md` dòng 220 |
| RES-06 | Kết quả cá nhân của tôi (`/my/results`) | `screens/RES.md` dòng 229 |
| RES-07 | Ma trận 9-Box của kỳ (`/cycles/:id/nine-box`) | `screens/RES.md` dòng 241 |
| RES-08 | Ma trận 9-Box cá nhân (`PersonalNineBoxMatrix`) | `screens/RES.md` dòng 287 |
| TSK-01 | Nhiệm vụ đánh giá của tôi | `screens/TSK.md` dòng 20 |
| TSK-02 | Form chấm phiếu theo nhân sự (`/tasks/participant/:participantId`) | `screens/TSK.md` dòng 96 |
| TSK-03 | Form phiếu theo mã phiếu (`/tasks/:id`, route "legacy") | `screens/TSK.md` dòng 158 |

## 2. Tab / bước (kể cả tab con)

| Mã | Tên | Nơi mô tả |
|---|---|---|
| CYC-02.T1 | Thông tin chung** (bước 1, mặc định) | `screens/CYC.md` dòng 143 |
| CYC-02.T2 | Phạm vi đánh giá** (bước 2) | `screens/CYC.md` dòng 149 |
| CYC-02.T3 | Tiêu chí & thang điểm** (bước 3 → tab nội bộ `templates`, nhãn "Biểu mẫu & Trọng số (6)") | `screens/CYC.md` dòng 153 |
| CYC-02.T4 | Mẫu phiếu đánh giá** (bước 4 → tab nội bộ `preview-tasks`, nhãn "Xem trước phiếu (n)") | `screens/CYC.md` dòng 158 |
| CYC-02.T5 | Xác nhận & kích hoạt** (bước 5, `summary`) | `screens/CYC.md` dòng 162 |
| CYC-03.T1 | Tổng quan** (`tab=overview`, mặc định; `HrbpOverview.tsx`) | `screens/CYC.md` dòng 229 |
| CYC-03.T2 | Phiếu đánh giá** (`tab=tasks`; `HrbpTasks.tsx`) | `screens/CYC.md` dòng 240 |
| CYC-03.T3 | Tiến độ** (`tab=coverage`; `HrbpProgress.tsx`) | `screens/CYC.md` dòng 247 |
| EMP-02.T1 | "Thông tin nhân viên" (`profile`) | `screens/EMP.md` dòng 173 |
| EMP-02.T2 | "Kết quả đánh giá" (`results`, MẶC ĐỊNH) | `screens/EMP.md` dòng 184 |
| EMP-02.T3 | "Lịch sử năng lực (n)" (`history`) | `screens/EMP.md` dòng 191 |
| EMP-02.T4 | "Phát triển cá nhân (n)" (`development`) | `screens/EMP.md` dòng 198 |
| EMP-02.T5 | "Dự án & Mentoring (n)" (`projects`) | `screens/EMP.md` dòng 205 |
| GOL-01.T1 | Mục tiêu của tôi | `screens/GOL.md` dòng 75 |
| GOL-01.T2 | Mục tiêu được giao | `screens/GOL.md` dòng 83 |
| GOL-02.T1 | Tổng quan | `screens/GOL.md` dòng 174 |
| GOL-02.T2 | Tiến độ & minh chứng | `screens/GOL.md` dòng 179 |
| GOL-02.T3 | Phản hồi | `screens/GOL.md` dòng 185 |
| HIS-01.T1 | Thông tin nhân viên | `screens/HIS_RPT.md` dòng 60 |
| HIS-01.T2 | Kết quả đánh giá | `screens/HIS_RPT.md` dòng 62 |
| HIS-01.T3 | Lịch sử năng lực (n) (mặc định ở route này) | `screens/HIS_RPT.md` dòng 64 |
| HIS-01.T4 | Phát triển cá nhân (n) | `screens/HIS_RPT.md` dòng 67 |
| HIS-01.T5 | Dự án & Mentoring (n) | `screens/HIS_RPT.md` dòng 69 |
| RPT-02.T1 | Tổng quan | `screens/HIS_RPT.md` dòng 200 |
| RPT-02.T2 | IDP | `screens/HIS_RPT.md` dòng 204 |
| RPT-02.T3 | Mentoring | `screens/HIS_RPT.md` dòng 206 |
| RPT-02.T4 | Báo cáo | `screens/HIS_RPT.md` dòng 208 |
| IDP-01.T1 | Kế hoạch của nhân sự (mặc định cho HRBP/Head/Mentor hiện tại) | `screens/IDP.md` dòng 76 |
| IDP-01.T2 | Kế hoạch của tôi | `screens/IDP.md` dòng 78 |
| MEN-01.T1 | Mentor (mặc định) | `screens/MEN.md` dòng 90 |
| MEN-01.T2 | Nhân sự chưa có Mentor | `screens/MEN.md` dòng 97 |
| MEN-02.T1 | Nhân sự tôi hướng dẫn (`MyMentees` `:59-139`) | `screens/MEN.md` dòng 187 |
| MEN-02.T2 | Người hướng dẫn của tôi (`MyMentor` `:141-239`) | `screens/MEN.md` dòng 192 |
| MEN-03.T1 | Tổng quan năng lực (`:133-148`) | `screens/MEN.md` dòng 262 |
| MEN-03.T2 | Kết quả đánh giá (`:150-166`) | `screens/MEN.md` dòng 264 |
| MEN-03.T3 | Kế hoạch & mục tiêu (`:168-197`) | `screens/MEN.md` dòng 266 |
| MEN-03.T4 | Lịch sử hướng dẫn (`:79-122`) | `screens/MEN.md` dòng 268 |
| PRJ-01.T1 | Danh sách dự án | `screens/PRJ.md` dòng 68 |
| PRJ-01.T2 | Phân bổ nhân sự | `screens/PRJ.md` dòng 78 |
| PRJ-03.T1 | Tổng quan | `screens/PRJ.md` dòng 239 |
| PRJ-03.T2 | Phân bổ nhân sự | `screens/PRJ.md` dòng 243 |
| TSK-01.T1 | Nhân sự cần đánh giá** (`tab=people`, mặc định; `n` ở nhãn tab = số **người**, chưa tính bộ lọc tìm/vai trò/trạng thái) | `screens/TSK.md` dòng 61 |
| TSK-01.T2 | Tự đánh giá** (`tab=self`; `n` = số phiếu Self của kỳ) | `screens/TSK.md` dòng 67 |

## 3. Popup / Modal / Form / Drawer

| Mã | Tên | Nơi mô tả |
|---|---|---|
| ACC-01.M1 | "Cấp tài khoản đăng nhập" | `screens/ACC_AUD.md` dòng 69 |
| ACC-01.M2 | "Cập nhật vai trò — {họ tên}" | `screens/ACC_AUD.md` dòng 75 |
| ACC-01.M3 | "Đặt lại mật khẩu — {họ tên}" | `screens/ACC_AUD.md` dòng 80 |
| NAV-01.M1 | Modal "Đổi mật khẩu" | `screens/AUTH_NAV.md` dòng 200 |
| CYC-01.M1 | Tạo kỳ đánh giá mới** (`CyclesPage.tsx:51-77`) | `screens/CYC.md` dòng 66 |
| CYC-02.M1 | Thêm nhân sự vào kỳ** (`CycleSetupPage.tsx:432-462`; nút OK "Thêm nhân sự"): multi-select  | `screens/CYC.md` dòng 167 |
| CYC-02.M2 | Loại trừ khỏi kỳ** (`:464-478`): 1 trường "Lý do loại trừ" bắt buộc (FE & BE). Ghi audit ` | `screens/CYC.md` dòng 168 |
| CYC-02.M3 | Chỉnh sửa biểu mẫu** (`:480-552`): với mỗi tiêu chí: tên (bắt buộc), trọng số % (1–100), 5 | `screens/CYC.md` dòng 169 |
| CYC-02.M4 | Xác nhận mở kỳ** (`modal.confirm`): "Hệ thống sẽ chốt snapshot cho N nhân sự đủ điều kiện  | `screens/CYC.md` dòng 170 |
| EMP-01.M1 | Modal "Thêm nhân sự mới" / "Cập nhật hồ sơ — {mã}" | `screens/EMP.md` dòng 69 |
| EMP-01.M2 | Hộp xác nhận Vô hiệu hóa / Kích hoạt lại | `screens/EMP.md` dòng 79 |
| EMP-03.M1 | Hộp xác nhận "Phê duyệt kết quả của {tên}?" | `screens/EMP.md` dòng 289 |
| GOL-01.M1 | Tạo mục tiêu phát triển (Nháp) | `screens/GOL.md` dòng 90 |
| GOL-02.M1 | Nhập lý do (Trả về / Yêu cầu chỉnh sửa / Hủy mục tiêu) | `screens/GOL.md` dòng 191 |
| GOL-02.M2 | Form "Cập nhật tiến độ" (nội tuyến, tab T2) | `screens/GOL.md` dòng 195 |
| GOL-02.M3 | Form "Thêm minh chứng" (link/text, nội tuyến T2) | `screens/GOL.md` dòng 199 |
| GOL-02.M4 | Tải tệp minh chứng (nội tuyến T2) | `screens/GOL.md` dòng 203 |
| IDP-01.M1 | Tạo kế hoạch phát triển (IDP) | `screens/IDP.md` dòng 83 |
| IDP-02.M1 | Xác nhận kích hoạt | `screens/IDP.md` dòng 153 |
| IDP-02.M2 | Tạo hạng mục thay thế cho mục tiêu đã hủy | `screens/IDP.md` dòng 155 |
| MEN-01.M1 | Đăng ký Mentor (`:602-629`) | `screens/MEN.md` dòng 110 |
| MEN-01.M2 | Sửa hồ sơ Mentor (`:631-660`) | `screens/MEN.md` dòng 113 |
| MEN-01.M3 | Xác nhận Tạm ngưng / Kích hoạt lại (`Modal.confirm`, `:165-187`) | `screens/MEN.md` dòng 115 |
| MEN-01.M4 | Phân công Mentee (`:663-696`) | `screens/MEN.md` dòng 117 |
| MEN-01.M5 | Đổi Mentor (`:698-722`) | `screens/MEN.md` dòng 121 |
| MEN-01.M6 | Kết thúc Mentoring (`:724-742`) | `screens/MEN.md` dòng 123 |
| PRJ-01.M1 | Tạo dự án mới | `screens/PRJ.md` dòng 89 |
| PRJ-01.M2 | Đóng dự án | `screens/PRJ.md` dòng 95 |
| PRJ-01.M3 | Đổi loại dự án | `screens/PRJ.md` dòng 100 |
| PRJ-03.M1 | Phân công nhân sự vào dự án (`:508-552`) | `screens/PRJ.md` dòng 249 |
| PRJ-03.M2 | Thay thế PM/TL (`:554-580`) | `screens/PRJ.md` dòng 253 |
| PRJ-03.M3 | Đổi vai trò / Allocation (`:582-611`) | `screens/PRJ.md` dòng 255 |
| PRJ-03.M4 | Gán / Đổi BU Head (`:613-641`) | `screens/PRJ.md` dòng 257 |
| PRJ-03.M5 | Kết thúc phân công (`:643-661`) | `screens/PRJ.md` dòng 260 |
| PRJ-03.M6 | Chuyển đổi đồng loạt (`:663-824`, rộng 880; bảng bên trong nay dùng `DataTable` + `Employe | `screens/PRJ.md` dòng 262 |
| PRJ-03.M7 | Xử lý xung đột Allocation (`:826-881`; cột "Dự án" hiển thị tên dự án + mã nhỏ bên dưới) | `screens/PRJ.md` dòng 264 |
| TSK-01.M1 | Phiếu đánh giá (popup chấm phiếu)** (`TaskFormModal`, `TaskFormPage.tsx:31-37`): `Modal` r | `screens/TSK.md` dòng 72 |
| TSK-02.M1 | Xác nhận nộp phiếu** (`modal.confirm`, `TaskFormPage.tsx:401-409`): "Xác nhận nộp phiếu đá | `screens/TSK.md` dòng 138 |
