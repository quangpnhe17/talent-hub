# 06 – Luồng nghiệp vụ liên role – AS-IS

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt) – LUỒNG 1 đồng bộ theo `_evidence/assessment-flow-notes.md` (09:28, đã kiểm nhất quán); LUỒNG 2–6 đối chiếu lại với `screens/{GOL,IDP,PRJ,MEN,EMP,ACC_AUD}.md`, `roles/*` mới và `EmployeeService` hiện tại (**LUỒNG 5 viết lại: ghi nhân sự/tài khoản chỉ SysAdmin**). Chi tiết: `_evidence/reconcile-log-D.md`.

> Chỉ mô tả luồng thực sự tồn tại trong code/dữ liệu. Chi tiết màn: `screens/*.md`. Mã [A]–[E]: xem `00_INDEX.md`. Mọi bước "ghi" (tạo/sửa/nộp/duyệt…) được xác minh **bằng đọc code**, không thao tác thực (nguyên tắc không đổi dữ liệu) trừ khi nói khác.

Danh sách luồng:
1. Đánh giá: tạo kỳ → sinh phiếu → chấm → tổng hợp → rà soát → phê duyệt → công bố → 9-Box → đóng kỳ
2. Kết quả → IDP → Mục tiêu → theo dõi → nghiệm thu
3. Phân công dự án → xác định trách nhiệm đánh giá
4. Mentor–Mentee: đăng ký Mentor → ghép cặp → hướng dẫn → đổi/kết thúc
5. Nhân sự & tài khoản
6. Các trường hợp phức tạp (tổng hợp)

---

# LUỒNG 1 – ĐÁNH GIÁ

> Nguồn: code `CycleService`, `ResultService`, `ScoringCalculator`, `EmployeeService.GetTrackingAsync`, `AuthService` (capabilities), FE `features/{cycles,tasks,results}`; đối chiếu dữ liệu thực qua API GET (thời điểm 15/12/2026: Q1–Q3/2026 `Closed`, Q4/2026 `Draft`; không có kỳ `Open/Reviewing/Approved/Published` nên các bước ghi mô tả từ code). Chỉ ghi những gì **tồn tại trong code**. Mã màn: xem `screens/CYC.md`, `TSK.md`, `RES.md`.

## 1. Sơ đồ trạng thái kỳ
`Draft` → (HRBP: Mở kỳ) → `Open` → (HRBP: Chuyển rà soát) → `Reviewing` → (BU Head: Phê duyệt toàn kỳ) → `Approved` → (HRBP: Công bố) → `Published` → (HRBP: Đóng kỳ) → `Closed`.
Nhánh: `Draft|Open` → `Cancelled` (HRBP; **chỉ có API, không có nút UI**). Không có bước lùi (mở lại, hủy duyệt, thu hồi công bố). Kết quả từng người: `Calculated`/`InsufficientData` → `Reviewed` → `Approved`.

## 2. Luồng từng bước – ai, ở đâu, làm gì

| # | Bước | Role | Màn / nút | API | Điều kiện / hệ quả (code) |
|---|---|---|---|---|---|
| 1 | Tạo kỳ nháp | HRBP | CYC-01 "Tạo kỳ đánh giá" → CYC-01.M1 | `POST /cycles` | Tên, kỳ quan sát, kỳ nộp; nộp phải bắt đầu **sau** kỳ quan sát; kỳ quan sát không chồng kỳ khác chưa hủy. Tạo kèm 6 mẫu phiếu mặc định (v1) và `ScoringVersion=2`. Không tự chuyển sang bước tiếp. |
| 2 | Chỉnh thông tin kỳ | HRBP | CYC-02 bước 1 | `PATCH /cycles/{id}` | Chỉ Draft |
| 3 | Chọn nhân sự tham gia | HRBP | CYC-02 bước 2, "Thêm nhân sự" | `POST …/participants` | Tự phân Eligible/Excluded: Active và ≥30 ngày làm việc trong kỳ quan sát. Loại trừ thủ công cần lý do; xóa khỏi danh sách (không hỏi lại) |
| 4 | Cấu hình mẫu phiếu/trọng số | HRBP | CYC-02 bước 3 (Biểu mẫu & Trọng số) | `PUT …/templates/{tid}` | Chỉ Draft; tổng trọng số 100%; rubric đủ 5 mức; không sửa Self; version+1 |
| 5 | Xem trước phiếu, cảnh báo | HRBP (Head xem) | CYC-02 bước 4–5 | `GET …/preview` | Tính trực tiếp từ phân công dự án/Head/Mentor hiện hành; cảnh báo = bộ chấm V2 chạy thử với điểm 3.0 |
| 6 | Mở kỳ & sinh phiếu | HRBP | CYC-02 bước 5 "Mở kỳ đánh giá" (+confirm) | `POST …/open` | Cần ≥1 Eligible; chặn nếu còn phân công dự án chưa xác nhận Allocation; chặn nếu hệ thống chỉ có 1 BU Head và Head nằm trong danh sách Eligible. **Snapshot** mẫu + participant + đoạn dự án; sinh `AssessmentTask` trạng thái Pending. **Không kiểm tra ngày** (mở được trước cả khi hết kỳ quan sát). Không có thông báo cho người đánh giá. |
| 7 | Người đánh giá thấy nhiệm vụ | PM/TL/Mentor/BU Head/mọi nhân sự (Self) | Sidebar "Nhiệm vụ đánh giá" + badge; Dashboard; TSK-01 (2 select Năm + Kỳ Q1–Q4 trong thanh lọc; tab "Nhân sự cần đánh giá" / "Tự đánh giá") | `GET /assessment-tasks/my-grouped`, `my-cycles` (mọi kỳ chưa hủy, chỉ để dựng bộ chọn kỳ) | Badge = phiếu Pending/Draft thuộc kỳ Open của tôi |
| 8 | Chấm phiếu (lưu nháp/nộp) | người đánh giá | **popup TSK-01.M1** mở từ TSK-01 (nội dung = TSK-02; route `/tasks/participant/:id` vẫn còn nhưng không có nút dẫn tới) | `PUT …/response`, `POST …/submit` | Chỉ khi kỳ `Open` và hôm nay ∈ [ngày bắt đầu nộp, hạn nộp]; mỗi phiếu nộp riêng; nộp cần nhận xét tổng quát + đủ tiêu chí 1–5 + giải trình cho điểm 1/5; link minh chứng HTTPS |
| 9 | Theo dõi tiến độ | HRBP, Head (xem) | CYC-03 (Tổng quan/Phiếu/Tiến độ) | `GET …/progress` | Nhắc nhở = sao chép văn bản (không gửi). Thay người (HRBP, Open): phiếu cũ `Superseded`, phiếu mới Pending giữ nguyên ngày/allocation. Miễn trừ: `Waived`, **không giảm mẫu số**. |
| 10 | Chuyển rà soát & tổng hợp điểm | HRBP | CYC-03.T1 "→ Chuyển rà soát" (+confirm) | `POST …/start-review` | Điều kiện: kỳ Open và (hôm nay ≥ hết hạn nộp **hoặc** không còn phiếu bắt buộc Pending/Draft). Hệ quả: mọi phiếu Pending/Draft (kể cả Self) → `Expired`; tạo `AssessmentResult` cho mỗi participant Eligible (Calculated hoặc InsufficientData); kỳ → Reviewing |
| 11 | Rà soát, hiệu chỉnh, nhận xét | **BU Head** | RES-02 "Rà soát từng kết quả" → RES-03; hoặc RES-05 | `POST /results/{id}/calibrate`, `/review` | Không với kết quả của chính mình; không calibrate kết quả thiếu dữ liệu; calibrate cần lý do 20–2000 ký tự, điểm 1–5 |
| 12 | Phê duyệt từng kết quả | BU Head | RES-04 "Phê duyệt kết quả" hoặc RES-03 chọn nhiều | `POST /results/{id}/approve` | Cần nhận xét ≥10 ký tự đã lưu; khóa + snapshot; không tự duyệt của mình |
| 13 | Phê duyệt toàn kỳ | BU Head | RES-01 "Phê duyệt toàn kỳ" | `POST /cycles/{id}/approve` | Mọi participant Eligible phải `Approved` |
| 14 | Công bố | HRBP | RES-01 "Công bố kết quả" | `POST /cycles/{id}/publish` | Từ đây nhân sự thấy kết quả của mình (Published/Closed) |
| 15 | Xem kết quả cá nhân | nhân sự (Self) | RES-06 `/my/results`, Dashboard | `GET /employees/{id}/tracking` | Chỉ cycle Published/Closed |
| 16 | 9-Box của kỳ | HRBP, Head | RES-07 (từ CYC-01, RES-02, sidebar Head) | `GET /cycles/{id}/nine-box` | Xem được ngay khi đã có kết quả (Reviewing trở đi) – kể cả chưa duyệt; chỉ người đủ dữ liệu được xếp ô |
| 17 | Đóng kỳ | HRBP | RES-01 "Đóng kỳ đánh giá" | `POST /cycles/{id}/close` | Published → Closed (kết quả nhân sự vẫn xem được) |

Không tồn tại trong code: gửi email/thông báo nhắc nộp phiếu; thêm phiếu mới sau khi mở; mở lại kỳ/thu hồi duyệt; xuất server-side (chỉ CSV phía client); phản hồi/khiếu nại kết quả của nhân sự; "Yêu cầu bổ sung" (nút có nhưng disabled).

## 3. Ai đánh giá ai (quy tắc sinh phiếu V2 – `ComputeParticipantPlanV2`)
Theo từng đoạn thời gian của nhân sự trong kỳ quan sát:

| Người được đánh giá (vai trên dự án) | Người chấm | Mẫu (tiêu chí & trọng số) | Trục |
|---|---|---|---|
| Member | PM của dự án (từng PM theo khoảng ngày giao) | PM→Member: delivery 35, timeliness 25, ownership 20, collaboration 20 | Performance |
| Member | TL của dự án | TL→Member: quality 35, problem_solving 25, independence 20, process 20 | Performance |
| TL | PM của dự án | PM→TL: technical_leadership 35, technical_quality 25, delivery_unblocking 20, member_development 20 | Performance |
| PM | BU Head gán cho dự án (`ProjectHeadAssignments`) | Head→PM: project_delivery 35, risk_client_management 25, resource_management 20, value_ownership 20 | Performance |
| Mọi nhân sự | Mentor đang hướng dẫn (từng quan hệ mentor–mentee giao với kỳ) | Mentor: learning 30, adaptability 20, initiative 20, responsibility_growth 15, feedback_application 15 | Potential |
| Mọi nhân sự | Chính họ | Self: không tiêu chí, chỉ tự luận, trọng số 0 (không vào điểm) | — |
Không sinh phiếu cho chính mình (`Anti-self`). Điểm đoạn Member = trung bình (PM+TL) trên phần ngày cả hai cùng chấm; đoạn TL = điểm PM; đoạn PM = điểm Head; Performance = trung bình theo ngày quy đổi (ngày × allocation%). Potential = điểm Mentor theo ngày. Ngưỡng: đoạn/tổng Performance ≥70%, Mentor ≥70%, tham gia dự án ≥30% ngày làm việc; sai bất kỳ → `InsufficientData`. Box = 3×mức(Potential) + mức(Performance) + 1 với mức <2.5 / <3.75 / ≥3.75.
Lưu ý: người có tổng ngày quy đổi dự án <30% số ngày làm việc (kể cả không thuộc dự án nào) → luôn `InsufficientData` (dữ liệu thực: Phan Đức Long, Q3 – INSUFFICIENT_PROJECT_PARTICIPATION).

## 4. Từng role ở bước nào / thấy gì
| Role | Bước tham gia | Màn |
|---|---|---|
| **HRBP** | 1–6 (tạo/thiết lập/mở), 9 (theo dõi, thay/miễn trừ, "nhắc"), 10 (chuyển rà soát), 14 (công bố), 17 (đóng); xem 16, RES-02; **không** chấm phiếu của người khác, **không** calibrate/duyệt; xem được breakdown điểm từng nguồn nhưng **không** xem nội dung phiếu ở TSK-03 | CYC-01..04, RES-01/02/05/07 |
| **BU Head** | Xem kỳ/tiến độ (CYC); 11–13 (hiệu chỉnh, nhận xét, duyệt, duyệt kỳ); là người chấm Head→PM (bước 8) và Mentor nếu được phân; xem 9-Box; đọc nội dung phiếu của người khác qua `/tasks/:id` (không có menu); **không** tạo/mở/công bố | CYC-01/03 (đọc), RES-01..07, TSK-01 (+popup M1)/02 |
| **PM** | 8: chấm PM→Member / PM→TL; 15 xem kết quả mình | TSK-01 (+popup M1)/02, RES-06 |
| **TL** | 8: chấm TL→Member | TSK-01 (+popup M1)/02, RES-06 |
| **Mentor** | 8: chấm Potential cho mentee; BE cho xem tracking của mentee (Published/Closed) | TSK-01 (+popup M1)/02 |
| **Nhân viên (Self)** | 8: tự đánh giá; 15 xem kết quả khi Published/Closed | TSK-01.T2 (+popup M1), TSK-02, RES-06 |
| **SysAdmin** | Không tham gia (không vào `/cycles`, `/results`, `/cycles/*`) | — |

## 5. Các case phức tạp

### 5.1 Một người nhiều vai trò trong cùng kỳ
- **Nhiều nguồn cho cùng một người**: ví dụ `ducanh` (PM ERP) đồng thời Mentor của Lê Thị Hương → trong TSK-01 gộp **một dòng** (vai "PM" + "Mentor"), trong TSK-02 là **2 tab** (PM→Member ERP Portal 60% 92 ngày/55.2 ngày quy đổi; Mentor 92 ngày). Kết quả của Hương ghi nhận "người đánh giá kiêm nhiều nguồn" (cảnh báo thông tin ở RES-04), điểm không bị giảm/loại.
- **Cùng người, hai vai được đánh giá**: `quangminh` Member→TL ERP giữa kỳ: PM `ducanh` có 2 phiếu (PM→Member 01/07–16/08, 47 ngày; PM→TL 17/08–30/09, 45 ngày) với **hai mẫu khác nhau**.
- **Vừa Head vừa Mentor** (`head1`): phiếu Head→PM và Mentor trong cùng sidebar "Nhiệm vụ đánh giá".
- **Vừa PM dự án A vừa Member dự án B** (vd. người có ≥2 phân công): được BU Head chấm đoạn A, PM+TL chấm đoạn B; Performance = trung bình có trọng số hai đoạn.
- **Vừa là người đánh giá vừa là người được đánh giá** (mọi nhân sự): tab Self tách riêng; hồ sơ kết quả cá nhân tách biệt phiếu mình chấm.
- **Cờ role kép HRBP + Head**: FE cho phép (mục sidebar "Tài khoản" chỉ dựng khi `isHrbp && !isHead`; Head vào `/accounts` chỉ-đọc qua menu avatar), người đó thấy nút của cả hai role trên RES-01; BE kiểm quyền độc lập từng thao tác; không có kiểm tra tách nhiệm vụ.
- **Capabilities** (`isCurrentPmOrTl/isCurrentMentor/pendingTasksCount/totalTasksCount`) quyết định hiện sidebar "Nhiệm vụ" cho HRBP/Head/SysAdmin; PM/TL/Mentor hiện tại tính theo ngày hôm nay chứ không theo kỳ.

### 5.2 Thay đổi phân công giữa kỳ
- **Trước khi mở kỳ (Draft)**: phân công dự án/mentor thay đổi trong kỳ quan sát được chia thành nhiều đoạn; mỗi PM/TL/Mentor mới–cũ có phiếu cho phần ngày của mình. `Preview` luôn tính lại theo phân công hiện tại.
- **Sau khi mở kỳ**: danh sách phiếu và snapshot đoạn dự án **đóng băng**; thay phân công dự án chỉ hiện cảnh báo ở module dự án ("Snapshot và phiếu đánh giá của kỳ này được giữ nguyên và không tự động sinh lại"); đổi mentor chỉ kiểm tra trùng/vòng. Không có chức năng sinh bổ sung/hủy phiếu hàng loạt; công cụ duy nhất của HRBP là **Thay người đánh giá** (phiếu mới kế thừa ngày/allocation, người thay phải Active; nguồn Head phải có role BU Head; phiếu nháp của người cũ không chuyển sang) hoặc **Miễn trừ** (không giảm mẫu số). Phiếu cũ → `Superseded` và biến mất khỏi mọi danh sách của người đánh giá cũ.
- **Người đánh giá nghỉ việc/đổi vai sau khi mở**: không có xử lý tự động; nếu không thay/miễn trừ thì phiếu `Expired` khi chuyển rà soát → mất độ phủ → có thể `InsufficientData`.
- **Phân công chưa xác nhận Allocation**: chặn mở kỳ (HRBP phải xác nhận ở module Dự án).
- **Nhân sự vào/ra giữa kỳ**: số ngày hiệu lực = giao [JoinedOn, ∞) với kỳ quan sát; <30 ngày → Excluded (không phiếu, không kết quả). Thời điểm nghỉ việc (không có ngày kết thúc làm việc trong mô hình) chỉ kiểm `Status=Active` khi thêm vào kỳ.

### 5.3 Kỳ đã đóng / đã công bố
- `Closed/Published`: phiếu chỉ đọc (TSK-02: input disabled, không nút Lưu/Nộp; có banner chung "Phiếu đã hoàn thành/đã kết thúc đánh giá — không thể chỉnh sửa" nhưng không nêu lý do); người chấm vẫn xem lại nội dung đã nộp; HRBP không có thao tác nào ngoài xem/xuất (Published: "Đóng kỳ"); Head không thao tác. Kết quả khóa (Approved + snapshot). Nhân sự xem được kết quả; kết quả `InsufficientData` vẫn được duyệt/công bố (không ô 9-Box; hiển thị "Thiếu dữ liệu" và lý do).
- Dữ liệu thực: Q3 `Closed` với `publishedAt=2026-10-14`; 48 kết quả đều `Approved` (duyệt bởi Trần Quốc Bảo ngày 13/10); 9 phiếu `Expired` (8 Self + 1 Mentor) vẫn còn; 6 người thiếu dữ liệu.
- Kỳ `Approved` (chưa công bố): nhân sự **chưa** thấy; HRBP/Head thấy trên RES-02/RES-07.
- `Cancelled`: có trong enum/UI nhãn; không đường vào từ UI.

### 5.4 Người không có nhiệm vụ / không thuộc kỳ
- Nhân viên không có phiếu: sidebar vẫn hiện "Nhiệm vụ đánh giá" (không badge) nhưng TSK-01.T1 trống ("Bạn không có nhân sự nào cần đánh giá trong kỳ này."), T2 có phiếu Self nếu được tham gia kỳ; kỳ Draft → "Kỳ đánh giá chưa mở nên chưa có phiếu nào được giao cho bạn."
- Mở URL phiếu/participant của người khác → 403 (`TASK_ACCESS_FORBIDDEN`) cho cả nhân viên thường lẫn HRBP (bundle; trong UI chỉ gõ tay URL `/tasks/participant/:id` mới gặp vì popup chỉ mở cho participant có trong danh sách của tôi); `/tasks/:id` HRBP được xem metadata, Head được xem nội dung chỉ đọc.
- HRBP/Head không phải người đánh giá: không thấy mục "Nhiệm vụ" trong sidebar (trừ khi `isHead`, có phiếu, PM/TL/Mentor hiện tại).
- Nhân sự `Excluded`: không phiếu, không kết quả, không trong 9-Box; kỳ vẫn hiện trong bộ chọn kỳ (my-cycles).
- Head/HRBP không phải participant (dữ liệu thực `head1`, `hrbp1`): `me/results`=[]; không có kết quả cá nhân.
- **Chỉ có một BU Head**: không thể tự calibrate/duyệt kết quả của mình → BE chặn mở kỳ nếu Head duy nhất nằm trong Eligible (`SOLE_HEAD_INCLUDED`). Với ≥2 Head, Head khác duyệt kết quả của Head còn lại; kết quả của chính Head chỉ hiện cho Head đó sau Published/Closed.

### 5.5 Các lưu ý khác của luồng
- Hai nguồn số liệu tiến độ khác nhau (danh sách kỳ loại Self; trang tiến độ tính cả Self và Expired) → cùng kỳ ra hai %.
- Phiếu `Expired` được dùng cho cả Self; sau chuyển rà soát nhân sự không nộp Self được nữa; Self không ảnh hưởng điểm.
- Ngưỡng/hạng hiển thị: RES-02 dùng 4 hạng (4.5/4.0/3.0) trên Performance, 9-Box dùng 2.5/3.75 – hai thang cho cùng điểm.
- Calibrate có thể lặp nhiều lần (lịch sử đầy đủ); sau Approved bị khóa; nhân sự không thấy dấu vết hiệu chỉnh (raw bị ẩn).
- Thay đổi giao diện chưa commit (list-redesign) **không đổi quy tắc luồng**; BE chỉ thêm endpoint đọc `GET /assessment-tasks/my-cycles` (liệt kê kỳ để chọn Năm/Quý ở TSK-01, mọi user đăng nhập gọi được, không chứa dữ liệu đánh giá).
- API chưa dùng ở FE: `POST /cycles/{id}/cancel`, `GET /me/results`, `GET /me/results/{id}`, `GET /results/{id}/calibrations`, `GET /assessment-tasks` (danh sách tất cả cho HRBP/Head), `POST …/waive` cho phiếu Self (FE ẩn).
- Rủi ro quan sát được trong BE (chỉ ghi nhận): `GET /results/{id}` cho HRBP/Head xem **cả kết quả của chính họ trước công bố** (UI chặn ở màn tracking nhưng API không chặn).
- Một lần gọi `GET /cycles/{id}/nine-box` lúc khảo sát trả 500 thoáng qua rồi OK ở lần gọi sau (không tái hiện).

---

# LUỒNG 2 – KẾT QUẢ → IDP → MỤC TIÊU


Nguồn: code BE/FE (working tree 15/12/2026) + quan sát API `GET` (11 tài khoản demo). Chỉ ghi hiện trạng.

## 1. Chuỗi bước

| # | Bước | Ai làm | Điều kiện (BE) | Kết quả | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Kết quả đánh giá được công bố | HRBP/Head (module CYC/RES, ngoài phạm vi tài liệu này) | kỳ ở trạng thái `Published`/`Closed` | `AssessmentResult` (ô 9-Box, điểm) khả dụng | `IdpService.cs:36-42` |
| 2 | Mentor thấy kết quả "đủ điều kiện lập IDP" | Mentor hiện tại | kết quả của **mentee hiện tại**, kỳ `Published`/`Closed`, chưa có IDP | nút "Tạo IDP từ kết quả đã công bố" ở `/plans` (IDP-01; Mentor/HRBP/Head có 2 tab "Kế hoạch của nhân sự" / "Kế hoạch của tôi") | `GET /development-plans/eligible-results`; `PlansPage.tsx:123-137` |
| 3 | Mentor lập IDP (`Draft`) | Mentor hiện tại | 1 IDP / 1 kết quả; ≥1 hạng mục; không kiểm tra ngày | IDP `Draft`, `MentorId = người tạo`, các hạng mục (năng lực, mức hiện tại → đích, hoạt động, tiêu chí, hạn); form IDP-01.M1 **không có** ô "định hướng"; tiêu chí hạng mục chỉ nhập ở popup, **không hiển thị lại** ở IDP-02 (IDP-02-OBS-8) | `IdpService.cs:103-156` |
| 4 | Nhân viên đọc IDP và bấm "Xác nhận & Kích hoạt IDP" | chủ IDP | IDP `Draft`, ≥1 hạng mục | IDP `Active`; **mỗi hạng mục tự sinh một `DevelopmentGoal` trạng thái `InProgress`**, `CreatedById = Mentor`, `StartOn = hôm nay`, mô tả cố định "Mục tiêu phát triển từ IDP: …" | `IdpService.cs:204-254`; `PlanDetailPage.tsx:123-137` |
| 5 | Nhân viên thực hiện: cập nhật tiến độ (có ghi chú), thêm minh chứng (Link HTTPS / Text / tệp PDF-PNG-JPEG ≤10MB) | chủ mục tiêu | mục tiêu `InProgress` | `GoalUpdate`, `Evidence`; `Progress` | `GoalService.cs:288-424` |
| 6 | Nhân viên "Gửi nghiệm thu" | chủ mục tiêu | `Progress == 100` và ≥1 minh chứng và có Mentor hiện tại | `InProgress → InReview` | `GoalService.cs:450-481` |
| 7 | Mentor nghiệm thu: "Hoàn thành mục tiêu" hoặc "Yêu cầu sửa" (về `InProgress` + lý do) | Mentor hiện tại | `InReview` | `Completed` hoặc quay lại `InProgress` | `GoalService.cs:483-533` |
| 8 | Cập nhật IDP theo mục tiêu | hệ thống | IDP `Active`/`NeedsAttention` | tất cả mục tiêu hiệu lực `Completed` ⇒ IDP `Completed` | `GoalService.cs:609-643` |
| 9 (nhánh) | Mentor **hủy** mục tiêu | Mentor hiện tại | mọi trạng thái chưa kết thúc, có lý do | mục tiêu `Cancelled`; IDP ⇒ `NeedsAttention` | `GoalService.cs:535-565` |
| 10 (nhánh) | Hạng mục thay thế | Mentor tạo, nhân viên xác nhận | IDP `NeedsAttention`, mục tiêu cũ `Cancelled` | mục tiêu mới `InProgress` (`CreatedById = Mentor`) | `IdpService.cs:282-386` |

Luồng **tạo mục tiêu tay** (không qua IDP), song song với bước 4: chủ sở hữu **hoặc** Mentor hiện tại tạo `Draft` (`GoalService.cs:122-168`) → người tạo "Gửi xác nhận" (cần có Mentor hiện tại) → **bên đối ứng** xác nhận (Mentor nếu chủ sở hữu tạo; chủ sở hữu nếu Mentor tạo) hoặc trả về `Draft` kèm lý do → `InProgress` → như bước 5–7. FE chỉ có tạo/gửi/xác nhận/trả về; không có sửa nháp (BE có `PATCH`). Dữ liệu mẫu: 22/22 mục tiêu đều sinh từ IDP (`planItemId` có giá trị); không có mục tiêu tạo tay.

## 2. "Ai xác nhận" theo từng thứ

| Thứ cần xác nhận | Người xác nhận | Ghi chú |
|---|---|---|
| IDP (cả kế hoạch) | **nhân viên (chủ IDP)** bằng "Kích hoạt" | không có "từ chối/sửa" ở FE; Mentor có thể hủy `Draft` (BE, không UI) |
| Mục tiêu sinh từ IDP | không có xác nhận riêng (đã nằm trong kích hoạt IDP) | |
| Mục tiêu tạo tay | bên đối ứng của người tạo (hai chiều) | |
| Nghiệm thu mục tiêu | **chỉ Mentor hiện tại** | Head/HRBP/PM/TL không có quyền |
| Hủy mục tiêu | **chỉ Mentor hiện tại** | chủ mục tiêu không tự hủy được |
| Hạng mục thay thế | nhân viên xác nhận; Mentor đề xuất | |

"Mentor hiện tại" là bản ghi `MentorAssignment` còn hiệu lực hôm nay (`StartOn <= today && (EndExclusive == null || EndExclusive > today)`), được tính lại mỗi lần gọi (không chốt theo thời điểm tạo): Mentor cũ mất quyền ngay khi assignment kết thúc, kể cả với mục tiêu/IDP do chính họ tạo. Khi đổi Mentor, `MentorId` của IDP đang mở (`Draft`/`Active`/`NeedsAttention`) được cập nhật sang Mentor mới (`MentoringService.cs:295-303`) nhưng `CreatedById` của mục tiêu đã sinh không đổi.

## 3. Mentor tham gia ở đâu

- Là **điểm bắt đầu** của chuỗi: chỉ Mentor mới tạo được IDP; chọn năng lực, mức đích, hoạt động, tiêu chí, hạn cho nhân viên.
- Có thể **lập mục tiêu** cho mentee (`GoalService.cs:133-137`), tab "Mục tiêu được giao" là nơi Mentor xem mục tiêu của mentee.
- **Duyệt/nghiệm thu**: xác nhận mục tiêu do nhân viên tự lập, "Hoàn thành", "Yêu cầu sửa", "Hủy".
- **Phản hồi** (`Feedback`, gắn mục tiêu tùy chọn): ghi ở màn Mentoring (`MentoringDetailPage.tsx:32`, `POST /feedbacks`), hiển thị lại ở tab "Phản hồi" của chi tiết mục tiêu cho chủ sở hữu, Mentor, Head (HRBP không xem được nội dung).
- **Không** tham gia: PM/TL (không có quyền riêng nào trong GOL/IDP; vai trò trưởng dự án không mở rộng phạm vi xem); HRBP chỉ xem (và phân công Mentor ở Mentoring); Head chỉ xem tổng hợp và chi tiết, không thao tác trạng thái.
- Mentor cũng có thể là PM/TL/Head cùng lúc (ví dụ `haidang` PM + Mentor; `head1` Head + Mentor với 2 kết quả đủ điều kiện) – quyền Mentor tính độc lập với các vai trò khác.

## 4. Chồng chéo / ranh giới IDP – Goals – Mentoring – Task (bằng chứng)

1. **IDP và Goals là một chuỗi, không phải hai danh sách độc lập**: hạng mục IDP : mục tiêu = 1 : 1 (`DevelopmentGoal.PlanItemId`), nhập liệu hai lần ở hai nơi (hạng mục IDP và mục tiêu tạo tay có cùng bộ trường năng lực/mức/hoạt động/tiêu chí/hạn). Hiện có 2 điểm vào lập mục tiêu: qua IDP (do Mentor, sau kết quả đánh giá) và tạo tay ở `/goals` (chủ sở hữu hoặc Mentor). Dữ liệu mẫu chỉ có đường qua IDP.
2. **Có tính chất "giao việc"**: Mentor chọn năng lực/hoạt động/hạn cho nhân viên (IDP hoặc mục tiêu `CreatedById = Mentor`); tab "Mục tiêu được giao" ở GOL-01; nhân viên chỉ có hành động chấp nhận tổng thể (IDP) hoặc xác nhận/trả về từng mục tiêu (mục tiêu tạo tay). Nhưng không có người nhận việc khác, không có SLA/giao việc hàng loạt/nhắc việc; hoàn thành do Mentor nghiệm thu.
3. **Task (`AssessmentTask`) là thực thể khác**: là phiếu đánh giá người khác (nguồn PM/TL/Mentor/Self) trong kỳ; `DevelopmentGoal`/`DevelopmentPlan` không có khóa ngoại tới `AssessmentTask`; "Nhiệm vụ của tôi" (`/tasks`) không chứa mục tiêu. Dashboard cá nhân đặt cạnh nhau "Nhiệm vụ đánh giá", "Mục tiêu đang thực hiện", "Kế hoạch phát triển (IDP)" nên người dùng có thể coi chung là "việc phải làm" (`DashboardPage.tsx:177-210`), nhưng ba loại đi ba màn riêng.
4. **Mentoring chồng với IDP/Goals ở cách xem**: màn Mentoring chi tiết liệt kê mục tiêu và IDP của mentee (`MentoringService.cs:77-97,123-157`) với đường dẫn sang `/goals/:id`, `/plans/:id`; phản hồi Mentor gắn mục tiêu nhưng ghi ở Mentoring. Hồ sơ nhân sự (tab "Phát triển cá nhân") là bản thứ ba của danh sách IDP/Goals. Với Head, danh sách IDP có hai giao diện (`/plans` và `/reports?tab=idp`).
5. **Số liệu lệch giữa các màn**: "chưa có IDP" ở Dashboard Head = 41 (loại `Completed`), ở Tổng quan phát triển = 39 (58 − 19, tính cả `Completed`).
6. **Menu không đối xứng theo role**: HRBP/Head không có menu "Mục tiêu"/"Kế hoạch phát triển" dù BE cho xem toàn bộ; họ vào qua dashboard, hồ sơ nhân sự hoặc (Head) qua "Phát triển & báo cáo".
7. **Dữ liệu mẫu hiện tại** (15/12/2026): 22 mục tiêu (`InProgress` 17, `Completed` 5; 13 quá hạn; 17 cập nhật tiến độ; 5 minh chứng `Text`, 0 `Link`/`File`; 15 mục tiêu có 1 phản hồi); 30 IDP (`Draft` 8, `Active` 17, `Completed` 5; 10/kỳ cho Q1–Q3/2026; 0 IDP Q4); 19/58 nhân sự có IDP; 10/58 chưa có Mentor. Không có mục tiêu ở `Draft`/`Pending`/`InReview`/`Cancelled`, không có IDP `NeedsAttention`/`Cancelled` ⇒ các nhánh đó chưa quan sát được trên dữ liệu thật.

## 5. Chức năng BE có nhưng không có trên UI ([B])
`PATCH /goals/{id}` (sửa nháp), `PATCH /development-plans/{id}` (sửa IDP nháp), `POST /development-plans/{id}/cancel` (hủy IDP nháp), `GET /me/history`. Không có endpoint/UI xóa mục tiêu hay IDP, không có endpoint/UI xuất dữ liệu báo cáo.

---

# LUỒNG 3 – PHÂN CÔNG DỰ ÁN → TRÁCH NHIỆM ĐÁNH GIÁ

Nguồn: `screens/PRJ.md` (PRJ-01 2 tab; PRJ-02 danh sách cho PM/TL, chỉ xem; PRJ-03 chi tiết 2 tab + 7 popup), `02_ROLE_INVENTORY.md` (mục e), `ProjectService`, `CycleService.ComputeParticipantPlanV2`. Role thao tác: **HRBP** (Head và PM/TL chỉ xem; việc tạo nhân sự để có người phân công do SysAdmin, xem LUỒNG 5).

| # | Bước | Role | Màn | Điều kiện / kết quả |
|---|---|---|---|---|
| 1 | Tạo dự án | HRBP | PRJ-01.M1 (nút "Tạo dự án" ở PRJ-01.T1) | Dự án `Active`; loại ban đầu có thể `Unclassified`; mã dự án duy nhất. Danh sách không còn cột Mã DA |
| 2 | Gán BU Head cho dự án | HRBP | PRJ-03.M4 | Ghi `ProjectHeadAssignment` (theo thời gian). Chỉ dùng để sinh phiếu Head→PM; **không lọc quyền xem** của Head |
| 3 | Phân công nhân sự (PM/TL/Member + Allocation %) | HRBP | PRJ-03.M1 | Có ngày bắt đầu/kết thúc; có kiểm tra xung đột Allocation (tổng % của một người) → PRJ-03.M7 xử lý |
| 4 | Thay PM/TL, đổi vai trò/Allocation, kết thúc phân công, chuyển đồng loạt | HRBP | PRJ-03.M2/M3/M5/M6 (từ PRJ-03.T2: icon "Thay người" + menu "…"; hoặc từ PRJ-01.T2 qua link `?action=replace|end` sang PRJ-03) | Bản ghi cũ đóng ngày, bản mới tạo (lịch sử theo đoạn thời gian). Lý do kết thúc chỉ xem được qua tooltip cột Hiệu lực |
| 5 | Đóng dự án (đổi loại: PRJ-01.M3) | HRBP | PRJ-01.M2 (menu "…" ở PRJ-01.T1) | Phân công bắt đầu sau ngày đóng bị xoá, hộp thoại không cảnh báo (PRJ-OBS) |
| 6 | Mở kỳ đánh giá | HRBP | CYC-02 bước 5 | **Chốt snapshot**: phiếu được sinh từ phân công tại thời điểm mở; BE chặn mở nếu còn phân công chưa xác nhận Allocation |
| 7 | Phát sinh trách nhiệm chấm | hệ thống | — | PM/TL → Member; PM → TL; BU Head (của dự án) → PM; Mentor → Potential; Self (trọng số 0) |

Sau khi mở kỳ: đổi phân công **không** sinh phiếu mới; HRBP chỉ có "Thay người đánh giá" (phiếu cũ `Superseded`) hoặc "Miễn trừ" (`Waived`). Chi tiết: LUỒNG 1 mục 3 và 5.

# LUỒNG 4 – MENTOR–MENTEE

Nguồn: `screens/MEN.md` (bảng vòng đời), `MentorProfileService`, `MentoringService`. Hầu hết thao tác ghi chỉ **HRBP**. MEN-01 (HRBP/Head) = 2 tab trang ("Mentor", "Nhân sự chưa có Mentor") + Drawer chi tiết Mentor 3 tab (Thông tin / Mentee đang hướng dẫn / Lịch sử phân công); MEN-02/03 cho Mentor–Mentee.

| # | Bước | Role | Màn | Điều kiện / kết quả |
|---|---|---|---|---|
| 1 | Đăng ký nhân sự làm Mentor (lĩnh vực, chuyên môn, số Mentee tối đa) | HRBP | MEN-01.M1 (nút header "Đăng ký Mentor") | Tạo `MentorProfile` (Active); nhân sự phải đã tồn tại và Active (tạo nhân sự: SysAdmin, LUỒNG 5) |
| 2 | Tạm ngưng / kích hoạt lại Mentor | HRBP | MEN-01.M3 (menu "…" ở dòng Mentor, tab Mentor) | Đổi trạng thái hồ sơ; không tự kết thúc phân công đang có |
| 3 | Ghép Mentor–Mentee | HRBP | MEN-01.M4 (từ nút header, menu "…"/Drawer của Mentor, hoặc nút "Phân công Mentor" ở tab "Nhân sự chưa có Mentor") | Kiểm tra sức chứa theo khoảng thời gian; Mentee không được có 2 Mentor trùng thời gian |
| 4 | Hướng dẫn: Mentor xem chi tiết Mentee, gửi phản hồi một chiều | Mentor | MEN-02 (bảng "Nhân sự tôi hướng dẫn") → MEN-03 (4 tab; phản hồi ở T4) | Phản hồi không sửa/xoá được. Không có chức năng Mentee đánh giá Mentor |
| 5 | Mentor chấm phiếu Potential trong kỳ đánh giá | Mentor | TSK-02 | Sinh khi mở kỳ cho quan hệ mentor–mentee giao với kỳ quan sát |
| 6 | Mentor lập IDP từ kết quả đã công bố, đặt mục tiêu, nghiệm thu | Mentor | IDP-01/02, GOL-01/02 | Xem LUỒNG 2 |
| 7 | Đổi Mentor / Kết thúc Mentoring | HRBP | MEN-01.M5 / M6 (menu "…" ở Drawer D1.T3 "Lịch sử phân công", chỉ bản ghi còn hiệu lực) | Đặt ngày kết thúc (phân công không có cột Status, trạng thái suy từ ngày) |

Trường hợp thực tế (dữ liệu demo): 13/15 Mentor có ≥2 Mentee; 14/15 Mentor cũng là Mentee của người khác; 10 người chưa có Mentor. Hệ thống KHÔNG chặn người vừa là Mentor vừa là Mentee.

# LUỒNG 5 – NHÂN SỰ & TÀI KHOẢN

Nguồn: `EmployeeService.cs` (code hiện tại), `screens/EMP.md`, `screens/ACC_AUD.md`, `05_PERMISSION_DATA_SCOPE_MATRIX.md`. **Mọi thao tác GHI nhân sự/tài khoản chỉ SysAdmin** (BE trả 403 `SYSADMIN_REQUIRED` cho người khác; FE ẩn nút/cột thao tác: `canManage = isSysAdmin`). HRBP/Head chỉ **xem** `/employees` và `/accounts` (0 popup mở được). API đang chạy là build cũ 08:08 nên nhánh `SYSADMIN_REQUIRED` chỉ xác nhận bằng đọc code [E].

| Bước | Role | Màn | Ghi chú |
|---|---|---|---|
| Xem danh sách nhân sự, mở hồ sơ | HRBP, Head, SysAdmin | EMP-01 → EMP-02 | HRBP/Head xem toàn org (mặc định lọc Active, 10 dòng/trang); SysAdmin thấy thêm cột Mã NV, mặc định Tất cả/20. SysAdmin mở hồ sơ người khác → `/employees/{id}/tracking` chỉ cho hồ sơ của mình ⇒ 403 (EMP-OBS-27, [E]) |
| Thêm nhân sự | **SysAdmin** | EMP-01.M1 | `POST /employees` (`EmployeeService.cs:367`). Chỉ tạo hồ sơ, **chưa có tài khoản**. Mã/email duy nhất. Hồ sơ gồm chức danh, cấp bậc, ngày vào làm, kỹ năng/ngoại ngữ/chứng chỉ |
| Sửa hồ sơ | **SysAdmin** | EMP-01.M1 (chế độ sửa) | `PATCH` + If-Match (`:414`); mã không sửa được; sửa email đổi luôn tên đăng nhập, modal không cảnh báo |
| Cấp tài khoản đăng nhập | **SysAdmin** | ACC-01.M1 | `POST /employees/{id}/account` (`:602`): nhân sự Active chưa có tài khoản; mật khẩu tạm 12–128 ký tự; `MustChangePassword=true` (chỉ FE cưỡng chế); chọn role HRBP/Head/SysAdmin ngoài Employee; không gửi email |
| Đổi vai trò (RolesMask) | **SysAdmin** | ACC-01.M2 | `PATCH /users/{id}/roles` (`:646`): hiệu lực ngay (`TokenVersion+1`); không thu hồi SysAdmin/Head cuối cùng |
| Đặt lại mật khẩu | **SysAdmin** | ACC-01.M3 | `POST /users/{id}/reset-password` (`:693`): đăng xuất mọi nơi, bắt đổi khi đăng nhập lại |
| Vô hiệu hoá / kích hoạt lại nhân sự | **SysAdmin** | EMP-01.M2 | `:460,552`. Vô hiệu ⇒ tài khoản "Đã khóa", cắt phân công dự án/Mentor mở, thu hồi phiên; chặn nếu là BU Head cuối hoặc còn phiếu bắt buộc Pending/Draft trong kỳ Open. Kích hoạt lại **không** khôi phục phân công. Đây là cách duy nhất "khóa" tài khoản |
| Xem danh sách tài khoản | SysAdmin, HRBP, Head | ACC-01 | `GET /users`; HRBP/Head cột Thao tác trống |
| Nhật ký hệ thống | SysAdmin | AUD-01 | Chỉ xem |

Hệ quả luồng: HRBP phân công dự án/đăng ký Mentor/đưa vào kỳ đánh giá chỉ chọn được nhân sự đã có hồ sơ Active; HRBP/Head không có đường tự thêm người hay cấp tài khoản — phải do SysAdmin thực hiện (không có luồng yêu cầu/duyệt trong hệ thống).

# LUỒNG 6 – CÁC TRƯỜNG HỢP PHỨC TẠP (tổng hợp)

| Tình huống | Hành vi thực tế (theo code, đối chiếu dữ liệu demo) | Nơi chi tiết |
|---|---|---|
| Nhân sự tham gia nhiều dự án | Điểm Performance theo từng đoạn dự án, trọng số theo ngày × allocation; mỗi dự án có PM/TL riêng chấm | LUỒNG 1 mục 3 |
| Nhiều vai trò trong cùng kỳ (vd `haidang`: TL Banking + Member ERP + PM Data Hub + được Mentor chấm) | Sinh nhiều phiếu cho từng vai, mỗi phiếu nộp riêng (Q4 preview: 7 phiếu) | LUỒNG 1 mục 5.1 |
| Vừa PM/TL vừa Mentor (`ducanh`, `quynhtrang`) | Sidebar có cả "Dự án" và "Mentoring"; phiếu theo từng nguồn | `_evidence/sidebar-by-role.md` T9 |
| Mentor nhiều Mentee | Hỗ trợ; sức chứa kiểm theo khoảng thời gian | LUỒNG 4 |
| Vừa Mentor vừa Mentee (`quochuy`) | Cho phép; mentee thuần trên API cũ không thấy menu Mentoring (build lệch) | MEN.md, 09 |
| Đổi phân công giữa kỳ | Phiếu không tái sinh; chỉ Thay người/Miễn trừ; preview CYC-02 tính "live" nên có thể lệch phiếu thực | LUỒNG 1 |
| Kỳ đã đóng / kết quả đã công bố | Kết quả nhân sự xem được khi `Published`/`Closed`; không có bước mở lại/thu hồi | `07_STATUS_LIFECYCLE.md` |
| Người không có nhiệm vụ trong kỳ | Trang `/tasks` hiển thị empty-state; `hoaian`: `pend=0` | TSK-01 |
| Head/HRBP vừa là Mentor | Chỉ thấy giao diện quản lý Mentoring, không có màn "Nhân sự tôi hướng dẫn" | MEN-OBS-1 |
| SysAdmin kiêm vai khác | Không có tài khoản demo; chỉ suy từ code [E]. Sidebar S+H/S+D/S+H+D trùng key `/accounts` và `/employees` | `_evidence/sidebar-by-role.md` T11 |
| HRBP/Head cần thêm nhân sự, cấp tài khoản, đổi role, reset mật khẩu | Không làm được: chỉ SysAdmin; HRBP/Head chỉ xem danh sách (0 popup) | LUỒNG 5 |
