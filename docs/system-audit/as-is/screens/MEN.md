# MEN – Module Mentoring (AS-IS)

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). `MentoringPage` (MEN-01) đã đổi từ "3 cột + 4 thẻ KPI" sang 2 tab + Drawer 3 tab; `MyMentoringPage` (MEN-02) đã bỏ thẻ KPI và hàng mở rộng; `MentoringDetailPage` (MEN-03) đổi cột/nhãn. BE không đổi so với lần khảo sát đầu. Chi tiết: `_evidence/reconcile-log-B.md`.

Phạm vi: `frontend/src/features/mentoring/{MentoringHome,MentoringPage,MyMentoringPage,MentoringDetailPage}.tsx`, `mentoring.css` (đã rút còn ~18 dòng, bảng/bộ lọc dùng `@/shared/list`); BE `MentoringController` (`/mentor-assignments`), `MentorsController` (`/mentors`), `MentoringService`, `MentorProfileService`, `GoalService.CreateFeedbackAsync`, DTO `MentoringDtos.cs`.

## Lưu ý quan trọng về nguồn dữ liệu quan sát

1. **Working tree đang có thay đổi chưa commit** ở cả FE và BE (`git status`: `MentoringHome.tsx`, `MyMentoringPage.tsx` là file mới; `MentoringService.cs`, `MentorProfileService.cs`, `AuthService.cs`, `MentoringController.cs`, `MentoringDtos.cs` đã sửa). Tài liệu này mô tả **code hiện tại trong working tree**.
2. **API đang chạy là bản build cũ hơn working tree** (kiểm tra lại 09:24: `TalentHub.API.dll` build 08:08, file BE trên sửa 08:11; `GET /mentor-assignments/my-mentees` vẫn **404**). Hệ quả quan sát được qua API thực:
   - `GET /mentor-assignments/my-mentees` → **404** (endpoint mới chưa có trong bản đang chạy).
   - `GET /mentors` trả 200 cho cả nhân sự thường (ducanh, hoaian...) và sysadmin, trong khi code mới trả 403 cho người không phải HRBP/Head (`MentorProfileService.cs:32-34`).
   - Đối tượng `user.capabilities` khi đăng nhập **không có `isCurrentMentee`** (code mới có: `AuthService.cs:284-309`) → FE sẽ coi mọi người đều không phải Mentee.
   - `GET /mentor-assignments/{id}` không có `overview/plans/results` (code mới có: `MentoringService.cs:150-182`).
   Vì vậy mọi mô tả "theo code" dưới đây được đánh dấu rõ khi hành vi thực tế trên môi trường đang chạy khác (nhãn [E] hoặc [D] kèm ghi chú). Số liệu dữ liệu thực (danh sách Mentor, ghép cặp) vẫn đúng vì không đổi.
3. Dữ liệu thực quan sát (GET, 15/12/2026): 15 hồ sơ Mentor (tất cả đang hoạt động), 51 phân công Mentor–Mentee (48 đang hiệu lực, 3 đã kết thúc), 58 nhân sự Active, 48 có Mentor, 10 chưa có Mentor.
4. **Giao diện mới (list-redesign) chưa được chụp lại bằng trình duyệt**: mô tả MEN-01/02/03 dưới đây dựa trên đọc code hiện tại; các ảnh crawl cũ có thể thuộc phiên bản giao diện trước [E].

## Mục lục màn

| Mã | Tên màn | Route | Ai dùng | Tab | Popup |
|---|---|---|---|---|---|
| MEN-00 | Bộ chọn màn `MentoringHome` (không có giao diện riêng) | `/mentoring` | mọi người đăng nhập | — | — |
| MEN-01 | Mentoring – quản lý (`MentoringPage`) | `/mentoring` | HRBP, Head (`workspaceAccess.people`) | Trang: T1 Mentor (n); T2 Nhân sự chưa có Mentor (n). Drawer chi tiết Mentor (MEN-01.D1): D1.T1 Thông tin; D1.T2 Mentee đang hướng dẫn (n); D1.T3 Lịch sử phân công | D1 Drawer chi tiết Mentor; M1 Đăng ký Mentor; M2 Sửa hồ sơ Mentor; M3 Xác nhận Tạm ngưng / Kích hoạt lại; M4 Phân công Mentee; M5 Đổi Mentor; M6 Kết thúc Mentoring |
| MEN-02 | Hướng dẫn nhân sự (`MyMentoringPage`) | `/mentoring` | mọi người không phải HRBP/Head | T1 Nhân sự tôi hướng dẫn; T2 Người hướng dẫn của tôi (thanh tab chỉ hiện khi có ≥ 2 tab) | không popup (không còn hàng mở rộng) |
| MEN-03 | Chi tiết Mentoring (`MentoringDetailPage`) | `/mentoring/:id` | HRBP, Head, Mentor và Mentee của phân công đó | T1 Tổng quan năng lực; T2 Kết quả đánh giá; T3 Kế hoạch & mục tiêu; T4 Lịch sử hướng dẫn | form phản hồi nội tuyến (không phải popup) |
| MEN-04 | Mentoring nhúng trong "Phát triển & báo cáo" của Head | `/reports?tab=mentoring` | Head | (tab của màn RPT) + 2 tab trang + Drawer như MEN-01 | như MEN-01 nhưng không có header/nút trên trang |

Tổng: 5 mục (2 route), 11 tab (MEN-01: 2 tab trang + 3 tab trong Drawer; MEN-02: 2; MEN-03: 4), 7 lớp phủ (1 Drawer + 6 popup). (Bản trước ghi "11 tab, 6 popup": MEN-01 khi đó chỉ có 3 tab trong panel giữa, không có tab trang và không có Drawer.)

Xác minh file nào đang dùng: `App.tsx:72-73` route `/mentoring` → `MentoringHome`, `/mentoring/:id` → `MentoringDetailPage`. `MentoringHome.tsx:7-11`: `workspaceAccess.people(caps) ? <MentoringPage/> : <MyMentoringPage/>`. `MentoringPage.tsx` **không phải mã chết**: còn được import ở `MentoringHome.tsx:3` và `features/reports/HeadDevelopment.tsx:8,92` (`<MentoringPage embedded />`). Cả 4 file `.tsx` trong thư mục đều đang được dùng.

---

## MEN-00 – MentoringHome (bộ chọn)
**Phân loại**: [A]. Không có UI. Nếu `user` rỗng trả `null`. Quy tắc: HRBP **hoặc** Head → MEN-01; mọi người khác (Mentor, Mentee, SysAdmin, nhân sự không liên quan) → MEN-02. Hệ quả: Head hoặc HRBP đồng thời là Mentor/Mentee **không** thấy giao diện "Nhân sự tôi hướng dẫn / Người hướng dẫn của tôi" (xem MEN-OBS-1).

---

## MEN-01 – Mentoring (quản lý Mentor / ghép cặp) – HRBP và Head
**Phân loại**: [A] cho HRBP; [A] chỉ-xem cho Head. **Bằng chứng**: `MentoringPage.tsx:40-745`; BE `MentorsController.cs`, `MentorProfileService.cs`, `MentoringController.cs`, `MentoringService.cs`. Ảnh: `screenshots/hrbp/mentoring.png`, `screenshots/head/mentoring.png` (ảnh: chờ; ảnh cũ có thể thuộc giao diện trước đợt list-redesign [E]).

### 1. Thông tin chung
- Route `/mentoring`. FE guard: không có `ProtectedRoute`; rẽ nhánh trong `MentoringHome`. BE: các GET `/mentors`, `/mentors/coverage` yêu cầu HRBP hoặc Head (code mới `MentorProfileService.cs:32-34,149-150`); ghi chỉ HRBP (`EnsureHrbp`, `MentoringService.cs:187,241,320`).
- Sidebar: nhóm "QUẢN LÝ NHÂN SỰ" → "Hướng dẫn (Mentoring)" (`MainLayout.tsx:84`), hiển thị với HRBP và Head. Dashboard HRBP/Head và `HrbpOverview.tsx:65` cũng link tới `/mentoring`.
- Mục đích hiện tại: bước 1 đăng ký người làm Mentor (lĩnh vực, chuyên môn, số Mentee tối đa); bước 2 ghép Mentor–Mentee; theo dõi độ phủ (ai chưa có Mentor).
- Tiêu đề (`:508-513`): breadcrumb "Phối hợp / Hướng dẫn (Mentoring)"; tiêu đề "Mentoring"; phụ đề "Quản lý Mentor, phân công và theo dõi nhân sự được hướng dẫn."

### 2. Bố cục
Khung `ListLayout` (chiều cao khớp viewport, chỉ bảng cuộn): `PageHeader` → `PageTabs` → `FilterBar` → `DataTable` (đã gồm phân trang). **Không còn** hàng thẻ KPI, lưới 3 cột, chế độ lưới thẻ Mentor, cột phải "Những người chưa có mentor".
1. Header (`:508-513`, biến `headerAction` `:282-293`): 2 nút (HRBP): "Đăng ký Mentor", "Phân công Mentee" (disabled nếu chưa có Mentor active; tooltip "Cần đăng ký ít nhất 1 Mentor trước"). Head: không có nút.
2. Thanh tab (`:438-447`, hiển thị khi `canSeeCoverage` = HRBP/Head, tức luôn có ở màn này): "Mentor (n)" – n = tổng số hồ sơ Mentor đã nạp (không đổi theo bộ lọc); "Nhân sự chưa có Mentor (n)" – n = `coverage.withoutMentor` (tổng thật từ BE).
3. Nội dung theo tab: xem mục 6.
4. Drawer chi tiết Mentor (`:518-599`) mở từ nút "Xem chi tiết" ở từng dòng Mentor: xem mục 6 (D1).
5. Khi `embedded` (MEN-04) bỏ `ListLayout`/`PageHeader`, chỉ còn thanh tab + bảng + Drawer.

### 3. Phạm vi dữ liệu
- Danh sách Mentor: `GET /mentors?page=1&pageSize=100` → toàn bộ hồ sơ `MentorProfile` (cả đang hoạt động và tạm ngưng) của tổ chức; **chỉ lấy tối đa 100**, lọc/tìm/sắp xếp/phân trang 100% ở FE (`:69-98`). Thứ tự mặc định FE: đang hoạt động trước → nhiều Mentee hơn → mã NV; người dùng có thể bấm tiêu đề cột để sắp xếp lại (sorter client mặc định của `DataTable`).
- Ô tìm (`:451-452`, placeholder "Tìm Mentor, Mentee, chuyên môn...") khớp: tên Mentor, mã NV, chuyên môn, chức danh, và tên/mã của các Mentee đang hướng dẫn.
- Thông tin mentee trong Drawer (`activeMentees`): chỉ quan hệ đang hiệu lực hôm nay (`MentorProfileService.LoadActiveMenteesAsync`). `activeMenteeCount`/`maxMentees` hiển thị là số hiệu lực hôm nay, trong khi BE kiểm tra sức chứa theo **khoảng thời gian** của phân công mới (`MentoringService.EnsureMentorCapacityAsync` `:358-374`) → FE có thể cho phép chọn còn 'chỗ' nhưng BE từ chối nếu chồng lấn tương lai.
- Lịch sử trong Drawer: `GET /mentor-assignments?mentorId=<emp>&page=1&pageSize=50`, chỉ gọi khi mở tab "Lịch sử phân công" (`enabled: detailTab==='history'` `:103-110`) (HRBP/Head thấy toàn bộ vì không bị lọc: `MentoringService.cs:40-44`).
- Tab "Nhân sự chưa có Mentor": `GET /mentors/coverage?withoutMentorOnly=true&page=1&pageSize=50` → nhân sự **Active** không có phân công hiệu lực làm Mentee (`:113-118`). Chỉ nạp 50 người đầu; nhãn tab "(n)" lấy `withoutMentor` (tổng thật) nhưng bảng chỉ hiện tối đa 50 dòng đã nạp.
- Dữ liệu thực (hrbp1, head1, head2 đều như nhau): 15 Mentor; 10 người chưa có Mentor: Hồ Thảo Nguyên (HRBP), Phạm Minh Châu (HRBP), Võ Thanh Bình (SysAdmin), Trần Quốc Bảo (Head), Lê Hoàng Nam (Head), Lê Bảo Khánh, Lưu Khánh Linh, Nguyễn Tường Vi, Phạm Lê Phương, Trần Thu Giang. FE đẩy nhóm HR/Giám đốc/Quản trị hệ thống xuống cuối bằng heuristic theo chuỗi `title`/`grade` (`isGovernanceOrHrRole` `:34-38`, sắp xếp `:120-127`).
- Head và HRBP thấy dữ liệu **như nhau** (toàn tổ chức, không lọc BU).

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem số Mentor / số nhân sự chưa có Mentor | HRBP, Head | toàn tổ chức | — | số đếm trên 2 tab (không còn thẻ KPI) | — | GET `/mentors`, `/mentors/coverage` | A |
| Tìm/lọc Mentor | HRBP, Head | 100 hồ sơ đã nạp | — | lọc FE theo từ khóa, Lĩnh vực, Trạng thái; nút "Đặt lại" | — | (client) | A |
| Tìm nhân sự chưa có Mentor | HRBP, Head | 50 người đã nạp | — | lọc FE theo tên/mã/chức danh | — | (client) | A |
| Xem chi tiết Mentor (Drawer 3 tab) | HRBP, Head | 1 Mentor | nút "Xem chi tiết" ở dòng | Drawer rộng 720 | D1 | GET `/mentor-assignments?mentorId=` (tab Lịch sử) | A |
| Đăng ký Mentor | HRBP | nhân sự chưa là Mentor | Active | tạo/tái kích hoạt hồ sơ | M1 | POST `/mentors` | A |
| Sửa hồ sơ Mentor | HRBP | 1 Mentor | menu "…" ở dòng hoặc nút "Sửa hồ sơ" trong Drawer | cập nhật lĩnh vực/chuyên môn/sức chứa | M2 | PUT `/mentors/{id}` (If-Match) | A |
| Tạm ngưng / Kích hoạt lại | HRBP | 1 Mentor | menu "…" ở dòng; tạm ngưng chỉ khi không còn mentee hiệu lực/sắp tới | đổi `IsActive` | M3 | PUT `/mentors/{id}` | A |
| Phân công Mentee | HRBP | cặp Mentor–Mentee | Mentor đã đăng ký+Active, chưa đủ chỗ; Mentee Active | tạo phân công | M4 | POST `/mentor-assignments` | A |
| Đổi Mentor | HRBP | phân công đang hiệu lực | menu "…" ở tab Lịch sử trong Drawer | đóng phân công cũ, tạo mới | M5 | POST `/mentor-assignments/{id}/replace` | A |
| Kết thúc Mentoring | HRBP | phân công đang hiệu lực | menu "…" ở tab Lịch sử trong Drawer | đặt ngày kết thúc | M6 | POST `/mentor-assignments/{id}/end` | A |
| Phân công nhanh từ tab "Nhân sự chưa có Mentor" | HRBP | 1 nhân sự | nút "Phân công Mentor" (disabled nếu chưa có Mentor active) | mở M4 với **Mentee điền sẵn** (Mentor để trống, người dùng chọn) | M4 | — | A |
| Xem chi tiết 1 quan hệ | HRBP, Head | 1 phân công | nút "Xem chi tiết" ở tab Mentee/Lịch sử trong Drawer | MEN-03 | `/mentoring/:id` | GET `/mentor-assignments/{id}` | A |
| Đánh giá Mentor (Mentee chấm Mentor) | — | — | — | không tồn tại trong FE/BE (tìm không thấy API/entity) | — | — | Không có |

### 5. Điều hướng & liên kết
- Đến từ: sidebar; Dashboard HRBP (`HrbpDashboard.tsx:99,148,155`) và Head (`HeadDashboard.tsx:60`); `HrbpOverview.tsx:65`.
- Đi tới: MEN-03 qua tab "Mentee đang hướng dẫn" / "Lịch sử phân công" trong Drawer (nút "Xem chi tiết"). Không link tới hồ sơ nhân viên (`/employees/:id`) hay dự án từ màn này. Dòng Mentor không click được (chỉ nút "Xem chi tiết").
- Sau thao tác: ở lại, `invalidateAll` làm mới `['mentors']`, `['mentor-assignments']`, `['mentor-coverage']` (Drawer đang mở tự cập nhật theo dữ liệu mới).

### 6. Từng tab
Hai tab ở cấp trang (`tab` là state cục bộ, không ghi URL); Drawer có 3 tab riêng. **Ô tìm dùng chung một state `mentorSearch` cho cả hai tab trang** (chuyển tab giữ nguyên từ khóa nhưng placeholder/ý nghĩa khác nhau).
#### MEN-01.T1 – Mentor (mặc định)
- Hiển thị cho HRBP/Head. Nhãn "Mentor (n)".
- Bộ lọc (`:451-469`): ô tìm; "Lĩnh vực" (7 lĩnh vực + "Tất cả"); "Trạng thái" (Tất cả / Đang hoạt động / Tạm ngưng); nút "Đặt lại".
- Cột (`mentorColumns` `:320-364`): Mentor (tên + dòng nhỏ "chức danh · cấp bậc"; không hiển thị mã NV), Lĩnh vực hướng dẫn (badge), Chuyên môn (cắt dài), Số Mentee (`x/y`; badge đỏ khi đủ), Trạng thái (Đang hoạt động / Tạm ngưng), Thao tác.
- Thao tác mỗi dòng: icon mắt "Xem chi tiết" (mở Drawer D1); HRBP có thêm menu "…": "Phân công Mentee" (disabled nếu Mentor tạm ngưng hoặc đã đủ chỗ), "Sửa hồ sơ Mentor", "Tạm ngưng"/"Kích hoạt lại".
- Footer: "Hiển thị a – b trên N Mentor", chọn số dòng/trang (client, mặc định 20). Rỗng: "Không có Mentor phù hợp bộ lọc." (+ gợi ý "Chọn "Đăng ký Mentor"..." cho HRBP).
- Khác bản trước: không còn tự chọn sẵn Mentor đầu tiên (Drawer chỉ mở khi bấm "Xem chi tiết"), không còn chế độ lưới thẻ.
#### MEN-01.T2 – Nhân sự chưa có Mentor
- Hiển thị cho HRBP/Head. Nhãn "Nhân sự chưa có Mentor (n)".
- Bộ lọc: chỉ ô tìm ("Tìm theo tên, chức danh...") + "Đặt lại" (`:484-486`).
- Cột (`unassignedColumns` `:367-391`): Nhân sự (tên), Chức danh, Cấp bậc, Thao tác (chỉ HRBP): nút "Phân công Mentor" (disabled nếu `noMentorYet`).
- Rỗng: "Tất cả nhân sự đang làm việc đã có Mentor." Không có chức năng cho Head ngoài xem.
#### MEN-01.D1 – Drawer chi tiết Mentor (3 tab)
- Mở từ T1; rộng 720, `destroyOnClose`; tiêu đề = tên Mentor + "chức danh · cấp bậc"; mỗi lần mở tab mặc định "Thông tin". Nút ở đầu Drawer (HRBP): "Sửa hồ sơ" (M2) và "Phân công Mentee" (nhãn đổi "Đã đầy slot" khi đủ chỗ; disabled nếu tạm ngưng/đủ chỗ).
- **D1.T1 Thông tin** (mặc định): Lĩnh vực hướng dẫn, Trạng thái, Số Mentee hiện tại (thanh tiến độ + `x/y Mentee`; đỏ khi đủ), Chuyên môn hướng dẫn. Không còn "Mã NV".
- **D1.T2 "Mentee đang hướng dẫn (n)"**: bảng Mentee, Từ ngày, Thao tác "Xem chi tiết" → MEN-03. Dữ liệu `selectedMentor.activeMentees` (không gọi thêm API). Chỉ mentee **đang hiệu lực hôm nay**.
- **D1.T3 "Lịch sử phân công"**: chỉ gọi API khi mở tab. Bảng tối đa 50 phân công của Mentor (hiệu lực và đã kết thúc): Mentee, Từ ngày, Đến ngày ("Hiện tại" nếu không có), Trạng thái (Hiệu lực/Kết thúc), Thao tác "Xem chi tiết"; HRBP + `isActive`: menu "…" → "Đổi Mentor" (M5), "Kết thúc phân công" (M6).
- Nhãn "Kết thúc" áp cho mọi bản ghi `isActive=false`, kể cả phân công chưa tới ngày bắt đầu.

### 7. Popup
#### MEN-01.M1 – Đăng ký Mentor (`:602-629`)
- Mở từ nút header "Đăng ký Mentor". Trường: Nhân sự* (Active, loại bỏ người đã có hồ sơ Mentor kể cả tạm ngưng; nhãn "Tên · chức danh"), Lĩnh vực* (7 lựa chọn: Kỹ thuật chuyên môn, Lãnh đạo & quản lý đội nhóm, Quản trị dự án, Nghiệp vụ, Chất lượng & kiểm thử, Định hướng nghề nghiệp, Kỹ năng mềm; mặc định Kỹ thuật), Chuyên môn cụ thể* (≤300), Số Mentee tối đa* (1–20, mặc định 3).
- BE (`MentorProfileService.CreateAsync`): chỉ HRBP; nhân sự Active; nếu đã có hồ sơ đang hoạt động → `MENTOR_ALREADY_REGISTERED`; nếu có hồ sơ đã ngừng → **tái kích hoạt** với thông tin mới (ghi đè).
#### MEN-01.M2 – Sửa hồ sơ Mentor (`:631-660`)
- Trường: Lĩnh vực, Chuyên môn, Số Mentee tối đa (kèm "Đang hướng dẫn n Mentee"). `isActive` giữ nguyên. BE: `maxMentees ≥` số phân công chưa kết thúc (kể cả sắp tới) (`:99-101`).
#### MEN-01.M3 – Xác nhận Tạm ngưng / Kích hoạt lại (`Modal.confirm`, `:165-187`)
- Mở từ menu "…" ở dòng Mentor (không còn nút trong panel). Tạm ngưng: BE từ chối nếu còn phân công chưa kết thúc (`MENTOR_HAS_ACTIVE_MENTEES`, `:95-98`). Kích hoạt lại: không điều kiện.
#### MEN-01.M4 – Phân công Mentee (`:663-696`)
- Trường: Mentor* (chỉ Mentor Active; mục đầy sức chứa bị disabled, nhãn "Tên · lĩnh vực · x/y Mentee · đã đủ"), Mentee* (100 nhân sự Active đầu tiên trừ chính Mentor đã chọn; nhãn "Tên (cấp bậc)"; **không loại** người đã có Mentor), Từ ngày*, Đến ngày, "Mục tiêu hướng dẫn"* (lưu vào `reason`).
- Điền sẵn theo điểm vào: từ dòng Mentor/Drawer → Mentor điền sẵn; từ tab "Nhân sự chưa có Mentor" → Mentee điền sẵn; từ nút header → để trống (`openAssign` `:268-272`).
- BE (`MentoringService.CreateAsync:185-237`): chỉ HRBP; Mentor ≠ Mentee; lý do bắt buộc; `endOn ≥ startOn`; Mentor phải có `MentorProfile` Active (`MENTOR_NOT_REGISTERED`); cả hai Active; `startOn ≥` ngày vào làm của cả hai; mỗi Mentee chỉ 1 Mentor tại mọi thời điểm (`MENTEE_OVERLAP`); không tạo vòng A→B→A trên khoảng chồng lấn (`MENTORING_CYCLE_DETECTED`); sức chứa tối đa (`MENTOR_AT_CAPACITY`). Giao dịch serializable.
#### MEN-01.M5 – Đổi Mentor (`:698-722`)
- Trường: Mentor mới* (Active; loại Mentor hiện tại và chính Mentee), Ngày hiệu lực*, Lý do*. BE (`ReplaceAsync:239-316`): Mentor mới đã đăng ký, Active, khác Mentor cũ; `effectiveOn > old.StartOn`, `< old.EndOn`; `≥` ngày vào làm; đóng bản ghi cũ tại ngày hiệu lực với `EndReason="Thay thế bởi X: ..."`, tạo bản ghi mới kế thừa ngày kết thúc; **đồng thời chuyển `MentorId` của các kế hoạch IDP Draft/Active/NeedsAttention của Mentee sang Mentor mới**.
#### MEN-01.M6 – Kết thúc Mentoring (`:724-742`)
- Trường: Ngày kết thúc*, Lý do*. BE (`EndAsync:318-346`): `endOn+1 > startOn`; ghi `EndReason`. Không chặn kết thúc bản ghi đã kết thúc (chỉ FE ẩn nút). Không đụng đến IDP của Mentee.

### 8. Khác biệt giữa role trên màn
| | HRBP | Head |
|---|---|---|
| Dữ liệu | toàn tổ chức | toàn tổ chức (giống HRBP) |
| 2 tab, bảng Mentor, Drawer 3 tab | có | có |
| Nút Đăng ký/Phân công (header, Drawer), menu "…" (Phân công/Sửa/Tạm ngưng), Đổi/Kết thúc | có | không (ẩn) |
| Nút "Phân công Mentor" ở tab "Nhân sự chưa có Mentor" | có (cột Thao tác) | không (không có cột Thao tác) |
| Mở MEN-03 | có | có |

### 9. Quan sát UI/UX
- MEN-OBS-1: Head/HRBP vừa là Mentor vẫn vào MEN-01 (quản lý), không có màn "Nhân sự tôi hướng dẫn". head1 (Trần Quốc Bảo) có `isCurrentMentor=true` (hướng dẫn Bùi Hải Đăng) nhưng chỉ tìm thấy mentee của mình bằng cách mở Drawer của chính mình trong bảng Mentor (`MentoringHome.tsx:10`).
- MEN-OBS-2 (đã đổi, không còn đúng như bản trước): giao diện không còn "3 cột chen nhau" hay thẻ tag "Mentor" tím; "danh sách Mentor" và "độ phủ nhân sự" nay tách thành 2 tab. Còn lại: thông tin phân tán giữa bảng và Drawer (chọn dòng → mở Drawer mới thấy Mentee/Lịch sử).
- MEN-OBS-3 (sửa): nhãn tab "Nhân sự chưa có Mentor (n)" nay dùng tổng thật `withoutMentor` nên khớp KPI cũ, nhưng bảng chỉ nạp 50 người đầu (`pageSize=50`) → nếu >50 người, số trên tab lớn hơn số dòng hiển thị; không có phân trang server.
- MEN-OBS-4: Danh sách chưa-có-Mentor gồm cả HRBP, Head, SysAdmin; chỉ đẩy xuống cuối bằng heuristic chuỗi (`:34-38`) chứ không loại.
- MEN-OBS-5: Danh sách Mentee ở M4 không loại người đã có Mentor, chỉ BE báo `MENTEE_OVERLAP`.
- MEN-OBS-6: Hiển thị sức chứa dựa trên số hiệu lực hôm nay; BE kiểm theo khoảng thời gian → lệch.
- MEN-OBS-7: Tab Lịch sử gắn "Kết thúc" cho cả phân công chưa bắt đầu.
- MEN-OBS-8: Số Mentor tối đa 100 hồ sơ, 50 nhân sự chưa có Mentor, 100 nhân sự trong Select: giới hạn cứng, không phân trang server (dữ liệu hiện nhỏ).
- MEN-OBS-9: "Đăng ký Mentor" và "Phân công Mentee" là hai bước tách bạch; ở M4 nhãn "Mục tiêu hướng dẫn" nhưng lưu vào trường `reason` (lý do phân công).
- MEN-OBS-10: Thuật ngữ trộn "Mentor/Mentee/mentee" và "Người hướng dẫn/Nhân sự được hướng dẫn" giữa MEN-01 và MEN-02/03.
- MEN-OBS-24 (mới): Hai tab trang dùng chung một state ô tìm (`mentorSearch`): gõ từ khóa ở tab Mentor rồi sang tab "Nhân sự chưa có Mentor" thì ô tìm vẫn giữ từ khóa và có thể lọc ra rỗng (`MentoringPage.tsx:302-308,452,485`).
- MEN-OBS-25 (mới): Tab trang và tab Drawer không ghi vào URL; tải lại trang quay về tab "Mentor" và đóng Drawer.
- MEN-OBS-26 (mới): Bảng Mentor không hiển thị mã nhân viên nhưng ô tìm vẫn khớp theo mã (cũng như khớp tên Mentee), người dùng không biết có thể tìm theo mã.

### 10. Chưa xác minh
- Ảnh giao diện mới (chờ). Hành vi ghi (M1–M6) chưa chạy; mô tả theo code.
- Với bản API đang chạy (cũ) `GET /mentors` mở cho mọi người; hành vi cũ ngoài phạm vi màn này.
- Hình thức hiển thị thực tế của Drawer và hai tab trang chưa chụp bằng trình duyệt [E].

---

## MEN-02 – Hướng dẫn nhân sự (Mentor / Mentee)
**Phân loại**: [D] — hoạt động có điều kiện theo capability `isCurrentMentor` / `isCurrentMentee`; trên môi trường đang chạy (API cũ) tab Mentee không bao giờ xuất hiện và tab Mentor gọi endpoint chưa tồn tại (404) → [C] trên môi trường hiện tại. **Bằng chứng**: `MyMentoringPage.tsx:29-240`; BE `MentoringService.cs:24-101`; `AuthService.cs:278-309`. Ảnh: `screenshots/mentor/mentoring.png`, `screenshots/mentee/mentoring.png` (ảnh: chờ; ảnh crawl cũ có thể còn KPI/hàng mở rộng của giao diện trước [E]).

### 1. Thông tin chung
- Route `/mentoring` (nhánh `!people`). FE guard: không. Sidebar: nhóm "PHỐI HỢP" → "Hướng dẫn (Mentoring)" chỉ khi `isCurrentMentor || isCurrentMentee` (`MainLayout.tsx:118,125`). `isCurrentMentor` = có phân công Mentor đang hiệu lực hôm nay; `isCurrentMentee` = có phân công Mentee đang hiệu lực. Mentor đã đăng ký nhưng chưa có Mentee **không** có menu.
- Đối tượng: Mentor (xem mentee của mình), Mentee (xem người hướng dẫn của mình), người vừa Mentor vừa Mentee (2 tab).
- Header (`:42-46`, khung `ListLayout`): breadcrumb "Phối hợp / Hướng dẫn (Mentoring)", tiêu đề "Hướng dẫn nhân sự", phụ đề "Đồng hành cùng nhân sự trong quá trình phát triển năng lực."

### 2. Bố cục
`ListLayout` → `PageHeader` → (nếu không tab nào) `EmptyState` "Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn." + gợi ý "HRBP sẽ phân công khi có nhu cầu." → ngược lại: **thanh tab chỉ vẽ khi có từ 2 tab trở lên** (`tabs.length > 1`, `:51`); với 1 tab, người dùng thấy ngay nội dung, không thấy tên tab. Tab mặc định: `mentees` nếu là Mentor hoặc không phải Mentee; `mentor` nếu chỉ là Mentee (`:32`). Tab "Nhân sự tôi hướng dẫn" = bộ lọc + bảng; tab "Người hướng dẫn của tôi" nằm trong vùng cuộn `th-scroll-body`. **Không còn** hàng 5 thẻ KPI và hàng mở rộng mục tiêu.

### 3. Phạm vi dữ liệu
- T1: `GET /mentor-assignments/my-mentees` → chỉ phân công mà **chính user là Mentor và đang hiệu lực hôm nay** (`MentoringService.cs:70-73`), mỗi Mentee một dòng; mục tiêu = mọi `DevelopmentGoal` của Mentee **trừ Cancelled** (không phân biệt ai tạo); `careerDirection` = định hướng từ kế hoạch IDP mới nhất không bị huỷ có định hướng. FE chỉ dùng số mục tiêu/số hoàn thành/quá hạn/danh sách năng lực để tính cột và lọc; **không còn hiển thị danh sách mục tiêu của từng mentee** trong bảng.
- T2: `GET /mentor-assignments?menteeId=<me>&pageSize=50` (BE tự lọc: người không phải HRBP/Head chỉ thấy phân công mà mình là Mentor hoặc Mentee, `:40-44`); FE chọn `current = isActive`, `past = !isActive`. Sau đó `GET /mentor-assignments/{currentId}` để lấy mục tiêu và phản hồi.
- Dữ liệu thực (API cũ, GET): ducanh (Mentor): 6 phân công (5 mentee: Tâm, Dương, Hương, Tùng, Ngọc; và làm Mentee của Huy); quochuy: 6 (Mentor của Thiện, Phúc, Anh, Nhi, Vinh; Mentee của Hải Đăng); hoaian: 1 (Mentee của Công); thihuong: 1 (Mentee của Đức Anh); quynhtrang: 5; thanhcong: 5; haidang: 5; sysadmin: 0; `my-mentees` đều 404 (API cũ).

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Điều hướng | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem nhân sự tôi hướng dẫn (bảng, không KPI) | Mentor | mentee hiệu lực | `isCurrentMentor` | bảng 1 dòng/mentee | — | GET `/mentor-assignments/my-mentees` | D (API đang chạy trả 404) |
| Tìm tên, lọc trạng thái, lọc năng lực, "Đặt lại" | Mentor | các dòng đã nạp | — | lọc FE | — | (client) | D |
| Xem chi tiết mentee | Mentor | 1 phân công | nút "Xem chi tiết" (icon mắt) | MEN-03 | `/mentoring/:id` | GET `/mentor-assignments/{id}` | A |
| Xem người hướng dẫn của tôi | Mentee | phân công hiện tại | `isCurrentMentee` (API cũ không trả cờ này) | thông tin Mentor, mục tiêu, góp ý, Mentor trước đây | link `/goals`, `/goals/:id` | GET `/mentor-assignments?menteeId=`, `/mentor-assignments/{id}` | D |
| Đánh giá Mentor / Gửi phản hồi về Mentor | Mentee | — | — | không có | — | — | Không có |
| (Bản trước) 5 thẻ KPI, mở rộng danh sách mục tiêu từng mentee | — | — | — | **đã gỡ khỏi UI** | — | — | — |

### 5. Điều hướng
Đến từ sidebar PHỐI HỢP. Đi tới: MEN-03 (Mentor), `/goals` và `/goals/:id` (Mentee). Breadcrumb "Phối hợp" không có link.

### 6. Từng tab
#### MEN-02.T1 – Nhân sự tôi hướng dẫn (`MyMentees` `:59-139`)
- Hiển thị khi `isCurrentMentor`. Mặc định nếu là Mentor. Nếu chỉ có tab này, thanh tab không hiện.
- Bộ lọc (`:112-125`): ô tìm "Tìm theo tên Mentee..."; "Trạng thái" (Chưa có mục tiêu / Đang thực hiện / Hoàn thành / Quá hạn) — trạng thái dòng do BE tính: không có mục tiêu→NoGoal; có quá hạn→Overdue; tất cả hoàn thành→Completed; còn lại→InProgress; "Năng lực" (lấy từ mục tiêu, rộng 240); nút "Đặt lại". Lọc 100% phía client.
- Cột (`:85-110`): Mentee (tên + dòng nhỏ "chức danh · cấp bậc"), Định hướng phát triển ("Chưa có" nếu trống), Số mục tiêu, Tiến độ hoàn thành (thanh %: hoàn thành/tổng, đỏ nếu có quá hạn; "—" nếu 0 mục tiêu), Trạng thái (badge), Thao tác "Xem chi tiết". Phân trang client (mặc định 20/trang, có chọn số dòng).
- Rỗng: "Bạn chưa hướng dẫn Mentee nào." + "HRBP sẽ phân công Mentee cho bạn khi có nhu cầu." hoặc "Không có Mentee phù hợp bộ lọc." Lỗi tải (API cũ) hiển thị `ErrorState` ("Không tìm thấy dữ liệu." với 404) kèm nút "Thử lại" (không còn `WorkspaceQueryError`).
#### MEN-02.T2 – Người hướng dẫn của tôi (`MyMentor` `:141-239`)
- Hiển thị khi `isCurrentMentee`. Mặc định nếu chỉ là Mentee (khi đó không có thanh tab).
- Khối thông tin Mentor: avatar, tên, "Hướng dẫn bạn từ …", Lĩnh vực hướng dẫn, Chuyên môn, Mục tiêu hướng dẫn (= `reason`).
- Khối "Mục tiêu phát triển của tôi (n)" (bảng: Năng lực cần phát triển, Hạn hoàn thành, Tiến độ, Trạng thái, Thao tác "Xem chi tiết" → `/goals/:id`; link "Xem tất cả mục tiêu"); khối "Góp ý từ người hướng dẫn (n)"; khối "Người hướng dẫn trước đây" (danh sách phân công `!isActive` — gồm cả phân công chưa bắt đầu).
- Nếu không có phân công hiện tại: "Bạn chưa được phân công người hướng dẫn." + "HRBP sẽ phân công khi có nhu cầu."
- Số mục tiêu ở khối này lấy từ `GET /mentor-assignments/{id}` — BE **không loại mục tiêu đã huỷ** (`MentoringService.cs:123-129`), khác với T1 (loại Cancelled).

### 7. Popup: không có.

### 8. So sánh theo role
| | Chỉ Mentor | Chỉ Mentee | Vừa Mentor vừa Mentee | Không liên quan / SysAdmin |
|---|---|---|---|---|
| Sidebar (code) | có | có | có | không |
| Tab (code) | T1 (không hiện thanh tab) | T2 (không hiện thanh tab) | T1 + T2 (mặc định T1; thanh tab hiện) | không tab, khung rỗng |
| Sidebar (API đang chạy) | có | **không** (thiếu `isCurrentMentee`) | có | không |
| Tab (API đang chạy) | T1 (lỗi 404) | không tab (khung rỗng) | chỉ T1 (lỗi 404, không thanh tab) | không tab |

### 9. Quan sát UI/UX
- MEN-OBS-11: Môi trường hiện tại: hoaian/thihuong (chỉ Mentee) không có menu và `/mentoring` hiện khung rỗng dù đang có Mentor (do `isCurrentMentee` chưa có trong API đang chạy).
- MEN-OBS-12: Tab "Nhân sự tôi hướng dẫn" tính số mục tiêu (loại Cancelled) nhưng chi tiết (MEN-03) đếm cả mục tiêu huỷ.
- MEN-OBS-13 (sửa): Bảng T1 không còn liệt kê mục tiêu của mentee (đã bỏ hàng mở rộng) nên mentor phải mở MEN-03 để xem từng mục tiêu; Mentee vẫn thấy lại toàn bộ mục tiêu của mình đã có ở `/goals`.
- MEN-OBS-14: Mentee không có chức năng phản hồi/đánh giá Mentor; luồng một chiều (Mentor → Mentee).
- MEN-OBS-15: Nhãn "Phân công" kết thúc/chưa bắt đầu của Mentee đều xếp vào "Người hướng dẫn trước đây".
- MEN-OBS-16 (sửa): Người vừa Mentor vừa Mentee: mặc định mở tab Mentor; thanh tab chỉ có tên, không có số mục (tab "Nhân sự tôi hướng dẫn" không hiển thị "(n)" dù `PageTabs` hỗ trợ `count`).
- MEN-OBS-27 (mới): Người chỉ có 1 tab (Mentor thuần hoặc Mentee thuần) không thấy tên tab nên không có nhãn nào cho biết đang ở "Nhân sự tôi hướng dẫn" hay "Người hướng dẫn của tôi" ngoài tiêu đề chung "Hướng dẫn nhân sự".
- MEN-OBS-28 (mới): Tab chọn lưu bằng state cục bộ (không ghi URL) nên tải lại trang quay về tab mặc định (`MyMentoringPage.tsx:32`).

### 10. Chưa xác minh
- Hành vi thực tế của 2 tab với API mới (chưa chạy bản build mới); `my-mentees` chưa có phản hồi thật để so với DTO.
- Ảnh chụp giao diện mới (chờ).

---

## MEN-03 – Chi tiết Mentoring
**Phân loại**: [A] (tab T1–T3 phụ thuộc DTO mở rộng chưa có trong API đang chạy → [D]). **Bằng chứng**: `MentoringDetailPage.tsx:16-228`; BE `MentoringService.GetByIdAsync:109-183`, `GoalService.CreateFeedbackAsync:567-607`. Ảnh: `screenshots/<role>/mentoring-detail.png` (ảnh: chờ; ảnh cũ có thể thuộc giao diện trước đợt list-redesign [E]).

### 1. Thông tin chung
- Route `/mentoring/:id` (`id` = id của phân công Mentor–Mentee, không phải id nhân sự). Không có `ProtectedRoute`. BE: HRBP, Head hoặc người tham gia (Mentor hoặc Mentee của phân công) mới xem được, ngược lại 403 (`:118-121`). Phân công đã kết thúc vẫn xem được.
- Quan sát thực (API cũ): với phân công Đức Anh→Hương: hrbp1 200, head1 200, ducanh 200, thihuong 200; hoaian, quochuy, sysadmin 403.
- Đến từ MEN-01 (Drawer: tab Mentee đang hướng dẫn / Lịch sử phân công), MEN-02.T1.
- Header (`:201-216`): `backTo="/mentoring"` (nhãn "Quay lại") cho mọi role; breadcrumb: Head → "Phát triển & báo cáo > <tên mentee>" (link `/reports?tab=mentoring`); các role khác → "Phối hợp > Hướng dẫn (Mentoring) > <tên mentee>". Tiêu đề = tên Mentee; phụ đề "Người hướng dẫn: X · từ – đến · Đã kết thúc".

### 2. Bố cục
Header → `Tabs` 3–4 tab (`:218-225`). Vẫn là trang cuộn thường (không `ListLayout`); các bảng bên trong dùng `DataTable` chung. Không có KPI, không có nút hành động trên header.

### 3. Phạm vi dữ liệu (một phân công)
- Mục tiêu (`goals`): **toàn bộ** mục tiêu của Mentee (kể cả Cancelled, không phân biệt ai tạo, không giới hạn thời gian phân công).
- Phản hồi (`feedbacks`): chỉ khi `canViewFeedbacks = IsHead || isParticipant` (`:132`); HRBP không tham gia **không** thấy nội dung phản hồi riêng tư (thấy 0). Chỉ phản hồi gắn với phân công này (không lẫn phân công cũ của Mentee).
- `canWriteFeedback = phân công đang hiệu lực && Mentor = tôi` (`:134`).
- Tổng quan năng lực (`overview`): chức danh, cấp bậc, kỹ năng, ngoại ngữ, kỹ năng khác, chứng chỉ của Mentee (từ hồ sơ nhân sự); FE còn tự tổng hợp "Năng lực đang phát triển" từ danh sách mục tiêu.
- Kết quả (`results`): chỉ kỳ đã Published/Closed; chỉ điểm cuối (Performance, Potential, ô 9-Box, nhận xét tổng hợp), không điểm theo nguồn (`:160-174`). **Mentor, Mentee, Head, HRBP đều thấy** (mọi người xem được trang).
- Kế hoạch (`plans`): IDP của Mentee trừ Cancelled.
- Quan sát thực: Đức Anh→Hương: hrbp1 `canViewFeedbacks=false`, head1 true, ducanh true/write true, thihuong true/write false; quochuy mở phân công mình làm Mentee: view true, write false; làm Mentor: view true, write true. Trên API cũ `overview/plans/results` không có trong phản hồi.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|---|
| Xem tổng quan năng lực | HRBP/Head/Mentor/Mentee | Mentee | có quyền xem | danh sách khai báo | GET `/mentor-assignments/{id}` | D (phụ thuộc BE mới) |
| Xem kết quả đánh giá đã công bố | như trên | Mentee | — | bảng kỳ/Perf/Pot/Phân loại/Nhận xét | như trên | D |
| Xem kế hoạch (IDP) & mục tiêu | như trên | Mentee | — | 2 bảng, mỗi dòng có nút "Xem chi tiết" → `/plans/:id` / `/goals/:id` | như trên | D |
| Xem lịch sử phản hồi | Head, Mentor, Mentee | phân công | `canViewFeedbacks` | danh sách | như trên | A |
| Gửi phản hồi (có thể gắn mục tiêu) | Mentor hiện tại | phân công đang hiệu lực | `canWriteFeedback`; nội dung ≤4000 | tạo phản hồi (không sửa/xoá được) | POST `/feedbacks` | A |
| Sửa/xoá phản hồi; Mentee phản hồi lại; đánh giá Mentor | — | — | — | — | không có | Không có |
| Đổi/kết thúc phân công từ màn này | — | — | — | chỉ ở MEN-01.M5/M6 | — | B |

### 5. Điều hướng
- Link mục tiêu → `/goals/:id` và link kế hoạch → `/plans/:id` đều qua nút "Xem chi tiết" ở cột Thao tác (tên mục tiêu/kế hoạch **không còn là liên kết**). Quay lại `/mentoring` (với Head → MEN-01 chứ không phải trang `/reports`). Không link tới hồ sơ nhân viên.

### 6. Từng tab
Cả 4 tab đều không dùng bộ lọc/tìm kiếm; tab mặc định = tab đầu.
#### MEN-03.T1 – Tổng quan năng lực (`:133-148`)
- `dl`: Vị trí (chức danh · cấp bậc), Năng lực đang phát triển (**mới**: tổng hợp từ các mục tiêu, bỏ trùng), Kỹ năng chuyên môn, Ngoại ngữ, Kỹ năng khác, Chứng chỉ (chỉ hiện mục có dữ liệu); nếu trống hiện chú thích "Chưa có năng lực đang phát triển, kỹ năng, ngoại ngữ hoặc chứng chỉ nào được ghi nhận." Trên API cũ `overview` undefined → dòng "Vị trí" hiển thị rỗng.
#### MEN-03.T2 – Kết quả đánh giá (`:150-166`)
- Bảng: Kỳ đánh giá, Hiệu suất, Tiềm năng, Phân loại (tên ô 9-Box), Nhận xét tổng hợp. Rỗng: "<tên> chưa có kết quả đánh giá nào được công bố."
#### MEN-03.T3 – Kế hoạch & mục tiêu (`:168-197`)
- Bảng "Kế hoạch phát triển (n)": Kế hoạch phát triển (chữ, không link), Định hướng phát triển, Hạn hoàn thành, Trạng thái, **Thao tác "Xem chi tiết" → `/plans/:id`** (mới); bảng "Mục tiêu phát triển của <tên> (n)": Năng lực cần phát triển, Hạn hoàn thành, Tiến độ (thanh), Trạng thái (badge; "Quá hạn" thay trạng thái khi quá hạn và chưa Completed), **Thao tác "Xem chi tiết" → `/goals/:id`**. Rỗng: "<tên> chưa có kế hoạch phát triển." / "<tên> chưa có mục tiêu phát triển."
#### MEN-03.T4 – Lịch sử hướng dẫn (`:79-122`)
- Chỉ hiển thị khi `canViewFeedbacks` (HRBP không tham gia chỉ thấy 3 tab). Form phản hồi nội tuyến (chọn mục tiêu liên quan tùy chọn, nội dung* ≤4000 có đếm ký tự) hiện khi `canWriteFeedback`; dưới là danh sách phản hồi trong khung cuộn (tác giả, thời gian, nhãn mục tiêu, nội dung). Phản hồi duy nhất do Mentor viết; không có chức năng của Mentee.

### 7. Popup: không có (form phản hồi nội tuyến ở T4). Thành công → toast "Đã ghi nhận phản hồi mentoring.", reset form, làm mới.

### 8. So sánh role
| | HRBP (không tham gia) | Head | Mentor (hiệu lực) | Mentee | Mentor/Mentee của phân công đã kết thúc |
|---|---|---|---|---|---|
| Truy cập | có | có | có | có | có |
| Tab T1–T3 | có | có | có | có | có |
| Tab T4 | không | có | có | có | có |
| Form phản hồi | không | không | có | không | không (cần phân công hiệu lực) |
| Breadcrumb | Phối hợp > … | Phát triển & báo cáo > … | Phối hợp > … | Phối hợp > … | — |

### 9. Quan sát UI/UX
- MEN-OBS-17: Mentor/Mentee thấy kết quả đánh giá đã công bố của Mentee (Performance, Potential, ô 9-Box) trong màn mentoring; Mentee thấy bản thân, Mentor thấy mentee (dữ liệu ngoài vai trò "hướng dẫn phát triển" thuần).
- MEN-OBS-18: Mentor nhìn thấy mục tiêu Cancelled và mọi mục tiêu (kể cả không do mình tạo), khác với danh sách MEN-02.T1 (loại Cancelled).
- MEN-OBS-19: `backTo` luôn `/mentoring`; Head vào từ `/reports?tab=mentoring` nhưng nút "Quay lại" về `/mentoring` (trang khác).
- MEN-OBS-20: HRBP quản lý nhưng không xem được nội dung phản hồi; không có chỉ báo "bạn không có quyền xem" thay thế (tab chỉ biến mất).
- MEN-OBS-21: Chi tiết gồm nhiều khối (năng lực, kết quả, IDP, mục tiêu, phản hồi) – IDP/mục tiêu/mentoring chồng chéo với `/goals`, `/plans`.
- MEN-OBS-22: Không có thao tác quản lý (đổi/kết thúc) tại màn chi tiết; chỉ thấy trạng thái "Đã kết thúc" ở phụ đề.
- MEN-OBS-29 (mới): Bảng Kế hoạch/Mục tiêu không còn link trên tên – chỉ nút icon "Xem chi tiết" (tooltip) ở cột Thao tác (`MentoringDetailPage.tsx:73,191`); người dùng bấm vào tên không đi đâu.

### 10. Chưa xác minh
- Nội dung `overview/plans/results` (chưa có trong API đang chạy).
- Giới hạn độ dài phản hồi hiển thị khi rất dài; ghi (POST /feedbacks) chưa chạy.
- Hình thức giao diện mới (chưa chụp) [E].

---

## MEN-04 – Mentoring nhúng trong "Phát triển & báo cáo" (Head)
**Phân loại**: [A]. **Bằng chứng**: `features/reports/ReportsPage.tsx:25` (`isHead ? <HeadDevelopment/> : <TalentReport/>`), `HeadDevelopment.tsx:92` (`<MentoringPage embedded />`). Route `/reports?tab=mentoring`; menu Head "Phát triển & báo cáo" (`MainLayout.tsx:103`). Cùng component MEN-01 (2 tab trang "Mentor" / "Nhân sự chưa có Mentor" + Drawer 3 tab) nhưng không có `PageHeader`/nút header và không dùng `ListLayout` (nằm trong khung tab của `HeadDevelopment` → **tab lồng trong tab**). Như vậy Head có **hai đường vào cùng nội dung**: `/mentoring` (có tiêu đề riêng) và `/reports?tab=mentoring`; chi tiết quan hệ mở MEN-03 có breadcrumb về `/reports?tab=mentoring`. (Chi tiết RPT thuộc tài liệu RPT.)
- Quan sát MEN-OBS-23: trùng lặp màn (cùng dữ liệu hai route) và bộ lọc/phân trang/tab riêng ở mỗi lần mount (state cục bộ, không ghi URL).

---

## Vòng đời Mentor–Mentee thực tế

Không có cột `Status` trong `MentorAssignment`; trạng thái được **suy ra từ ngày** (`StartOn`, `EndExclusive`, "hôm nay" theo giờ Việt Nam). Quy ước: `hiệu lực = StartOn ≤ hôm nay && (EndExclusive null || EndExclusive > hôm nay)` (`MentoringService.Map` `:430-437`).

### A. Hồ sơ Mentor (`MentorProfile`)
| Trạng thái | Ý nghĩa | Ai chuyển | Điều kiện / API |
|---|---|---|---|
| Chưa đăng ký | Chưa có hồ sơ | — | — |
| Đang hoạt động (`IsActive=true`) | Được chọn làm Mentor, có lĩnh vực, chuyên môn, `MaxMentees` (1–20) | HRBP | `POST /mentors` (nhân sự Active); hoặc tái kích hoạt hồ sơ đã ngừng khi gọi lại `POST /mentors` hoặc `PUT` với `isActive=true` |
| Tạm ngưng (`IsActive=false`) | Không được nhận Mentee mới (`EnsureRegisteredMentor`) | HRBP | `PUT /mentors/{id}`; chỉ khi không còn phân công chưa kết thúc (kể cả sắp tới) |

### B. Phân công Mentor–Mentee
| Trạng thái (suy ra) | Điều kiện dữ liệu | Ai/cái gì chuyển | Cách chuyển |
|---|---|---|---|
| Chưa có Mentor | Mentee không có phân công hiệu lực | — | hiển thị ở tab MEN-01.T2 "Nhân sự chưa có Mentor" (`/mentors/coverage`) |
| Sắp hiệu lực | `StartOn > hôm nay` | HRBP tạo | `POST /mentor-assignments` với `startOn` tương lai. FE không có nhãn riêng; Drawer MEN-01.D1.T3 gắn "Kết thúc", MEN-02.T2 xếp vào "trước đây"; `isCurrentMentor/isCurrentMentee` chưa bật |
| Đang hiệu lực | `StartOn ≤ hôm nay` và chưa kết thúc | Thời gian trôi (tự động) hoặc HRBP tạo với `startOn` ≤ hôm nay | bật `isCurrentMentor`/`isCurrentMentee`, Mentor được viết phản hồi/tạo mục tiêu cho Mentee, xác nhận mục tiêu do Mentee tạo (`GoalService.IsCurrentMentorOfAsync`) |
| Kết thúc theo kế hoạch | `EndExclusive` được đặt từ lúc tạo, đã qua | Thời gian (tự động) | không có `EndReason` |
| Kết thúc thủ công | `EndExclusive` = ngày kết thúc+1, có `EndReason` | HRBP | `POST /mentor-assignments/{id}/end` (MEN-01.M6) |
| Bị thay thế | `EndExclusive` = ngày hiệu lực; `EndReason="Thay thế bởi X: <lý do>"`; đồng thời sinh bản ghi mới cho Mentor mới | HRBP | `POST /mentor-assignments/{id}/replace` (MEN-01.M5); cập nhật `MentorId` của IDP đang mở của Mentee |

Chuyển trạng thái chủ động chỉ do HRBP; Head chỉ xem; Mentor/Mentee không tự đăng ký, không tự kết thúc, không xin đổi. Không có bước chấp thuận của Mentee/Mentor, không có "đánh giá Mentor", không có đánh giá kết thúc (chỉ phản hồi tự do của Mentor). Dữ liệu thực: 51 bản ghi = 48 hiệu lực + 3 kết thúc (Khôi→Gia Hân 14/08/2026; Dương→Anh Khoa 30/06/2026; Phúc→Thanh Trúc 30/09/2026), cả ba cùng một lý do mẫu "Bàn giao lộ trình hoặc kết thúc đợt hướng dẫn." Chưa thấy bản ghi nào "Bị thay thế" hoặc "Sắp hiệu lực".

Quy tắc ràng buộc (BE): 1 Mentee chỉ 1 Mentor tại 1 thời điểm; Mentor ≤ `MaxMentees` đồng thời (tính theo khoảng thời gian); cấm vòng lặp mentoring trên khoảng chồng lấn (A→B→A hoặc chuỗi dài); Mentor ≠ Mentee; Mentor phải có hồ sơ Active; ngày bắt đầu ≥ ngày vào làm.

## Mentor nhiều Mentee

- Một Mentor có thể có nhiều phân công đồng thời, tối đa `MaxMentees` (1–20, ví dụ thực: Đức Anh 5/5, Quốc Huy 5/5, Hoàng Tuấn Kiệt 5/5, Hải Đăng 4/4, Thành Công 4/4, Quỳnh Trang 4/4; Quốc Bảo 1/3, Thùy Dương 1/3). 13 trong 15 Mentor đang có ≥2 Mentee.
- Hiển thị: MEN-01.T1 cột "Số Mentee" `x/y` (badge đỏ khi đầy), Drawer tab "Mentee đang hướng dẫn" liệt kê từng Mentee với nút Xem chi tiết (mỗi Mentee một phân công riêng, một trang MEN-03 riêng); MEN-02.T1 mỗi Mentee một dòng.
- Mỗi cặp có `Reason` riêng (mục tiêu hướng dẫn riêng).
- Đầy sức chứa: MEN-01 disable nút "Phân công Mentee" (menu "…" ở dòng, nút trong Drawer) và mục trong Select; BE chặn `MENTOR_AT_CAPACITY` theo khoảng thời gian; không thể giảm `MaxMentees` dưới số phân công chưa kết thúc.
- Không có xếp nhóm/nhóm mentee, không có màn so sánh giữa các mentee của cùng Mentor (chỉ bảng MEN-02.T1).

## Vừa Mentor vừa Mentee

- Cho phép (không có ràng buộc ngăn); dữ liệu thực: 14 trong 15 Mentor cũng đang là Mentee của người khác (chuỗi, ví dụ Bảo→Đăng→Huy→Đức Anh→{Tâm, Dương, Hương, Tùng, Ngọc}). Ràng buộc duy nhất: không vòng khép kín.
- Capabilities: `isCurrentMentor=true` và `isCurrentMentee=true` (code mới). Ví dụ quochuy: Mentor của 5 người (Thiện, Phúc, Đức Anh, Yến Nhi, Xuân Vinh), Mentee của Hải Đăng, đồng thời Member dự án BNK.
- Giao diện (code): MEN-02 hiện thanh tab với 2 tab (chỉ khi có ≥ 2 tab), mặc định "Nhân sự tôi hướng dẫn". MEN-03: mở phân công mình là Mentee → `canWriteFeedback=false`; mở phân công mình là Mentor → có form phản hồi.
- Trên API đang chạy: thiếu `isCurrentMentee` → chỉ thấy tab Mentor (và gọi `my-mentees` 404).
- Nếu người đó là HRBP/Head (ví dụ head1 vừa Head vừa Mentor, nhưng không có Mentor) → luôn vào MEN-01, không có MEN-02 (xem MEN-OBS-1).
- Ghi chú liên quan: Mentor còn là Member/PM/TL ở module Dự án (ducanh: Mentor + Member MFG + từng PM ERP; quynhtrang: PM/TL + Mentor); hai lớp vai trò độc lập, sidebar nhóm "PHỐI HỢP" hiển thị 2 mục tùy capability.
