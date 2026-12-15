# 05 – Ma trận phân quyền & phạm vi dữ liệu (AS-IS)

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

> Nguồn: mã BE `backend/src/TalentHub.API/Services/*` (kiểm tra thực nằm ở Service, controller chỉ `[Authorize]`) + FE `frontend/src/app/{App,MainLayout,ProtectedRoute,workspaceAccess}.ts(x)` + thử nghiệm GET trên API đang chạy (tài khoản demo).
> **Lưu ý phiên bản (đối chiếu 09:30)**: working tree BE đã đổi quyền ghi Nhân sự/Tài khoản về CHỈ SysAdmin (`EmployeeService.cs`, sửa ~09:0x–09:2x, chưa commit) và mở `GET /employees/directory`, `GET /employees/{id}` cho SysAdmin. API đang chạy (build 08:08) CHƯA phản ánh; các ô "(đã thử)" về nhóm này là trên build cũ. Ô dựa vào code mới ghi **[E]** hoặc "code mới".
> Ký hiệu ô: **✔** được · **✖** chặn (403) · **◐** có điều kiện (ghi ở chú thích) · **[E]** chỉ khẳng định bằng đọc code (chưa thử vì cấm ghi) · **(đã thử)** đã kiểm bằng GET.
> Các cột "Role": **SysAdmin**, **HRBP**, **BUHead**, **EMP** = Employee thuần (mask 1, không PM/TL/Mentor/Mentee hiện tại), **PM/TL** = Employee có assignment PM/TL hiện tại, **Mentor** = Employee có MentorAssignment hiện tại (là Mentor), **Mentee** = Employee đang được hướng dẫn.
> **Tổ hợp** (vd Employee+PM/TL+Mentor, Hải Đăng): quyền = **hợp (OR)** quyền của từng thành phần, vì mọi kiểm tra là độc lập (`_currentUser.IsX` hoặc quan hệ dữ liệu); ngoại lệ duy nhất là các rule "không tự …" theo `EmployeeId` (Head không tự calibrate/review/approve; người tạo goal không tự xác nhận; evaluator ≠ participant).
> Mọi quyền Mentor/Mentee là **"hiện tại"** theo `TodayVn`, không phải "từng là".

---

## 1. MA TRẬN 1 – Role × Chức năng

### 1.1 Tài khoản & hệ thống
| Chức năng (endpoint) | SysAdmin | HRBP | BUHead | EMP | PM/TL | Mentor | Mentee |
|---|---|---|---|---|---|---|---|
| Đăng nhập/đăng xuất/đổi mật khẩu của mình (`/auth/*`) | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Xem danh sách tài khoản `GET /users` | ✔ | ✔ | ✔ | ✖ | ✖ | ✖ | ✖ |
| Tạo tài khoản `POST /employees/{id}/account` | ✔ (cấp được mọi role) | **✖** (code mới `EmployeeService.cs:602`; trước: ◐ không cấp BUHead/SysAdmin) | **✖** (code mới; trước: ◐ cấp được BUHead, không cấp SysAdmin) | ✖ | ✖ | ✖ | ✖ |
| Đổi role `PATCH /users/{id}/roles` | ✔ | **✖** | **✖** (code mới `:646` `SYSADMIN_REQUIRED`; trước: ◐ không đổi cờ SysAdmin) | ✖ | ✖ | ✖ | ✖ |
| Reset mật khẩu `POST /users/{id}/reset-password` | ✔ (mọi người) | **✖** (code mới `:693`; trước: ◐ không reset SysAdmin/BUHead) | **✖** (code mới; trước: ◐ không reset SysAdmin) | ✖ | ✖ | ✖ | ✖ |
| Xem audit log `GET /audit-logs` | ✔ | **✖ (đã thử)** | **✖ (đã thử)** | ✖ | ✖ | ✖ | ✖ |
| Xuất/Export dữ liệu | ✖ (không có chức năng) | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ |

### 1.2 Nhân sự & dự án
| Chức năng | SysAdmin | HRBP | BUHead | EMP | PM/TL | Mentor | Mentee |
|---|---|---|---|---|---|---|---|
| Danh sách nhân sự `GET /employees` | ✔ (đã thử) | ✔ | ✔ | ✖ | ✖ | ✖ | ✖ |
| Danh bạ Head `GET /employees/directory` | ✔ (code mới `EmployeeService.cs:97`; build chạy 08:08: ✖ đã thử) | ✔ | ✔ | ✖ | ✖ | ✖ | ✖ |
| Xem hồ sơ cơ bản `GET /employees/{id}` | ✔ mọi người (code mới `:147`; build chạy: ✖ đã thử) | ✔ mọi người | ✔ mọi người | ◐ chỉ chính mình | ◐ chỉ chính mình | ◐ mình + **mentee hiện tại** (đã thử) | ◐ chỉ chính mình (xem Mentor → 403, đã thử) |
| Theo dõi năng lực `GET /employees/{id}/tracking` | ◐ **chỉ chính mình** (người khác ✖: code `:215-222` không có SysAdmin; đã thử) | ✔ mọi người | ✔ mọi người | ◐ chỉ chính mình | ◐ chỉ chính mình | ◐ mình + **mentee hiện tại** (đã thử) | ◐ chỉ chính mình |
| Tạo/sửa/vô hiệu/kích hoạt nhân sự | **✔** (code mới `:367,414,460,552`) | **✖** (code mới; trước: ✔) | ✖ | ✖ | ✖ | ✖ | ✖ |
| Danh sách dự án `GET /projects` | ◐ chỉ dự án có assignment của mình | ✔ tất cả | ✔ tất cả | ◐ dự án mình từng/đang thuộc | ◐ như EMP | ◐ như EMP | ◐ như EMP |
| Chi tiết dự án (kèm % allocation mọi thành viên) | ◐ như trên | ✔ (+ai gán) | ✔ (+ai gán) | ◐ nếu có assignment | ◐ nếu có assignment | ◐ | ◐ |
| Tạo/sửa/đóng dự án | ✖ | ✔ | ✖ | ✖ | ✖ | ✖ | ✖ |
| Phân công PM/TL/Member (add/end/change/replace/batch/resolve) | ✖ | ✔ | ✖ | ✖ | **✖ (PM/TL không quản lý dự án trong hệ thống)** | ✖ | ✖ |
| Gán/đổi BU Head cho dự án | ✖ | ✔ | ✖ | ✖ | ✖ | ✖ | ✖ |
| Xem `allocation-summary` của người khác | ✖ | ✔ | ✔ | ◐ chỉ mình | ◐ chỉ mình | ◐ | ◐ |

### 1.3 Mentoring
| Chức năng | SysAdmin | HRBP | BUHead | EMP | PM/TL | Mentor | Mentee |
|---|---|---|---|---|---|---|---|
| Danh sách Mentor `GET /mentors` | ◐ code ✖ / **bản chạy ✔** | ✔ | ✔ | ◐ code ✖ / **bản chạy ✔ (đã thử)** | như EMP | như EMP | như EMP |
| Coverage `GET /mentors/coverage` | ✖ | ✔ | ✔ | ✖ (đã thử) | ✖ | ✖ | ✖ |
| Đăng ký/sửa/ngừng Mentor | ✖ | ✔ | ✖ | ✖ | ✖ | ✖ | ✖ |
| Xem mentor-assignments | ◐ chỉ của mình (0) | ✔ tất cả | ✔ tất cả | ◐ của mình (mọi thời điểm) | ◐ | ◐ | ◐ |
| Tạo/thay/kết thúc phân công Mentor | ✖ | ✔ | ✖ | ✖ | ✖ | ✖ | ✖ |
| Chi tiết assignment + feedback | ✖ | ◐ xem, **không xem feedback** | ✔ (kèm feedback) | ✖ | ✖ | ✔ (mình là Mentor) | ✔ (mình là Mentee, thấy feedback) |
| Viết feedback `POST /feedbacks` | ✖ | ✖ | ✖ | ✖ | ✖ | ✔ chỉ khi assignment đang hiệu lực | ✖ |
| `my-mentees` | – | – | – | – | – | ✔ (code; **bản chạy 404**) | – |

### 1.4 Mục tiêu phát triển (Goal) & IDP
| Chức năng | SysAdmin | HRBP | BUHead | EMP (chủ goal) | Mentor hiện tại | Ghi chú |
|---|---|---|---|---|---|---|
| Xem danh sách goal | ◐ mình (0) | ✔ tất cả | ✔ tất cả | ◐ goal của mình | ◐ mình + mentee | |
| Xem chi tiết goal | ✖ (trừ chủ) | ✔ | ✔ | ✔ | ✔ | Feedback: chủ/Mentor/Head (HRBP ✖) |
| Tạo goal | ◐ chỉ cho chính mình | ◐ chỉ cho chính mình | ◐ chỉ cho chính mình | ✔ cho mình | ✔ cho mentee | HRBP/Head **không** tạo cho người khác |
| Sửa Draft / Gửi xác nhận | – | – | – | ◐ nếu mình là người tạo | ◐ nếu mình là người tạo | chỉ **người tạo** |
| Xác nhận / Trả về (Pending) | ✖ | ✖ | ✖ | ◐ nếu goal do Mentor tạo | ◐ nếu goal do chủ tạo | đối ứng của người tạo |
| Cập nhật tiến độ / thêm minh chứng / gửi nghiệm thu | ✖ | ✖ | ✖ | ✔ (InProgress) | ✖ | chỉ chủ goal |
| Nghiệm thu (Complete) / Yêu cầu sửa / **Hủy goal** | ✖ | ✖ | ✖ | ✖ (**chủ không tự hủy**) | ✔ | chỉ Mentor hiện tại |
| Tải minh chứng File | ✖ | **✖** | ✔ | ✔ | ✔ | |
| Xem danh sách IDP | ◐ mình | ✔ tất cả | ✔ tất cả | ◐ IDP của mình | ◐ mình + mentee | |
| Tạo IDP từ kết quả (kỳ Published/Closed) | ✖ | ✖ | ✖ | ✖ | ✔ | Mentor hiện tại của chủ Result |
| Sửa Draft / Huỷ Draft IDP / thêm item thay thế | ✖ | ✖ | ✖ | ✖ | ✔ | |
| Kích hoạt IDP / xác nhận item thay thế | ✖ | ✖ | ✖ | ✔ (chủ IDP) | ✖ | Activate sinh Goal InProgress |

### 1.5 Kỳ đánh giá, phiếu, kết quả
| Chức năng | SysAdmin | HRBP | BUHead | EMP/PM/TL/Mentor (evaluator) | Participant (chủ) |
|---|---|---|---|---|---|
| Xem danh sách/chi tiết kỳ, preview, progress | ✖ (đã thử) | ✔ | ✔ | ✖ (đã thử) | ✖ |
| Xem mốc kỳ (`assessment-tasks/my-cycles`) | ✔ | ✔ | ✔ | ✔ | ✔ |
| Tạo / sửa / sửa template / thêm-xoá-loại trừ participant (Draft) | ✖ | ✔ | **✖** | ✖ | ✖ |
| Mở kỳ (Draft→Open, sinh phiếu) / Huỷ kỳ (Draft,Open) | ✖ | ✔ | ✖ | ✖ | ✖ |
| Bắt đầu rà soát (Open→Reviewing, tính kết quả, Expired phiếu còn lại) | ✖ | ✔ | ✖ | ✖ | ✖ |
| Xem **toàn bộ** phiếu toàn org `GET /assessment-tasks` | ✖ (chỉ của mình) | ✔ | ✔ | ◐ chỉ phiếu của mình | – |
| Xem nội dung 1 phiếu (response, điểm) | ✖ | ◐ **xem phiếu nhưng không thấy nội dung response** | ✔ mọi người trừ chính mình | ✔ phiếu mình được giao | ✖ (không phải evaluator) |
| **Đánh giá** (lưu nháp/nộp) | ✖ | ✖ (trừ khi được giao như evaluator) | ✖ (trừ khi được giao) | ✔ chỉ phiếu `EvaluatorId=me`, kỳ Open, trong cửa sổ nộp, Pending/Draft | ✔ phiếu Self của mình |
| Thay người đánh giá / Miễn trừ phiếu | ✖ | ✔ (kỳ Open, task Pending/Draft; Self không thay được) | ✖ | ✖ | ✖ |
| Xem danh sách kết quả/9-box (kỳ Reviewing+) | ✖ | ✔ (kèm điểm các nguồn) | ✔ | ✖ | ✖ |
| Xem chi tiết kết quả + breakdown theo người đánh giá | ✖ | **✔ breakdown đầy đủ** (đã đọc code `ResultService.cs:133`) | ✔ (trừ của mình) | ✖ | ✖ |
| **Rà soát** (nhận xét tổng hợp) / **Hiệu chỉnh** (calibrate) / **Phê duyệt từng kết quả** | ✖ | **✖** | ✔ (Reviewing; không với của mình) | ✖ | ✖ |
| **Phê duyệt toàn kỳ** (Reviewing→Approved) | ✖ | ✖ | ✔ | ✖ | ✖ |
| **Công bố** (Approved→Published) / **Đóng** (Published→Closed) | ✖ | ✔ | **✖** | ✖ | ✖ |
| Xem kết quả cuối của mình (Published/Closed) | ✔ | ✔ | ✔ | ✔ | ✔ (chỉ final perf/pot/box, không điểm từng nguồn) |
| Mentor xem kết quả đã công bố của mentee | – | – | – | ◐ qua `/employees/{id}` + `/tracking` + chi tiết mentor-assignment | – |
| Báo cáo `GET /reports/talent` | ✖ | ✔ | ✔ | ✖ | ✖ |
| Báo cáo `GET /reports/development` | ✖ | **✖ (đã thử)** | ✔ | ✖ | ✖ |
| Dashboard `GET /dashboard` | ✔ (KPI cá nhân + số liệu tài khoản) | ✔ (KPI cá nhân + toàn org) | ✔ (giống HRBP) | ✔ (KPI cá nhân) | ✔ |

---

## 2. MA TRẬN 2 – Role × Phạm vi dữ liệu theo module

Quy ước phạm vi: **Bản thân** · **Đội** (đồng đội cùng dự án) · **Mentee** (mentee hiện tại) · **Dự án** (dự án mình có assignment) · **BU** (Head theo dự án – **không tồn tại ở tầng quyền**) · **Toàn org**.

| Module | SysAdmin | HRBP | BUHead | EMP | PM/TL | Mentor | Mentee |
|---|---|---|---|---|---|---|---|
| Nhân sự (danh sách) | Toàn org (danh sách + danh bạ `directory`, code mới) | Toàn org | Toàn org | ✖ | ✖ | ✖ | ✖ |
| Nhân sự (hồ sơ cơ bản `/employees/{id}`) | Toàn org (code mới `:147`) | Toàn org | Toàn org | Bản thân | Bản thân | Bản thân + Mentee | Bản thân |
| Nhân sự (tracking/kết quả) | Chỉ chính mình (người khác ✖, đã thử; code `:215-222`) | Toàn org | Toàn org | Bản thân | Bản thân | Bản thân + Mentee | Bản thân |
| Tài khoản (users) | Toàn org | Toàn org | Toàn org | ✖ | ✖ | ✖ | ✖ |
| Audit log | Toàn org | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ |
| Dự án | Dự án có assignment | Toàn org | Toàn org | Dự án (mọi thời điểm) | Dự án | Dự án | Dự án |
| Phân công dự án (xem) | trong dự án có assignment | Toàn org | Toàn org | Toàn bộ thành viên **trong dự án của mình** (kể cả % của đồng đội) | idem | idem | idem |
| BU Head theo dự án | xem được trong chi tiết dự án nếu có assignment | Toàn org | Toàn org | trong dự án mình | idem | idem | idem |
| Mentor profile | (code ✖; bản chạy ✔) | Toàn org | Toàn org | (code ✖; bản chạy ✔) | idem | idem | idem |
| Mentor assignments | Bản thân (0) | Toàn org | Toàn org | Của mình (Mentor/Mentee, mọi thời điểm) | idem | idem | idem |
| Feedback mentoring | ✖ | ✖ | Toàn org | Của mình | – | Của assignment mình | Của assignment mình |
| Goals | Bản thân | Toàn org | Toàn org | Bản thân | Bản thân | Bản thân + Mentee | Bản thân |
| Evidence file | Bản thân (chủ) | ✖ | Toàn org | Bản thân | – | Mentee | – |
| IDP | Bản thân | Toàn org | Toàn org | Bản thân | Bản thân | Bản thân + Mentee | Bản thân |
| Kỳ đánh giá (cycle) | ✖ (chỉ mốc ngày qua `my-cycles`) | Toàn org | Toàn org | ✖ (chỉ mốc ngày) | idem | idem | idem |
| Phiếu (task) – danh sách | Bản thân | Toàn org | Toàn org | Phiếu mình được giao | idem | idem | idem |
| Phiếu – nội dung response | Bản thân | ✖ (xem phiếu, không thấy response) | Toàn org trừ của chính mình | Phiếu mình được giao | idem | idem | idem |
| Kết quả (results/9-box) | ✖ | Toàn org (kể cả điểm nguồn & breakdown) | Toàn org (trừ review/approve/calibrate của mình; xem chính mình qua tracking chỉ khi đã công bố) | Bản thân (đã công bố, final) | idem | + Mentee (đã công bố, final, không điểm nguồn) | idem EMP |
| Dashboard | Bản thân + số liệu tài khoản | Bản thân + Toàn org | Bản thân + Toàn org | Bản thân | Bản thân | Bản thân | Bản thân |
| Báo cáo talent | ✖ | Toàn org | Toàn org | ✖ | ✖ | ✖ | ✖ |
| Báo cáo phát triển | ✖ | ✖ | Toàn org | ✖ | ✖ | ✖ | ✖ |
| Lịch sử cá nhân (`me/history`, `me/results`) | Bản thân | Bản thân | Bản thân | Bản thân | Bản thân | Bản thân | Bản thân |

**Nhận xét về phạm vi "BU/Head theo dự án"**: `ProjectHeadAssignment` chỉ được dùng ở `CycleService.ComputeParticipantPlanV2` (sinh phiếu Head×PM) và hiển thị (`MapProject.currentHead*`). **Không có dòng code nào lọc dữ liệu theo "Head của dự án"** ⇒ BUHead luôn thấy/duyệt **toàn org**. PM/TL **không** có phạm vi "đội/dự án" nào ngoài quyền xem dự án như mọi thành viên; không có endpoint nào cho PM/TL xem kết quả/điểm của Member (chỉ điền phiếu).

**Phạm vi "Đội"**: người cùng dự án chỉ thấy nhau ở chi tiết dự án (tên, vai, % allocation); không thấy hồ sơ/goal/kết quả của nhau (`GET /employees/{id}` → 403 đã thử với Mentor cũ/đồng đội).

---

## 3. MA TRẬN 3 – FE guard vs BE guard (mọi chênh lệch đã tìm thấy)

FE guard = `ProtectedRoute access=...` (`App.tsx`, `workspaceAccess.ts:3-8`: `people = isHrbp||isHead`, `employees = isHrbp||isHead||isSysAdmin` (mới), `accounts = isSysAdmin||isHrbp||isHead`, `audit = isSysAdmin`) + hiển thị menu (`MainLayout.tsx:66-177`) + ẩn/hiện nút trong trang.

### 3.1 Route FE mở nhưng BE chặn (hoặc dữ liệu rỗng)
| # | Route/chức năng FE | FE guard | BE guard thực tế | Hệ quả |
|---|---|---|---|---|
| 1 | `/employees/:id` (`App.tsx:53`) | **Không có guard** (mọi user đăng nhập vào được); từ 09:15 danh sách `/employees` còn mở cho SysAdmin và có link tên/"Xem chi tiết" sang đây | FE gọi `GET /employees/{id}/tracking`: HRBP/Head/chính mình/Mentor hiện tại; còn lại 403; **SysAdmin 403 với người khác** (dù `GET /employees/{id}` đã cho SysAdmin, `:147`) | Người ngoài quyền (kể cả SysAdmin bấm từ danh sách) ⇒ `ForbiddenPage` qua `WorkspaceQueryError` (`WorkspaceQueryError.tsx:6`) [E cho SysAdmin: code mới chưa chạy] |
| 2 | `/mentoring/:id`, `/goals/:id`, `/plans/:id`, `/tasks/:id`, `/tasks/participant/:participantId`, `/projects/:id` | Không guard | BE chặn theo quan hệ (participant, chủ/Mentor, evaluator, thành viên dự án) | Tương tự #1 |
| 3 | Mục Mentoring cho **Mentor/Mentee cũ** (assignment đã kết thúc) | Menu ẩn (`isCurrentMentor||isCurrentMentee`) | BE vẫn cho `GET /mentor-assignments` (mọi thời điểm) và `GET /mentor-assignments/{id}` với participant cũ; **nhưng** quyền xem hồ sơ/goal/IDP mentee mất | FE ẩn, BE còn cho xem lịch sử assignment |
| 4 | `MyMentoringPage` gọi `GET /mentor-assignments/my-mentees` (`MyMentoringPage.tsx:79`) | Hiển thị theo `isCurrentMentor/isCurrentMentee` | **Bản API đang chạy: 404**; code có (chưa commit) | **[C]** tab "Nhân sự tôi hướng dẫn" lỗi trên bản chạy hiện tại; `isCurrentMentee` vắng ⇒ tab "Người hướng dẫn của tôi" và menu Mentoring cho Mentee thuần không bật |
| 5 | Nút ghi cho Head trên màn kỳ/dự án (Head vào được `/cycles*`, `/employees`, `/reports`) | `people` cho phép cả Head; nút tạo/mở/huỷ… bị ẩn nhờ `isHrbp` (`CyclesPage.tsx:14,49`; `CycleSetupPage.tsx:157`; `CycleProgressPage.tsx:103`; `ProjectDetailPage.tsx:77`; `EmployeesPage.tsx:138` nay `canManage={isSysAdmin}`: nút Thêm/Sửa/Vô hiệu của Nhân sự chỉ SysAdmin) | BE: ghi kỳ/dự án chỉ HRBP, Head → 403; ghi Nhân sự/Tài khoản chỉ SysAdmin (HRBP cũng 403, code mới) | Khớp; rủi ro chỉ nếu gọi API trực tiếp |
| 6 | `/results/:id/review` cho HRBP | `people` cho phép HRBP | BE `GET /results/{id}` HRBP ✔ (thấy breakdown đầy đủ); POST review/approve/calibrate chỉ Head | HRBP xem được màn rà soát ở chế độ đọc (FE `canReview={isHead}`) |
| 7 | `/cycles/:id/results`, nút công bố | `isHrbp && status==='Approved'` / `'Published'` (`CycleResultsPage.tsx:101,116`) | BE: publish/close HRBP | Khớp |
| 8 | `mustChangePassword` | `ProtectedRoute` redirect `/login` (`ProtectedRoute.tsx:32-34`) | **BE không kiểm** `MustChangePassword` (chỉ trả cờ) | Token cấp bằng mật khẩu tạm gọi API được bình thường nếu bỏ qua FE |

### 3.2 FE ẩn nhưng BE cho phép
| # | Mục | FE | BE | Ghi chú |
|---|---|---|---|---|
| 9 | `GET /employees` + `/employees/directory` cho **SysAdmin** | (ĐÃ KHỚP từ 09:15) Route `/employees` guard `employees` (`App.tsx:46-52`) cho SysAdmin vào; sidebar nhóm QUẢN TRỊ có mục "Nhân sự" (`MainLayout.tsx:144`) | BE cho phép (`EmployeeService.cs:44,97`) | FE = BE cho danh sách; vẫn lệch ở hồ sơ chi tiết người khác: SysAdmin 403 `/tracking` (#1) |
| 10 | Menu "Tài khoản" cho **BU Head** (và HRBP) | Sidebar không có mục "Tài khoản" cho Head thuần (chỉ `isHrbp && !isHead` và nhóm SysAdmin: `MainLayout.tsx:82,145`), NHƯNG menu avatar CÓ "Tài khoản & Phân quyền" cho Head và HRBP (`MainLayout.tsx:217-219`, điều kiện `accounts(caps) && !audit`) ⇒ Head **có** lối vào | Route `/accounts` guard cho phép Head/HRBP; BE `GET /users` cho phép (`EmployeeService.cs:579`); BE Cấp tài khoản/đổi role/reset password CHỈ SysAdmin (`:602,646,693`) | Head/HRBP vào xem danh sách chỉ đọc (FE `canManageRoles = isSysAdmin`, `canReset = isSysAdmin`, nút Cấp tài khoản `isSysAdmin`: `AccountsPage.tsx:17,150,245`); FE và BE khớp |
| 11 | Mục cá nhân (Goals/Plans/Kết quả của tôi/Lịch sử) cho **HRBP/Head/SysAdmin** | Sidebar chỉ dựng nhóm "CÔNG VIỆC CÁ NHÂN" khi **không** phải people/audit (`MainLayout.tsx:106-117`); nhóm "CÁ NHÂN" chỉ có Tasks (và chỉ khi có phiếu/mentor/PM-TL hoặc Head) | BE cho phép mọi người dùng `GET /goals|/development-plans|/me/results|/me/history|/dashboard` (HRBP/Head thấy **toàn bộ** goals/IDP) | HRBP/Head dùng chung endpoint "của tôi" nhưng nhận dữ liệu toàn org |
| 12 | Menu Dự án cho Member thuần / cựu PM-TL (non-people) | Chỉ hiện khi `isCurrentPmOrTl` (`MainLayout.tsx:124`) | `GET /projects` trả mọi dự án mình **từng/đang** có assignment (mọi vai, mọi thời điểm) | Member thấy dự án qua URL/liên kết; cựu PM (ducanh) vẫn thấy dự án cũ qua BE |
| 13 | Menu Mentoring cho Mentor/Mentee cũ & người có profile Mentor chưa có mentee | `isCurrentMentor||isCurrentMentee` | BE `GET /mentor-assignments` còn trả lịch sử | |
| 14 | `/my/history` | Route có; **không có mục menu** (sidebar không liệt kê); chỉ có link từ Dashboard (`DashboardPage.tsx:256`) | `GET /me/history` mọi user | |
| 15 | Cờ `isCurrentMentee` | FE dùng (`MainLayout.tsx:118,125`; `MyMentoringPage.tsx`) | **Bản chạy không trả** | xem #4 |
| 16 | `GET /mentors` | FE chỉ gọi trên `MentoringPage` (HRBP/Head workspace) | **Bản chạy: ai cũng 200**; code chặn HRBP/Head | (bản chạy ≠ code) |
| 17 | `GET /assessment-tasks/my-cycles` | `MyTasksPage` dùng (`MyTasksPage.tsx:83`) cho mọi người | BE trả mốc kỳ cho **mọi** user (kể cả kỳ Draft và tên kỳ); khác `GET /cycles` chỉ HRBP/Head | Lộ tên/ngày kỳ Draft Q4 cho nhân viên |
| 18 | `GET /dashboard` khối toàn org | FE phân `DashboardPage` theo `isHead/isHrbp/isSysAdminOnly` | BE trả **cùng khối dữ liệu org** cho HRBP và Head; Head & HRBP cùng role cùng người ⇒ FE chọn nhánh Head trước (`DashboardPage.tsx:156-163`) | |
| 19 | `/reports` cho user vừa HRBP vừa Head | `ReportsPage.tsx:24`: Head ⇒ `HeadDevelopment`, ngược lại `TalentReport` | BE cho phép cả hai API | Tổ hợp HRBP+Head [E: không có dữ liệu thật] mất giao diện TalentReport |
| 20 | Giá trị `Grade` | FE chỉ cho chọn 7 giá trị (không có Intern/Director) (`labels.ts:105-113`) | BE nhận chuỗi tự do ≤30 ký tự | Dữ liệu demo có Intern, Director |

### 3.3 Chênh lệch giữa **code BE** và **tài liệu/comment**, hoặc giữa **BE với chính nó**
| # | Mô tả | Bằng chứng |
|---|---|---|
| 21 | Comment trong `BuildResultDetailDto` nói HRBP chỉ thấy cấu trúc "sanitized" (không điểm từng nguồn), nhưng code đặt `canViewPrivate = (Head \|\| HRBP) && !isOwn` ⇒ **HRBP nhận breakdown + điểm đầy đủ** như Head | `ResultService.cs:133,142-177` vs comment `:179-181` |
| 22 | `GET /assessment-tasks/{id}`: HRBP mở được phiếu nhưng không thấy response (`canViewPrivate` chỉ Head/evaluator) — nhưng HRBP lại thấy toàn bộ response nội dung gián tiếp qua `GET /results/{id}` breakdown (nhận xét, điểm từng tiêu chí) | `CycleService.cs:933`; `ResultService.cs:156-167` |
| 23 | HRBP không xem Feedback mentoring/goal và không tải minh chứng, nhưng xem được danh sách minh chứng (tên, nội dung link/text) ở `GET /goals/{id}` | `GoalService.cs:93-114,438` |
| 24 | Head xem phiếu của mọi người **bao gồm phiếu Self** (`canViewPrivate`) | `CycleService.cs:934` |
| 25 | `ProjectHeadAssignment` yêu cầu bit BUHead khi gán nhưng việc gỡ bit BUHead sau đó không gỡ/kiểm assignment | `ProjectService.cs:839-850`; `EmployeeService.cs:644-689` [E] |
| 26 | Head có thể tự đổi role cho chính mình/HRBP/Head khác (không có kiểm tra tự đổi) | `EmployeeService.cs:644-689` [E] |
| 27 | Dashboard HRBP vs Head: cùng khối số liệu; chỉ `/reports/development` tách riêng cho Head | `ReportingService.cs:163-312` |
| 28 | Tính "quá hạn" của goal ở BE theo `TodayVn` (có thể là `DEMO_DATE`), nhưng `taskProgress.ts` FE tính "late" theo **giờ trình duyệt** (`new Date()`) | `GoalService.cs:715`; `frontend/src/features/cycles/taskProgress.ts:5` |

### 3.4 Kiểm thử trực tiếp đã thực hiện (GET) – xác nhận ma trận
| Tài khoản | Request | Kết quả |
|---|---|---|
| hoaian (EMP) | `/cycles`, `/employees`, `/users`, `/audit-logs`, `/reports/development`, `/employees/directory`, `/mentors/coverage`, `/cycles/{id}/results|progress` | 403 FORBIDDEN |
| hoaian | `/employees/{mình}` | 200; `/employees/{DEV8-021}` → 403 |
| hoaian | `/projects`, `/mentor-assignments`, `/goals`, `/development-plans`, `/assessment-tasks` | 200, phạm vi: 1 dự án, 1 assignment, 2 goal, 3 IDP, 3 task (đều Self) |
| hoaian | `/mentors` | **200 (15 hồ sơ)** — khác code |
| hoaian | `/reports/talent` (không truyền cycleId) | 400 (tham số `cycleId` bắt buộc bị bind trước khi vào Service nên chưa kiểm quyền) |
| sysadmin (build 08:08) | `/employees` 200; `/employees/{id}` **403** (code mới cho 200); `/employees/directory` 403 (code mới cho 200); `/users` 200; `/audit-logs` 200; `/cycles` 403; `/projects` 200 (0); `/goals` 200 (0); `/mentor-assignments` 200 (0); `/assessment-tasks` 200 (0) | |
| hrbp1 | `/users` 200; `/audit-logs` **403**; `/reports/development` **403**; `/employees/directory` 200; `/cycles/{Q3}/results` 200 | |
| head1 | `/users` 200; `/audit-logs` **403**; `/reports/development` 200; `/employees` 200 | |
| ducanh/quochuy | `/employees/{mentor của mình}` → 403 | Mentee không xem hồ sơ Mentor |
| haidang → quochuy (mentee), thanhcong → hoaian (mentee) | `/employees/{id}` & `/tracking` 200 | Mentor xem mentee |
| haidang → hoaian (không phải mentee) | 403 | |
| quynhtrang (PM) | `/projects` 200 (2 dự án), `/employees/{DEV8-021}` 403 | PM không xem hồ sơ Member |
| hrbp1/head1 | `/goals` 22, `/development-plans` 30 (HRBP), `/assessment-tasks` 508 | toàn org |

Số liệu phân bố kèm: goals 22 (InProgress 17, Completed 5), IDP 30 (Draft 8, Active 17, Completed 5).

---

## 4. Ghi chú về cách tổ hợp role hoạt động (theo code)

1. **Không có tầng "effective role"**: mỗi Service gọi `_currentUser.IsHrbp || IsHead || …` rồi mới kiểm quan hệ dữ liệu. Tổ hợp ⇒ OR.
2. **Chồng quyền nguy hiểm tiềm tàng (chỉ code)** [E]: HRBP+Head cùng một người có thể tạo kỳ, mở kỳ, … rồi duyệt kết quả người khác, nhưng không duyệt của mình. Không có "separation of duties" ngoài rule không-tự-duyệt.
3. **PM/TL/Mentor không thay đổi `RolesMask`**: không "đặc quyền" trong middleware; cờ `isCurrentX` chỉ phục vụ FE (menu) — BE tự suy ra từ dữ liệu ở từng endpoint.
4. **SysAdmin** nếu muốn xem nghiệp vụ (kỳ, kết quả, hồ sơ năng lực người khác) cần thêm cờ HRBP/Head; bản thân SysAdmin không đủ. Ngoại lệ mới (code, 09:15): SysAdmin xem danh sách/hồ sơ cơ bản nhân sự và là role DUY NHẤT ghi nhân sự + tài khoản (HRBP/Head chỉ xem).
