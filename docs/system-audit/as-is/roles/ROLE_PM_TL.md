# ROLE_PM_TL – Vai trò dự án PM (Quản lý dự án) và TL (Trưởng nhóm kỹ thuật) – AS-IS

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). Đã cập nhật PRJ-02/PRJ-03 theo giao diện mới (bỏ cột "Mã DA"/"Thành viên"/"Thời gian", gộp cột ở PRJ-03.T2, phân trang chọn 10/20/50/100).

> **PM/TL không phải role hệ thống**: không có bit nào trong `RolesMask` (`Employee=1, HRBP=2, BUHead=4, SysAdmin=8`, `Models/Enums.cs:3-11`). Đây là **quan hệ dữ liệu theo thời gian** (`ProjectAssignment.Role ∈ {PM, TL, Member}`), được suy ra thành cờ `isCurrentPmOrTl` khi gọi `/auth/login|refresh|me|change-password`. Người PM/TL vẫn là `Employee` thuần (mask 1).
> Tổng hợp từ `02_ROLE_INVENTORY.md`, `03_NAVIGATION_INVENTORY.md`, `05_PERMISSION_DATA_SCOPE_MATRIX.md`, `06/07`, `screens/*.md`, `_evidence/*` và **kiểm chứng lại bằng code + API GET** (2026-12-15). Không ghi dữ liệu, không sửa code.
> Ký hiệu: [A] hoạt động · [B] có trong code, không hiện trên UI · [C] UI có nhưng chưa chạy · [D] có điều kiện · [E] chưa xác minh.
> Mọi màn dùng chung với nhân viên thuần được **dẫn sang `ROLE_EMPLOYEE.md`** (không lặp mô tả); tài liệu này tập trung phần **khác biệt của PM/TL**.
> Ảnh dẫn đã `ls` xác nhận trong `screenshots/<tài khoản>/`.

---

## 1. Mục đích

Hệ thống chỉ dùng vai PM/TL cho đúng **hai việc**:
1. **Quyết định ai chấm ai** khi HRBP mở kỳ (sinh phiếu `PM→Member`, `PM→TL`, `TL→Member`; PM còn là đối tượng của phiếu `Head→PM`).
2. **Điều kiện hiện mục "Dự án"** trên sidebar (`isCurrentPmOrTl`) và cho phép xem dự án mình thuộc.

PM/TL **không** được cấp quyền quản trị dự án, phân công, xem kết quả/điểm của thành viên, hay quyền gì với Goals/IDP (mục 7).

## 2. Điều kiện phát sinh

### 2.1 Định nghĩa "current" (chính xác theo code)

`AuthService.BuildUserDtoAsync` (`AuthService.cs:276-290`), `today = IClock.TodayVn`:

```
isCurrentPmOrTl = tồn tại ProjectAssignment p:
    p.EmployeeId = me
    AND p.Role ∈ {PM, TL}
    AND p.StartOn ≤ today
    AND (p.EndExclusive IS NULL OR p.EndExclusive > today)
```

| Điểm | Hiện trạng |
|---|---|
| Khoảng thời gian | Nửa mở `[StartOn, EndExclusive)`: ngày kết thúc người dùng nhập (vd 30/09) lưu thành `EndExclusive = 01/10` ⇒ từ 01/10 không còn "current" |
| Assignment tương lai | **Không** tính (`StartOn ≤ today`) |
| `Project.Status` | **Không kiểm** (nhưng đóng dự án cắt mọi assignment tại ngày đóng – `ProjectService.cs:240-246` – nên dự án Closed gián tiếp làm hết "current") |
| `%` allocation, `NeedsAllocationReview` | **Không kiểm** |
| Vai `Member` | Không tính; Member thuần = `false` |
| Thời điểm tính | Mỗi lần `/auth/login`, `/auth/refresh`, `/auth/me`, `/auth/change-password`; **không lưu DB**. FE đọc `caps` lúc đăng nhập/tải lại trang (`AuthContext.tsx:28-36`); hàm `refreshUser` có định nghĩa nhưng grep không thấy nơi nào gọi ⇒ khi HRBP đổi phân công giữa phiên, menu "Dự án" chỉ đổi sau khi tải lại/đăng nhập lại [E: chưa chạy thử] |
| Không có cờ riêng | Không có `isCurrentPm` tách `isCurrentTl`; không có cờ cho "BU Head phụ trách dự án"; không có cờ "Member" (`02 §6`) |

### 2.2 Cách gán
HRBP `POST /projects/{id}/assignments` (hoặc replace-role/change/batch) – chỉ HRBP, dự án `Active` (`ProjectService.cs:279-320,878-981`). Ràng buộc: một người **1 vai/dự án/ngày** (`PROJECT_ROLE_OVERLAP`); mỗi dự án tối đa **1 PM và 1 TL** tại một ngày; tổng allocation một người ≤100% (`ALLOCATION_EXCEEDS_100`). Đổi vai/% = cắt bản ghi cũ + tạo mới (lịch sử là chuỗi segment).

### 2.3 Tài khoản demo (đã kiểm chứng lại `GET /auth/me` + `GET /projects` hôm nay)

| Tài khoản | Họ tên | `isCurrentPmOrTl` | Vai dự án hiện hành / trước đó | Cờ khác | Dự án BE trả (`GET /projects`) |
|---|---|---|---|---|---|
| `quynhtrang` | Đỗ Quỳnh Trang (Senior) | **true** | **PM** DOC 65% + **PM** MFG 35% | Mentor (`isCurrentMentor=true`) | DOC, MFG |
| `quangminh` | Trần Quang Minh (Middle) | **true** | **TL** ERP từ 17/08/2026 (100%); trước đó Member ERP 01/01–16/08 | không Mentor | ERP |
| `haidang` | Bùi Hải Đăng (Lead) | **true** | **TL** BNK (65%→40% từ 23/11) + **PM** DAT 25% + **Member** ERP 35% | Mentor | BNK, DAT, ERP |
| `thanhcong` | Vũ Thành Công (Lead) | **false** | **cựu TL** ERP (01/01–16/08/2026); có assignment DOC (vai chưa kiểm [E]) | Mentor | DOC, ERP |
| `ducanh` | Nguyễn Đức Anh (Senior) | **false** | **cựu PM** ERP (01/01–30/09/2026), nay Member MFG từ 01/10 | Mentor | ERP, MFG |

Nguồn: `GET /auth/me`, `GET /projects` (đã chạy lại), bảng phân công ERP ở `screenshots/hoaian/projects-ID__own__tab-phan-bo-nhan-su.png` (đã xem: PM hiện tại Đặng Ngọc Hà từ 01/10, TL hiện tại Trần Quang Minh từ 17/08, PM cũ Nguyễn Đức Anh đến 30/09, TL cũ Vũ Thành Công đến 16/08), `02_ROLE_INVENTORY.md §3.3,§6`. Dữ liệu tổng: 6 PM + 6 TL đang hiệu lực trong 58 phân công hiệu lực.

## 3. Phạm vi dữ liệu (điều kiện BE cụ thể)

Vai PM/TL **không mở rộng phạm vi dữ liệu** so với nhân viên (`05 §"Nhận xét…"`: "PM/TL không có phạm vi 'đội/dự án' nào ngoài quyền xem dự án như mọi thành viên").

| Dữ liệu | Điều kiện BE | Bằng chứng / kiểm chứng |
|---|---|---|
| Danh sách dự án | `ProjectService.ListAsync`: nếu **không** HRBP và **không** Head ⇒ `pr.Assignments.Any(a => a.EmployeeId == me)` – **bất kỳ** bản ghi (PM/TL/Member, đang/đã kết thúc/sắp tới), không lọc theo vai | `ProjectService.cs:43-49`; `quangminh` → ERP; `quynhtrang` → DOC, MFG (đã chạy) |
| Chi tiết dự án | cùng điều kiện; ngược lại 403 `Forbidden` | `ProjectService.cs:84-88`; kiểm chứng: `quynhtrang` GET ERP → **403**, `quangminh` GET DAT → **403**, `ducanh` (cựu PM) GET ERP → **200** |
| Trong dự án xem được | **toàn bộ** phân công (mọi vai, mọi thời kỳ, kèm Allocation %) + lịch sử BU Head (DTO trả, FE chỉ dùng Head hiện tại) | `ProjectService.cs:111-116`; PRJ-03 §3 |
| Phiếu đánh giá của tôi | `AssessmentTask.EvaluatorId == me` (không loại Self, loại Superseded) | `CycleService.cs:793-856` |
| Kết quả/điểm thành viên | **Không có endpoint** nào cho PM/TL xem điểm Member; `GET /employees/{memberId}/tracking` → 403 (`quynhtrang` → thành viên: 403; `05` dòng 183) | `EmployeeService.cs:211-231` |
| Goals / IDP | như nhân viên (`EmployeeId=me` hoặc mentee hiện tại **nếu đồng thời là Mentor**) – PM/TL **không** mở rộng | `GoalService.cs:44-66`; `GOL.md` §3 |
| Cấm | `/employees` 403, `/cycles` 403, `/reports/talent` 403 (đã chạy lại với `quynhtrang`/`quangminh`) | – |
| Số liệu phiếu (đã GET hôm nay) | `quangminh`: Q3 = **7 phiếu TL→Member (Submitted)** + Self Q1–Q3; `quynhtrang`: Q1 = PM→Member 4 + PM→TL 1 + Mentor 3; Q2 = PM→Member 7 + PM→TL 2 + Mentor 3; Q3 = PM→Member 10 + PM→TL 2 + Mentor 4; Self cả 3 kỳ `Expired` | `GET /assessment-tasks/my-grouped` |

## 4. Sidebar (dạng cây) và route

Nguồn `MainLayout.tsx:105-128`; `sidebar-by-role.md` T6/T9. Ảnh thật: `screenshots/quangminh/tasks.png` và `quangminh/projects.png` (có nhóm PHỐI HỢP → Dự án; nội dung bảng là skeleton), `screenshots/haidang/my-history__tab-lich-su-nang-luc-3.png` (PHỐI HỢP có cả Dự án + Hướng dẫn (Mentoring)).

```
Tổng quan                         /
CÔNG VIỆC CÁ NHÂN                 (như nhân viên – xem ROLE_EMPLOYEE.md §4)
 ├─ Nhiệm vụ đánh giá (+badge)    /tasks
 ├─ Mục tiêu phát triển           /goals
 ├─ Kế hoạch phát triển           /plans
 └─ Kết quả cá nhân               /my/results
PHỐI HỢP                          (chỉ khi isCurrentPmOrTl || isCurrentMentor || isCurrentMentee)
 ├─ Dự án                         /projects     ← chỉ khi isCurrentPmOrTl
 └─ Hướng dẫn (Mentoring)         /mentoring    ← chỉ khi Mentor/Mentee (không phải do PM/TL)
```
- Vai PM/TL **chỉ thêm đúng 1 mục**: "Dự án" (T6 `quangminh`; T9 `quynhtrang/haidang` còn thêm Mentoring vì cũng là Mentor). Nhãn logo phụ "My Workspace", vai trò "Nhân viên".
- Cựu PM/TL (`ducanh`, `thanhcong`) **không có** mục "Dự án" (cờ false).
- Nếu PM/TL đồng thời là HRBP/Head: nhóm PHỐI HỢP **không dựng** (nhánh `people` loại trừ); cờ PM/TL chỉ làm xuất hiện mục "CÁ NHÂN → Nhiệm vụ đánh giá" (`MainLayout.tsx:130`) – [E: không có tài khoản demo].

## 5. DANH SÁCH TẤT CẢ màn PM/TL truy cập

PM/TL truy cập **toàn bộ màn của nhân viên thuần** (dẫn `ROLE_EMPLOYEE.md` §5: DSH-05, TSK-01/02/03, GOL-01/02, IDP-01/02, RES-06/EMP-02, HIS-01, NAV-01.M1) với khác biệt nêu dưới; cộng thêm PRJ-02/PRJ-03 có menu.

### 5.1 PRJ-02 – "Dự án của tôi" (`/projects`) – `screens/PRJ.md` PRJ-02 [A]/[D]
- Có menu chỉ với PM/TL **hiện tại**; route mở cho mọi người (không `ProtectedRoute`).
- Header: "Dự án của tôi" + phụ đề "Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL)." (ảnh `quangminh/projects.png`).
- **Thực tế thấy gì** (code hiện tại, `ProjectsPage.tsx:104-172`): bảng `DataTable` chung cột *Dự án (tên link + loại ở dòng nhỏ) | Quản lý (PM) | Trưởng nhóm (TL) | Nhân sự | Bắt đầu | Kết thúc | Trạng thái | Thao tác (mắt)*; **không còn cột "Mã DA"**, "Thành viên", "Thời gian". Phân trang BE, mặc định 20/trang, chọn 10/20/50/100. Bộ lọc: ô tìm ("Tìm theo tên dự án..." nhưng BE tìm cả mã), Trạng thái (Đang hoạt động/Đã đóng – 2 giá trị), Loại dự án (lọc **phía FE trên trang đã tải**), "Đặt lại". Badge vàng "Thiếu PM"/"Thiếu TL" khi dự án thiếu (kể cả dự án đã đóng – PRJ-OBS-12). Ảnh crawl cũ thuộc giao diện trước [E].
- **Không giới hạn theo vai**: ngoài dự án mình là PM/TL còn thấy dự án làm Member và dự án **đã kết thúc vai** (vd `haidang` thấy BNK/DAT/ERP gồm Member ERP; `ducanh` thấy ERP đã hết PM). PRJ-OBS-10.
- Số dòng thực: `quynhtrang` 2, `quangminh` 1, `haidang` 3 (đã chạy lại).
- Không tab; không popup mở được (modal tạo/đóng dự án của PRJ-01 render sẵn nhưng không có nút – [B]). Không xuất dữ liệu.
- Điều hướng: click tên/biểu tượng mắt → PRJ-03; không có link hồ sơ/phiếu.
- Khác với HRBP/Head (PRJ-01): không tab "Phân bổ nhân sự", không "Tạo dự án", cột TL luôn có, không có sắp xếp riêng ngoài sorter client mặc định, mặc định 20 dòng/trang.

### 5.2 PRJ-03 – Chi tiết dự án (`/projects/:id`) [A]
- Ảnh: `quynhtrang/projects-ID__own.png`, `quynhtrang/projects-ID__own__tab-tong-quan.png`, `quynhtrang/projects-ID__own__tab-phan-bo-nhan-su.png`; `quangminh/projects-ID__own*.png`; 403: `quangminh/projects-ID__pool.png`, `quynhtrang/projects-ID__pool.png`, `haidang/projects.png` (cho danh sách). Bảng phân công thật (cùng màn với nhân viên): `hoaian/projects-ID__own__tab-phan-bo-nhan-su.png`.
- Tab **T1 Tổng quan** (mặc định): Mã, Loại, Trạng thái, **PM hiện tại, TL hiện tại, BU Head phụ trách** (link "Gán/Đổi Head" chỉ HRBP), Thời gian, Mô tả. Tab **T2 Phân bổ nhân sự**: bảng "Danh sách & Lịch sử phân công (N)" – Nhân sự (tên + chức danh), Vai trò, **Allocation %**, Từ ngày, Đến ngày, Hiệu lực (ghi chú kết thúc chỉ còn là tooltip trên badge, không còn cột riêng) (ERP 15 dòng); không lọc, phân trang client chỉ hiện khi >20 dòng; cột Thao tác chỉ HRBP.
- **Chức năng của PM/TL: chỉ xem.** `canManage = isHrbp && status==='Active'` (`ProjectDetailPage.tsx:77`); BE mọi lệnh ghi kiểm `IsHrbp`. Không có popup mở được cho PM/TL (M1–M7 chỉ HRBP).
- Alert vàng "thiếu PM/TL" và alert đỏ xung đột allocation hiển thị cho cả PM/TL dù không có quyền xử lý (PRJ-OBS-16). Link hồ sơ `/employees/:id` chỉ cho **chính mình** (PM không mở được hồ sơ thành viên).
- Lịch sử BU Head có trong DTO nhưng UI chỉ hiện Head hiện tại [B] (PRJ-OBS-19).

### 5.3 Màn có khác biệt nội dung theo vai PM/TL

| Màn | Khác biệt so với nhân viên thuần |
|---|---|
| **TSK-01** `/tasks` – T1 "Nhân sự cần đánh giá" | **Có dữ liệu** (nhân viên thuần luôn rỗng): mỗi dòng 1 người, cột "Vai trò đánh giá của bạn" = pill **PM** ("Quản lý dự án") / **Team Leader**, cột Dự án ("dự án đầu +k"), Tiến độ "x / y phiếu", Trạng thái, nút "Đánh giá"/"Xem chi tiết". Bộ lọc Vai trò đánh giá (PM/TL/Mentor/BU Head). T2 "Tự đánh giá" như nhân viên. |
| **TSK-02** `/tasks/participant/:pid` | Mỗi người = nhiều tab phiếu (nhiều dự án/vai/đoạn thời gian). PM/TL chấm **Performance** theo tiêu chí (mục 6.2); Mentor tab riêng "Potential". Form, điều kiện lưu/nộp, popup M1 như `ROLE_EMPLOYEE.md §5.3` nhưng có **tiêu chí điểm 1–5** (điểm 1/5 bắt buộc giải trình) |
| **DSH-05** dashboard | Không có widget PM/TL (không thành viên dự án, không tiến độ chấm) – chỉ phiếu chờ nộp/sắp hạn (DSH-OBS-19). Panel "Phiếu đánh giá sắp đến hạn" hiện pill nguồn PM/TL khi có kỳ Open |
| **GOL-01/02, IDP-01/02, RES-06, HIS-01** | Như nhân viên; vai PM/TL **không thêm** tab/nút/phạm vi (GOL-01 §8 cột PM/TL; IDP-01 §8) |

Ví dụ thực (không có kỳ Open nên dữ liệu đã `Submitted`): `ducanh` (PM ERP) chấm "Trần Quang Minh" Q3: tab PM→Member ERP 01/07–16/08 (47 ngày) và PM→TL ERP 17/08–30/09 (45 ngày) (`TSK.md` TSK-02 §3). Ảnh form phiếu PM/TL: `screenshots/quynhtrang/tasks-participant-ID__own.png`, `quangminh/tasks-participant-ID__own.png` [đã `ls`; chưa xem nội dung ảnh – có thể là skeleton E].

## 6. PM/TL chấm ai, trên màn nào

### 6.1 Ma trận phiếu (sinh khi HRBP **Open** kỳ; `CycleService.ComputeParticipantPlanV2`, `CycleService.cs:1398-1623`; mẫu `DefaultTemplates.cs:217-225`)

| Phiếu (Source×Đối tượng) | Ai chấm | Ai được chấm | Điều kiện sinh | Màn chấm |
|---|---|---|---|---|
| **PM → Member** | PM của cùng dự án | Member của dự án | mỗi bản ghi assignment giao khoảng quan sát = 1 segment; mỗi bản ghi PM giao segment = 1 phiếu | TSK-02 |
| **PM → TL** | PM của dự án | TL của dự án | participant có vai TL | TSK-02 |
| **TL → Member** | TL của dự án | Member | participant có vai Member | TSK-02 |
| **Head → PM** | BU Head phụ trách dự án (`ProjectHeadAssignment`) | PM | participant có vai PM; bỏ nếu Head = chính PM | TSK-02 (phía Head) |
| (không có) | PM→PM, TL→TL, TL→PM, TL→TL, Member→PM/TL | – | không có template | – |

Quy tắc chung: evaluator = participant bị loại (anti-self); `EffectiveEffortDays = ngày × allocation% của **người được chấm**`; đổi PM/TL/% giữa kỳ **trước khi Open** ⇒ nhiều phiếu theo từng đoạn ngày; đổi **sau Open** ⇒ **không sinh lại**, chỉ HRBP `replace` evaluator (task cũ → `Superseded`) (`02 §8.2`).

### 6.2 Tiêu chí (thang 1–5, trọng số; `DefaultTemplates.cs`)
- PM→Member: delivery .35 · timeliness .25 · ownership .20 · collaboration .20.
- TL→Member: quality .35 · problem_solving .25 · independence .20 · process .20.
- PM→TL: technical_leadership .35 · technical_quality .25 · delivery_unblocking .20 · member_development .20.
- (Head→PM: project_delivery .35 · risk_client_management .25 · resource_management .20 · value_ownership .20 – PM là đối tượng, không phải người chấm).
Điều kiện nộp: đã lưu response, `Comment` tổng quát không rỗng, **mọi tiêu chí có điểm 1–5**, điểm 1 hoặc 5 phải có giải trình; link minh chứng HTTPS (`CycleService.cs:1020-1078`).

### 6.3 Điều kiện được ghi (`EnsureEvaluatorCanWriteTask`, `CycleService.cs:1366-1380`)
`task.EvaluatorId == tôi` ∧ kỳ `Open` ∧ hôm nay ∈ [`SubmissionStart`, `SubmissionEnd`) ∧ phiếu `Pending/Draft`. **Không** kiểm lại "tôi có còn là PM/TL hiện tại không" – quyền gắn với phiếu đã sinh (xem §9).

### 6.4 Số liệu minh hoạ
- Q4/2026 preview (HRBP, kỳ Draft): 216 phiếu = Mentor 47, PM 53, TL 58, Self 52, Head 6; người chấm nhiều nhất: Bùi Hải Đăng 32, Đỗ Quỳnh Trang 23, Phan Tuấn Vũ 19, Hoàng Tuấn Kiệt 13 (`02 §8.3`). Hiện **không có phiếu Pending/Draft** (không có kỳ Open) nên mọi phiếu PM/TL quan sát được đều ở trạng thái đã nộp [E cho trải nghiệm điền thật].
- Màn **không có** để PM/TL xem điểm tổng/điểm quy đổi của phiếu mình chấm (TSK-OBS-9), xem ai trong đội chưa được chấm, hoặc xuất báo cáo.

## 7. Những gì PM/TL KHÔNG làm được

| # | Không làm được | Bằng chứng |
|---|---|---|
| 1 | **Không quản lý phân công/dự án**: không tạo/đóng/đổi loại dự án; không thêm/thay/đổi/kết thúc phân công; không gán BU Head | FE `canManage = isHrbp` (`ProjectDetailPage.tsx:79`); BE mọi lệnh kiểm `IsHrbp` (`ProjectService.cs`); `05` dòng 34 "PM/TL không quản lý dự án trong hệ thống" |
| 2 | **Không có thao tác nào với IDP** (không tạo/sửa/hủy; chỉ xem IDP của mình hoặc – nếu còn là Mentor – của mentee; nút "Tạo IDP" chỉ Mentor hiện tại) | `IdpService.cs:103-156` (`CURRENT_MENTOR_REQUIRED`); IDP-01 §8 |
| 3 | **Không có thao tác nào với Goals của người khác** do là PM/TL (tạo/xác nhận/nghiệm thu/hủy chỉ chủ sở hữu hoặc Mentor hiện tại). "PM/TL không tham gia bất kỳ bước nào" | `GOL.md` bảng vòng đời; `GoalService.cs:122-168,645-659` |
| 4 | Không xem kết quả/điểm/hồ sơ của thành viên (`GET /employees/{id}/tracking` → 403; không endpoint nào) | `EmployeeService.cs:211-231`; `05:183`; `05:119` |
| 5 | Không xem phiếu/điểm của PM/TL khác hay của người mình đã chấm (sau khi nộp): `GET /assessment-tasks/{id}` chỉ evaluator hoặc HRBP/Head; `by-participant` chỉ phiếu của tôi | `TSK.md` TSK-02/03 |
| 6 | Không vào `/employees`, `/cycles*`, `/reports`, `/accounts`, `/audit-logs`, `/results/:id/review`: ForbiddenPage (FE) + 403 (BE) | `ProtectedRoute access="people"`; chạy lại: `quangminh /cycles` 403; `quynhtrang /employees`, `/reports/talent` 403 |
| 7 | Không biết ai (Head) chấm mình và điểm từng nguồn; kết quả của chính PM/TL xem như nhân viên (Published/Closed, không điểm nguồn) | `ResultService.cs:195-248` |
| 8 | Không thấy dashboard theo dự án/đội (không widget) | DSH-OBS-19 |
| 9 | Không thay/miễn trừ phiếu (HRBP làm: `replace`/`waive`) | `02 §8.2` |
| 10 | Không xuất dữ liệu | `RES.md` "Xuất dữ liệu" |

## 8. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| **HRBP** | Duy nhất quản lý phân công PM/TL (gán, thay, kết thúc, đổi %), mở kỳ để sinh phiếu, thay/miễn trừ phiếu; xem điểm từng phiếu PM/TL chấm (`canViewPrivate`) |
| **BU Head** | **Head–PM**: phiếu `Head→PM` do BU Head *phụ trách dự án* (`ProjectHeadAssignment`) chấm PM; PM chỉ thấy tên "BU Head phụ trách" ở PRJ-03.T1, không thấy điểm. Head có `RolesMask` bit 4 (kiểm tại thời điểm gán, `ProjectService.cs:839-850`); **không** lọc phạm vi: Head vẫn thấy toàn org, "Head của dự án" ≠ quyền theo dự án (`05 §"Nhận xét…"`). Head cũng duyệt kết quả của PM/TL như mọi người. Dữ liệu: ERP Head1 đến 30/09 → Head2 từ 01/10; BNK/DAT/SUP/COM Head2; DOC/MFG/LRN Head1 |
| **TL ↔ PM** | PM chấm TL (PM→TL); TL không chấm PM. TL chấm Member. |
| **Member** | Được PM+TL chấm; xem cùng danh sách phân công với PM/TL |
| **Mentor/Mentee** | Độc lập: phiếu Mentor là nguồn riêng; PM/TL không có quyền mentoring; 14/15 Mentor cũng là Mentee |
| **Employee** | PM/TL = Employee mask 1 + cờ động |

## 9. Tổ hợp vai trò và các tình huống đặc biệt

### 9.1 Cựu PM/TL vẫn truy cập dự án qua URL [A – đã kiểm chứng]
- `ducanh` (PM ERP đến 30/09/2026): `isCurrentPmOrTl=false` ⇒ **không có** mục "Dự án"; nhưng `GET /projects` vẫn trả ERP (đã hết vai) + MFG (Member), `GET /projects/{ERP}` → **200** (đã chạy). FE `/projects` và `/projects/:id` không guard (`App.tsx:70-71`). Lý do: BE chỉ kiểm "có bản ghi assignment nào" (`ProjectService.cs:45-49,84-88`). Tương tự `thanhcong` (cựu TL ERP) thấy ERP + DOC.
- Dự án mà người đó **chưa từng** có assignment ⇒ 403 (`quynhtrang`→ERP; `quangminh`→DAT).
- Cựu PM vẫn có thể **nộp phiếu đã sinh** nếu phiếu còn `Pending/Draft` trong cửa sổ nộp, vì BE chỉ kiểm `EvaluatorId` (§6.3); phiếu đã `Submitted` ở kỳ Closed là chỉ-đọc (`ducanh` còn 39 nhóm phiếu Q1–Q3 xem được).
- Thay PM/TL **sau Open**: không sinh lại phiếu, HRBP phải `replace` (task cũ `Superseded`); BE chỉ trả `retroactiveCycleWarning` cho HRBP (`ProjectService.cs:990-1004`; `CycleService.cs:1121-1153`).

### 9.2 Vừa PM vừa TL (khác dự án) [A]
- **Cùng một dự án không thể** (1 vai/dự án/ngày). Khác dự án được: `haidang` = TL BNK + PM DAT + Member ERP.
- Hiệu ứng: sidebar/menu như một PM/TL (không phân biệt vai); tab phiếu phía **chấm**: TL→Member (BNK), PM→Member + PM→TL (DAT); phía **được chấm**: PM→TL (BNK, do PM Phan Tuấn Vũ), Head→PM (DAT, Head2), PM→Member + TL→Member (ERP). Q4 preview ⇒ 7 phiếu + 32 phiếu cần chấm (`02 §8.2`, `§8.3`). Trong quan sát: `haidang` 41 nhóm/45 phiếu.
- Hai đoạn allocation khác nhau của cùng vai (TL BNK 65%→40% từ 23/11) ⇒ mỗi Member BNK nhận **2 phiếu TL→Member** tách đoạn ngày.

### 9.3 Tổ hợp với role hệ thống và Mentor/Mentee
- PM/TL + Mentor: menu có Dự án + Mentoring; chấm 2 nhóm phiếu độc lập (PM/TL và Mentor); nếu một Mentee cũng là Member dự án của mình, người đó xuất hiện nhiều nguồn ("kiêm nhiều nguồn", chỉ gắn nhãn, không giảm trọng số – `ScoringCalculator.cs:416-424`) – nhãn này chỉ HRBP/Head thấy.
- PM/TL + HRBP/Head: mất nhóm PHỐI HỢP (xem §4); vẫn có phiếu PM/TL; dashboard là của Head/HRBP [E không demo].
- Participant PM/TL cũng bị chấm: PM nhận `Head→PM`, TL nhận `PM→TL`.

## 10. Quan sát UI/UX (mã OBS)

Mã gốc dẫn nguyên: PRJ-OBS-10 (tiêu đề nói PM/TL nhưng bảng gồm Member + dự án đã hết vai), PRJ-OBS-11 (menu chỉ khi PM/TL hiện tại nhưng route mở cho mọi người), PRJ-OBS-12 (chip "Thiếu PM/TL" cho dự án đã đóng), PRJ-OBS-13 (lọc "Loại dự án" chỉ trang đã tải), PRJ-OBS-14 (hai biến thể cùng route), PRJ-OBS-15 (Member/PM thấy Allocation đồng nghiệp), PRJ-OBS-16 (alert thiếu PM/TL cho người không xử lý được), PRJ-OBS-19 (lịch sử Head không hiển thị); TSK-OBS-1/2/6/7/8/9/11 (nhãn "Đã hoàn thành", chọn kỳ theo quý, nhãn vai "Team Leader" vs "Trưởng nhóm kỹ thuật (TL)", nộp từng phiếu 6–12 tab, form khoá im lặng, không điểm tạm tính); DSH-OBS-19 (không widget theo vai); GOL-01-OBS-2.

Mới ghi nhận:
- **ROLE-PT-OBS-1**: "Dự án của tôi" nêu "dự án bạn đảm nhiệm PM/TL" nhưng PM/TL chỉ có quyền **xem**; không có công cụ nào để PM/TL làm việc trên dự án (không quản thành viên, không theo dõi tiến độ chấm của đội).
- **ROLE-PT-OBS-2**: Cờ `isCurrentPmOrTl` chỉ phục vụ menu; BE tự suy quyền ở từng endpoint nên cựu PM/TL vẫn vào được dự án (không phải lỗi bảo mật nhưng lệch với "menu chỉ cho PM/TL hiện tại").
- **ROLE-PT-OBS-3**: Cờ `caps` chụp lúc đăng nhập/tải trang; `refreshUser` không có nơi gọi ⇒ đổi phân công giữa phiên không cập nhật menu tới khi tải lại [E].
- **ROLE-PT-OBS-4**: Quyền chấm gắn với phiếu đã sinh, không tái kiểm vai hiện tại ⇒ người hết vai vẫn nộp được phiếu đã giao (nếu còn Pending/Draft trong cửa sổ nộp).
- **ROLE-PT-OBS-5**: PM/TL không có màn xem phiếu mình đã chấm sau khi kỳ đóng ở dạng tổng hợp theo dự án; chỉ qua từng người ở TSK-01 (T1 theo người, nhóm theo kỳ).
- **ROLE-PT-OBS-6**: Ảnh crawl cho màn Dự án/Nhiệm vụ của `quangminh` là skeleton; bảng dự án PM/TL chưa có ảnh có dữ liệu (số liệu từ API).

## 11. Chưa xác minh [E]

1. Trải nghiệm **điền/lưu nháp/nộp** phiếu PM→Member/PM→TL/TL→Member (không có kỳ `Open`, cấm ghi); chặn `OUTSIDE_SUBMISSION_WINDOW`, `TASK_IMMUTABLE`, validate điểm 1/5.
2. Ảnh có dữ liệu của PRJ-02 cho PM/TL (ảnh hiện có là skeleton) và nội dung ảnh `quynhtrang|quangminh/tasks-participant-ID__own.png`, `projects-ID__own*.png` (chưa mở xem).
3. Cờ `isCurrentPmOrTl` khi HRBP đổi phân công **giữa phiên** (FE cập nhật khi nào).
4. Hành vi tổ hợp PM/TL + HRBP/Head (không có tài khoản demo).
5. `GET /projects/{id}` đối với dự án đã `Closed` mà PM đã hết vai (logic code cho phép vì còn bản ghi assignment; dữ liệu demo: COM, LRN đóng nhưng chưa thử với tài khoản liên quan).
6. Vị trí "PM/TL sau Open bị thay": phiếu Pending của PM cũ trong kỳ thật (không có dữ liệu; luồng `replace` chỉ HRBP).
