> Đối chiếu lại với code lúc 09:28 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

# Luồng đánh giá thực tế (AS-IS): tạo kỳ → sinh phiếu → chấm → tổng hợp → rà soát → phê duyệt → công bố → 9-Box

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
- **Cờ role kép HRBP + Head**: FE cho phép (ẩn "Tài khoản" khi `isHrbp && !isHead`), người đó thấy nút của cả hai role trên RES-01; BE kiểm quyền độc lập từng thao tác; không có kiểm tra tách nhiệm vụ.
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
