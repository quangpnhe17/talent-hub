# CYC – Kỳ đánh giá (AS-IS)

> Đối chiếu lại với code lúc 09:28 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

> Phạm vi khảo sát: `frontend/src/features/cycles/*`, `CyclesController`, `CycleService`, `DefaultTemplates`, `ScoringCalculator`. Dữ liệu thực quan sát qua API GET (tài khoản `hrbp1`, `hrbp2`, `head1`, `head2`, `hoaian`), thời điểm khảo sát 15/12/2026. Không thay đổi trạng thái kỳ nào.
> Lưu ý chung về mã nguồn: working tree đang có thay đổi CHƯA commit (đợt "list-redesign": các bảng chuyển sang bộ `frontend/src/shared/list` – `DataTable/FilterBar/ActionCell/StatusBadge...`; CSS cũ `head-cycles.css` đã xóa). Số dòng `file:dòng` dưới đây là của working tree lúc đối chiếu lại (09:28); nghiệp vụ BE không đổi (diff BE `CycleService.cs` chỉ thêm `ListCyclePeriodsAsync` cho endpoint `assessment-tasks/my-cycles` – xem TSK).
> Hành vi chung của bảng `DataTable` (`shared/list/DataTable.tsx`) áp dụng cho mọi bảng của CYC: cột đầu và cột "Thao tác" được ghim khi bảng >4 cột; mọi cột có `dataIndex` tự có sắp xếp phía client (bấm tiêu đề cột); hành động chính ở cột "Thao tác" hiện **dạng icon** (tên hành động nằm trong tooltip), hành động phụ nằm trong menu "…" (`cells.tsx:85-107`); thanh phân trang dưới bảng "Hiển thị a – b trên N <đơn vị>" + "Số dòng/trang" (10/20/50/100) + nút trang. Bảng không nằm trong khung danh sách (CYC-02, CYC-03) chỉ hiện thanh phân trang khi >20 dòng (client).
> Phân loại: [A] hoạt động; [B] có ở code, không có trên UI; [C] có trên UI nhưng chưa chạy/lỗi; [D] có điều kiện; [E] chưa xác minh.

## Mục lục màn

| Mã | Màn / thành phần | Route | File chính | Role vào được (FE guard / BE) |
|---|---|---|---|---|
| CYC-01 | Danh sách kỳ đánh giá (+ popup Tạo kỳ) | `/cycles` | `CyclesPage.tsx`, `HeadCycles.tsx` (tên "Head" nhưng dùng chung HRBP+Head) | `ProtectedRoute access="people"` = `isHrbp‖isHead` / `GET /cycles` chỉ `IsHrbp‖IsHead` |
| CYC-02 | Thiết lập kỳ (wizard 5 bước) | `/cycles/:id/setup` | `CycleSetupPage.tsx`, `HrbpSetup.tsx` | như trên; sửa được chỉ HRBP + kỳ `Draft` |
| CYC-03 | Theo dõi kỳ: Tổng quan / Phiếu đánh giá / Tiến độ | `/cycles/:id/progress?tab=overview\|tasks\|coverage` | `CycleProgressPage.tsx`, `HrbpOverview.tsx`, `HrbpTasks.tsx`, `HrbpProgress.tsx` | như trên; thao tác quản lý chỉ HRBP + kỳ `Open` |
| CYC-04 | Thanh tiêu đề kỳ + tab điều hướng (dùng chung CYC-02/03 và RES-01/02) | (thành phần) | `HrbpCycleHeader.tsx`, `exportCycle.ts`, `taskProgress.ts` | như trên |

Tab / popup của từng màn nằm trong mục 6 và 7 của màn đó (mã `CYC-0x.T<n>`, `CYC-0x.M<n>`).

---

## CYC-01 – Danh sách kỳ đánh giá
**Phân loại**: [A] (xem, lọc, tạo kỳ nháp); [B] hủy kỳ (API có, UI không có). **Bằng chứng**: `CyclesPage.tsx:11-80`, `HeadCycles.tsx:1-160`, `CyclesController.cs:22-46`, `CycleService.cs:32-60,87-145`; ảnh: chờ (`screenshots/hrbp/cycles.png`).

### 1. Thông tin chung
- Route `/cycles` (`App.tsx:76-82`). FE guard `people` (`workspaceAccess.ts`): `isHrbp || isHead`. BE: `ListCyclesAsync` ném 403 nếu không phải HRBP/Head (`CycleService.cs:35-36`); đã kiểm chứng `hoaian` (nhân viên) nhận 403. Khớp nhau.
- Sidebar: nhóm "ĐÁNH GIÁ NHÂN TÀI" > "Kỳ đánh giá" (`MainLayout.tsx:85-97`), chỉ hiện với HRBP/Head. Head có thêm 2 mục "Ma trận 9-Box" và "Rà soát & phê duyệt" (`MainLayout.tsx:93-96`) trỏ thẳng vào kỳ "đã có điểm" gần nhất, lấy từ `GET /cycles?pageSize=10` chỉ khi `isHead` (`MainLayout.tsx:51-64`; nếu không có kỳ nào thì trỏ `/cycles?tab=…` và bị đưa về `/cycles`); HRBP không có 2 mục này (chỉ vào 9-Box/Kết quả qua danh sách kỳ).
- Mục đích: xem mọi kỳ, mở sang thiết lập/tiến độ/kết quả; HRBP tạo kỳ mới. Đối tượng: HRBP, BU Head.

### 2. Bố cục (trên → xuống)
Màn nằm trong khung `ListLayout` (chiều cao khớp viewport, chỉ bảng cuộn bên trong): 
1. Breadcrumb "Đánh giá nhân sự > Kỳ đánh giá", tiêu đề "Kỳ đánh giá nhân sự", mô tả "…toàn BU" (`HeadCycles.tsx:64-67`).
2. Nút "Tạo kỳ đánh giá" (góc phải) – disabled + tooltip "Chỉ HRBP có quyền tạo kỳ đánh giá" nếu không phải HRBP (`HeadCycles.tsx:68-76`).
3. Thanh lọc (`FilterBar`): ô tìm "Tìm theo tên kỳ đánh giá..." (lọc ngay khi gõ); select "Trạng thái" (Tất cả + 7 trạng thái `CYCLE_STATUS_META`); nút "Đặt lại" (disabled khi chưa lọc gì). Không có "Bộ lọc nâng cao".
4. Bảng `DataTable` (đơn vị "kỳ đánh giá"): Kỳ đánh giá (link tên) | Kỳ quan sát | Thời gian nộp phiếu | Trạng thái (`StatusBadge`) | Tiến độ nộp phiếu (`ProgressCell` thanh %, "—" nếu BE không trả) | Nhân sự | Thao tác. Sắp xếp client được ở **mọi cột dữ liệu** (tên, kỳ quan sát, thời gian nộp, trạng thái, tiến độ, nhân sự) nhưng **chỉ trong trang hiện tại** (xem CYC-OBS-7).
5. Thao tác: icon "Xem chi tiết" (tooltip, mắt) + menu "…" (Thiết lập; Tiến độ; Tổng hợp kết quả; 9-Box – hiện tuỳ trạng thái).
6. Thanh phân trang cố định dưới bảng: "Hiển thị a – b trên N kỳ đánh giá", "Số dòng/trang" 10/20/50/100, mặc định 10; không có tổng kết thống kê. Trạng thái rỗng: "Chưa có kỳ đánh giá nào." (+ gợi ý "Chọn Tạo kỳ đánh giá…" nếu là HRBP) hoặc "Không có kỳ đánh giá nào khớp bộ lọc."; lỗi tải: khối lỗi có "Thử lại" (403 → trang không đủ quyền).

### 3. Phạm vi dữ liệu
- BE trả **mọi kỳ trong hệ thống**, sắp theo `ObservationStart` giảm dần (`CycleService.cs:41-45`); không có khái niệm BU/phòng ban trong truy vấn (câu "toàn BU" chỉ là mô tả giao diện). Dữ liệu thực: 4 kỳ – Q1/2026, Q2/2026, Q3/2026 đều `Closed`; Q4/2026 `Draft`.
- `includeProgress=true` làm BE tính `requiredTasks/submittedRequiredTasks`: **loại Self và Superseded**, có tính Waived/Expired vào mẫu số (`CycleService.cs:49-56`). Q3: 148/149.
- Lọc trạng thái = server; **tìm theo tên = client, chỉ trên trang hiện tại** (`HeadCycles.tsx:54-59`), khi có từ khoá `total` bị thay bằng số dòng đã lọc của trang → với >10 kỳ, kết quả tìm kiếm không đầy đủ.
- Khác biệt theo role: không có (HRBP và Head thấy y hệt, chỉ khác nút Tạo).

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup/chuyển màn | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem danh sách | HRBP, Head | tất cả kỳ | — | bảng phân trang | — | `GET /cycles?page&pageSize&includeProgress=true[&status]` | A |
| Tìm tên kỳ | HRBP, Head | trang hiện tại | — | lọc client | — | (không gọi API) | D (chỉ trang hiện tại) |
| Lọc trạng thái | HRBP, Head | toàn bộ | — | lọc server | — | như trên `&status=` | A |
| Tạo kỳ nháp | HRBP | kỳ mới | validate bên dưới | kỳ `Draft` + 6 mẫu phiếu mặc định | CYC-01.M1; sau khi tạo ở lại danh sách | `POST /cycles` | A |
| Mở chi tiết | HRBP, Head | 1 kỳ | trạng thái kỳ | Draft/Cancelled → `/setup`; Open trở đi → `/progress` | chuyển màn | — | A |
| Menu Thiết lập / Tiến độ / Tổng hợp kết quả / 9-Box | HRBP, Head | 1 kỳ | "Tiến độ" khi stage≥1 (Open+), "Tổng hợp kết quả" & "9-Box" khi stage≥2 (Reviewing+) | chuyển màn | `/cycles/:id/{setup,progress?tab=coverage,results,nine-box}` | — | A |
| Hủy kỳ | HRBP (BE) | kỳ `Draft`/`Open` | cần lý do | status → `Cancelled` | không có trên UI | `POST /cycles/{id}/cancel` | **B** |

Ghi chú `stage` (`HeadCycles.tsx:13-21`, `detailPath` dòng 60): Draft 0, Open 1, Reviewing 2, Approved 4, Published 5, Closed 5, Cancelled −1. Kỳ `Cancelled` (−1 <1) mở bằng link tên sẽ đi `/setup`; menu chỉ còn "Thiết lập".

### 5. Điều hướng & liên kết
Đến từ: sidebar, Dashboard HRBP (`HrbpDashboard.tsx:261`), Dashboard Head, breadcrumb/nút "Danh sách kỳ" từ CYC-02/03, RES-01/05/07. Đi tới: CYC-02, CYC-03, RES-01, RES-07. Danh sách lưu bộ lọc/trang vào URL (`?search&status&page&pageSize`, giá trị bằng mặc định thì bị bỏ khỏi URL) và `sessionStorage` (`useListQueryState('/cycles', …)`, `HeadCycles.tsx:39-40`) nên quay lại (nút "Danh sách kỳ" ở CYC-04) giữ lọc.

### 6. Tab
Không có tab.

### 7. Popup
**CYC-01.M1 – Tạo kỳ đánh giá mới** (`CyclesPage.tsx:51-77`)
- Mở từ nút "Tạo kỳ đánh giá". Trường: Tên kỳ (bắt buộc), Khoảng thời gian quan sát (range, bắt buộc), Khoảng thời gian nộp phiếu (range, bắt buộc).
- FE chỉ kiểm tra "bắt buộc". BE (`CycleService.cs:87-100,1704-1728`): tên ≤150 ký tự; `observationEnd ≥ observationStart`; `submissionStart` phải **sau** ngày kết thúc quan sát (`subStart < obsEndExcl` → lỗi); `submissionEnd ≥ submissionStart`; **không chồng lấn kỳ quan sát với kỳ khác chưa hủy** (409 `CYCLE_OBSERVATION_OVERLAP`). Lỗi trả về gán vào form (`handleApiFormError`).
- Kết quả: tạo `AssessmentCycle` `Draft`, `ScoringVersion=2`, và seed **6 mẫu phiếu** (PM→Member, TL→Member, PM→TL, Head→PM, Mentor, Self) kèm tiêu chí/rubric 1–5 từ `DefaultTemplates.V2TemplateKeys`. Toast "Tạo kỳ đánh giá nháp thành công."; modal đóng, **không chuyển sang màn thiết lập** (HRBP phải tự bấm vào kỳ).
- Quyền BE: chỉ HRBP (403 `HRBP_REQUIRED` nếu khác).

### 8. Khác biệt role
| | HRBP | Head |
|---|---|---|
| Thấy danh sách | có | có (giống hệt) |
| Nút Tạo kỳ | bật | tắt + tooltip |
| Sidebar | chỉ "Kỳ đánh giá" | + "Ma trận 9-Box", "Rà soát & phê duyệt" |

### 9. Quan sát UI/UX
- CYC-OBS-1: Tìm theo tên chỉ lọc trong trang hiện tại nhưng hiển thị lại tổng = số dòng lọc (`HeadCycles.tsx:54-59`; thanh phân trang vì thế ghi "trên N" theo số dòng đã lọc của trang).
- CYC-OBS-7 (mới): Bảng danh sách phân trang **phía server** nhưng sắp xếp bấm tiêu đề cột là **phía client** nên chỉ xếp lại 10/20/50/100 dòng của trang đang xem; BE luôn trả theo `ObservationStart` giảm dần (`CycleService.cs:42-43`). Nút "Đặt lại" chỉ xóa tìm/lọc trạng thái, không xóa sắp xếp.
- CYC-OBS-2: Cột "Tiến độ nộp phiếu" (loại Self) lệch với "Tiến độ hoàn thành" ở CYC-03.T1 (tính cả Self + phiếu Expired): Q3 danh sách 99% (148/149), tab Tổng quan 95% (188/197). Cùng một kỳ, hai con số.
- CYC-OBS-3: Không có thao tác Hủy kỳ trên UI dù BE hỗ trợ; kỳ `Cancelled` vẫn có thể hiện ra nhưng không có đường vào từ UI (chỉ có trạng thái hiển thị).
- CYC-OBS-4: Sau khi tạo kỳ nháp không điều hướng tới bước tiếp theo.
- CYC-OBS-5: Tên file/thành phần `HeadCycles`/`HrbpOverview`… gây hiểu nhầm: thực tế dùng chung cho cả HRBP và Head; mô tả "toàn BU" nhưng dữ liệu là toàn hệ thống.
- CYC-OBS-6: Hai nhãn thời gian "Kỳ quan sát" và "Thời gian nộp phiếu" nhưng trong wizard (CYC-02) gọi là "Thời gian đánh giá"/"Bắt đầu nộp phiếu" – thuật ngữ không nhất quán.

### 10. Chưa xác minh
- Trực quan trên trình duyệt (ảnh chờ agent browser).
- Hành vi khi có >10 kỳ (chỉ có 4 kỳ trong dữ liệu).

---

## CYC-02 – Thiết lập kỳ (wizard 5 bước)
**Phân loại**: [A] cho kỳ Draft (HRBP); [D] xem chỉ-đọc cho kỳ đã mở và cho Head. **Bằng chứng**: `CycleSetupPage.tsx` (32-555), `HrbpSetup.tsx` (22-269), `CyclesController.cs:41-100`, `CycleService.cs:147-625`.

### 1. Thông tin chung
- Route `/cycles/:id/setup`; FE guard `people`; BE các GET (`/cycles/{id}`, `/preview`) cho HRBP‖Head; ghi (PATCH, PUT template, POST participants, open) chỉ HRBP + trạng thái `Draft` (BE trả 409 `CYCLE_NOT_DRAFT`). FE: `canEditParticipants = isHrbp && cycle.status==='Draft'` (`CycleSetupPage.tsx:157`).
- Đến từ: CYC-01 (link kỳ Draft/Cancelled hoặc menu "Thiết lập"), nút "Xem thiết lập"/tab "Thiết lập" của CYC-04.
- Mục đích: HRBP dựng kỳ (thông tin chung → danh sách tham gia → mẫu phiếu → xem trước phiếu → mở kỳ). Với kỳ đã mở/đóng là màn xem cấu hình đã dùng.

### 2. Bố cục
Header CYC-04 (back, breadcrumb, tên kỳ + trạng thái, khoảng quan sát, số nhân sự, "Mẫu đánh giá vN", nút "Chỉnh sửa"/"Xem thiết lập", "Xuất báo cáo", tab Tổng quan/Thiết lập/Phiếu đánh giá/Tiến độ/Kết quả). Dưới là thẻ wizard: cột trái 5 nút bước (1 Thông tin chung, 2 Phạm vi đánh giá, 3 Tiêu chí & thang điểm, 4 Mẫu phiếu đánh giá, 5 Xác nhận & kích hoạt), nội dung bước, chân trang Quay lại/Tiếp tục. Bước 1 có panel phải "Thông tin thiết lập" + "Lưu ý" (`HrbpSetup.tsx:241-265`).

### 3. Phạm vi dữ liệu
- Kỳ `:id`; participants = mọi người được thêm (Eligible + Excluded), sắp theo mã NV (`CycleService.cs:78`).
- **Preview** (`GET /cycles/{id}/preview`) luôn tính **trực tiếp từ phân công dự án/Head/Mentor hiện tại** (`CycleService.cs:363-464`), kể cả với kỳ đã mở. Vì vậy với kỳ non-Draft, bước 4 "xem trước phiếu" và cột cảnh báo có thể khác với phiếu thực đã sinh (snapshot tại lúc mở) – [D].
- Danh sách chọn nhân sự thêm: `GET /employees?status=Active&pageSize=100` – tối đa 100 nhân sự (`CycleSetupPage.tsx:61-65`).
- Dữ liệu thực Q4 Draft: 53 participant (52 Eligible, 1 Excluded "Đỗ Hải Yến – 25 ngày <30"), preview 216 phiếu (Mentor 47, PM→Member 46, TL→Member 58, Self 52, Head→PM 6, PM→TL 7), 5 cảnh báo (đều "Độ phủ nguồn Mentor 0/92 ngày"), 0 xung đột allocation.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup/chuyển | API | Loại |
|---|---|---|---|---|---|---|---|
| Sửa thông tin chung | HRBP | kỳ | Draft | cập nhật tên, 2 khoảng ngày; chuyển sang bước 2 | — | `PATCH /cycles/{id}` (If-Match rowVersion) | A |
| Thêm nhân sự | HRBP | nhân sự Active | Draft | tạo participant; tự gán Eligible/Excluded | CYC-02.M1 | `POST /cycles/{id}/participants` | A |
| Loại trừ nhân sự | HRBP | participant Eligible | Draft + có lý do | Excluded + lý do | CYC-02.M2 | `POST …/participants/{pid}/exclude` | A |
| Xóa khỏi danh sách | HRBP | participant | Draft | xóa hẳn participant | (không hỏi xác nhận) | `DELETE …/participants/{pid}` | A |
| Sửa mẫu phiếu (tiêu chí, trọng số, rubric) | HRBP | mẫu ≠ Self | Draft, tổng trọng số 100% | thay toàn bộ tiêu chí, `Version`+1 | CYC-02.M3 | `PUT /cycles/{id}/templates/{tid}` | A |
| Xem trước phiếu | HRBP, Head | participant Eligible | — | bảng phiếu dự kiến + cảnh báo | — | `GET /cycles/{id}/preview` | A |
| Mở kỳ & sinh phiếu | HRBP | kỳ | Draft; ≥1 Eligible; không còn allocation chưa xác nhận; Head duy nhất không nằm trong danh sách | status → `Open`, snapshot mẫu & participant, sinh toàn bộ `AssessmentTask` | CYC-02.M4 → chuyển `/progress` | `POST /cycles/{id}/open` (Idempotency-Key, If-Match) | A |
| Hủy kỳ | HRBP | Draft/Open | lý do | Cancelled | không có UI | `POST /cycles/{id}/cancel` | B |
| Xóa kỳ | — | — | — | — | không có API | — | — |

Điều kiện xác định nhân sự đủ điều kiện (`CycleService.cs:259-315`, `MinEmployedDays=30`): `Active` và số ngày làm việc trong kỳ quan sát (giao của [ObservationStart, ObservationEnd] với [JoinedOn, ∞)) ≥ 30; ngược lại `Excluded` kèm lý do tự sinh ("đã ngừng hoạt động" hoặc "…dưới ngưỡng tối thiểu 30 ngày"). Bước "Loại trừ" thủ công không có thao tác hoàn tác (chỉ xóa rồi thêm lại).

**Quy tắc sinh phiếu (V2, `ComputeParticipantPlanV2`, `CycleService.cs:1398-1583`)** – ai đánh giá ai, theo từng "đoạn" (segment = phân công dự án × khoảng ngày trong kỳ quan sát × allocation %):
- Member trong dự án → phiếu **PM→Member** (từng PM của dự án giao với đoạn) + phiếu **TL→Member** (từng TL).
- TL trong dự án → phiếu **PM→TL** (PM của dự án).
- PM trong dự án → phiếu **Head→PM** (BU Head được gán dự án trong `ProjectHeadAssignments`).
- Mọi nhân sự → phiếu **Mentor** (cho mỗi quan hệ mentor–mentee giao với kỳ; chủ thể là người hướng dẫn của họ) và 1 phiếu **Self** (trọng số 0).
- Không sinh phiếu cho chính mình (`ev.EmployeeId == evaluateeEmployeeId` bị bỏ).
- Phân công dự án `NeedsAllocationReview` hoặc thiếu %: đánh dấu xung đột, **chặn mở kỳ** (`UNRESOLVED_ALLOCATION_CONFLICTS`).
- Số ngày quy đổi = ngày × allocation% (làm tròn 4 số). Phiếu lưu `ObservedDays`, `AllocationPercent`, `EffectiveEffortDays`, khoảng ngày.
- Phiếu **chia nhỏ theo khoảng thời gian** nếu PM/TL/Mentor thay đổi giữa kỳ (mỗi người đánh giá một giao đoạn riêng).
- Cảnh báo preview = chạy thử bộ chấm với điểm giả 3.0 cho mọi phiếu: nếu vẫn ra "thiếu" thì cảnh báo (tham gia dự án <30% ngày làm việc; độ phủ Performance <70%; độ phủ Mentor <70%).

### 5. Điều hướng
Đến từ CYC-01, CYC-04. Tab "Phiếu đánh giá/Tiến độ/Kết quả" của header disabled khi kỳ Draft (`locked`). Nút "Hủy" ở bước 1 chỉ **quay về `/cycles`** (không hủy kỳ, không hoàn tác thay đổi chưa lưu). Mở kỳ xong → `/cycles/:id/progress`.

### 6. Từng tab/bước
Wizard dùng `<Tabs renderTabBar=empty>` điều khiển bằng `step` state (không URL) – `CycleSetupPage.tsx:163-164`.

**CYC-02.T1 – Thông tin chung** (bước 1, mặc định)
- Trường: Tên (≤150), Thời gian đánh giá (range quan sát), Bắt đầu nộp phiếu, Hạn hoàn thành phiếu, Mẫu đánh giá (chỉ đọc, ví dụ "v1").
- Validate FE: tên bắt buộc/không chỉ khoảng trắng; ngày bắt đầu nộp phải **sau** ngày cuối quan sát; hạn nộp không trước ngày bắt đầu nộp (`HrbpSetup.tsx:167-200`). BE lặp lại + kiểm trùng kỳ quan sát với kỳ khác. Rời bước 1 khi có chỉnh sửa chưa lưu bị chặn ("Vui lòng lưu thay đổi bằng nút Lưu và tiếp tục", `HrbpSetup.tsx:132-134`).
- Kỳ không phải Draft/không phải HRBP: form disabled; nút "Tiếp tục" chỉ chuyển bước.
- Panel phải: tóm tắt "Kỳ đánh giá / Thời gian / Hạn hoàn thành / Phạm vi / Mẫu đánh giá" cập nhật theo form.

**CYC-02.T2 – Phạm vi đánh giá** (bước 2)
- Bảng `DataTable` "Nhân sự tham gia (n)" (`CycleSetupPage.tsx:167-217`): Nhân sự (avatar + tên + cấp bậc) | Điều kiện (badge Đủ ĐK/Loại trừ) | Cảnh báo nguồn / Lý do (lý do loại trừ, hoặc badge cảnh báo preview, hoặc badge "Đủ nguồn đánh giá") | Thao tác (cột chỉ có với HRBP+Draft: icon "Loại trừ" khi Eligible; menu "…" > "Xóa khỏi danh sách"). **Không phân trang** (`pagination={false}`, hiện toàn bộ), có sắp xếp client theo "Nhân sự"/"Điều kiện".
- Nút "Thêm nhân sự" ở tiêu đề bước (chỉ HRBP+Draft). Không có tìm kiếm/lọc trong bảng.

**CYC-02.T3 – Tiêu chí & thang điểm** (bước 3 → tab nội bộ `templates`, nhãn "Biểu mẫu & Trọng số (6)")
- 6 thẻ mẫu: "Biểu mẫu <Nguồn> → <Vai trò> (vN)". Bảng tiêu chí (`DataTable` không phân trang, `CycleSetupPage.tsx:297-330`): Tiêu chí | Thang điểm (xem 1–5 dạng `<details>`) | Trọng số %. Mẫu Self hiển thị "Tự đánh giá dạng tự luận (trọng số 0)".
- Nút "Chỉnh sửa biểu mẫu" (HRBP+Draft, trừ Self).
- Mẫu mặc định (`DefaultTemplates.cs`): PM→Member: delivery 35, timeliness 25, ownership 20, collaboration 20; TL→Member: quality 35, problem_solving 25, independence 20, process 20; PM→TL: technical_leadership 35, technical_quality 25, delivery_unblocking 20, member_development 20; Head→PM: project_delivery 35, risk_client_management 25, resource_management 20, value_ownership 20; Mentor: learning 30, adaptability 20, initiative 20, responsibility_growth 15, feedback_application 15. Dữ liệu Q3 khớp (v1).

**CYC-02.T4 – Mẫu phiếu đánh giá** (bước 4 → tab nội bộ `preview-tasks`, nhãn "Xem trước phiếu (n)")
- Cột: Nhân sự | Nguồn | Vai trò được đánh giá (Chung nếu null) | Người đánh giá | Dự án | Giai đoạn | Allocation / Quy đổi ("60% (55.2d)" hoặc "92d"); nguồn hiển thị bằng badge. Bảng `DataTable` (`CycleSetupPage.tsx:224-259`) phân trang **client**, 20 dòng/trang: thanh "Hiển thị a – b trên N phiếu" + chọn 10/20/50/100 chỉ hiện khi >20 phiếu; sắp xếp client ở mọi cột có dữ liệu (cột "Nguồn đánh giá" xếp theo mã nguồn `PM/TL/…`, không theo nhãn).
- Nhãn bước (“Mẫu phiếu đánh giá”) khác nội dung (danh sách phiếu dự kiến) – xem CYC-OBS-2.1.

**CYC-02.T5 – Xác nhận & kích hoạt** (bước 5, `summary`)
- 4 thẻ (`WorkspaceMetricCard`, `CycleSetupPage.tsx:380-409`): Đủ điều kiện | Cảnh báo thiếu nguồn (mô tả "Thiếu PM, TL, BU Head, Mentor hoặc ngày dự án quy đổi < 30%") | Bị loại trừ | Phiếu dự kiến sinh; bảng mô tả: Kỳ quan sát, Thời gian nộp phiếu, Đủ điều kiện, Loại trừ.
- Chân trang: "Quay lại" + nút "Mở kỳ đánh giá" (chỉ HRBP+Draft; Head/kỳ đã mở **không có nút nào** ở chân trang bước này).

### 7. Popup
**CYC-02.M1 – Thêm nhân sự vào kỳ** (`CycleSetupPage.tsx:432-462`; nút OK "Thêm nhân sự"): multi-select nhân sự Active chưa có trong kỳ ("MÃ — Tên (cấp bậc)"), nút "Chọn tất cả (n)"/"Bỏ chọn". OK disabled khi chưa chọn. BE `AddParticipants`: bỏ qua người đã có; mỗi người được tính Eligible/Excluded theo luật 30 ngày. Chỉ lấy 100 nhân sự đầu.
**CYC-02.M2 – Loại trừ khỏi kỳ** (`:464-478`): 1 trường "Lý do loại trừ" bắt buộc (FE & BE). Ghi audit `CYCLE_EXCLUDE_PARTICIPANT`.
**CYC-02.M3 – Chỉnh sửa biểu mẫu** (`:480-552`): với mỗi tiêu chí: tên (bắt buộc), trọng số % (1–100), 5 ô rubric Mức 1–5 (bắt buộc đủ). Banner tổng trọng số; nút "Lưu biểu mẫu" bị disabled nếu tổng ≠100 hoặc thiếu rubric/tên. BE: mã tiêu chí không đổi/không trùng, 0<weight≤1, rubric đủ 5 mức, tổng =1.0000 (±0.0001), chỉ Draft, không sửa mẫu Self; tăng `Version`; ghi audit. FE không cho thêm/xóa tiêu chí (BE chấp nhận bộ tiêu chí tùy ý).
**CYC-02.M4 – Xác nhận mở kỳ** (`modal.confirm`): "Hệ thống sẽ chốt snapshot cho N nhân sự đủ điều kiện và sinh M phiếu." Gọi open với `idempotencyKey = open-<id>-<timestamp>`. BE trong transaction Serializable: snapshot mẫu (`SnapshotJson`) và participant (`SnapshotJson`, số ngày kỳ vọng, `SegmentsSnapshotJson`), sinh `AssessmentTask` Pending, đặt `Open`. Lỗi có thể: `NO_ELIGIBLE_PARTICIPANTS`, `SOLE_HEAD_INCLUDED` (chỉ có 1 BU Head hoạt động mà Head nằm trong danh sách Eligible → phải loại trừ), `UNRESOLVED_ALLOCATION_CONFLICTS`, `CYCLE_ALREADY_OPEN`. Sau khi mở: thông tin chung, danh sách, mẫu bị khóa (BE từ chối vì không Draft).

### 8. Khác biệt role
| | HRBP + Draft | HRBP + kỳ đã mở | Head |
|---|---|---|---|
| Form bước 1 | sửa được | disabled | disabled |
| Thêm/Loại trừ/Xóa, sửa mẫu | có | không | không |
| Nút Mở kỳ | có | không | không |
| Xem preview/mẫu/participants | có | có | có |

### 9. Quan sát UI/UX
- CYC-OBS-2.1: Nhãn bước 3 "Tiêu chí & thang điểm" hiển thị khối "Biểu mẫu & Trọng số"; nhãn bước 4 "Mẫu phiếu đánh giá" hiển thị "Xem trước phiếu" (`HrbpSetup.tsx:22-28` so với `CycleSetupPage.tsx:163`).
- CYC-OBS-2.2: "Xóa khỏi danh sách" thực thi ngay (không xác nhận) – `CycleSetupPage.tsx:80-89,210` (mục "Xóa khỏi danh sách" `danger` trong menu "…" của `ActionCell`, gọi thẳng `removeMutation`).
- CYC-OBS-2.3: Với kỳ đã mở, bước 2 & 4 vẫn gọi preview "live" → số liệu có thể không phải phiếu thực (xem mục 3).
- CYC-OBS-2.4: Người dùng chọn thêm nhân sự bị giới hạn 100 người đầu.
- CYC-OBS-2.5: Cảnh báo thiếu nguồn không chặn mở kỳ; chỉ allocation-conflict/sole-head/0-eligible mới chặn.
- CYC-OBS-2.6: Nút "Hủy" ở bước 1 chỉ điều hướng, dễ hiểu nhầm là hủy kỳ/hủy thay đổi.
- CYC-OBS-2.7: Bước 5 không có hành động gì cho người không phải HRBP/kỳ không Draft (chỉ "Quay lại").
- CYC-OBS-2.8: Thuật ngữ kỹ thuật lộ ra: "Allocation / Quy đổi", "snapshot", "Eligible" (map thành "Đủ ĐK").

### 10. Chưa xác minh
- Chưa thử thao tác ghi (cấm). Kết quả các lỗi 422 của Open (SOLE_HEAD_INCLUDED…) suy từ code, [E] trên dữ liệu thực.
- Giao diện thực tế (ảnh chờ).

---

## CYC-03 – Theo dõi kỳ (Tổng quan / Phiếu đánh giá / Tiến độ)
**Phân loại**: [A]; thao tác quản lý [D] (HRBP + kỳ `Open`). **Bằng chứng**: `CycleProgressPage.tsx`, `HrbpOverview.tsx`, `HrbpTasks.tsx`, `HrbpProgress.tsx`, `taskProgress.ts`, `CycleService.cs:653-751,1080-1330`.

### 1. Thông tin chung
- Route `/cycles/:id/progress` với query `tab` (`overview` mặc định | `tasks` | `coverage`) và `action` (`late`,`draft`,`remind`,`manage`) – `CycleProgressPage.tsx:23-25`. Chuyển tab đặt lại toàn bộ query (`setParams({tab})`).
- FE guard `people`; BE `GetProgressAsync` HRBP‖Head. Quản lý (`canManageTasks = isHrbp && status==='Open'`, `CycleProgressPage.tsx:103`): thay người, miễn trừ, nhắc nhở, chuyển rà soát.
- Mục đích: theo dõi nộp phiếu của kỳ, xử lý phiếu quá hạn, chốt chuyển rà soát.

### 2. Bố cục
Header CYC-04 → (tab nội dung). Với kỳ `Draft` các tab Phiếu/Tiến độ/Kết quả bị disabled, nhưng URL trực tiếp vẫn tải được (dữ liệu rỗng).

### 3. Phạm vi dữ liệu
- `GET /cycles/{id}/progress` trả: toàn bộ `tasks` của kỳ (mọi người, gồm Self/Waived/Superseded/Expired), `participants` **chỉ Eligible** với số ngày PM/TL/Mentor kỳ vọng/đã nộp, độ phủ, `allSourcesSufficient`, cùng `canStartReview`.
- `canStartReview` = kỳ `Open` AND (hôm nay ≥ hết hạn nộp OR không còn phiếu bắt buộc Pending/Draft) (`CycleService.cs:670-671`).
- FE tính phần "active" = loại Waived & Superseded; **gồm Self và Expired** (`taskProgress.ts:15-17`). "Quá hạn" = status Expired hoặc hôm nay > ngày hạn nộp.
- Q3 thực: 197 phiếu "active" (Mentor 45, Self 48, Head→PM 7, PM→TL 8, PM→Member 41, TL→Member 48), 188 Submitted, 9 Expired (8 Self + 1 Mentor); 0 Waived/Superseded; 6 người `allSourcesSufficient=false`.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem tổng quan/tiến độ/danh sách phiếu | HRBP, Head | kỳ | — | số liệu | CYC-03.M3 xem phiếu | `GET /cycles/{id}/progress` | A |
| Chuyển rà soát | HRBP | kỳ Open | `canStartReview` | các phiếu Pending/Draft → `Expired` (kể cả Self); tính `AssessmentResult` cho mọi participant Eligible; kỳ → `Reviewing`; FE chuyển `/results` | CYC-03.M5 | `POST /cycles/{id}/start-review` | A |
| Thay người đánh giá | HRBP | phiếu ≠ Self, Pending/Draft | kỳ Open, lý do, người mới Active, ≠ người được đánh giá, ≠ người cũ; nếu nguồn Head phải có role BU Head | phiếu cũ → `Superseded`; phiếu mới Pending giữ nguyên ngày/allocation | CYC-03.M1 | `POST /assessment-tasks/{id}/replace` | A |
| Miễn trừ phiếu | HRBP | phiếu Pending/Draft (kể cả Self ở BE) | kỳ Open + lý do | status `Waived`; **không giảm mẫu số** độ phủ | CYC-03.M2 | `POST /assessment-tasks/{id}/waive` | A (FE ẩn với Self) |
| Soạn nhắc nhở | HRBP | các phiếu chưa nộp đang lọc | Open | **chỉ sao chép văn bản** (không gửi thông báo) | CYC-03.M4; Overview có "Sao chép lời nhắc" | (không API) | D |
| Xuất báo cáo | HRBP, Head | danh sách phiếu | kỳ ≠ Draft | tải CSV `<tên kỳ>.csv` (Mã NV, Nhân sự, Vai trò, Người đánh giá, Trạng thái) | — | (client, dùng dữ liệu `/progress`) | A |
| Làm mới tiến độ | HRBP, Head | — | — | refetch | — | `GET …/progress` | A |
| Gửi thông báo/email nhắc | — | — | — | — | không có | — | không tồn tại |

### 5. Điều hướng
Đến từ CYC-01 (link kỳ stage≥1, menu "Tiến độ" → `?tab=coverage`), CYC-02 sau khi mở kỳ, header CYC-04. Đi tới: `/mentoring` và `/projects` (từ các hàng "Công việc cần xử lý"), `/cycles/:id/results` (nút "Xem kết quả", tab Kết quả, sau chuyển rà soát), `/cycles/:id/setup`.

### 6. Từng tab
**CYC-03.T1 – Tổng quan** (`tab=overview`, mặc định; `HrbpOverview.tsx`)
- "Quy trình đánh giá": 5 chặng Chuẩn bị → Thu thập đánh giá → Rà soát → Phê duyệt → Công bố; chặng hiện tại ánh xạ `Draft0, Open1, Reviewing2, Approved4, Published5, Closed5, Cancelled−1` (**không có giá trị 3**: kỳ Approved nhảy thẳng sang "Công bố đang thực hiện"; kỳ Published/Closed coi tất cả chặng hoàn thành). Cancelled: chặng = −1, thẻ "Bước hiện tại" hiện nhãn trạng thái.
- Thẻ "Bước hiện tại": khi Open: mô tả + nút "→ Chuyển rà soát" (HRBP, disabled nếu `!canStartReview`); khi ≥Reviewing: nút "Xem kết quả".
- "Tiến độ hoàn thành": vòng % = Submitted/active; chia theo nguồn PM/TL/Mentor/Self (**không có dòng BU Head** dù có phiếu Head – `HrbpOverview.tsx:13`).
- "Tình trạng nhân sự": biểu đồ cột 3 nhóm (Đã hoàn thành: mọi phiếu active của người đó đã nộp; Đang thực hiện: có phiếu nộp/nháp; Chưa bắt đầu).
- "Thông tin kỳ đánh giá": tổng nhân sự, số phiếu, thời gian thu thập, thời gian quan sát.
- Khi Open (`step===1`, `HrbpOverview.tsx:184-213`): bảng `DataTable` 3 dòng "Công việc cần xử lý" (cột Nội dung | Số lượng | Thao tác – hành động là icon+tooltip "Xem phiếu"/"Xem mentoring"/"Xem dự án", không phân trang/lọc) (Phiếu chưa nộp → tab Phiếu; "Nhân sự thiếu dữ liệu Mentor" → `/mentoring`; "Nhân sự thiếu dữ liệu PM và TL" → `/projects`) + thẻ "Nhắc nhở" (có nút sao chép lời nhắc nếu còn phiếu chưa nộp).
- Mục "Thiếu dữ liệu Mentor" tính `!expectedMentorDays`; trong V2 `expectedMentorDays = eligibleDays` luôn >0 nên **luôn = 0** (Q3 thực: 0, dù 4 người có `uncoveredMentorDays>0`) – [C] về mặt ý nghĩa.
- "Thiếu dữ liệu PM và TL" tính `!expectedPmDays && !expectedTlDays` → gồm cả người ở vai trò PM (vốn được BU Head đánh giá): Q3 thực = 5, trong khi cùng tên chỉ số ở T3 (có xét `expectedHeadEffortDays`) = 0.
- Tìm kiếm/lọc: không có.

**CYC-03.T2 – Phiếu đánh giá** (`tab=tasks`; `HrbpTasks.tsx`)
- Điều kiện: header tab disabled khi Draft/Cancelled.
- Thẻ: vòng tiến độ + 4 chỉ số (Tổng phiếu, Đã hoàn thành, Chưa hoàn thành, Quá hạn).
- Bộ lọc (`FilterBar`, `HrbpTasks.tsx:134-156`): ô tìm "Tìm theo nhân viên, người đánh giá..." (khớp mã/tên NV, tên người đánh giá; không dấu); select "Vai trò đánh giá" (Project Manager/Team Leader/BU Head/Mentor/Tự đánh giá); select "Trạng thái" (mục mặc định "Phiếu được tính" = ẩn Waived/Superseded; Đã hoàn thành, Chưa hoàn thành, Quá hạn, Miễn trừ, Đã thay thế, Đang lưu nháp, và "Có thể thay người" chỉ cho HRBP+Open); select "Dự án" (kèm "Không có dự án"); nút "Đặt lại" (disabled khi chưa lọc); nút "Soạn nhắc nhở (n)" nằm ngay trong thanh lọc (HRBP+Open, disabled khi n=0). Giá trị khởi tạo lấy từ `?action=` (late/draft/remind/manage); với `action=remind` + HRBP+Open thì **popup CYC-03.M4 tự mở ngay khi vào tab** (`HrbpTasks.tsx:65`).
- Bảng `DataTable` (đơn vị "phiếu", `HrbpTasks.tsx:157-206`): Nhân sự được đánh giá (avatar+tên+cấp bậc) | Vai trò đánh giá | Người đánh giá | Dự án ("—" nếu không có) | Trạng thái (badge Đã hoàn thành/Chưa hoàn thành/Quá hạn/Miễn trừ/Đã thay thế) | Ngày gửi | Thao tác: icon "Xem chi tiết" + menu "…" > "Thay người đánh giá"/"Miễn trừ" (HRBP, Open, nguồn ≠ Self, Pending/Draft). Phân trang client 20 dòng/trang (thanh phân trang + chọn 10/20/50/100 hiện khi >20 phiếu; Q3 có 197 phiếu); sắp xếp client ở mọi cột ("Vai trò đánh giá" xếp theo mã nguồn, không theo nhãn). Bộ lọc/trang **không lưu vào URL** (state cục bộ).
- Chi tiết phiếu chỉ là metadata (CYC-03.M3), **không hiển thị điểm/nhận xét**.

**CYC-03.T3 – Tiến độ** (`tab=coverage`; `HrbpProgress.tsx`)
- Khối trên: "Tiến độ tổng thể" (vòng + đã/chưa hoàn thành), "Tiến độ theo vai trò" (PM, TL, BU Head, Mentor, Self – đủ 5 nguồn).
- Sub-tab (`PageTabs` "Chi tiết theo dự án" | "Chi tiết theo nhân sự", `HrbpProgress.tsx:170-177`; state cục bộ, không vào URL; đổi tab xóa tìm/lọc, chọn lại trang 1). Dưới sub-tab là `FilterBar` (ô "Tìm theo tên dự án…/nhân sự…" + select "Trạng thái" Đã hoàn thành/Chưa hoàn thành, ở T3b thêm "Thiếu dữ liệu Mentor"/"Thiếu dữ liệu PM và TL" + "Đặt lại") và bảng `DataTable` (client 20 dòng/trang, thanh phân trang chỉ hiện khi >20 dòng – T3b có ~48 dòng; cột "Tiến độ" là thanh %, "Chưa hoàn thành"/"Tiến độ" có sorter riêng, "—" nếu chưa có phiếu):
  - **CYC-03.T3a "Chi tiết theo dự án"** (mặc định): nhóm theo `projectId` (phiếu không có dự án → "Không gắn dự án"): Dự án | Tổng phiếu | Đã hoàn thành | Chưa hoàn thành | Tiến độ.
  - **CYC-03.T3b "Chi tiết theo nhân sự"**: nhóm theo participant (gồm cả người chưa có phiếu): Nhân sự | cùng cột; mở rộng từng hàng xem "Đủ/Chưa đủ dữ liệu" + PM/TL/Mentor đã nộp/kỳ vọng (ngày). Tìm theo tên **hoặc mã NV**. Bộ lọc "Thiếu dữ liệu PM và TL" ở đây dùng `!expectedPmDays && !expectedTlDays && !expectedHeadEffortDays` (`HrbpProgress.tsx:23-24`).
- Panel phải "Cần xử lý (n)": 4 mục (Phiếu quá hạn → tab Phiếu `action=late`; Thiếu Mentor; Thiếu PM&TL → chuyển sang T3b có lọc; Phiếu đang lưu nháp → tab Phiếu `draft`). "Hành động nhanh": "Soạn nhắc nhở đánh giá" (→ Phiếu, `remind`), "Cập nhật người đánh giá" (→ Phiếu, `manage`) – chỉ HRBP+Open và có phiếu phù hợp; "Cập nhật tiến độ" (refetch) mọi role.

### 7. Popup
- **CYC-03.M1 Thay người đánh giá** (`CycleProgressPage.tsx:147-170`): Select người thay thế (nhân sự Active, tối đa 100 người, loại người được đánh giá & người hiện tại) + Lý do (bắt buộc). BE xem mục 4; ghi audit `TASK_REPLACE_EVALUATOR`. Phiếu mới giữ `ObservedDays/Allocation/EffectiveEffortDays/khoảng ngày` của phiếu cũ; cho phép người thay thế đã đang đánh giá cùng người đó nguồn khác ("kiêm nhiều nguồn" – ghi nhận ở kết quả).
- **CYC-03.M2 Miễn trừ phiếu** (`:172-193`): Cảnh báo "Miễn trừ không giảm mẫu số ngày kỳ vọng và không tự động cho điểm 0"; Lý do bắt buộc; nút "Miễn trừ" (danger).
- **CYC-03.M3 Thông tin phiếu đánh giá** (`HrbpTasks.tsx:207`): Mô tả: Nhân sự, Người đánh giá, Vai trò, Dự án, Giai đoạn, Số ngày, Trạng thái, Hạn nộp, Ngày gửi, Lý do (miễn trừ/thay thế). Chỉ đọc.
- **CYC-03.M4 Soạn nhắc nhở** (`:228`): hiển thị danh sách tên người đánh giá có phiếu chưa nộp trong tập đang lọc + văn bản mẫu "Vui lòng hoàn thành các phiếu còn lại của kỳ X. Hạn nộp dd/mm/yyyy." Cả hai có nút sao chép. Không gửi gì.
- **CYC-03.M5 Chuyển kỳ sang giai đoạn Rà soát?** (confirm): "Các phiếu chưa nộp sẽ được đóng lại và hệ thống sẽ tự động tổng hợp điểm đánh giá ban đầu & phân loại 9-Box."

### 8. Khác biệt role
| | HRBP (Open) | HRBP (kỳ khác) | Head |
|---|---|---|---|
| Xem 3 tab | có | có | có |
| Chuyển rà soát/thay/miễn trừ/nhắc | có | không | không |
| Xuất CSV, làm mới | có | có | có |
| Bộ lọc "Có thể thay người" | có | không | không |

Head vẫn thấy toàn bộ phiếu, người đánh giá, trạng thái của mọi nhân sự (không thấy nội dung điểm).

### 9. Quan sát UI/UX
- CYC-OBS-3.1: Hai "phần trăm hoàn thành" khác nhau cho cùng kỳ (CYC-01 vs T1/T3/T2) vì khác tập phiếu (có/không Self, tính Expired).
- CYC-OBS-3.2: Chỉ số "Thiếu dữ liệu Mentor" luôn 0 ở kỳ V2; "Thiếu dữ liệu PM và TL" ở T1 và T3 định nghĩa khác nhau (T1: 5, T3: 0 trên Q3).
- CYC-OBS-3.3: Tổng quan không có dòng "BU Head" trong tiến độ theo nguồn (vẫn có ở T3).
- CYC-OBS-3.4: "Soạn nhắc nhở" chỉ là sao chép văn bản; không có lịch sử nhắc.
- CYC-OBS-3.5: Quy trình hiển thị 5 chặng nhưng không có chặng "Phê duyệt" thực sự khi Approved (map 4 → bỏ chặng 3).
- CYC-OBS-3.6: Sau khi chuyển rà soát, Self chưa nộp bị `Expired` – người dùng không còn nộp được; người đó vẫn xuất hiện trong thống kê "chưa hoàn thành" (state `late`).
- CYC-OBS-3.7: Sửa/xem chi tiết phiếu ở T2 không cho xem nội dung chấm (HRBP không có quyền xem phản hồi riêng: `canViewPrivateResponse=false` đã kiểm chứng).
- CYC-OBS-3.8: Bộ lọc ở T2 không bám URL (khác CYC-01), chuyển tab mất lọc.
- CYC-OBS-3.9: Không có chức năng thêm phiếu mới cho kỳ đang mở khi phân công dự án/mentor thay đổi sau khi mở (chỉ thay người).
- CYC-OBS-3.10 (mới): Từ "Hành động nhanh" > "Soạn nhắc nhở đánh giá" (`action=remind`) tab Phiếu mở kèm popup M4 ngay, và popup này mở lại mỗi lần vào tab bằng URL đó (state khởi tạo `HrbpTasks.tsx:65`); các bảng T2/T3 sắp xếp client được nhưng bộ lọc/trang/sắp xếp mất khi đổi tab (không bám URL, khác CYC-01).

### 10. Chưa xác minh
- Hành vi thực của "Chuyển rà soát", Thay người, Miễn trừ trên dữ liệu thực (không có kỳ Open; cấm ghi) – mô tả từ code [E].
- Hiển thị khi có phiếu `Waived`/`Superseded` (Q3 không có).

---

## CYC-04 – Thanh tiêu đề kỳ & tab điều hướng (`HrbpCycleHeader`)
**Phân loại**: [A]. **Bằng chứng**: `HrbpCycleHeader.tsx:20-128`, `exportCycle.ts`.
- Dùng ở CYC-02, CYC-03, RES-01 (cả 2 chế độ), RES-02. Gọi thêm `GET /cycles/{id}` (để lấy các phiên bản mẫu "vN").
- Nội dung: nút "Danh sách kỳ" + breadcrumb (khôi phục bộ lọc nhờ `resolveListBackPath('/cycles')`), tên kỳ + nhãn ("Đang thu thập" khi Open, ngược lại tên trạng thái), thời gian quan sát, `eligibleCount` nhân sự, "Mẫu đánh giá vN".
- Nút: "Xem thiết lập" (đi `/setup`; trên trang setup đổi thành "Chỉnh sửa" nếu HRBP+Draft – cuộn về trường tên), "Xuất báo cáo" (disabled khi Draft/Cancelled; mặc định xuất CSV phiếu của kỳ – trên RES-02 thay bằng xuất kết quả; không chuẩn hóa định dạng cho Excel ngoài BOM UTF-8 và chống công thức `=+-@`).
- Tab: Tổng quan (`progress?tab=overview`), Thiết lập (`/setup`), Phiếu đánh giá, Tiến độ (disabled khi Draft/Cancelled), Kết quả (`/results`, disabled khi Draft/Cancelled → **Open cũng bật**, dẫn tới trang kết quả rỗng).
- Quan sát CYC-OBS-4.1: tab "Kết quả" bật cho kỳ Open dù chưa có kết quả; CYC-OBS-4.2: "Xuất báo cáo" cùng một nút nhưng xuất nội dung khác nhau tuỳ màn (phiếu vs kết quả) mà không đổi nhãn.
