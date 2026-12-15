# HIS / RPT – Lịch sử cá nhân và Báo cáo (AS-IS)

> Đối chiếu lại với code lúc 09:28 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). `ReportsPage.tsx`, `HeadDevelopment.tsx` (08:31) và `EmployeeTrackingView.tsx` đã đổi sang bộ `shared/list` (list-redesign) sau khi tài liệu này được viết; `MyHistoryPage.tsx` và toàn bộ BE báo cáo không đổi. Hành vi chung của `DataTable` (sắp xếp client ở mọi cột có `dataIndex`, hành động dạng icon+tooltip, thanh phân trang chỉ hiện khi >20 dòng ở bảng nhúng) xem đầu `CYC.md`.

Phạm vi: `HIS` (lịch sử cá nhân, `MyHistoryPage`) và `RPT` (báo cáo: `ReportsPage` cho HRBP, `HeadDevelopment` "Phát triển & báo cáo" cho Head). Nguồn: code working tree ngày 15/12/2026; quan sát API `GET` bằng `hrbp1`, `head1`, `head2`, `hoaian`, `ducanh`, `thanhcong`, `quochuy`, `thihuong`, `haidang`, `quynhtrang`, `quangminh`. Không đề xuất giải pháp.

## Mục lục màn hình

| Mã | Tên | Route | Ghi chú |
|---|---|---|---|
| HIS-01 | Lịch sử cá nhân (Theo dõi năng lực cá nhân, mở ở tab "Lịch sử năng lực") | `/my/history` | tái sử dụng `EmployeeTrackingView` với 5 tab: `HIS-01.T1` Thông tin nhân viên, `T2` Kết quả đánh giá, `T3` Lịch sử năng lực (mặc định), `T4` Phát triển cá nhân, `T5` Dự án & Mentoring |
| RPT-01 | Báo cáo Nhân tài & Độ phủ Đánh giá (bản HRBP) | `/reports` (khi không phải Head) | không tab; 3 bộ lọc |
| RPT-02 | Phát triển & báo cáo (bản Head) | `/reports` (khi `isHead`) | 4 tab: `RPT-02.T1` Tổng quan (mặc định), `T2` IDP, `T3` Mentoring, `T4` Báo cáo |

Thống kê: 3 route-vai trò (2 route thật `/my/history`, `/reports`; `/reports` có 2 biến thể giao diện), 9 tab (5 + 4), 0 popup, 0 chức năng xuất dữ liệu.

Điểm chung cần biết trước:
- **Không có chức năng xuất dữ liệu** ở bất kỳ màn nào trong phạm vi này: FE không có nút xuất/tải báo cáo (grep `export|xlsx|csv|download` trong `features/reports`, `features/history` không có kết quả liên quan), BE `ReportsController` không có endpoint xuất (`Controllers/ReportsController.cs`, chỉ có `dashboard`, `me/history`, `reports/development`, `reports/talent`, `audit-logs`).
- Hệ thống không có thực thể BU/đơn vị: "báo cáo của BU" của Head thực tế là toàn bộ nhân sự `Active` của tổ chức (`ReportingService.cs:27-28`), không giới hạn theo BU/dự án.

---

## HIS-01 – Lịch sử cá nhân
**Phân loại**: [A] cho nội dung; [D] vì chỉ đến được từ nút trên Dashboard cá nhân; endpoint chuyên dụng `GET /me/history` là [B] (FE không gọi). **Bằng chứng**: FE `frontend/src/features/history/MyHistoryPage.tsx` (8 dòng, bọc `EmployeeTrackingView` với `initialTab="history"`), `frontend/src/features/employees/EmployeeTrackingView.tsx` (1049 dòng); route `frontend/src/app/App.tsx:130`; BE `EmployeeService.GetTrackingAsync` (`Services/EmployeeService.cs:211-358`), `ReportingService.GetMyHistoryAsync` (`:419-439`), `ReportsController.MyHistory` (`:25-29`). Ảnh: `screenshots/<role>/my-history.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/my/history`, không `ProtectedRoute` (mọi người đăng nhập). `MyHistoryPage` lấy `user.employeeId` của chính mình và gọi `GET /employees/{employeeId}/tracking` (không có tham số cycle khi mới vào).
- Điều hướng: **không có mục sidebar** (sidebar chỉ có `/my/results` "Kết quả cá nhân" trong nhóm "CÔNG VIỆC CÁ NHÂN" và tô sáng `/my/results` cho cả `section==='my'`, `MainLayout.tsx:152,206`). Lối vào duy nhất trong UI: nút liên kết "Xem lịch sử các kỳ" ở Dashboard cá nhân, trong ô "Kết quả đánh giá gần nhất" (`DashboardPage.tsx:256`), ô này chỉ hiển thị khi có kết quả đã công bố (`data.myLatestCycleName`). Dashboard của HRBP và Head là giao diện khác (`HrbpDashboard`, `HeadDashboard`) không có nút này nên HRBP/Head chỉ vào được bằng cách gõ URL.
- Mục đích theo code: người dùng xem lịch sử các kỳ đã công bố của chính mình (điểm Hiệu suất/Tiềm năng, ô 9-Box, nhận xét tổng hợp) kèm biểu đồ xu hướng.
- Đối tượng: bản thân người đăng nhập (mọi role có hồ sơ nhân sự).

### 2. Bố cục giao diện
Header theo `EmployeeTrackingView` (không nhúng): nút quay lại "Tổng quan" (`/`), breadcrumb "Tổng quan / Theo dõi năng lực cá nhân", tiêu đề "<avatar> Họ tên (Mã)", phụ đề: chức danh · cấp bậc, pill trạng thái làm việc, pill "Phân bổ: n% (m dự án)" (đỏ nếu > 100%), pill "Cần xác nhận Allocation" nếu có xung đột. Dưới là `Tabs` 5 tab (xem mục 6); tab mở sẵn là "Lịch sử năng lực". Không có thống kê tổng, không bộ lọc toàn trang, không phân trang.

### 3. Phạm vi dữ liệu (BẮT BUỘC)
**BE** (`GetTrackingAsync`, `EmployeeService.cs:211-358`), người gọi = chính chủ (`isOwn`):
- Quyền truy cập: HRBP, Head, chính chủ, hoặc Mentor hiện tại của đối tượng; còn lại 403. Với `/my/history` luôn là chính chủ.
- Kết quả hiển thị (`availableCycles`, `competencyHistory`): `isOwn` ⇒ `canSeeUnpublished=false` ⇒ chỉ kết quả của kỳ `Published` hoặc `Closed` (`:254-263`). (HRBP/Head xem **người khác** thì thấy thêm `Reviewing`/`Approved`; Head xem chính mình vẫn chỉ thấy kỳ đã công bố.)
- `goals` = **mọi** mục tiêu của nhân sự (không lọc trạng thái/kỳ); `developmentPlans` = **mọi** IDP của nhân sự (cả `Cancelled`); `projectAssignments` = mọi phân công dự án (cả đã kết thúc); `mentorAssignments` = mọi quan hệ Mentor/Mentee có liên quan (cả đã kết thúc, cả khi là Mentor của người khác).
**FE**: không lọc thêm; hiển thị nguyên xi (chỉ tính `isActive` để phân nhóm). Tab "Lịch sử năng lực" = `competencyHistory`; số ở nhãn tab là `competencyHistory.length`. Trong tab "Kết quả đánh giá" có bộ chọn kỳ (`availableCycles`) và dữ liệu chọn qua `GET …/tracking?cycleId=`.
**Quan sát API**: `hoaian`, `ducanh`, `thanhcong`, `quochuy`, `haidang`, `thihuong`, `quynhtrang`, `quangminh` đều có 3 kết quả lịch sử (3 kỳ Q1–Q3/2026 đã `Closed`); `hrbp1`, `head1` có 0 điểm lịch sử cá nhân (`GET /me/history` trả mảng rỗng). Kỳ Q4/2026 (`Draft`) không xuất hiện.
**So sánh**: dữ liệu của tab "Lịch sử năng lực" và endpoint `GET /me/history` (`HistoryPointDto`: kết quả cá nhân của kỳ `Published`/`Closed`) cùng tập, nhưng FE chỉ dùng `tracking`; `GET /me/history` không có nơi gọi trong FE (grep `me/history` chỉ có ở BE) [B].

### 4. Chức năng
| Chức năng | Ai thực hiện | Đối tượng | Điều kiện | Kết quả | Popup/chuyển màn | API | Phân loại |
|---|---|---|---|---|---|---|---|
| Xem lịch sử năng lực (biểu đồ + bảng) | bản thân | kết quả đã công bố của mình | có ≥1 kết quả đã công bố (nếu không: "Chưa có lịch sử kỳ đánh giá đã công bố.") | biểu đồ 2 đường + bảng | – | `GET /employees/{me}/tracking` | [A] |
| Chuyển tab (Thông tin, Kết quả, Phát triển, Dự án & Mentoring) | bản thân | cùng dữ liệu `tracking` | – | đổi nội dung (không tải lại) | – | – | [A] |
| Chọn kỳ ở tab "Kết quả đánh giá" | bản thân | kỳ đã công bố | ≥1 kỳ | tải lại kết quả chi tiết kỳ đó | – | `GET …/tracking?cycleId=` | [A] |
| Mở IDP / Mục tiêu / Dự án từ tab | bản thân | liên kết | – | chuyển `/plans/:id`, `/goals/:id`, `/projects/:id` | – | – | [A] |
| Xuất dữ liệu | – | – | – | không có | – | – | không có |
| Tạo/sửa dữ liệu | – | – | – | màn chỉ đọc (xem lưu ý T2 bên dưới) | – | – | – |

### 5. Điều hướng & liên kết
- Đến từ: nút "Xem lịch sử các kỳ" trên Dashboard cá nhân. Quay lại: nút "Tổng quan" → `/`.
- Từ tab T4: tiêu đề IDP → `/plans/:id`; tên năng lực mục tiêu → `/goals/:id`. Từ T5: dự án → `/projects/:id`. Từ T2: "Xem IDP liên kết" → `/plans/:id` (khi kết quả đã có IDP).
- Dòng bảng lịch sử không click được (không dẫn tới kết quả chi tiết của kỳ đó); muốn xem kỳ cụ thể phải sang tab T2 và chọn kỳ.

### 6. Từng tab
#### HIS-01.T1 – Thông tin nhân viên
- Không mặc định. Hiển thị cho mọi người dùng màn. Nội dung: "Thông tin cơ bản" (mã, họ tên, email, chức danh, cấp bậc, ngày vào, trạng thái, phân bổ hiện tại, Mentor hiện tại, dự án đang tham gia, "Đang hướng dẫn (Mentor)" nếu là Mentor) và "Kỹ năng & Chứng chỉ" (kỹ thuật, ngoại ngữ, kỹ năng khác, chứng chỉ). Chỉ đọc. Trùng với hồ sơ `/employees/:id` (cùng component).
#### HIS-01.T2 – Kết quả đánh giá
- Hiển thị cho mọi người dùng màn. Bộ chọn "Kỳ đánh giá" (nhãn "Tên kỳ (ngày – ngày)"), tag trạng thái kết quả, liên kết "Xem IDP liên kết". Phần chi tiết điểm và 9-Box do component `CycleResultSection` (cùng file, dòng 587 trở đi, thuộc nhóm RES). Cùng nội dung màn `/my/results` (tab mặc định `results`). Các nút hành động trong `CycleResultSection` (hiệu chỉnh/phê duyệt, `POST /results/{id}/…`) có tồn tại trong cùng component; chưa kiểm tra mặt hiển thị cho trường hợp xem bản thân [E]; chi tiết ở tài liệu RES.
#### HIS-01.T3 – Lịch sử năng lực (n) (mặc định ở route này)
- Mặc định khi vào `/my/history` (`initialTab="history"`). Biểu đồ đường (`recharts`) Hiệu suất (xanh dương) và Tiềm năng (xanh lá), trục Y 1–5 (nấc 1, 2, 2.5, 3, 3.75, 4, 5), trục X là tên kỳ (từ cũ đến mới). Bảng `DataTable` (`EmployeeTrackingView.tsx:371-396`): Kỳ đánh giá | Hiệu suất | Tiềm năng | Phân loại 9-Box (badge "Ô n · tên nhóm" hoặc badge vàng "Thiếu dữ liệu") | Nhận xét tổng hợp (cắt dòng, rộng 280). Không lọc, không phân trang (`pagination={false}`); bấm tiêu đề cột để sắp xếp client (mới sau redesign). Rỗng: "Chưa có kỳ đánh giá đã công bố."
- Dữ liệu: các kết quả `Published`/`Closed` của chính chủ; thứ tự bảng là mới nhất trước (theo `availableCycles`), biểu đồ đảo lại để cũ → mới. Điểm `null` (thiếu dữ liệu) ngắt đường (`connectNulls=false`).
#### HIS-01.T4 – Phát triển cá nhân (n)
- Nhãn đếm `goals.length + developmentPlans.length`. Hai bảng `DataTable` không phân trang: "Kế hoạch phát triển (IDP)" (Kế hoạch | Kỳ đánh giá | Mentor | Tiến độ mục tiêu = thanh % `ProgressCell` (từ `completedItems/totalItems`, **không còn hiện `x/y`**) | Trạng thái badge) và "Mục tiêu phát triển (Goals)" (Năng lực/hoạt động | **Hạn hoàn thành** (chỉ ngày hạn `dueOn`, không còn khoảng `bắt đầu → hạn`) | Tiến độ = thanh % | Trạng thái badge) (`EmployeeTrackingView.tsx:403-478`). Câu rỗng có hướng dẫn ("IDP chỉ tạo được từ kết quả của kỳ đã công bố, bởi Mentor hiện tại.", "Mentor hoặc chính nhân sự có thể tạo mục tiêu ở màn Mục tiêu phát triển."). Trùng dữ liệu với GOL-01.T1 và IDP-01 của chính mình.
#### HIS-01.T5 – Dự án & Mentoring (n)
- Hai bảng `DataTable` không phân trang: "Timeline Dự án, Vai trò & Tỷ lệ phân bổ (Allocation %)" (Dự án – chỉ **tên dự án**, không còn kèm mã | Vai trò | Allocation | Từ ngày | Đến ngày | Hiệu lực) và "Timeline Mentoring (Minh chứng năng lực)" (Quan hệ | Từ ngày | Đến ngày | Lý do ("—" nếu trống) | Trạng thái) (`:481-585`). Chú thích "Hoạt động Mentoring độc lập với tỷ lệ Allocation dự án và được dùng làm minh chứng phát triển, không tạo trục điểm riêng trên 9-Box." Câu rỗng của Mentoring nhắc "HRBP phân công tại màn Mentoring" dù người xem là nhân viên.
- Chuyển tab: dữ liệu giữ nguyên (chung một lần tải `tracking`); chỉ đổi `activeTab`.

### 7. Popup / Modal / Drawer / Form
Không có popup riêng trên `/my/history`. (Component `CycleResultSection` ở T2 có các form/hộp thoại hiệu chỉnh/phê duyệt của nhóm RES, không thuộc tài liệu này.)

### 8. Khác biệt giữa các role trên cùng màn
- `/my/history` luôn của **bản thân**, nên mọi role cùng bố cục và quyền (không có nhánh theo role trong `MyHistoryPage`).
- Khác biệt chỉ ở dữ liệu cá nhân và khả năng vào màn: nhân viên/Mentor/PM/TL vào qua Dashboard cá nhân; HRBP/Head không có nút (chỉ gõ URL); `sysadmin` có hồ sơ nhân sự nhưng Dashboard của SysAdmin riêng (chưa kiểm chứng nút) [E].
- Khi HRBP/Head xem lịch sử **của người khác** (qua `/employees/:id`) cùng component nhưng thấy thêm kết quả kỳ `Reviewing`/`Approved` (BE `canSeeUnpublished`) – không thuộc `/my/history`.

### 9. Quan sát UI/UX
- HIS-01-OBS-1: Màn "Lịch sử" không có mục menu; chỉ vào từ nút nhỏ (dạng link) trong ô "Kết quả đánh giá gần nhất" của Dashboard; sidebar không có mục tương ứng và tô sáng "Kết quả cá nhân" (`MainLayout.tsx:152,206`).
- HIS-01-OBS-2: `/my/history`, `/my/results?tab=history` và `/employees/:id?tab=history` là **cùng một component** (`EmployeeTrackingView`) với đủ 5 tab; `MyHistoryPage` chỉ chọn sẵn tab thứ ba. Người dùng vào "Lịch sử" nhưng thấy cả "Thông tin nhân viên", "Kết quả đánh giá", "Phát triển cá nhân", "Dự án & Mentoring" – tên màn ("Theo dõi năng lực cá nhân" trong breadcrumb) không khớp tên route/nút ("Lịch sử").
- HIS-01-OBS-3: Tab "Phát triển cá nhân" trộn IDP và Goals của chính người dùng, trùng với `/plans` và `/goals`; tab "Dự án & Mentoring" trộn dự án và quan hệ Mentoring trong cùng màn lịch sử điểm.
- HIS-01-OBS-4: Dữ liệu hiển thị cùng hai nguồn BE (`/employees/{id}/tracking` dùng thật; `/me/history` không dùng) – hai API cùng nội dung cho một nhu cầu.
- HIS-01-OBS-5: Bảng lịch sử không có liên kết sang chi tiết kỳ tương ứng; không có cột kỳ quan sát/ngày công bố dù BE `EmployeeResultSummaryDto` có `PublishedAt`.
- HIS-01-OBS-6: Trục Y của biểu đồ có các nấc "2.5" và "3.75" (`EmployeeTrackingView.tsx` trục `YAxis ticks`) mà không có chú giải ý nghĩa.
- HIS-01-OBS-7: Với Head/HRBP bản thân không có kết quả (0 điểm), tab trống nhưng người dùng vẫn mở màn được theo URL; không có menu dẫn tới.

### 10. Chưa xác minh
- Hiển thị thực tế (ảnh chờ); nút hành động trong `CycleResultSection` khi xem bản thân (nhóm RES) [E].
- Dashboard của `sysadmin` có nút "Xem lịch sử các kỳ" hay không [E].

---

## RPT-01 – Báo cáo Nhân tài & Độ phủ Đánh giá (bản HRBP)
**Phân loại**: [A] cho màn; một số mô tả thẻ là [E] (xem mục 9). **Bằng chứng**: FE `frontend/src/features/reports/ReportsPage.tsx` (route `App.tsx:132-138`, hàm `TalentReport` dòng 27-177); BE `ReportsController.TalentReport` (`:46-55`), `ReportingService.GetTalentReportAsync` (`ReportingService.cs:441-504`). Ảnh: `screenshots/hrbp/reports.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/reports`; FE guard `ProtectedRoute access="people"` = `isHrbp || isHead` (`workspaceAccess.ts:4`, `App.tsx:132-138`). BE: `GetTalentReportAsync` chỉ HRBP hoặc Head (403 với người khác). Khớp.
- `ReportsPage` rẽ nhánh theo role: `isHead` ⇒ `HeadDevelopment` (RPT-02), còn lại ⇒ `TalentReport` độc lập (RPT-01). Một người vừa HRBP vừa Head sẽ nhận bản Head.
- Sidebar: nhóm "PHÁT TRIỂN" → "Báo cáo nhân tài" (`NAV.REPORTS`), chỉ trong nhóm của người có quyền `people` (`MainLayout.tsx:100-103`).
- Mục đích: tổng hợp phân bổ 9-Box, độ phủ theo nguồn đánh giá và điểm trung bình theo cấp bậc **theo một kỳ**. Phụ đề: "Tổng hợp phân bổ 9-Box, độ phủ theo nguồn đánh giá và điểm trung bình theo cấp bậc." (`ReportsPage.tsx:64`; header dạng `PageHeader` với breadcrumb "Báo cáo > Báo cáo nhân tài").

### 2. Bố cục giao diện
Header (tiêu đề "Báo cáo Nhân tài & Độ phủ Đánh giá" + phụ đề) → thanh lọc: **Kỳ đánh giá** (select, nhãn "Tên kỳ — trạng thái", mặc định kỳ đầu tiên có trạng thái `Published`/`Closed`/`Reviewing`, nếu không có thì kỳ đầu danh sách, `:44-46`), **Cấp bậc** (select "Tất cả" + Fresher…Head of Department), **Dự án** ("Tất cả" + mã — tên; tối đa 100 dự án), nút "Đặt lại" (disabled khi chưa lọc; chỉ xóa Cấp bậc/Dự án, **không** đổi kỳ) – toàn bộ trong `FilterBar` (`:68-82`) → lưới 6 thẻ chỉ số → biểu đồ cột "Phân bổ theo 9-Box" (Ô 1–9, trục Y số nhân sự) → bảng `DataTable` "Tổng hợp theo Cấp bậc" (Cấp bậc | Tổng tham gia | Đủ dữ liệu | Thiếu dữ liệu | TB Hiệu suất | TB Tiềm năng; không phân trang; **bấm tiêu đề cột để sắp xếp client** – mọi cột có `dataIndex`).
Sáu thẻ: "Đủ điều kiện / Loại trừ" (`eligible / excluded`), "Đủ dữ liệu 9-Box", "Chưa đủ dữ liệu", "Tỷ lệ đánh giá (PM)", "(TL)", "(Mentor)" (độ phủ trung bình theo nguồn, định dạng %).

### 3. Phạm vi dữ liệu (BẮT BUỘC)
- **BE**: toàn bộ `CycleParticipant` của kỳ được chọn (mọi nhân sự trong kỳ, không giới hạn theo role báo cáo; HRBP và Head thấy **cùng** nội dung). Lọc server `grade` (cấp bậc nhân sự) và `projectId` (người tham gia có ít nhất một phiếu `AssessmentTask` thuộc dự án đó, `:459-462`). Chỉ nhân sự "Eligible" được đưa vào kết quả/độ phủ/phân bổ; "Excluded" chỉ đếm. 9-Box chỉ đếm kết quả "đủ dữ liệu" (`RawBox` có giá trị); độ phủ trung bình lấy trên mọi kết quả của nhân sự Eligible (kể cả thiếu dữ liệu). Không lọc theo quyền xem từng cá nhân (HRBP xem tổng hợp, không bị chặn như nội dung phản hồi).
- **FE**: gọi `GET /reports/talent?cycleId=&grade=&projectId=` (bật khi có `cycleId`), không lọc thêm. Danh sách kỳ: `GET /cycles?pageSize=50`; dự án: `GET /projects?pageSize=100` (bị cắt ở 100). Bộ chọn cấp bậc cố định 7 giá trị (`GRADE_OPTIONS`, `labels.ts:105-113`) trong khi dữ liệu có nhân sự cấp "Director" (ví dụ Trần Quốc Bảo) không có trong bộ lọc.
- **Quan sát API** (`hrbp1`):
| Kỳ | trạng thái | Đủ điều kiện / Loại trừ | Đủ dữ liệu / Thiếu | PM coverage TB |
|---|---|---|---|---|
| Q4/2026 | Draft | 52 / 1 | 0 / 0 | 0 |
| Q3/2026 | Closed | 48 / 2 | 42 / 6 | 89,58% |
| Q2/2026 | Closed | 44 / 1 | 40 / 4 | 86,36% |
| Q1/2026 | Closed | 40 / 0 | 35 / 5 | 80% |
Mặc định HRBP rơi vào Q3/2026 (kỳ `Closed` đầu tiên trong danh sách), có 8 ô 9-Box có người; bảng cấp bậc Q3 gồm 5 dòng theo thứ tự **chữ cái** của tên cấp bậc (Fresher, Junior, Lead, Middle, Senior) chứ không theo thâm niên.

### 4. Chức năng
| Chức năng | Ai thực hiện | Đối tượng | Điều kiện | Kết quả | API | Phân loại |
|---|---|---|---|---|---|---|
| Xem báo cáo theo kỳ | HRBP, Head | kỳ đánh giá | có kỳ | thẻ + biểu đồ + bảng | `GET /reports/talent` | [A] |
| Lọc theo kỳ / cấp bậc / dự án | HRBP, Head | tập tham gia | – | cập nhật báo cáo (server) | cùng API | [A] |
| Xuất báo cáo | – | – | – | **không có** | – | không có |
| Drill-down (bấm cột/ô để xem danh sách người) | – | – | – | không có: cột biểu đồ chỉ có tooltip | – | không có |
| Đổi cách sắp xếp | HRBP, Head | dòng cấp bậc | – | bấm tiêu đề cột trong bảng cấp bậc: sắp xếp client (mới sau redesign; mặc định vẫn là thứ tự BE theo chữ cái) | client | [A] |

### 5. Điều hướng & liên kết
- Đến từ sidebar "Báo cáo nhân tài" (HRBP). Không có liên kết đi tới danh sách nhân sự, kết quả hay 9-Box từ các thẻ/biểu đồ; không có liên kết từ báo cáo sang `/cycles/:id/nine-box` hay `/employees`.
- Đối với kỳ chưa đủ dữ liệu: nếu chưa có kỳ nào thì hiện thông báo "Chọn một kỳ đánh giá để xem báo cáo."; nếu lỗi: `WorkspaceQueryError` có nút thử lại.

### 6. Từng tab
Không có tab. (Bản Head dùng cùng thân báo cáo ở tab T4, xem RPT-02.T4.)

### 7. Popup / Modal / Form
Không có.

### 8. Khác biệt giữa các role trên cùng màn
HRBP và Head dùng cùng API và cùng thân báo cáo; khác biệt duy nhất là Head không thấy bản độc lập này mà thấy `HeadDevelopment` (RPT-02) với bộ chọn kỳ ở header dùng chung (bản nhúng bỏ select kỳ, mặc định kỳ khác).

### 9. Quan sát UI/UX
- RPT-01-OBS-1: Báo cáo là một trang tĩnh chỉ đọc; không có xuất dữ liệu, không drill-down về danh sách nhân sự/kết quả tương ứng, dù nhiều thẻ ("Chưa đủ dữ liệu: n") ngụ ý hành động tiếp theo.
- RPT-01-OBS-2: Lọc cấp bậc cố định 7 giá trị nhưng dữ liệu có cấp "Director"; chọn Director không có trong danh sách; gọi API `grade=Director` cho kỳ Q3 trả 0 nhân sự đủ điều kiện.
- RPT-01-OBS-3: Thẻ "Đủ dữ liệu 9-Box" có mô tả cố định "Đạt tối thiểu 70% cả 3 nguồn" (`ReportsPage.tsx:103`); BE dùng ngưỡng `MinCoverageThreshold = 0.70` (`ScoringCalculator.cs:151,189`) nhưng việc "cả 3 nguồn" có chính xác với công thức PM/TL/Head/Segment chưa xác minh [E].
- RPT-01-OBS-4: Bảng cấp bậc mặc định sắp theo chữ cái (Fresher, Junior, Lead, Middle, Senior), không theo thứ bậc nghề nghiệp; người dùng có thể bấm tiêu đề để xếp lại nhưng cột "Cấp bậc" cũng xếp theo chữ cái (không có thứ bậc).
- RPT-01-OBS-5: Kỳ chưa đóng/`Draft` (Q4/2026) vẫn nằm trong bộ chọn kỳ và cho ra báo cáo gồm toàn số 0 (52 đủ điều kiện, 0 đủ dữ liệu, 6 dòng cấp bậc toàn 0, điểm trung bình trống); người xem không có cảnh báo "kỳ chưa có kết quả".
- RPT-01-OBS-6: Bộ lọc Dự án chỉ lấy 100 dự án đầu (`pageSize=100`); nhãn "Tỷ lệ đánh giá (PM)" có mô tả "Độ phủ trung bình nguồn PM" – thuật ngữ nội bộ "độ phủ" không giải thích.
- RPT-01-OBS-7: Header mô tả "độ phủ theo nguồn" và có thẻ Mentor, nhưng nguồn đánh giá hiển thị chỉ PM/TL/Mentor; nguồn "Head" (`HeadCoverage` trong BE) không có thẻ.

### 10. Chưa xác minh
- Công thức chính xác "đủ dữ liệu" theo nguồn (thuộc tài liệu RES/CYC) [E]; ảnh giao diện chờ.

---

## RPT-02 – Phát triển & báo cáo (bản Head)
**Phân loại**: [A] cho tab T1; T2/T3/T4 là nhúng màn khác (xem IDP-01, MEN, RPT-01); số liệu T1 có nhiều điểm [D] (xem mục 3). **Bằng chứng**: FE `frontend/src/features/reports/HeadDevelopment.tsx` + `head-development.css` (route `/reports`, rẽ nhánh ở `ReportsPage.tsx:22-25`); BE `ReportsController.DevelopmentOverview` (`:31-35`), `ReportingService.GetDevelopmentOverviewAsync` (`ReportingService.cs:21-102`), `GetDashboardAsync` (cho danh sách kỳ và xu hướng). Ảnh: `screenshots/head/reports.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/reports`, FE guard `people`; chỉ khi `capabilities.isHead` mới dựng `HeadDevelopment`. BE `GET /reports/development` chỉ Head (`ReportingService.cs:23-24`, 403 với HRBP – quan sát `hrbp1` nhận 403). Khớp.
- Sidebar: nhóm "PHÁT TRIỂN" → "Phát triển & báo cáo" (nhãn cố định cho Head, `MainLayout.tsx:103`). Menu này còn được dùng để tô sáng khi Head vào `/plans`, `/goals`, `/mentoring` (`MainLayout.tsx:155,209`). Head không có menu riêng `/goals`, `/plans`; `/mentoring` có menu trong nhóm "QUẢN LÝ NHÂN SỰ" nhưng cũng tô sáng "Phát triển & báo cáo".
- Mục đích theo code: "Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp của BU." (`HeadDevelopment.tsx:86`). Thực tế phạm vi là toàn tổ chức (không có BU).
- Tab hiện tại đồng bộ với URL `?tab=` (`overview` bỏ tham số).

### 2. Bố cục giao diện
Header riêng: tiêu đề "Phát triển & báo cáo", phụ đề, bộ chọn **Kỳ đánh giá** (có biểu tượng lịch; lấy từ `GET /dashboard` → `availableCycles`; mặc định `activeCycleId` = kỳ mới nhất theo ngày bắt đầu, không cần đã công bố). Dưới là `Tabs` 4 tab (antd `Tabs`, không dùng `PageTabs`/`ListLayout` nên màn này cuộn cả trang). Với T1: 4 thẻ chỉ số → hàng giữa (biểu đồ xu hướng, thẻ "Biến động phân loại nhân tài") → hàng dưới (Tiến độ mục tiêu theo cấp bậc, bảng "Top nhân sự cần quan tâm").

### 3. Phạm vi dữ liệu (BẮT BUỘC)
**BE** `GetDevelopmentOverviewAsync`:
- Nhân sự: **mọi** `Employee` `Active` (kể cả tài khoản quản trị/Head), không lọc theo BU, dự án hay cấp quản lý (`:27-28`).
- `employeesWithPlan`: số nhân sự `Active` có ít nhất một IDP **không** `Cancelled` (kể cả `Completed`) (`:29-31`).
- `employeesWithoutMentor`: nhân sự `Active` không phải mentee trong assignment còn hiệu lực hôm nay (`:32-34`; tính cả Head/SysAdmin/người không cần Mentor).
- Mục tiêu: `Active`, `StartOn <= hôm nay`, trạng thái khác `Draft` và `Cancelled` (nghĩa là `Pending`/`InProgress`/`InReview`/`Completed`), gồm cả mục tiêu không thuộc IDP (`:35-39`). `overdueGoals` = chưa `Completed` và `DueOn < hôm nay`.
- "Tiến độ theo cấp bậc" (`progress`): chỉ mục tiêu có `PlanItemId` (gắn IDP), nhóm theo cấp bậc, trung bình `Progress` (`:41-44`).
- "Biến động phân loại": so sánh tổng (Hiệu suất + Tiềm năng) của kỳ chọn với kỳ ngay trước đó trong ba kỳ gần nhất ở trạng thái Reviewing/Approved/Published/Closed; **chỉ tính khi kỳ chọn chính là kỳ ở đầu danh sách các kỳ có điểm** (`relevantCycles[0].Id == cycleId ?? cycles.First`, `:56`), nếu không thì cả ba số = 0 và `previousCycleName = null`.
- "Hiệu suất giảm 2 kỳ liên tiếp": chỉ xét `Performance` ở ba kỳ liên tiếp.
- "Top nhân sự cần quan tâm" (`attention`): tối đa **4 dòng, mỗi loại vấn đề một dòng** theo thứ tự cố định (DecliningPerformance, MissingPlan, OverdueGoals, MissingMentor); mỗi loại chỉ lấy **một** nhân sự đầu tiên chưa xuất hiện (`:81-97`): "MissingPlan" lấy người có mã nhỏ nhất; "OverdueGoals" lấy người có nhiều mục tiêu quá hạn nhất; mỗi người xuất hiện tối đa một lần. `cycleId` của bộ chọn kỳ chỉ ảnh hưởng "Biến động phân loại", "Hiệu suất giảm" (và biểu đồ xu hướng ở FE); các thẻ chỉ số, tiến độ theo cấp bậc, bảng cần quan tâm (trừ dòng DecliningPerformance) **không phụ thuộc kỳ**.
**FE**: `GET /dashboard` (danh sách kỳ, xu hướng `cycleTrends`) rồi `GET /reports/development?cycleId=` (chỉ gọi khi đang ở tab Tổng quan, `staleTime: 0`). Biểu đồ xu hướng lấy `cycleTrends` từ dashboard, lọc các kỳ từ kỳ chọn trở về trước (`slice(selectedIndex)`), lấy tối đa 4 kỳ cuối (`HeadDevelopment.tsx:67-69`). Lọc client thêm: không.
**Quan sát API (`head1`/`head2`)**: tổng 58 nhân sự `Active`; `employeesWithPlan=19` (33%); `goalCount=22`, `completedGoals=5` (23%), `overdueGoals=13` (59%); `employeesWithoutMentor=10`; theo cấp bậc: Junior 8 mục tiêu TB 50%, Middle 6 – 50,8%, Senior 5 – 47%, Lead 2 – 17,5%, Fresher 1 – 0%. Mặc định kỳ chọn là **Q4/2026 (Draft)** ⇒ `previousCycleName=null`, Cải thiện/Không đổi/Suy giảm = 0/0/0 ⇒ thẻ hiển thị "Chưa có đủ kết quả ở hai kỳ để so sánh". Chọn Q3/2026: so với Q2/2026: 18 cải thiện, 1 không đổi, 18 suy giảm; bảng cần quan tâm 4 dòng (đủ cả 4 loại vấn đề). Mặc định Q4: 3 dòng (Võ Thanh Bình – MissingPlan, Hà Ngọc Anh – OverdueGoals (2), Trần Quốc Bảo – MissingMentor). Người cần quan tâm gồm cả tài khoản quản trị (Võ Thanh Bình, SysAdmin) và chính Head (Trần Quốc Bảo = `head1`).

### 4. Chức năng
| Chức năng | Ai thực hiện | Đối tượng | Điều kiện | Kết quả | Điều hướng | API | Phân loại |
|---|---|---|---|---|---|---|---|
| Xem tổng quan phát triển | Head | tổ chức | – | thẻ + biểu đồ + bảng | – | `GET /dashboard`, `GET /reports/development` | [A] |
| Đổi kỳ ở header | Head | kỳ | – | cập nhật Tổng quan và tab Báo cáo (T4) | – | cùng API | [A]/[D] (không ảnh hưởng T2, T3) |
| Mở hồ sơ nhân sự (từ bảng "cần quan tâm") | Head | nhân viên | – | – | `/employees/:id` | – | [A] |
| Hành động theo dòng vấn đề | Head | dòng | DecliningPerformance → "Xem hồ sơ"; MissingPlan → nút "Xem IDP" (chuyển sang tab IDP, **không** lọc theo người đó); OverdueGoals → "Xem mục tiêu" (`/goals/:goalId`, mục tiêu quá hạn sớm nhất); MissingMentor → nút "Mentoring" (chuyển tab Mentoring, không lọc theo người) | – | – | [A] |
| Xem IDP (nhúng) | Head | IDP toàn tổ chức | – | bảng IDP; nút tạo IDP chỉ hiện khi Head là Mentor có kết quả đủ điều kiện | xem IDP-01 | `GET /development-plans` | [A] |
| Xem Mentoring (nhúng) | Head | quan hệ Mentor–Mentee | – | `MentoringPage embedded` | xem tài liệu MEN | – | [A] |
| Xem báo cáo nhân tài (nhúng) | Head | kỳ ở header | – | thân báo cáo RPT-01 | – | `GET /reports/talent` | [A]/[D] |
| Xuất dữ liệu | – | – | – | không có | – | – | không có |

### 5. Điều hướng & liên kết
- Đến từ sidebar "Phát triển & báo cáo"; từ Dashboard Head (thẻ "Nhân viên chưa có IDP" → `/plans` độc lập; "Nhân viên chưa có Mentor" → `/mentoring`); từ back-link của chi tiết IDP (`/reports?tab=idp`).
- Đi tới: `/employees/:id`, `/goals/:id`, các tab cùng màn, chi tiết IDP (`/plans/:id`).
- Chuyển tab đổi URL `?tab=idp|mentoring|report` (T1: xóa tham số).

### 6. Từng tab
#### RPT-02.T1 – Tổng quan
- Mặc định (không có `?tab`). Chỉ Head. Đối tượng: tổng hợp phát triển toàn tổ chức. Nội dung: 4 thẻ ("Nhân viên có IDP x/y (n%)", "Mục tiêu hoàn thành n% (a/b mục tiêu)", "Mục tiêu quá hạn n (m% số mục tiêu)", "Chưa có Mentor n (m% tổng nhân sự)"); "Xu hướng Performance & Potential (TB)" (biểu đồ `CycleTrendChart` dùng dữ liệu dashboard); "Biến động phân loại nhân tài" (3 ô Cải thiện/Không đổi/Suy giảm + % so với tổng đã so sánh, hoặc "Chưa có đủ kết quả ở hai kỳ để so sánh"); "Tiến độ mục tiêu phát triển (IDP)" (thanh % theo cấp bậc; tooltip số mục tiêu; rỗng: "Chưa có mục tiêu liên kết với IDP"); "Top nhân sự cần quan tâm" (bảng `DataTable`, `HeadDevelopment.tsx:139-160`: Nhân viên (avatar + tên là link `/employees/:id` + cấp bậc ở dòng phụ) | Vấn đề | Thao tác – **không còn cột "Cấp bậc" riêng**, hành động là icon + tooltip; không phân trang; rỗng: "Chưa có nhân sự cần quan tâm").
- Phụ thuộc kỳ: chỉ xu hướng, biến động, DecliningPerformance. Trạng thái lỗi: Alert đỏ + "Thử lại".
- Trùng lặp: thẻ "chưa có IDP/Mentor" cũng có ở Dashboard Head với số khác (xem mục 9).
#### RPT-02.T2 – IDP
- URL `?tab=idp`. Nhúng `PlansPage embedded` (xem IDP-01, bản nhúng: không header/breadcrumb, không `PageTabs` "của tôi/của nhân sự"; `FilterBar` gồm ô tìm "Tìm theo kế hoạch, nhân sự, Mentor...", Năm, Kỳ đánh giá (Q1–Q4), Trạng thái, "Bộ lọc nâng cao" > Ô 9-Box, "Đặt lại"; nút tạo IDP nằm ở **hàng riêng phía trên bên phải** bộ lọc; bộ lọc **không đồng bộ URL** – `useListQueryState(…, { syncUrl: !embedded })`, `PlansPage.tsx:34`). Dữ liệu IDP toàn tổ chức, **không** phụ thuộc bộ chọn kỳ ở header. Bấm vào IDP → `/plans/:id` (back-link trở về tab này).
#### RPT-02.T3 – Mentoring
- URL `?tab=mentoring`. Nhúng `MentoringPage embedded` (nội dung thuộc tài liệu MEN). Không phụ thuộc bộ chọn kỳ ở header.
#### RPT-02.T4 – Báo cáo
- URL `?tab=report`. Nhúng `TalentReport embedded` với `selectedCycleId` = kỳ ở header: ẩn header trang và ô chọn kỳ, giữ bộ lọc Cấp bậc/Dự án và toàn bộ thân báo cáo (xem RPT-01 mục 2–3). Vì kỳ mặc định ở header của Head là kỳ mới nhất theo ngày bắt đầu (Q4/2026, `Draft`), tab này mở đầu bằng báo cáo toàn số 0 (52 đủ điều kiện / 1 loại trừ; 0 đủ dữ liệu), khác với HRBP mặc định rơi vào Q3/2026.
- Dùng chung với T1 chỉ bộ chọn kỳ ở header; bộ lọc cấp bậc/dự án chỉ có ở T4.

### 7. Popup / Modal / Form
Không có popup trực tiếp trong HeadDevelopment. Popup tạo IDP (IDP-01.M1) xuất hiện trong T2 khi Head là Mentor.

### 8. Khác biệt giữa các role trên cùng màn
| | HRBP | Head |
|---|---|---|
| Giao diện `/reports` | RPT-01 một trang | RPT-02 bốn tab |
| Bộ chọn kỳ | trong thanh lọc, mặc định kỳ `Closed`/`Published`/`Reviewing` đầu tiên | ở header, mặc định kỳ mới nhất (có thể `Draft`) |
| Tổng quan phát triển (IDP/Goals/Mentor) | không có (`GET /reports/development` 403) | có |
| IDP/Mentoring trong báo cáo | không có tab (HRBP không có menu `/plans`, `/goals`) | tab T2, T3 |
| Phạm vi dữ liệu | cùng tổ chức | cùng tổ chức |

### 9. Quan sát UI/UX
- RPT-02-OBS-1: Màn Head trộn ba mục đích trong một trang "Phát triển & báo cáo": tổng quan phát triển, danh sách IDP, mentoring (màn MEN) và báo cáo nhân tài; bộ chọn kỳ ở header chỉ áp dụng cho T1 (phần) và T4, không cho T2/T3, trong khi đứng ở header toàn trang (`HeadDevelopment.tsx:87-90`).
- RPT-02-OBS-2: Kỳ mặc định là kỳ mới nhất (Q4/2026, `Draft`) nên khi mới vào, "Biến động phân loại nhân tài" luôn rỗng và tab "Báo cáo" toàn số 0; muốn thấy số liệu phải chọn kỳ khác ở header.
- RPT-02-OBS-3: Số liệu IDP không thống nhất giữa Dashboard Head và Tổng quan: "Nhân viên chưa có IDP" ở Dashboard = 41 (không tính IDP `Completed`) trong khi Tổng quan "Nhân viên có IDP" = 19/58 (tính cả `Completed`) ⇒ 39 chưa có. Hai nơi cùng khái niệm nhưng khác công thức.
- RPT-02-OBS-4: "Top nhân sự cần quan tâm" chỉ liệt kê tối đa 4 người (mỗi loại vấn đề một người) nhưng nhãn là "Top"; số người có từng vấn đề thật (ví dụ 39 người chưa có IDP, 13 mục tiêu quá hạn) không hiển thị. Nút "Xem IDP"/"Mentoring" chuyển sang tab mà không lọc theo nhân sự được nêu.
- RPT-02-OBS-5: Danh sách "cần quan tâm" và số liệu "chưa có Mentor" gồm tài khoản không thuộc diện phát triển (SysAdmin "Võ Thanh Bình", chính Head "Trần Quốc Bảo"); tính cả vào mẫu số 58.
- RPT-02-OBS-6: Thẻ "Mục tiêu hoàn thành" dùng mẫu số gồm mục tiêu `Pending/InProgress/InReview/Completed` không phân biệt có thuộc IDP hay không, còn "Tiến độ mục tiêu phát triển (IDP)" chỉ lấy mục tiêu thuộc IDP; hai khối cùng liên quan mục tiêu nhưng tập dữ liệu khác nhau (hiện tại 22/22 mục tiêu thuộc IDP nên chưa lệch).
- RPT-02-OBS-7: Phụ đề nói "của BU" nhưng dữ liệu là toàn tổ chức (không có khái niệm BU trong BE).
- RPT-02-OBS-10 (mới): T2 nhúng `PlansPage` có bộ lọc Năm/Kỳ đánh giá riêng (mặc định năm hiện tại, mọi quý) trong khi bộ chọn kỳ ở header của `HeadDevelopment` **không** áp cho tab này – hai bộ chọn kỳ cùng màn hoạt động độc lập (`PlansPage.tsx:186-224`); và tab Mentoring nhúng `MentoringPage embedded` trong khi `/mentoring` độc lập nay render `MentoringHome` (`App.tsx:72`) – hai màn khác nhau cho cùng nghiệp vụ (xem MEN).
- RPT-02-OBS-8: Cùng một danh sách IDP có hai đường: tab T2 (nhúng) và `/plans` (độc lập; thẻ Dashboard Head dẫn vào đây). Chi tiết IDP luôn trả về tab T2 của Head.
- RPT-02-OBS-9: Head chỉ xem được chi tiết mục tiêu (không hành động); không có đường dẫn từ báo cáo tới danh sách mục tiêu toàn tổ chức ngoài nút "Xem mục tiêu" của một người duy nhất mỗi lần.

### 10. Chưa xác minh
- Nội dung chi tiết tab Mentoring (thuộc MEN), biểu đồ xu hướng (`CycleTrendChart`) và ảnh giao diện (chờ).
- Công thức `isCurrentMentor` của Head khi tạo IDP (đã thấy `head1` có 2 kết quả đủ điều kiện) – không `POST` thử.
