# PRJ – Module Dự án (AS-IS)

> Đối chiếu lại với code lúc 09:27 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). Đã sửa theo đợt "list-redesign" (bảng/bộ lọc/phân trang dùng chung `@/shared/list`). Chi tiết thay đổi: `_evidence/reconcile-log-B.md`.

Phạm vi khảo sát: `frontend/src/features/projects/{ProjectsPage,HeadProjects,ProjectDetailPage}.tsx`, `projectLabels.ts`, bộ khung chung `frontend/src/shared/list/*` (`ListLayout`, `PageHeader`, `PageTabs`, `FilterBar`, `DataTable`, `cells`); BE `ProjectsController`, `ProjectService`, `ProjectDtos` (BE không đổi so với lần khảo sát đầu). Dữ liệu thực quan sát qua API GET (server chạy ngày 15/12/2026) với: hrbp1, head1, head2, ducanh, quochuy, hoaian, quynhtrang, quangminh, thanhcong, haidang, thihuong, sysadmin. Không thực hiện thao tác ghi.

Ghi chú nền: file `HeadProjects.tsx` export component tên `WorkspaceProjects` (import ở `ProjectsPage.tsx:18`). Không có file nào trong `features/projects` là mã chết: cả 3 file đều được route dùng (`App.tsx:70-71`).

## Mục lục màn

| Mã | Tên màn | Route | Ai dùng | Tab | Popup |
|---|---|---|---|---|---|
| PRJ-01 | Dự án – góc nhìn HRBP / BU Head (`WorkspaceProjects`) | `/projects` | HRBP, Head | T1 Danh sách dự án; T2 Phân bổ nhân sự | M1 Tạo dự án; M2 Đóng dự án; M3 Đổi loại dự án |
| PRJ-02 | Dự án của tôi (nhân sự thường) | `/projects` | mọi người không phải HRBP/Head (PM, TL, Member, Mentor...) | không | (M1, M2 của PRJ-01 vẫn được render nhưng không có nút mở – [B]) |
| PRJ-03 | Chi tiết dự án | `/projects/:id` | HRBP, Head, người từng/đang được phân công trong dự án | T1 Tổng quan; T2 Phân bổ nhân sự | M1 Phân công nhân sự; M2 Thay PM/TL; M3 Đổi vai trò/Allocation; M4 Gán/Đổi BU Head; M5 Kết thúc phân công; M6 Chuyển đổi đồng loạt; M7 Xử lý xung đột Allocation |

Tổng: 3 màn (2 route), 4 tab, 10 popup (M1–M3 của PRJ-01 + M1–M7 của PRJ-03).

---

## PRJ-01 – Dự án (góc nhìn HRBP / BU Head)
**Phân loại**: [A] hoạt động; một số điểm [D] (nêu bên dưới). **Bằng chứng**: `ProjectsPage.tsx:26,101`; `HeadProjects.tsx:30-261`; BE `ProjectService.cs:25-70` (ListAsync), `ProjectsController.cs:20-32`. Ảnh: `screenshots/hrbp/projects.png`, `screenshots/head/projects.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/projects` (`App.tsx:70`). Không bọc `ProtectedRoute`: FE không chặn role (khác PRJ-02 cùng route). BE chỉ `[Authorize]` (đăng nhập); phân quyền theo từng nghiệp vụ trong `ProjectService`.
- Điều kiện vào nhánh này: `isHead || isHrbp` (`ProjectsPage.tsx:26`).
- Sidebar: nhóm "QUẢN LÝ NHÂN SỰ" → "Dự án" (`MainLayout.tsx:83`), hiển thị khi `people` (HRBP hoặc Head).
- Mục đích hiện tại: HRBP tạo/đóng/đổi loại dự án và phân công nhân sự; Head xem danh sách và bảng phân bổ (chỉ xem). Phụ đề tiêu đề ghi "trong BU" (`HeadProjects.tsx:193`) nhưng BE không lọc theo BU (xem mục 3).
- Điều hướng tới: sidebar; thẻ KPI `HrbpOverview.tsx:71` (`navigate('/projects')`); link `Chi tiết` từ Dashboard HRBP `HrbpDashboard.tsx:209` đi `/projects/:id`.

### 2. Bố cục giao diện
Khung `ListLayout` (class `head-projects`, chiều cao khớp viewport, chỉ bảng cuộn bên trong) theo thứ tự `PageHeader` → `PageTabs` → `FilterBar` → `DataTable` (đã gồm thanh phân trang):
1. Header (`PageHeader`, `HeadProjects.tsx:190-207`): breadcrumb "Dự án / Danh sách dự án|Phân bổ nhân sự"; tiêu đề "Dự án" (T1) hoặc "Phân bổ nhân sự" (T2); phụ đề đổi theo tab; nút hành động: T1 "Tạo dự án" (với Head: `disabled` + tooltip "Chỉ HRBP có quyền tạo dự án"); T2 "Thêm phân bổ" (xem T2).
2. Tabs (`PageTabs`, `:208-209`): "Danh sách dự án" | "Phân bổ nhân sự" (không có số đếm). Đổi tab gọi `setParams({})` hoặc `{tab:'allocations'}`.
3. `FilterBar` + `DataTable` + thanh phân trang: xem T1/T2. Mọi cột có `dataIndex` đều có sắp xếp phía client mặc định (`shared/list/DataTable.tsx:41-56`).
4. Không có thẻ thống kê tổng quan.
- Biến thể theo role: Head không thấy cột "Trưởng nhóm (TL)" ở T1 (`ProjectsPage.tsx:101` `showTechnicalLead={!isHead}`); ở T2 Head thấy cột "Thao tác" nhưng ô luôn rỗng (xem T2).

### 3. Phạm vi dữ liệu
- BE `ListAsync` (`ProjectService.cs:45-49`): nếu không phải HRBP và không phải Head thì chỉ trả dự án mà user có ít nhất một bản ghi phân công (mọi trạng thái: đang, sắp, đã kết thúc). HRBP/Head: **toàn bộ dự án, không lọc BU, không lọc theo `ProjectHeadAssignment`**.
- Quan sát thực: hrbp1, head1, head2 đều thấy cùng 8 dự án (DEV8-BNK, COM(đóng), DAT, DOC, ERP, LRN(đóng), MFG, SUP). head2 (Lê Hoàng Nam) thấy cả DOC/MFG đang do head1 (Trần Quốc Bảo) phụ trách → "phạm vi BU" trên giao diện chỉ là mô tả, không có điều kiện lọc.
- Sắp xếp BE: `OrderBy(Code)`; phân trang BE (`pageSize` mặc định **10**, chọn 10/20/50/100 từ FE). FE sắp xếp thêm **chỉ trong trang hiện tại**: bấm tiêu đề cột Dự án/Quản lý/Trưởng nhóm/Bắt đầu/Kết thúc (sorter mặc định của `DataTable`) và Nhân sự/Trạng thái (sorter riêng `HeadProjects.tsx:118,126`); cột Thao tác không sắp xếp.
- Cột "Nhân sự": dự án Active hiển thị `activeMemberCount` (số người có phân công hiệu lực hôm nay), dự án Closed hiển thị `assignedEmployeeCount` (tổng người từng tham gia) (`memberCount` `:95`; tooltip trên số). Ví dụ DEV8-ERP: 10 đang tham gia / 13 từng tham gia; DEV8-COM (đóng): 0 / 5.
- Cột "Quản lý dự án"/"Trưởng nhóm" lấy PM/TL hiệu lực hôm nay (`MapProject` `ProjectService.cs:1006-1030`); dự án đóng luôn rỗng (COM/LRN: pm = null).
- Tìm kiếm: FE ghi "Tìm theo tên dự án..." (`HeadProjects.tsx:213`) nhưng BE tìm theo `Code` hoặc `Name` (`ProjectService.cs:52-56`); cột Mã dự án không hiển thị trong bảng này (mã chỉ thấy ở tiêu đề PRJ-03).
- Trạng thái lọc `EndingSoon` = Active và `EndExclusive` trong 14 ngày tới (`EndingSoonDays=14`, `ProjectService.cs:11,66-73`). Dữ liệu hiện tại: 0 dự án sắp kết thúc.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup/chuyển màn | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem danh sách dự án | HRBP, Head | toàn bộ dự án | — | Bảng phân trang | — | GET `/projects?page&pageSize&search&status&type&endingSoon` | A |
| Tìm/lọc trạng thái/loại, "Đặt lại" | HRBP, Head | — | nút "Đặt lại" chỉ bật khi có lọc | Lọc phía BE; state ghi vào URL (`search,status,type,page,pageSize`) | — | như trên | A |
| Sắp xếp cột | HRBP, Head | trang hiện tại | bấm tiêu đề cột (7 cột có sorter, xem mục 3); 3 trạng thái asc/desc/tắt | Chỉ sắp trong trang đang tải | — | (client) | D (không toàn cục) |
| Tạo dự án | HRBP | dự án mới | Head: nút disabled; BE `HRBP_REQUIRED` | Tạo, trạng thái Active | PRJ-01.M1 | POST `/projects` | A |
| Đổi loại dự án | HRBP | dự án Active | `canManage && status==='Active'` (`:139`) | Cập nhật `type` | PRJ-01.M3 | PATCH `/projects/{id}` (If-Match) | A |
| Đóng dự án | HRBP | dự án Active | như trên | Đóng, kết thúc mọi phân công | PRJ-01.M2 | POST `/projects/{id}/close` | A |
| Mở phân bổ nhân sự của 1 dự án | HRBP, Head | 1 dự án | menu "Phân bổ nhân sự" | Chuyển sang T2 với `project=id` | chuyển tab | — | A |
| Xem chi tiết | HRBP, Head | 1 dự án | click tên hoặc icon mắt | mở PRJ-03 | `/projects/:id` | GET `/projects/{id}` | A |
| Sửa tên/mô tả/ngày dự án | — | — | — | — | — | PATCH `/projects/{id}` (BE hỗ trợ `name/description/startOn/endOn`) | B (UI chỉ sửa `type`) |

### 5. Điều hướng & liên kết
- Click tên dự án / icon mắt → `/projects/:id` (không kèm `from`), nút "Quay lại" ở PRJ-03 về `/projects`.
- Menu hàng "Phân bổ nhân sự" → T2 cùng route (`?tab=allocations&project=<id>`).
- T2: tên nhân viên → `/employees/:employeeId` (route này `people` → Head/HRBP vào được).
- State bộ lọc T1 được lưu vào URL và `sessionStorage` (`useListQueryState`), chuyển tab xoá toàn bộ query.

### 6. Từng tab
#### PRJ-01.T1 – Danh sách dự án
- Mặc định: có (khi không có `?tab=allocations`). Hiển thị cho cả HRBP và Head.
- Mục đích: tra cứu và quản lý vòng đời dự án.
- Bộ lọc (`FilterBar`, `HeadProjects.tsx:212-216`): ô tìm ("Tìm theo tên dự án..."); "Trạng thái" (Tất cả / Đang thực hiện / Sắp kết thúc / Đã hoàn thành); "Loại dự án" (Nội bộ / Khách hàng / Nghiên cứu / Chưa phân loại); nút "Đặt lại" (disabled khi không có lọc). `status` FE → BE: `Closed`→`status=Closed`; còn lại `status=Active` + `endingSoon=true|false` (`:53-54`). Không dùng chung với T2.
- Cột bảng (thứ tự, `projectColumns` `:97-147`; **không còn cột `#` và cột "Loại dự án" riêng**): Dự án (tên là link + dòng nhỏ bên dưới là Loại dự án), Quản lý (PM) (tên, rỗng hiển thị "Chưa phân công"), Trưởng nhóm (TL) (chỉ HRBP; rỗng hiển thị "Chưa phân công"), Bắt đầu, Kết thúc ("—" nếu chưa có), Nhân sự (số), Trạng thái (badge xanh dương "Đang thực hiện" / vàng "Sắp kết thúc" / xanh lá "Đã hoàn thành"), Thao tác. Cột đầu và cột Thao tác được ghim khi cuộn ngang (`stickyFirst`).
- Thao tác mỗi hàng (`ActionCell`): icon mắt "Xem chi tiết" + menu "…": "Phân bổ nhân sự" (mọi người), "Đổi loại dự án" và "Đóng dự án" (chỉ HRBP và dự án Active).
- Footer (`TablePagination`): "Hiển thị a – b trên N dự án", "Số dòng/trang" (10 mặc định / 20 / 50 / 100) và phân trang; phân trang phía BE.
- Phạm vi dữ liệu: như mục 3. Chuyển sang T2 thì dữ liệu T1 không giữ (query bị xoá).
- Trùng lặp: danh sách dự án cũng có ở PRJ-02 (cùng route), dropdown dự án ở T2.

#### PRJ-01.T2 – Phân bổ nhân sự
- Mặc định: không (`?tab=allocations`). Hiển thị cho HRBP và Head.
- Mục đích: xem toàn bộ phân công của **một** dự án đã chọn và đi tới thao tác.
- Nạp dữ liệu: `choices` = gọi lặp `/projects?page=n&pageSize=100` lấy hết dự án (`:22-28,62-66`) → dropdown "Dự án"; mặc định chọn dự án Active đầu tiên (`:68`); sau đó `GET /projects/{id}` lấy `assignments`.
- Bộ lọc (`:232-239`): "Dự án" (Select có ô tìm, rộng 280), "Vai trò" (PM/TL/Thành viên), "Trạng thái" (Đang tham gia / Sắp tham gia / Đã kết thúc), nút "Đặt lại" – lọc phía FE trên danh sách đã nạp; không có ô tìm kiếm trong bảng. **Có phân trang phía client** (mặc định 20 dòng/trang, có chọn số dòng) vì `DataTable` trong `ListLayout` luôn hiện thanh phân trang.
- Cột (`allocationColumns` `:149-184`; **không còn cột `#`**): Nhân sự (tên là link hồ sơ + chức danh bên dưới), Vai trò trong dự án, Bắt đầu, Kết thúc ("—" nếu chưa có), Phân công bởi, Trạng thái (badge), Thao tác. Các cột có `dataIndex` sắp xếp được trong dữ liệu đã nạp.
- "Phân công bởi" (`assignedByName`): BE chỉ điền cho HRBP/Head, lấy từ nhật ký audit (`ProjectService.cs:92-103`). Dữ liệu thực: toàn bộ 15 dòng ERP có `assignedByName` rỗng (do dữ liệu seed không có audit tương ứng) → cột luôn hiển thị "—" [D].
- Thao tác (`:168-183`): ô chỉ có nội dung khi `canManage` (HRBP) + dự án Active + phân công đang hiệu lực; còn lại **ô rỗng** (không còn nút disabled như bản trước). Hành động chính = icon "Thay người" (chỉ dòng PM/TL), menu "…" → "Kết thúc phân công" (đỏ). Cả hai là link tới PRJ-03 với `?from=allocations&assignment=<id>&action=replace|end` để mở popup tại đó. Nút "Thêm phân bổ" ở header trang (HRBP + dự án Active) đi `/projects/:id?from=allocations&action=add`; Head/dự án đóng: nút disabled + tooltip ("Chỉ HRBP có quyền phân công" / "Dự án đã hoàn thành").
- Không hiển thị Allocation (%) ở bảng này (chỉ có ở PRJ-03.T2). Bảng rỗng: "Không có phân công phù hợp." / "Chưa có dự án nào."

### 7. Popup / Modal
#### PRJ-01.M1 – Tạo dự án mới
- Mở từ nút "Tạo dự án" (HRBP). Render ở `ProjectsPage.tsx:174-201` (nằm ở `ProjectsPage`, không phải trong `HeadProjects`).
- Trường: Mã dự án* ; Tên dự án*; Loại dự án (mặc định Unclassified); Mô tả; Ngày bắt đầu*; Ngày kết thúc dự kiến.
- Validate FE: bắt buộc mã, tên, ngày bắt đầu. BE (`ProjectService.cs:120-160`): mã ≤30 ký tự và duy nhất (không phân biệt hoa thường, lỗi `DUPLICATE_PROJECT_CODE`), tên ≤150, `type` hợp lệ, `endOn` ≥ `startOn`; chỉ HRBP.
- Kết quả: tạo dự án trạng thái Active, đóng modal, làm mới danh sách.

#### PRJ-01.M2 – Đóng dự án
- Mở từ menu "…" → "Đóng dự án" (HRBP, dự án Active). `ProjectsPage.tsx:203-220`; ngày mặc định hôm nay.
- Trường: Ngày kết thúc*, Lý do đóng*. BE `CloseAsync` (`ProjectService.cs:211-262`): lý do ≥3 ký tự; `endOn+1` phải > ngày bắt đầu; kiểm tra If-Match.
- Tác động (BE): đặt `Status=Closed`, `EndExclusive`; **xoá hẳn** các phân công có `StartOn ≥` ngày đóng; cắt ngày kết thúc các phân công còn mở và ghi `EndReason="Đóng dự án: ..."`; tương tự với phân công BU Head. Không có bước xác nhận tác động trên UI ngoài hộp thoại này.

#### PRJ-01.M3 – Đổi loại dự án
- Mở từ menu "…" → "Đổi loại dự án" (`HeadProjects.tsx:253-258`). Chỉ 1 trường Select loại; gọi PATCH `{type}` với If-Match. Lỗi hiển thị bằng `Alert`.

### 8. Khác biệt giữa các role trên màn này
| Nội dung | HRBP | Head |
|---|---|---|
| Phạm vi dữ liệu | Toàn bộ dự án | Toàn bộ dự án (không lọc BU) |
| Nút "Tạo dự án" | Dùng được | Disabled + tooltip |
| Cột "Trưởng nhóm kỹ thuật" ở T1 | Có | Không |
| Menu hàng "Đổi loại/Đóng" | Có (dự án Active) | Không có |
| T2: thêm/thay/kết thúc | "Thêm phân bổ" ở header + icon/menu ở từng dòng đang hiệu lực (link hoạt động) | "Thêm phân bổ" disabled + tooltip; cột Thao tác ô rỗng |

### 9. Quan sát UI/UX
- PRJ-OBS-1: Phụ đề "Quản lý danh sách dự án và phân bổ nhân sự trong BU" (`HeadProjects.tsx:193`) nhưng BE không lọc BU: head2 thấy dự án đang do head1 phụ trách (`ProjectService.cs:45-49`).
- PRJ-OBS-2 (sửa): Ô tìm ghi "Tìm theo tên dự án..." nhưng BE tìm cả mã; **cả PRJ-01 lẫn PRJ-02 đều không còn cột mã dự án** trong bảng (PRJ-02 đã bỏ cột "Mã DA"; `HeadProjects.tsx:213`, `ProjectsPage.tsx:112`) – mã dự án chỉ thấy ở tiêu đề PRJ-03 (`ProjectDetailPage.tsx:418`).
- PRJ-OBS-3 (sửa): Sắp xếp cột chỉ có hiệu lực trong 1 trang dữ liệu đã tải (sorter client của `DataTable`); bảng không còn cột số thứ tự `#`.
- PRJ-OBS-4 (đã đổi, không còn thùng rác/bút): ở T2, "Thay người" là icon hoán đổi (`SwapOutlined` theo quy tắc nhãn → icon của `cells.tsx`), "Kết thúc phân công" nằm trong menu "…" dạng chữ đỏ không icon (`HeadProjects.tsx:176-180`). Ô thao tác rỗng với Head và dòng không hợp lệ, không có tooltip lý do.
- PRJ-OBS-5: T2 không hiển thị Allocation (%) dù đây là "phân bổ nhân sự"; phải vào PRJ-03.T2 mới thấy %.
- PRJ-OBS-6: Cột "Phân công bởi" rỗng ở toàn bộ dữ liệu thực (phụ thuộc audit log) nên luôn "—".
- PRJ-OBS-7: Đóng dự án xoá vĩnh viễn phân công bắt đầu sau ngày đóng mà hộp thoại không cảnh báo (`ProjectService.cs:240-246`).
- PRJ-OBS-8 (sửa): Thuật ngữ trạng thái không đồng nhất: bảng PRJ-01/PRJ-02 "Đang thực hiện/Đã hoàn thành" (`HeadProjects.tsx:17`, `ProjectsPage.tsx:167`) vs chi tiết "Đang hoạt động/Đã đóng" (`ProjectDetailPage.tsx:298-299,421-422`); ngay trong PRJ-02 bộ lọc ghi "Đang hoạt động/Đã đóng" (`:118-119`) nhưng huy hiệu trong bảng ghi "Đang thực hiện/Đã hoàn thành"; lọc ở PRJ-02 chỉ có 2 trạng thái (không có "Sắp kết thúc"), PRJ-01 có 3.
- PRJ-OBS-9 (đã giải quyết một phần): PRJ-01 và PRJ-02 nay đều dùng `DataTable`/`TablePagination` chung (cùng cách phân trang, cùng chọn 10/20/50/100); chỉ còn khác mặc định (PRJ-01: 10/trang; PRJ-02: 20/trang).
- PRJ-OBS-23 (mới): T2 phân trang phía client 20 dòng/trang trên dữ liệu đã nạp từ `GET /projects/{id}` trong khi T1 phân trang phía BE; hai kiểu phân trang khác nhau ngay trong cùng một màn (`HeadProjects.tsx:227` vs `:240-250`).

### 10. Chưa xác minh
- Hình dạng thực tế trên trình duyệt (ảnh chờ agent browser).
- Hành vi ghi (tạo/đóng/phân công) chưa chạy do chỉ dùng GET; mô tả dựa trên code.
- Dự án "sắp kết thúc": không có dữ liệu để kiểm chứng bộ lọc.

---

## PRJ-02 – Dự án của tôi (nhân sự thường)
**Phân loại**: [A] nhưng có điểm [D] (bộ lọc loại) và lệch mô tả so với dữ liệu thực. **Bằng chứng**: `ProjectsPage.tsx:104-172`; BE `ProjectService.cs:45-49`. Ảnh: `screenshots/employee/projects.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/projects` (cùng PRJ-01). Nhánh này khi user không phải HRBP và không phải Head (`ProjectsPage.tsx:26`).
- FE guard: không có. Sidebar: nhóm "PHỐI HỢP" → "Dự án", **chỉ hiện khi `isCurrentPmOrTl`** (có phân công PM/TL đang hiệu lực hôm nay) (`MainLayout.tsx:118-126`; capability tính ở `AuthService.cs:287-290`). Member thuần, người từng là PM, SysAdmin không có menu nhưng gõ URL `/projects` vẫn vào được.
- BE: `[Authorize]` + lọc theo tham gia.
- Tiêu đề: "Dự án của tôi – Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL)." (`:105-109`); breadcrumb "Dự án / Dự án của tôi".

### 2. Bố cục
Khung `ListLayout` (chiều cao khớp viewport, chỉ bảng cuộn):
1. `PageHeader` (không có nút hành động, không có tab).
2. `FilterBar` (`:111-123`): ô tìm ("Tìm theo tên dự án...", BE tìm cả mã), "Trạng thái" (Tất cả / Đang hoạt động / Đã đóng), "Loại dự án", nút "Đặt lại".
3. `DataTable` (`:125-171`), 8 cột: Dự án (tên link + dòng nhỏ loại dự án), Quản lý (PM), Trưởng nhóm (TL), Nhân sự (`activeMemberCount`), Bắt đầu, Kết thúc, Trạng thái (badge "Đang thực hiện"/"Đã hoàn thành"), Thao tác (icon mắt "Xem chi tiết"). **Không còn cột "Mã DA"/"Thành viên"/"Thời gian"** (thời gian tách thành Bắt đầu/Kết thúc). Phân trang phía BE: mặc định 20/trang, chọn 10/20/50/100; state `search,status,page,pageSize` ghi vào URL.
- Thiếu PM/TL hiển thị badge vàng "Thiếu PM"/"Thiếu TL" (kể cả dự án đã đóng). Bảng rỗng: "Bạn chưa phụ trách dự án nào." + gợi ý "Dự án hiển thị tại đây khi bạn được phân công làm PM hoặc TL."

### 3. Phạm vi dữ liệu
- BE: chỉ dự án mà user có **bất kỳ** bản ghi `ProjectAssignment` (vai trò PM/TL/Member, đang/sắp/đã kết thúc) (`ProjectService.cs:45-49`). Không lọc theo PM/TL như tiêu đề FE hứa.
- Dữ liệu thực: ducanh (không còn là PM/TL) → 2 dự án: ERP (PM 01/01–30/09/2026, đã kết thúc) và MFG (Member từ 01/10); không có menu Dự án nhưng danh sách có dữ liệu. hoaian (Member) → 1 (ERP). quochuy → 1 (BNK). quynhtrang → 2 (DOC, MFG). haidang → 3 (BNK, DAT, ERP). thihuong → 2 (BNK, ERP). quangminh (TL ERP) → 1. sysadmin → 0.
- Cột PM/TL/Nhân sự là toàn dự án, không giới hạn theo vai trò của người xem; cột "Nhân sự" luôn là `activeMemberCount` (số đang tham gia hôm nay) nên dự án đã đóng hiển thị 0 (khác PRJ-01 dùng tổng người từng tham gia cho dự án đóng).
- Lọc "Loại dự án" áp dụng **sau khi tải** trên trang hiện tại (`:131` `.filter` phía FE; không ghi vào URL), tổng số/phân trang vẫn là tổng của BE → [D].
- Trạng thái ở bộ lọc gửi lên BE (`status`), search gửi `search`; đồng bộ URL (`syncUrl: !useWorkspace` `:30`).

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Điều hướng | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem danh sách dự án mình có tham gia | mọi nhân sự | dự án có phân công của mình | đăng nhập | Bảng 20/trang (chọn 10/20/50/100) | — | GET `/projects` | A |
| Tìm theo mã/tên, lọc trạng thái | như trên | — | — | lọc BE | — | GET `/projects?search&status` | A |
| Lọc loại dự án | như trên | trang hiện tại | — | lọc FE chỉ trên trang đang tải | — | (client) | D |
| Mở chi tiết | như trên | 1 dự án | click tên/icon mắt | PRJ-03 | `/projects/:id` | GET `/projects/{id}` | A |
| Tạo / đóng dự án | — | — | không có nút | modal vẫn được render trong DOM | — | — | B |

### 5. Điều hướng
Đến từ sidebar (PM/TL hiện tại), URL trực tiếp. Click dòng → PRJ-03 (back về `/projects`).

### 6. Tab: không có.

### 7. Popup: không có popup mở được (M1/M2 của PRJ-01 render sẵn nhưng không có trigger trong nhánh này).

### 8. So sánh với PRJ-01
| | PRJ-01 (HRBP/Head) | PRJ-02 (còn lại) |
|---|---|---|
| Phạm vi | toàn bộ | chỉ dự án có phân công của mình |
| Tab | 2 | không |
| Cột mã dự án | không | không (đã bỏ cột "Mã DA") |
| Badge "Thiếu PM/TL" | không (hiện "Chưa phân công") | có (vàng) |
| Cột TL | chỉ HRBP | luôn có |
| Loại dự án lọc | BE (có trong URL) | FE (trang hiện tại, không trong URL) |
| Số trạng thái lọc | 3 | 2 |
| Cột "Nhân sự" dự án đóng | tổng người từng tham gia | 0 (luôn `activeMemberCount`) |
| Phân trang | BE, mặc định 10, chọn 10/20/50/100 | BE, mặc định 20, chọn 10/20/50/100 |

### 9. Quan sát UI/UX
- PRJ-OBS-10: Tiêu đề/phụ đề nói "dự án bạn đang đảm nhiệm PM/TL" nhưng bảng gồm cả dự án làm Member và dự án đã kết thúc (ducanh thấy ERP đã hết vai trò PM). Trộn dự án hiện tại và lịch sử.
- PRJ-OBS-11: Menu chỉ hiện khi đang là PM/TL, nhưng route và dữ liệu mở cho mọi người; ducanh/hoaian không có menu vẫn truy cập được bằng URL.
- PRJ-OBS-12: Badge "Thiếu PM/TL" hiển thị cả với dự án đã đóng (PM/TL luôn null khi đóng) → thông tin sai ngữ nghĩa (`ProjectsPage.tsx:151,157`).
- PRJ-OBS-13: Bộ lọc "Loại dự án" chỉ lọc trang đang tải, tổng số không đổi (`:131`).
- PRJ-OBS-14 (sửa): Hai biến thể cùng route nay dùng chung khung/bảng/phân trang nhưng vẫn khác tab (0 vs 2), cột (PRJ-01 có Cột TL chỉ HRBP, PRJ-02 luôn có), bộ lọc (3 vs 2 trạng thái; lọc loại BE vs FE) và nội dung cột "Nhân sự" của dự án đóng.

### 10. Chưa xác minh
- Hiển thị thực tế (ảnh chờ). Chưa kiểm tra trường hợp user có >20 dự án (không có dữ liệu).

---

## PRJ-03 – Chi tiết dự án
**Phân loại**: [A]; các popup chỉ HRBP; nhiều dữ liệu BE chưa dùng ([B]). **Bằng chứng**: `ProjectDetailPage.tsx:33-884`; BE `ProjectService.cs:72-122` (GetById), `:279-` (assignment), `:655-756` (head). Ảnh: `screenshots/hrbp/project-detail.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/projects/:id` (`App.tsx:71`), không `ProtectedRoute`. BE: HRBP/Head xem mọi dự án; người khác chỉ xem dự án mình có phân công, ngược lại 403 `Forbidden` (`ProjectService.cs:84-88`). FE hiện `WorkspaceQueryError` khi lỗi.
- Quyền thao tác: `canManage = isHrbp && project.status==='Active'` (`:77`). Head chỉ đọc (BE cũng từ chối: mọi lệnh ghi kiểm tra `IsHrbp`).
- Điều hướng tới: PRJ-01/PRJ-02, dashboard, hồ sơ nhân viên (`EmployeeTrackingView.tsx:212,496`).
- Quan sát thực: hoaian, thihuong, quangminh, ducanh (thành viên ERP) → 200 xem ERP (15 dòng phân công + 2 dòng BU Head); gọi DEV8-DAT → 403. head1 → 200 cả hai. sysadmin → 403 cả hai.

### 2. Bố cục
Trang này **không** dùng `ListLayout` (vẫn là trang cuộn thường, dùng `WorkspacePageHeader` + `Tabs` antd); chỉ bảng bên trong tab T2 dùng `DataTable` chung.
1. `WorkspacePageHeader` (`:410-454`): nút quay lại nhãn "Phân bổ nhân sự" (nếu đến từ T2) hoặc "Danh sách dự án"; breadcrumb "Dự án" (+ "Phân bổ nhân sự" nếu đến từ T2) → tên; tiêu đề "`Mã — Tên`"; phụ đề: trạng thái + loại; nút hành động (chỉ HRBP + Active): "Chuyển đổi đồng loạt", "Thay PM/TL", "Phân công nhân sự".
2. Alert đỏ nếu `hasAllocationConflicts` (nút "Xử lý xung đột" chỉ HRBP) (`:456-492`).
3. Alert vàng nếu dự án Active thiếu PM hoặc TL hiện tại (`:494-501`).
4. Tabs "Tổng quan" | "Phân bổ nhân sự" (`:503-506`); tab mặc định `overview` hoặc `assignments` khi có `from=allocations`. Tab không lưu vào URL.

### 3. Phạm vi dữ liệu
- Một dự án; toàn bộ phân công (mọi vai trò, mọi thời kỳ) sắp theo `StartOn` giảm dần rồi `Role` (`ProjectService.cs:111-116`), không lọc theo người xem. Người chỉ là Member vẫn thấy PM/TL/Allocation % của tất cả thành viên khác (chỉ không có link hồ sơ: `canReadEmployee` = chính mình hoặc HRBP/Head, `:39-40`).
- `headAssignments` (lịch sử BU Head) được BE trả về cho mọi người xem được dự án; FE chỉ dùng `project.currentHeadName`, **không** hiển thị lịch sử (ERP có 2 dòng: Lê Hoàng Nam từ 01/10/2026, Trần Quốc Bảo 06/10/2025–30/09/2026) [B].
- `assignedByName` chỉ điền cho HRBP/Head, không hiển thị ở màn này.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Popup | API | Loại |
|---|---|---|---|---|---|---|
| Xem tổng quan/phân công | HRBP, Head, người có phân công | 1 dự án | — | — | GET `/projects/{id}` | A |
| Phân công nhân sự | HRBP | nhân sự → dự án | Active | M1 | POST `/projects/{id}/assignments` | A |
| Thay PM/TL | HRBP | vai PM/TL | Active; có người đang giữ vai trò trước ngày hiệu lực | M2 | POST `/projects/{id}/assignments/replace-role` | A |
| Đổi vai trò/Allocation | HRBP | 1 phân công chưa có ngày kết thúc | Active | M3 | POST `/project-assignments/{id}/change` (If-Match) | A |
| Kết thúc phân công | HRBP | 1 phân công | Active | M5 | POST `/project-assignments/{id}/end` (If-Match) | A |
| Chuyển đổi đồng loạt | HRBP | nhiều phân công | Active | M6 | POST `/projects/{id}/assignments/batch-transition` | A |
| Gán/Đổi BU Head | HRBP | BU Head của dự án | Active | M4 | POST `/projects/{id}/head-assignments` hoặc `/head-assignments/replace` | A |
| Xử lý xung đột Allocation | HRBP | phân công `needsAllocationReview` | `hasAllocationConflicts` | M7 | POST `/project-assignments/resolve-conflicts` | D (hiện không có dữ liệu xung đột: `hasAllocationConflicts=false` ở cả 8 dự án) |
| Xem allocation hiện tại của nhân sự khi phân công | HRBP | 1 nhân sự | chọn nhân sự trong M1 | — | GET `/employees/{id}/allocation-summary` | A |
| Danh sách phân công riêng | — | — | — | — | GET `/projects/{id}/assignments` | B (FE không gọi) |
| Sửa tên/mô tả/ngày dự án, đóng dự án từ màn này | — | — | — | — | PATCH / POST close | B (chỉ làm được ở PRJ-01) |
| Xem lịch sử BU Head | — | — | — | — | (trong `headAssignments`) | B |

### 5. Điều hướng & liên kết
- Quay lại: `backTo` = `/projects` hoặc `/projects?tab=allocations&project=<id>` nếu `from=allocations`.
- Link hồ sơ `/employees/:id` chỉ cho chính mình hoặc HRBP/Head; người khác là chữ thường.
- Đến từ PRJ-01.T2 với `action=add|replace|end`: popup tự mở theo URL (`showAdd/showReplace/endTarget` `:79-81`); `clearAction` xoá `action` sau khi đóng/thành công.
- Sau thao tác: invalidate `['project', id]`, `['projects']`; ở lại trang.

### 6. Từng tab
#### PRJ-03.T1 – Tổng quan
- Mặc định (trừ khi `from=allocations`). Mọi người xem được trang.
- Nội dung `Descriptions` (`:292-322`): Mã dự án, Loại dự án, Trạng thái, PM hiện tại, TL hiện tại, BU Head phụ trách (+ link "Gán Head"/"Đổi Head" nếu `canManage`), Thời gian (`Hiện tại` nếu không có ngày kết thúc), Mô tả.
- Không hiển thị: số thành viên, lý do đóng (`closeReason` có trong DTO) [B], ngày tạo.
#### PRJ-03.T2 – Phân bổ nhân sự
- Bảng "Danh sách & Lịch sử phân công (N)" (`:324-406`) dùng `DataTable` chung, cuộn ngang khi hẹp; phân trang client mặc định 20 dòng/trang (thanh phân trang chỉ hiện khi >20 dòng nên ERP 15 dòng không thấy).
- Cột (**đã gộp/bỏ so với bản trước**): Nhân sự (tên là link nếu `canReadEmployee`, dòng nhỏ bên dưới là chức danh), Vai trò (badge), Allocation (`xx%` hoặc badge "Cần xác nhận"), Từ ngày, Đến ngày ("Hiện tại"), Hiệu lực (Đang tham gia/Sắp tham gia/Đã kết thúc), Thao tác (chỉ HRBP + dự án Active, và chỉ dòng `!endOn`): icon chính "Đổi vai trò/%" + menu "…" → "Kết thúc phân công". **Không còn** cột "Mã NV", "Chức danh", "Ghi chú kết thúc": lý do kết thúc nay chỉ xuất hiện dưới dạng tooltip ("Lý do kết thúc: …") khi rê chuột lên badge "Hiệu lực" (`:368`).
- Sắp xếp phía client theo tiêu đề cột Nhân sự/Vai trò/Allocation/Từ ngày/Đến ngày (cột Hiệu lực và Thao tác không sắp xếp). Không có tìm kiếm/lọc; dòng lịch sử và dòng đang hiệu lực trộn chung một bảng. Ghi chú kết thúc là chuỗi sinh tự động (vd "Thay thế bởi X: ...", "Đóng dự án: ...").

### 7. Popup
#### PRJ-03.M1 – Phân công nhân sự vào dự án (`:508-552`)
- Mở: nút "Phân công nhân sự", hoặc `action=add`.
- Trường: Nhân sự* (Select 100 nhân sự Active đầu tiên, `employees?status=Active&pageSize=100`), Vai trò* (PM/TL/Thành viên), Allocation % (1–100, mặc định 100), Từ ngày*, Đến ngày. Hiển thị cảnh báo "Phân bổ hiện tại: X% (Còn trống: Y%)" từ allocation-summary.
- BE (`ProjectService.cs:279-320`, `:878-925`): chỉ HRBP; dự án Active; nhân sự Active; `startOn ≥ project.StartOn` và `≥ JoinedOn`; không vượt hạn dự án (nếu dự án có ngày kết thúc thì phải có `endOn` ≤ ngày đó); một nhân sự chỉ 1 vai trò tại một thời điểm trong dự án (`PROJECT_ROLE_OVERLAP`); chỉ 1 PM và 1 TL cùng lúc (`PM_OVERLAP/TL_OVERLAP`); tổng Allocation ≤ 100% mọi thời điểm (`ALLOCATION_EXCEEDS_100`, thuật toán quét sự kiện). Kết quả có thể kèm cảnh báo giao với kỳ đánh giá đang Open/Reviewing (`retroactiveCycleWarning`).
#### PRJ-03.M2 – Thay thế PM/TL (`:554-580`)
- Trường: Vai trò cần thay* (PM/TL), Người đảm nhiệm mới*, Allocation*, Ngày hiệu lực*, Lý do*. BE: phải có người đang giữ vai trò trước ngày hiệu lực; người mới khác người cũ; kết thúc phân công cũ tại ngày hiệu lực (kế thừa ngày kết thúc cũ) và tạo bản ghi mới.
#### PRJ-03.M3 – Đổi vai trò / Allocation (`:582-611`)
- Trường: Vai trò mới*, Allocation mới*, Ngày hiệu lực*, Lý do*. BE: phải khác hiện tại; `effectiveOn` sau `StartOn` và trước ngày kết thúc cũ; tạo bản ghi mới từ ngày hiệu lực.
#### PRJ-03.M4 – Gán / Đổi BU Head (`:613-641`)
- Mở từ link trong dòng "BU Head phụ trách". Trường: BU Head* (lọc client `rolesMask & 4` trong 100 nhân sự Active), Ngày hiệu lực*, Lý do* (chỉ khi đã có Head hiện hành).
- BE: tạo mới (`startOn`, `endOn=null`) nếu chưa có Head hiệu lực, ngược lại `replace`; Head mới phải là nhân sự Active có tài khoản BU Head Active (`ValidateActiveBuHeadAsync`); không chồng lấn thời gian (`HEAD_OVERLAP`); `NO_ACTIVE_HEAD`/`SAME_HEAD`. Gán Head **không ảnh hưởng** phạm vi dữ liệu mà Head thấy (xem PRJ-01 mục 3).
#### PRJ-03.M5 – Kết thúc phân công (`:643-661`)
- Trường: Ngày kết thúc* (mặc định hôm nay), Lý do*. BE: `endOn+1 > startOn`; không vượt ngày kết thúc dự án; If-Match.
#### PRJ-03.M6 – Chuyển đổi đồng loạt (`:663-824`, rộng 880; bảng bên trong nay dùng `DataTable` + `EmployeeCell`, cột Nhân sự hiển thị tên + chức danh, không còn mã NV)
- Trường: Ngày hiệu lực*, Lý do*; bảng các phân công chưa kết thúc với chọn hành động (Giữ nguyên / Đổi vai trò-% / Kết thúc), cho phép thêm nhân sự mới cùng đợt. Nút OK bị vô hiệu nếu thiếu lý do hoặc không có thay đổi nào. Một giao dịch nguyên tử; BE kiểm tra bất biến sau cùng (`ValidateProjectStateInvariants`).
#### PRJ-03.M7 – Xử lý xung đột Allocation (`:826-881`; cột "Dự án" hiển thị tên dự án + mã nhỏ bên dưới)
- Mở từ alert đỏ; nạp allocation-summary của từng nhân sự bị xung đột; nhập % từng phân công; hiển thị tổng; BE `resolve-conflicts` xác nhận (đặt `NeedsAllocationReview=false`). Hiện không có dữ liệu để kích hoạt [D].

### 8. Khác biệt giữa role
| | HRBP | Head | PM/TL/Member (có phân công) | Khác |
|---|---|---|---|---|
| Truy cập | mọi dự án | mọi dự án | dự án có phân công của mình | 403 |
| Nút/popup ghi | có (dự án Active) | không | không | — |
| Link hồ sơ NV | tất cả | tất cả | chỉ chính mình | — |
| `assignedByName` (BE) | có | có | không | — |
| Thấy Allocation của người khác | có | có | có | — |
| Cảnh báo thiếu PM/TL | có | có | có | — |

### 9. Quan sát UI/UX
- PRJ-OBS-15: Thành viên thường thấy Allocation % và lịch sử vai trò của đồng nghiệp (dữ liệu ngoài phạm vi trách nhiệm cá nhân) (`ProjectDetailPage.tsx:324-406`, BE không lọc).
- PRJ-OBS-16: Alert "ảnh hưởng đến tỷ lệ hoàn thành đánh giá" hiển thị cả cho người không có quyền xử lý (`:494-501`).
- PRJ-OBS-17: Thuật ngữ kỹ thuật "Allocation" tiếng Anh trong cột/popup lẫn "Tỷ lệ phân bổ".
- PRJ-OBS-18: Lịch sử và phân công hiện hành chung một bảng không lọc; ERP có 15 dòng.
- PRJ-OBS-19: Lịch sử BU Head có trong DTO nhưng UI chỉ hiện Head hiện tại.
- PRJ-OBS-20: Tab đang xem không giữ khi tải lại (không lưu URL); tab mặc định đổi theo tham số `from`.
- PRJ-OBS-21: Chọn nhân sự trong M1/M2/M6 chỉ lấy 100 nhân sự Active đầu tiên (`pageSize=100`), không tìm theo server.
- PRJ-OBS-22: Hai cách vào cùng thao tác (nút ở PRJ-03 và icon ở PRJ-01.T2) → tự mở modal bằng tham số URL `action`.
- PRJ-OBS-24 (mới): Sau khi gộp cột, PRJ-03.T2 không còn hiển thị mã nhân viên và ghi chú kết thúc trực tiếp; lý do kết thúc chỉ xem được qua tooltip (`title`) trên badge "Hiệu lực" (`:368`) – không dùng được trên thiết bị cảm ứng.
- PRJ-OBS-25 (mới): PRJ-03 vẫn là trang cuộn thường (không `ListLayout`), trong khi PRJ-01/02 là khung viewport cố định với bảng cuộn nội bộ → hai kiểu cuộn khác nhau trong cùng module.

### 10. Chưa xác minh
- M1–M7 chưa chạy thực (chỉ GET). M7 không có dữ liệu kích hoạt.
- Giới hạn khi >100 nhân sự Active (dữ liệu hiện 58).
