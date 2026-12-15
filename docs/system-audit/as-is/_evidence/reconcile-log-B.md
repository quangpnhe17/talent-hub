# Reconcile log – cụm B (PRJ, MEN, GOL, IDP + 5 ROLE)

Đối chiếu lại tài liệu với code hiện tại (snapshot `code-snapshot-1.txt`, HEAD e7f4aae, 09:23; ghi chú lúc 09:27–09:40 ngày 15/12/2026). Chỉ sửa tài liệu; không động vào code/DB. BE (`ProjectService`, `MentoringService`, `MentorProfileService`, `GoalService`, `IdpService`, `MentoringController`, `AuthService`) có mtime ≤ 08:11, không đổi sau khi viết tài liệu → các mục BE giữ nguyên (đã spot-check `ProjectService.cs:43-49`, `MentoringService.MyMenteesAsync`, `AuthService.IsCurrentMentee`). API đang chạy vẫn là build 08:08 (`my-mentees` 404) nên các ghi chú "lệch build" giữ nguyên.

Nguồn FE đã đọc lại: `features/projects/{ProjectsPage,HeadProjects,ProjectDetailPage,projectLabels}`, `features/mentoring/*`, `features/goals/GoalsPage`, `features/idp/{PlansPage,PlanDetailPage}`, `shared/list/*`, `app/{App,MainLayout,workspaceAccess}`, `shared/utils/period.ts`.

## Tổng hợp thay đổi số tab / popup

| Màn | Trước | Sau | Ghi chú |
|---|---|---|---|
| PRJ-01 | T1, T2; popup M1–M3 | không đổi (2 tab, 3 popup) | chỉ đổi cột/bộ lọc/phân trang |
| PRJ-02 | 0 tab, 0 popup mở được | không đổi | đổi cột (bỏ "Mã DA"), phân trang chọn 10/20/50/100 |
| PRJ-03 | T1, T2; popup M1–M7 | không đổi (2 tab, 7 popup) | gộp/bỏ cột ở T2 |
| MEN-01 | 3 tab (panel giữa) + 6 popup, 4 thẻ KPI, 3 cột | **2 tab trang (Mentor / Nhân sự chưa có Mentor) + Drawer 3 tab (Thông tin / Mentee đang hướng dẫn / Lịch sử phân công); 6 popup + 1 Drawer; không KPI** | +2 tab, +1 Drawer; tab panel giữa chuyển vào Drawer |
| MEN-02 | 2 tab (thanh tab luôn hiện?), 5 thẻ KPI, hàng mở rộng | 2 tab, thanh tab **chỉ hiện khi ≥ 2 tab**; bỏ KPI và hàng mở rộng | số tab không đổi |
| MEN-03 | 4 tab | 4 tab | thêm dòng "Năng lực đang phát triển", nút "Xem chi tiết" thay link |
| GOL-01 | 2 tab, 1 popup | không đổi | bỏ cột "Mức độ" (bản đầu ghi sai) |
| IDP-01 | 0 tab | **2 tab** (Kế hoạch của nhân sự / của tôi, chỉ khi Mentor hiện tại/HRBP/Head, bản độc lập) | +2 tab; popup M1 giữ nguyên |
| IDP-02 | 0 tab, 2 popup | không đổi | đổi cột bảng hạng mục |

Tổng tài liệu (mục lục MEN): 11 tab (2+3+2+4), 7 lớp phủ (6 popup + 1 Drawer).

## Chi tiết từng file

### screens/PRJ.md
| Mục | Trước | Sau |
|---|---|---|
| Đầu file, phạm vi | không có | thêm dòng đối chiếu 09:27 + liệt kê `shared/list` |
| Ghi chú nền | import `ProjectsPage.tsx:24` | `:18` |
| PRJ-01 §2 Bố cục | header/tab `HeadProjects.tsx:128-135`, "thanh lọc, vùng bảng" | `ListLayout`: `PageHeader :190-207` → `PageTabs :208-209` → `FilterBar` → `DataTable` + pager; bảng có sorter client mặc định |
| PRJ-01 §3 | "pageSize 10/20/50"; sorter `:84-109`; cột Nhân sự `:189`; tìm "tên dự án" | pageSize mặc định 10, chọn 10/20/50/100; sorter ở 7 cột (`:118,126` + mặc định); `memberCount :95`; placeholder "Tìm theo tên dự án..." |
| PRJ-01 §4 | dòng lọc/sắp xếp, `:181` | thêm nút "Đặt lại", URL sync; `:139` |
| PRJ-01.T1 | cột `#`, Tên, Loại, PM("—"), TL, Thời gian, Nhân sự, Trạng thái, Thao tác | **không còn `#`, "Loại" gộp dưới tên dự án, "Thời gian" tách "Bắt đầu"/"Kết thúc"**; PM rỗng = "Chưa phân công"; trạng thái là badge 3 màu; pager "Hiển thị a – b trên N dự án" |
| PRJ-01.T2 | cột `#`, Nhân viên, Vai trò, Thời gian, Phân công bởi, Trạng thái, Thao tác 2 icon (disabled khi không hợp lệ); "không phân trang" | **bỏ `#`; "Thời gian" tách 2 cột; Thao tác: icon "Thay người" + menu "…" → "Kết thúc phân công", ô rỗng khi không hợp lệ/Head; phân trang client 20/trang**; thêm nút "Đặt lại" |
| PRJ-01.M1–M3 | `ProjectsPage.tsx:200-227, 229-246`; `HeadProjects.tsx:265-270` | `:174-201, :203-220`; `HeadProjects.tsx:253-258` |
| PRJ-01 §8 | T2 Head: nút disabled | "Thêm phân bổ" disabled; cột Thao tác ô rỗng |
| OBS | PRJ-OBS-1..9 | OBS-2 sửa (cả hai biến thể không còn cột mã), OBS-3 sửa (không còn cột `#`), **OBS-4 đã đổi** (không còn icon thùng rác/bút), OBS-8 sửa (số dòng/nhãn), **OBS-9 đã giải quyết một phần** (cùng DataTable). Mới: PRJ-OBS-23 (hai kiểu phân trang trong cùng màn), -24 (lý do kết thúc chỉ là tooltip), -25 (PRJ-03 không dùng ListLayout) |
| PRJ-02 | cột Mã DA, Tên, PM, TL, Thành viên, Thời gian, Trạng thái, Thao tác; `WorkspaceTable`, 20 cố định | `ListLayout` + `FilterBar` + `DataTable`: Dự án(+loại), PM, TL, Nhân sự, Bắt đầu, Kết thúc, Trạng thái, Thao tác; **không còn Mã DA**; phân trang BE mặc định 20, chọn 10/20/50/100; "Nhân sự" luôn `activeMemberCount` (dự án đóng = 0); line refs `ProjectsPage.tsx:26,30,104-172,131`; bảng so sánh PRJ-01/02 viết lại; OBS-12/13/14 cập nhật |
| PRJ-03 | `canManage :79`, header `:426-470`, alert `:472-517`, tabs `:519-522`, bảng T2 `:326-422` (cột Mã NV, Họ tên, Chức danh, Vai trò, Allocation, Từ, Đến, Hiệu lực, Ghi chú kết thúc, Thao tác 2 icon); popup `:524-898` | `:77`, `:410-454`, `:456-501`, `:503-506`, `:324-406` (cột **Nhân sự(tên+chức danh), Vai trò, Allocation, Từ ngày, Đến ngày, Hiệu lực(tooltip lý do kết thúc), Thao tác(icon + menu "…")**); popup `:508-881`; ghi "không dùng ListLayout" |

### screens/MEN.md
| Mục | Trước | Sau |
|---|---|---|
| Đầu file + mục lục | MEN-01: tab "panel phải T1–T3", 6 popup; "11 tab, 6 popup" | dòng đối chiếu 09:30; MEN-01: 2 tab trang + Drawer D1 (3 tab) + M1–M6; MEN-02 ghi "thanh tab chỉ ≥2 tab"; tổng 11 tab / 7 lớp phủ; thêm ghi chú API vẫn build 08:08 (kiểm lại 09:24) |
| MEN-01 §1–§2 | `:74-1007`; header 2 nút; 4 thẻ KPI; lưới 3 cột (thẻ/bảng, panel giữa, cột phải "Chưa có mentor") | `:40-745`; `ListLayout`; 2 `PageTabs`; **không KPI, không lưới thẻ, không cột phải**; Drawer rộng 720 |
| MEN-01 §3 | mặc định chọn Mentor đầu; nhãn "(N)" = `items.length` ≤ 50 | không tự chọn; nhãn tab = `withoutMentor` (tổng thật); bảng vẫn ≤ 50 |
| MEN-01 §4 | "Chuyển chế độ Lưới/Danh sách", "Phân công nhanh từ cột phải" | bỏ lưới/danh sách; phân công nhanh từ tab "Nhân sự chưa có Mentor" (Mentee điền sẵn, Mentor không điền sẵn) |
| MEN-01 §6 | T1 Thông tin / T2 Danh sách mentee / T3 Lịch sử (panel giữa) | T1 Mentor (bảng 6 cột) / T2 Nhân sự chưa có Mentor (bảng) + Drawer D1 với D1.T1 Thông tin (bỏ "Mã NV"), D1.T2 Mentee đang hướng dẫn (n), D1.T3 Lịch sử phân công; thao tác Đổi/Kết thúc nằm ở menu "…" của D1.T3; M3 mở từ menu "…" ở dòng Mentor |
| MEN-01 popup refs | `:864-1004`, `:215-237` | `:602-742`, `:165-187` |
| MEN-01 OBS | OBS-1..10 | OBS-2 đã đổi, OBS-3 sửa; mới OBS-24 (chung state ô tìm giữa 2 tab), -25 (tab/Drawer không ghi URL), -26 (tìm theo mã nhưng cột không hiện mã) |
| MEN-02 | KPI 5 thẻ, hàng mở rộng, cột "Mục tiêu phát triển (link mở rộng)", "không phân trang", `WorkspaceQueryError` | không KPI/hàng mở rộng; cột Mentee, Định hướng phát triển, Số mục tiêu, Tiến độ hoàn thành (thanh), Trạng thái, Thao tác; phân trang client; `ErrorState`; thanh tab chỉ khi ≥ 2 tab; OBS-13/16 sửa; mới OBS-27, -28 |
| MEN-03 | `:16-240`; T1 không có "Năng lực đang phát triển"; kế hoạch/mục tiêu là link | `:16-228`; thêm dòng "Năng lực đang phát triển"; nút "Xem chi tiết" thay link; mới OBS-29 |
| MEN-04 | "như MEN-01 nhưng không có header/nút" | thêm: 2 tab trang + Drawer, tab lồng trong tab của `HeadDevelopment` |
| Vòng đời / Mentor nhiều Mentee | "thẻ Mentor", "cột Chưa có mentor", "MEN-01.T3" | "cột Số Mentee", "tab Nhân sự chưa có Mentor", "Drawer D1.T3" |

### screens/GOL.md
| Mục | Trước | Sau |
|---|---|---|
| Đầu file | mô tả file đang sửa dở (Vite 500) | dòng đối chiếu 09:33; file ổn định 306 dòng |
| GOL-01 §2 cột | "… | Mức độ (hiện tại → đích) | …" | **bỏ cột "Mức độ"** (bản đầu sai so với code); thêm STT, pager "Số dòng/trang" 10/20/50/100; nút "Đặt lại" luôn hiện (disabled khi không lọc) |
| §3 FE | "không dùng `page` trong URL nữa"; `:49-82` | `page` vẫn gửi lên BE nhưng không có nút đổi; `:38-85` |
| `PeriodSwitcher` | "chỉ còn PlansPage dùng" | component không còn nơi import; `period.ts` dùng bởi PlansPage + MyTasksPage |
| Line refs | `MainLayout.tsx:106-117`, `GoalsPage.tsx:36,41,213,266+,20`, `MyMentoringPage.tsx:302,312`, `MentoringDetailPage.tsx:64` | `105-117`, `38,42,222,265-303,25`, `184,205`, `73` |
| OBS | OBS-10 (working tree không ổn định) | OBS-10 hết hiệu lực; mới GOL-01-OBS-11 (lọc theo "Mức mục tiêu" nhưng bảng không hiển thị mức) |
| GOL-02 | — | không đổi (`GoalDetailPage.tsx` không sửa) |

### screens/IDP.md
| Mục | Trước | Sau |
|---|---|---|
| Đầu file | `PlansPage` chưa dùng `@/shared/list` | dòng đối chiếu 09:36; cả hai trang đã dùng `@/shared/list` |
| Mục lục | 0 tab | IDP-01: 2 tab (T1 "Kế hoạch của nhân sự", T2 "Kế hoạch của tôi", chỉ khi `isCurrentMentor || isHrbp || isHead`, bản độc lập) |
| IDP-01 §2 | `PeriodSwitcher`; cột Nhân sự(+Mentor phụ), Kế hoạch(link), Ô 9-Box, Hạn, Trạng thái, Thao tác; `WorkspaceTable` | `ListLayout`; bộ lọc Năm/Kỳ/Trạng thái + "Bộ lọc nâng cao" (Ô 9-Box); cột Nhân sự(link, chỉ tab nhân sự/nhúng), Kế hoạch(không link), Mentor(ẩn với Mentor thuần), **Tiến độ (mới, TB mục tiêu liên kết)**, Hạn, Trạng thái, Thao tác; **bỏ cột Ô 9-Box** |
| §3 FE | pageSize 20 hoặc 100 | luôn `pageSize=100`; lọc năm/quý/9-Box/tab ở client |
| §5, §6 | "Màn không có tab" | viết lại thành T1/T2 |
| §8 | hàng "Header, PeriodSwitcher" | hàng "Thanh tab" |
| OBS | OBS-1,4,5 | sửa; **OBS-7 đã giải quyết** (nhãn trạng thái đã thống nhất), **OBS-8 đã giải quyết một phần**, **OBS-9 hết hiệu lực** (không còn cột 9-Box); mới OBS-11, -12 |
| IDP-02 §2 | cột Năng lực(CompetencyCell) / Tiêu chí hoàn thành / Hạn / Mục tiêu liên kết / Thao tác; "Mã — Tên" | cột Năng lực / Mức mục tiêu / Hoạt động thực hành / Hạn / Tiến độ / Trạng thái / Thao tác; **bỏ "Tiêu chí hoàn thành"**; bỏ mã NV khỏi phụ đề, Descriptions, popup M1 |
| IDP-02 OBS | OBS-4 | sửa; mới OBS-8 (tiêu chí hạng mục không còn hiển thị) |

### roles/*
| File | Thay đổi |
|---|---|
| ROLE_MENTOR.md | dòng đối chiếu; MEN-02 "phân trang client"; MEN-03.T3 nút "Xem chi tiết"; IDP-01 tab/cột mới, **form tạo IDP không có "định hướng"** (bản đầu ghi sai); GOL-01 bỏ "Mức độ"; RMR-OBS-9 cập nhật |
| ROLE_MENTEE.md | dòng đối chiếu; `MainLayout.tsx:105-128`; IDP-01 (không thanh tab với Mentee thuần, cột mới); GOL-01 cột; MEN-02 bảng mục tiêu |
| ROLE_PM_TL.md | dòng đối chiếu; PRJ-02 mô tả bảng mới (bỏ Mã DA/Thành viên/Thời gian, phân trang 10/20/50/100); PRJ-03.T2 cột mới; `canManage :77` |
| ROLE_MULTI_ROLE_CASES.md | dòng đối chiếu; MEN-02 (thanh tab ≥ 2 tab), MEN-01 (đường vào Drawer), `/plans` tab mặc định |
| ROLE_EMPLOYEE.md | dòng đối chiếu; GOL-01 cột (STT, bỏ Mức độ); IDP-01 (bộ lọc, cột, không thanh tab); PRJ-02/03, MEN-02/03 trong §5.11 |

## Mục [E] / chưa xác minh sau đối chiếu
- Giao diện mới (list-redesign) chưa chụp lại bằng trình duyệt: mọi mô tả cột/bộ lọc/Drawer lấy từ đọc code; ảnh crawl cũ có thể thuộc phiên bản trước.
- API đang chạy vẫn là build 08:08 (không có `isCurrentMentee`, `my-mentees` 404, `GET /mentors` mở cho mọi người) → mọi nhánh "theo code" của MEN-02/MEN-03 mới vẫn [E]/[D].
- Hành vi ghi (tạo/đóng dự án, phân công, đăng ký Mentor, tạo mục tiêu/IDP…) vẫn chưa chạy (chỉ GET).
- `ROLE_*` vẫn chứa số liệu quan sát cũ (dữ liệu API, không phụ thuộc UI) – không đổi.
