# 02 – Kiểm kê vai trò (AS-IS): role hệ thống, cấp bậc, vai trò dự án, Mentor/Mentee, vai trò trong đánh giá

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). Thay đổi chính: BE `EmployeeService` nay chỉ **SysAdmin** được thêm/sửa/vô hiệu/kích hoạt nhân sự, cấp tài khoản, đổi role, reset mật khẩu; HRBP/Head chỉ **xem** `/employees` và `/accounts`. Chi tiết: `_evidence/reconcile-log-D.md`.

> Chỉ ghi **hiện trạng** theo code `backend/src/TalentHub.API` (working tree) và dữ liệu demo đọc qua API GET. Không đề xuất.
> Ký hiệu: [A] hoạt động · [B] có trong code, không hiện trên UI · [C] UI có, BE chưa chạy · [D] có điều kiện · [E] chưa xác minh/chỉ khẳng định bằng đọc code.
> Chi tiết endpoint: `_evidence/backend-endpoint-inventory.md`. Ma trận quyền: `05_PERMISSION_DATA_SCOPE_MATRIX.md`. Trạng thái: `07_STATUS_LIFECYCLE.md`.

## 0. Bức tranh tổng thể: có **5 lớp** "vai trò" độc lập

| Lớp | Lưu ở đâu | Do ai/gì gán | Ảnh hưởng gì |
|---|---|---|---|
| L1. **Role hệ thống** `RolesMask` (Employee/HRBP/BUHead/SysAdmin) | `Users.RolesMask` (bit-flag) | **Chỉ SysAdmin** (tạo tài khoản, đổi role, reset mật khẩu) | **Toàn bộ quyền chức năng** (BE chặn ở Service) |
| L2. **Cấp bậc nhân sự** (`Grade`, `Title`) | `Employees.Grade/Title` (chuỗi tự do) | **Chỉ SysAdmin** (thêm/sửa hồ sơ nhân sự) | **Chỉ hiển thị/lọc/thống kê**; không dùng để cấp quyền |
| L3. **Vai trò dự án** PM/TL/Member (+ % allocation, theo thời gian) và **BU Head phụ trách dự án** | `ProjectAssignments`, `ProjectHeadAssignments` | HRBP | Quyết định **ai đánh giá ai** khi mở kỳ; quyền xem dự án; cờ `isCurrentPmOrTl` |
| L4. **Mentor/Mentee** | `MentorProfiles` (đăng ký Mentor), `MentorAssignments` (theo thời gian) | HRBP | Quyền xem hồ sơ/goal/IDP của mentee, tạo goal/IDP, nghiệm thu goal; sinh phiếu Mentor; cờ `isCurrentMentor/Mentee` |
| L5. **Vai trò phát sinh trong một kỳ đánh giá** (nguồn `AssessmentSource`: PM/TL/Mentor/Head/Self; tư cách `CycleParticipant`) | `AssessmentTasks.Source/EvaluatorId/EvaluateeRole`, `CycleParticipants` | Hệ thống sinh khi **Open** kỳ (chụp snapshot) | Ai được điền phiếu nào |

Điểm then chốt (code): **không có role "PM", "TL", "Mentor", "Mentee" trong `RolesMask`**. Các vai này chỉ tồn tại dưới dạng **quan hệ dữ liệu theo thời gian** (L3, L4), được "suy ra" ở thời điểm gọi API (cờ `capabilities`) hoặc ở thời điểm mở kỳ (L5). `Models/Enums.cs:3-11`.

---

## 1. (a) Role hệ thống `RolesMask`

`Models/Enums.cs:3-11`: `Employee=1, HRBP=2, BUHead=4, SysAdmin=8` (cờ bit, `[Flags]`).

| Thuộc tính | Hiện trạng | Bằng chứng |
|---|---|---|
| Ràng buộc DB | `RolesMask` ∈ [1,15] **và luôn có bit 1** (Employee) | `AppDbContext.cs:115-118` (`CK_Users_RolesMask`) |
| Một người nhiều role? | **Có thể về mặt dữ liệu & code** (mask 1,3,5,7,9,11,13,15). Không có ràng buộc loại trừ lẫn nhau. | `EmployeeService.cs:745-749` |
| Dữ liệu seed demo | Mỗi người chỉ **Employee + tối đa 1 cờ**: idx0=SysAdmin (mask 9), idx1–2=BUHead (mask 5), idx3–4=HRBP (mask 3), còn lại = 1 | `Data/Demo2026Organisation.cs` (khối `RolesMask = ...`) |
| Dữ liệu API đang chạy | 60 nhân sự đều có tài khoản: mask 9 ×1 (sysadmin), 5 ×2 (head1, head2), 3 ×2 (hrbp1, hrbp2), 1 ×55 (trong đó 2 tài khoản `active=false`: DEV8-043, DEV8-044). **Không có ai mang ≥2 cờ đặc quyền** → hành vi tổ hợp (HRBP+Head…) chỉ xác nhận bằng đọc code [E] | `GET /employees` (hrbp1) |
| Cách gán | (1) Tạo tài khoản `POST /employees/{id}/account` (**chỉ SysAdmin**, `EmployeeService.cs:602`; `rolesMask` tuỳ chọn, mặc định 1; nhân sự phải Active và chưa có tài khoản). (2) Đổi role `PATCH /users/{id}/roles` (**chỉ SysAdmin**, `:646`; HRBP/Head nhận 403 `SYSADMIN_REQUIRED`). Các nhánh "HRBP không cấp BUHead/SysAdmin" (`:619-623`, `:658`) còn trong code nhưng không bao giờ đạt tới vì cổng SysAdmin đứng trước. | `EmployeeService.cs:600-642,644-689` |
| Bảo vệ "người cuối" | Không thu hồi SysAdmin cuối (`LAST_SYSADMIN_PROTECTED`); không thu hồi BUHead cuối; không vô hiệu hoá BU Head cuối (`LAST_HEAD_PROTECTED`). Không có bảo vệ "không vô hiệu hoá SysAdmin cuối" [E: chỉ đọc code]. | `EmployeeService.cs:660-678,472-478` |
| Hiệu lực | Ngay lập tức: `TokenVersion+1` + middleware đọc lại `roles_mask` mỗi request | `EmployeeService.cs:682`; `Program.cs:149-155` |
| Khi tài khoản bị khoá | `Employee.Inactive` (chỉ SysAdmin thao tác được) ⇒ `User.Active=false`, token vô hiệu; `Activate` (chỉ SysAdmin) bật lại user nhưng **không** khôi phục phân công | `EmployeeService.cs:531-541,563-567` |
| `isEmployee` | luôn `true` (bit 1 bắt buộc) | `AuthService.cs:301`, DB check |

### Mô tả từng role hệ thống

| Role | Mục đích (theo code) | Điều kiện phát sinh | Phạm vi dữ liệu | Giới hạn quyền | Quan hệ với role khác |
|---|---|---|---|---|---|
| **Employee** (bit 1) | Người dùng cơ bản: xem/điền phiếu của mình, mục tiêu, IDP, kết quả của mình | Mọi tài khoản | Bản thân; + mentee hiện tại (goal/IDP); + dự án mình có assignment | Không thấy danh sách nhân sự/kỳ đánh giá/kết quả người khác | Nền cho mọi role khác |
| **HRBP** (bit 2) | Vận hành chu kỳ & dự án: tạo/mở/huỷ/rà soát-khởi động/công bố/đóng kỳ; CRUD dự án, phân công, Mentor; thay/miễn trừ phiếu. **Nhân sự/tài khoản: chỉ xem** (`/employees`, `/accounts`) | Gán qua tài khoản/đổi role | **Toàn org**, không theo BU | Không phê duyệt/hiệu chỉnh kết quả (chỉ Head); **không thêm/sửa/vô hiệu nhân sự, không cấp tài khoản/đổi role/reset mật khẩu (chỉ SysAdmin)**; không đọc audit; không xem nội dung phiếu response (xem #23); không xem feedback mentoring; không tải minh chứng goal; không dùng `/reports/development` | Hoàn toàn tách khỏi Head. Cùng người có cả 2 cờ vẫn không tự duyệt kết quả của mình (rule "không tự…") |
| **BUHead** (bit 4) | Rà soát nhận xét, hiệu chỉnh (calibration), phê duyệt từng kết quả và toàn kỳ; xem báo cáo phát triển | Gán qua role | **Toàn org** (không lọc theo dự án/BU mình phụ trách). Xem phiếu response của mọi người (trừ chính mình) | Không tạo/mở/công bố kỳ; không ghi nhân sự/tài khoản/dự án/Mentor (chỉ xem danh sách nhân sự và tài khoản); không đọc audit; không hiệu chỉnh/rà soát/phê duyệt kết quả của chính mình | **Tách biệt** với `ProjectHeadAssignment` (Head phụ trách dự án). Cờ `isHead` ≠ "Head của dự án nào" |
| **SysAdmin** (bit 8) | **Quản trị nhân sự + tài khoản + nhật ký**: thêm/sửa/vô hiệu/kích hoạt nhân sự; cấp tài khoản, đổi role, reset mật khẩu; xem audit log | Gán qua role | Danh sách user, audit log, danh sách nhân sự (`GET /employees`, `/employees/directory`) và `GET /employees/{id}` (code mới cho phép SysAdmin, `EmployeeService.cs:97,147`; build API chạy 08:08 vẫn 403 [E]); đối với nghiệp vụ khác bị coi như nhân viên thường | `GET /employees/{id}/tracking` chỉ hồ sơ của mình (`:215-222`) ⇒ bấm hồ sơ người khác từ danh sách sẽ 403 (EMP-OBS-27, [E]); không xem kỳ/kết quả/báo cáo | Thường kèm Employee; cho phép Head/HRBP cùng lúc nếu gán |

> Lưu ý [E]: `ICurrentUser.IsEmployee/IsHrbp/…` đều là phép kiểm tra bit độc lập; một user mask 15 sẽ qua **mọi** kiểm tra (trừ các rule "không tự …" theo EmployeeId).

---

## 2. (b) Cấp bậc nhân sự (level/grade) – tách bạch với role

`Models/Employee.cs:3-27`:

| Trường | Kiểu / ràng buộc | Ý nghĩa & dùng ở đâu |
|---|---|---|
| `Code`, `NormalizedCode` | ≤30, **duy nhất** | Mã nhân viên (không sửa được sau khi tạo – `UpdateEmployeeRequest` không có Code). FE chỉ hiện cột Mã NV cho SysAdmin |
| `FullName` ≤150, `Email` ≤254 (duy nhất) | | Email là khoá đăng nhập (`NormalizedEmail`) |
| `Title` ≤100 | chuỗi tự do | **Chức danh** (vd "Kỹ sư Backend", "Quản lý dự án"). Chỉ hiển thị. |
| `Grade` ≤30 | **chuỗi tự do, không enum, không bảng tham chiếu** | **Cấp bậc**. Dùng để: lọc danh sách (`grade`), lọc kết quả/báo cáo, thống kê phân bố (dashboard, talent report, development overview), hiển thị trên task/result. **Không dùng cấp quyền, không ảnh hưởng template, tiêu chí, trọng số hay ngưỡng.** |
| `JoinedOn` | `DateOnly` | Quyết định đủ điều kiện kỳ (≥30 ngày làm việc trong kỳ quan sát) & chặn phân công trước ngày vào làm |
| `Status` | Active/Inactive | xem `07_STATUS_LIFECYCLE.md §8` |
| `CareerDirection`, `NoPlanReason` | cột tồn tại | **[B]** Không có API ghi (grep chỉ thấy `CareerDirection` của **DevelopmentPlan** được đọc). `NoPlanReason`: không dùng ở service. |
| `Skills/Languages/OtherSkills/Certificates` | CSV ≤500/300 | SysAdmin nhập (cùng modal sửa hồ sơ); hiển thị cho mentor/hồ sơ |

**Giá trị Grade trong dữ liệu demo** (58 active + 2 inactive): `Intern 2, Fresher 6, Junior 15, Middle 14, Senior 16, Lead 5, Director 2` (Director = 2 BU Head).
**Thứ tự cấp bậc trong BE dashboard**: `Fresher, Junior, Middle, Senior, Lead, Manager, Head of Department` (`ReportingService.cs:172`) — `Intern` và `Director` không có trong danh sách ⇒ xếp cuối (idx 99).
**Danh sách chọn Grade ở FE** (`shared/utils/labels.ts:105-113`): Fresher, Junior, Middle, Senior, Lead, Manager, Head of Department → **không có `Intern`, `Director`** dù dữ liệu có. [Chênh lệch dữ liệu ↔ danh mục FE]

> Không có khái niệm "level" riêng ngoài `Grade`. Cấp bậc **độc lập** với role hệ thống: người Grade `Director` mới là BUHead do mask, không do Grade; người Grade `Senior` (Phạm Minh Châu) là HRBP; người Grade `Lead` có thể là PM/TL/Mentor hay không tuỳ phân công.

---

## 3. (c) Vai trò dự án PM / TL / Member & BU Head theo dự án

### 3.1 `ProjectAssignment` (`Models/ProjectAssignment.cs`)

| Trường | Ý nghĩa |
|---|---|
| `Role` ∈ {PM, TL, Member} | Vai trò **trong dự án đó, trong khoảng thời gian đó** |
| `AllocationPercent` 1–100 (null cho dữ liệu legacy) | Tỷ lệ nguồn lực ⇒ quy đổi "effort days" = ngày × %/100 |
| `NeedsAllocationReview` | Cờ legacy: chưa xác nhận % → **chặn mở kỳ** (422) cho participant liên quan |
| `StartOn`, `EndExclusive` (null = mở) | Khoảng thời gian **nửa mở [Start, End)**; DB `CK: End > Start` |
| `EndReason` | Lý do kết thúc/thay thế |

Quy tắc (kiểm trong Service, **không có ràng buộc DB**): (`ProjectService.cs:878-981`)
1. Một người chỉ **một vai/dự án tại một ngày** (`PROJECT_ROLE_OVERLAP`).
2. Mỗi dự án tối đa **1 PM** và **1 TL** tại một ngày (`PM_OVERLAP`, `TL_OVERLAP`); Member không giới hạn số lượng.
3. Tổng allocation của một người trên **mọi dự án ≤ 100%** tại mọi ngày (sweep-line) – 409 `ALLOCATION_EXCEEDS_100`.
4. `startOn ≥ project.StartOn` và `≥ employee.JoinedOn`; nếu dự án có hạn → assignment phải có `endOn` ≤ hạn dự án.
5. Dự án **Closed** ⇒ cắt mọi assignment tại ngày đóng, xoá assignment bắt đầu sau ngày đóng.
6. Đổi vai/% giữa chừng **không sửa bản ghi cũ mà cắt + tạo bản ghi mới** (`ChangeAssignment`, `ReplaceRole`, `BatchTransition`) ⇒ lịch sử là chuỗi các segment.

PM/TL/Member **không phải role hệ thống**: người có vai PM trên dự án vẫn là `Employee` thuần (mask 1), chỉ khác ở cờ `isCurrentPmOrTl`. Quyền chức năng của PM/TL ở BE chỉ gồm: xem dự án mình thuộc về (`GET /projects`, `/projects/{id}`), xem allocation-summary của chính mình, và **điền phiếu đánh giá** (khi kỳ đã Open sinh phiếu cho họ). **PM/TL không có quyền quản trị dự án/phân công** (chỉ HRBP).

### 3.2 `ProjectHeadAssignment` – BU Head phụ trách dự án (`Models/ProjectHeadAssignment.cs`)

| | |
|---|---|
| Quan hệ | Dự án ↔ Employee (HeadEmployeeId) theo `[StartOn, EndExclusive)` |
| Điều kiện gán | HRBP; người được gán phải `Employee Active` + `User Active` + có bit **BUHead** (kiểm **tại thời điểm gán**; đổi role sau đó không tự gỡ) – `ProjectService.cs:839-850` |
| Ràng buộc | Một dự án **không có 2 Head chồng thời gian** (`HEAD_OVERLAP`); không có ràng buộc "mỗi dự án phải có Head" |
| Ý nghĩa | **Chỉ dùng để sinh phiếu `Head`** đánh giá **PM** của dự án (xem §5). **Không** dùng để lọc dữ liệu/quyền của role BUHead (Head vẫn thấy toàn org). |
| Dữ liệu demo | ERP: Head1 đến 30/09, Head2 từ 01/10; BNK, DAT, SUP, COM: Head2; DOC, MFG, LRN: Head1 (`GET /projects/{id}` headAssignments) |

### 3.3 Dữ liệu demo thực (API, ngày hệ thống ≈ 2026-12-14)
- 8 dự án: 6 Active, 2 Closed (COM, LRN). Loại: Client/Internal. 80 assignment, **58 đang hiệu lực** (PM 6, TL 6, Member 46); không có assignment `needsAllocationReview`.
- 4 nhân sự đa dự án đang hiệu lực: Đỗ Quỳnh Trang (PM DOC 65% + PM MFG 35%), Bùi Hải Đăng (TL BNK 40% + PM DAT 25% + Member ERP 35%), Đinh Bảo Linh (Member BNK 25% + TL DAT 75%), Lê Thị Hương (Member BNK 40% + Member ERP 60%).
- 5 nhân sự không có dự án nào: sysadmin, head1, head2, hrbp1, hrbp2 (đúng với việc họ không là participant của Q3/Q4).

---

## 4. (d) Mentor / Mentee

### 4.1 `MentorProfile` – "đăng ký làm Mentor" (`Models/MentorProfile.cs`, `MentorProfileService.cs`)
| | |
|---|---|
| Điều kiện trở thành Mentor | HRBP tạo `MentorProfile` cho một `Employee Active` (`POST /mentors`): `focusArea` (Technical/Leadership/ProjectManagement/BusinessDomain/Quality/Career/SoftSkills), `expertise` ≤300 bắt buộc, `maxMentees` 1–20. **Không có điều kiện cấp bậc/kinh nghiệm/vai trò dự án.** |
| Hồ sơ cũ | Nếu đã từng bị ngừng ⇒ **kích hoạt lại** cùng bản ghi |
| Ngừng làm Mentor | `PUT /mentors/{id}` `isActive=false` chỉ khi **không còn assignment mở** (kể cả tương lai) |
| `RegistrationDate/ChangeEffectiveDate` | **[B]** cột tồn tại, không service nào ghi/đọc |
| Ý nghĩa | Là **điều kiện cần** để được phân công Mentee (`EnsureRegisteredMentor`) — **không** quyết định `isCurrentMentor` |

### 4.2 `MentorAssignment` – quan hệ Mentor→Mentee theo thời gian (`MentoringService.cs`)
- Ràng buộc DB: `MentorId ≠ MenteeId`, `End > Start` (`AppDbContext.cs:208-230`).
- Ràng buộc Service: Mentor phải có profile active; cả hai Active; `startOn ≥ JoinedOn` của cả hai; **một Mentee chỉ có 1 Mentor tại một ngày**; **cấm vòng lặp** mentoring trong khoảng chồng thời gian; **không vượt `MaxMentees`** (đếm đồng thời lớn nhất).
- **Một người có thể vừa là Mentor vừa là Mentee** (miễn không tạo vòng). Dữ liệu demo: **14/15 Mentor cũng đang là Mentee** của người khác (chuỗi head1 → Hải Đăng → Quốc Huy → …).
- Thay Mentor (`replace`): cắt bản ghi cũ, tạo mới, **chuyển `MentorId` của IDP Draft/Active/NeedsAttention sang Mentor mới**; **goal** không có cột mentor → quyền theo "Mentor hiện tại" tự chuyển.
- Kết thúc: `end`. Nhân sự bị Deactivate ⇒ mọi assignment (cả 2 chiều) bị cắt tại hôm nay.

### 4.3 Số liệu thực (API)
15 MentorProfile (đều active; maxMentees: 3→9 người, 4→3, 5→3; focus: Technical 9, ProjectManagement 4, Quality 1, BusinessDomain 1). **51 MentorAssignment, 48 đang hiệu lực, 3 đã kết thúc**; 48/58 nhân sự active có Mentor (10 chưa có: 5 sysadmin/hrbp/head + 5 người khác [E: chưa liệt kê tên]). 15/15 Mentor đều có ≥1 mentee đang hiệu lực (không có profile "treo" không mentee).

---

## 5. (e) Vai trò phát sinh trong đánh giá: nguồn `AssessmentSource` và quy tắc sinh phiếu

`Enums.cs:68-75`: `PM, TL, Mentor, Self, Head`. Mẫu phiếu mặc định (`DefaultTemplates.cs:217-225`) – 6 template/kỳ:

| Template (Source × TargetRole) | Ai đánh giá (Evaluator) | Ai được đánh giá (Participant) – ở vai trò | Tiêu chí (trọng số) |
|---|---|---|---|
| **PM × Member** | **PM** của cùng dự án | Member của dự án | delivery .35 · timeliness .25 · ownership .20 · collaboration .20 |
| **TL × Member** | **TL** của cùng dự án | Member | quality .35 · problem_solving .25 · independence .20 · process .20 |
| **PM × TL** | **PM** của dự án | TL của dự án | technical_leadership .35 · technical_quality .25 · delivery_unblocking .20 · member_development .20 |
| **Head × PM** | **BU Head phụ trách dự án** (ProjectHeadAssignment) | PM của dự án | project_delivery .35 · risk_client_management .25 · resource_management .20 · value_ownership .20 |
| **Mentor × (không vai)** | **Mentor** (theo MentorAssignment) | Mentee | learning .30 · adaptability .20 · initiative .20 · responsibility_growth .15 · feedback_application .15 |
| **Self × (không vai)** | **Chính participant** | chính mình | **không có tiêu chí điểm, trọng số 0**, chỉ nhận xét + link |

(`DefaultTemplates.cs` các dòng 27-207; thang điểm 1–5, điểm 1 hoặc 5 phải giải trình.)

### 5.1 Quy tắc sinh phiếu khi **Open** kỳ (`CycleService.OpenCycleAsync` → `ComputeParticipantPlanV2`, `CycleService.cs:1398-1623`)
Với **từng participant Eligible**, `empInterval = (khoảng quan sát) ∩ [JoinedOn, ∞)`:

1. **Mentor (Potential)**: với mỗi `MentorAssignment` của mentee giao `empInterval` → **1 task** `Source=Mentor`, evaluator=Mentor, `ObservedDays` = số ngày giao. Bỏ qua nếu mentor==mentee. Kỳ vọng Mentor = toàn bộ `eligibleDays`; phần không có Mentor = "uncovered".
2. **Performance theo từng assignment dự án** của participant (mỗi **bản ghi** assignment giao `empInterval` = 1 *segment*, key gồm project+role+ngày+%):
   - participant là **Member** ⇒ sinh task **PM** (evaluator = PM của dự án, từng bản ghi PM giao segment) **và** task **TL** (evaluator = TL của dự án).
   - participant là **TL** ⇒ chỉ task **PM**.
   - participant là **PM** ⇒ task **Head**, evaluator = mỗi `ProjectHeadAssignment` của dự án giao segment (bỏ nếu Head chính là participant).
   - Evaluator là chính participant bị loại (**anti-self**).
   - `EffectiveEffortDays = ngày × allocation% của **participant** trong segment` (không phải % của evaluator).
   - Assignment có `NeedsAllocationReview`/%=null ⇒ báo conflict (chặn Open).
3. **Self**: luôn **1 task Self** cho mỗi participant Eligible (evaluator=chính mình, weight 0).
4. Chọn template theo `(Source, EvaluateeRole)`; không có ⇒ template `(Source, null)`.
5. Task trạng thái `Pending`; `AssignmentKey` duy nhất theo `(ParticipantId, Source, AssignmentKey)` (chỉ khi không phải task thay thế) — `AppDbContext.cs:457-459`.

**Không sinh phiếu cho**: participant `Excluded`; **không có phiếu "người ngang hàng/cấp dưới đánh giá cấp trên"** ngoài các cặp trên; **Head không đánh giá Member/TL; PM không đánh giá PM khác**; **HRBP không là evaluator** (trừ khi được gán làm Mentor/PM… do là Employee).

### 5.2 Chấm điểm V2 (tóm tắt – ảnh hưởng tới "ai đánh giá ai được tính")
`ScoringCalculator.ComputeParticipantV2` (`ScoringCalculator.cs:240-465`), hằng `MinCoverageThreshold=0.70`, `MinProjectParticipationThreshold=0.30`:
- **Segment Member**: điểm = trung bình(PM, TL) **chỉ trên phần ngày mà cả PM-task và TL-task đều đã Submitted** (giao khoảng ngày thực). Phủ hợp lệ ≥70% effort kỳ vọng mới "scorable".
- **Segment TL**: điểm = điểm PM. **Segment PM**: điểm = điểm Head.
- **Performance** = trung bình có trọng số effort của các segment scorable. Điều kiện: tổng effort dự án / eligibleDays **≥30%** (anti-bench) và phủ perf ≥70%.
- **Potential** = điểm Mentor (trọng số theo ngày); điều kiện phủ ngày Mentor/eligibleDays ≥70%.
- Thiếu bất kỳ điều kiện ⇒ `InsufficientData` (RawBox null, không có ô 9-box). Self **không** tham gia điểm.
- 9-Box: mức Low <2.5, Medium [2.5,3.75), High ≥3.75; `Box = potLevel*3 + perfLevel + 1` (`ScoringCalculator.cs:467-479`). Chi tiết: `07_STATUS_LIFECYCLE.md §5`.

### 5.3 Participant (`CycleParticipant`) – vai "người được đánh giá"
- Thêm bởi HRBP khi kỳ Draft; `Eligible` nếu ≥30 ngày làm việc trong kỳ quan sát và Active, ngược lại `Excluded` (+lý do). `Excluded` thủ công bằng `exclude`.
- **Bất kỳ Employee nào** cũng có thể là participant, kể cả HRBP/Head/SysAdmin (dữ liệu demo không đưa họ vào). Nếu hệ thống chỉ có **1 BU Head active** mà Head đó là participant ⇒ **chặn Open** (`SOLE_HEAD_INCLUDED`) vì không ai duyệt được kết quả của họ (`CycleService.cs:491-501`).

---

## 6. (f) Vai trò "current" – định nghĩa chính xác (`AuthService.BuildUserDtoAsync`, `AuthService.cs:276-322`)

`today = IClock.TodayVn` (xem `backend-endpoint-inventory.md §0`: mặc định demo 2026-12-14). Tất cả đều tính **mỗi lần gọi `/auth/login`, `/auth/refresh`, `/auth/me`, `/auth/change-password`**; không lưu.

| Cờ | Định nghĩa chính xác | Không bao gồm / lưu ý |
|---|---|---|
| `isEmployee/isHrbp/isHead/isSysAdmin` | bit trong `Users.RolesMask` | cố định theo tài khoản, không theo thời gian |
| `isCurrentMentor` | Tồn tại `MentorAssignment` với `MentorId=me`, `StartOn ≤ today` và (`EndExclusive` null hoặc `> today`) | **Không** phụ thuộc `MentorProfile.IsActive`; assignment **bắt đầu tương lai** chưa tính; người có profile nhưng chưa có mentee = `false` |
| `isCurrentMentee` | Tồn tại assignment với `MenteeId=me` đang hiệu lực | **Có trong code, KHÔNG có trong bản API đang chạy** (response không có field) – FE `MainLayout.tsx:118,125` đọc field này |
| `isCurrentPmOrTl` | Tồn tại `ProjectAssignment` `EmployeeId=me`, `Role ∈ {PM,TL}`, `StartOn ≤ today < EndExclusive/null` | **Không** kiểm `Project.Status`, không kiểm % allocation. Member thuần = `false` |
| `pendingTasksCount` | Số task `EvaluatorId=me`, `Status ∈ {Pending,Draft}` **và** `Cycle.Status = Open` | **Không** kiểm cửa sổ nộp; **tính cả task Self**; không loại Superseded (Superseded vốn khác Pending/Draft) |
| `totalTasksCount` | Số task `EvaluatorId=me`, `Status ≠ Superseded`, **mọi kỳ, mọi trạng thái** | Có Self ⇒ mọi participant có ≥1; SysAdmin/HRBP không participant = 0 |
| (không tồn tại) `isCurrentHead` (Head phụ trách dự án) | — | **Không có** cờ nào phản ánh `ProjectHeadAssignment` |
| (không tồn tại) `isCurrentMember` | — | Member thuần không có cờ riêng |

### Ví dụ thực từ API (tài khoản demo, `GET /auth/me`; bản chạy không có `isCurrentMentee`)
| Tài khoản | Mask | isHrbp | isHead | isSysAdmin | isCurrentMentor | isCurrentPmOrTl | pending | total |
|---|---|---|---|---|---|---|---|---|
| sysadmin | 9 | – | – | ✔ | – | – | 0 | 0 |
| hrbp1 / hrbp2 | 3 | ✔ | – | – | – | – | 0 | 0 |
| head1 (DEV8-001) | 5 | – | ✔ | – | **✔** (mentor của Hải Đăng) | – | 0 | 14 |
| head2 | 5 | – | ✔ | – | – | – | 0 | 7 |
| ducanh (cựu PM ERP) | 1 | – | – | – | ✔ | **–** (hết PM từ 01/10) | 0 | 46 |
| quynhtrang (PM DOC+MFG) | 1 | – | – | – | ✔ | ✔ | 0 | 39 |
| quangminh (TL ERP) | 1 | – | – | – | – | ✔ | 0 | 10 |
| hoaian (Member ERP) | 1 | – | – | – | – | – | 0 | 3 (3 Self) |
| thanhcong | 1 | – | – | – | ✔ | – | 0 | 38 |
| quochuy (Member BNK + Mentor) | 1 | – | – | – | ✔ | – | 0 | 17 |
| thihuong (Member đa dự án) | 1 | – | – | – | – | – | 0 | 3 |
| haidang (TL BNK/PM DAT/Member ERP + Mentor) | 1 | – | – | – | ✔ | ✔ | 0 | 45 |
| giaphuc (TL MFG + Mentor) | 1 | – | – | – | ✔ | ✔ | 0 | 16 |

`pendingTasksCount=0` cho mọi người vì **không có kỳ nào đang Open** (Q1–Q3 Closed, Q4 Draft).

---

## 7. (g) Tổng hợp từng vai trò / vai

| Vai trò | Mục đích | Điều kiện phát sinh | Phạm vi dữ liệu thực tế | Giới hạn quyền | Quan hệ |
|---|---|---|---|---|---|
| **SysAdmin** | quản trị nhân sự (ghi), tài khoản, nhật ký | bit 8 | users, audit, dashboard số liệu tài khoản; `GET /employees` + `directory` + `{id}` (code mới) | Không có quyền nghiệp vụ đánh giá/dự án/Mentor | Có thể cộng thêm HRBP/Head |
| **HRBP** | vận hành kỳ/dự án/Mentor (nhân sự, tài khoản: chỉ xem) | bit 2 | toàn org | xem mục 1 | độc lập Head |
| **BU Head** | duyệt kết quả | bit 4 | toàn org (không BU) | xem mục 1 | độc lập `ProjectHeadAssignment` |
| **Employee thuần** | tự phục vụ | bit 1 | bản thân; dự án mình có assignment; mentee hiện tại (nếu là Mentor) | không xem người khác (trừ mentee, đồng đội dự án) | nền |
| **PM** (dự án) | được HRBP giao quản lý dự án | ProjectAssignment `PM`, thời gian | xem dự án + assignments (cả % của đồng đội); **điền phiếu PM** cho Member/TL; **được Head đánh giá** | **Không** sửa dự án/phân công; **không xem** phiếu/điểm người mình đã đánh giá sau đó | PM có thể đồng thời là Mentor/Mentee/Member dự án khác |
| **TL** | trưởng nhóm kỹ thuật | ProjectAssignment `TL` | như PM; **điền phiếu TL** cho Member; **được PM đánh giá** | như PM | |
| **Member** | thành viên | ProjectAssignment `Member` | xem dự án mình thuộc; **được PM+TL đánh giá** | — | |
| **Head phụ trách dự án** | đánh giá PM | ProjectHeadAssignment (cần bit BUHead) | điền phiếu `Head×PM` | Không mở rộng quyền xem | |
| **Mentor** (hiện tại) | hướng dẫn | MentorAssignment hiệu lực (+ MentorProfile active để được phân) | hồ sơ/tracking/goals/IDP/kết quả đã công bố của mentee; tạo goal/IDP; xác nhận/nghiệm thu/huỷ goal; viết feedback; **điền phiếu Mentor** | Không xem điểm theo nguồn (chỉ final); không xem kết quả chưa công bố | Mentor cũ mất toàn bộ quyền khi assignment kết thúc |
| **Mentee** (hiện tại) | được hướng dẫn | MentorAssignment hiệu lực | goal/IDP của mình; hồ sơ Mentor trong assignment; feedback | Không xem điểm nguồn | |
| **Evaluator (nguồn PM/TL/Mentor/Head)** | điền phiếu | task sinh khi Open | chỉ task `EvaluatorId=me` | Chỉ sửa khi Cycle=Open & trong cửa sổ nộp & task Pending/Draft | Có thể bị HRBP thay (Superseded) hoặc miễn trừ (Waived) |
| **Participant** | được đánh giá | CycleParticipant Eligible | chỉ thấy kết quả của mình sau khi Published/Closed | Không thấy ai đánh giá/điểm từng nguồn | Head tự mình không duyệt được |

---

## 8. (h) Một người nhiều vai trò — hành vi thực tế theo code + dữ liệu thật

### 8.1 Bảng tổ hợp thực tế (đếm trên 60 nhân sự, vai đang hiệu lực)
| Tổ hợp | Số người |
|---|---|
| Member + Mentee | 31 |
| Member | 5 |
| Member + Mentee + Mentor | 7 |
| Mentee + Mentor + PM | 3 |
| Mentee + Mentor + TL | 2 |
| Mentee + TL | 2 |
| Mentee + PM | 1 |
| Member + Mentee + Mentor + TL | 1 |
| Member + Mentee + Mentor + PM + TL (Hải Đăng) | 1 |
| Mentor (không mentee) | 1 (head1 – mentor nhưng chưa là mentee) |
| Không vai (sysadmin, hrbp×2, head2, +2 nhân sự inactive) | 6 |

(Mentee chiếm 48/58 active; 14/15 Mentor đồng thời là Mentee.)

### 8.2 Các tình huống & hành vi mã nguồn

| Tình huống | Hành vi (code) | Dữ liệu minh hoạ |
|---|---|---|
| **PM + Mentor** | Hai nhóm phiếu độc lập: là Evaluator `PM` cho Member/TL dự án, và Evaluator `Mentor` cho mentee. Cùng 1 evaluator có thể xuất hiện ở **nhiều nguồn** cho cùng 1 participant (nếu mentee cũng thuộc dự án của mình) → hệ thống chỉ gắn nhãn `MultiSourceEvaluators` (≥2 nguồn) trong breakdown; **không loại bỏ/không giảm trọng số** (`ScoringCalculator.cs:416-424`). | Đỗ Quỳnh Trang: PM DOC+MFG, Mentor của 4 người, Mentee của Yến Nhi |
| **Member + Mentor + Mentee** | Ba loại phiếu: nhận phiếu PM+TL (Member), phiếu Mentor từ Mentor của mình, và điền phiếu Mentor cho mentee của mình; thêm Self. | 7 người (vd Quốc Huy: Member BNK + Mentor 5 người + Mentee của Hải Đăng) |
| **Nhiều dự án cùng lúc** | Mỗi assignment giao kỳ = 1 segment riêng (key theo project/role/ngày/%). Performance = trung bình **effort-weighted** các segment scorable; ngưỡng 30% participation tính trên tổng effort. Tổng allocation ≤100%. | Lê Thị Hương: BNK 40% + ERP 60% ⇒ 5 task PM/TL (PM+TL × 2 dự án, TL BNK tách 2 đoạn) + Mentor + Self = 7 phiếu |
| **Nhiều vai trò trong cùng kỳ (ở các giai đoạn khác nhau)** | Mỗi bản ghi assignment → segment/Evaluatee-role riêng: có thể có cả `Head×PM`, `PM×TL`, `PM×Member`, `TL×Member` trong cùng 1 participant. Hiệu suất kỳ = hợp của các segment (effort-weighted). | Hải Đăng (Q4 preview): Head→PM (DAT 25%), PM→TL (BNK 65% đến 22/11, 40% từ 23/11), PM→Member (ERP 35%), TL→Member (ERP 35%), Mentor, Self = 7 phiếu |
| **Thay đổi allocation/vai giữa kỳ** | Tạo 2 bản ghi (cắt + mới) ⇒ **2 segment** và task **tách theo từng khoảng** (cả phía người nhận lẫn người đánh giá: mỗi bản ghi của evaluator giao segment là 1 task riêng). | Hải Đăng TL BNK (65%→40% từ 23/11) tạo 2 task TL→Member cho mỗi Member BNK (vd Thi Hương: 53 ngày + 39 ngày) |
| **Thay PM/TL/Mentor giữa kỳ** | Nếu thay **trước khi mở kỳ**: snapshot lấy theo lịch sử ⇒ nhiều evaluator, mỗi người một đoạn ngày. Nếu thay **sau khi mở kỳ**: **không sinh lại** phiếu; BE chỉ trả `retroactiveCycleWarning`. Công cụ duy nhất: HRBP `replace` evaluator (task cũ→**Superseded**, task mới Pending, giữ nguyên ngày/%). | `ProjectService.cs:990-1004`; `CycleService.cs:1121-1153` |
| **Trùng người đánh giá & người được đánh giá** | Anti-self: evaluator==participant bị bỏ ⇒ phần ngày đó thành "uncovered" (giảm coverage); không thay thế tự động. Ở `replace`: cấm chọn participant làm evaluator. | `CycleService.cs:1427,1530,1602,1106` |
| **Một người vừa PM vừa TL cùng dự án** | **Không thể** (1 vai/dự án/ngày). Khác dự án thì được (Hải Đăng: TL BNK + PM DAT). | `ProjectService.cs:893-894` |
| **Head đồng thời là Mentor** | Được; head1 là Mentor của Hải Đăng ⇒ head1 điền phiếu Mentor (tổng 14 phiếu). Head **không** bị loại khỏi phiếu Head×PM trừ khi là chính PM đó. | `GET /auth/me` head1: total=14 |
| **Head vừa là participant** | Được nếu còn Head khác; Head không tự calibrate/review/approve; nếu chỉ có 1 Head ⇒ chặn Open. Kết quả Head xem **chính mình** chỉ thấy khi Published/Closed. | `ResultService.cs:304,357,384`; `EmployeeService.cs:254` |
| **HRBP/SysAdmin vừa là Employee có dự án/Mentor** | Được (Employee bit luôn có). Khi đó họ có phiếu như người thường; HRBP không có đặc quyền đối với **kết quả của chính mình** (không có rule riêng ngoài `isOwn` trong `BuildResultDetailDto`: HRBP xem chính mình bị sanitize). | `ResultService.cs:133,195` |
| **Mentee có 2 Mentor cùng lúc** | **Không thể** (MENTEE_OVERLAP). Có thể có Mentor kế tiếp (replace). | `MentoringService.cs:392-393` |
| **Mentor mất quyền giữa chừng** | Mentor cũ không còn xem được goal/IDP/tracking; IDP đang mở tự đổi `MentorId`; goal đang `Pending/InReview` do mentor cũ → mentor mới (theo `IsCurrentMentorOf`) xử lý. | `MentoringService.cs:297-304`; `GoalService.cs:645-659` |
| **Hết hạn nộp** | Khi HRBP `start-review`: Pending/Draft → **Expired** (cả Self); phủ thiếu ⇒ kết quả InsufficientData. Không có cơ chế tự động chuyển trạng thái theo ngày (**không có job nền** trong code – [E] chưa thấy `IHostedService`). | `CycleService.cs:1235-1239` |
| **Head role bị gỡ nhưng còn ProjectHeadAssignment** | `UpdateUserRoles` **không kiểm tra** ProjectHeadAssignment; phiếu `Head` đã sinh vẫn thuộc người đó (submit chỉ kiểm `EvaluatorId`); [E: chỉ đọc code]. | `EmployeeService.cs:644-689`, `CycleService.cs:1366-1381` |

### 8.3 Đối chiếu bằng dữ liệu thật (preview Q4, GET `/cycles/{Q4}/preview` bằng hrbp1)
Q4/2026 (Draft): 52 Eligible + 1 Excluded (DEV8-059 làm 25 ngày < 30). Preview sinh **216 phiếu**: Mentor 47, PM 53, TL 58, Self 52, Head 6. Người đánh giá nhiều nhất: Bùi Hải Đăng 32, Đỗ Quỳnh Trang 23, Phan Tuấn Vũ 19, Hoàng Tuấn Kiệt 13. 0/53 participant có cảnh báo thiếu phủ. Các ví dụ đã đối chiếu (mục 8.2) khớp quy tắc sinh phiếu §5.1.
Kỳ đã chạy: Q1 146 task, Q2 165, Q3 197 (tổng 508 = số `GET /assessment-tasks` của HRBP/Head). Trạng thái hiện có: Submitted 484, Expired 24; **không có Pending/Draft/Waived/Superseded** trong dữ liệu ⇒ các luồng Replace/Waive/Draft-save **chưa có dữ liệu minh hoạ** [E: chưa chạy vì cấm thao tác ghi].

---

## 9. Các điểm đáng chú ý (chỉ ghi nhận)
1. `RolesMask` & vai nghiệp vụ tách rời hoàn toàn; BE không có role PM/TL/Mentor (tính động) và không có cờ cho "Head phụ trách dự án".
2. `isCurrentMentee` có trong code nhưng **chưa có trong bản API đang chạy**; FE đã dùng cờ này (xem 05).
3. `Grade` là chuỗi tự do; danh mục FE không khớp dữ liệu (Intern/Director).
4. Các cột `Employee.CareerDirection/NoPlanReason`, `MentorProfile.RegistrationDate/ChangeEffectiveDate`, `Goal.SubmittedForAcceptanceAt/CancelledAt/ReplacesGoalId`, `Plan.ActivatedAt/CompletedAt/CancelledAt/PreviousPlanId`, `Feedback.AcceptanceDecision` tồn tại trong model nhưng **không service nào ghi** [B].
5. Head xem toàn org, phiếu response của mọi người (trừ mình): phạm vi "Head theo BU" chỉ có ở mức dữ liệu (`ProjectHeadAssignment`), **không có ở phân quyền**.
