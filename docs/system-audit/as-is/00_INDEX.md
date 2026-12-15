# 00 – Mục lục & hướng dẫn đọc – Khảo sát AS-IS PeopleCore

- **Phạm vi**: kiểm kê hiện trạng nghiệp vụ, phân quyền, điều hướng, màn hình, tab, popup, trạng thái, luồng liên role và quan sát UI/UX của PeopleCore (repo `d:\talent-hub`). **Chỉ khảo sát, không sửa code/DB, không redesign.**
- **Ngày khảo sát**: 15/12/2026. **Nguồn sự thật**: code trong working tree (có thay đổi chưa commit; mốc `_evidence/code-snapshot-1.txt`), đối chiếu API đang chạy (build cũ hơn code) và browser (Playwright, 17 tài khoản demo).
- **Ngôn ngữ**: tiếng Việt, góc nhìn người dùng.
- **ĐỌC TRƯỚC**: `09_COVERAGE_REPORT.md` mục 1 (môi trường lệch build, code thay đổi trong lúc khảo sát, ảnh nhiều phiên bản UI). Báo cáo này **không** tuyên bố hoàn thành 100%.

## Ký hiệu phân loại (dùng trong mọi tài liệu)
[A] đã triển khai & hoạt động · [B] có trong code nhưng không hiện trên UI · [C] có trên UI nhưng chưa hoạt động/lỗi · [D] chỉ hoạt động có điều kiện · [E] chưa xác minh được (nêu lý do).

## Mã định danh
Màn `<MODULE>-<nn>` (AUTH, NAV, DSH, EMP, ACC, AUD, PRJ, MEN, GOL, IDP, CYC, TSK, RES, HIS, RPT); tab `<MÃ>.T<n>`; popup/modal/drawer `<MÃ>.M<n>`; quan sát `<MÃ>-OBS-<n>` (theo role: `RMR/RME/RMX-OBS-<n>`).

## Cấu trúc thư mục
| Tài liệu | Nội dung | Đọc khi |
|---|---|---|
| `01_SYSTEM_OVERVIEW.md` | Tổng quan hệ thống, module, kiến trúc, dữ liệu demo | Muốn nắm bức tranh chung |
| `02_ROLE_INVENTORY.md` | 5 lớp vai trò (role hệ thống, cấp bậc, vai trò dự án, Mentor/Mentee, vai trò trong kỳ), đa vai trò | Cần biết "ai là ai" |
| `03_NAVIGATION_INVENTORY.md` | Sidebar theo 12 tổ hợp capability, route không nằm trên sidebar, menu cùng tên khác nội dung | Cần cây điều hướng |
| `04_SCREEN_INVENTORY.md` | Danh mục 49 màn/khối, tab, popup (trỏ tới mô tả chi tiết) | Tra cứu mã màn |
| `05_PERMISSION_DATA_SCOPE_MATRIX.md` | Ma trận Role–Chức năng, Role–Phạm vi dữ liệu, FE guard vs BE guard | Audit phân quyền |
| `06_BUSINESS_WORKFLOWS.md` | 6 luồng liên role (đánh giá; kết quả→IDP→mục tiêu; dự án→trách nhiệm đánh giá; Mentor–Mentee; nhân sự & tài khoản; case phức tạp) | Audit nghiệp vụ |
| `07_STATUS_LIFECYCLE.md` | Trạng thái & vòng đời mọi thực thể, trạng thái thật vs tính toán | Audit trạng thái |
| `08_UI_UX_OBSERVATIONS.md` | 236 quan sát đánh mã + tổng hợp theo checklist xuyên module | Audit UI/UX |
| `09_COVERAGE_REPORT.md` | Thống kê, mức xác minh, giới hạn, chưa xác minh | Biết độ tin cậy |
| `screens/*.md` | **Mô tả chi tiết từng màn/tab/popup** theo mẫu 10 mục: AUTH_NAV, DSH, EMP, ACC_AUD, PRJ, MEN, CYC, TSK, RES, GOL, IDP, HIS_RPT | Cần chi tiết một màn |
| `roles/*.md` | Mỗi role một tài liệu: SYSADMIN, HRBP, BU_HEAD, EMPLOYEE, PM_TL, MENTOR, MENTEE, MULTI_ROLE_CASES | Cần góc nhìn một role |
| `screenshots/` | 1109 ảnh theo `<tài khoản>/<route>[__tab|__modal]`; `INDEX.md` | Bằng chứng giao diện |
| `_evidence/` | Dữ liệu nền: endpoint (106), data model, sidebar, luồng, browser-observations (~7.9k dòng), crawl JSON/script, log đối chiếu A–D, snapshot code | Truy vết bằng chứng |

## Gợi ý lộ trình đọc
1. Tổng quan: `01` → `02` → `03`.
2. Theo role: `roles/ROLE_*.md` (có sidebar, từng màn/tab/popup, phạm vi dữ liệu, giới hạn).
3. Theo màn: `04` → `screens/<MODULE>.md`.
4. Audit chéo: `05` (quyền, chênh FE/BE) → `06` → `07` → `08`.
5. Đánh giá độ tin cậy: `09`.

## Tài khoản demo → role (đã dùng khảo sát)
`sysadmin` SysAdmin · `hrbp1`,`hrbp2` HRBP · `head1`,`head2` BU Head (head1 kiêm Mentor) · `quynhtrang` PM+Mentor · `quangminh` Member→TL · `thanhcong` TL→Mentor · `haidang` TL+Member+PM đồng thời · `ducanh` PM+Mentor · `quochuy` Member+Mentor+Mentee · `thihuong`,`hoaian` thực chất Mentee (xem 09 E1) · `haiyen` Mentee thuần · `thanhtung` Mentor thuần · `huutin` không vai trò (empty-state) · `giaphuc` PM/TL + Mentor (theo `_evidence/sidebar-by-role.md` T9). Mật khẩu demo `123456`.
