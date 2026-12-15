# PEOPLECORE — BỘ TÀI LIỆU CHUẨN BỊ BẢO VỆ ĐỒ ÁN (`docs/defense/`)

> **Phiên bản baseline:** PeopleCore V2 Stabilized (`2026-12-13`)  
> **Database demo chuẩn:** `PeopleCoreDemo2026` (60 nhân sự, 8 dự án, Q1–Q4/2026)  
> **Mật khẩu demo thống nhất:** `123456`

---

## 1. Mục lục tài liệu

| Tài liệu | Nội dung chính | Mục đích sử dụng |
|---|---|---|
| [`01_SYSTEM_ARCHITECTURE_AND_CODE_GUIDE.md`](01_SYSTEM_ARCHITECTURE_AND_CODE_GUIDE.md) | Kiến trúc Single-project Layered Architecture, cấu trúc Backend/Frontend, ánh xạ file/class/hàm trọng tâm | Trả lời câu hỏi kỹ thuật & mở đúng file code khi hội đồng hỏi |
| [`02_BUSINESS_RULES_AND_SCORING_EXERCISES.md`](02_BUSINESS_RULES_AND_SCORING_EXERCISES.md) | Business Rules, công thức Scoring Engine V2, Coverage (`SegmentCoverage` vs `PerformanceCoverage`), **5 bài tập tính tay đối chiếu đúng 4 chữ số thập phân với `PeopleCoreDemo2026`** | Nắm chắc toán học tính điểm & giải thích minh bạch khi bị vặn |
| [`03_DEFENSE_QA_BANK.md`](03_DEFENSE_QA_BANK.md) | 18 câu hỏi phản biện trọng tâm (Nghiệp vụ, Đa vai trò, Scoring, Bảo mật RBAC, Concurrency, Migration V1→V2) kèm trả lời ngắn gọn & bằng chứng | Ôn tập phản biện 1-1 với giảng viên / hội đồng |
| [`04_DEMO_PRESENTATION_SCRIPT.md`](04_DEMO_PRESENTATION_SCRIPT.md) | Kịch bản demo 10–12 phút trên `PeopleCoreDemo2026` theo từng tài khoản & màn hình thực tế | Trình chiếu mượt mà, không bị lúng túng tìm dữ liệu |

---

## 2. Bản đồ nhân vật & tài khoản chuẩn (`PeopleCoreDemo2026`)

| Vai trò demo | Email đăng nhập | Mã NV | Nhân vật & Vai trò nổi bật |
|---|---|---|---|
| **HRBP** | `hrbp1@dev8.example.test` | `DEV8-003` | Phạm Minh Châu — Quản lý nhân sự, dự án, phân bổ, thiết lập kỳ Q4/2026 |
| **BU Head** | `head1@dev8.example.test` | `DEV8-001` | Trần Quốc Bảo — Giám đốc BU, phụ trách `DEV8-ERP`, chấm Head cho PM `DEV8-005`, rà soát & Calibration 9-Box |
| **PM kiêm Mentor** | `ducanh@dev8.example.test` | `DEV8-005` | Nguyễn Đức Anh — PM `DEV8-ERP` (Q1–Q3), Mentor của `DEV8-023`, được Calibrate Box 6 → Box 9 ở Q3 |
| **Đa dự án + Đa vai trò** | `haidang@dev8.example.test` | `DEV8-012` | Bùi Hải Đăng — Q3: 35% Member `DEV8-ERP` + 65% TL `DEV8-BNK` (`3.9788`); Q4 thêm 25% PM `DEV8-DAT`; Mentor của 4 người & Mentee của `DEV8-001` |
| **Đa dự án + Đổi Allocation + Đa nguồn** | `thihuong@dev8.example.test` | `DEV8-023` | Lê Thị Hương — Q1–Q2 (80% ERP / 20% BNK) → Q3 (60% ERP / 40% BNK), `3.6000 / 3.0000` (Box 5); `DEV8-005` vừa chấm PM vừa chấm Mentor |
| **Tăng trưởng Box 1 → 5 → 9** | `hoaian@dev8.example.test` | `DEV8-022` | Nguyễn Hoài An — Lộ trình phát triển Q1 (`2.00`) → Q2 (`3.00`) → Q3 (`4.00`) + IDP |
| **InsufficientData (Bench < 30%)** | `duclong@dev8.example.test` | `DEV8-030` | Phan Đức Long — Q3 chỉ có `19/92` ngày dự án (`20.65% < 30%`) |
| **InsufficientData (Thiếu Mentor)** | `myduyen@dev8.example.test` | `DEV8-031` | Nguyễn Mỹ Duyên — Q3 thiếu phiếu Mentor (`0/92` ngày = `0% < 70%`) |
| **SysAdmin** | `sysadmin@dev8.example.test` | `DEV8-000` | Võ Thanh Bình — Quản trị tài khoản & Audit Logs |
