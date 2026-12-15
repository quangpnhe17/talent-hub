# 02 — QUY TẮC NGHIỆP VỤ & BÀI TẬP TÍNH ĐIỂM ĐỐI CHIẾU `PeopleCoreDemo2026`

---

## 1. Quy tắc người đánh giá & Trọng số

| Vai trò được đánh giá | Performance | Potential | Template áp dụng |
|---|---|---|---|
| **Member** | `50% PM + 50% TL` (trên khoảng giao `PM ∩ TL`) | `100% Mentor` | `(PM, Member)` + `(TL, Member)` + `(Mentor, *)` |
| **Team Leader (TL)** | `100% PM` | `100% Mentor` | `(PM, TL)` (35/25/20/20) + `(Mentor, *)` |
| **Project Manager (PM)** | `100% BU Head phụ trách` | `100% Mentor` | `(Head, PM)` (35/25/20/20) + `(Mentor, *)` |
| **Self-assessment** | Tham khảo (0%) | Tham khảo (0%) | Không đóng góp vào điểm chính thức |

**Ngưỡng bắt buộc (không tự động fallback / chuyển trọng số):**
- Tỷ lệ tham gia dự án quy đổi: `ProjectParticipationRatio = TotalExpectedEffortDays / EligibleDays >= 30%`.
- Độ phủ Performance toàn kỳ: `PerformanceCoverage = Sum(ScorableEffortDays) / TotalExpectedEffortDays >= 70%`.
- Độ phủ từng Segment: `SegmentCoverage >= 70%` mới được tính là `IsScorable = true`.
- Độ phủ Potential (Mentor): `MentorCoverage = SubmittedMentorDays / EligibleDays >= 70%`.
- Ngưỡng phân loại 9-Box: **Low** `< 2.5000`, **Medium** `2.5000 .. < 3.7500`, **High** `>= 3.7500`.

---

## 2. Bài tập tính điểm thực tế từ dữ liệu `PeopleCoreDemo2026` (Q3/2026: `2026-07-01` → `2026-10-01` = `92` ngày)

### Bài tập 1: Đa dự án + Đa vai trò (`DEV8-012` — Bùi Hải Đăng, Q3/2026)

**Dữ liệu đầu vào thực tế trong `PeopleCoreDemo2026`:**
- Segment 1: Dự án `DEV8-BNK`, vai trò `TL`, Allocation `65%`, cả quý `92` ngày.
  - `EffectiveEffortDays` = $92 \times 0.65 = 59.8000$ ngày quy đổi.
  - Nguồn bắt buộc `PM` (`DEV8-007` Đỗ Quỳnh Trang): `3.9000` (Submitted `59.8000` ngày → `SegmentCoverage = 100% >= 70%` → Scorable).
- Segment 2: Dự án `DEV8-ERP`, vai trò `Member`, Allocation `35%`, cả quý `92` ngày.
  - `EffectiveEffortDays` = $92 \times 0.35 = 32.2000$ ngày quy đổi.
  - Nguồn `PM` (`DEV8-005` Nguyễn Đức Anh): `3.9000` (`32.2000` ngày).
  - Nguồn `TL` đổi người giữa kỳ (`2026-08-17`): `DEV8-010` (`47` ngày $\times 0.35 = 16.4500$, điểm `4.3500`) + `DEV8-021` (`45` ngày $\times 0.35 = 15.7500$, điểm `4.3500`).
  - Giao thực tế `PM ∩ TL` = `32.2000` ngày (`SegmentCoverage = 100%`).
  - Điểm Segment 2 = $0.5 \times 3.9000 + 0.5 \times 4.3500 = 4.1250$.
- Nguồn `Mentor` (`DEV8-001` Trần Quốc Bảo): `92` ngày, điểm `4.0000` (`MentorCoverage = 100%`).

**Tính tổng hợp toàn kỳ:**
$$\text{RawPerformance} = \frac{59.8000 \times 3.9000 + 32.2000 \times 4.1250}{59.8000 + 32.2000} = \frac{233.2200 + 132.8250}{92.0000} = \frac{366.0450}{92.0000} = 3.97875 \rightarrow \mathbf{3.9788}$$
- `RawPotential = 4.0000`, Performance High (`>= 3.75`) & Potential High (`>= 3.75`) → **Box 9**. *(Khớp 100% với `AssessmentResults` trong DB).*

---

### Bài tập 2: Đa dự án + Đổi Allocation + 1 người chấm đa nguồn (`DEV8-023` — Lê Thị Hương, Q3/2026)

**Dữ liệu đầu vào thực tế:**
- Từ `2026-07-01`, Lê Thị Hương chuyển tỷ lệ từ `(80% ERP / 20% BNK)` sang `(60% ERP / 40% BNK)`.
- Segment `DEV8-BNK` (`Member`, `40%`, `92` ngày → `36.8000` effort-days): PM (`DEV8-007`) = `3.0000`, TL (`DEV8-012`) = `3.0000` → Segment = `3.0000`.
- Segment `DEV8-ERP` (`Member`, `60%`, `92` ngày → `55.2000` effort-days): PM (`DEV8-005` Nguyễn Đức Anh) = `4.0000`, TL (`DEV8-010` + `DEV8-021`) = `4.0000` → Segment = `4.0000`.
- Nguồn `Mentor` (`DEV8-005` Nguyễn Đức Anh): `92` ngày, điểm `3.0000`.

**Tính tổng hợp & nhận diện kiêm nhiệm:**
$$\text{RawPerformance} = \frac{36.8000 \times 3.0000 + 55.2000 \times 4.0000}{36.8000 + 55.2000} = \frac{110.4000 + 220.8000}{92.0000} = \mathbf{3.6000}$$
- `RawPotential = 3.0000` → Performance Medium, Potential Medium → **Box 5**.
- `DEV8-005` xuất hiện ở cả `PM` (Performance) và `Mentor` (Potential) → Hệ thống **không loại phiếu** và bật cờ `isMultiSourceEvaluator` trên màn Head/HRBP. *(Khớp 100% ảnh `tracking-thihuong-multiproject.png`).*

---

### Bài tập 3: Bench dưới ngưỡng 30% (`DEV8-030` — Phan Đức Long, Q3/2026)

- Trong `92` ngày của Q3/2026, Long chỉ tham gia `DEV8-BNK` ở 2 giai đoạn: `2026-07-01..2026-07-10` (`9` ngày) và `2026-09-21..2026-10-01` (`10` ngày), đều đạt 100% Allocation.
- Tổng ngày dự án quy đổi = $9 + 10 = 19$ ngày.
- $R_{\text{proj}} = 19 / 92 = 20.65\% < 30\%$.
- **Kết quả:** Dù cả 2 đoạn đều có đủ phiếu PM + TL + Mentor, hệ thống trả về `InsufficientData` với mã `INSUFFICIENT_PROJECT_PARTICIPATION` (`RawPerformance = null`, `RawBox = null`), **không gán điểm 0**.

---

### Bài tập 4: Thiếu Mentor (`DEV8-031` — Nguyễn Mỹ Duyên, Q3/2026)

- Dự án `DEV8-SUP` (`Member`, `100%`, `92` ngày): đủ PM + TL (`PerformanceCoverage = 100%`).
- Phiếu `Mentor` (`DEV8-019`) bị `Expired` (`0/92` ngày = `0% < 70%`).
- **Kết quả:** Hệ thống **không fallback** hay chuyển trọng số, trả về `InsufficientData` với mã `INSUFFICIENT_MENTOR_COVERAGE`.

---

### Bài tập 5: Phân biệt `SegmentCoverage = 60%` vs `PerformanceCoverage = 0%` (`UT-11`)

- Một `Member` có 1 segment `100` ngày @ `100%`: PM chấm `[1..80]` (`80%`), TL chấm `[21..100]` (`80%`).
- **Độ phủ thực tế của segment (`SegmentCoverage`):** khoảng giao `PM ∩ TL` là `[21..80]` = `60` ngày → `60 / 100 = 0.6000 (60%)`.
- **Độ phủ đủ điều kiện tính điểm (`PerformanceCoverage`):** vì `0.6000 < 0.70` nên segment này có `IsScorable = false` → `ScorableEffortDays = 0`, trong khi mẫu số `ExpectedEffortDays = 100` vẫn giữ nguyên → `PerformanceCoverage = 0 / 100 = 0.0000 (0%)` → `InsufficientData (INSUFFICIENT_PERFORMANCE_COVERAGE)`.
