# Báo cáo audit dữ liệu hiện có — PeopleCore / TalentHub

- **Nguồn:** database `PeopleCoreDemo2026` (SQL Server `.\NQUANG`), truy vấn trực tiếp ngày 14/12/2026.
- **Nguyên tắc:** mục nào **chưa có dữ liệu thì ghi rõ "CHƯA CÓ"**, không bỏ qua.
- **Dữ liệu chi tiết từng dòng:** xem `DATA_CATALOG_2026-12-14.md` (60 nhân sự, 80 phân công dự án, 51 phân công Mentor, 132 kết quả, 22 mục tiêu…).
- **Phạm vi:** chỉ báo cáo hiện trạng, chưa sửa dữ liệu demo (trừ 2 chỗ ghi ở mục 6).

---

## 1. Các khoảng trống — CHƯA CÓ (đọc phần này trước)

### 1.1 Mục tiêu phát triển
| # | Chưa có | Số liệu |
|---|---|---|
| G1 | **Nhân sự chưa có mục tiêu nào** | **41 / 58** người đang làm việc (12 người có 1 mục tiêu, 5 người có 2). Gồm cả Đinh Bảo Linh (DEV8-017) |
| G2 | Mục tiêu ở trạng thái **Nháp / Chờ xác nhận / Chờ nghiệm thu / Đã hủy** | **0** mục tiêu. Toàn bộ 22 mục tiêu chỉ là `InProgress` (17) hoặc `Completed` (5) → không demo được các luồng nháp, trả về, hủy |
| G3 | Mục tiêu **chưa có minh chứng** | 17 / 22 |
| G4 | Mục tiêu **chưa có cập nhật tiến độ** | 7 / 22 (và 7 mục tiêu đang ở 0%) |
| G5 | Mục tiêu **chưa có phản hồi của Mentor** | 7 / 22 |
| G6 | Minh chứng dạng **Liên kết (Link) / Tệp (File)** | **0**. 5 minh chứng đều là `Text` |
| G7 | Mục tiêu **quá hạn** (đúng ra là dữ liệu thừa, không phải thiếu) | 13 / 22 đang quá hạn so với 14/12/2026 |
| G8 | Mục tiêu **bắt đầu trước tháng 4/2026** | **0**. Mục tiêu sớm nhất bắt đầu 16/04/2026, nên Quý 1 không có mục tiêu nào |

### 1.2 Kế hoạch phát triển (IDP)
| # | Chưa có | Số liệu |
|---|---|---|
| P1 | IDP ở trạng thái **Cần chú ý (NeedsAttention)** và **Đã hủy** | **0** → không demo được luồng hạng mục thay thế |
| P2 | **Hạng mục thay thế** (replacement item) | **0** |
| P3 | IDP **Nháp chưa kích hoạt** (chưa sinh mục tiêu) | 8 / 30 IDP: DEV8-005, 021, 022, 023, 027, 029, 033, 046 |
| P4 | Kết quả 9-Box **nên có IDP nhưng chưa có** | Ô 5 (74 người qua 3 kỳ) chỉ có 9 IDP; Q1 ô 6, 8, 9 vẫn còn người không có IDP |

### 1.3 Mentoring
| # | Chưa có | Số liệu |
|---|---|---|
| M1 | **Nhân sự chưa có Mentor hiện tại** | **10 / 58**: DEV8-000 (SysAdmin), 001 (Giám đốc), 002 (Phó giám đốc), 003, 004 (2 HRBP), **038, 042, 048, 053, 058** (5 nhân viên — đây là lỗi dữ liệu, xem 3.2) |
| M2 | Lịch sử **audit** của phân công Mentor | **0** log `MENTOR_*`. Dữ liệu seed ghi thẳng vào DB, không đi qua service nên không có vết |
| M3 | Hồ sơ Mentor được đăng ký qua màn hình | **0**. Cả 15 hồ sơ Mentor do backfill/seed tự tạo, **chưa ai đăng ký thủ công** |
| M4 | **Mentor chuyên về Nghiệp vụ / Kỹ năng mềm / Định hướng nghề nghiệp** | Chỉ 1 BA (DEV8-019) mang lĩnh vực Nghiệp vụ; Kỹ năng mềm và Định hướng nghề nghiệp: **0 Mentor** |

### 1.4 Đánh giá & kỳ đánh giá
| # | Chưa có | Số liệu |
|---|---|---|
| C1 | Kỳ đánh giá đang **Mở / Rà soát / Đã phê duyệt / Đã công bố / Đã hủy** | **0**. Q1–Q3 đều `Closed`, Q4 là `Draft` → dashboard "kỳ công bố gần nhất" **không có số liệu**, 9-Box mặc định trống |
| C2 | **Phiếu đánh giá đang chờ làm** (Pending/Draft) | **0**. Mọi phiếu đều `Submitted` (484) hoặc `Expired` (24) → màn "Nhiệm vụ của tôi" **trống với mọi tài khoản** |
| C3 | Kỳ Q4 có **phiếu đánh giá / kết quả** | **0** phiếu, **0** kết quả dù có 52 nhân sự đủ điều kiện |
| C4 | Kỳ bị **hủy** (`Cancelled`) | **0** |
| C5 | Phiếu **bị thay thế** (`Superseded`) hoặc **miễn trừ** (`Waived`) | **0** |
| C6 | Kết quả ở trạng thái **Dữ liệu không đủ** (`InsufficientData`) | **0** (dù có 15 kết quả không có ô 9-Box, xem 3.1) |
| C7 | Hiệu chỉnh (calibration) | Chỉ **2** bản ghi trên 132 kết quả |

### 1.5 Dự án, vai trò, nhân sự
| # | Chưa có | Số liệu |
|---|---|---|
| R1 | **Nhân sự chưa vào dự án nào** | 5 người: SysAdmin, 2 lãnh đạo, 2 HRBP (hợp lý theo vai trò, nhưng app chưa nói rõ lý do) |
| R2 | Tài khoản **có nhiều vai trò** ngoài mẫu hiện có | Chỉ có 4 tổ hợp: Nhân viên (55), Nhân viên + HRBP (2), Nhân viên + Head (2), Nhân viên + SysAdmin (1). **Chưa có** HRBP+Head, Head+SysAdmin |
| R3 | **Nhân sự ngừng hoạt động** | Chỉ 2 người (DEV8-043, 044) |
| R4 | Phân bổ dự án **chưa có % phân bổ** | **0** bản ghi null (đã đủ) |
| R5 | Nhóm **Kỹ sư dữ liệu** | Chỉ 2 người; **Kiến trúc sư tích hợp**: 1 người → không đủ mẫu để so sánh |

---

## 2. Dữ liệu hiện có — tổng hợp

| Nhóm | Số lượng |
|---|---|
| Nhân sự | **60** (58 đang làm việc, 2 ngừng) |
| Tài khoản người dùng | 60 |
| Dự án | 8 (6 đang chạy, 2 đã đóng) — loại: Client 4, Internal 4 |
| Phân công dự án | 80 |
| Phân công Head dự án | 9 |
| Hồ sơ Mentor | 15 |
| Phân công Mentor | 51 (48 nhân sự đang có Mentor) |
| Kỳ đánh giá | 4 (Q1, Q2, Q3 = Closed; Q4 = Draft) |
| Người tham gia kỳ | 188 (Q1: 40 · Q2: 45 · Q3: 50 · Q4: 53, trong đó loại trừ 0/1/2/1) |
| Phiếu đánh giá | 508 (Submitted 484, Expired 24) |
| Kết quả đánh giá | 132 (đều ở trạng thái `Approved`) |
| IDP / hạng mục | 30 / 30 |
| Mục tiêu phát triển | 22 |
| Cập nhật tiến độ / Minh chứng / Phản hồi | 15 / 5 / 15 |
| Audit log | 875 (01/01/2026 → 13/12/2026) |

**Phân bố chức danh (đang làm việc):** Backend 12 · Kiểm thử 9 · Frontend 7 · Fullstack 6 · BA 6 · DevOps 5 · Quản lý dự án 5 · Kỹ sư dữ liệu 2 · HRBP 2 · Kiến trúc sư tích hợp 1 · Giám đốc 1 · Phó giám đốc 1 · Quản trị hệ thống 1.

**Mentor (15 người):** tổng sức chứa 54, đang hướng dẫn 48. Theo lĩnh vực: Kỹ thuật 8 · Quản trị dự án 4 · Lãnh đạo 1 · Chất lượng 1 · Nghiệp vụ 1.

**Phân bố ô 9-Box (132 kết quả, 3 kỳ):** ô 5 chiếm **74** (56%), ô 6: 13, ô 8: 11, ô 9: 6, ô 1: 6, ô 7: 3, ô 3: 3, ô 4: 1, **không có ô: 15**. Các ô **2** vắng hoàn toàn.

---

## 3. Điểm bất hợp lý trong dữ liệu

### 3.1 Kết quả không có ô 9-Box nhưng trạng thái vẫn là `Approved`
15 kết quả (Q1: 5, Q2: 4, Q3: 6) không có `FinalBox`, mọi dòng đều có lý do thiếu dữ liệu (độ phủ Mentor < 70% hoặc ngày tham gia dự án < 30%), nhưng trạng thái lại là `Approved` thay vì `InsufficientData`. Hệ quả: danh sách "kết quả thiếu dữ liệu" luôn báo 0.

### 3.2 5 nhân viên không có Mentor nên bị thiếu nguồn đánh giá Mentor
DEV8-038, 042, 048, 053, 058 không có Mentor hiện tại. Trong lịch sử, DEV8-038 và DEV8-042 **thiếu Mentor ở cả Q1, Q2 và Q3**, DEV8-048 thiếu từ Q2, DEV8-053 thiếu từ Q3 → kết quả của họ không có ô 9-Box. Đây là dữ liệu seed cố ý hay sót thì cần xác nhận khi demo.

### 3.3 Phiếu tự đánh giá hết hạn
23 / 24 phiếu `Expired` là phiếu **Tự đánh giá**, 1 phiếu Mentor; không có phiếu PM/TL/Head hết hạn.

### 3.4 Mục tiêu quá hạn nhưng đang `InProgress`
13 / 22 mục tiêu đã quá hạn nhưng chưa hoàn thành hay hủy; ngoài ra có 7 mục tiêu đang ở **0%**.

### 3.5 Phân bố 9-Box lệch mạnh
56% rơi vào ô 5, nên biểu đồ và báo cáo nhân tài kém ý nghĩa khi demo.

### 3.6 Tên mục tiêu dạng "task"
Trước khi sửa, tên mục tiêu toàn là "Thực hành…". Đã chuyển sang mô hình **Năng lực** (mục 6).

---

## 4. Các khoảng trống app đã tự báo / chưa báo

| Màn hình | Khi dữ liệu thiếu | Trạng thái |
|---|---|---|
| Hồ sơ nhân sự → Phát triển cá nhân (IDP, Mục tiêu) | Nêu cụ thể "X chưa có mục tiêu / IDP nào" + gợi ý nguyên nhân | **Đã sửa trong lần này** |
| Hồ sơ nhân sự → Dự án / Mentoring | Nêu "X chưa được phân công…" | **Đã sửa trong lần này** |
| Mọi bảng dùng `WorkspaceTable` (18 màn) | Có thông báo mặc định "Chưa có dữ liệu" thay vì bảng trống | **Đã sửa trong lần này**, nhưng **mặc định còn chung chung**: từng màn cần tự khai báo nội dung riêng |
| Mentoring → Theo nhân sự | Nêu ai chưa có Mentor, có bộ đếm "Chưa có Mentor" | Đã có |
| Dashboard / Báo cáo khi **không có kỳ công bố** (C1) | Chưa kiểm tra lại | **Cần rà soát** |
| Nhiệm vụ của tôi khi **không có phiếu nào** (C2) | Chưa kiểm tra lại | **Cần rà soát** |
| 9-Box khi kết quả **không có ô** (3.1) | Chưa kiểm tra lại | **Cần rà soát** |

---

## 5. Đề xuất để bộ dữ liệu demo đủ và hợp lý

1. **Cho mỗi vai trò chính có ít nhất 1 mục tiêu** ở đủ các trạng thái Nháp / Chờ xác nhận / Đang thực hiện / Chờ nghiệm thu / Hoàn thành / Đã hủy (G1, G2).
2. **Mở lại kỳ Q4** (trạng thái `Open`, có phiếu `Pending`/`Draft`) để màn Nhiệm vụ của tôi và các màn tiến độ có dữ liệu (C1–C3).
3. Thêm **1 kỳ đang `Published`** để dashboard và 9-Box có số liệu hiện hành (C1).
4. Thêm **1 IDP `NeedsAttention`** kèm mục tiêu bị hủy và hạng mục thay thế để demo luồng này (P1, P2).
5. Chuyển 15 kết quả thiếu dữ liệu sang `InsufficientData` hoặc bổ sung nguồn Mentor cho 5 nhân viên (3.1, 3.2).
6. Bổ sung minh chứng dạng Link/File và phản hồi cho các mục tiêu đang chạy (G3–G6).
7. Seed Mentor qua service để có audit log, và thêm Mentor lĩnh vực Kỹ năng mềm / Định hướng nghề nghiệp (M2–M4).
8. Giảm độ lệch ô 5 trong 9-Box (3.5).

---

## 6. Đã sửa trong lần làm việc này (để audit đối chiếu)

- **Mentoring:** tách 2 bước (đăng ký Mentor → phân công Mentee); thêm tab "Theo nhân sự" báo ai chưa có Mentor; hồ sơ Mentor có lĩnh vực + số Mentee tối đa.
- **Lĩnh vực Mentor** trước đây cả 15 người đều bị ghi "Kỹ thuật" do migration gán mặc định → đã sửa theo chức danh (có thêm lĩnh vực "Nghiệp vụ").
- **Mục tiêu / IDP:** bắt buộc khai báo **Năng lực** (Nghiệp vụ / Công nghệ / Kỹ năng kỹ thuật / Quản lý / Kỹ năng mềm) và **mức hiện tại → mức mục tiêu**; dữ liệu demo đã gán theo vai trò.
- **Giao diện:** thao tác trong bảng dùng icon + tooltip; danh sách dài cuộn trong bảng; khi không có dữ liệu luôn hiện thông báo thay vì bảng trống.
- **Thông báo lỗi tiếng Việt** ở backend bị hỏng đã được sửa.

> **Chưa làm:** mục 5 (bổ sung/chuẩn hóa dữ liệu demo). Cần bạn chốt phạm vi trước khi seed lại, vì seed lại sẽ xóa dữ liệu demo hiện tại.
