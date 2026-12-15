# RES – Kết quả đánh giá, rà soát/phê duyệt/công bố, 9-Box (AS-IS)

> Đối chiếu lại với code lúc 09:28 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

> Phạm vi: `frontend/src/features/results/*`, `features/employees/EmployeeTrackingView.tsx` (nơi thật sự hiển thị chi tiết kết quả), `shared/components/PersonalNineBoxMatrix.tsx`, `features/cycles/exportCycle.ts`; BE `ResultsController`, `ResultService`, `ScoringCalculator`, `EmployeeService.GetTrackingAsync`, `DefaultTemplates.BoxDefinitions`. Dữ liệu thực (GET): kỳ Q3/2026 (`Closed`, 48 kết quả Approved, 6 Thiếu dữ liệu, 2 đã hiệu chỉnh) và Q1, Q2; Q4 `Draft` (0 kết quả). Tài khoản: `hrbp1`, `head1`, `hoaian`, `quangminh`, `ducanh`, `sysadmin`.
> Không có kỳ `Reviewing`/`Approved`/`Published` tại thời điểm khảo sát ⇒ các thao tác rà soát/phê duyệt/công bố mô tả từ code, không quan sát được trên dữ liệu [E].
> Nhiều file đang có thay đổi chưa commit ("list-redesign": `HrbpResults`, `HeadCycleReview`, `EmployeeTrackingView` đổi sang bộ `shared/list` – `DataTable/FilterBar/StatusBadge/ActionCell`; `WorkspaceTable` nay chỉ còn là alias của `DataTable`); số dòng theo working tree lúc đối chiếu lại (09:28; `HeadCycleReview.tsx` sửa lúc 09:02, `head-cycle-review.css` 09:04). `NineBoxPage.tsx`, `HeadNineBox.tsx`, `ResultReviewPage.tsx`, `MyResultsPage.tsx`, `PersonalNineBoxMatrix.tsx` và toàn bộ BE kết quả **không đổi** so với bản commit. Nghiệp vụ (mục 0, 0b) không đổi.
> Hành vi chung của `DataTable` (ghim cột đầu/cột Thao tác, sắp xếp client ở mọi cột có `dataIndex`, hành động chính dạng icon + tooltip, thanh phân trang "Hiển thị a – b trên N") xem đầu `CYC.md`.

## Mục lục màn

| Mã | Màn | Route | File | Role (FE guard / BE) |
|---|---|---|---|---|
| RES-01 | Trang kết quả kỳ (khung: nút hành động kỳ + 2 chế độ) | `/cycles/:id/results[?view=review]` | `CycleResultsPage.tsx` | `people` / BE `GET /cycles/{id}/results` HRBP‖Head |
| RES-02 | Tổng hợp kết quả (chế độ mặc định của RES-01) | (cùng route) | `HrbpResults.tsx`, `resultBands.ts` | HRBP, Head |
| RES-03 | Rà soát & phê duyệt (chế độ `?view=review`, chỉ Head + kỳ Reviewing) | `/cycles/:id/results?view=review` | `HeadCycleReview.tsx`, `headReviewUtils.ts` | Head |
| RES-04 | Chi tiết kết quả cá nhân (panel dùng chung: điểm, 9-Box, breakdown, calibration, nhận xét/phê duyệt) | (nhúng trong RES-03/05/06/EMP/HIS) | `EmployeeTrackingView.tsx` (`CycleResultSection`), `HeadReviewDetail.tsx` | tuỳ nơi nhúng |
| RES-05 | Chi tiết kết quả đánh giá một nhân sự | `/results/:id/review` | `ResultReviewPage.tsx` | `people` / BE `GET /results/{id}` HRBP‖Head |
| RES-06 | Kết quả cá nhân của tôi | `/my/results[?cycleId&tab]` | `MyResultsPage.tsx` (→ `EmployeeTrackingView`) | mọi user (không guard) |
| RES-07 | Ma trận 9-Box của kỳ | `/cycles/:id/nine-box` | `NineBoxPage.tsx`, `HeadNineBox.tsx` | `people` / BE HRBP‖Head |
| RES-08 | Ma trận 9-Box cá nhân (thành phần) | — | `PersonalNineBoxMatrix.tsx` | nhúng trong RES-04 |

Tab/popup nằm trong mục 6/7 của từng màn.

---

## 0. Quy tắc nghiệp vụ tính kết quả (BE, áp dụng cho kỳ `ScoringVersion=2` – tất cả kỳ hiện có)
(`CycleService.StartReviewAsync` + `ScoringCalculator.ComputeParticipantV2`, `ScoringCalculator.cs:150-400`)
1. **Thời điểm tính**: khi HRBP bấm "Chuyển rà soát" (`start-review`): các phiếu Pending/Draft → `Expired`, rồi tạo **một `AssessmentResult` cho mỗi participant `Eligible`** (người Excluded không có kết quả). Không có tính lại sau đó (calibration chỉ ghi đè `Final*`).
2. **Điểm phiếu** = Σ(điểm tiêu chí × trọng số), làm tròn 4 chữ số. Self (trọng số 0) **không** tham gia tính.
3. **Performance** (trục hiệu suất) tính theo từng "đoạn dự án" (dự án × vai trò × khoảng ngày × allocation), trọng số là **ngày quy đổi** (ngày × allocation%):
   - Đoạn vai **Member**: điểm = trung bình (PM + TL) trên **phần ngày PM và TL cùng đã chấm (giao khoảng ngày)**; đoạn đủ điều kiện khi phần giao ≥ 70% ngày quy đổi kỳ vọng của đoạn.
   - Đoạn vai **TL**: điểm = điểm PM (độ phủ PM ≥70%).
   - Đoạn vai **PM**: điểm = điểm BU Head (độ phủ Head ≥70%).
   - Performance chung = trung bình có trọng số (ngày quy đổi hợp lệ) của các đoạn đủ điều kiện.
4. **Potential** = điểm Mentor (trung bình theo số ngày) trên các phiếu Mentor đã nộp; cần độ phủ ngày ≥ 70% số ngày làm việc trong kỳ.
5. **Đủ dữ liệu** (`IsSufficient`) khi đồng thời: (a) tổng ngày quy đổi dự án / số ngày làm việc ≥ **30%** (chống "bench"); (b) độ phủ Performance (ngày hợp lệ / ngày kỳ vọng) ≥ **70%**; (c) độ phủ Mentor ≥ **70%**. Ngược lại `Status=InsufficientData`, lý do `INSUFFICIENT_PROJECT_PARTICIPATION` / `INSUFFICIENT_PERFORMANCE_COVERAGE` / `INSUFFICIENT_MENTOR_COVERAGE`; **không có điểm, không có ô 9-Box**.
6. **9-Box**: mức mỗi trục: `<2.5` Thấp(0), `2.5–<3.75` Trung bình(1), `≥3.75` Cao(2); `box = mức(Potential)×3 + mức(Performance) + 1` (1..9). Ô 1 = Thấp/Thấp, ô 9 = Cao/Cao.
7. **Raw vs Final**: lúc tính `Final* = Raw*`. Head có thể **calibrate** (ghi đè Final Performance/Potential, tính lại box) – chỉ khi kỳ `Reviewing`.
8. Người đánh giá kiêm nhiều nguồn (cùng người vừa PM vừa Mentor…) được **nhận diện và hiển thị** (`multiSourceEvaluators`) nhưng điểm không bị loại/giảm trọng số.
9. Waive **không** giảm mẫu số; phiếu bị thay người (`Superseded`) không tính; phiếu `Expired` không có điểm → giảm độ phủ.
10. Trọng số giữa các nguồn không cố định theo % (không có "PM 40% / TL 40% / …"): chỉ có (PM+TL)/2 trong đoạn Member và quy tắc ở trên.
- Dữ liệu Q3: 48 kết quả: 6 `InsufficientData` (5 do Mentor <70%, 1 do tham gia dự án <30%); phân bố box (đã phân loại 42): ô1=2, ô3=1, ô4=1, ô5=27, ô6=2, ô7=1, ô8=4, ô9=4; 2 kết quả đã calibrate (ví dụ Nguyễn Đức Anh: raw 3.8/2.9 ô6 → final 3.8/4.1 ô9).

## 0b. Vòng đời trạng thái (kỳ và kết quả) – ai làm ở đâu
| Bước | Trạng thái kỳ | Ai | Màn / nút | API | Ghi chú |
|---|---|---|---|---|---|
| Chuyển rà soát | Open → Reviewing | HRBP | CYC-03.T1 "→ Chuyển rà soát" | `POST /cycles/{id}/start-review` | cần hết hạn nộp hoặc không còn phiếu Pending/Draft bắt buộc; tính điểm |
| Hiệu chỉnh | Reviewing | **Head** (không phải HRBP) | RES-04 form "Hiệu chỉnh (Calibration)" | `POST /results/{id}/calibrate` | điểm 1–5, lý do 20–2000 ký tự, không với kết quả của chính mình / thiếu dữ liệu / đã Approved |
| Nhận xét tổng hợp | Reviewing | Head | RES-04 "Lưu nhận xét" | `POST /results/{id}/review` | 10–2000 ký tự → result `Reviewed` |
| Phê duyệt từng kết quả | Reviewing | Head | RES-04 "Phê duyệt kết quả" hoặc RES-03 chọn nhiều + "Phê duyệt" | `POST /results/{id}/approve` | cần nhận xét ≥10 ký tự; ghi snapshot JSON; khóa; không duyệt kết quả của chính mình |
| Phê duyệt toàn kỳ | Reviewing → Approved | Head | RES-01 "Phê duyệt toàn kỳ" | `POST /cycles/{id}/approve` | mọi participant Eligible phải `Approved` |
| Công bố | Approved → Published | HRBP | RES-01 "Công bố kết quả" | `POST /cycles/{id}/publish` | gán `PublishedAt` |
| Đóng kỳ | Published → Closed | HRBP | RES-01 "Đóng kỳ đánh giá" | `POST /cycles/{id}/close` | IDP độc lập vẫn tiếp tục |
| Hủy kỳ | Draft/Open → Cancelled | HRBP | (không có UI) | `POST /cycles/{id}/cancel` | [B] |

**Khi nào nhân sự thấy kết quả của mình?** Chỉ khi kỳ ở `Published` hoặc `Closed` (`EmployeeService.GetTrackingAsync:240-256`, `ResultService.GetMyPublishedResultsAsync`). `Reviewing`/`Approved` thì không thấy (kể cả BU Head/HRBP xem kết quả của chính mình: `canSeeUnpublished = (isHead||isHrbp) && !isOwn`). Đã xác minh: `hoaian` thấy Q1,Q2,Q3 (đều Closed); API `/me/results` trả cùng tập.

---

## RES-01 – Trang kết quả kỳ (khung)
**Phân loại**: [A]. **Bằng chứng**: `CycleResultsPage.tsx:13-179`, `App.tsx:100-106`.

### 1. Thông tin chung
Route `/cycles/:id/results` (+ `?view=review`). Đến từ: CYC-01 (menu "Tổng hợp kết quả", stage≥2), CYC-04 tab "Kết quả", Sidebar Head ("Rà soát & phê duyệt" → kỳ đã-có-điểm gần nhất), RES-05 breadcrumb, RES-07. Tải: `GET /cycles/{id}` + `GET /cycles/{id}/results`.

### 2–3. Bố cục và dữ liệu
- Container chọn chế độ: nếu **Head và kỳ Reviewing và `?view=review`** → RES-03 (kèm header CYC-04 + nút "Tổng hợp kết quả" + `cycleActions`); ngược lại RES-02 (kèm các nút hành động của kỳ trong chân trang).
- Nút hành động kỳ (`cycleActions`, `CycleResultsPage.tsx:83-131`):
  | Nút | Hiện khi | Điều kiện bật | Xác nhận |
  |---|---|---|---|
  | Phê duyệt toàn kỳ | Head & Reviewing | `allApproved` (mọi dòng kết quả `Approved`, danh sách không rỗng) | "Sau khi phê duyệt, toàn bộ kết quả sẽ khóa và sẵn sàng để HRBP công bố." |
  | Công bố kết quả | HRBP & Approved | luôn | "Nhân sự sẽ có thể xem kết quả chính thức, phân loại 9-Box và nhận xét tổng hợp của mình." |
  | Đóng kỳ đánh giá | HRBP & Published | luôn | "Kỳ sẽ chuyển sang Đã kết thúc. Các kế hoạch phát triển vẫn tiếp tục hoạt động độc lập." |
- Role kép (HRBP và Head cùng lúc) thấy cả hai nhóm nút nếu trạng thái phù hợp. SysAdmin không vào được (guard).
- Phạm vi: toàn bộ kết quả của kỳ (BE `ListCycleResultsAsync`: HRBP‖Head, không lọc BU, **không loại kết quả của chính người xem**).

### 4. Chức năng (chuyển sang bảng 0b)
Nút kỳ: `approve`, `publish`, `close` đều `POST /cycles/{id}/{action}` với `If-Match` = rowVersion kỳ.

### 9. Quan sát
- RES-OBS-1: Sau Approved nút "Công bố" nằm ở chân trang/popover tuỳ chế độ; trong RES-02 còn có một nút "Công bố kết quả" **disabled** hiển thị cho cả Head khi kỳ Open/Reviewing (tooltip "Cần phê duyệt kỳ trước khi công bố") – Head không công bố được.
- RES-OBS-2: Chỉ Head phê duyệt toàn kỳ, chỉ HRBP công bố; nếu một người có cả hai quyền thì thấy hai nút (không có kiểm tra tách quyền).
- RES-OBS-3: Cuối quy trình (Closed) không còn hành động nào; không có "mở lại".
- RES-OBS-4: Kỳ có `Open` vẫn vào được trang này qua tab "Kết quả" và hiện danh sách "Chưa có kết quả".

---

## RES-02 – Tổng hợp kết quả (HRBP + Head)
**Phân loại**: [A]. **Bằng chứng**: `HrbpResults.tsx:35-302`, `resultBands.ts`, `HrbpCycleHeader.tsx`, `ResultService.cs:40-79`.

### 1. Thông tin chung
Chế độ mặc định của RES-01, cho HRBP và Head. Mục đích: xem phân bố điểm hiệu suất của kỳ, so với kỳ trước, mở chi tiết từng người, xuất CSV, thực hiện hành động kỳ.

### 2. Bố cục
Header CYC-04 (nút "Xuất báo cáo" = xuất kết quả của danh sách đang lọc). Ba thẻ: "Kết quả tổng quan" (điểm Performance trung bình /5.00, so kỳ trước ▲▼, tổng Nhân sự, Có kết quả, Chưa có kết quả, Tỷ lệ hoàn thành), "Phân bố kết quả đánh giá" (donut 4 hạng), "Top kết quả" (3 liên kết: số người Xuất sắc/Tốt/Cần cải thiện → đặt lọc "Xếp loại"). Thanh lọc (`FilterBar`, `HrbpResults.tsx:229-242`): ô tìm "Tìm theo nhân viên, chức danh, dự án..." (khớp mã, tên, chức danh, dự án; không dấu); select "Xếp loại" (Xuất sắc/Tốt/Đạt/Cần cải thiện + "Chưa có kết quả"); "Dự án"; "Chức danh"; nút "Đặt lại" (disabled khi chưa lọc). Bảng `DataTable`. Chân trang (`<footer>`, `:286-298`) nằm **dưới bảng**: nút "Xem biểu đồ 9-Box" (bật khi có ≥1 kết quả; **đã chuyển từ thanh lọc xuống chân trang**), nút "Công bố kết quả" (disabled, chỉ khi kỳ Open/Reviewing) + nút hành động (xem RES-01). Hai cảnh báo vàng "Không tải được dự án."/"Không tải được điểm kỳ trước." kèm "Thử lại" khi query phụ lỗi.

### 3. Phạm vi dữ liệu
- Hàng = **mọi participant Eligible** của kỳ (từ `GET /cycles/{id}`), ghép với kết quả theo `employeeId`; sắp theo điểm giảm dần (người chưa có điểm cuối).
- Dự án của từng người lấy từ **phiếu của kỳ** (`GET /cycles/{id}/progress`, bỏ `Superseded`) – tức là dự án mà người đó là người *được đánh giá*; không phải toàn bộ dự án đang tham gia.
- "Kỳ trước" = `previousPublishedCycleId` (BE: kỳ có `ObservationStart` nhỏ hơn gần nhất và đã `Published/Closed`), điểm so sánh = `finalPerformance` kỳ trước (`GET /cycles/{prev}/results`).
- Hạng hiển thị (FE, `resultBands.ts`): **Xuất sắc ≥4.50; Tốt 4.00–4.49; Đạt 3.00–3.99; Cần cải thiện <3.00** – tính CHỈ trên `finalPerformance`, **khác** ngưỡng 9-Box (2.5/3.75) và không có ở BE.
- Người `InsufficientData` (không có `finalPerformance`) hiện "Chưa có kết quả" nhưng vẫn có nút xem chi tiết.
- Cột bảng (`:249-284`): Nhân sự (avatar + tên, dòng phụ = chức danh; **không còn cột "#" và cột "Chức danh" riêng**) | Dự án (nối bằng dấu phẩy, "—" nếu không có) | Điểm hiệu suất | Xếp loại (badge: Xuất sắc xanh lá, Tốt xanh dương, Đạt vàng, Cần cải thiện đỏ, "Chưa có kết quả" xám) | So với kỳ trước (▲/▼/—) | Thao tác (icon "Xem chi tiết" → RES-05, disabled nếu chưa có kết quả). **Không có cột Potential, ô 9-Box, trạng thái phê duyệt, người duyệt.**
- Phân trang **client** bằng `DataTable` (mặc định 20 dòng/trang; bảng không nằm trong `ListLayout` nên thanh phân trang với chọn 10/20/50/100 chỉ hiện khi >20 dòng – Q3 có ~48 dòng nên có). Sắp xếp client: "Nhân sự" (theo tên), "Điểm hiệu suất", "Xếp loại" (theo chỉ số hạng 0–3, -1 = chưa có kết quả), "So với kỳ trước" (sorter riêng). Thứ tự mặc định vẫn theo điểm giảm dần. Bản trước khi redesign dùng 8/16/32/64 mặc định 8.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|---|
| Xem tổng hợp, lọc, tìm | HRBP, Head | kỳ | — | thống kê + bảng | `GET /cycles/{id}`, `/progress`, `/results`, `/cycles/{prev}/results` | A |
| Xuất CSV kết quả | HRBP, Head | danh sách đang lọc | kỳ ≠ Draft/Cancelled | file `<kỳ> - Kết quả.csv` (Mã NV, Nhân viên, Chức danh, Dự án, Điểm hiệu suất, Xếp loại, Điểm kỳ trước) – BOM UTF-8, chống công thức | client | A |
| Mở chi tiết | HRBP, Head | 1 kết quả | có kết quả | → RES-05 | — | A |
| Mở 9-Box | HRBP, Head | kỳ | có kết quả (nút ở chân trang) | → RES-07 | — | A |
| Rà soát từng kết quả | Head | kỳ Reviewing | — | → `?view=review` (RES-03) | — | A |
| Phê duyệt toàn kỳ / Công bố / Đóng kỳ | Head / HRBP / HRBP | kỳ | xem RES-01 | đổi trạng thái kỳ | `POST /cycles/{id}/{approve,publish,close}` | A |

### 5–8
Chi tiết → RES-05; 9-Box → RES-07; không có tab. Khác biệt role: HRBP thấy nút Công bố/Đóng; Head thấy nút Rà soát/Phê duyệt toàn kỳ; nội dung bảng giống nhau.

### 9. Quan sát
- RES-OBS-5: Hai thang xếp loại cho cùng điểm (4 hạng 4.5/4.0/3.0 trên Performance vs 3 mức 2.5/3.75 của 9-Box). Ví dụ 3.8 → "Đạt" nhưng Performance mức "Cao" trong 9-Box.
- RES-OBS-6: Bảng không hiển thị Potential/Box/trạng thái duyệt dù đây là màn "Tổng hợp"; muốn biết ai đã được duyệt phải vào RES-03.
- RES-OBS-7: "Top kết quả" bỏ hạng "Đạt" (chỉ chỉ số 0,1,3), nhãn "xếp loại" lặp.
- RES-OBS-8: Cột "Dự án" của kết quả dựa trên phiếu đánh giá, không phải phân công hiện tại.
- RES-OBS-9: Xuất CSV gồm cột "Xếp loại" 4 hạng chỉ có trong FE, không có ở BE/báo cáo khác.
- RES-OBS-30 (mới): Chức danh bị gộp thành dòng phụ dưới tên (vẫn lọc/tìm được) nên không sắp xếp theo chức danh được; nút "Xem biểu đồ 9-Box" nằm ở chân trang dưới bảng 20–48 dòng nên phải cuộn mới thấy (trước đây ở thanh lọc).

### 10. Chưa xác minh
Không quan sát được khi kỳ Reviewing/Approved/Published (không có dữ liệu).

---

## RES-03 – Rà soát & phê duyệt (Head, kỳ `Reviewing`)
**Phân loại**: [D] (chỉ Head + kỳ Reviewing + `?view=review`); thành phần `!embedded` của file này là mã không dùng [B]. **Bằng chứng**: `HeadCycleReview.tsx:32-392` (component 91-392), `headReviewUtils.ts`, `CycleResultsPage.tsx:133-179`.

### 1. Thông tin chung
Vào bằng nút "Rà soát từng kết quả" (RES-02) hoặc URL `?view=review`. FE guard: Head & `status==='Reviewing'` (nếu không thì tự rơi về RES-02). BE kiểm quyền ở từng thao tác (`HEAD_REQUIRED`). Sidebar Head "Rà soát & phê duyệt" trỏ về `/cycles/{id}/results` (không kèm `view=review` → vào RES-02).

### 2. Bố cục
Header CYC-04; hàng nút "Tổng hợp kết quả" + `cycleActions` (Phê duyệt toàn kỳ…); 3 tab (`Tabs` antd, nhãn kèm số lượng); lưới 2 cột (`head-review-grid`): trái = thẻ danh sách (`FilterBar` chỉ có ô tìm "Tìm theo tên, mã NV..." + select "Cấp bậc" – **không có nút "Đặt lại"**; bảng `DataTable` có cột checkbox (chỉ khi `canReview`) | Nhân sự (avatar + tên + cấp bậc) | Perf. | Pot. | Box (chip màu số ô, "—" nếu null) | Trạng thái (badge); thanh phân trang trong bảng 10/20/50/100 mặc định 10; chân trang thẻ: "Đã chọn: n", "Yêu cầu bổ sung" (disabled), "Phê duyệt", "Xuất danh sách"); phải = chi tiết người đang chọn (RES-04). Bấm dòng để chọn xem (dòng đầu của trang được chọn mặc định). Màu badge: Đã phê duyệt xanh lá, Thiếu dữ liệu đỏ, Đã hiệu chỉnh/Đã rà soát xanh dương, Cần rà soát vàng.

### 3. Phạm vi dữ liệu
Danh sách = toàn bộ `ResultSummaryDto` của kỳ, **gồm cả kết quả của chính Head** (hàng không có quyền sửa/duyệt do BE chặn; panel phải cho Head xem chính mình là chỉ đọc vì `isOwn`). Phân nhóm tab:
- **RES-03.T1 "Danh sách rà soát (n)"** (mặc định): chưa `Approved` và **chưa có calibration** (kể cả đã `Reviewed`).
- **RES-03.T2 "Đã hiệu chỉnh (n)"**: chưa Approved và `hasCalibration`.
- **RES-03.T3 "Đã phê duyệt (n)"**: `Approved`.
Tìm/lọc dùng chung giữa 3 tab (state chung); chuyển tab đặt lại trang & bỏ chọn. Nhãn trạng thái: Approved → "Đã phê duyệt"; thiếu dữ liệu → "Thiếu dữ liệu" (ghi đè cả "Đã rà soát"); có calibration → "Đã hiệu chỉnh"; Reviewed → "Đã rà soát"; còn lại "Cần rà soát". Sau khi calibrate xong, giao diện tự nhảy sang tab "Đã hiệu chỉnh" và tập trung vào dòng đó.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | API | Loại |
|---|---|---|---|---|---|---|
| Xem/chọn dòng, xem chi tiết | Head | kết quả | — | panel phải RES-04 | `GET /employees/{id}/tracking?cycleId=` | A |
| Hiệu chỉnh (calibration) | Head | kết quả không phải của mình, có đủ dữ liệu, chưa Approved | kỳ Reviewing | `FinalPerformance/FinalPotential/FinalBox` đổi + log | `POST /results/{id}/calibrate` | A |
| Lưu nhận xét tổng hợp | Head | kết quả (không phải của mình, chưa Approved) | 10–2000 ký tự | `Reviewed` | `POST /results/{id}/review` | A |
| Phê duyệt 1 kết quả | Head | như trên | cần nhận xét ≥10 ký tự đã lưu | `Approved`, khóa, snapshot | `POST /results/{id}/approve` | A |
| Phê duyệt hàng loạt | Head | các dòng đã chọn | tất cả dòng chọn phải thỏa `canApprove` (Reviewing, chưa Approved, không phải mình, có nhận xét ≥10) | gọi **tuần tự** từng approve; báo "Đã phê duyệt n" và "m chưa được phê duyệt" | `POST /results/{id}/approve` x N | A |
| Yêu cầu bổ sung | — | — | — | nút disabled, tooltip "Hệ thống chưa hỗ trợ yêu cầu bổ sung trong kỳ đang rà soát" | — | **C** |
| Xuất danh sách | Head | dòng chọn (hoặc danh sách lọc) | có dòng | CSV `danh-sach-ra-soat.csv` (Mã, Họ tên, Cấp bậc, Performance, Potential, Box, Trạng thái) | client | A |
| Phê duyệt toàn kỳ | Head | kỳ | tất cả đã Approved | kỳ → Approved | xem RES-01 | A |

### 7. Popup
**RES-03.M1** "Phê duyệt n kết quả?" (confirm: "Các kết quả phê duyệt thành công sẽ được khóa."). Các form calibrate/review nằm trong RES-04.

### 8. Khác biệt role
Chỉ Head vào chế độ này. HRBP không có màn rà soát; HRBP chỉ xem RES-02/RES-05.

### 9. Quan sát
- RES-OBS-10: Đối với Head, kết quả của chính họ nằm trong danh sách nhưng không thao tác được (không báo lý do trên danh sách; checkbox vẫn bật, nút "Phê duyệt" bị tắt do `canApprove`).
- RES-OBS-11: Kết quả thiếu dữ liệu đã được Head viết nhận xét (status Reviewed) nhưng chưa duyệt vẫn chỉ hiện nhãn "Thiếu dữ liệu" (nhãn Approved mới được ưu tiên cao hơn), nên không phân biệt được đã rà soát hay chưa.
- RES-OBS-12: Không có bước đảo/hủy phê duyệt hay mở lại kết quả sau khi Approved.
- RES-OBS-13: Phê duyệt hàng loạt là chuỗi request riêng lẻ (có thể xong một phần).
- RES-OBS-14: Tab "Đã hiệu chỉnh" gộp theo `hasCalibration`, nên kết quả đã hiệu chỉnh + đã duyệt chỉ ở tab "Đã phê duyệt".
- RES-OBS-31 (mới): Danh sách phân trang bằng cách cắt mảng ở FE (`filtered.slice`, `HeadCycleReview.tsx:131-132`) rồi mới đưa vào `DataTable`; bấm tiêu đề cột để sắp xếp chỉ xếp lại các dòng của trang đang xem (cột checkbox và Trạng thái `sorter:false`). Gợi ý rỗng "Thử đổi từ khóa hoặc bấm \"Đặt lại\"" xuất hiện dù thanh lọc ở màn này **không có** nút "Đặt lại" (`:269` so với `:246-259`).

### 10. Chưa xác minh
Chưa chạy được trên dữ liệu thật (không có kỳ Reviewing); toàn bộ mô tả từ code.

---

## RES-04 – Chi tiết kết quả cá nhân (panel dùng chung)
**Phân loại**: [A]. **Bằng chứng**: `EmployeeTrackingView.tsx` (`EmployeeTrackingView` 41-585, `CycleResultSection` 587-944, `EvaluatorFormCard` 946-), `ResultService.BuildResultDetailDto` (`ResultService.cs:130-263`), `EmployeeService.GetTrackingAsync` (`EmployeeService.cs:211-346`).

Panel này **không phải trang riêng**: là tab "Kết quả đánh giá" của khung "Theo dõi nhân sự" (5 tab: Thông tin nhân viên, Kết quả đánh giá, Lịch sử năng lực, Phát triển cá nhân, Dự án & Mentoring), nhúng ở RES-03 (bên phải), RES-05, RES-06, `/employees/:id` (EMP) và `/my/history` (HIS). Dữ liệu: `GET /employees/{id}/tracking?cycleId=` (một lần cho cả 5 tab). Sau redesign, các bảng trong panel (Lịch sử năng lực, IDP, Goals, Dự án, Mentoring, "Chi tiết theo Dự án, Vai trò & Giai đoạn" `EmployeeTrackingView.tsx:785`) là `DataTable` (huy hiệu `StatusBadge`, ngày `DateCell`, tiến độ `ProgressCell`; sắp xếp client theo cột); chỉ đổi hiển thị, nội dung/quyền không đổi.

### 3. Phạm vi/quyền (BE) – ai thấy gì
| Người xem | Truy cập tracking | Kỳ thấy được | Nội dung kết quả |
|---|---|---|---|
| Chính nhân sự | có | chỉ `Published`/`Closed` | điểm Final (Performance/Potential), ô 9-Box + tên ô, nhận xét tổng hợp (hoặc mô tả ô nếu chưa có), gợi ý IDP, độ phủ/ngày quy đổi theo đoạn dự án **không có điểm PM/TL/Head**, link IDP; KHÔNG thấy điểm thô (raw), điểm từng nguồn, breakdown người chấm, lịch sử calibration |
| HRBP / Head (xem người khác) | có | `Reviewing`, `Approved`, `Published`, `Closed` | **toàn bộ**: điểm từng nguồn + độ phủ, raw/final, breakdown theo từng phiếu (người chấm, điểm từng tiêu chí, nhận xét, link minh chứng), bảng đoạn dự án có điểm PM/TL/Head, lịch sử calibration, cảnh báo người kiêm nhiều nguồn. *(Chú thích mã nguồn ghi "HRBP chỉ thấy cấu trúc đã làm sạch" nhưng code `canViewPrivate = (isHead‖isHrbp) && !isOwn` cho cả HRBP xem đầy đủ — đã xác minh `hrbp1` nhận `canViewPrivateDetails=true`, 3 phiếu breakdown, điểm Head.)* |
| HRBP / Head xem chính mình | có | chỉ Published/Closed | như nhân sự |
| Mentor hiện tại của nhân sự (quan hệ còn hiệu lực hôm nay) | có (BE) | chỉ Published/Closed | như nhân sự nhưng không có bảng đoạn dự án; UI: qua `/employees/:id` (EMP) [E] |
| Người khác | 403 | — | — |

Quyền thao tác: `canReviewOrApprove = Head && !own && kỳ Reviewing && kết quả chưa Approved`; `canCalibrate = canReviewOrApprove && có raw box`.

### 6. Nội dung (theo thứ tự) – tab "Kết quả đánh giá"
1. Bộ chọn "Kỳ đánh giá" (chỉ các kỳ có kết quả thấy được) + tag trạng thái kết quả (Chờ rà soát/Thiếu dữ liệu/Đã rà soát/Đã phê duyệt) + link "Xem IDP liên kết".
2. Cảnh báo "Nhận diện người đánh giá kiêm nhiều nguồn" (chỉ người xem có quyền xem riêng).
3. Cảnh báo "Chưa đủ dữ liệu để tính điểm & phân loại 9-Box" + danh sách lý do (mọi người xem, kể cả nhân sự – lý do là câu có số ngày).
4. Thẻ "Kết quả tổng hợp": tag "Đã hiệu chỉnh"; 3 ô Hiệu suất /5.0, Tiềm năng /5.0, Phân loại 9-Box ("Ô n — tên", "Gốc: p/q (Ô r)" khi có raw); (quyền riêng) pills PM/TL/Mentor/BU Head điểm + độ phủ %, "Độ phủ Perf/Dự án"; "Nhận xét tổng hợp"; "Gợi ý phát triển (IDP)".
5. Thẻ "Ma trận 9-Box (3×3)" (RES-08), có xem trước ô mới khi nhập calibration.
6. Bảng "Chi tiết theo Dự án, Vai trò & Giai đoạn" (cột điểm chỉ có với quyền riêng).
7. (Quyền riêng) "Chi tiết phiếu đánh giá theo từng nguồn (n phiếu)": mỗi phiếu: nguồn, người chấm, trạng thái, dự án, vai trò, ngày, điểm phiếu, nhận xét chung, minh chứng, chi tiết từng tiêu chí (mở/thu gọn). **Bao gồm cả phiếu Self (nội dung tự đánh giá) và Expired/Waived**; điểm phiếu chỉ cho phiếu không-Self đã nộp.
8. (Head, canCalibrate) Form "Hiệu chỉnh (Calibration)": Performance, Potential (1.0–5.0, bước 0.05), "Ô sau hiệu chỉnh" xem trước, Lý do 20–2000 ký tự, nút "Đặt lại"/"Lưu hiệu chỉnh". Xem trước ô dùng cùng ngưỡng 2.5/3.75 ở FE (`previewBox`).
9. (Head, canReviewOrApprove) Form "Nhận xét tổng hợp & Phê duyệt": textarea 10–2000 ký tự hiển thị cho nhân sự sau công bố, "Lưu nhận xét", "Phê duyệt kết quả" (disabled tới khi nhận xét đã lưu ≥10 ký tự; confirm "Kết quả sẽ được khóa và chụp snapshot sau khi phê duyệt.").
10. (HRBP/Head) "Lịch sử hiệu chỉnh (n)": ai, khi nào, Perf/Pot/Ô cũ→mới, lý do.

### 4. Chức năng
Calibrate/review/approve như bảng 0b; xử lý `412` (đổi dữ liệu) → tự tải lại. Sau mỗi thao tác invalidate: kết quả kỳ, 9-Box, dashboard, báo cáo talent, development-overview.

### 9. Quan sát
- RES-OBS-15: Panel này đồng thời là hồ sơ cá nhân (5 tab) nên người rà soát bị lẫn với thông tin nhân sự/dự án/IDP (thanh tab trong panel hẹp bên phải RES-03).
- RES-OBS-16: Phiếu Self (và nhận xét riêng) hiện cho HRBP/Head trong breakdown, nhưng ở TSK-03 HRBP bị chặn xem nội dung → hai quy tắc khác nhau cho cùng dữ liệu.
- RES-OBS-17: Nhân sự thấy các "lý do thiếu dữ liệu" mang số ngày/độ phủ nội bộ.
- RES-OBS-18: Nếu chưa có nhận xét tổng hợp, nhân sự thấy mô tả chung của ô 9-Box thay vì nhận xét cá nhân.
- RES-OBS-19: Giải thích cách tính điểm cho nhân sự không có (chỉ có "Độ phủ hợp lệ" từng đoạn dự án).

---

## RES-05 – Chi tiết kết quả đánh giá nhân sự (`/results/:id/review`)
**Phân loại**: [A]. **Bằng chứng**: `ResultReviewPage.tsx:1-40`, `HeadReviewDetail.tsx`, `ResultsController.cs:271-277`.
- Quyền: FE `people`; BE `GET /results/{id}` HRBP‖Head (gồm cả kết quả chưa công bố **và kết quả của chính người xem**; riêng màn tracking bên trong thì chặn kết quả chưa công bố của chính mình → có thể hiện "Chưa có kết quả…").
- Bố cục: nút "Danh sách tổng hợp" → `/cycles/:cycleId/results`; breadcrumb "Kỳ đánh giá > <kỳ> > <Tên>"; tiêu đề "Chi tiết kết quả đánh giá" + tên kỳ + tag trạng thái; thân = RES-04 (cố định kỳ của kết quả nhưng vẫn cho đổi kỳ trong panel).
- Đến từ RES-02 (nút mắt), RES-07 (drawer "Xem chi tiết"). Vì dùng `EmployeeTrackingView` nên Head vẫn calibrate/duyệt ngay tại đây (khi kỳ Reviewing); HRBP chỉ xem.
- Quan sát RES-OBS-20: Tiêu đề trang là chữ chung "Chi tiết kết quả đánh giá"; tên nhân sự chỉ nằm ở breadcrumb và khung bên trong. Prop `fullDetail` được truyền nhưng `HeadReviewDetail` không dùng.

---

## RES-06 – Kết quả cá nhân của tôi (`/my/results`)
**Phân loại**: [A]. **Bằng chứng**: `MyResultsPage.tsx`, `EmployeeTrackingView.tsx`, `DashboardPage.tsx:218-226`.
- Route không bọc guard. Sidebar: mục "Kết quả cá nhân" chỉ ở nhóm "CÔNG VIỆC CÁ NHÂN" của **nhân viên thường** (không phải HRBP/Head/SysAdmin); HRBP/Head đi qua link Dashboard hoặc URL.
- Là `EmployeeTrackingView(employeeId = tôi)` với query `?cycleId=` và `?tab=results|history|development|projects` (mặc định `results`; `profile` là tab đầu nhưng không nằm trong kiểu tham số).
- Header: "Theo dõi năng lực cá nhân" (breadcrumb Tổng quan), tên + mã + trạng thái + "Phân bổ x% (n dự án)" + cờ "Cần xác nhận Allocation".
- Tab: **T1 Thông tin nhân viên** (hồ sơ – thuộc EMP), **T2 Kết quả đánh giá** (RES-04, chỉ Published/Closed, phần quyền "chính mình"), **T3 Lịch sử năng lực (n)** (biểu đồ đường Hiệu suất/Tiềm năng theo kỳ + bảng Kỳ | Hiệu suất | Tiềm năng | Phân loại 9-Box | Nhận xét), **T4 Phát triển cá nhân (n)** (IDP + Mục tiêu – thuộc IDP/GOL), **T5 Dự án & Mentoring (n)** (timeline dự án/allocation + quan hệ mentoring).
- Dữ liệu thực: `hoaian` Q3: Perf 4, Pot 4, ô 9; Q2: 3/3 ô 5; Q1: 2/2 ô 1; có nhận xét tổng hợp; `quangminh` Q3 2.94/4.15 ô 8. HRBP/Head/SysAdmin không là participant → `me/results` trống, trang hiện Empty "Chưa có kết quả đánh giá nào khả dụng cho nhân sự này."
- API `GET /me/results`, `GET /me/results/{id}` tồn tại (chỉ Published/Closed của mình) nhưng **FE không dùng** [B].
- Quan sát RES-OBS-21: kết quả cá nhân chỉ xuất hiện sau Published/Closed; trước đó người dùng không thấy cả trạng thái "đang rà soát" (chỉ Empty). RES-OBS-22: tab mặc định "Kết quả" nhưng tab đầu tiên là hồ sơ; trang này trộn kết quả/hồ sơ/IDP/dự án.

---

## RES-07 – Ma trận 9-Box của kỳ (`/cycles/:id/nine-box`)
**Phân loại**: [A]. **Bằng chứng**: `NineBoxPage.tsx:14-146`, `HeadNineBox.tsx:11-178`, `ResultService.cs:81-108`, `labels.ts:93-103`, `DefaultTemplates.cs:236-256`.

### 1. Thông tin chung
FE guard `people`; BE `GET /cycles/{id}/nine-box?projectId&grade` HRBP‖Head. Sidebar: chỉ Head có mục "Ma trận 9-Box" (kỳ đã-có-điểm gần nhất); HRBP vào qua CYC-01 menu "9-Box" hoặc nút "Xem biểu đồ 9-Box" ở RES-02. Dashboard Head có liên kết ma trận.

### 2. Bố cục
Breadcrumb/nút "Danh sách kỳ"; tiêu đề "Ma trận nhân tài (9-Box)"; bộ lọc: Kỳ đánh giá (mọi kỳ từ `/cycles?pageSize=50`, kể cả Draft/Open), Dự án (`/projects?pageSize=100`, "MÃ — Tên"), Cấp bậc (7 giá trị Fresher…Head of Department), nút "Xuất báo cáo". Khối trái: lưới 3×3 (trục dọc Tiềm năng Cao→Thấp, ngang Hiệu suất Thấp→Cao; ô: "Box n", tên, số người); khối phải: chi tiết ô đang chọn (mặc định ô 9); hàng dưới: "Phân bố nhân sự theo 9-Box" (donut + 9 dòng) và "Biến động so với kỳ trước".

### 3. Phạm vi dữ liệu
- BE: kết quả của kỳ (mọi participant Eligible có kết quả), lọc `Employee.Grade == grade` và `Participant.Tasks.Any(ProjectId == projectId)` (người *được đánh giá* trong dự án đó, cả phiếu đã bị thay thế). Ô chứa **người có `RawBox != null`** theo `FinalBox` (sau calibrate); người thiếu dữ liệu tách riêng (`insufficientEmployees`). Hiển thị cả khi kỳ chưa Approved (Reviewing/Approved: số liệu có thể còn đổi).
- Dữ liệu Q3 (không lọc): ô1=2, ô2=0, ô3=1, ô4=1, ô5=27, ô6=2, ô7=1, ô8=4, ô9=4; thiếu dữ liệu 6. Q2: 1:2 3:1 5:26 6:5 7:1 8:4 9:1. Q4 (Draft): 0 hết.
- "Kỳ trước" của FE (khác BE): trong danh sách kỳ, lấy kỳ có `observationEnd` < `observationStart` hiện tại và status ∈ {Closed, Reviewing, Approved, Published} có `observationEnd` lớn nhất; so sánh **tổng (Performance+Potential)** của người có kết quả ở cả 2 kỳ: tăng = Cải thiện, bằng = Không đổi, giảm = Suy giảm (làm tròn 2 chữ số).
- Không giới hạn nhân sự theo BU.

### 4. Chức năng
| Chức năng | Ai | Kết quả | API | Loại |
|---|---|---|---|---|
| Đổi kỳ/lọc dự án/cấp bậc | HRBP, Head | tải lại ma trận (kỳ trước cùng bộ lọc) | `GET /cycles/{id}/nine-box` ×2 | A |
| Chọn ô | HRBP, Head | hiện mô tả + đề xuất hành động | — | A |
| Xem danh sách nhân viên của ô | HRBP, Head | Drawer RES-07.M1 | — | A |
| Xem nhân sự chưa đủ dữ liệu | HRBP, Head | Drawer RES-07.M2 | — | A |
| Mở chi tiết nhân sự | HRBP, Head | → RES-05 | — | A |
| Xuất báo cáo | HRBP, Head | CSV `phan-bo-9-box.csv` (Box, Tên nhóm, Số nhân sự + dòng "Chưa đủ dữ liệu") | client | A |
| Di chuyển nhân sự giữa các ô thủ công | — | không có (chỉ qua calibration ở RES-04) | — | không tồn tại |

### 5. Điều hướng
Đến từ CYC-01/RES-02/Sidebar Head/Dashboard Head. Đi tới RES-05, CYC-01.

### 6–7. Popup
- **RES-07.M1 Drawer "Ô n — <tên> (k nhân sự)"**: Alert "Gợi ý định hướng phát triển" (`idpSuggestion` từ BE) + danh sách (mã — tên (cấp bậc), Hiệu suất, Tiềm năng, trạng thái, link "Xem chi tiết").
- **RES-07.M2 Drawer "Nhân sự chưa đủ dữ liệu đánh giá (n)"**: cảnh báo + danh sách + link chi tiết.

### 8. Khác biệt role
Không khác về nội dung (HRBP = Head). Khác ở đường vào sidebar.

### 9. Quan sát
- RES-OBS-23: **Ba bộ tên ô 9-Box không thống nhất**: `HeadNineBox` (ô 1 "Cần hỗ trợ đặc biệt", ô 9 "Nhân tài xuất sắc"), `BOX_LABELS` (ô 1 "Cần hỗ trợ sát", ô 9 "Ngôi sao kế cận") và BE `BoxDefinitions` (ô 1 "Cần hỗ trợ sát (Risk / Underperformer)", ô 9 "Ngôi sao / Lãnh đạo kế cận (Future Leader / Star)"); mô tả/đề xuất ô 9 ở FE là chuỗi cố định riêng.
- RES-OBS-24: Thông báo trong Drawer M2 ("chưa đạt tối thiểu 70% ở cả 3 nguồn PM, TL, Mentor") là quy tắc V1; V2 là độ phủ Performance ≥70% (theo vai trò Member/TL/PM), tham gia dự án ≥30% và Mentor ≥70% (`NineBoxPage.tsx:125` so `ScoringCalculator.cs`).
- RES-OBS-25: Danh sách kỳ trong bộ lọc gồm cả kỳ Draft/Open nên chọn được ma trận trống.
- RES-OBS-26: Ô hiển thị tên "Box n" + số người nhưng không hiển thị tên nhân sự trên lưới, phải mở drawer.
- RES-OBS-27: "Kỳ trước" ở 9-Box (FE tự suy) khác định nghĩa `previousPublishedCycleId` ở RES-02.
- RES-OBS-28: Một lần gọi `nine-box` đầu tiên (HRBP/Head, kỳ Q3) trả HTTP 500 thoáng qua lúc khảo sát; gọi lại lập tức OK (không tái hiện) [E].

---

## RES-08 – Ma trận 9-Box cá nhân (`PersonalNineBoxMatrix`)
**Phân loại**: [A]. **Bằng chứng**: `PersonalNineBoxMatrix.tsx:1-130`.
- Thành phần hiển thị lưới 3×3 với nhãn trục "Tiềm năng Cao (≥3.75)/TB (2.5–3.74)/Thấp (<2.5)" × "Hiệu suất…"; ô hiện tại tô xanh + nhãn "Hiện tại"; nếu `rawBox != finalBox` hiển thị "Hiệu chỉnh vị trí: Trước: Ô a → Sau: Ô b" và ô gốc nhãn "Gốc". Tên ô lấy từ `BOX_LABELS` (bộ tên thứ 2).
- Với nhân sự (xem mình), `rawBox=null` (BE xóa) nên **không thấy "Gốc/Hiệu chỉnh"**. Quan sát RES-OBS-29: nhân sự không biết kết quả của mình bị Head điều chỉnh.

---

## Khác biệt tổng hợp theo role (RES)
| Hành động / dữ liệu | HRBP | BU Head | Nhân sự (PM/TL/Mentor/Self…) |
|---|---|---|---|
| Danh sách kết quả cả kỳ (RES-02) | xem | xem | không (403) |
| Rà soát từng kết quả (RES-03) | không | có (kỳ Reviewing) | không |
| Calibrate / viết nhận xét / phê duyệt kết quả | không (403 `HEAD_REQUIRED`) | có, trừ kết quả của chính mình | không |
| Phê duyệt toàn kỳ | không | có | không |
| Công bố, Đóng kỳ | có | không | không |
| Xem breakdown từng phiếu, điểm từng nguồn của người khác | có (đã xác minh) | có | không |
| 9-Box cả kỳ (RES-07) | xem | xem | không |
| Kết quả của chính mình | chỉ khi Published/Closed | chỉ khi Published/Closed | chỉ khi Published/Closed |
| Mentor xem kết quả mentee | — | — | BE cho phép (Published/Closed, mentor còn hiệu lực), UI qua EMP [E] |

## Xuất dữ liệu (`exportCycle`) – tổng hợp
Chỉ có xuất **phía client** (CSV UTF-8 có BOM, ô bắt đầu `= + - @` được thêm `'`): (1) CYC-04/CYC-03 danh sách phiếu; (2) RES-02 bảng kết quả; (3) RES-03 danh sách rà soát; (4) RES-07 phân bố 9-Box. Không có endpoint xuất, không xuất Excel/PDF, không có xuất kết quả cá nhân. `docs`/báo cáo khác thuộc RPT.

## Chưa xác minh (toàn module RES)
- Mọi thao tác ghi (calibrate/review/approve/approve cycle/publish/close) – cấm ghi; mô tả từ code.
- Hiển thị RES-03 và trạng thái Reviewing/Approved/Published (không có kỳ ở các trạng thái này).
- UI người xem Mentor→mentee.
- Ảnh chụp: chờ (`screenshots/<role>/cycles-results.png`, `nine-box.png`, `my-results.png`).
