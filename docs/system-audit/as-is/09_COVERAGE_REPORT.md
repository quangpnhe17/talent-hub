# 09 – Báo cáo mức độ khảo sát & nội dung chưa xác minh

> **Không tuyên bố hoàn thành 100%.** Bộ tài liệu phủ toàn bộ route, màn, role có tài khoản demo và mọi module; nhưng (1) mọi thao tác GHI chỉ xác minh bằng đọc code, (2) môi trường chạy lệch với code, (3) code thay đổi liên tục trong lúc khảo sát. Chi tiết bên dưới.

## 1. Điều kiện môi trường ảnh hưởng độ tin cậy (đọc trước)

| # | Điều kiện | Hệ quả | Cách tài liệu xử lý |
|---|---|---|---|
| E1 | **API đang chạy là build ~08:08, cũ hơn working tree** (file BE sửa 08:11 trở đi). Kiểm lại ~09:24: `GET /mentor-assignments/my-mentees` vẫn 404; login thiếu `capabilities.isCurrentMentee`; `GET /mentors` vẫn 200 cho nhân viên thường (code mới: 403); chi tiết mentoring thiếu `overview/plans/results` | Mọi hành vi "theo code mới" của Mentee, MEN-02 tab "Người hướng dẫn của tôi", MEN-03 mới, `isCurrentMentee` chỉ có bằng chứng từ code. Trên môi trường chạy, Mentee thuần không thấy menu Mentoring, `/mentoring` hiện khung rỗng/"Không tìm thấy dữ liệu". `hoaian`, `thihuong` (thực chất là Mentee) trông như "nhân viên thuần" | Ghi cả "theo code" và "theo môi trường chạy"; đánh [D]/[E] |
| E2 | **Working tree bị sửa trong lúc khảo sát** (đợt "list-redesign": `shared/list`, bảng/tab/drawer đổi; xóa 3 file css; BE `EmployeeService` chuyển quyền ghi nhân sự/tài khoản sang chỉ SysAdmin; `GoalsPage.tsx` có lúc chứa 2 bản ghép khiến Vite trả 500) | Nhiều màn đổi sau khi mô tả lần đầu | 4 lượt đối chiếu lại (cụm A–D) với code lúc ~09:28–09:40 ngày 15/12/2026; log: `_evidence/reconcile-log-{A,B,C,D}.md`; mốc: `_evidence/code-snapshot-1.txt`. Cuối mỗi file đã rà có dòng "Đối chiếu lại với code lúc …". Nếu code còn bị sửa tiếp thì số dòng/cột/tab có thể lệch |
| E3 | **Ảnh chụp browser thuộc nhiều phiên bản UI** (crawl chạy ~2h trong lúc Vite HMR hoạt động; một số ảnh chụp khi đang tải/skeleton: vd hoaian goals, my-results, plans-ID__pool; quangminh projects, tasks; nhiều ảnh head1 kết quả/9-Box/báo cáo/mentoring) | Ảnh chỉ chứng minh sidebar/tiêu đề/tên tab ở các ảnh skeleton; ảnh `sysadmin`, `hrbp1`, `head1` chụp **trước** khi đổi quyền ghi nhân sự/tài khoản và đổi bảng; UI mới của TSK-01 (popup phiếu), MEN-01 (2 tab + Drawer), IDP-01 (2 tab), PRJ/GOL/EMP bảng mới **chưa chụp lại** | Tài liệu mô tả theo CODE HIỆN TẠI; ảnh dùng làm bằng chứng tham khảo; số liệu lấy từ API GET khi ảnh là skeleton |
| E4 | Không có kỳ đánh giá ở trạng thái Open/Reviewing/Approved/Published/Cancelled trong dữ liệu (chỉ Q1–Q3 `Closed`, Q4 `Draft`); không có phiếu Pending/Draft/Waived/Superseded; không có mục tiêu Draft/Pending/InReview/Cancelled; không IDP NeedsAttention/Cancelled; không có user mang ≥2 cờ đặc quyền | Mọi màn/tính năng phụ thuộc các trạng thái này chỉ xác minh bằng code | [E] ở từng màn; không đổi trạng thái kỳ hay tạo dữ liệu (đúng nguyên tắc) |
| E5 | DB không truy cập trực tiếp (SQL instance `.\NQUANG` không kết nối) | Dữ liệu chỉ đọc qua API GET bằng token từng tài khoản | Ghi rõ nguồn; số liệu DB (60 NV, 508 phiếu…) là từ API |
| E6 | Đăng nhập của khảo sát ghi thêm vào audit log (số bản ghi tăng: ~1133 → ~1247 trong lúc khảo sát) | Số liệu audit là ảnh chụp tại thời điểm quét | Ghi trong ACC_AUD.md |
| E7 | Token đăng nhập hết hạn nhanh trong lúc script; endpoint `/cycles/{id}/results` chậm (>60s); một lần `GET /cycles/{id}/nine-box` trả 500 thoáng qua (không tái hiện) | Một số đối chiếu chỉ lấy được một lần | [E] tại chỗ liên quan |

## 2. Thống kê tổng

| Hạng mục | Số liệu | Nguồn |
|---|---|---|
| Role hệ thống (`RolesMask`) | 4: Employee, HRBP, BUHead, SysAdmin (cờ bit, cho phép tổ hợp; mask 1/3/5/7/9/11/13/15) | `02_ROLE_INVENTORY.md` |
| Vai trò nghiệp vụ phát sinh từ quan hệ dữ liệu | 6: PM, TL, Member, BU Head của dự án, Mentor, Mentee (+ 5 nguồn đánh giá PM/TL/Mentor/Head/Self) | `02_...` |
| Tổ hợp sidebar đã lập | 12 tổ hợp capability (T1–T12) | `03_...`, `_evidence/sidebar-by-role.md` |
| Route trong `App.tsx` | 27 khai báo `path` (24 route lồng + index `/` + `/login` + catch-all `*`); 25 mẫu route nội dung (kể cả `/`) | `App.tsx` |
| Mục màn/khối đã mô tả | 49 (gồm khối dùng chung và biến thể theo role) | `04_...` |
| Tab/bước wizard/tab con đánh mã | 43 (một số tab không đánh mã nhưng được mô tả trong mục "Từng tab") | `04_...` |
| Popup/modal/form đánh mã | 38 (+ Drawer chi tiết Mentor ở MEN-01, đã mô tả trong MEN.md) | `04_...` |
| Endpoint backend | 106 controller + 2 health | `_evidence/backend-endpoint-inventory.md` |
| Quan sát UI/UX đánh mã | 236 trong `screens/*.md` (+ OBS theo role trong `roles/*.md`) | `08_...` |
| Tài khoản demo đã duyệt bằng browser | 17: sysadmin, hrbp1, hrbp2, head1, head2, quynhtrang, quangminh, hoaian, ducanh, thanhcong, quochuy, thihuong, haidang, giaphuc, haiyen (mentee thuần, 0 nhiệm vụ), huutin (không vai trò, empty-state), thanhtung (Mentor thuần) | `_evidence/crawl/*.json` |
| Lượt mở route bằng browser | 562 (152 hiện ForbiddenPage); **cả 25 mẫu route + /login + catch-all đã được mở bằng browser ít nhất bởi một role** | crawl |
| Lượt chuyển tab/sub-tab | 410 (chỉ 1 cấp sub-tab) | crawl |
| Modal/drawer đã mở rồi đóng | 88 + 17 modal đổi mật khẩu (đã Hủy) | crawl |
| Ảnh chụp | 1109 ảnh, 109 MB, `screenshots/<tài khoản>/` | `screenshots/INDEX.md` |
| Request ghi bị chặn / phát sinh trong crawl | 0 (không có nút Lưu/Gửi/Xóa/Duyệt/Công bố nào bị bấm) | crawl |

## 3. Mức xác minh theo module

Ký hiệu: **B** = đã mở bằng browser (route, tab, modal mở/đóng); **C** = đối chiếu code FE+BE; **API** = dữ liệu thực qua GET; **W** = thao tác ghi chỉ qua code.

| Module | B | C | API | W (chỉ code) | Giới hạn nổi bật |
|---|---|---|---|---|---|
| AUTH/NAV | Có (17 role; sidebar thật từ DOM) | Có | Có | Đổi mật khẩu (modal mở/hủy), đăng xuất, 429 | Sidebar thu gọn/mobile không chụp; tổ hợp S+H, H+D, S+D, S+H+D không có tài khoản (suy từ code [E]) |
| DSH | Có | Có | Có | — | Dashboard Head/HRBP khi có kỳ Open chưa quan sát; badge pending chưa hiển thị (mọi `pend=0`) |
| EMP | Có | Có | Có | Thêm/sửa/vô hiệu nhân sự, phê duyệt từ hồ sơ | Quyền ghi đã đổi sang SysAdmin (code mới, chưa có trên API chạy); nút Hiệu chỉnh/Phê duyệt không quan sát được (không kỳ Reviewing) |
| ACC/AUD | Có | Có | Có | Cấp tài khoản, đổi role, reset mật khẩu | Như trên; ảnh chụp trước đợt đổi quyền |
| PRJ | Có | Có | Có | Tạo/đóng dự án, phân công, thay PM/TL, đổi Head, chuyển đồng loạt, xung đột Allocation | Popup xử lý xung đột Allocation và bộ lọc "Sắp kết thúc" chưa có dữ liệu thử |
| MEN | Một phần (API cũ) | Có | Có | Đăng ký/tạm ngưng Mentor, ghép cặp, đổi, kết thúc, gửi phản hồi | MEN-02/03 theo code mới chưa chạy trên build mới; Drawer/2 tab MEN-01 chưa chụp lại |
| CYC | Có (kỳ Closed/Draft) | Có | Có | Tạo, thiết lập, mở, chuyển rà soát, thay người, miễn trừ, đóng, hủy (hủy không có nút UI) | Trạng thái Open/Reviewing chưa quan sát |
| TSK | Có (danh sách; form xem) | Có | Có | Lưu nháp, nộp phiếu, tự đánh giá | Chưa có kỳ Open ⇒ chưa điền/nộp; UI popup phiếu mới chưa chụp |
| RES | Có (kỳ Closed) | Có | Có | Calibrate, nhận xét, phê duyệt từng kết quả/toàn kỳ, công bố, đóng kỳ | RES-03 (rà soát Reviewing) chỉ từ code; "Yêu cầu bổ sung" bị disable [C] |
| GOL | Có | Có | Có | Tạo, xác nhận, trả về, cập nhật tiến độ, minh chứng, tải tệp, nghiệm thu, hủy | `GoalsPage` có lúc bị sửa dở; không có dữ liệu Draft/Pending/InReview/Cancelled |
| IDP | Có | Có | Có | Tạo IDP, kích hoạt, thay hạng mục | Không có IDP NeedsAttention/Cancelled |
| HIS/RPT | Có | Có | Có | Không có xuất dữ liệu (không tồn tại) | Mặc định kỳ Q4 Draft ⇒ nhiều số 0; mô tả thẻ "≥70% cả 3 nguồn" chưa đối chiếu công thức BE |

## 4. Các nội dung CHƯA kiểm tra được và nguyên nhân

1. **Toàn bộ thao tác ghi** (khoảng mọi POST/PUT/PATCH/DELETE ngoài login): nguyên tắc "không tự thay đổi dữ liệu". Mô tả hành vi ghi dựa trên code và validation đọc được; kết quả thực tế sau lưu chưa quan sát.
2. **Các trạng thái chưa có dữ liệu**: kỳ Open/Reviewing/Approved/Published/Cancelled; phiếu Pending/Draft/Waived/Superseded; kết quả Calculated/Reviewed; mục tiêu Draft/Pending/InReview/Cancelled; IDP NeedsAttention/Cancelled; badge nhiệm vụ chờ. Không tạo dữ liệu giả (đúng yêu cầu).
3. **Hành vi build BE mới** (`isCurrentMentee`, `my-mentees`, `/mentors` bị chặn với nhân viên, quyền SysAdmin-only cho nhân sự/tài khoản): API chạy chưa phản ánh; chưa restart vì sẽ chạy lại seed/thay đổi môi trường.
4. **UI mới sau đợt list-redesign** chưa chụp lại bằng browser (xem E3).
5. **Tổ hợp role** thiếu tài khoản: HRBP+Head, SysAdmin+HRBP/Head, HRBP/Head+PM/Mentor. Chỉ suy từ code.
6. **Sidebar thu gọn, giao diện mobile (drawer)**: không chụp.
7. **Click-through chỉ thử dòng đầu bảng**; sub-tab chỉ một cấp; modal chỉ mở cho nút trong whitelist (tối đa 5 nút/màn/tab); nút Lưu/Gửi/Xóa/Duyệt/Công bố/Đóng/Hủy kỳ/Kích hoạt không bấm.
8. **Empty-state từng bảng**: dữ liệu sẵn có nên chỉ quan sát qua `huutin`, `haiyen`.
9. **Lý do vài hiện tượng chưa rõ**: chấm xanh trên "Nhiệm vụ đánh giá" xuất hiện ở ảnh dù `pendingTasksCount=0` [E]; nhãn tab "Mục tiêu của tôi (0)" trong khi API trả 2 mục tiêu (hoaian) [E]; Mentee Tín (từ 14/09) không có phiếu Mentor Q3 [E]; cờ `isCurrentPmOrTl` có thể chỉ cập nhật sau khi tải lại vì `refreshUser` không được gọi ở đâu [E]; một số cảnh báo key trùng antd.
10. **Ngày hệ thống thực của API** (`TodayVn`/`DEMO_DATE`) chỉ suy ≈ 14/12/2026 từ dữ liệu; FE tính "quá hạn" theo ngày trình duyệt.

## 5. Phát hiện liên quan đến chất lượng bộ tài liệu cần người đọc lưu ý

- Các tài liệu viết bởi nhiều lượt khảo sát độc lập; đã đối chiếu chéo (cụm A–D). Nếu phát hiện mâu thuẫn giữa `screens/*` và `roles/*`, ưu tiên `screens/*` (đối chiếu code mới hơn) và báo lại.
- `_evidence/browser-observations.md` (~7.9k dòng) và `_evidence/crawl/*.json` là dữ liệu thô tự sinh từ crawl; một số khẳng định trong đó (vd "Head/HRBP mở `/accounts` thấy 20 dòng, thao tác được") phản ánh FE **trước** khi quyền ghi chuyển sang SysAdmin. Khi lệch, ưu tiên `screens/ACC_AUD.md`.
- `02_ROLE_INVENTORY.md` và `05_...` mô tả BE theo code hiện tại; vài số liệu dữ liệu demo (vd 15 Mentor, 51 phân công) lấy lúc quét.

## 6. Việc cần làm trước khi dùng làm đầu vào chính thức cho audit (đề xuất về quy trình khảo sát, không phải thiết kế)
1. Đóng băng code (commit/tag) rồi khởi động lại API cùng build, chạy lại crawl để thay ảnh và xác minh [D]/[E] về Mentee/quyền SysAdmin.
2. Cung cấp dữ liệu kỳ Open/Reviewing trên môi trường riêng nếu cần xác minh RES-03/TSK-02 thực tế.
3. Bổ sung tài khoản tổ hợp role (HRBP+Head, SysAdmin+HRBP) nếu các tổ hợp này nằm trong phạm vi audit.
