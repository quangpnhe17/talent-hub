# 01 – Tổng quan hệ thống PeopleCore (TalentHub) – AS-IS

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). Đã sửa: quyền ghi nhân sự/tài khoản chỉ SysAdmin; 4 khóa `workspaceAccess`; sidebar SysAdmin 3 mục quản trị; số route/endpoint kiểm lại (29 `<Route>`, 106 endpoint, không đổi).

> Hiện trạng tại ngày khảo sát 15/12/2026, theo working tree (có thay đổi chưa commit, xem `09_COVERAGE_REPORT.md`) và dữ liệu demo đọc qua API GET. Không phải thiết kế mong muốn. Mã phân loại [A]–[E]: `00_INDEX.md`.

## 1. Hệ thống là gì (theo code thực tế)
Ứng dụng web quản lý đánh giá và phát triển nhân tài theo **kỳ đánh giá hàng quý**: nhân sự được phân công vào dự án (PM/TL/Member), khi HRBP mở kỳ hệ thống sinh phiếu đánh giá (PM/TL/Head/Mentor/Tự đánh giá), tính điểm Performance/Potential, xếp ô 9-Box, BU Head rà soát–hiệu chỉnh–phê duyệt, HRBP công bố; sau đó Mentor lập kế hoạch phát triển cá nhân (IDP) và mục tiêu phát triển cho Mentee. Có quản lý nhân sự, tài khoản, dự án, Mentoring, báo cáo, nhật ký.

## 2. Kiến trúc kỹ thuật (tóm tắt)
| Lớp | Hiện trạng |
|---|---|
| Frontend | React 19 + Ant Design 5 + TanStack Query, Vite; `frontend/src`; router `app/App.tsx`; sidebar `app/MainLayout.tsx`; i18n vi/en |
| Backend | .NET 8 Web API `backend/src/TalentHub.API`; EF Core; prefix `/api/v1`; JWT access + refresh cookie |
| Phân quyền | Controller chỉ `[Authorize]` trơn; mọi kiểm tra role/phạm vi nằm trong **Service** (`IsHrbp/IsHead/IsSysAdmin` + quan hệ dữ liệu). FE có thêm `workspaceAccess` + `ProtectedRoute` (4 khóa: `people` = HRBP/Head, `employees` = HRBP/Head/SysAdmin, `accounts` = SysAdmin/HRBP/Head, `audit` = SysAdmin; `workspaceAccess.ts:3-8`). Ghi nhân sự/tài khoản chỉ SysAdmin được kiểm ở BE (`EmployeeService`) |
| DB | SQL Server; 10 migration; ~27 entity (`_evidence/data-model.md`) |
| Quy mô API | 106 endpoint controller (Auth 5, Cycles 13, Tasks 9, Results 12, Employees 9, Users 3, Projects 15, Mentors 4, Mentoring 6, Goals 16, Idp 9, Reports 5) – `_evidence/backend-endpoint-inventory.md` |
| Frontend | 29 `<Route>` trong `App.tsx` (kể cả `/login`, `*`); 49 mục màn/khối đã mô tả (`04_SCREEN_INVENTORY.md`) |

## 3. Các module nghiệp vụ
| Module | Mã | Nội dung chính | Nơi mô tả |
|---|---|---|---|
| Đăng nhập & phiên | AUTH | đăng nhập, đổi mật khẩu bắt buộc, refresh | `screens/AUTH_NAV.md` |
| Khung điều hướng | NAV | sidebar theo capability, header, menu tài khoản | `screens/AUTH_NAV.md`, `03_...` |
| Tổng quan | DSH | 4 biến thể dashboard (SysAdmin/Head/HRBP/cá nhân) | `screens/DSH.md` |
| Nhân sự | EMP | danh sách (HRBP/Head/SysAdmin xem; chỉ SysAdmin thêm/sửa/vô hiệu), hồ sơ & theo dõi năng lực (5 tab), kết quả | `screens/EMP.md` |
| Tài khoản & nhật ký | ACC, AUD | danh sách tài khoản (HRBP/Head/SysAdmin xem); cấp tài khoản, đổi role, reset mật khẩu chỉ SysAdmin; audit log (SysAdmin) | `screens/ACC_AUD.md` |
| Dự án | PRJ | danh sách, phân công PM/TL/Member + allocation, BU Head dự án | `screens/PRJ.md` |
| Mentoring | MEN | đăng ký Mentor, ghép cặp (2 tab + Drawer cho HRBP/Head), bảng mentee/mentor cá nhân, chi tiết, phản hồi | `screens/MEN.md` |
| Kỳ đánh giá | CYC | tạo kỳ, wizard thiết lập, theo dõi tiến độ | `screens/CYC.md` |
| Nhiệm vụ đánh giá | TSK | danh sách phiếu của tôi, form chấm | `screens/TSK.md` |
| Kết quả & 9-Box | RES | tổng hợp, rà soát, phê duyệt, công bố, 9-Box, kết quả cá nhân | `screens/RES.md` |
| Kế hoạch phát triển (IDP) | IDP | tạo từ kết quả, kích hoạt, hạng mục | `screens/IDP.md` |
| Mục tiêu phát triển | GOL | tạo/duyệt/cập nhật/minh chứng/nghiệm thu | `screens/GOL.md` |
| Lịch sử & báo cáo | HIS, RPT | lịch sử cá nhân; báo cáo nhân tài (HRBP), phát triển & báo cáo (Head) | `screens/HIS_RPT.md` |

## 4. Bốn nhóm người dùng theo sidebar
| Nhóm | Sidebar | Ghi chú |
|---|---|---|
| SysAdmin | Tổng quan + QUẢN TRỊ HỆ THỐNG (Nhân sự, Tài khoản & Phân quyền, Nhật ký) = 4 mục | Duy nhất được **ghi** nhân sự/tài khoản/role; không vào Kỳ/Kết quả/Dự án/Mục tiêu… |
| HRBP | QUẢN LÝ NHÂN SỰ, ĐÁNH GIÁ NHÂN TÀI, PHÁT TRIỂN | Vận hành: tạo kỳ, phân công dự án, ghép Mentor, công bố; nhân sự/tài khoản **chỉ xem** |
| BU Head | như HRBP + 9-Box + Rà soát & phê duyệt + CÁ NHÂN (Nhiệm vụ) | Duyệt kết quả; nhân sự/tài khoản chỉ xem; "BU" thực chất là toàn tổ chức |
| Nhân viên | CÔNG VIỆC CÁ NHÂN (+ PHỐI HỢP nếu PM/TL/Mentor/Mentee) | PM/TL/Mentor/Mentee là quan hệ dữ liệu, không phải role hệ thống |

Chi tiết các tổ hợp: `03_NAVIGATION_INVENTORY.md`, `02_ROLE_INVENTORY.md`. Lưu ý: "4 nhóm" là nhóm theo sidebar; thực tế `RolesMask` là cờ bit nên một tài khoản có thể thuộc nhiều nhóm (tổ hợp S+H, S+D, S+H+D trùng key `/accounts`, `/employees` – `sidebar-by-role.md`).

## 5. Dữ liệu demo tại thời điểm khảo sát (qua API)
60 nhân sự (58 active), 8 dự án, 80 phân công dự án (58 hiệu lực), 15 Mentor, 51 phân công Mentor (48 hiệu lực), 4 kỳ (Q1–Q3/2026 `Closed`, Q4/2026 `Draft`), 508 phiếu (484 `Submitted`, 24 `Expired`), 132 kết quả (tất cả `Approved`), 22 mục tiêu, 30 IDP, 5 minh chứng (đều dạng `Text`). Không có dữ liệu cho: kỳ Open/Reviewing/Approved/Published/Cancelled; phiếu Pending/Draft/Waived/Superseded; mục tiêu Draft/Pending/InReview/Cancelled; IDP NeedsAttention/Cancelled; user mang ≥2 cờ đặc quyền.

## 6. Đặc điểm cấu trúc đáng chú ý (sự kiện, không đánh giá)
1. Không có thực thể BU; BU Head thấy/duyệt toàn tổ chức; `ProjectHeadAssignment` chỉ dùng để sinh phiếu Head→PM.
2. PM/TL/Mentor/Mentee là quan hệ theo thời gian, tính động mỗi lần gọi `/auth/me`/login.
3. Mọi chuyển trạng thái do hành động người dùng; không có job nền, không gửi email/thông báo.
4. Không có xuất dữ liệu phía server (xuất CSV chỉ ở client, kỳ đánh giá).
5. Phân quyền ghi tách khỏi vận hành: thêm/sửa/vô hiệu nhân sự, cấp tài khoản, đổi role, reset mật khẩu chỉ SysAdmin; HRBP/Head chỉ xem các danh sách này.
6. Một số màn dùng chung route cho các role khác mục đích (xem `03_...` mục 4).
