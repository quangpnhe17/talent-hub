# 07 – Vòng đời trạng thái các thực thể (AS-IS)

> Đối chiếu lại với code lúc 09:28 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt) – phần hiển thị UI/nhãn trạng thái của kỳ, phiếu, kết quả (§1–§3, §12) đã rà lại sau đợt "list-redesign"; bảng chuyển trạng thái BE không đổi (diff BE chưa commit chỉ thêm `ListCyclePeriodsAsync`/`GET assessment-tasks/my-cycles`, không đổi `CycleStatus`). Đối chiếu bổ sung 09:40: §8 Nhân sự/Tài khoản đã sửa theo `EmployeeService` hiện tại (chỉ SysAdmin kích hoạt/vô hiệu); các phần IDP/Goal/Mentor/Dự án không đổi nghiệp vụ BE.

> Nguồn: `Models/Enums.cs`, các Service (nêu `file:dòng`), ràng buộc DB `Data/AppDbContext.cs`, nhãn FE `frontend/src/shared/utils/labels.ts`, số liệu thực qua GET API demo (ngày hệ thống demo ≈ 2026-12-14).
> **Phân biệt**: **[Thật]** = lưu trong DB (cột `Status`/cờ) · **[Tính]** = tính ở BE khi trả DTO (không lưu) · **[FE]** = tính ở giao diện (ngày trình duyệt, nhãn).
> Không có job nền/timer trong BE (không có `IHostedService`): **mọi chuyển trạng thái đều do hành động người dùng**, không có chuyển tự động theo ngày. Các nhãn "quá hạn/đang diễn ra/đã kết thúc" là **tính** từ ngày.

---

## 1. Kỳ đánh giá – `CycleStatus` (`AssessmentCycles.Status`)

Enum: `Draft, Open, Reviewing, Approved, Published, Closed, Cancelled` (`Enums.cs:57-66`; DB check `CK_AssessmentCycles_Status`).

| Trạng thái | Nhãn FE (`labels.ts:51-59`) | Ý nghĩa |
|---|---|---|
| Draft | Bản nháp (huy hiệu xám) | Đang cấu hình: tên, ngày, template, danh sách participant |
| Open | Đang mở đánh giá | Đã chụp snapshot & sinh phiếu; evaluator được điền trong cửa sổ nộp |
| Reviewing | Đang rà soát | Phiếu còn lại đã Expired; đã tính `AssessmentResult`; Head rà soát/calibrate/phê duyệt |
| Approved | Đã phê duyệt | Mọi kết quả Eligible đã Approved và kỳ được Head phê duyệt |
| Published | Đã công bố | Nhân viên/Mentor thấy kết quả cuối; có thể tạo IDP |
| Closed | Đã kết thúc | Kết thúc; vẫn như Published về quyền xem/IDP |
| Cancelled | Đã hủy | Huỷ từ Draft/Open; có `CancellationReason` |

Màu huy hiệu ở UI (`StatusBadge` qua `mapAntColorToTone`, dùng ở CYC-01/CYC-04/TSK-01 phụ đề): Draft & Closed xám, Open xanh dương, Reviewing vàng cam, Approved tím, Published xanh lá, Cancelled đỏ. Ở tiêu đề CYC-04, kỳ `Open` hiển thị nhãn riêng **"Đang thu thập"** thay vì "Đang mở đánh giá" (`HrbpCycleHeader.tsx:73`); chặng "Quy trình đánh giá" ở CYC-03.T1 ánh xạ `Draft0, Open1, Reviewing2, Approved4, Published5, Closed5, Cancelled−1` (không có chặng 3).

### Bảng chuyển trạng thái
| Từ → Đến | Ai | Endpoint | Điều kiện (bằng chứng) | Hiệu ứng |
|---|---|---|---|---|
| (tạo) → Draft | HRBP | `POST /cycles` | Tên ≤150; ngày hợp lệ; **không chồng kỳ quan sát với kỳ ≠Cancelled** (`CycleService.cs:87-145,1704-1728`) | Seed 6 template V2 + tiêu chí |
| Draft → Open | HRBP | `POST /cycles/{id}/open` | ≥1 participant Eligible; không có (1 Head duy nhất ∧ Head là participant); không còn assignment `NeedsAllocationReview` của participant (`:466-624`) | Chụp snapshot participant/template; tính expected/uncovered; **sinh task Pending**; `OpenIdempotencyKey` |
| Draft → Cancelled | HRBP | `POST /cycles/{id}/cancel` | `reason` bắt buộc | |
| Open → Cancelled | HRBP | `POST /cycles/{id}/cancel` | cùng trên | Task giữ nguyên trạng thái (không đổi) |
| Open → Reviewing | HRBP | `POST /cycles/{id}/start-review` | **Hoặc** hôm nay ≥ `SubmissionEnd+1` **hoặc** không còn task bắt buộc (≠Self) Pending/Draft (`:1224-1233`) | Task Pending/Draft → **Expired**; tạo `AssessmentResult` mỗi participant Eligible (Calculated/InsufficientData) |
| Reviewing → Approved | **BU Head** | `POST /cycles/{id}/approve` | Mọi participant Eligible có Result **Approved** (`ResultService.cs:445-447`) | |
| Approved → Published | HRBP | `POST /cycles/{id}/publish` | Đang Approved; `PublishedAt=now` | Kết quả hiển thị cho chủ & Mentor |
| Published → Closed | HRBP | `POST /cycles/{id}/close` | Đang Published | |
| Draft → Draft | HRBP | `PATCH /cycles/{id}`, `PUT …/templates/…`, `…/participants` (add/remove/exclude) | **Chỉ Draft** | Sau Open: template/participant **khoá** |

**Không có** đường: Reviewing/Approved/Published → quay lại; Approved/Published huỷ; Closed/Cancelled mở lại. (Không endpoint tương ứng.)

### Hành động khả dụng theo trạng thái (BE cho phép)
| Trạng thái | HRBP | BUHead | Evaluator | Participant |
|---|---|---|---|---|
| Draft | sửa kỳ/template/participant, preview, mở, huỷ | xem (đọc) | – | – |
| Open | xem tiến độ, thay evaluator, miễn trừ, huỷ, start-review (nếu đủ điều kiện) | xem | lưu nháp/nộp phiếu trong cửa sổ nộp | điền Self |
| Reviewing | xem | rà soát, calibrate, phê duyệt từng kết quả, phê duyệt kỳ | – | – |
| Approved | publish | xem | – | – |
| Published | close | xem | – | xem kết quả cuối; Mentor tạo IDP |
| Closed | – | xem | – | xem kết quả cuối; IDP vẫn tạo được (`IdpService.cs:115`) |
| Cancelled | – | xem | – | – |

### Trạng thái tính toán / hiển thị (không lưu)
| Nhãn | Nguồn | Công thức |
|---|---|---|
| `canStartReview` | [Tính] `GetProgressAsync` | `Open && (today ≥ SubmissionEnd+1 ∨ pendingOrDraftRequired==0)` (`CycleService.cs:674`) |
| "Cửa sổ nộp" / `inWindow` | [Tính] | `SubmissionStart ≤ today < SubmissionEnd+1` – quyết định `canEdit` của phiếu |
| `isEndingSoon` (dự án) | [Tính] | xem §10 |
| Kỳ "đang chạy/sắp tới/đã qua" | [FE] (bộ chọn Năm + Q1–Q4) | không phải trạng thái BE. TSK-01 nay dùng 2 `Select` Năm/Quý trong thanh lọc (không còn `Segmented`/`PeriodSwitcher`); kỳ của một quý = kỳ đầu tiên có **quý của `observationStart`** khớp trong `GET assessment-tasks/my-cycles` (mọi kỳ ≠ Cancelled) |
| `requiredTasks / submittedRequiredTasks` | [Tính] | Task ≠Self, ≠Superseded (BE `ListCyclesAsync`, hiện ở CYC-01 cột "Tiến độ nộp phiếu"; **khác** tiến độ ở CYC-03 do FE tính gồm Self + Expired, loại Waived/Superseded – `taskProgress.ts:14-17`) |

### Số liệu thực (API)
| Kỳ | Status | Participant (Eligible/Excluded) | Task (sinh ra) | Ngày |
|---|---|---|---|---|
| Q1/2026 | **Closed** | 40/0 | 146 | quan sát 01/01–31/03, nộp 01/04–12/04, công bố 14/04 |
| Q2/2026 | **Closed** | 44/1 | 165 | 01/04–30/06; nộp 01/07–12/07; công bố 14/07 |
| Q3/2026 | **Closed** | 48/2 | 197 | 01/07–30/09; nộp 01/10–12/10; công bố 14/10 |
| Q4/2026 | **Draft** | 52/1 | 0 (preview: 216) | 01/10–31/12; nộp 01/01/2027–12/01/2027 |
→ Chưa có kỳ nào ở Open/Reviewing/Approved/Published/Cancelled trong dữ liệu ⇒ các chuyển trạng thái đó chưa có dữ liệu minh hoạ.

---

## 2. Phiếu đánh giá – `AssessmentTaskStatus` (`AssessmentTasks.Status`)

Enum: `Pending, Draft, Submitted, Expired, Superseded, Waived` (`Enums.cs:83-91`).

| Trạng thái | Nhãn FE (`labels.ts:69-76`) | Ý nghĩa |
|---|---|---|
| Pending | Chưa thực hiện | Mới sinh khi Open, chưa có response |
| Draft | Đang lưu nháp | Evaluator đã lưu nháp (`PUT …/response`) |
| Submitted | Đã nộp | Đã nộp; bất biến |
| Expired | Đã hết hạn | Còn Pending/Draft lúc HRBP `start-review` |
| Superseded | Đã thay người | Bị HRBP thay evaluator (task mới thế chỗ) |
| Waived | Miễn trừ | HRBP miễn (không giảm mẫu số kỳ vọng) |

| Từ → Đến | Ai | Điều kiện | Bằng chứng |
|---|---|---|---|
| (sinh) → Pending | Hệ thống khi Open | participant Eligible | `CycleService.cs:583-611` |
| Pending → Draft | Evaluator | Cycle=Open, trong cửa sổ nộp, task Pending/Draft; điểm 1–5 thuộc template; link HTTPS | `:957-1018,1366-1381` |
| Draft → Draft | Evaluator | lưu lại | cùng |
| Pending/Draft → Submitted | Evaluator | Cần `comment`; (≠Self) đủ điểm mọi tiêu chí; điểm 1/5 có giải trình | `:1020-1078` |
| Pending/Draft → Superseded (+ tạo task mới Pending) | HRBP | Cycle=Open; ≠Self; người mới ≠participant, ≠cũ, Active; Head-source ⇒ người mới có BUHead | `:1080-1166` |
| Pending/Draft → Waived | HRBP | Cycle=Open; `reason` | `:1168-1201` |
| Pending/Draft → Expired | Hệ thống khi `start-review` | tự động theo hành động HRBP | `:1235-1239` |
| Submitted/Expired/Superseded/Waived → (bất kỳ) | **Không có** | – | `EnsureEvaluatorCanWriteTask` chặn `TASK_IMMUTABLE` |

### Hành động theo trạng thái
| Trạng thái | Evaluator | HRBP | Tính vào kết quả |
|---|---|---|---|
| Pending/Draft | điền/lưu/nộp (nếu kỳ Open & trong cửa sổ) | thay, miễn trừ | chưa |
| Submitted | xem | xem (không response) / Head xem | **có** (trừ Self: weight 0) |
| Expired | xem | – | không (thiếu dữ liệu ⇒ coverage thấp) |
| Superseded | không còn thấy (bị loại khỏi danh sách "của tôi") | thấy trong `GET /assessment-tasks` toàn org | không |
| Waived | không điền được | thấy | không (**không** giảm kỳ vọng ⇒ coverage thấp) |

### Phân biệt [Thật] vs [Tính]/[FE] cho phiếu
| Nhãn UI | Loại | Công thức |
|---|---|---|
| "Quá hạn" (`late`) | **[FE]** (`features/cycles/taskProgress.ts:6-12`) | `status==='Expired' ∨ today(trình duyệt, múi VN) > submissionEnd` với task chưa Submitted/Waived/Superseded. **Dùng ngày hệ thống của trình duyệt**, không phải `TodayVn`/`DEMO_DATE` của BE |
| "Đã hoàn thành / Chưa hoàn thành" | **[FE]** | `done` = Submitted; loại Waived/Superseded khỏi mẫu số |
| Trạng thái dòng người ở TSK-01: "Đã hoàn thành" / "Còn k phiếu" / "Chưa đánh giá" | **[FE]** (`MyTasksPage.tsx:43-61`) | trên các phiếu không-Self của một participant: `pending` = số phiếu Pending/Draft; `pending==0` ⇒ "Đã hoàn thành" (kể cả khi phần còn lại là Expired/Waived); có Submitted hoặc Draft ⇒ "Còn k phiếu"; còn lại "Chưa đánh giá" |
| Banner khóa phiếu trong form (TSK-02): "Phiếu đã hoàn thành" / "Phiếu đã kết thúc đánh giá — không thể chỉnh sửa" | **[FE]** (`TaskFormPage.tsx:289-295`) | khi `!canEdit && canViewPrivateResponse`: `Submitted` ⇒ câu 1, mọi trạng thái khác ⇒ câu 2 (không phân biệt kỳ đóng/chưa tới hạn) |
| `pendingTasksCount` (badge menu) | [Tính BE] | Pending/Draft + kỳ Open (không quan tâm cửa sổ nộp, tính cả Self) |
| `canEdit` | [Tính BE] | `isAssignedEvaluator ∧ Cycle=Open ∧ inWindow ∧ Pending/Draft` |
| "Thiếu dữ liệu Mentor / PM và TL" (lọc ở tiến độ) | [FE] | theo coverage trong `ParticipantProgressDto` |

Số liệu thực: Q1 Submitted 139/Expired 7; Q2 157/8; Q3 188/9 → tổng **Submitted 484, Expired 24** (23/24 Expired là phiếu **Self**, 1 là phiếu **Mentor** ở Q3). **Không có** Pending/Draft/Waived/Superseded trong dữ liệu.
Phân bố nguồn Q3: PM 49, TL 48, Head 7, Mentor 45, Self 48.

---

## 3. Kết quả – `AssessmentResultStatus` (`AssessmentResults.Status`)

Enum: `Calculated, InsufficientData, Reviewed, Approved` (`Enums.cs:93-99`). Nhãn FE: Calculated "Chờ rà soát" (vàng cam); InsufficientData "Thiếu dữ liệu" (đỏ); Reviewed "Đã rà soát" (xanh dương); Approved "Đã phê duyệt" (xanh lá) (`labels.ts:78-83`).
**Nhãn tổng hợp riêng ở màn Rà soát (RES-03)** (`HeadCycleReview.tsx:50-62`, **[FE]**, không phải `Status`): `Approved` ⇒ "Đã phê duyệt"; ngược lại `isInsufficientData` (`RawBox==null`) ⇒ "Thiếu dữ liệu"; ngược lại `hasCalibration` ⇒ "Đã hiệu chỉnh"; ngược lại `Reviewed` ⇒ "Đã rà soát"; còn lại "Cần rà soát" (≠ nhãn "Chờ rà soát" của `RESULT_STATUS_META`). Ba tab của RES-03 ("Danh sách rà soát"/"Đã hiệu chỉnh"/"Đã phê duyệt") phân nhóm bằng `reviewTab` (`headReviewUtils.ts:4-7`): Approved ⇒ approved; có calibration ⇒ calibrated; còn lại ⇒ review. Ở RES-02, "Xếp loại" 4 hạng (Xuất sắc ≥4.50 / Tốt ≥4.00 / Đạt ≥3.00 / Cần cải thiện) là **[FE]** thuần, tính từ `finalPerformance` (`resultBands.ts`), không có ở BE.

| Từ → Đến | Ai | Điều kiện | Ghi chú |
|---|---|---|---|
| (tạo) → Calculated / InsufficientData | Hệ thống khi `start-review` | `IsSufficient` của engine V2 (participation ≥30%, perf coverage ≥70%, mentor coverage ≥70%) | `CycleService.cs:1242-1288` |
| Calculated/InsufficientData → Reviewed | BU Head | `summary` 10–2000 ký tự; Cycle=Reviewing; không phải kết quả của chính Head; chưa Approved | `ResultService.cs:339-368` |
| Reviewed → Reviewed | Head | ghi đè summary | |
| * (chưa Approved) → Approved | BU Head | Cycle=Reviewing; **`Summary` ≥10 ký tự** ⇒ phải Review trước; không phải của mình | `:370-426` |
| Calibrate (không đổi Status) | BU Head | Cycle=Reviewing; chưa Approved; có RawBox (không InsufficientData) | `:281-337` |
| Approved → (bất kỳ) | **Không có** | `RESULT_APPROVED_IMMUTABLE` | |

**Quan trọng – trạng thái thật vs tính toán:**
- "Thiếu dữ liệu" **thật** = `Status=InsufficientData` chỉ từ lúc sinh đến khi Head `Review`. Sau khi `Review/Approve`, `Status` đổi thành Reviewed/Approved và **cờ thiếu dữ liệu chỉ còn nhận biết bằng `RawBox == null`** (`isInsufficientData = r.RawBox is null`, `ResultService.cs:564`). Dashboard và 9-box dùng `RawBox==null`, **không** dùng `Status` (`ReportingService.cs:272`).
- `HasCalibration` [Tính] = tồn tại `CalibrationLog` (không phải trạng thái).
- `Final*` ≠ `Raw*` chỉ khi có calibration.

### Hành động theo trạng thái
| Status | Head | HRBP | Participant |
|---|---|---|---|
| Calculated | review, calibrate, approve | xem (breakdown đầy đủ) | không thấy |
| InsufficientData | review, approve (không calibrate) | xem | không thấy |
| Reviewed | review lại, calibrate, approve | xem | không thấy |
| Approved | chỉ xem | xem | thấy **sau** Published/Closed (final perf/pot/box, tên ô, gợi ý IDP, summary) |

### Số liệu thực
Q1: 40 Approved (5 thiếu dữ liệu, 0 calibration, 10 có IDP); Q2: 44 Approved (4 thiếu, 0 calib, 10 IDP); Q3: 48 Approved (6 thiếu, **2 calibrated**, 10 IDP). Không có Calculated/InsufficientData/Reviewed (tất cả Approved).

---

## 4. Phân loại 9-Box

Công thức (`ScoringCalculator.cs:467-479`):
- `ComputeLevel(score)`: **Low** nếu `<2.5`; **Medium** nếu `[2.5, 3.75)`; **High** nếu `≥3.75` (thang 1–5).
- `Box = potentialLevel*3 + performanceLevel + 1` (trục ngang = Performance, trục dọc = Potential).

| | Perf Low | Perf Medium | Perf High |
|---|---|---|---|
| **Pot High** | 7 Tiềm năng cần thử thách | 8 Nhân sự tăng trưởng | 9 Ngôi sao / Lãnh đạo kế cận |
| **Pot Medium** | 4 Cần rà soát hiệu suất | 5 Nòng cốt ổn định | 6 Chuyên gia nâng cao |
| **Pot Low** | 1 Cần hỗ trợ sát | 2 Cần củng cố kỹ năng | 3 Chuyên gia ổn định |

(Tên chính thức: `DefaultTemplates.cs:243-255`; FE rút gọn `BOX_LABELS` `labels.ts:93-103`, "9 Ngôi sao kế cận".)

**Cách tính đầu vào (V2)**: Performance = trung bình **có trọng số effort** các segment dự án scorable (Member: avg(PM,TL) trên khoảng ngày cả hai cùng đã nộp; TL: điểm PM; PM: điểm Head); Potential = điểm Mentor (trọng số ngày). Điều kiện đủ dữ liệu: participation ≥30%, phủ perf ≥70%, phủ Mentor ≥70% (`MinProjectParticipationThreshold=0.30`, `MinCoverageThreshold=0.70`). Không đủ ⇒ `RawBox=null`, **không có ô** (nằm danh sách "thiếu dữ liệu" của 9-box).
**Calibration**: chỉ Head, kỳ Reviewing, kết quả chưa Approved, có RawBox; nhập performance/potential ∈[1,5], lý do 20–2000 ký tự; ghi `CalibrationLog` (append-only: old/new perf, pot, box, actor, reason); cập nhật `FinalPerformance/FinalPotential/FinalBox`; **Raw giữ nguyên**; Head không calibrate của chính mình. Sau Approved: bất biến + `ApprovalSnapshotJson` chụp toàn bộ.
**Scoring v1 (legacy)**: `ScoringVersion=1` dùng PM/TL/Mentor theo ngày & ngưỡng 70% mỗi nguồn; Performance=(PM+TL)/2 (`ScoringCalculator.cs:207-237`). Kỳ mới luôn tạo `ScoringVersion=2` (`CycleService.cs:109`). Dữ liệu demo toàn V2 (cột `sv:2`).

### Phân bố thực `FinalBox` (API, `GET /cycles/{id}/results`)
| Kỳ | Box 1 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Thiếu dữ liệu (null) | Tổng |
|---|---|---|---|---|---|---|---|---|---|---|
| Q1 | 2 | 1 | – | 21 | 6 | 1 | 3 | 1 | 5 | 40 |
| Q2 | 2 | 1 | – | 26 | 5 | 1 | 4 | 1 | 4 | 44 |
| Q3 | 2 | 1 | 1 | 27 | 2 | 1 | 4 | 4 | 6 | 48 |
(Box 2 không có ai ở cả 3 kỳ; ô 5 chiếm đa số.)

---

## 5. Kế hoạch phát triển – `DevelopmentPlanStatus` (IDP)

Enum: `Draft, Active, NeedsAttention, Completed, Cancelled` (`Enums.cs:101-108`). Nhãn (`labels.ts:85-91`; `PlansPage.tsx:32-38` dùng nhãn khác một chút): Draft "Chờ nhân viên xác nhận" (trang Plans: "Nháp (Chờ NV xác nhận)"), Active "Đang thực hiện", NeedsAttention "Cần bổ sung mục tiêu" (Plans: "Cần chú ý (Có mục tiêu hủy)"), Completed "Hoàn thành", Cancelled "Đã hủy". **Hai bảng nhãn FE không thống nhất** cho Draft và NeedsAttention.

| Từ → Đến | Ai | Điều kiện | Bằng chứng |
|---|---|---|---|
| (tạo) → Draft | **Mentor hiện tại** của chủ Result | Kỳ của Result là Published/Closed; Result chưa có IDP; ≥1 item hợp lệ | `IdpService.cs:103-156` |
| Draft → Draft | Mentor hiện tại | sửa (xoá & tạo lại toàn bộ item) | `:158-202` |
| Draft → Active | **Chủ IDP** | ≥1 item; mỗi item sinh **Goal InProgress** (người tạo = Mentor của plan) | `:204-254` |
| Draft → Cancelled | Mentor hiện tại | `reason` | `:256-280` |
| Active/NeedsAttention → NeedsAttention | Hệ thống (qua Goal) | một goal hiệu lực bị Cancel | `GoalService.cs:609-643` |
| Active/NeedsAttention → Completed | Hệ thống (qua Goal) | mọi goal hiệu lực Completed (≥1 goal) | `:638-642` |
| NeedsAttention → (thêm item thay thế) | Mentor | item cũ có goal Cancelled | `IdpService.cs:282-325` |
| NeedsAttention → Active/Completed | **Chủ IDP** | xác nhận item thay thế ⇒ goal mới InProgress; nếu không còn goal Cancelled hiệu lực | `:327-386` |
| Active → Cancelled | **Không có endpoint** | – | – |

Cột `StartOn, ActivatedAt, CompletedAt, CancelledAt, PreviousPlanId` tồn tại nhưng **service không ghi** [B]; `AttentionReason` chỉ đọc.
Thay Mentor: `MentorId` của IDP Draft/Active/NeedsAttention chuyển sang Mentor mới (`MentoringService.cs:297-304`).
Số liệu thực: 30 IDP: Draft 8, Active 17, Completed 5 (không có NeedsAttention/Cancelled).

---

## 6. Mục tiêu phát triển – `GoalStatus`

Enum: `Draft, Pending, InProgress, InReview, Completed, Cancelled` (`Enums.cs:40-48`). Nhãn: Bản nháp, Chờ xác nhận, Đang thực hiện, Chờ nghiệm thu, Hoàn thành, Đã hủy (`labels.ts:36-43`).

| Từ → Đến | Ai | Điều kiện | Bằng chứng |
|---|---|---|---|
| (tạo) → Draft | Chủ goal hoặc Mentor hiện tại | `CompetencyRules` (target>current) | `GoalService.cs:122-168` |
| Draft → Pending | **Người tạo** | chủ có Mentor hiện tại | `:210-235` |
| Pending → InProgress | **Đối ứng**: Mentor hiện tại (nếu chủ tạo) / Chủ (nếu Mentor tạo) | người tạo không tự xác nhận | `:237-259,645-659` |
| Pending → Draft | Đối ứng | `reason` (ghi `ReturnReason`) | `:261-286` |
| (IDP activate) → InProgress | Hệ thống | bỏ qua Draft/Pending | `IdpService.cs:228-245` |
| InProgress → InReview | Chủ goal | **progress =100** + ≥1 minh chứng + có Mentor hiện tại | `GoalService.cs:450-481` |
| InReview → Completed | Mentor hiện tại | – | `:483-508` |
| InReview → InProgress | Mentor hiện tại | `reason` | `:510-533` |
| mọi trạng thái trừ Completed/Cancelled → Cancelled | **Mentor hiện tại** | `reason` | `:535-565` |
| InProgress: cập nhật tiến độ/minh chứng | Chủ goal | – | `:288-362` |

Trạng thái tính [Tính BE] `isOverdue = today > DueOn ∧ Status ∉ {Completed,Cancelled}` (`GoalService.cs:715`); hiển thị FE thay nhãn thành "Quá hạn" (`GoalsPage.tsx:257-258`). `MyMenteeStatus` (NoGoal/InProgress/Overdue/Completed) là **[Tính]** cho từng mentee (`MentoringService.cs:97`), chỉ có ở mã chưa commit.
Số liệu thực: 22 goal: InProgress 17, Completed 5 (không Draft/Pending/InReview/Cancelled ⇒ các nhánh chưa có dữ liệu).
Cột `SubmittedForAcceptanceAt, CancelledAt, CompletedAt, ReplacesGoalId` không được service ghi [B].

---

## 7. Phân công Mentor – `MentorAssignment` (**không có cột Status**)

| Trạng thái hiển thị | Loại | Điều kiện |
|---|---|---|
| Đang hiệu lực (`isActive`) | **[Tính]** | `StartOn ≤ today ∧ (EndExclusive null ∨ > today)` (`MentoringService.cs:435`) |
| Chưa bắt đầu | **[Tính ngầm]** — BE chỉ có `isActive=false`; FE phải so ngày | `StartOn > today` (BE không gắn nhãn riêng) |
| Đã kết thúc | **[Tính]** | `EndExclusive ≤ today` (FE: `!assignment.isActive ⇒ "Đã kết thúc"`, `MentoringDetailPage.tsx:213`; `EmployeeTrackingView.tsx:570`) |

⇒ Với assignment tương lai, FE hiển thị "Đã kết thúc" nếu chỉ dựa `isActive` [E: chỉ khi UI dùng đúng nhánh `!isActive`] — **không có trạng thái "sắp bắt đầu" ở BE** (khác với `assignmentState` của ProjectAssignment ở FE có "Sắp tham gia").
Chuyển: HRBP `create` → `replace` (cắt cũ+tạo mới) → `end` (đổi `EndExclusive`; `EndReason`). Ảnh hưởng role: bật/tắt `isCurrentMentor/Mentee`, quyền xem/goal/IDP/feedback; xem 02 §6.
`MentorProfile.IsActive` (Thật): kích hoạt/ngừng do HRBP; ngừng chỉ khi không còn assignment mở.
Số liệu thực: 51 assignment (48 đang hiệu lực, 3 đã kết thúc); 15 profile active.

---

## 8. Nhân sự – `EmployeeStatus` (`Employees.Status`) & Tài khoản

| Từ → Đến | Ai | Điều kiện | Hiệu ứng |
|---|---|---|---|
| (tạo) → Active | **SysAdmin** (`POST /employees`, `EmployeeService.cs:367`; trước đây HRBP) | – | chưa có tài khoản (cấp ở bước riêng, cũng chỉ SysAdmin, `:602`) |
| Active → Inactive | **SysAdmin** (`deactivate`, `:460`; HRBP/Head nhận 403 `SYSADMIN_REQUIRED`) | không phải BU Head active cuối; không còn task bắt buộc (≠Self) Pending/Draft trong kỳ Open | Cắt mọi ProjectAssignment/MentorAssignment mở tại hôm nay (xoá nếu bắt đầu ≥ hôm nay); `User.Active=false`, `TokenVersion+1`, thu hồi refresh token. **Không** động tới CycleParticipant, MentorProfile, ProjectHeadAssignment, Goal, IDP (`EmployeeService.cs:458-548`) |
| Inactive → Active | **SysAdmin** (`activate`, `:552`) | – | `User.Active=true`; **không khôi phục** phân công |

Tài khoản (`Users`): tạo/đổi `RolesMask`/đặt lại mật khẩu: chỉ SysAdmin (`:602,:646,:693`). `Active` (Thật), `MustChangePassword` (Thật; BE chỉ lưu/trả, FE chặn), `TokenVersion` (vô hiệu token), khoá do rate-limit (**tạm thời trong bộ nhớ**, 5 lần sai/phút, `AuthService.cs:16-41`) — không có trạng thái "bị khoá" lưu DB. `RefreshToken`: Active / Revoked / Replaced / Expired (tính từ `RevokedAt/ReplacedById/ExpiresAt`).
Số liệu thực: 58 Active, 2 Inactive (DEV8-043 Vương Anh Khoa, DEV8-044 Dương Thanh Trúc — cả hai tài khoản `active=false`).
Hiển thị FE: "Đang làm việc" / "Ngừng hoạt động" (`labels.ts:20-23`).

---

## 9. Dự án & phân công dự án

### 9.1 `ProjectStatus` (`Projects.Status`): `Active`, `Closed` (`Enums.cs:19-23`)
| Từ → Đến | Ai | Điều kiện | Hiệu ứng |
|---|---|---|---|
| (tạo) → Active | HRBP | code duy nhất | |
| Active → Closed | HRBP (`close`) | `reason` ≥3; `endOn ≥ startOn` | `EndExclusive=endOn+1`; assignment/head assignment bắt đầu ≥ ngày đóng **bị xoá**; còn lại bị cắt (`ProjectService.cs:236-264`) |
| Closed → Active | **Không có** | | Sửa/phân công trên dự án Closed bị chặn (`PROJECT_CLOSED`) |

Trạng thái **tính**: `isEndingSoon` = Active ∧ `today < EndExclusive ≤ today+15` (`EndingSoonDays=14`, `ProjectService.cs:11,1024`); `hasActivePmAndTl` (thiếu PM/TL hiện tại); `hasActiveHead`; `hasAllocationConflicts`; FE gộp "Đang thực hiện/Sắp kết thúc/Đã đóng" (`HeadProjects.tsx:17,93`). Số liệu thực: 6 Active, 2 Closed (COM, LRN); 0 dự án thiếu PM/TL, 0 conflict.
Loại dự án `ProjectType`: Unclassified/Internal/Client/Research (nhãn "Chưa phân loại/Nội bộ/Khách hàng/Nghiên cứu").

### 9.2 `ProjectAssignment` (**không có Status**)
| Hiển thị | Loại | Công thức |
|---|---|---|
| Đang tham gia | [Tính BE `isActive`] | `StartOn ≤ today < EndExclusive|null` (`ProjectService.cs:1036`) |
| Sắp tham gia | **[FE]** `assignmentState` | `!isActive ∧ startOn > hôm nay (trình duyệt)` (`projectLabels.ts:24-27`) |
| Đã kết thúc | [FE] | còn lại |
| "Cần xác nhận allocation" | **[Thật]** cờ `NeedsAllocationReview` | legacy; chặn mở kỳ nếu có & kỳ V2 |
Chuyển (HRBP): add → change/replace-role (cắt+tạo mới) → end; batch-transition; resolve-conflicts. Dự án Closed cắt tất cả.
Số liệu thực: 80 bản ghi (58 đang hiệu lực).

### 9.3 `ProjectHeadAssignment` (không có Status)
`isActive` [Tính] tương tự; HRBP add/replace; invariants "không chồng Head". Dữ liệu: 9 bản ghi head trên 8 dự án (ERP đổi Head01→Head02 tại 01/10).

---

## 10. Participant kỳ đánh giá – `EligibilityStatus` (`CycleParticipants`)
| Giá trị | Ý nghĩa | Chuyển |
|---|---|---|
| Eligible | Tham gia: sinh phiếu & kết quả | tạo tự động khi thêm nếu ≥30 ngày làm việc trong kỳ quan sát & Employee Active |
| Excluded | Không sinh phiếu/kết quả; có `Reason` | tự động khi không đủ điều kiện; hoặc HRBP `exclude` (Draft) |
- Chỉ sửa khi kỳ **Draft** (thêm/xoá/loại trừ). Không có endpoint "bao gồm lại" (xoá + thêm lại).
- Sau Open, `Eligible` không đổi; Employee bị Inactive giữa kỳ **vẫn là participant Eligible** (không có cơ chế tự loại) [E: suy từ code].
- Số liệu thực: Q4 52 Eligible/1 Excluded (làm việc 25 ngày); Q3 48/2 (17 & 10 ngày); Q2 44/1 (16 ngày); Q1 40/0.

---

## 11. Thực thể khác có trạng thái/cờ

| Thực thể | Trạng thái / cờ | Loại | Ghi chú |
|---|---|---|---|
| `AssessmentTemplate` | `Version`, khoá sau Open (`SnapshotJson`) | Thật | Chỉ sửa ở Draft; `Version+1` mỗi lần PUT |
| `AssessmentCycle.ScoringVersion` | 1 (legacy) / 2 | Thật | Kỳ mới luôn 2; DB check `IN (1,2)` |
| `DevelopmentPlanItem` | `ConfirmedByEmployee`, `IsReplacement`, `LinkedGoal` | Thật | Activate đặt `ConfirmedByEmployee=true` |
| `Evidence.Kind` | Link/Text/File | Thật (loại, không phải vòng đời) | Append-only |
| `Feedback` | Append-only (không status) | – | `AcceptanceDecision` không dùng [B] |
| `CalibrationLog`, `AuditLog`, `GoalUpdate` | Append-only | – | |
| `MentorProfile.IsActive` | Active/Ngừng | Thật | §7 |
| `User.Active`, `MustChangePassword` | cờ | Thật | §8 |
| `RefreshToken` | Active/Revoked/Replaced/Expired | Tính từ cột | `AuthService.cs:140-192` |

---

## 12. Bảng tổng hợp: trạng thái nghiệp vụ thật vs tính toán/hiển thị

| Khái niệm hiển thị | Thật (cột DB) | Tính ở BE | Tính ở FE |
|---|---|---|---|
| Trạng thái kỳ | ✔ `CycleStatus` | `canStartReview`, `inWindow` | Nhãn (CYC-04: "Đang thu thập" cho Open), huy hiệu màu, chặng 5 bước của CYC-03.T1, kỳ trong bộ chọn Năm/Quý (TSK-01) |
| Phiếu Pending/Draft/Submitted/Expired/Superseded/Waived | ✔ | `canEdit`, `pendingTasksCount` | **"Quá hạn"**, "Đã hoàn thành/Chưa hoàn thành" (ngày trình duyệt) |
| Kết quả Calculated…Approved | ✔ | `isInsufficientData = RawBox==null`, `hasCalibration` | Nhãn; nhãn tổng hợp 5 giá trị + 3 tab ở RES-03; 4 hạng Xuất sắc…Cần cải thiện ở RES-02 |
| Thiếu dữ liệu 9-Box | `RawBox null` (không phải cột status riêng sau Review) | ✔ | – |
| Goal quá hạn | – | ✔ `isOverdue` | thay nhãn thành "Quá hạn" |
| Trạng thái mentee (NoGoal/Overdue/…) | – | ✔ (mã chưa commit) | – |
| Mentor assignment hiện hành | – (không có status) | ✔ `isActive` | "Đã kết thúc" khi `!isActive` |
| Project assignment Đang/Sắp/Đã | – | `isActive` | "Sắp tham gia" |
| Dự án "Sắp kết thúc" | – | ✔ `isEndingSoon` (14 ngày) | tab lọc |
| Dự án thiếu PM/TL | – | ✔ `hasActivePmAndTl` | |
| Cần xác nhận allocation | ✔ `NeedsAllocationReview` | `hasAllocationConflicts` | |

**Lưu ý đồng hồ**: BE dùng `IClock.TodayVn` (có thể là `DEMO_DATE` cố định 2026-12-14); FE dùng `new Date()` múi VN (hôm nay thực tế của máy) ⇒ trong môi trường demo hai nguồn ngày có thể **lệch nhau** (BE mặc định 2026-12-14 nếu không đặt `DEMO_DATE` — suy luận từ dữ liệu, chưa xác minh trực tiếp — trong khi header `Date` của máy chủ ghi 2026-12-15). Các nhãn FE `late` (CYC-03: "Quá hạn"; `taskProgress.ts:6-12`), `scheduled`, và "Còn N ngày đến hạn nộp"/"Đã quá hạn nộp" ở phụ đề TSK-01 (`MyTasksPage.tsx:127-134`, dùng `dayjs()` của trình duyệt) bị ảnh hưởng.
