# ROLE_EMPLOYEE – Nhân viên thuần (Employee) – AS-IS

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). Phần Goals/Plans/Projects/Mentoring (§5.5–5.8, §5.11) đã cập nhật theo giao diện mới (bảng/bộ lọc `@/shared/list`).

> Phạm vi: hiện trạng của người dùng chỉ có bit `Employee` (`RolesMask = 1`), không có cờ PM/TL/Mentor (và, theo source mới, không Mentee). Tài khoản minh hoạ: `hoaian` (Nguyễn Hoài An – Kỹ sư Backend · Junior), `thihuong` (Lê Thị Hương – Kỹ sư kiểm thử · Middle).
> Tài liệu **tổng hợp** từ `02_ROLE_INVENTORY.md`, `03_NAVIGATION_INVENTORY.md`, `05_PERMISSION_DATA_SCOPE_MATRIX.md`, `screens/*.md`, `_evidence/*.md`, đồng thời kiểm chứng lại bằng code và API **GET** (ngày 2026-12-15; login là POST duy nhất). Không ghi dữ liệu, không sửa code.
> Ký hiệu: [A] hoạt động · [B] có trong code, không hiện trên UI · [C] UI có nhưng chưa chạy/lỗi · [D] có điều kiện · [E] chưa xác minh được.
> Đường dẫn ảnh tính từ `docs/system-audit/as-is/`. Mọi ảnh dẫn bên dưới đã `ls` xác nhận tồn tại trong `screenshots/hoaian/`, `screenshots/thihuong/`.

---

## 0. Phát hiện cần biết trước khi đọc

1. **Hai tài khoản demo "nhân viên thuần" thực chất đều đang là Mentee.** `hoaian` là Mentee của Vũ Thành Công, `thihuong` là Mentee của Nguyễn Đức Anh (`MEN.md` mục 3; `screenshots/thihuong/mentoring-ID__own.png`). Nên "nhân viên thuần" theo nghĩa sidebar chỉ đúng trên **bản API đang chạy** (build 08:08, chưa trả `isCurrentMentee`). Theo source working tree (`AuthService.cs:309`, `MainLayout.tsx:118,125`) cả hai sẽ có nhóm "PHỐI HỢP → Hướng dẫn (Mentoring)". [D]
2. **Ảnh chụp của nhiều màn danh sách ở trạng thái skeleton** (đang tải): `hoaian/goals.png`, `goals-ID__own.png`, `my-results.png`, `plans-ID__pool.png`, `tasks-participant-ID__pool.png`; `quangminh/projects.png`, `quangminh/tasks.png`. Nội dung số liệu trong tài liệu lấy từ API GET và code, không từ các ảnh này.
3. Dữ liệu hiện hành: Q1–Q3/2026 `Closed`, Q4/2026 `Draft` ⇒ **không có kỳ `Open`** ⇒ `pendingTasksCount = 0` cho mọi tài khoản; các nhánh "đang điền phiếu" chỉ xác minh bằng code [E].

---

## 1. Mục đích

Người dùng cơ sở của hệ thống "tự phục vụ": xem việc của mình, **tự đánh giá** (phiếu Self), theo dõi **mục tiêu phát triển (Goals)**, **kế hoạch phát triển (IDP)** do Mentor lập, và **xem kết quả đánh giá của chính mình** sau khi kỳ được công bố. Không có quyền quản trị, không chấm điểm người khác, không xem dữ liệu người khác (ngoại lệ: đồng đội cùng dự án – xem mục 5/PRJ).

## 2. Điều kiện phát sinh

| Điều kiện | Giá trị | Bằng chứng |
|---|---|---|
| `Users.RolesMask` | `= 1` (chỉ bit Employee; bit này **bắt buộc** với mọi tài khoản, CK DB `CK_Users_RolesMask`) | `Models/Enums.cs:3-11`; `AppDbContext.cs:115-118` |
| Không có bit HRBP(2) / BUHead(4) / SysAdmin(8) | ⇒ `people = false`, `audit = false` ⇒ vào nhánh sidebar "CÔNG VIỆC CÁ NHÂN" | `MainLayout.tsx:106` (`else if (!audit)`) |
| Cờ động (tính mỗi lần `/auth/login`, `/refresh`, `/me`) | `isCurrentPmOrTl=false` ⇒ không có mục "Dự án"; `isCurrentMentor=false`; `isCurrentMentee=false` ⇒ không có nhóm PHỐI HỢP | `AuthService.cs:276-322` |
| Cách gán | HRBP/SysAdmin/Head tạo tài khoản (`POST /employees/{id}/account`, `rolesMask` mặc định 1) | `EmployeeService.cs:600-642` |
| Dữ liệu thực | 55/60 nhân sự mask 1; chỉ **5** người là "Member thuần" (không Mentor/Mentee/PM/TL) – tên chưa liệt kê [E]; 48/58 active là Mentee | `02_ROLE_INVENTORY.md §1,§8.1` |

Số liệu `GET /auth/me` đã kiểm chứng lại hôm nay: `hoaian` `{isCurrentMentor:false, isCurrentPmOrTl:false, pending:0, total:3}`; `thihuong` tương tự `total:3` (đều là 3 phiếu **Self** Q1–Q3). Không có field `isCurrentMentee`. [A]

### 2.1 Cấp bậc (Grade) khác với role

| | Role (`RolesMask`) | Cấp bậc (`Employee.Grade`) / Chức danh (`Title`) |
|---|---|---|
| Lưu ở | `Users.RolesMask` (bit-flag) | `Employees.Grade` ≤30 ký tự, `Employees.Title` ≤100 ký tự – **chuỗi tự do**, không enum |
| Ai đổi | SysAdmin/Head (`PATCH /users/{id}/roles`) | HRBP (hồ sơ nhân sự) |
| Tác dụng | **Quyết định mọi quyền** (BE chặn ở Service) | **Chỉ hiển thị/lọc/thống kê** (phụ đề "Kỹ sư Backend · Junior" ở dashboard, cột trong danh sách, phân bố cấp bậc ở dashboard HRBP/Head). Không cấp quyền, không đổi template/trọng số/ngưỡng chấm |
| Ví dụ | hoaian = 1 (Employee) | hoaian = `Junior`, thihuong = `Middle`; `Lead` (thanhcong, haidang) vẫn là Employee mask 1; `Director` mới là 2 BU Head nhưng quyền do mask 5 chứ không do Grade |

Nhân viên **không có màn nào** để xem/sửa Grade của người khác; cấp bậc của mình xuất hiện ở: dashboard (phụ đề), tab "Thông tin nhân viên" (`/employees/<tôi>`), tiêu đề màn theo dõi năng lực. Danh mục Grade trong FE (`labels.ts:105-113`) không có `Intern`/`Director` dù dữ liệu có. (`02_ROLE_INVENTORY.md §2`). [A]

---

## 3. Phạm vi dữ liệu (điều kiện BE cụ thể)

| Dữ liệu | Điều kiện BE cho Employee thuần | Bằng chứng |
|---|---|---|
| Dashboard | Khối cá nhân luôn tính cho mọi role: task `EvaluatorId=me` Pending/Draft của kỳ `Open`; goal `EmployeeId=me` chưa Completed/Cancelled; kết quả của tôi ở kỳ `Published/Closed`; IDP của tôi `Draft/Active/NeedsAttention`. Không có khối số liệu tổ chức (chỉ khi `IsHrbp||IsHead`) | `ReportingService.cs:110-135,163` |
| Phiếu đánh giá | `GET /assessment-tasks/my-grouped`: `EvaluatorId == me`, loại `Superseded`. Người thuần chỉ có phiếu **Self** (evaluator = chính mình) nên 3 nhóm (Q1–Q3). `GET /assessment-tasks/my-cycles`: **mọi kỳ chưa hủy** (kể cả Draft, kỳ mình không tham gia) – chỉ để dựng bộ chọn Năm/Quý | `CycleService.cs:793-856`; `05 §17` |
| Chi tiết phiếu | `by-participant/{pid}`: chỉ phiếu của tôi, nếu không có → 403 `TASK_ACCESS_FORBIDDEN`. `GET /assessment-tasks/{id}`: chỉ người đánh giá hoặc HRBP/Head, còn lại 403 | `CycleService.cs:858-955` |
| Goals | `EmployeeId == me` **hoặc** `EmployeeId` ∈ mentee hiện tại của tôi. Employee thuần (không mentee) ⇒ chỉ của mình. `GET /goals/{id}`: owner / Mentor hiện tại / HRBP / Head, còn lại 403 | `GoalService.cs:44-66,93-94` |
| IDP | Như Goals (`IdpService.ListAsync`, `GetByIdAsync:97-98`). `eligible-results` = rỗng (không có mentee) | `IdpService.cs:24-101` |
| Kết quả | `GET /employees/{me}/tracking` (chính chủ): chỉ kỳ `Published`/`Closed`; BE xoá `rawBox`, điểm theo nguồn (PM/TL/Mentor/Head), phiếu chi tiết, lịch sử calibration. `GET /me/results` (cùng nguyên tắc) tồn tại nhưng **FE không dùng** [B] | `EmployeeService.cs:211-346,254-263`; `ResultService.cs:130-263` |
| Hồ sơ | Chỉ hồ sơ chính mình; người khác 403. (Mentor hiện tại của tôi, HRBP, Head xem được hồ sơ tôi) | `EmployeeService.cs:211-231` |
| Dự án | `GET /projects`, `/projects/{id}`: dự án mà tôi có **bất kỳ bản ghi `ProjectAssignment`** (mọi vai, đang/đã kết thúc/sắp tới); dự án khác 403. Trong dự án được xem: **toàn bộ** phân công của mọi người (kèm Allocation %) | `ProjectService.cs:43-49,84-88` |
| Mentoring | `/mentor-assignments`: chỉ phân công mà tôi là Mentor hoặc Mentee; `/mentor-assignments/{id}`: HRBP/Head/Mentor/Mentee của phân công đó, còn lại 403 | `MentoringService.cs:40-44,118-121` |
| Cấm hoàn toàn | `/employees` (danh bạ), `/employees/directory`, `/users`, `/audit-logs`, `/cycles*`, `/reports/talent`, `/reports/development`, `/mentors/coverage`, `/results/{id}` → 403 | `browser-observations.md` bảng "Đối chiếu API GET (hoaian)"; đã kiểm chứng lại `quangminh GET /cycles → 403` |
| `/mentors` | Bản API đang chạy trả **200 (15 hồ sơ Mentor)** cho nhân viên thường; code mới chặn 403 cho người không phải HRBP/Head (`MentorProfileService.cs:32-34`). FE không có màn gọi endpoint này cho nhân viên | `browser-observations.md`; `MEN.md` ghi chú 2 – [D] phụ thuộc build |

---

## 4. Sidebar (dạng cây) và route

Nguồn: `MainLayout.tsx:66-176`; ảnh thật `screenshots/hoaian/dashboard.png` (có đủ nhóm), `hoaian/mentoring.png`. Logo phụ "My Workspace"; nhãn vai trò dưới tên: "Nhân viên".

```
Tổng quan                         /                (luôn hiện)
CÔNG VIỆC CÁ NHÂN
 ├─ Nhiệm vụ đánh giá  (+badge)   /tasks           badge = pendingTasksCount (hiện = 0)
 ├─ Mục tiêu phát triển           /goals
 ├─ Kế hoạch phát triển           /plans
 └─ Kết quả cá nhân               /my/results
(PHỐI HỢP – KHÔNG có với nhân viên thuần theo định nghĩa;
   • "Dự án" /projects chỉ khi isCurrentPmOrTl
   • "Hướng dẫn (Mentoring)" /mentoring chỉ khi isCurrentMentor || isCurrentMentee)
```

Menu avatar (góc phải): "Hồ sơ cá nhân" (→ `/employees/<tôi>`), "Đổi mật khẩu" (popup), "English"/ngôn ngữ, "Đăng xuất". **Không có** "Tài khoản & Phân quyền" (chỉ HRBP/Head). Ảnh: `screenshots/hoaian/_account-menu.png`, `_modal-change-password.png`. [A]

Không có trên sidebar nhưng vào được: `/my/history` (chỉ nút "Xem lịch sử các kỳ" ở dashboard; khi ở route này sidebar sáng "Kết quả cá nhân"), `/goals/:id`, `/plans/:id`, `/tasks/participant/:id`, `/tasks/:id`, `/employees/<tôi>`, `/projects`, `/projects/:id`, `/mentoring`, `/mentoring/:id`. Route lạ `*` → redirect `/` (ảnh `hoaian/unknown-route-catchall.png`). [A]

---

## 5. DANH SÁCH TẤT CẢ màn Employee truy cập được

Với mỗi màn: tab / popup / chức năng (+điều kiện) / phạm vi / điều hướng / khác biệt role. Chi tiết gốc nằm ở `screens/<MODULE>.md`; ở đây chỉ nêu phần dành cho Employee thuần.

### 5.1 DSH-05 – Dashboard cá nhân (`/`) – `screens/DSH.md` §DSH-05 [A]
- Ảnh: `screenshots/hoaian/dashboard.png` (đã xem: có dữ liệu).
- Tab: không. Popup: không. Chức năng: chỉ xem + điều hướng.
- Bố cục: header "Xin chào, {tên}" + phụ đề "{chức danh} · {cấp bậc}" (ảnh: "Kỹ sư Backend · Junior"); nút "Mục tiêu phát triển" (→`/goals`), "Nhiệm vụ đánh giá" (→`/tasks`, kèm số khi `pending>0`); 4 thẻ: Phiếu đánh giá chờ nộp / Mục tiêu đang thực hiện / Kế hoạch phát triển (IDP) / Kết quả gần nhất; panel "Kết quả đánh giá gần nhất" (Ô 9-Box, Hiệu suất, Tiềm năng, nút "Kế hoạch phát triển (n)", link "Xem lịch sử các kỳ" → `/my/history`); panel "Mục tiêu phát triển hiện tại (n)" (tối đa 6, link `/goals/:id`); panel "Phiếu đánh giá sắp đến hạn" (tối đa 8; chỉ khi có; nút "Thực hiện" → `/tasks/:id`).
- Quan sát `hoaian` (ảnh): chờ nộp 0 "Đã hoàn thành tất cả"; 1 mục tiêu "Đúng tiến độ"; IDP 2; Ô 9 (Q3/2026, 4.00/4.00 "Ngôi sao kế cận"); mục tiêu "Code review & dẫn dắt buổi review kỹ thuật", hạn 20/12/2026.
- Phạm vi: bản thân (mục 3). Khác role: HRBP/Head/SysAdmin thấy dashboard khác; nhân viên/PM/TL/Mentor/Mentee **cùng giao diện**, không có widget riêng theo vai (DSH-OBS-19).
- Empty: không có kết quả → "Chưa có kỳ đánh giá nào được công bố cho bạn."; không có mục tiêu → "Bạn chưa có mục tiêu phát triển nào đang thực hiện."; không có phiếu chờ → ẩn panel phiếu.

### 5.2 TSK-01 – Nhiệm vụ đánh giá của tôi (`/tasks`) – `screens/TSK.md` [A]
- Chọn kỳ: Năm (select) + Q1–Q4 (segmented), quý lấy theo quý của `observationStart` (`period.ts`). Banner kỳ (thời gian đánh giá, hạn nộp, trạng thái kỳ).
- **TSK-01.T1 "Nhân sự cần đánh giá (n)"** (mặc định): 4 thẻ số, bộ lọc (tìm tên, vai trò đánh giá, trạng thái), bảng. **Với nhân viên thuần luôn rỗng** (không có phiếu không-Self): kỳ Draft → "Kỳ đánh giá chưa mở nên chưa có phiếu nào được giao cho bạn."; còn lại → "Bạn không có nhân sự nào cần đánh giá trong kỳ này." (`hoaian`: "T1 trống, T2 có 3 phiếu Q1–Q3 đã nộp").
- **TSK-01.T2 "Tự đánh giá (n)"**: mỗi phiếu Self một thẻ: "Phiếu tự đánh giá", pill trạng thái (Chưa thực hiện/Đang lưu nháp/Đã nộp/Đã hết hạn…), hạn nộp, đã nộp lúc; nút "Làm phiếu tự đánh giá" (Pending/Draft) hoặc "Xem phiếu". Bộ lọc không áp dụng cho tab này.
- Quý chưa có kỳ: Empty "Chưa có kỳ đánh giá Qn/yyyy."; Q4/2026 hiện ra từ `my-cycles` nhưng không có phiếu.
- Popup: không. Điều hướng: → `/tasks/participant/:participantId` (TSK-02). Khác role: giao diện giống PM/TL/Mentor/Head; chỉ khác nội dung phiếu. Ảnh: `hoaian/tasks.png` (skeleton).
- Lưu ý: tên nhóm của Employee thuần luôn chỉ là chính mình, không bao giờ có dòng người khác.

### 5.3 TSK-02 – Form tự đánh giá (`/tasks/participant/:participantId`) – `screens/TSK.md` [A]/[D]
- Ảnh thật: `hoaian/tasks-participant-ID__own.png` (Q3/2026, "Đã nộp 1/1 phiếu", chỉ đọc).
- Tab: một tab duy nhất "[Tự đánh giá] Tự đánh giá" + tag trạng thái. Bảng thông tin phiếu: Nguồn = Tự đánh giá; Vai trò = "Chung (Toàn kỳ)"; Giai đoạn quan sát (vd 01/07–30/09/2026, 92 ngày); Allocation/ngày quy đổi.
- Nội dung nhập: "Nội dung tự đánh giá (Bắt buộc)" (≤4000 ký tự) + "Liên kết minh chứng HTTPS" (mỗi dòng 1 URL). **Phiếu Self không có tiêu chí điểm, trọng số 0** (`DefaultTemplates.cs`), không tham gia điểm kết quả.
- Chức năng: "Lưu nháp" (→`Draft`), "Nộp phiếu này" (confirm modal TSK-02.M1: "Xác nhận nộp phiếu đánh giá này? Sau khi nộp, bạn sẽ không thể chỉnh sửa…"). Điều kiện BE (`EnsureEvaluatorCanWriteTask`, `CycleService.cs:1366-1380`): evaluator = tôi **và** kỳ `Open` **và** hôm nay ∈ [`SubmissionStart`, `SubmissionEnd`) **và** phiếu `Pending/Draft`; điều kiện nộp: đã có response + `Comment` không rỗng; link phải HTTPS. [D] – **toàn bộ dữ liệu hiện chỉ ở trạng thái chỉ-đọc** (không kỳ Open), nên các nút Lưu/Nộp chưa từng hiển thị trong quan sát [E].
- Khi `canEdit=false` (kỳ không Open / ngoài cửa sổ / đã Submitted/Expired/Waived): textarea disabled, nút Lưu/Nộp ẩn, **không có thông báo lý do** (TSK-OBS-8). Kỳ `Closed` vẫn hiện nội dung đã nộp (ảnh).
- Người khác: mở participant của người khác → BE 403 `TASK_ACCESS_FORBIDDEN` (kiểm chứng `hoaian`); ảnh `hoaian/tasks-participant-ID__pool.png` là skeleton nên hiển thị FE của lỗi [E].
- Điều hướng: breadcrumb/nút "Nhiệm vụ đánh giá" → `/tasks`; không có link sang hồ sơ/dự án/kết quả.

### 5.4 TSK-03 – `/tasks/:id` (route "legacy") – [A]
- Vào duy nhất bằng link "Thực hiện" ở panel dashboard hoặc gõ URL. Với phiếu của tôi hiển thị y hệt TSK-02 (tab mở sẵn đúng phiếu). Phiếu người khác → 403 (ảnh/ghi nhận `hoaian`: `403 GET /api/v1/assessment-tasks/:id`; khối lỗi "Không thể tải phiếu… hoặc bạn không có quyền truy cập") – `TSK.md` TSK-03.

### 5.5 GOL-01 – Mục tiêu phát triển (`/goals`) – `screens/GOL.md` [A]/[D]
- Ảnh: `hoaian/goals.png` (skeleton; tab hiện "(0)" là do chưa tải xong – API thực `hoaian` = 2 mục tiêu), modal `hoaian/goals__modal-tao-muc-tieu.png`, tab `goals__tab-muc-tieu-cua-toi-0.png`, `goals__tab-muc-tieu-duoc-giao-0.png`.
- Tab: **T1 "Mục tiêu của tôi (n)"** (mặc định; `employeeId = tôi`, dù ai tạo – 22/22 mục tiêu demo do Mentor tạo); **T2 "Mục tiêu được giao (n)"** (mục tiêu của người khác trong phạm vi BE ⇒ **luôn rỗng** với người không có mentee: "Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách."). URL đổi `?tab=assigned` khi sang T2.
- Bộ lọc: tìm (tên mục tiêu/năng lực), Trạng thái, Loại năng lực, Mức mục tiêu, công tắc "Chỉ quá hạn", "Đặt lại". Trạng thái "Quá hạn" **thay** nhãn trạng thái thật (GOL-01-OBS-4). Cột: STT | Mục tiêu (= "hoạt động thực hành") | Năng lực | Hạn | Tiến độ | Trạng thái | Thao tác "Xem chi tiết" (không có cột "Mức độ" dù vẫn có bộ lọc "Mức mục tiêu"; phân trang client, có chọn số dòng).
- **GOL-01.M1 "Tạo mục tiêu phát triển (Nháp)"** (nút "Tạo mục tiêu", hiện cho mọi role): select "Nhân sự sở hữu" chỉ có "Bản thân" (không có mentee); trường: Loại năng lực, Năng lực, Mức hiện tại, Mức mục tiêu (phải cao hơn), Hoạt động thực hành (≤200), Mô tả (≤2000), Tiêu chí hoàn thành (≤2000), Ngày bắt đầu, Hạn. BE: chủ sở hữu hoặc Mentor hiện tại mới tạo; nhân sự `Active`. Kết quả: mục tiêu `Draft`, ở lại danh sách. [A] (ghi: chưa chạy POST [E]).
- Phạm vi: `GoalService.cs:44-66` (mục 3). Quan sát: `hoaian` 2, `thihuong` 1.
- Khác role: Mentor có T2 (mentee); HRBP/Head không có menu nhưng thấy toàn bộ 22 mục tiêu.

### 5.6 GOL-02 – Chi tiết mục tiêu (`/goals/:id`) – [A]/[D]
- Ảnh: `hoaian/goals-ID__own.png` (skeleton); đầy đủ 3 tab ở `thihuong/goals-ID__own__tab-tong-quan.png`, `…__tab-tien-do-minh-chung.png`, `…__tab-phan-hoi.png`.
- Tab: **T1 Tổng quan** (Steps 5 bước Bản nháp→Chờ xác nhận→Đang thực hiện→Chờ nghiệm thu→Hoàn thành/Đã hủy + mô tả, tiêu chí, lý do trả về/hủy); **T2 Tiến độ & minh chứng**; **T3 Phản hồi** (chỉ khi có ≥1 phản hồi, chủ sở hữu được xem).
- Chức năng của **chủ sở hữu** (Employee): 
  | Chức năng | Điều kiện BE | Ghi chú |
  |---|---|---|
  | Gửi xác nhận (`Draft→Pending`) | là **người tạo** + nhân sự có Mentor hiện tại (`NO_ACTIVE_MENTOR`) | Employee không có Mentor ⇒ không gửi được [D] |
  | Xác nhận / Trả về (`Pending`) | bên đối ứng của người tạo: nếu **Mentor** tạo thì chủ sở hữu xác nhận/trả về (có lý do – popup GOL-02.M1) | Employee xác nhận mục tiêu do Mentor lập |
  | Cập nhật tiến độ (form M2) | `InProgress` và `EmployeeId=me`; 0–100, ghi chú bắt buộc | |
  | Thêm minh chứng link/text (M3) | `InProgress`, chủ sở hữu; link HTTPS tuyệt đối | |
  | Tải tệp minh chứng (M4) | `InProgress`, chủ sở hữu; PDF/PNG/JPEG ≤10MB, kiểm magic bytes | chưa có dữ liệu File [E] |
  | Gửi nghiệm thu (`InProgress→InReview`) | `Progress=100` và ≥1 minh chứng và có Mentor | nút disable không giải thích (GOL-02-OBS-2) |
  | Tải xuống tệp | chủ sở hữu/Mentor/Head | |
  Không làm được: Hoàn thành/Yêu cầu sửa/Hủy (chỉ **Mentor hiện tại**); sửa bản nháp [B] (BE `PATCH` có, FE không).
- Phạm vi: mục tiêu của tôi; mục tiêu người khác 403 (ví dụ `thihuong` xem mục tiêu của An → 403).

### 5.7 IDP-01 – Kế hoạch phát triển (`/plans`) – `screens/IDP.md` [A]
- Ảnh: `hoaian/plans.png` (giao diện cũ [E]). **Không thấy thanh tab** (tab "Kế hoạch của nhân sự/của tôi" chỉ có với Mentor hiện tại/HRBP/Head). Bộ lọc: tìm, Năm, Kỳ đánh giá (Q1–Q4/Tất cả), Trạng thái IDP, và "Bộ lọc nâng cao" → Ô 9-Box (không còn `PeriodSwitcher`). Cột: Kế hoạch phát triển | Mentor | Tiến độ | Hạn | Trạng thái | Thao tác (mắt); không còn cột Ô 9-Box.
- Nút "Tạo IDP từ kết quả đã công bố": **ẩn** với Employee thuần (chỉ hiện khi `eligible-results` ≥1, tức là Mentor hiện tại có mentee chưa có IDP) ⇒ Employee **không tạo/sửa/hủy IDP** [A]; BE `PATCH/cancel` của Mentor cũng không có UI [B].
- Phạm vi: IDP của tôi. Quan sát: `hoaian` 3 IDP (Active 1, Draft 1, Completed 1); `thihuong`/`quangminh` 1–2.

### 5.8 IDP-02 – Chi tiết IDP (`/plans/:id`) – [A]/[D]
- Ảnh: `hoaian/plans-ID__own.png`, `thihuong/plans-ID__own.png`. Không tab; popup **IDP-02.M1** "Xác nhận kích hoạt kế hoạch IDP?".
- Chức năng của **chủ IDP**: "Xác nhận & Kích hoạt IDP" (chỉ `Draft` và `isOwner`; BE: ≥1 hạng mục, transaction Serializable) ⇒ **tự sinh một Goal `InProgress` cho mỗi hạng mục** (CreatedBy = Mentor); "Xác nhận hạng mục thay thế" (chỉ khi IDP `NeedsAttention` có hạng mục `IsReplacement` chưa xác nhận) [D]. Không có nút "Từ chối/Yêu cầu sửa IDP" (IDP-02-OBS-1).
- Người khác: `GET /development-plans/{id}` → 403 (browser-observations: `plans-ID__pool` 403 API, FE hiển thị [E]).

### 5.9 RES-06 / EMP-02 – Kết quả cá nhân (`/my/results`) và Hồ sơ (`/employees/<tôi>`) – `screens/RES.md` RES-06; `screens/EMP.md` EMP-02/03 [A]
- Ảnh: `hoaian/my-results.png` (skeleton), `hoaian/employees-ID__self.png`. Ví dụ có dữ liệu của cùng component: `haidang/my-history__tab-lich-su-nang-luc-3.png`, `haidang/my-history__tab-ket-qua-danh-gia.png`, `…tab-thong-tin-nhan-vien.png`, `…tab-phat-trien-ca-nhan-2.png`, `…tab-du-an-mentoring-9.png`.
- **Cùng một component `EmployeeTrackingView`** cho 3 lối vào: `/my/results` (tab mặc định `results`), `/employees/<tôi>` (menu avatar "Hồ sơ cá nhân", tab mặc định `results`), `/my/history` (tab mặc định `history`). Header: "← Tổng quan", breadcrumb "Theo dõi năng lực cá nhân", tên + mã, "{chức danh} · {cấp bậc}", pill trạng thái, "Phân bổ: x% (n dự án)", "Cần xác nhận Allocation" (nếu có).
- Tab (mã `EMP-02.T1…T5`):
  - **T1 Thông tin nhân viên**: Thông tin cơ bản (mã, tên, email, chức danh, **cấp bậc**, ngày vào, trạng thái, phân bổ, Mentor hiện tại hoặc "Chưa có", dự án đang tham gia dạng tag link) + Kỹ năng & chứng chỉ (dữ liệu demo 100% rỗng ⇒ "Chưa cập nhật"). Chỉ đọc – nhân viên **không tự sửa hồ sơ/kỹ năng** (không có UI; HRBP nhập).
  - **T2 Kết quả đánh giá** (mặc định ở `/my/results` và `/employees/<tôi>`): bộ chọn kỳ (chỉ kỳ có kết quả thấy được), tag trạng thái, link "Xem IDP liên kết"; thẻ "Kết quả tổng hợp" (Hiệu suất/5, Tiềm năng/5, Ô 9-Box + tên), "Nhận xét tổng hợp", "Gợi ý phát triển (IDP)", ma trận 9-Box 3×3, bảng "Chi tiết theo Dự án, Vai trò & Giai đoạn" (cột điểm PM/TL/Head **không có** với chính chủ).
  - **T3 Lịch sử năng lực (n)**: biểu đồ đường Hiệu suất/Tiềm năng + bảng Kỳ | Hiệu suất | Tiềm năng | Ô 9-Box | Nhận xét. Rỗng: "Chưa có lịch sử kỳ đánh giá đã công bố."
  - **T4 Phát triển cá nhân (n)**: bảng IDP + bảng Goals (link `/plans/:id`, `/goals/:id`).
  - **T5 Dự án & Mentoring (n)**: timeline dự án/Allocation (cả đã kết thúc) + timeline Mentoring ("Được hướng dẫn bởi Y" cho Mentee).
- Popup: không (modal phê duyệt chỉ của Head – không hiện cho chính chủ).
- Phạm vi: bản thân (BE `GetTrackingAsync`).
- **Điều kiện xem kết quả (kiểm chứng)**: chính chủ chỉ thấy kỳ `Published`/`Closed` (`EmployeeService.cs:254-263`; `ResultService.cs`). Kỳ `Reviewing`/`Approved` **không xuất hiện** (không có chỉ báo "đang rà soát", RES-OBS-21); kỳ `Draft/Open` chưa có kết quả. Hiện 3 kỳ Q1–Q3 `Closed` ⇒ `hoaian`: Q3 Ô 9 (4.00/4.00), Q2 Ô 5 (3/3), Q1 Ô 1 (2/2); `thihuong`: `/me/results` trả 3 bản ghi (đã kiểm chứng hôm nay). Điểm theo nguồn, độ phủ, phiếu của PM/TL/Mentor/Head, lịch sử calibration và ô gốc `rawBox` **bị BE xoá** nên nhân viên không biết kết quả có bị Head hiệu chỉnh (RES-OBS-29) và không biết ai chấm (TSK-OBS-17). Lý do "Chưa đủ dữ liệu" **vẫn hiển thị** kèm số ngày/độ phủ (RES-OBS-17).
- Empty: "Chưa có kết quả đánh giá nào khả dụng cho nhân sự này." (T2); các tab khác có câu rỗng riêng (gợi ý "IDP chỉ tạo được… bởi Mentor hiện tại").
- Khác role: HRBP/Head xem **người khác** thêm kỳ Reviewing/Approved + toàn bộ điểm nguồn; Mentor hiện tại xem hồ sơ mentee (không có link UI).

### 5.10 HIS-01 – Lịch sử cá nhân (`/my/history`) – `screens/HIS_RPT.md` [A]/[D]
- Không có mục sidebar; **chỉ vào** từ link "Xem lịch sử các kỳ" ở panel "Kết quả đánh giá gần nhất" của dashboard (panel chỉ hiện khi có kết quả đã công bố) hoặc gõ URL. Cùng `EmployeeTrackingView` với 5 tab, mở sẵn T3 "Lịch sử năng lực". Ảnh: `hoaian/my-history.png`; có dữ liệu: `haidang/my-history__tab-lich-su-nang-luc-3.png` (đã xem: biểu đồ + bảng 3 kỳ). Sidebar sáng "Kết quả cá nhân". Dữ liệu: 3 kỳ cho cả `hoaian`/`thihuong`.
- `GET /me/history` tồn tại nhưng FE không gọi [B].

### 5.11 Các màn truy cập qua URL/ngữ cảnh (không có mục sidebar cho nhân viên thuần)

| Màn | Điều kiện thực tế | Nội dung cho Employee | Ảnh |
|---|---|---|---|
| **PRJ-02** `/projects` (không menu vì `!isCurrentPmOrTl`) | FE không guard; BE trả mọi dự án tôi có assignment | Tiêu đề "Dự án của tôi – các dự án bạn đảm nhiệm vai trò PM hoặc TL" **nhưng** bảng gồm cả dự án làm Member và đã kết thúc (PRJ-OBS-10/11). Bảng: Dự án | PM | TL | Nhân sự | Bắt đầu | Kết thúc | Trạng thái | Thao tác (không còn cột "Mã DA"). Lọc: tìm, Trạng thái (2 giá trị), Loại (lọc FE trên trang đã tải). `hoaian` thấy 1 (ERP), `thihuong` 2 (BNK, ERP). Chỉ xem | `hoaian/projects.png` (skeleton) |
| **PRJ-03** `/projects/:id` | Dự án có assignment của tôi → 200; dự án khác → 403 ForbiddenPage | 2 tab: **Tổng quan** (mã, loại, trạng thái, PM/TL hiện tại, BU Head, thời gian) và **Phân bổ nhân sự** (15 dòng ERP: nhân sự + chức danh, vai trò, **Allocation % của mọi người**, từ ngày, đến ngày, hiệu lực; lý do kết thúc chỉ là tooltip). Không có nút ghi (chỉ HRBP + dự án Active); link hồ sơ chỉ cho chính mình | `hoaian/projects-ID__own.png`, `…__tab-tong-quan.png`, `…__tab-phan-bo-nhan-su.png` (đã xem: có dữ liệu); 403: `hoaian/projects-ID__pool.png` |
| **MEN-02** `/mentoring` | Không menu (theo cờ). FE vẫn mở; Employee không phải HRBP/Head ⇒ `MyMentoringPage` | Khung rỗng "Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn. HRBP sẽ phân công khi có nhu cầu." (ảnh thật). Nếu là Mentee (và build mới trả cờ): nội dung "Người hướng dẫn của tôi" (thông tin Mentor, mục tiêu, góp ý, Mentor trước đây; không hiện thanh tab vì chỉ có 1 tab) | `hoaian/mentoring.png`, `thihuong/mentoring.png` |
| **MEN-03** `/mentoring/:id` | Chỉ phân công mà tôi là Mentee (hoặc Mentor); khác → 403 | 4 tab: Tổng quan năng lực / Kết quả đánh giá / Kế hoạch & mục tiêu (mỗi dòng có nút "Xem chi tiết") / Lịch sử hướng dẫn (Mentee xem được feedback của Mentor; **không viết** được). | `thihuong/mentoring-ID__own.png` (đã xem), `…__tab-ke-hoach-muc-tieu.png`, `…__tab-ket-qua-danh-gia.png`, `…__tab-lich-su-huong-dan.png`, `…__tab-tong-quan-nang-luc.png`; 403: `hoaian/mentoring-ID__pool.png` |
| **NAV-01.M1** Đổi mật khẩu | Mọi tài khoản (menu avatar) | Popup: Mật khẩu hiện tại, Mật khẩu mới; Hủy/Cập nhật | `hoaian/_modal-change-password.png` |
| **AUTH-02** Đổi mật khẩu bắt buộc | `mustChangePassword=true` ⇒ mọi route redirect `/login` | `AUTH_NAV.md` | – |

> Employee thuần **không có menu** vào PRJ-02/MEN-02 nhưng vẫn mở được bằng URL (PRJ-OBS-11, MEN-OBS-11).

---

## 6. Màn không vào được (FE chặn vs BE chặn)

| Route | FE | BE | Kết quả quan sát | Ảnh |
|---|---|---|---|---|
| `/employees` | `ProtectedRoute access="people"` → `ForbiddenPage` | `GET /employees*` 403 | 403 page "403 — Không có quyền truy cập" + nút "Về trang tổng quan" | `hoaian/employees.png` |
| `/accounts` | `access="accounts"` (S‖H‖D) | `/users` 403 | ForbiddenPage | `hoaian/accounts.png` |
| `/audit-logs` | `access="audit"` (SysAdmin) | `/audit-logs` 403 | ForbiddenPage | `hoaian/audit-logs.png` |
| `/cycles`, `/cycles/:id/setup\|progress\|results\|nine-box` | `access="people"` | `/cycles*` 403 | ForbiddenPage | `hoaian/cycles.png`, `cycles-q3-*.png` |
| `/results/:id/review` | `access="people"` | `GET /results/{id}` 403 | ForbiddenPage | `hoaian/results-ID-review__pool.png` |
| `/reports` | `access="people"` | `/reports/talent`, `/reports/development` 403 | ForbiddenPage | `hoaian/reports.png` |
| `/employees/<người khác>` | **không guard** (`App.tsx:53`) | `GET /employees/{id}/tracking` 403 | FE hiển thị trang 403 (ảnh) | `hoaian/employees-ID__other.png` |
| `/projects/<không có assignment>` | không guard | 403 `Forbidden` | ForbiddenPage | `hoaian/projects-ID__pool.png` |
| `/mentoring/<không liên quan>` | không guard | 403 | ForbiddenPage | `hoaian/mentoring-ID__pool.png` |
| `/tasks/:id`, `/tasks/participant/:pid` của người khác | không guard | 403 `TASK_ACCESS_FORBIDDEN` | Khối lỗi (theo code); ảnh là skeleton [E] | `hoaian/tasks-ID__pool.png`, `tasks-participant-ID__pool.png` |
| `/plans/:id`, `/goals/:id` của người khác | không guard | 403 | tương tự [E] | `hoaian/plans-ID__pool.png` (skeleton) |
| URL lạ `*` | `Navigate to="/"` | – | redirect Dashboard | `hoaian/unknown-route-catchall.png` |

Điểm khác nhau FE vs BE: các route **không có `ProtectedRoute`** (employees/:id, projects*, mentoring*, goals*, plans*, tasks*, my/*) hoàn toàn dựa vào BE; các route `people/accounts/audit` bị chặn ở **cả hai** lớp.

---

## 7. Giới hạn quyền (tổng hợp)

- Không xem/sửa nhân sự khác; không danh bạ, không tài khoản, không audit, không kỳ đánh giá, không 9-Box, không báo cáo.
- Không chấm điểm bất kỳ ai (không có phiếu PM/TL/Mentor/Head). Chỉ có phiếu **Self**: không tiêu chí, không ảnh hưởng điểm (`ScoringCalculator`: Self không tham gia điểm).
- Không thấy ai đánh giá mình, điểm từng nguồn, ô gốc/lịch sử hiệu chỉnh (BE trả null); không xem kết quả khi kỳ chưa `Published/Closed`.
- Không tạo IDP; không xác nhận/hoàn thành/hủy mục tiêu (Mentor); không sửa bản nháp mục tiêu trên UI [B].
- Không quản lý dự án/phân công (chỉ HRBP); chỉ đọc dự án mình thuộc.
- Không xuất dữ liệu (không có chức năng xuất cá nhân – RES "Xuất dữ liệu").
- Không phản hồi/đánh giá Mentor (MEN-OBS-14).

## 8. Quan hệ với role khác

| Role | Quan hệ với Employee thuần |
|---|---|
| HRBP | Tạo tài khoản/hồ sơ, phân công dự án & Mentor, mở/công bố kỳ; xem kết quả **mọi kỳ ≥ Reviewing** và điểm chi tiết của tôi |
| BU Head | Rà soát/hiệu chỉnh/phê duyệt kết quả của tôi (nhân viên không thấy dấu vết hiệu chỉnh); xem toàn bộ dữ liệu của tôi |
| PM / TL | Chấm tôi khi tôi là Member (PM + TL) – tôi không thấy nội dung; xem cùng dự án với tôi (cùng danh sách phân công) |
| Mentor hiện tại | Lập IDP/Goals cho tôi, nghiệm thu mục tiêu, viết feedback, điền phiếu Mentor; xem hồ sơ/kết quả đã công bố của tôi (BE 200) |
| SysAdmin | Quản trị tài khoản (reset mật khẩu…), không xem dữ liệu nghiệp vụ của tôi |

## 9. Tổ hợp vai trò

- **Employee + PM/TL** → xem `ROLE_PM_TL.md` (thêm "PHỐI HỢP → Dự án").
- **Employee + Mentor/Mentee** → thêm "PHỐI HỢP → Hướng dẫn (Mentoring)"; Mentor thêm tab T2 "Mục tiêu được giao", tạo IDP/Goals cho mentee. Mentor+Mentee chỉ **một** mục menu (`03/sidebar T10`).
- **Employee + HRBP/BUHead** (mask 3/5/7…): mất nhóm "CÔNG VIỆC CÁ NHÂN" (nhánh `people`); Goals/Plans/Kết quả cá nhân không có menu (chỉ URL/hồ sơ); PHỐI HỢP **không** xuất hiện dù là PM/TL/Mentor; riêng "Nhiệm vụ đánh giá" thuộc nhóm "CÁ NHÂN" khi có phiếu/Head. Dashboard là của Head hoặc HRBP, không còn dashboard cá nhân. (`sidebar-by-role.md` T11–T12; chưa có tài khoản demo [E].)
- **Employee + SysAdmin** (mask 9): vào nhánh `audit`, không có Goals/Plans/Kết quả cá nhân/Dự án/Mentoring trên sidebar; vẫn xem được `/employees/<mình>`.

---

## 10. Quan sát UI/UX (mã OBS)

Mã gốc đã có (dẫn nguyên): DSH-OBS-19/20/21/22/23 (dashboard lặp lối vào, không widget theo vai, mentee không thấy mentor); TSK-OBS-1/3/4/8/9/12/14/17 (trạng thái "Đã hoàn thành", form khoá im lặng, phải nộp từng phiếu, không có màn "ai đánh giá tôi"); GOL-01-OBS-1/4/5/6/7 (chỉ tải 20 bản ghi; "Quá hạn" thay nhãn trạng thái; nhãn "Nháp" vs "Bản nháp"; tên mục tiêu khác giữa danh sách/chi tiết; không thấy người tạo), GOL-02-OBS-2/3/5/8; IDP-01-OBS-4/7/9, IDP-02-OBS-1/7; RES-OBS-17/18/21/29; HIS-01-OBS-1/2/3; EMP-OBS-12/13/18/21; PRJ-OBS-10/11/15; MEN-OBS-11/14.

Mới ghi nhận khi tổng hợp role Employee:
- **ROLE-EMP-OBS-1**: "Nhân viên thuần" trong demo (hoaian, thihuong) thực ra là Mentee; hành vi sidebar phụ thuộc build API (thiếu `isCurrentMentee`): nhân viên có Mentor nhưng không có menu Mentoring, vào `/mentoring` thấy câu "chưa có người hướng dẫn" (sai thực tế). Ảnh `hoaian/mentoring.png` vs dữ liệu `hoaian` Mentee của Công.
- **ROLE-EMP-OBS-2**: Ở mọi ảnh của `hoaian`, mục "Nhiệm vụ đánh giá" có chấm xanh dù `pendingTasksCount = 0`; code `Badge count={caps.pendingTasksCount}` (`MainLayout.tsx:70`) không có `dot`. Nguyên nhân hiển thị chấm chưa rõ [E].
- **ROLE-EMP-OBS-3**: Nhân viên thuần có 3 đường vào cho dữ liệu của mình (Hồ sơ cá nhân, Kết quả cá nhân, Lịch sử) cùng một component 5 tab; "Lịch sử" không có menu.
- **ROLE-EMP-OBS-4**: Nhân viên xem được Allocation % và lịch sử vai trò của mọi đồng nghiệp trong dự án mình (BE không lọc) – dữ liệu ngoài phạm vi cá nhân (PRJ-OBS-15).
- **ROLE-EMP-OBS-5**: Cấp bậc (Grade) là chuỗi tự do; danh mục FE khác dữ liệu (không Intern/Director) – nhân viên chỉ thấy văn bản, không ảnh hưởng quyền.
- **ROLE-EMP-OBS-6**: Bản API đang chạy trả `/mentors` (15 hồ sơ) cho nhân viên thường trong khi code mới chặn; FE không dùng cho nhân viên.
- **ROLE-EMP-OBS-7**: Ảnh crawl của nhiều màn danh sách ở trạng thái skeleton nên không phản ánh empty-state/dữ liệu thật.

## 11. Chưa xác minh [E]

1. Điền/lưu nháp/nộp phiếu Self khi kỳ `Open` (không có kỳ Open; cấm ghi). Đếm ngược hạn nộp, badge số phiếu chờ.
2. Hiển thị FE khi mở URL người khác cho `/tasks/*`, `/plans/:id`, `/goals/:id` (ảnh là skeleton; BE 403 đã xác nhận).
3. Mọi thao tác ghi Goals (tạo/gửi/xác nhận/cập nhật tiến độ/minh chứng/upload/nghiệm thu) và kích hoạt IDP – chỉ đọc code; dữ liệu demo chỉ có Goals `InProgress/Completed`, IDP `Draft/Active/Completed`.
4. Hành vi sidebar/trang Mentoring khi chạy build BE mới (`isCurrentMentee`, `my-mentees`).
5. Danh tính 5 "Member thuần" thật sự không Mentee/Mentor để đối chiếu (chưa quét).
6. Nguyên nhân chấm xanh trên "Nhiệm vụ đánh giá" khi pending=0.
7. Hiển thị kết quả cá nhân khi kỳ Reviewing/Approved (không có dữ liệu): theo code nhân viên không thấy gì.
