# Reconcile log – cụm C (CYC, TSK, RES, HIS_RPT, assessment-flow-notes, 06 LUỒNG 1, 07)

Đối chiếu lúc 09:28 15/12/2026 với working tree (snapshot `_evidence/code-snapshot-1.txt`, HEAD e7f4aae). Chỉ sửa tài liệu, không đụng code/DB. Không chạy app (chỉ đọc code); phần giao diện mới chưa xác minh trên trình duyệt -> ghi [E] ở TSK.

## Diff BE đã đọc
- `CycleService.cs` +10 dòng: thêm `ListCyclePeriodsAsync` (mọi kỳ `Status != Cancelled`, sắp `ObservationStart` giảm dần, map `CycleDto`) – dòng 793-800.
- `AssessmentTasksController.cs` +6 dòng: thêm `GET assessment-tasks/my-cycles` (`[Authorize]` cấp lớp, mọi user đăng nhập) – dòng 45-49.
- Kết luận: **không đổi nghiệp vụ** (chuyển trạng thái, chấm/nộp, tính điểm). Số dòng BE đã dẫn trong tài liệu (CycleService 1398/1704/653-751…) vẫn đúng; sửa riêng: `canStartReview` ở dòng 674 (không phải 670-671), `AssessmentTasksController` 51-83 (tài liệu cũ ghi 165-197 sai).

## screens/CYC.md (đã sửa ~31 mục; số tab/popup: không đổi – CYC-01.M1, CYC-02.T1-T5/M1-M4, CYC-03.T1-T3(a,b)/M1-M5)
| Mục | Trước -> sau |
|---|---|
| Đầu file | thêm dòng "Đối chiếu lại…09:28"; ghi chú list-redesign: `head-cycles.css` đã xóa; thêm đoạn hành vi chung `DataTable` (ghim cột, sort client mọi cột, hành động dạng icon, thanh phân trang) |
| CYC-01 §1 sidebar | `MainLayout.tsx:90-96,60-64` -> `85-97`, `93-96`, `51-64`; nêu `nav-cycles` chỉ bật khi `isHead`, fallback `/cycles?tab=…` |
| CYC-01 §2 bố cục | viết lại 6 mục: `ListLayout`; FilterBar có "Đặt lại" (disabled khi không lọc); bảng `DataTable` badge/ProgressCell; "Xem chi tiết" là icon; thanh phân trang kiểu mới; empty/error state |
| CYC-01 §3/§4/§5 | `HeadCycles.tsx:52-58` -> `54-59`; `detailPath` dòng 60; URL `?search&status&page&pageSize` (mặc định bị bỏ), `HeadCycles.tsx:39-40` |
| CYC-01 §9 | OBS-1 cập nhật dòng; **thêm CYC-OBS-7** (sort client chỉ trong trang dù phân trang server) |
| CYC-02 | refs `50-555` -> `32-555`, `62-66` -> `61-65`, M1 `432-462`, M2 `464-478`, M3 `481-555` -> `480-552`, OBS-2.2 -> `80-89,210`; T2: bảng DataTable không phân trang; T3: bảng tiêu chí DataTable; T4: phân trang client 20/trang, pager chỉ khi >20, sort client; T5: mô tả thẻ cảnh báo |
| CYC-03 §1/§6/§7 | `CycleProgressPage.tsx:22-26` -> `23-25`; `HrbpOverview.tsx:12` -> `:13`; M1 `147-170`; M2 `172-193`; T1: bảng "Công việc cần xử lý" là DataTable; T2: mô tả FilterBar mới (nút Soạn nhắc nhở nằm trong thanh lọc, "Đặt lại"), bảng DataTable phân trang client 20, popup M4 **tự mở** khi `action=remind`; T3: sub-tab là `PageTabs`, thêm FilterBar (tìm + Trạng thái) và DataTable cho cả T3a/T3b, tìm cả mã NV, `missingProject` có xét `expectedHeadEffortDays` |
| CYC-03 §9 | **thêm CYC-OBS-3.10** (popup nhắc mở lại mỗi lần vào bằng URL `action=remind`; bộ lọc không bám URL) |

## screens/TSK.md (đã sửa ~24 mục; **thêm 1 popup mới TSK-01.M1**, 0 tab mới; TSK-01.T2 đổi từ thẻ sang bảng)
| Mục | Trước -> sau |
|---|---|
| Đầu file / mục lục | thêm dòng đối chiếu; ghi chú phụ thuộc mtime (MyTasksPage 09:10, TaskFormPage 09:13); mục lục: popup TSK-01.M1 |
| TSK-01 (viết lại cả §1–§10) | bỏ 4 thẻ số liệu + banner kỳ + `Segmented` (PeriodSwitcher): nay là header (breadcrumb + phụ đề kỳ/hạn/"Còn N ngày") -> `PageTabs` -> `FilterBar` (select Năm, select Kỳ Q1–Q4, tìm, Vai trò, Trạng thái, Đặt lại) -> `DataTable` + phân trang; T2 "Tự đánh giá" là **bảng** (Kỳ | Hạn nộp | Đã nộp lúc | Trạng thái | Thao tác) thay vì thẻ; mở phiếu qua **popup** (không còn điều hướng `/tasks/participant/:id`); empty states; dòng tham chiếu `MyTasksPage.tsx` |
| TSK-01 §3 | `my-cycles` ghi rõ là endpoint mới chưa commit (`AssessmentTasksController.cs:45-49`, `CycleService.cs:793-800`); kỳ mặc định `:96-103` -> `:85-92` |
| TSK-01 §5 | route `/tasks/participant/:participantId` còn nhưng **không còn nút dẫn tới** [B] (grep chỉ còn `App.tsx:117`) |
| TSK-01 §9 | OBS-1,2,3,4,5,7 sửa theo giao diện mới; **thêm OBS-18** (popup không đổi URL), **OBS-19** ([B] `PeriodSwitcher.tsx` không còn nơi dùng) |
| TSK-02 | `TaskFormPage.tsx:24-376` -> `25-419`; `AssessmentTasksController.cs:165-197` -> `51-83` (sai trước đó); đã **giải quyết [E]**: `backTo` gọi `resolveListBackPath` nên khôi phục lọc đã lưu; chế độ popup (`embedded`) vs trang; nhãn tab chỉ hiện trục + dự án/vai trò (đầy đủ trong tooltip); có Alert "Phiếu đã hoàn thành/đã kết thúc đánh giá — không thể chỉnh sửa" (sửa OBS-8: không còn "im lặng" nhưng không nêu lý do, màu xanh cả với Expired/Waived) |
| TSK-03 | refs `TaskFormPage.tsx:39-106`; logic không đổi |

## screens/RES.md (đã sửa ~10 mục; số tab/popup: không đổi – RES-03.T1-T3, RES-03.M1, RES-07.M1/M2)
| Mục | Trước -> sau |
|---|---|
| Đầu file | thêm dòng đối chiếu; ghi chú list-redesign (WorkspaceTable = alias DataTable; file không đổi: NineBoxPage, HeadNineBox, ResultReviewPage, MyResultsPage, PersonalNineBoxMatrix) |
| RES-02 §2 | nút "Xem biểu đồ 9-Box" **chuyển từ thanh lọc xuống chân trang**; FilterBar mới (placeholder, "Chưa có kết quả" trong Xếp loại, "Đặt lại"); cảnh báo phụ |
| RES-02 §3 | cột bảng: bỏ cột `#` và cột "Chức danh" riêng (chức danh thành dòng phụ dưới tên); phân trang client 20, pager chỉ khi >20 dòng; sort client theo cột; `HrbpResults.tsx:37-302` -> `35-302`; **thêm RES-OBS-30** |
| RES-03 | `HeadCycleReview.tsx:44-392` -> `32-392`; mô tả lại danh sách: FilterBar **không có "Đặt lại"**, chip Box, badge màu, pager trong DataTable; **thêm RES-OBS-31** (sort chỉ trong trang; gợi ý "Đặt lại" nhưng không có nút) |
| RES-04 | ghi chú các bảng trong panel đã thành DataTable/StatusBadge/ProgressCell (chỉ đổi hiển thị) |

## screens/HIS_RPT.md (đã sửa ~19 mục; số tab/popup: không đổi – HIS-01.T1-T5, RPT-02.T1-T4, 0 popup)
| Mục | Trước -> sau |
|---|---|
| Đầu file | thêm dòng đối chiếu + ghi chú list-redesign |
| HIS-01 | `EmployeeTrackingView.tsx` 1042 -> 1049 dòng; `CycleResultSection` ~580 -> 587; `MainLayout.tsx:153,205` -> `152,206` (3 chỗ); T3: DataTable (sort client, rỗng "Chưa có kỳ đánh giá đã công bố."); T4: tiến độ IDP là thanh % (không còn `x/y`), Goals chỉ còn cột "Hạn hoàn thành" (bỏ "bắt đầu → hạn"); T5: cột Dự án chỉ còn tên |
| RPT-01 | `TalentReport` `28-189` -> `27-177`; FilterBar có "Đặt lại"/"Tất cả"; bảng cấp bậc **có sort client** (sửa dòng "Đổi cách sắp xếp" từ "không có" -> [A]); `ReportsPage.tsx:115` -> `:103`; OBS-4 cập nhật |
| RPT-02 | `ReportsPage.tsx:23-26` -> `22-25`; bảng "Top nhân sự cần quan tâm" là DataTable, **bỏ cột "Cấp bậc" riêng**; T2 nhúng PlansPage: bộ lọc mới (Năm, Kỳ, Trạng thái, Bộ lọc nâng cao > Ô 9-Box, Đặt lại), nút tạo IDP ở hàng riêng, không đồng bộ URL; **thêm RPT-02-OBS-10** (hai bộ chọn kỳ độc lập; `/mentoring` độc lập nay là `MentoringHome`) |

## _evidence/assessment-flow-notes.md (đã sửa 9 mục) và 06_BUSINESS_WORKFLOWS.md LUỒNG 1
- Evidence: thêm dòng đối chiếu; bước 7 (2 select Năm/Kỳ, my-cycles); bước 8 (popup TSK-01.M1, route cũ không còn nút); 5.3 (banner khóa phiếu); bảng role (TSK-01 + popup M1); 5.4 (URL participant); 5.5 (thêm ghi chú BE chỉ thêm `my-cycles`, không đổi quy tắc luồng).
- 06: thay nguyên khối LUỒNG 1 bằng bản mới của evidence (đã diff: giống hệt, chỉ khác ranh giới dòng trống), thêm dòng đối chiếu đầu file; LUỒNG 2–6 giữ nguyên.

## 07_STATUS_LIFECYCLE.md (đã sửa 10 mục, chỉ phần UI/nhãn)
- Đầu file: dòng đối chiếu + phạm vi rà.
- §1: màu huy hiệu trạng thái kỳ; nhãn "Đang thu thập" ở CYC-04; ánh xạ 5 chặng CYC-03.T1; hàng "kỳ đang chạy/sắp tới" (nay 2 Select Năm/Quý, bỏ Segmented); `requiredTasks` (CYC-01) vs tiến độ CYC-03.
- §2: thêm 2 hàng [FE]: trạng thái dòng người ở TSK-01; banner khóa phiếu.
- §3: nhãn tổng hợp RES-03 (5 giá trị + `reviewTab`) khác `RESULT_STATUS_META`; 4 hạng RES-02 là [FE] thuần.
- §12 và lưu ý đồng hồ: cập nhật 3 dòng.
- Bảng chuyển trạng thái BE: không đổi.

## Mã OBS lỗi thời đã sửa/xóa
- TSK-OBS-3,4,5,8 sửa theo UI mới; CYC/RES giữ nguyên các OBS cũ (vẫn đúng) và thêm mới: CYC-OBS-7, CYC-OBS-3.10, TSK-OBS-18, TSK-OBS-19, RES-OBS-30, RES-OBS-31, RPT-02-OBS-10. Không xóa OBS nào.

## Chưa xác minh [E]
- Hiển thị thực trên trình duyệt của giao diện mới (popup TSK-01.M1, bảng mới, vị trí nút 9-Box) – chỉ đọc code.
- `MyTasksPage.tsx`/`TaskFormPage.tsx` sửa gần 09:13 và `shared/list/cells.tsx` sửa 09:18 (sau snapshot-1 09:23 chưa có thay đổi mới tại thời điểm viết log); nếu còn bị sửa thì số dòng TSK có thể lệch.
