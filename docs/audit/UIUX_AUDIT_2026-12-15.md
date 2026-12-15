# Báo cáo audit UI/UX PeopleCore – theo nghiệp vụ người dùng

Ngày audit: 15/12/2026 · Phạm vi: toàn bộ role · Trạng thái: **chỉ audit, chưa triển khai gì**

## 0. Cách audit và giới hạn

- Chạy app thật (web `localhost:5271`, API `5270`, dữ liệu DEV8 2026), đăng nhập bằng Playwright + Chrome ở 1440×900, chụp màn hình và đọc text từng màn.
- Role đã duyệt: SysAdmin (`sysadmin`), HRBP (`hrbp1`), BU Head (`head1`), Nhân viên kiêm PM (`ducanh`), Nhân viên kiêm Team Leader/Mentor (`thanhcong`), Nhân viên thường (`thihuong`).
- Ảnh chụp lưu ở thư mục scratchpad của phiên (`...\scratchpad\shots2`, `shots3`); chưa đưa vào repo. Cần thì copy các ảnh đã dẫn trong báo cáo vào `docs/audit/`.
- **Chưa rà kỹ (cần làm tiếp nếu duyệt phương án):** chi tiết Dự án, chi tiết Mentoring, popup Tạo/Sửa (mục tiêu, mentor, dự án, tài khoản), Nhật ký hệ thống, Ma trận 9-Box và Rà soát & phê duyệt của Head (lần crawl chỉ bắt được skeleton loading), màn mobile.
- Ảnh bạn gửi (màn "Phát triển năng lực" của Vũ Thành Công) khác bản đang chạy local (tab "Của tôi / Nhân sự tôi hướng dẫn" và dải thống kê), nên tôi coi nó là hướng thiết kế mới nhất và nhận xét ở mục 5.2.

---

## 1. Chẩn đoán chung: vì sao UI đang "theo backend"

| # | Vấn đề hệ thống | Bằng chứng trên giao diện | Nguyên nhân gốc |
|---|---|---|---|
| S1 | **Danh tính nhân sự bị ghép mã + tên và đặt không đúng chỗ** | Tiêu đề chi tiết nhân sự "Võ Thanh Bình (DEV8-000)"; breadcrumb lặp lại; tiêu đề phiếu "Đánh giá nhân sự — Nguyễn Đức Anh (DEV8-005)"; select tạo mục tiêu "DEV8-054 — Tên (Mentee)"; IDP "DEV8-027 — Võ Nhật Vy"; danh sách Nhân sự đặt **Mã NV** làm cột đầu (và bị xuống dòng "DEV8-/000"); thẻ mentor có chip mã | Dùng chung `code + fullName` từ DTO ở mọi nơi, không phân biệt "định danh để tra cứu" với "tên để nhận biết" |
| S2 | **Kỳ đánh giá bị lặp và gắn tiền tố vô nghĩa** | Tên kỳ "DEV8 · Q3/2026" (DEV8 là mã BU, lặp ở mọi dòng/tiêu đề/breadcrumb); IDP và mục tiêu mang tiền tố "Q3 ·"; mục tiêu ghi "Mục tiêu phát triển từ IDP: Q3 · Code review…" | Kỳ được coi là thuộc tính của từng bản ghi thay vì ngữ cảnh của trang |
| S3 | **Ngữ cảnh kỳ không đồng nhất giữa các màn** | Nhiệm vụ & IDP: bộ chọn Năm + Q1–Q4; Dashboard HRBP/Head: dropdown kỳ; Báo cáo: dropdown; Kết quả cá nhân: dropdown trong tab; Mục tiêu & Mentoring: không có. Dashboard Head mặc định kỳ Q4 (bản nháp) nhưng ghi "Số liệu từ kỳ Q3" và hiển thị "0/52 nhân viên (0%)" | Mỗi trang tự giữ state kỳ riêng; không có "kỳ đang xem" toàn cục; mặc định lấy kỳ mới nhất thay vì kỳ có dữ liệu/đang hoạt động |
| S4 | **Từ vựng kỹ thuật/lẫn Anh–Việt** | "Allocation", "Ngày quy đổi", "Độ phủ phù hợp", "Hiệu lực", "Nguồn đánh giá", "Ô 5 / Box", "Performance/Potential", "Mentee", "Project Manager / Team Leader / Self-assessment" (dashboard Head), nhóm menu "My Workspace / HR Operations / BU Management / System Admin", chuỗi ghép "[Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%)" | Hiển thị nguyên tên trường/enum; chuỗi nhãn ghép ở backend/FE mapper |
| S5 | **Lạm dụng thẻ thống kê** | Dashboard nhân viên: 4 thẻ với số 0/1 rồi lặp lại đúng dữ liệu đó ở 2 panel dưới; Nhiệm vụ: 4 thẻ trong đó "Hạn nộp" là một ngày; Mentoring HRBP: 4 thẻ; Tab Phiếu đánh giá: vòng tròn + 4 thẻ; Báo cáo: 6 thẻ; ảnh của bạn: dải 4 số cho 3 mục tiêu | Mặc định "mỗi màn có hàng KPI" |
| S6 | **Mã hóa 3 lớp cho cùng một trạng thái** | Mục tiêu "100%" thanh xanh + badge "Hoàn thành" + màu; "35%" + badge đỏ "Quá hạn" + nút primary; tiến độ "1/1 phiếu" + thanh xanh + badge "Đã hoàn thành" | Badge, thanh, màu, icon đều bật cho mọi dòng |
| S7 | **Cấu trúc màn không đồng bộ** | Mục tiêu/Mentoring/Chi tiết nhân sự có breadcrumb + tiêu đề; Nhân sự/Dự án/Kỳ đánh giá/IDP không có breadcrumb; vị trí nút chính khác nhau; cột bị cắt ("Thao tác", "Tiến", "Performance"), ô ngày xuống 3 dòng | Mỗi feature tự lắp header/bảng, `WorkspaceTable` không ép layout |
| S8 | **Role hiển thị sai nghĩa** | Header tài khoản của Vũ Thành Công (Team Leader, Mentor) ghi "Nhân viên"; Head/HRBP/SysAdmin đều bị gắn thêm chip "Nhân viên" ở Quản lý tài khoản | Hiển thị role hệ thống thay vì chức danh/vai trò nghiệp vụ |
| S9 | **Dữ liệu khác nhau cho cùng một bảng theo role** | Tab Kết quả kỳ Q3: HRBP thấy cột Dự án "Banking Gateway", Head thấy "—" cho cùng nhân sự; cột "So với kỳ trước" luôn "—" | Endpoint/DTO theo role không đồng nhất; cột chưa có dữ liệu vẫn được render |
| S10 | **Lỗi bị nuốt thành "không có dữ liệu"** | Thành Công (đang là mentor của 3 người) vào Hướng dẫn thấy "Không tìm thấy dữ liệu"; gọi trực tiếp `GET /api/v1/mentor-assignments/my-mentees` trên API đang chạy trả **404** dù route có trong `MentoringController.cs:35` (nghi instance API chạy bản build cũ — cần xác nhận) | Trang không phân biệt lỗi tải với rỗng |

---

## 2. Quy ước đề xuất áp dụng toàn hệ thống (để đồng bộ)

1. **Danh tính:** chỉ hiện tên ở cột/tiêu đề; dòng phụ ghi *chức danh · dự án chính* (không ghi mã). Mã NV chỉ hiện ở: Tài khoản (SysAdmin), tìm kiếm, Hồ sơ nhân sự (mục "Thông tin", không ở tiêu đề), xuất báo cáo.
2. **Kỳ đánh giá:** bỏ tiền tố "DEV8 ·"; trên mọi màn có dữ liệu theo kỳ dùng **một `PeriodSwitcher` ở thanh tiêu đề trang** (Năm + Q1–Q4, mặc định = kỳ đang chạy, nếu chưa có thì kỳ gần nhất đã có dữ liệu). Không hiện kỳ trong từng dòng.
3. **Từ vựng chuẩn** (đề xuất, cần chốt):
   - Menu nhân viên: *Tổng quan* · *Đánh giá* (thay "Nhiệm vụ đánh giá") · *Phát triển năng lực* · *Kết quả của tôi* · *Hướng dẫn* (thay "Hướng dẫn (Mentoring)").
   - "Phiếu đánh giá" = đơn vị công việc; "đánh giá nhân sự" = hành động; không dùng "được giao".
   - "Mentee" → "người được hướng dẫn"; "Allocation" → "Tỷ lệ tham gia dự án"; "Ngày quy đổi" → ẩn khỏi người dùng thường; "Box/Ô 5" → "Nhóm năng lực–tiềm năng" kèm tên (Nòng cốt…) và chỉ hiện cho role được xem.
4. **Thẻ thống kê:** tối đa 1 dải tóm tắt/trang và chỉ khi trả lời một câu hỏi hành động ("còn bao nhiêu việc phải làm?"); dùng câu chữ thay vì 4 thẻ số ("Còn 2 phiếu chưa nộp · hạn 12/10").
5. **Trạng thái:** một kênh chính. Có badge trạng thái thì bỏ thanh tiến độ khi đã Hoàn thành/Chưa bắt đầu; chỉ vẽ thanh khi đang thực hiện. Nút primary chỉ cho hành động tiếp theo thật sự của dòng đó.
6. **Cấu trúc trang chuẩn:** Breadcrumb → Tiêu đề (+ bộ chọn kỳ bên phải) → Tab theo phạm vi trách nhiệm → Bộ lọc → Bảng. Chi tiết: Tiêu đề = đối tượng chính (tên người) → tab theo nghiệp vụ.
7. **Tab theo phạm vi:** luôn đặt phạm vi cá nhân trước *chỉ khi* người dùng chủ yếu làm việc cá nhân; role quản lý (HRBP/Head) vào thẳng tab "Nhân sự tôi phụ trách" và **mặc định tab có dữ liệu** (hiện đang mở tab "của tôi (0)" rỗng rồi mới thấy 20 mục ở tab bên cạnh).

---

## 3. Audit theo màn hình

Mỗi mục: **mục đích · đối tượng · thấy gì đầu tiên · hành động tiếp theo** → vấn đề → đề xuất → loại thay đổi (UI = thuần giao diện; NV = cần chốt nghiệp vụ; BE = cần backend).

### 3.1 Tổng quan (Dashboard)

**Nhân viên (Thành Công, Đức Anh, Thị Hương)** · mục đích: biết hôm nay phải làm gì · đối tượng: bản thân.
- Vấn đề: 4 thẻ (0, 1, 1, "Ô 5") rồi 2 panel lặp lại đúng "Kết quả gần nhất" và "Mục tiêu hiện tại"; "Ô 5" làm KPI mà không giải thích; phiếu chờ nộp = 0 vẫn chiếm 1/4 màn; header ghi "Nhân viên" cho Team Leader.
- Đề xuất: khối **"Việc cần làm"** trên cùng (phiếu chưa nộp + hạn, mục tiêu quá hạn, IDP chờ xác nhận) → khối "Kết quả kỳ gần nhất" bằng câu chữ (điểm + nhóm + gợi ý phát triển) → "Mục tiêu đang thực hiện". Bỏ 4 thẻ. Hai nút tắt đầu trang giữ 1 nút.
- Loại: UI. Header dùng chức danh: BE nhỏ (đã có `Kỹ sư Backend · Lead` ở dòng phụ, chỉ cần dùng nó).

**HRBP** · mục đích: vận hành kỳ, tìm việc tồn đọng.
- Vấn đề: 4 thẻ tổng (58 nhân sự / 6 dự án / 15 mentor / 48 mentee) là số tổ chức, không dẫn hành động; "Công việc cần xử lý" (10 chưa có mentor, 41 chưa có IDP) — thứ HRBP cần nhất — nằm góc dưới phải; Mentoring có 2 nơi cùng nói (thẻ Mentor/Mentee + donut 83%); stepper kỳ hiển thị cho kỳ **Nháp** Q4 trong khi kỳ Q3 đã kết thúc có 9 phiếu quá hạn.
- Đề xuất: đảo thứ tự — "Cần xử lý" → "Kỳ đang chạy" (stepper) → phân bổ. Bỏ thẻ Mentor/Mentee (đã có donut). Mặc định kỳ: kỳ đang Active; nếu không có, kỳ đóng gần nhất.
- Loại: UI (bố cục) + NV (quy tắc kỳ mặc định, xem mục 6).

**BU Head** · mục đích: nắm sức khỏe đơn vị và việc cần duyệt.
- Vấn đề: dropdown "Q4/2026" nhưng chú thích "số liệu kỳ Q3"; "Tiến độ 0/52 (0%)" và các thanh rỗng "—"; nhãn Anh "Project Manager/Team Leader/Mentor/Self-assessment"; "Cần hỗ trợ phát triển 3 (5%)" mâu thuẫn với tab Kết quả kỳ Q3 "Cần cải thiện 24 (57%)" (hai định nghĩa khác nhau cùng tên gọi gần giống).
- Đề xuất: cùng quy tắc kỳ mặc định; Việt hóa nhãn; thống nhất thuật ngữ "cần hỗ trợ/cần cải thiện" hoặc đổi tên khác hẳn nếu là hai khái niệm.
- Loại: UI + NV (định nghĩa 2 nhóm).

**SysAdmin** · Vấn đề nhẹ: 4 thẻ + 2 thẻ điều hướng lặp lại menu. Đề xuất: giữ 1 dải "Cần chú ý" (tài khoản bị khóa, chờ đổi MK, thao tác kiểm toán bất thường). Loại: UI.

### 3.2 Nhân sự (HRBP, Head)

· mục đích: tìm một người/nhóm người để xem hồ sơ · đối tượng: nhân sự.
- Vấn đề: cột đầu là **Mã NV** (xuống 2 dòng), tên ở cột 2; Performance/Potential/Box là "—" cho 5/9 dòng đầu (nhân sự không thuộc kỳ) nên 3 cột trống chiếm chỗ; "Dự án" và "Mentor" bị cắt "Manufactur…"; header "Performance" bị cắt.
- Đề xuất: cột: **Nhân sự** (tên + chức danh phụ) · Cấp bậc · Dự án · Mentor · Kết quả kỳ đang xem (gộp "3.80 / 4.10 · Nòng cốt") · Trạng thái. Mã NV chuyển vào hồ sơ + tìm kiếm. Kỳ lấy từ `PeriodSwitcher`; nhân sự không thuộc kỳ hiển thị "Không tham gia kỳ".
- Loại: UI (+ BE nhỏ: thêm chức danh/vị trí vào DTO list nếu chưa có).

### 3.3 Hồ sơ nhân sự (HRBP/Head xem người khác; nhân viên xem chính mình = "Kết quả cá nhân")

· mục đích: hiểu một con người (năng lực, kết quả, phát triển) · đối tượng: 1 nhân sự.
- Vấn đề:
  - Tiêu đề "Tên (DEV8-xxx)" + breadcrumb lặp + chip "Phân bổ: 100% (1 dự án)".
  - Tab mặc định mở "Kết quả đánh giá"; 5 tab, nhãn có số đếm kể cả khi (0) ("Lịch sử năng lực (0)", "Phát triển cá nhân (0)", "Dự án & Mentoring (0)") và một empty state cụt.
  - Tab "Dự án & Mentoring": hai bảng "Timeline" lẫn dự án với quan hệ mentor; cột "Allocation", "Hiệu lực"; "Hoạt động Mentoring độc lập với tỷ lệ Allocation… không tạo trục điểm riêng 9-Box" là chú thích nghiệp vụ nội bộ đặt cho người đọc.
  - **Cùng một component cho nhân viên tự xem**: breadcrumb "Tổng quan / Theo dõi năng lực cá nhân", tab "Thông tin nhân viên", bảng "Chi tiết theo Dự án, Vai trò & Giai đoạn" với "Allocation / Ngày quy đổi / Độ phủ phù hợp" — dữ liệu tính điểm của HR hiển thị cho nhân viên.
  - Menu gọi là "Kết quả cá nhân" nhưng trang tên "Theo dõi năng lực cá nhân".
- Đề xuất: Tiêu đề = tên; dòng phụ = chức danh · cấp bậc · dự án hiện tại · mentor. Tab: **Tổng quan** (kết quả kỳ + gợi ý) · **Đánh giá** (lịch sử theo kỳ) · **Phát triển** (mục tiêu + IDP + mentoring của người đó, cùng một nơi) · **Dự án** · **Thông tin** (HR, chỉ HRBP/Head). Tab rỗng thì ẩn số đếm. Phiên bản nhân viên: "Kết quả của tôi", bỏ tab Thông tin, ẩn cột kỹ thuật tính điểm (trừ khi NV chốt cho xem).
- Loại: UI chủ yếu; **NV:** nhân viên có được xem 9-Box/điểm thô/hệ số quy đổi của chính mình không.

### 3.4 Dự án (HRBP, Head)

· mục đích: xem dự án và ai tham gia · đối tượng: dự án (đúng, tên dự án đứng đầu).
- Vấn đề: cột Thời gian "05/01/2026 – Chưa xác định" xuống 3 dòng làm dòng cao bất thường; cột "Thao tác" bị cắt; "Chưa phân công"/"—" xuất hiện cho dự án đã hoàn thành; bộ lọc 3 ô giãn không đều. Tab "Phân bổ nhân sự" tốt về ý, chưa đối chiếu chi tiết.
- Đề xuất: Thời gian → "Từ 05/01/2026" hoặc "05/01–29/09/2026" trên 1 dòng; dự án đã hoàn thành ẩn "Chưa phân công"; thu bớt cột (Loại dự án vào dòng phụ dưới tên). Loại: UI.

### 3.5 Hướng dẫn (Mentoring)

**HRBP**: mục đích: đảm bảo mọi nhân sự có người hướng dẫn · đối tượng chính: *người chưa có mentor* và *quan hệ mentor–mentee*.
- Vấn đề: 4 thẻ thống kê; lưới thẻ mentor, **mỗi thẻ đều có badge "Mentor"**; mã NV; panel chi tiết hẹp với tab bị cắt ("Danh…"); "Những người chưa có mentor (10)" — việc cần xử lý số 1 — ở cột phải hẹp, tên bị cắt ("Phạm Lê …"). Thanh "5/5 mentee" đỏ không rõ nghĩa (đầy slot chứ không phải lỗi).
- Đề xuất: tab **Cần phân công (10)** · **Theo người hướng dẫn** · **Theo người được hướng dẫn**; bỏ 4 thẻ thành 1 dòng ("48/58 đã có mentor · 10 cần phân công"); màu thanh slot trung tính khi đầy; bỏ badge/mã lặp.
- Loại: UI.

**Nhân viên/Mentor** (`/mentoring`): ý tưởng đúng — tab "Nhân sự tôi hướng dẫn / Người hướng dẫn của tôi" ẩn tab không phù hợp. Vấn đề: lỗi S10; tiêu đề trang "Hướng dẫn nhân sự" trong khi menu "Hướng dẫn (Mentoring)". Loại: bug cần xác nhận (BE/deploy) + UI.

### 3.6 Mục tiêu phát triển

· mục đích: theo dõi phát triển năng lực · đối tượng: **người được phát triển** (cá nhân) / **người mình hướng dẫn** (mentor).
- Vấn đề (bản đang chạy): tab "Mục tiêu được giao (n)" — từ "giao" biến mentoring thành giao việc (trái nguyên tắc đã nêu); HRBP/Head mở trang vào tab "của tôi (0)" rỗng; bảng bị tràn (tiêu đề "Tiến", "Thao tác" chồng lên cột); dòng phụ "Mục tiêu phát triển từ IDP: Q3 · Code review…" lộ cấu trúc IDP và tiền tố kỳ; có người xuất hiện lặp (Nguyễn Hoài An 2 dòng) nhưng không nhóm; tạo mục tiêu có select "DEV8-054 — Tên (Mentee)".
- Đề xuất: tab **"Của tôi"** và **"Nhân sự tôi hướng dẫn (n)"** (khớp ảnh bạn gửi); tab mentor nhóm theo người (tên → số mục tiêu → đang chậm); HRBP/Head có tab theo phạm vi quản lý và mặc định mở tab có dữ liệu; bỏ dòng phụ IDP trừ khi liên quan; select theo tên.
- Loại: UI. **NV:** phạm vi mục tiêu HRBP/Head nhìn thấy (20 mục "được giao" của HRBP đang đến từ đâu?) cần xác định rõ.

### 3.7 Kế hoạch phát triển (IDP, `/plans`)

· mục đích: HRBP/mentor theo dõi lộ trình của từng người · đối tượng: nhân sự.
- Tốt: đã đặt Nhân sự ở cột đầu + dòng phụ Mentor; có bộ chọn Năm/Q1–Q4 (đang là thay đổi chưa commit).
- Vấn đề: tên IDP = tên một mục tiêu ("Q3 · Playwright – kiểm thử hồi quy tự động") nên IDP trở thành bản sao của Goal (1 IDP có 1 hạng mục, 20 mục tiêu ↔ IDP); tiền tố "Q3 ·" thừa khi đã có bộ chọn kỳ; cột "Ô 9-Box" là thuật ngữ; trạng thái "Nháp (Chờ NV xác nhận)" gộp 2 ý; **chi tiết**: tiêu đề "Kế hoạch phát triển: Q3 · Playwright…", bảng thông tin dùng "DEV8-027 — Võ Nhật Vy", "Phân loại 9-Box", "Gợi ý theo 9-Box", cột "Tiêu chí hoàn thành" bị cắt, cột thao tác trống.
- Đề xuất: chi tiết lấy **người** làm tiêu đề: "Kế hoạch phát triển — Võ Nhật Vy · Q3/2026" (mentor, hạn, trạng thái ở dòng phụ); thân trang = danh sách mục tiêu của người đó + gợi ý theo nhóm năng lực. Danh sách: cột Nhân sự · Trọng tâm phát triển · Mentor · Hạn · Trạng thái.
- Loại: UI. **NV (quan trọng):** quan hệ IDP ↔ Mục tiêu — hợp nhất hay phân vai rõ (IDP = kế hoạch theo kỳ của 1 người; Mục tiêu = các hạng mục trong đó). Hiện nhân viên có 2 menu "Mục tiêu phát triển" và "Kế hoạch phát triển" cùng nội dung.

### 3.8 Đánh giá (hiện tên "Nhiệm vụ đánh giá")

· mục đích: nộp phiếu đánh giá những người mình phụ trách + tự đánh giá · đối tượng: người được đánh giá.
- Tốt: tab "Nhân sự cần đánh giá (10) / Tự đánh giá (1)"; tên nhân sự cột đầu; bộ chọn kỳ.
- Vấn đề: banner kỳ lặp với bộ chọn; 4 thẻ (nhưng "Hạn nộp" là ngày); mỗi dòng có thanh tiến độ + badge + nút cùng "Hoàn thành"; một người xuất hiện nhiều dòng theo dự án (Đức Anh/Quỳnh Trang trong tab quản lý) không nhóm; menu "Nhiệm vụ đánh giá" gợi ý "giao việc".
- Chi tiết phiếu: tiêu đề "Đánh giá nhân sự — Tên (DEV8-005)"; dòng "DEV8 · Q3/2026 · Hạn nộp"; tab phiếu mang tên ghép "[Performance] Trưởng phòng ban (BU Head) · ERP Portal · Quản lý dự án (100%)"; bảng meta 6 ô (Nguồn đánh giá, Vai trò được đánh giá, Giai đoạn quan sát, "Allocation / Ngày quy đổi: 100% · 92.00 ngày quy đổi").
- Đề xuất: bỏ 4 thẻ → 1 câu ("Còn 0 phiếu · hạn 12/10"); mặc định ẩn phiếu đã hoàn thành sau khi qua hạn hoặc có bộ lọc "Chưa nộp"; chi tiết: tiêu đề "Đánh giá Nguyễn Đức Anh"; khối ngữ cảnh 1 dòng "Bạn đánh giá với vai trò Trưởng phòng ban · Dự án ERP Portal (Quản lý dự án, 100%, 01/07–30/09)"; bỏ "ngày quy đổi"; bỏ mã NV. Người chấm xem lịch sử mentoring/mục tiêu liên quan trong khung phụ nếu có.
- Loại: UI; ghép nhãn: BE/FE mapper; đổi tên menu: NV nhỏ (chốt từ vựng).

### 3.9 Kỳ đánh giá (HRBP quản lý, Head xem)

· mục đích: HRBP điều hành kỳ; Head theo dõi · đối tượng: kỳ (đúng ở đây, là màn quản lý kỳ).
- Danh sách: tên "DEV8 · Q4/2026" (bỏ tiền tố); cột "Kỳ quan sát" và "Thời gian nộp phiếu" — nhãn khó hiểu → "Thời gian đánh giá" / "Hạn nộp phiếu"; kỳ Nháp hiển thị "0%" + thanh rỗng; Head thấy nút "Tạo kỳ đánh giá" ở trạng thái disabled (nên ẩn); hành động chỉ là icon mắt + ⋮.
- Chi tiết kỳ (5 tab): kỳ Nháp hiển thị cả 5 tab nhưng 3 tab bị mờ; mở thẳng vào "Thiết lập" 5 bước; Head có thấy nút/ô form disabled. Tab **Tổng quan** của kỳ đã kết thúc: stepper "tất cả hoàn thành" + thẻ "Bước hiện tại: Đã kết thúc" + 3 thẻ lặp dữ liệu có ở header (48 nhân sự, thời gian). Tab **Phiếu đánh giá**: vòng tròn 95% + 4 thẻ rồi bảng mỗi *phiếu* một dòng → một nhân sự lặp 3–4 dòng; cột Ngày bị cắt. Tab **Kết quả**: dải điểm + donut + "Top kết quả" + bảng; cột "So với kỳ trước" luôn "—"; Head cột Dự án "—".
- Đề xuất: danh sách theo mô hình "kỳ đang chạy" nổi bật + lịch sử bên dưới; chi tiết kỳ: Tổng quan nêu **việc tồn đọng** (9 phiếu quá hạn của ai) thay vì chỉ vòng tiến độ; Phiếu đánh giá: **một dòng một nhân sự**, mở rộng để xem PM/TL/Mentor/Tự đánh giá; ẩn cột/tab chưa có dữ liệu; ẩn nút không có quyền; kỳ Nháp chỉ hiện tab Thiết lập.
- Loại: UI; gom phiếu theo người: có thể FE (group) hoặc BE endpoint; cột Dự án khác nhau theo role: BE (S9); "so với kỳ trước": BE hoặc bỏ.
- **Cảnh báo dữ liệu/nghiệp vụ:** Q3 có điểm TB 3.08/5 nhưng 24/42 (57%) "Cần cải thiện (<3.00)" và 0 "Xuất sắc" — kiểm tra thang điểm/ngưỡng trước khi coi là vấn đề UI.

### 3.10 Rà soát & phê duyệt / Ma trận 9-Box (Head)

Chưa rà đủ (xem mục 0). Quan sát ban đầu: Head có 3 mục menu cùng đi vào dữ liệu một kỳ (Kỳ đánh giá, Ma trận 9-Box, Rà soát & phê duyệt) → người dùng không biết bắt đầu từ đâu; trang Kết quả của Head và của HRBP gần như trùng nhau. Đề xuất sau khi xác nhận: Head có luồng 1 hướng "Cần duyệt (n) → Chi tiết người → Duyệt/Hiệu chỉnh", 9-Box là một **góc nhìn** của cùng danh sách.

### 3.11 Báo cáo / Phát triển & báo cáo

- HRBP: "Báo cáo Nhân tài & Độ phủ Đánh giá" — 6 thẻ (48/2, 42, 6, 90%, 79%, 90%), nhãn "Tỷ lệ đánh giá (PM)… Độ phủ trung bình nguồn PM" khó hiểu; biểu đồ trục "Ô 1…Ô 9" không nghĩa với người ngoài chuyên môn.
- Head: cùng route `/reports` nhưng tên menu "Phát triển & báo cáo" và có 4 tab; HRBP tên "Báo cáo nhân tài" và không tab → hai role, hai cấu trúc.
- Đề xuất: cùng cấu trúc tab theo câu hỏi (Kết quả · Độ phủ đánh giá · Phát triển & mentoring); nhãn trục 9-Box kèm tên nhóm; rút 6 thẻ xuống bảng độ phủ theo nguồn. Loại: UI + NV (báo cáo nào cho role nào).

### 3.12 Tài khoản & Nhật ký (SysAdmin)

- Tài khoản: Mã NV cột đầu (chấp nhận vì là định danh đăng nhập nhưng nên đặt sau tên); chip "Nhân viên" gắn thêm cho mọi Head/HRBP/SysAdmin → nhiễu; cột "Yêu cầu đổi MK" toàn "—"; thao tác chỉ là 2 icon không nhãn (khiên, kính lúp).
- Đề xuất: hiện role cao nhất + ẩn "Nhân viên" khi đã có role khác; cột đổi MK chỉ hiện khi có; icon có tooltip + nhãn. Loại: UI.
- Nhật ký hệ thống: chưa rà trực quan (đã kiểm chức năng lọc ở e2e hiện có).

### 3.13 Màn trong ảnh bạn gửi (Phát triển năng lực – Vũ Thành Công)

Đúng hướng: tab "Của tôi (1) / Nhân sự tôi hướng dẫn (3)"; cột "Mức hiện tại → Mức kỳ vọng"; "Hướng phát triển: Team Leader" (tập trung phát triển thay vì giao việc); breadcrumb. Cần chỉnh:
- Dải 4 số (3 mục tiêu / 1 hoàn thành / 1 đang thực hiện / 1 quá hạn) cho đúng 3 dòng bảng bên dưới → thừa. Thay bằng 1 dòng phụ dưới tiêu đề: "Kỳ Q3/2026 · Hướng phát triển: Team Leader · 1 mục tiêu quá hạn".
- Cùng trạng thái được mã hóa 3 lần (thanh + % + badge + màu nút). Mục tiêu hoàn thành: bỏ thanh, giữ badge. Quá hạn: giữ badge đỏ **hoặc** màu ngày hạn, không thêm nút primary đỏ khác biệt.
- Nút hành động không nhất quán: "Xem chi tiết" (outline), "Cập nhật" lúc primary lúc outline → chuẩn: primary chỉ cho 1 hành động quan trọng nhất (vd. dòng quá hạn), còn lại link/outline.
- 3 màu badge nhóm năng lực (xanh/tím/xanh nhạt) → 1 màu trung tính.
- Tab "Nhân sự tôi hướng dẫn": **cột đầu phải là tên người**, rồi số mục tiêu/đang chậm; không dùng đúng bảng của tab "Của tôi".
- Thiếu bộ chọn kỳ nếu mục tiêu theo kỳ (hiện tiêu đề "Kỳ: Q3/2026" nằm trong thẻ).

---

## 4. Phân loại thay đổi

**A. Thuần UI/UX (FE, không đổi nghiệp vụ/API):**
S1 (bỏ mã khỏi tiêu đề/cột), S2 (bỏ tiền tố "DEV8 ·"/"Q3 ·" trong hiển thị), S4 (đổi nhãn, Việt hóa nhóm menu và nhãn dashboard), S5/S6 (bớt thẻ, thanh, badge), S7 (chuẩn header/breadcrumb, sửa cột bị cắt), tab/tên tab, thứ tự cột, tab mặc định, ẩn tab rỗng, ẩn nút không có quyền, nút primary thống nhất, chú thích tiêu đề/ngữ cảnh phiếu đánh giá, chi tiết IDP lấy người làm tiêu đề.

**B. Cần chốt nghiệp vụ trước khi làm:**
1. IDP và Mục tiêu: hợp nhất hay phân vai (mục 3.7).
2. Nhân viên được xem gì của chính mình: 9-Box, điểm thô, hệ số quy đổi (mục 3.3).
3. Phạm vi mục tiêu/IDP của HRBP/Head (20 mục "được giao" lấy theo quan hệ nào).
4. Quy tắc kỳ mặc định cho từng role (kỳ Active > kỳ đóng gần nhất > nháp).
5. Bộ từ vựng cuối (mục 2.3) và tên menu.
6. Định nghĩa "cần hỗ trợ phát triển" (9-Box) vs "cần cải thiện" (điểm) và thang điểm Q3.
7. Báo cáo nào dành cho role nào; luồng duyệt/9-Box của Head.

**C. Cần backend/dữ liệu:**
- Xác nhận `GET /mentor-assignments/my-mentees` 404 trên API đang chạy (build cũ hay route lỗi) → S10.
- Danh sách nhân sự/kết quả cần: chức danh/vị trí, dự án chính, kết quả kỳ gộp; cột Dự án nhất quán giữa HRBP và Head (S9).
- Endpoint gom phiếu theo nhân sự (hoặc chấp nhận gom ở FE); trường "so với kỳ trước" hoặc bỏ cột.
- Tách nhãn ghép "[Performance] … (100%)" thành các trường; chức danh hiển thị trong `/auth/me`.
- Kỳ đang chạy mặc định (`current period`) từ API để mọi màn dùng chung.

---

## 5. Lộ trình đề xuất (chờ duyệt, chưa làm)

1. **Nền tảng (nhỏ, giá trị cao):** chuẩn hóa `PageHeader` + `PeriodSwitcher` toàn cục, quy ước tên/mã, bộ nhãn tiếng Việt, quy tắc thẻ/badge/progress, sửa cột bị cắt. Sửa S10.
2. **Nhóm Phát triển nhân sự:** Mục tiêu (theo ảnh), IDP, Mentoring (cả HRBP và nhân viên), hồ sơ nhân sự/kết quả cá nhân — làm cùng nhau để đồng bộ.
3. **Nhóm Đánh giá:** Đánh giá (phiếu), Kỳ đánh giá, Kết quả, Rà soát/9-Box.
4. **Dashboard 4 role + Báo cáo + Tài khoản.**

## 6. Cần bạn quyết

1. Duyệt bộ **từ vựng và tên menu** ở mục 2.3 (đặc biệt "Đánh giá" thay "Nhiệm vụ đánh giá", "Hướng dẫn", "Nhân sự tôi hướng dẫn").
2. **IDP ↔ Mục tiêu:** hợp nhất hay giữ hai khái niệm với phân vai rõ?
3. Nhân viên có được thấy **9-Box/điểm thô/quy đổi** của chính mình không?
4. Quy tắc **kỳ mặc định** (đề xuất: kỳ Active → kỳ đóng gần nhất → nháp).
5. Thứ tự triển khai theo mục 5, hay ưu tiên nhóm khác trước?
