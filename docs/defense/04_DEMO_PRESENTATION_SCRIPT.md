# 04 — KỊCH BẢN DEMO TRỰC TIẾP (`PeopleCoreDemo2026`)

> **Thời lượng:** 10–12 phút  
> **Database:** `PeopleCoreDemo2026` (`60` nhân sự, `8` dự án, Q1–Q4/2026)  
> **Mật khẩu chung:** `123456`

---

### Bước 1 — HRBP: Tổng quan, Dự án, Phân bổ & Kỳ đánh giá (3 phút)
1. Đăng nhập `hrbp1@dev8.example.test` (Phạm Minh Châu — HRBP).
2. **Tổng quan:** Chỉ ra số liệu tự nhiên (`58` nhân sự đang làm việc / `60` tổng, `6` dự án hoạt động / `8` tổng, tiến độ kỳ).
3. **Dự án (`/projects`):** Mở **ERP Portal (`DEV8-ERP`)** → tab *Phân bổ nhân sự*:
   - Chỉ rõ lịch sử thay đổi vai trò của `DEV8-021` (Trần Quang Minh: Member → TL từ `17/08/2026`) và `DEV8-012` (Bùi Hải Đăng: 35% ERP).
   - Mở thử modal **Chuyển đổi đồng loạt** để minh họa khả năng chuyển nhiều vai trò (PM rời + TL → PM + Member → TL) trong 1 giao dịch nguyên tử.
4. **Kỳ đánh giá (`/cycles`):** Cho thấy đủ 4 kỳ `Q1`, `Q2`, `Q3` (`Đã kết thúc`) và `Q4/2026` (`Bản nháp`, đang trong quý hiện tại `13/12/2026`). Mở thiết lập `Q4/2026` → Step 3 (*Tiêu chí & thang điểm*) → bấm **Chỉnh sửa biểu mẫu** để minh họa 6 template theo `(Source, EvaluateeRole)` chỉ sửa được khi `Draft`.

### Bước 2 — Evaluator kiêm nhiệm: Gộp phiếu theo nhân viên (2 phút)
1. Đăng nhập `ducanh@dev8.example.test` (Nguyễn Đức Anh — PM `DEV8-ERP` kiêm Mentor).
2. Vào **Nhiệm vụ của tôi (`/tasks`)**: Chỉ ra danh sách gom theo **mỗi nhân viên một dòng**, click vào một nhân viên thấy các tab tách biệt theo nguồn (`PM`, `Mentor`) với tiêu chí, rubric và trạng thái độc lập.

### Bước 3 — BU Head: 9-Box, Rà soát đa nguồn & Calibration (3.5 phút)
1. Đăng nhập `head1@dev8.example.test` (Trần Quốc Bảo — BU Head).
2. Vào **Ma trận 9-Box** của `DEV8 · Q3/2026`: Chỉ ra phân bố thực tế (`Box 9 = 4`, `Box 5 = 27`, `Chưa đủ dữ liệu = 6`), bấm **Box 9** → *Xem danh sách nhân viên*.
3. Vào **Nhân sự (`/employees`)** → tìm `DEV8-023` (**Lê Thị Hương**):
   - Mở `EmployeeTrackingView` hợp nhất (4 tab): chỉ rõ thông báo **Nhận diện người đánh giá kiêm nhiều nguồn** (`Nguyễn Đức Anh` chấm cả `PM` lẫn `Mentor`), điểm `3.60 / 3.00` (Box 5) khớp đúng `60% ERP (4.0) + 40% BNK (3.0)`, và tab *Dự án & Mentoring* hiện timeline đổi Allocation `80/20 → 60/40`.
4. Tìm `DEV8-005` (**Nguyễn Đức Anh**): chỉ ra trên **Ma trận 9-Box (3×3)** cả vị trí `Gốc (Box 6: 3.80 / 2.90)` và `Hiện tại (Box 9: 3.80 / 4.10)` kèm *Lịch sử hiệu chỉnh*.

### Bước 4 — Employee: Theo dõi kết quả & InsufficientData minh bạch (1.5 phút)
1. Đăng nhập `hoaian@dev8.example.test` (`DEV8-022` Nguyễn Hoài An): mở **Kết quả của tôi** → chỉ ra lộ trình tăng trưởng `Box 1 (Q1) → Box 5 (Q2) → Box 9 (Q3)` trên biểu đồ xu hướng và IDP liên kết.
2. Đăng nhập `duclong@dev8.example.test` (`DEV8-030` Phan Đức Long): mở **Kết quả của tôi** → chỉ ra cảnh báo `InsufficientData` nêu rõ lý do `Tổng ngày dự án quy đổi (19/92 ngày = 20.65%) chưa đạt ngưỡng tối thiểu 30%`, không gán điểm 0.
