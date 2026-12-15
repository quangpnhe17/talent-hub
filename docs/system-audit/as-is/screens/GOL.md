# GOL – Mục tiêu phát triển (AS-IS)

> Đối chiếu lại với code lúc 09:33 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). `GoalsPage.tsx` đã ổn định (306 dòng, biên dịch được) và dùng bộ khung `@/shared/list`; cột "Mức độ" **không còn** trong bảng. `GoalDetailPage.tsx` không đổi. Chi tiết: `_evidence/reconcile-log-B.md`.

Phạm vi: module `GOL` (mục tiêu phát triển cá nhân `DevelopmentGoal`). Nguồn sự thật là code ở working tree tại thời điểm khảo sát (15/12/2026, khoảng 08:25). Trong lần khảo sát đầu `frontend/src/features/goals/GoalsPage.tsx` đang được sửa dở (có lúc Vite trả HTTP 500); sau đó file ổn định thành bản 306 dòng biên dịch được và đã được đối chiếu lại ở đây (xem GOL-01). Quan sát dữ liệu thực: API `GET` bằng 11 tài khoản demo (`hrbp1`, `head1`, `head2`, `hoaian`, `ducanh`, `thanhcong`, `quochuy`, `thihuong`, `haidang`, `quynhtrang`, `quangminh`). Tài liệu này không đề xuất giải pháp.

## Mục lục màn hình

| Mã | Tên | Route | Ghi chú |
|---|---|---|---|
| GOL-01 | Danh sách mục tiêu phát triển | `/goals` | 2 tab (`GOL-01.T1` Mục tiêu của tôi, `GOL-01.T2` Mục tiêu được giao), 1 popup `GOL-01.M1` Tạo mục tiêu |
| GOL-02 | Chi tiết mục tiêu phát triển | `/goals/:id` | 3 tab (`GOL-02.T1` Tổng quan, `T2` Tiến độ & minh chứng, `T3` Phản hồi), popup `GOL-02.M1` Nhập lý do, form nội tuyến `GOL-02.M2` Cập nhật tiến độ, `M3` Thêm minh chứng link/text, `M4` Tải tệp minh chứng |

Thống kê: 2 route, 5 tab, 4 popup/form (1 modal tạo, 1 modal lý do, 3 form nội tuyến trong tab T2 tính riêng M2–M4).

Giải thích trạng thái `GoalStatus` (BE `Models/Enums.cs:40`): `Draft` → `Pending` → `InProgress` → `InReview` → `Completed`; ngoài ra `Cancelled`. Luồng chuyển trạng thái xem mục "Vòng đời trạng thái" cuối tài liệu.

---

## GOL-01 – Danh sách mục tiêu phát triển
**Phân loại**: [A] cho nội dung chính; [D] cho phạm vi dữ liệu và đếm tab (chỉ đúng khi dữ liệu nằm gọn trong trang đầu 20 bản ghi, xem mục 3); [B] cho `PeriodSwitcher` (component `shared/components/PeriodSwitcher.tsx` hiện không còn nơi nào import). **Bằng chứng**: FE `frontend/src/features/goals/GoalsPage.tsx` (route `frontend/src/app/App.tsx:74`); BE `GoalsController.List` (`Controllers/GoalsController.cs:22`), `GoalService.ListAsync` (`Services/GoalService.cs:32-76`). Ảnh: `screenshots/<role>/goals.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/goals`, nằm trong layout chính, **không** có `ProtectedRoute` (`App.tsx:74`). BE `[Authorize]` ở mức controller (mọi người đăng nhập); không có policy theo role. Phạm vi thực tế do `GoalService` quyết định (mục 3).
- Sidebar: mục "Mục tiêu phát triển" trong nhóm "CÔNG VIỆC CÁ NHÂN" chỉ dựng khi người dùng **không** có quyền `people` (HRBP/Head) và không phải SysAdmin (`MainLayout.tsx:105-117`, nhánh `else if (!audit)`). Nghĩa là Nhân viên, Mentor, PM, TL thấy menu; **HRBP và Head không có menu `/goals`** (Head chỉ có "Phát triển & báo cáo", và `MainLayout.tsx:155,209` gán `/goals` về mục `/reports` để tô sáng). Lối vào khác: nút "Mục tiêu phát triển" và liên kết thẻ trên Dashboard cá nhân (`DashboardPage.tsx:177,202,267`), liên kết "Xem tất cả mục tiêu" ở trang Mentoring cá nhân (`MyMentoringPage.tsx:184`), liên kết từ `HeadDevelopment` ("Xem mục tiêu", `HeadDevelopment.tsx:149`), từ tab "Phát triển cá nhân" của hồ sơ nhân sự, từ chi tiết IDP.
- Mục đích nghiệp vụ theo code: danh sách mục tiêu phát triển năng lực (mỗi mục tiêu gồm: năng lực + mức hiện tại → mức đích + "hoạt động thực hành" + tiêu chí hoàn thành + hạn). Tiêu đề trang: "Mục tiêu phát triển", phụ đề "Thiết lập, cập nhật tiến độ và theo dõi các mục tiêu phát triển cá nhân." (`GoalsPage.tsx:152-155`).
- Đối tượng chính: người sở hữu mục tiêu (nhân viên) và Mentor hiện tại của họ.

### 2. Bố cục giao diện (trên → xuống)
Khung `ListLayout` (chiều cao khớp viewport, chỉ bảng cuộn bên trong):
1. Breadcrumb "Phát triển năng lực / Mục tiêu phát triển", tiêu đề, phụ đề (`PageHeader` từ `@/shared/list`, `GoalsPage.tsx:152-174`).
2. Nút `Tạo mục tiêu` (primary) bên phải tiêu đề. Hiển thị cho **mọi** role (không điều kiện).
3. Thanh tab `PageTabs` (`:176-183`): "Mục tiêu của tôi (n)", "Mục tiêu được giao (n)"; tab lưu trong URL (`?tab=assigned`).
4. `FilterBar` (dùng chung hai tab): ô tìm kiếm ("Tìm theo tên mục tiêu, năng lực..."), lọc Trạng thái, Loại năng lực, Mức mục tiêu, công tắc "Chỉ quá hạn", nút "Đặt lại" (luôn hiển thị, disabled khi không có lọc) (`:185-212`).
5. `DataTable` (`:214-263`, có cột STT `showIndex`, cột đầu và cột Thao tác được ghim khi cuộn ngang). Cột tab T1: Mục tiêu phát triển (tiêu đề = "hoạt động thực hành" in đậm + mô tả nhỏ 1 dòng) | Năng lực (+ loại năng lực dòng nhỏ) | Hạn hoàn thành | Tiến độ (thanh %) | Trạng thái | Thao tác ("Xem chi tiết"). Tab T2 thêm cột "Nhân sự" ở đầu (trước "Mục tiêu"). **Không có cột "Mức độ" (mức hiện tại → đích)** dù bộ lọc "Mức mục tiêu" vẫn có (ghi nhận trong bản đầu là sai so với code hiện tại).
6. Phân trang: `DataTable` không nhận `pagination` ⇒ phân trang phía client trên dữ liệu đã tải; thanh phân trang cố định dưới bảng "Hiển thị a – b trên N mục tiêu", "Số dòng/trang" (10/20/50/100, mặc định 20) (`DataTable.tsx:59-91,135`).
- Không có thẻ thống kê tổng quan. Không có nút xuất dữ liệu.
- Khác với bản trước của trang (đã bị thay): bản cũ có `PeriodSwitcher` (Năm + Q1–Q4), cột "Nhân sự" có "Tạo bởi", pagination server. Các thứ này **không còn** ở bản hiện tại (`PeriodSwitcher` không còn nơi nào import; `shared/utils/period.ts` còn dùng bởi `PlansPage` và `MyTasksPage`).

### 3. Phạm vi dữ liệu (BẮT BUỘC)
**BE** (`GoalService.ListAsync`, `GoalService.cs:44-66`):
- HRBP hoặc Head (`_currentUser.IsHrbp || IsHead`): **toàn bộ** mục tiêu của tổ chức (không lọc theo BU; hệ thống không có thực thể BU).
- Các role còn lại (Nhân viên/PM/TL/Mentor/SysAdmin): `g.EmployeeId == me` **hoặc** `g.EmployeeId` thuộc danh sách mentee hiện tại của `me` (bản ghi `MentorAssignment` có `StartOn <= hôm nay` và `EndExclusive` null hoặc `> hôm nay`, dòng 51-56). Mentee cũ (assignment đã kết thúc) **không** còn thấy.
- Query tùy chọn: `employeeId`, `status`, `overdueOnly` (quá hạn = `DueOn < hôm nay` và chưa `Completed`/`Cancelled`). Sắp xếp `UpdatedAt` giảm dần, phân trang `page`/`pageSize` (`PaginationHelper.Normalize`).
- Vai trò PM/TL (trưởng dự án) **không** mở rộng phạm vi (quan sát API: `quynhtrang`, PM, chỉ thấy mục tiêu của chính cô, 1 bản ghi).

**FE** (`GoalsPage.tsx:38-85`):
- Gọi `GET /goals?page=<page từ URL, mặc định 1>&pageSize=20` (không có bộ lọc client) hoặc `page=1&pageSize=150` khi đang dùng lọc client (tìm kiếm, loại năng lực, mức mục tiêu) (`:53-64`). `status` và `overdueOnly` gửi lên server. Không có nút nào đổi `page` (bảng phân trang client) nên thực tế luôn là trang 1 trừ khi sửa URL tay.
- Chia tab ở **client**: T1 = `g.employeeId === user.employeeId`, T2 = còn lại (`GoalsPage.tsx:67-72`). Số đếm trên tab tính trên danh sách đã tải về.
- Lọc client thêm: từ khóa (năng lực, tiêu đề, tên NV, mã NV), `competencyType`, `targetLevel`.
- Hệ quả (khớp/không khớp BE):
  - Trang không truyền `pagination` cho `DataTable` (phân trang client); khi không có lọc client chỉ tải `pageSize=20`. Dữ liệu thực: HRBP/Head có `total = 22` mục tiêu ⇒ 2 mục tiêu (cũ nhất theo `UpdatedAt`) không hiển thị cho tới khi người dùng bật một bộ lọc client (khi đó tải 150). [D]
  - Tên tab "Mục tiêu được giao": với Mentor là mục tiêu của mentee; với HRBP/Head là **toàn bộ mục tiêu của người khác** (không phải "nhân sự bạn phụ trách" như câu rỗng ở dòng 213 nói); với HRBP/Head, T1 hầu như luôn rỗng.
  - Quan sát API (tài khoản → số mục tiêu thấy): `hrbp1`/`head1`/`head2` = 22; `thanhcong` = 4 (3 chủ thể: An, Minh, chính mình); `quochuy` = 5; `ducanh` = 2; `haidang` = 3; `thihuong`/`quangminh`/`quynhtrang` = 1; `hoaian` = 2.

### 4. Chức năng
| Chức năng | Ai thực hiện | Đối tượng | Điều kiện | Kết quả | Popup/chuyển màn/đổi trạng thái | API | Phân loại |
|---|---|---|---|---|---|---|---|
| Xem danh sách | mọi role đăng nhập | mục tiêu trong phạm vi mục 3 | – | bảng theo tab | – | `GET /goals` | [A]/[D] |
| Tìm / lọc trạng thái / loại năng lực / mức đích / quá hạn | mọi role | danh sách đã tải | – | lọc | trạng thái + quá hạn qua server, còn lại client | `GET /goals?status=&overdueOnly=` | [A] |
| Tạo mục tiêu (Nháp) | Chủ sở hữu **hoặc** Mentor hiện tại của chủ sở hữu | `employeeId` | BE: `isOwner || isCurrentMentor`, nhân sự phải `Active` (`GoalService.cs:122-168`) | `Draft`, `Progress=0`, `CreatedById=me` | mở `GOL-01.M1` | `POST /goals` | [A] |
| Mở chi tiết | mọi role trong phạm vi | 1 mục tiêu | – | chuyển `/goals/:id` | nút "Xem chi tiết" (ActionCell) | – | [A] |
| Xuất dữ liệu | – | – | – | không có | – | – | không có |
| Sửa mục tiêu nháp / xóa | – | – | BE có `PATCH /goals/{id}` (`UpdateDraft`, chỉ người tạo, chỉ `Draft`) | – | FE không có nút sửa | `PATCH /goals/{id}` | [B] |

Không có endpoint xóa mục tiêu (không có `DELETE`).

### 5. Điều hướng & liên kết
- Đến từ: sidebar (không phải HRBP/Head), Dashboard cá nhân, Mentoring cá nhân, chi tiết IDP ("Xem mục tiêu"), tab "Phát triển cá nhân" của hồ sơ nhân sự, `HeadDevelopment` (cột Hành động), `MentoringDetailPage` (`MentoringDetailPage.tsx:73`).
- Dòng/nút "Xem chi tiết" → `/goals/:id` (`GOL-02`). Chỉ nút ở cột Thao tác dẫn đi; click cả dòng **không** mở (không có `onRow`).
- Sau tạo thành công: đóng popup, làm mới danh sách (`invalidateQueries(['goals'])`), ở lại `/goals`, mục tiêu mới ở trạng thái Nháp (không tự mở chi tiết).
- Không có liên kết sang hồ sơ nhân sự ở cột Nhân sự (`EmployeeCell` chỉ hiển thị tên).

### 6. Từng tab
#### GOL-01.T1 – Mục tiêu của tôi
- Mặc định (`tab` mặc định `mine`, `GoalsPage.tsx:38,42`). Hiển thị cho mọi role.
- Đối tượng: mục tiêu có `employeeId` = chính mình (dù ai tạo). Cột: STT | Mục tiêu | Năng lực | Hạn | Tiến độ | Trạng thái | Thao tác (không cột Nhân sự; không có cột Mức độ).
- Lọc dùng chung với T2 (state `searchText`, `compTypeFilter`, `targetLevelFilter`, `status`, `overdue` cùng một bộ). Đổi tab: dữ liệu tải về giữ nguyên, chỉ đổi phần client (`filteredGoals`); `page` reset về 1.
- Chức năng: xem, lọc, mở chi tiết, tạo. Câu rỗng: "Bạn chưa có mục tiêu phát triển nào." + gợi ý "Chọn "Tạo mục tiêu" ...".
- Quan sát: với nhân viên thường, toàn bộ mục tiêu của họ nằm ở T1; thực tế hầu hết mục tiêu trong dữ liệu mẫu do Mentor tạo (22/22 mục tiêu có `createdById ≠ employeeId`; sinh từ IDP, xem `IDP.md`), nhưng vẫn nằm ở "Mục tiêu của tôi".
- Trùng lặp: dữ liệu giống tab "Phát triển cá nhân" của hồ sơ nhân sự (mục Goals) và mục "Mục tiêu đang thực hiện" ở Dashboard.

#### GOL-01.T2 – Mục tiêu được giao
- Không mặc định. Hiển thị cho mọi role (kể cả không có mentee ⇒ rỗng: "Chưa có mục tiêu nào được giao cho nhân sự bạn phụ trách.").
- Đối tượng: mục tiêu của người khác trong phạm vi BE (mentee hiện tại; HRBP/Head: mọi người khác). Thêm cột đầu "Nhân sự" (tên, `EmployeeCell`).
- Mục tiêu "được giao" chỉ là cách gọi: không phụ thuộc người tạo (một mục tiêu do chính mentee tạo cũng nằm ở đây).
- Lọc, phân trang, nút: như T1. Không có thao tác hàng loạt.

### 7. Popup / Modal / Drawer / Form
#### GOL-01.M1 – Tạo mục tiêu phát triển (Nháp)
- Mở từ nút "Tạo mục tiêu" (`GoalsPage.tsx:265-303`). Khi mở, form được gán sẵn: `employeeId` = bản thân, `competencyType` theo `defaultCompetencyType(user.title)`, `startOn` = hôm nay, `dueOn` = hôm nay + 60 ngày, mức mặc định từ `COMPETENCY_FIELD_DEFAULTS`.
- Nhóm thông tin: (1) Nhân sự sở hữu mục tiêu (select: "Mã — Tên (Bản thân)" + các mentee hiện tại "(Mentee)"); (2) Năng lực: Loại năng lực, Năng lực cần phát triển (AutoComplete gợi ý theo loại), Mức hiện tại, Mức mục tiêu (`CompetencyFields`); (3) Hoạt động thực hành (≤ 200 ký tự); Mô tả chi tiết (≤ 2000); Tiêu chí hoàn thành (≤ 2000); Ngày bắt đầu; Hạn hoàn thành.
- Danh sách mentee lấy bằng `GET /mentor-assignments?activeOnly=true&mentorId=<me>&pageSize=50`, chỉ gọi khi popup mở. BE `MentoringService.ListAsync` cho non-HRBP/Head chỉ trả assignment của mình, nên Mentor thấy mentee; người không có mentee chỉ thấy "Bản thân".
- Validate FE: tất cả trường bắt buộc; mức đích phải cao hơn mức hiện tại (`CompetencyFields`). Validate BE: `ValidateGoalContent` (tiêu đề bắt buộc ≤ 200, mô tả ≤ 2000, tiêu chí ≤ 2000, `dueOn >= startOn`) và `CompetencyRules.Validate` (loại hợp lệ, năng lực bắt buộc ≤ giới hạn, `target > current`). FE không chặn `dueOn < startOn` (chỉ BE).
- Lưu: `POST /goals` → trạng thái `Draft`; thông báo "Tạo mục tiêu nháp thành công."; hủy: đóng, không lưu.
- Lưu ý: popup cho chọn Mentee nhưng không kiểm tra "có Mentor hiện tại" khi tạo; điều kiện `NO_ACTIVE_MENTOR` chỉ bị chặn lúc "Gửi xác nhận" (`GoalService.cs:222-225`).

### 8. Khác biệt giữa các role trên cùng màn
| Nội dung | Nhân viên (không Mentor) | Mentor | PM/TL | HRBP | Head |
|---|---|---|---|---|---|
| Menu sidebar | có | có | có | **không** | **không** (menu "Phát triển & báo cáo") |
| Phạm vi BE | của mình | mình + mentee hiện tại | giống Nhân viên/Mentor (không thêm quyền theo dự án) | toàn tổ chức | toàn tổ chức |
| Tab T2 | luôn rỗng | mentee | rỗng (trừ khi cũng là Mentor) | toàn bộ người khác | toàn bộ người khác |
| Nút "Tạo mục tiêu" | có, chỉ cho bản thân (select chỉ có "Bản thân") | có, cho bản thân + mentee | như Nhân viên | có nút; ô chọn chỉ liệt kê "Bản thân" và mentee của chính họ (nếu họ cũng là Mentor), nên thực tế chỉ tạo cho bản thân; BE vẫn chặn người khác bằng `GOAL_CREATE_FORBIDDEN` | như HRBP |
| Dữ liệu quan sát | `hoaian`: 2 | `thanhcong`: 4 | `quynhtrang`: 1 | `hrbp1`: 22 | `head1`: 22 |

SysAdmin: không có menu mục tiêu (nhóm quản trị), BE xử lý như Nhân viên (`IsHrbp`/`IsHead` false). Chưa kiểm chứng bằng tài khoản `sysadmin` có mentee hay không [E].

### 9. Quan sát UI/UX
- GOL-01-OBS-1: Trang chỉ tải 20 bản ghi khi không lọc và không có phân trang server (`GoalsPage.tsx:56-59,214`). Dữ liệu HRBP/Head `total=22` ⇒ 2 mục tiêu ẩn; số đếm trên tab (`mineCount`, `assignedCount`, dòng 67-68) tính trên 20 dòng đã tải, không phải tổng thực.
- GOL-01-OBS-2: Tên tab "Mục tiêu được giao" mang sắc thái giao việc nhưng định nghĩa chỉ là "không phải của tôi"; với HRBP/Head là toàn bộ tổ chức. Thông báo rỗng nói "nhân sự bạn phụ trách" không đúng cho HRBP/Head (`GoalsPage.tsx:222`). Xem thêm mục "Ranh giới" bên dưới.
- GOL-01-OBS-3: HRBP và Head không có menu vào danh sách này (`MainLayout.tsx:106-117`) dù BE cho họ xem toàn bộ; nút "Tạo mục tiêu" vẫn hiện cho họ trong khi họ không thể tạo cho người khác.
- GOL-01-OBS-4: Trạng thái "Quá hạn" **thay thế** nhãn trạng thái thật (`GoalsPage.tsx` cột Trạng thái: `isOverdue && s !== 'Completed' ? 'Quá hạn'`). Dữ liệu thực: 13/22 mục tiêu quá hạn, đều đang `InProgress`; người xem không thấy được "Đang thực hiện" hay "Chờ nghiệm thu" trên danh sách khi quá hạn. Công tắc "Chỉ quá hạn" được tính cùng định nghĩa.
- GOL-01-OBS-5: Nhãn trạng thái không đồng nhất giữa các màn: danh sách dùng "Nháp" (`GoalsPage.tsx:25`), chi tiết và hồ sơ nhân sự dùng "Bản nháp" (`shared/utils/labels.ts:37`).
- GOL-01-OBS-6: Cột "Mục tiêu phát triển" hiển thị "hoạt động thực hành" (`title`) làm tiêu đề, còn tiêu đề trang chi tiết lại là tên năng lực (`GoalDetailPage.tsx:322`): cùng một đối tượng được gọi bằng hai tên khác nhau giữa danh sách và chi tiết.
- GOL-01-OBS-7: Người tạo mục tiêu (`createdByName`) không hiển thị ở danh sách bản hiện tại (bản cũ có "Tạo bởi"); trong khi 22/22 mục tiêu thực tế do người khác (Mentor) tạo cho nhân viên. Người xem không phân biệt được mục tiêu tự lập với mục tiêu Mentor lập.
- GOL-01-OBS-8: Cột "Nhân sự" chỉ có ở tab T2 và không có liên kết hồ sơ; bộ lọc/ô tìm kiếm cho phép tìm theo mã NV nhưng cột không hiển thị mã NV.
- GOL-01-OBS-9: Bộ lọc "Mức mục tiêu" chỉ có 4 giá trị (Đang phát triển/Thành thạo/Nâng cao/Chuyên gia) (không có "Basic", trong khi `ProficiencyLevel` có 5 mức, `competency.ts:11-17`), vì mức đích phải cao hơn mức hiện tại.
- GOL-01-OBS-10 (đã hết hiệu lực): lỗi biên dịch tạm thời của `GoalsPage.tsx` trong lần khảo sát đầu đã được sửa; file hiện biên dịch được.
- GOL-01-OBS-11 (mới): Danh sách không hiển thị mức hiện tại → mức mục tiêu (không còn cột "Mức độ") nhưng vẫn cho lọc theo "Mức mục tiêu": người dùng lọc theo thuộc tính mà bảng không thể hiện (`GoalsPage.tsx:200-210` so với `:224-262`).

### 10. Chưa xác minh
- Giao diện thực trên trình duyệt (chưa chụp ảnh; ảnh chờ agent browser).
- Hành vi tạo mục tiêu (`POST`) không chạy vì brief chỉ cho phép `GET`.
- Tài khoản `sysadmin` truy cập `/goals`: chưa thử [E].

---

## GOL-02 – Chi tiết mục tiêu phát triển
**Phân loại**: [A] cho luồng chính; một số điều kiện là [D] (phụ thuộc Mentor hiện tại); chức năng sửa bản nháp là [B]; tải tệp minh chứng trên UI cho HRBP là [C] (nút hiện nhưng BE từ chối). **Bằng chứng**: FE `frontend/src/features/goals/GoalDetailPage.tsx` (route `App.tsx:75`); BE `GoalsController` (`:34-138`), `GoalService.GetByIdAsync` (`:78-120`), các hàm chuyển trạng thái (`:210-565`), `LocalFileStorage`. Ảnh: `screenshots/<role>/goals-detail.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/goals/:id`, không có `ProtectedRoute`. BE `GET /goals/{id}` cho phép: chủ sở hữu, Mentor **hiện tại** của chủ sở hữu, HRBP, Head; người khác nhận 403 (quan sát: `thihuong` xem mục tiêu của An → 403) (`GoalService.cs:93-94`).
- Điều hướng tới: từ GOL-01, Dashboard, IDP-02 (cột "Mục tiêu liên kết"), hồ sơ nhân sự, Mentoring (`MentoringDetailPage.tsx:73`, `MyMentoringPage.tsx:205`), `HeadDevelopment`.
- Mục đích: xem hồ sơ một mục tiêu, thực hiện vòng đời xác nhận → thực hiện → nghiệm thu, cập nhật tiến độ và minh chứng.
- Header: nút quay lại `/goals`, breadcrumb "Mục tiêu phát triển / <năng lực>", tiêu đề là tên năng lực (hoặc `title` nếu trống), phụ đề: pill trạng thái, pill "Quá hạn" nếu có, "Mã — Tên nhân sự". Hành động header phụ thuộc trạng thái và role (mục 4).
- Nếu nhân sự **chưa có Mentor** và mục tiêu chưa kết thúc: dải cảnh báo vàng "Nhân sự hiện chưa có Mentor…" (`GoalDetailPage.tsx:376-383`).

### 2. Bố cục giao diện
Header → (cảnh báo thiếu Mentor) → 3 tab (`Tabs`): "Tổng quan", "Tiến độ & minh chứng", "Phản hồi" (tab thứ 3 chỉ khi `canViewFeedbacks` và có ít nhất 1 phản hồi, dòng 388). Cuối trang là modal lý do (ẩn). Không có thống kê, không có tìm kiếm/lọc, không có phân trang (danh sách cập nhật và minh chứng cuộn trong ô `th-bounded-panel`).

### 3. Phạm vi dữ liệu
- Dữ liệu của **một** mục tiêu: tiêu đề/ mô tả/ tiêu chí, người tạo, tiến độ, toàn bộ lịch sử cập nhật tiến độ (`GoalUpdate`), toàn bộ minh chứng (`Evidence`), phản hồi liên quan (`Feedback.GoalId`).
- `canViewFeedbacks` (BE `GoalService.cs:97`) = chủ sở hữu **hoặc** Mentor hiện tại **hoặc Head**; **HRBP không được xem nội dung phản hồi** (BE bỏ trống mảng `feedbacks`). FE chỉ ẩn tab khi mảng rỗng, khớp BE.
- BE `isOwner`, `isCurrentMentor`, `hasCurrentMentor` được trả về để FE quyết định nút; FE tự tính thêm `isCreator = user.employeeId === goal.createdById`.
- Quan sát API: mục tiêu đang xem của `thanhcong` (Mentor của An): `isOwner=false`, `isCurrentMentor=true`, 3 cập nhật tiến độ, 0 minh chứng, 1 phản hồi. Toàn bộ 22 mục tiêu: 17 cập nhật tiến độ; **5 minh chứng, tất cả loại `Text`** (không có `Link`, `File`); 15/22 mục tiêu có đúng 1 phản hồi, 7/22 không có. Head (`head1`): `isOwner=false`, `isCurrentMentor=false`, `canViewFeedbacks=true`; HRBP (`hrbp1`) xem được chi tiết (200) nhưng `canViewFeedbacks=false`.

### 4. Chức năng
| Chức năng | Ai thực hiện | Đối tượng | Điều kiện (FE hiển thị / BE chặn) | Kết quả | Đổi trạng thái / popup | API | Phân loại |
|---|---|---|---|---|---|---|---|
| Xem chi tiết | chủ sở hữu, Mentor hiện tại, HRBP, Head | mục tiêu | BE 403 với người khác | 3 tab | – | `GET /goals/{id}` (trả ETag = `rowVersion`) | [A] |
| Gửi xác nhận | **người tạo** (`isCreator`) | mục tiêu `Draft` | FE: `Draft && isCreator`. BE: `Draft`, người tạo, và nhân sự **phải có Mentor hiện tại** (`NO_ACTIVE_MENTOR`) | `Draft → Pending`, xóa `ReturnReason` | không popup | `POST /goals/{id}/submit` (If-Match) | [A]/[D] |
| Xác nhận mục tiêu | **bên đối ứng** của người tạo: nếu chủ sở hữu tạo → Mentor hiện tại xác nhận; nếu Mentor tạo → chủ sở hữu xác nhận | mục tiêu `Pending` | FE: `Pending && !isCreator && ((createdBy==owner && isCurrentMentor) || (createdBy!=owner && isOwner))` (`GoalDetailPage.tsx:118-121`). BE: `EnsureCounterpartyPermissionAsync` (`GoalService.cs:645-659`) | `Pending → InProgress` | không popup | `POST /goals/{id}/confirm` | [A] |
| Trả về | như "Xác nhận" | mục tiêu `Pending` | lý do bắt buộc | `Pending → Draft`, lưu `ReturnReason` | mở `GOL-02.M1` ("Trả về bản nháp") | `POST /goals/{id}/return` {reason} | [A] |
| Cập nhật tiến độ | chủ sở hữu | mục tiêu `InProgress` | FE: `InProgress && isOwner`. BE: `EmployeeId==me`, `InProgress`, 0–100, ghi chú bắt buộc | cập nhật `Progress`, thêm `GoalUpdate` | form `GOL-02.M2` | `POST /goals/{id}/updates` | [A] |
| Thêm minh chứng link/text | chủ sở hữu | mục tiêu `InProgress` | BE: link phải là HTTPS tuyệt đối, nội dung ≤ 2000 | thêm `Evidence` | form `GOL-02.M3` | `POST /goals/{id}/evidences` (JSON) | [A] |
| Tải tệp minh chứng | chủ sở hữu | mục tiêu `InProgress` | FE: chấp nhận `.pdf,.png,.jpg,.jpeg`; BE: ≤ 10 MB, kiểm tra chữ ký tệp (magic bytes) PDF/PNG/JPEG | lưu tệp vào `LocalFileStorage` (khóa GUID + phần mở rộng), thêm `Evidence` kind `File` | form `GOL-02.M4` | `POST /goals/{id}/evidences/upload` (multipart) | [A]/[E] (chưa có dữ liệu mẫu loại File, không POST để thử) |
| Tải xuống tệp | chủ sở hữu, Mentor hiện tại, **Head** | minh chứng `File` | FE: nút hiện cho **mọi** người xem chi tiết (kể cả HRBP). BE `DownloadEvidenceAsync` (`GoalService.cs:426-448`): chỉ owner/Mentor hiện tại/Head, HRBP bị 403 `EVIDENCE_DOWNLOAD_FORBIDDEN` | tải tệp | – | `GET /evidences/{id}/download` | [A] cho owner/mentor/Head, [C] cho HRBP |
| Gửi nghiệm thu | chủ sở hữu | mục tiêu `InProgress` | FE: nút bị vô hiệu nếu `progress<100` hoặc chưa có minh chứng. BE: `Progress==100` (`PROGRESS_NOT_COMPLETE`), ≥1 minh chứng (`EVIDENCE_REQUIRED`), có Mentor hiện tại | `InProgress → InReview` | không popup | `POST /goals/{id}/request-review` | [A] |
| Hoàn thành mục tiêu | **Mentor hiện tại** | mục tiêu `InReview` | BE `IsCurrentMentorOfAsync` | `InReview → Completed`; nếu gắn mục tiêu với hạng mục IDP thì cập nhật trạng thái IDP (`RefreshLinkedPlanStatusAsync`) | không popup | `POST /goals/{id}/complete` | [A] |
| Yêu cầu sửa | Mentor hiện tại | mục tiêu `InReview` | lý do bắt buộc | `InReview → InProgress` + `ReturnReason` | `GOL-02.M1` ("Yêu cầu chỉnh sửa") | `POST /goals/{id}/request-changes` | [A] |
| Hủy mục tiêu | Mentor hiện tại | mọi trạng thái chưa `Completed`/`Cancelled` (kể cả `Draft`) | FE: `!isTerminal && isCurrentMentor`; BE tương tự, lý do bắt buộc | `→ Cancelled` + `CancelReason`; nếu thuộc IDP ⇒ IDP chuyển `NeedsAttention` | `GOL-02.M1` ("Hủy mục tiêu") | `POST /goals/{id}/cancel` | [A] |
| Sửa bản nháp | người tạo | mục tiêu `Draft` | BE `PATCH` có; FE không có nút/form | – | – | `PATCH /goals/{id}` | [B] |
| Ghi phản hồi | Mentor hiện tại | gắn `goalId` tùy chọn | **không có UI ở màn này** (UI ở Mentoring: `MentoringDetailPage.tsx:32`) | – | – | `POST /feedbacks` | [B] tại màn này |

Mọi thao tác đổi trạng thái gửi `If-Match: <rowVersion>` (kiểm tra đồng thời, `RowVersionHelper.VerifyIfMatch`). Evidence JSON/upload **không** dùng If-Match.

### 5. Điều hướng & liên kết
- Từ header: quay lại `/goals` (hoặc `-1`/lịch sử không dùng). Thông tin "Mã — Tên" không có liên kết sang hồ sơ nhân sự; không có liên kết sang IDP chứa mục tiêu này (BE có `planItemId` nhưng FE không hiển thị liên kết ngược; xem GOL-02-OBS-4).
- Sau mỗi thao tác trạng thái thành công: toast, đóng modal, `invalidate` các query `goal`, `goals`, `plans`; ở lại trang chi tiết.
- Liên kết liên quan hiển thị trên trang: duy nhất các minh chứng dạng Link mở tab mới (`rel="noopener noreferrer"`).

### 6. Từng tab
#### GOL-02.T1 – Tổng quan
- Mặc định. Hiển thị cho mọi người xem được trang.
- Nội dung: thanh `Steps` 5 bước ("Bản nháp", "Chờ xác nhận", "Đang thực hiện", "Chờ nghiệm thu", "Hoàn thành"/"Đã hủy"). Bước hiện tại theo `STEP_INDEX` (`GoalDetailPage.tsx:35-42`), `Cancelled` hiện ở vị trí bước 5 với màu lỗi. Bên dưới là `Descriptions`: Năng lực cần phát triển (+ nhãn loại), Mức năng lực, Hoạt động thực hành (`title`), Nhân sự (Mã — Tên), Người tạo, Tiến độ, Ngày bắt đầu, Hạn, Trạng thái, Mô tả, Tiêu chí hoàn thành, "Lý do trả về / yêu cầu sửa" (nếu có `ReturnReason`), "Lý do hủy" (nếu có `CancelReason`).
- Không có tìm kiếm/lọc. Trạng thái ảnh hưởng: chỉ hiển thị.

#### GOL-02.T2 – Tiến độ & minh chứng
- Không mặc định. Hiển thị cho mọi người xem được trang.
- Nội dung: (a) hai form nội tuyến "Cập nhật tiến độ" và "Thêm minh chứng hoàn thành" — **chỉ hiện khi `status==='InProgress' && isOwner`** (`GoalDetailPage.tsx:175`); (b) danh sách "Lịch sử cập nhật tiến độ (n)" (sắp xếp mới nhất trước; mỗi dòng: % tiến độ, tên người cập nhật, thời gian, ghi chú); (c) danh sách "Minh chứng (n)" (nhãn loại Liên kết/Ghi chú/Tệp đính kèm, tên tệp hoặc tên tác giả, thời gian, nội dung hoặc nút "Tải xuống").
- Đối tượng minh chứng: kind `Link` hiển thị đường dẫn bấm được (chỉ HTTPS theo BE); `Text` hiển thị nội dung; `File` hiển thị loại tệp và dung lượng KB.
- Chú ý: cột tác giả ở danh sách minh chứng loại Link/Text dùng `e.fileName || e.authorName`; với Text/Link không có `fileName` nên hiện tên tác giả; riêng khi tạo mới, BE trả `authorName` là tên **chủ mục tiêu** (`goal.Employee.FullName`, `GoalService.cs:361`) — giống tác giả thực vì chỉ owner được thêm.

#### GOL-02.T3 – Phản hồi
- Điều kiện hiển thị: `canViewFeedbacks && feedbacks.length > 0`. Với HRBP: không bao giờ hiện. Nếu chưa có phản hồi nào: tab biến mất (người dùng không biết có tính năng).
- Nội dung: danh sách "Phản hồi liên quan (n)": tên tác giả (Mentor), thời gian, nội dung (xuống dòng giữ nguyên). Chỉ đọc.
- Phản hồi được ghi ở Mentoring (MEN), không ghi được ở đây. 

### 7. Popup / Modal / Form
#### GOL-02.M1 – Nhập lý do (Trả về / Yêu cầu chỉnh sửa / Hủy mục tiêu)
- Một modal dùng chung, tiêu đề đổi theo hành động: "Trả về bản nháp", "Yêu cầu chỉnh sửa", "Hủy mục tiêu". Một trường "Lý do" (bắt buộc, FE `required`, BE `Validation` nếu rỗng). Nút "Xác nhận"/"Hủy". Lưu: gọi action tương ứng kèm `{reason}` và `If-Match`.
- Khi lưu thành công: toast "Cập nhật trạng thái mục tiêu thành công.", đóng modal, làm mới. Lỗi BE ánh xạ vào form (`handleApiFormError`).

#### GOL-02.M2 – Form "Cập nhật tiến độ" (nội tuyến, tab T2)
- Hiển thị khi `InProgress` và là chủ sở hữu. Trường: Tiến độ (%) số nguyên 0–100 (khởi tạo bằng tiến độ hiện tại), Ghi chú tiến độ (bắt buộc). Lưu = tạo bản ghi `GoalUpdate` (append-only) + cập nhật `Progress`. FE/BE đều không ép tiến độ không giảm (có thể nhập thấp hơn giá trị hiện tại).
- Sau lưu: toast "Đã cập nhật tiến độ.", reset form.

#### GOL-02.M3 – Form "Thêm minh chứng" (link/text, nội tuyến T2)
- Trường: Loại ("Đường dẫn tài liệu (HTTPS)" mặc định `Link` | "Ghi chú văn bản" `Text`), Nội dung/đường dẫn (bắt buộc; placeholder `https://...`). FE không kiểm tra HTTPS; BE kiểm tra với `Link` (`Uri` tuyệt đối, scheme HTTPS, ≤ 2000 ký tự).
- Sau lưu: "Đã thêm minh chứng."

#### GOL-02.M4 – Tải tệp minh chứng (nội tuyến T2)
- Nút "Tải tệp (PDF/PNG/JPEG, ≤10MB)" (`Upload`, `accept=".pdf,.png,.jpg,.jpeg"`, không hiện danh sách tệp). BE: bắt buộc `length>0`, ≤ 10 MB (`GoalService.MaxFileSizeBytes`, thêm `RequestSizeLimit` 12 MB), kiểm tra chữ ký tệp PDF `%PDF-`, PNG, JPEG; tên hiển thị `Path.GetFileName` cắt 255 ký tự; lưu vào thư mục `Storage:RootPath` bằng tên GUID (không dùng tên người dùng); nếu ghi DB lỗi thì xóa tệp (`DeleteIfExistsAsync`).
- Không có xem trước tệp; tải xuống qua `apiDownload` (có xác thực).

### 8. Khác biệt giữa các role trên cùng màn
| Thành phần | Chủ sở hữu | Mentor hiện tại | Người tạo (khác 2 trên, ví dụ Mentor cũ) | HRBP | Head | Người khác |
|---|---|---|---|---|---|---|
| Truy cập | được | được | không riêng (chỉ nếu thuộc nhóm khác) | được | được | 403 |
| Gửi xác nhận (Draft) | nếu là người tạo | nếu là người tạo | được nếu là người tạo (không kiểm tra còn là Mentor) | không | không | – |
| Xác nhận/Trả về (Pending) | nếu Mentor là người tạo | nếu chủ sở hữu là người tạo | không (người tạo bị chặn) | không | không | – |
| Cập nhật tiến độ / minh chứng | được (InProgress) | không | không | không | không | – |
| Gửi nghiệm thu | được | không | không | không | không | – |
| Hoàn thành / Yêu cầu sửa | không | được (InReview) | không | không | không | – |
| Hủy | không | được | không | không | không | – |
| Tab Phản hồi | có (nếu có phản hồi) | có | không riêng | không bao giờ | có | – |
| Tải tệp | được | được | không | FE hiện nút, BE 403 | được | – |

Head/HRBP **không có hành động nào** trên màn này (chỉ xem).

### 9. Quan sát UI/UX
- GOL-02-OBS-1: Người xem là Head/HRBP/người xem từ liên kết thấy chi tiết nhưng không có hành động; dải cảnh báo thiếu Mentor hiển thị cho cả họ dù họ không có quyền xử lý.
- GOL-02-OBS-2: Nút "Gửi nghiệm thu" bị vô hiệu khi `progress<100` hoặc chưa có minh chứng nhưng **không có thông báo lý do** (`GoalDetailPage.tsx:347-356`); người dùng phải tự suy ra.
- GOL-02-OBS-3: Người tạo bản nháp bị trả về (hoặc nháp mới) không có chức năng sửa (BE `PATCH` có, FE không); chỉ còn "Gửi xác nhận" lại nguyên nội dung, hoặc để Mentor "Hủy mục tiêu".
- GOL-02-OBS-4: Không có liên kết từ mục tiêu về IDP/hạng mục IDP nguồn (`planItemId` có trong `GoalDto` nhưng FE không dùng). Mô tả của mục tiêu sinh từ IDP là câu cố định "Mục tiêu phát triển từ IDP: <tên IDP>" (`IdpService.cs:237`), là văn bản duy nhất chỉ ra nguồn.
- GOL-02-OBS-5: Mục tiêu từ IDP có `CreatedBy` = Mentor nhưng được tạo thẳng ở `InProgress` (bỏ qua Nháp/Chờ xác nhận) khi nhân viên kích hoạt IDP; Steps hiển thị như đã đi qua các bước đầu. Người xem thấy "Người tạo" là Mentor mà không có dấu vết xác nhận riêng cho từng mục tiêu.
- GOL-02-OBS-6: Nhãn "Người tạo" trong Descriptions và `ReturnReason` dùng chung nhãn "Lý do trả về / yêu cầu sửa" cho cả hai chiều (Trả về Pending và Yêu cầu sửa InReview); `ReturnReason` không bị xóa khi mục tiêu quay lại `InReview` sau khi sửa (BE chỉ xóa khi `submit`, `GoalService.cs:228`) nên có thể hiển thị lý do cũ.
- GOL-02-OBS-7: Nút "Tải xuống" hiện cho HRBP nhưng BE trả 403 (`GoalDetailPage.tsx:260-271` so với `GoalService.cs:438`); dữ liệu mẫu hiện không có minh chứng dạng File nên chưa gặp.
- GOL-02-OBS-8: Tab "Phản hồi" biến mất khi không có phản hồi; phản hồi của Mentor ghi ở màn khác (Mentoring) nên chủ sở hữu mục tiêu không biết nơi tạo ra các phản hồi này từ màn mục tiêu.
- GOL-02-OBS-9: Tên "Người tạo", "Nhân sự", "Hoạt động thực hành" (thực chất là `title`) dùng thuật ngữ khác nhau giữa form tạo ("Hoạt động thực hành", ≤ 200) và tiêu đề trang (tên năng lực).
- GOL-02-OBS-10: Đơn vị đo tiến độ: 22 mục tiêu thực tế có 13 mục tiêu quá hạn (đều `InProgress`, tiến độ 0%–65%) đồng thời có mục tiêu `InProgress` ở 100% nhưng 0 minh chứng (mục tiêu của An, xem bởi `thanhcong`), tức là chưa gửi nghiệm thu được theo điều kiện BE; dữ liệu mẫu có trạng thái này.

### 10. Chưa xác minh
- Chưa chạy được các thao tác ghi (brief chỉ cho phép `GET`), nên hành vi `submit/confirm/return/request-review/complete/request-changes/cancel`, upload file, tải xuống chỉ xác nhận bằng đọc code.
- Dữ liệu mẫu hiện không có mục tiêu ở `Draft`, `Pending`, `InReview`, `Cancelled`: 22 mục tiêu chỉ có `InProgress` (17) và `Completed` (5). Các nhánh UI cho các trạng thái còn lại chưa quan sát được bằng dữ liệu thật.
- Hình thức hiển thị thực tế (ảnh): chờ.

---

## Vòng đời trạng thái mục tiêu (tổng hợp từ BE)

| Từ | Sang | Ai | Điều kiện BE | Hàm |
|---|---|---|---|---|
| (tạo tay) | `Draft` | chủ sở hữu hoặc Mentor hiện tại | nhân sự `Active` | `CreateAsync` |
| (kích hoạt IDP) | `InProgress` | **chủ sở hữu IDP kích hoạt**, mục tiêu tạo bởi hệ thống với `CreatedById = Mentor của IDP` | IDP `Draft` | `IdpService.ActivateAsync` (`:204-254`) |
| `Draft` | `Pending` | người tạo | có Mentor hiện tại | `SubmitAsync` |
| `Pending` | `InProgress` | bên đối ứng của người tạo | không phải người tạo | `ConfirmAsync` |
| `Pending` | `Draft` | bên đối ứng | lý do | `ReturnAsync` |
| `InProgress` | `InReview` | chủ sở hữu | 100% + ≥1 minh chứng + có Mentor | `RequestReviewAsync` |
| `InReview` | `Completed` | Mentor hiện tại | – | `CompleteAsync` |
| `InReview` | `InProgress` | Mentor hiện tại | lý do | `RequestChangesAsync` |
| bất kỳ chưa kết thúc | `Cancelled` | Mentor hiện tại | lý do | `CancelAsync` |

"Ai xác nhận": **Mentor hiện tại** nếu chủ sở hữu tự lập; **chủ sở hữu** nếu Mentor lập (hai chiều). "Ai nghiệm thu/hoàn thành": luôn là **Mentor hiện tại** (không ai khác, kể cả Head/HRBP). PM/TL không tham gia bất kỳ bước nào.

## Ranh giới Goals – IDP – Mentoring – Task (bằng chứng code)
- Mục tiêu **không giao như "task"**: không có người nhận việc ngoài chủ sở hữu, không có SLA/phân công; `DevelopmentGoal.EmployeeId` là người thực hiện, `CreatedById` là Mentor hoặc chính họ. Task đánh giá (`AssessmentTask`/phiếu đánh giá, màn `TSK`) là thực thể khác hoàn toàn, không có khóa liên kết với `DevelopmentGoal`.
- Mentor **có thể lập mục tiêu cho mentee** (`GoalService.cs:133-137`) và mentee có quyền xác nhận/trả về (`:653-658`); đây là cơ chế "Mentor đề xuất – nhân viên đồng ý" nhưng gắn tên tab "được giao" ở GOL-01.T2.
- Mục tiêu sinh từ IDP bỏ qua bước xác nhận riêng (nhân viên đồng ý cả IDP một lần, xem `IDP.md`).
- Mentoring: phản hồi (`Feedback`) có thể gắn `GoalId` nhưng ghi ở Mentoring; Mentoring xem lại danh sách mục tiêu của mentee (`MentoringService.cs:77-97,123-129`).
