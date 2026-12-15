# TSK – Nhiệm vụ đánh giá / Phiếu đánh giá (AS-IS)

> Đối chiếu lại với code lúc 09:28 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

> Phạm vi: `frontend/src/features/tasks/{MyTasksPage,TaskFormPage}.tsx`, `AssessmentTasksController`, `CycleService` (phần task), `DefaultTemplates`, `ScoringCalculator`. Dữ liệu thực quan sát qua GET bằng `quangminh`, `thanhcong`, `ducanh`, `quochuy`, `head1`, `head2`, `hrbp1`, `hoaian`, `haidang`, `quynhtrang` (thời điểm 15/12/2026: Q1–Q3 `Closed`, Q4 `Draft` ⇒ **không tài khoản nào có phiếu đang chờ nộp**; các phiếu đã `Submitted`, một số `Expired`).
> `MyTasksPage.tsx` và `TaskFormPage.tsx` đang có thay đổi chưa commit ("list-redesign": chọn kỳ theo Năm+Quý, bảng `DataTable`, **phiếu mở bằng popup**); số dòng theo working tree lúc đối chiếu lại (09:28; hai file này được sửa lúc 09:10/09:13 – nếu còn bị sửa tiếp thì số dòng có thể lệch). Diff BE chưa commit chỉ thêm endpoint `GET /assessment-tasks/my-cycles` (không đổi nghiệp vụ chấm/nộp). Phân loại [A]–[E] như CYC.md.

## Mục lục màn

| Mã | Màn | Route | File | Role (FE guard / BE) |
|---|---|---|---|---|
| TSK-01 | Nhiệm vụ đánh giá của tôi (2 tab) | `/tasks` | `MyTasksPage.tsx` | mọi user đăng nhập (không có `ProtectedRoute`) / BE `my-grouped`,`my-cycles` chỉ `[Authorize]` |
| TSK-02 | Form chấm phiếu theo nhân sự (gộp các phiếu của tôi cho 1 người) – nay chủ yếu hiển thị trong popup TSK-01.M1; route độc lập còn nhưng không có nút dẫn tới | `/tasks/participant/:participantId` | `TaskFormPage.tsx` | mọi user / BE chỉ cho **người đánh giá được phân công** (403 `TASK_ACCESS_FORBIDDEN` nếu không có phiếu nào) |
| TSK-03 | Form phiếu theo mã phiếu (route cũ "legacy") | `/tasks/:id` | `TaskFormPage.tsx` | mọi user / BE: người đánh giá, hoặc HRBP/Head (chỉ xem; xem nội dung riêng chỉ Head) |

Tab/popup: TSK-01.T1, T2; **TSK-01.M1 (popup chấm phiếu – mới)**; TSK-02.T\<n\> (tab động theo từng phiếu), TSK-02.M1.

---

## TSK-01 – Nhiệm vụ đánh giá của tôi
**Phân loại**: [A]. **Bằng chứng**: `MyTasksPage.tsx:1-342` (`toPersonRow` 43-61, kỳ mặc định 85-92, cột bảng 157-243, tab/bảng 284-337, popup 339), `shared/utils/period.ts`, `CycleService.cs:793-856`, `AssessmentTasksController.cs:35-49`; ảnh: chờ (`screenshots/<role>/tasks.png`).

### 1. Thông tin chung
- Route `/tasks` (`App.tsx:116`) – không bọc `ProtectedRoute`. Sidebar:
  - Nhân viên thường: nhóm "CÔNG VIỆC CÁ NHÂN" > "Nhiệm vụ đánh giá" + badge `pendingTasksCount` (số phiếu `Pending/Draft` thuộc kỳ `Open`, `AuthService.cs:292-295`).
  - HRBP/Head/SysAdmin: nhóm "CÁ NHÂN" chỉ hiện khi `isHead` hoặc `totalTasksCount>0` hoặc `pendingTasksCount>0` hoặc là PM/TL/Mentor hiện tại (`MainLayout.tsx:130-137`). HRBP không có phiếu thì không có mục này (vẫn vào được bằng URL; `hrbp1` có 0 nhóm phiếu).
  - Dashboard (`DashboardPage.tsx:180,194,307`) có nút/ô trỏ `/tasks` và danh sách "Phiếu đánh giá sắp đến hạn" trỏ `/tasks/:taskId` (TSK-03).
- Mục đích: danh sách những **người tôi phải đánh giá** (và phiếu tự đánh giá của tôi) theo từng kỳ quý. Đối tượng: mọi người là PM/TL/Mentor/BU Head của ai đó, và mọi nhân sự (có phiếu Self).
- **Thay đổi so với bản khảo sát đầu**: màn không còn 4 thẻ số liệu, banner kỳ, bộ chọn Năm/Q dạng `Segmented`, thẻ phiếu Self; nay là khung `ListLayout` (header → tab → thanh lọc → bảng + phân trang) và **mở phiếu bằng popup** (TSK-01.M1) thay vì chuyển sang `/tasks/participant/:id`.

### 2. Bố cục
Khung `ListLayout` (chỉ bảng cuộn bên trong):
1. Header: breadcrumb "Đánh giá > Nhiệm vụ đánh giá", tiêu đề "Nhiệm vụ đánh giá"; phụ đề = "Kỳ Qn/yyyy (<trạng thái kỳ>) · Quan sát dd/mm/yyyy – dd/mm/yyyy · Hạn nộp dd/mm/yyyy" kèm (chỉ khi kỳ `Open`) " · Còn N ngày đến hạn nộp" hoặc " · Đã quá hạn nộp"; nếu chưa chọn được kỳ: "Quản lý các phiếu đánh giá của bạn trong từng kỳ." (`MyTasksPage.tsx:267-282`).
2. Tab (`PageTabs`): "Nhân sự cần đánh giá (n người)" | "Tự đánh giá (n phiếu)" (`:284-291`).
3. Thanh lọc (`FilterBar`): select **Năm**, select **Kỳ đánh giá** (Q1–Q4) – bộ chọn kỳ nay nằm trong thanh lọc, không còn ở góc header; riêng tab "Nhân sự cần đánh giá" có thêm ô tìm "Tìm theo tên nhân sự...", select "Vai trò đánh giá" (PM/Team Leader/Mentor/BU Head), select "Trạng thái" (Chưa đánh giá/Còn phiếu/Đã hoàn thành) và nút "Đặt lại" (chỉ xóa tìm/vai trò/trạng thái, không đổi kỳ).
4. Bảng `DataTable` (`unit` "nhân sự" hoặc "phiếu") + thanh phân trang "Hiển thị a – b trên N …" / "Số dòng/trang" 10/20/50/100 (client, mặc định 20); có sắp xếp client ở cột có dữ liệu.
5. Nếu không có kỳ ở quý được chọn: Empty "Chưa có kỳ đánh giá Qn/yyyy." (cả 2 tab); lỗi tải: khối lỗi + "Thử lại".

### 3. Phạm vi dữ liệu
- `GET /assessment-tasks/my-cycles` → **mọi kỳ chưa hủy** (kể cả kỳ tôi không tham gia, kể cả Draft), sắp theo `ObservationStart` giảm dần; chỉ để dựng bộ chọn Năm/Quý (BE chú thích "không chứa dữ liệu đánh giá"; endpoint mới trong diff chưa commit: `AssessmentTasksController.cs:45-49` → `CycleService.ListCyclePeriodsAsync` `:793-800`, chỉ `[Authorize]`, mọi user đã đăng nhập gọi được).
- `GET /assessment-tasks/my-grouped` (không lọc kỳ) → phiếu có `EvaluatorId == tôi` **trừ `Superseded`**, gộp theo participant (một người/một kỳ = một nhóm). Có cả Self (tôi là người đánh giá chính mình), phiếu `Waived`, `Expired`, `Submitted`.
- FE lọc tiếp theo kỳ được chọn: mỗi quý ↔ 1 kỳ, nhận diện bằng **quý của `observationStart`** (`period.ts: cyclePeriod/findCycle`, lấy kỳ đầu tiên khớp). Năm trong select = các năm có kỳ + năm đang chọn. Kỳ mặc định: kỳ không-Draft mới nhất mà tôi có phiếu, nếu không có thì kỳ không-Draft mới nhất, nếu không nữa thì quý hiện tại (`MyTasksPage.tsx:85-92`). Đổi Năm/Quý **xóa** tìm/vai trò/trạng thái (`:252,260`).
- Dữ liệu thực: `quangminh` 10 nhóm (Q1–Q3; Q3: 7 phiếu TL→Member đã nộp + 1 Self); `thanhcong` 32 nhóm (TL + Mentor); `ducanh` 39 nhóm (PM→Member, PM→TL, Mentor); `head1` 12 nhóm (Head→PM, Mentor); `head2` 6; `hoaian` 3 (chỉ Self); `hrbp1` 0; `quochuy` Self Q1–Q3 đều `Expired`. Tổng phiếu mà Head/HRBP có thể liệt kê qua `GET /assessment-tasks` (không `mine`) = 197 (Q3), nhưng FE không dùng.
- Theo role: giống nhau (chỉ phụ thuộc phiếu được giao); HRBP/Head KHÔNG thấy phiếu của người khác ở màn này.

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện | Kết quả | Popup/chuyển | API | Loại |
|---|---|---|---|---|---|---|---|
| Chọn năm/quý (2 select) | mọi user | kỳ | kỳ phải tồn tại | đổi kỳ, **xóa** tìm/lọc | — | `my-cycles` (cache 60s) | A |
| Xem danh sách người cần đánh giá | PM/TL/Mentor/Head | người được đánh giá | có phiếu không-Self trong kỳ | 1 dòng/người | — | `my-grouped` | A |
| Tìm tên, lọc Vai trò (PM/TL/Mentor/BU Head), lọc Trạng thái (Chưa đánh giá/Còn phiếu/Đã hoàn thành) | như trên | | | lọc client; lưu URL (`q,role,status,tab,year,quarter`; giá trị mặc định bị bỏ khỏi URL) | — | — | A |
| Mở chấm phiếu | như trên | 1 người | — | icon "Đánh giá" (còn phiếu Pending/Draft) hoặc "Xem chi tiết" → **popup TSK-01.M1** (nội dung = TSK-02) | popup | `by-participant/{pid}` | A |
| Xem/làm phiếu tự đánh giá | mọi nhân sự có phiếu Self | phiếu Self | — | icon "Làm phiếu tự đánh giá"/"Xem phiếu" → popup TSK-01.M1 với participant của chính mình | popup | như trên | A |
| Xuất, nhắc, xóa | — | — | — | không có | — | — | không tồn tại |

### 5. Điều hướng
Đến từ sidebar, Dashboard, badge. Đi tới: popup TSK-01.M1 (URL **không đổi**, vẫn `/tasks…`). Route `/tasks/participant/:participantId` (TSK-02) vẫn tồn tại nhưng **không còn nút nào trong UI dẫn tới** (grep `tasks/participant` chỉ còn `App.tsx:117`) – chỉ vào được bằng URL gõ tay [B]. Không có liên kết hồ sơ nhân sự/dự án trong bảng.

### 6. Từng tab
URL: `?tab=self` cho tab 2; tab 1 là mặc định (bỏ tham số). Trạng thái lọc/kỳ lưu vào URL qua `useListQueryState('/tasks')`.
**TSK-01.T1 – Nhân sự cần đánh giá** (`tab=people`, mặc định; `n` ở nhãn tab = số **người**, chưa tính bộ lọc tìm/vai trò/trạng thái)
- Bảng (`MyTasksPage.tsx:157-215`): Nhân sự (avatar + tên + cấp bậc) | Vai trò đánh giá của bạn (badge xanh: PM/Team Leader/Mentor/BU Head – gộp nhiều vai) | Dự án (dự án đầu + "+k dự án khác", tooltip đủ danh sách) | Tiến độ (thanh % + "x/y phiếu đã nộp") | Trạng thái ("Đã hoàn thành" khi **không còn phiếu Pending/Draft**, "Còn k phiếu" khi đã bắt đầu, "Chưa đánh giá") | Thao tác (icon). Sắp xếp client ở "Nhân sự" (mặc định theo tên) và "Tiến độ" (theo tỉ lệ nộp); các cột khác không có `dataIndex` nên không xếp được. Phiếu Self bị loại khỏi bảng này (`source !== 'Self'`, `:45`): người chỉ có phiếu Self không có dòng, phiếu Self nằm ở tab 2.
- Một người nhiều dòng phiếu (nhiều dự án, nhiều vai, nhiều đoạn thời gian) được gộp vào **một dòng**.
- Trạng thái "Đã hoàn thành" cũng áp dụng khi các phiếu còn lại là `Expired`/`Waived` (không phải Pending/Draft) → người chưa hề nộp vẫn hiện "Đã hoàn thành" và thanh tiến độ <100% (xem TSK-OBS-1).
- Empty (`:148-155`): không có kỳ → "Chưa có kỳ đánh giá Qn/yyyy."; kỳ Draft → "Kỳ đánh giá chưa mở nên chưa có phiếu nào được giao cho bạn."; không có dòng → "Bạn không có nhân sự nào cần đánh giá trong kỳ này."; có dòng nhưng bị lọc hết → "Không có nhân sự phù hợp bộ lọc.".
- **Không còn** 4 thẻ số liệu (Nhân sự cần đánh giá/Chưa hoàn thành/Đã hoàn thành/Hạn nộp) như bản trước; thông tin hạn nộp chuyển lên phụ đề header (mục 2).
**TSK-01.T2 – Tự đánh giá** (`tab=self`; `n` = số phiếu Self của kỳ)
- Bảng (`:217-243`, `:293-306`): Kỳ đánh giá ("Qn/yyyy") | Hạn nộp | Đã nộp lúc | Trạng thái (badge theo `TASK_STATUS_META`: Chưa thực hiện/Đang lưu nháp/Đã nộp/Đã hết hạn/…) | Thao tác (icon "Làm phiếu tự đánh giá" khi Pending/Draft, ngược lại "Xem phiếu" → popup M1). Không còn dạng thẻ. Không có tìm/lọc vai trò/trạng thái; thanh lọc chỉ có Năm + Kỳ. Empty: "Bạn chưa có phiếu tự đánh giá trong kỳ này." (kỳ Draft: tab hiển thị "(0)").
- Chuyển tab giữ nguyên kỳ; bộ lọc T1 vẫn giữ trong URL.

### 7. Popup
**TSK-01.M1 – Phiếu đánh giá (popup chấm phiếu)** (`TaskFormModal`, `TaskFormPage.tsx:31-37`): `Modal` rộng 960px, tiêu đề "Phiếu đánh giá", không footer, `destroyOnClose`. Nội dung là `TaskFormContent embedded`: tiêu đề "Đánh giá <Tên nhân sự>" + dòng phụ (tên kỳ · "Hạn nộp: dd/mm/yyyy" · pill "Đã nộp x/y phiếu") + các tab phiếu (chi tiết ở TSK-02 mục 6). Đóng popup bằng X/Esc/click nền; **không có xác nhận khi đóng dù có nhập dở chưa lưu**. Sau lưu nháp/nộp, `invalidateAll` làm bảng danh sách tự cập nhật phía sau.

### 8. Khác biệt role
Không có khác biệt giao diện; nội dung theo phiếu được giao. Head thường có vai "BU Head" (đánh giá PM) + Mentor; PM có "PM"; TL có "Team Leader"; nhân viên chỉ có tab Tự đánh giá (ví dụ `hoaian`: T1 trống, T2 có 3 phiếu Q1–Q3 đã nộp).

### 9. Quan sát UI/UX
- TSK-OBS-1: "Đã hoàn thành" ≠ "đã nộp": phiếu `Expired` bị tính là xong (`isOpenTask` chỉ xét Pending/Draft, `MyTasksPage.tsx:41,43-61`); thanh tiến độ cùng dòng vẫn <100%.
- TSK-OBS-2: Chọn kỳ theo "quý của ngày bắt đầu quan sát" thay vì danh sách kỳ thực; hai kỳ cùng quý chỉ hiện một; kỳ nằm vắt quý hiển thị theo quý bắt đầu. Kỳ lấy từ `my-cycles` gồm cả kỳ Draft chưa có phiếu (Q4 hiện ra, trống). Năm/quý không có kỳ vẫn chọn được (Q nào cũng bấm được) → Empty "Chưa có kỳ đánh giá …".
- TSK-OBS-3 (sửa): Số trong nhãn tab "Nhân sự cần đánh giá (n)" là số **người** còn cột Tiến độ đếm **phiếu**; tab "Tự đánh giá (n)" đếm phiếu – hai đơn vị khác nhau cạnh nhau (các thẻ thống kê của bản trước đã bị bỏ).
- TSK-OBS-4 (sửa): Tab "Tự đánh giá" nằm cùng màn "nhiệm vụ đánh giá người khác"; nay là bảng 1 dòng/phiếu nhưng thanh lọc chỉ có Năm/Kỳ.
- TSK-OBS-5 (sửa): Bảng người cần đánh giá không có cột hạn/ngày nộp từng người; hạn chỉ ở phụ đề header (một hạn cho cả kỳ). Tab Tự đánh giá có cột Hạn nộp/Đã nộp lúc.
- TSK-OBS-6: Nhiệm vụ của HRBP/Head chỉ hiện trong sidebar khi có điều kiện (`totalTasksCount>0…`), HRBP không tự thấy màn này nếu chưa có phiếu.
- TSK-OBS-7: Nhãn vai trò khác nhau giữa bảng ("Team Leader", `SOURCE_SHORT_LABEL`) và form/tab ("Trưởng nhóm kỹ thuật (TL)") và màn tiến độ kỳ ("Team Leader" ở `taskProgress.ts:2`, "Project Manager" thay vì "PM").
- TSK-OBS-18 (mới): Phiếu mở trong popup nhưng URL không đổi → không chia sẻ/tải lại đúng phiếu được, nút Back của trình duyệt rời cả màn `/tasks`; popup 960px chứa nhiều tab phiếu + form dài (cuộn trong popup).
- TSK-OBS-19 (mới) [B]: `shared/components/PeriodSwitcher.tsx` (Năm + `Segmented` Q1–Q4) không còn được import ở đâu (kể cả `/tasks`); chỉ còn mã chết. Bộ chọn kỳ hiện là 2 `Select` trong `FilterBar` (khác nhau giữa các màn: IDP dùng `SelectFilter` Năm/Kỳ).
- TSK-OBS-20 (mới): Tab "Tự đánh giá" (TSK-01.T2) có cột "Kỳ đánh giá" nhưng mọi dòng cùng hiển thị đúng kỳ đang chọn ở bộ lọc Năm/Kỳ (`MyTasksPage.tsx:219`, `render: () => periodLabel(year, quarter)`; bộ lọc `:253-262`) – thông tin kỳ lặp ở bộ lọc, phụ đề header và từng dòng; bảng chỉ có tối đa 1 phiếu Self cho kỳ đã chọn.

### 10. Chưa xác minh
- Không có phiếu `Pending/Draft` trong dữ liệu (kỳ Open không tồn tại) → trạng thái "Còn k phiếu", "Chưa đánh giá", dòng "Còn N ngày đến hạn nộp" chỉ suy từ code [E].
- Ảnh giao diện (chờ). Giao diện mới (popup, bảng) chưa chụp trên trình duyệt [E].

---


## TSK-02 – Form chấm phiếu theo nhân sự (`/tasks/participant/:participantId`)
**Phân loại**: [A] khi kỳ Open + trong cửa sổ nộp; [D] khi không còn quyền sửa (chỉ xem). **Bằng chứng**: `TaskFormPage.tsx:25-419` (`TaskFormContent` 39-191, `SingleTaskPanel` 193-419), `AssessmentTasksController.cs:51-83`, `CycleService.cs:858-1078,1366-1396`.

### 1. Thông tin chung
- Đến từ TSK-01 (icon Đánh giá/Xem chi tiết/Làm phiếu tự đánh giá) – **hiện mở trong popup TSK-01.M1** (`<TaskFormContent embedded>`, không đổi URL, không có header/breadcrumb/nút quay lại mà chỉ có tiêu đề "Đánh giá <Tên>"). Route `/tasks/participant/:participantId` (chế độ trang đầy đủ, `embedded=false`) vẫn khai báo ở `App.tsx:117` nhưng **không còn đường dẫn từ UI** [B]. Ở chế độ trang: nút/breadcrumb "Nhiệm vụ đánh giá" → `/tasks` qua `resolveListBackPath('/tasks')` nên **khôi phục bộ lọc/kỳ đã lưu** trong `sessionStorage` (`WorkspacePageHeader.tsx:29-35`, `useListQueryState.ts:19-26`).
- `participantId` = bản ghi `CycleParticipant` (một người trong một kỳ). BE `GetMyTasksByParticipantAsync` trả **chỉ các phiếu của tôi** cho participant đó (`EvaluatorId == me`, loại Superseded); nếu không có → 403 `TASK_ACCESS_FORBIDDEN` (đã xác minh với `hoaian` và `hrbp1` mở participant của người khác).
- Người dùng: PM/TL/Mentor/BU Head của người đó, hoặc chính người đó cho phiếu Self.

### 2. Bố cục
Chế độ trang (route): header "Đánh giá nhân sự — Tên (Mã)", breadcrumb "Nhiệm vụ đánh giá > Tên" (`TaskFormPage.tsx:169-178`). Chế độ popup (`embedded`, `:163-167`): chỉ tiêu đề "Đánh giá <Tên>" (không kèm mã) và dòng phụ. Phụ đề (cả hai chế độ): tên kỳ · "Hạn nộp: dd/mm/yyyy" · pill "Đã nộp x/y phiếu". Thân: thẻ có `Tabs type=card`, mỗi tab một phiếu. Trong tab: bảng mô tả thông tin phiếu → (các khối tiêu chí) → khối "Nhận xét tổng quát/Nội dung tự đánh giá (Bắt buộc)" + "Liên kết minh chứng HTTPS" → nút "Lưu nháp", "Nộp phiếu này".

### 3. Phạm vi dữ liệu
- Mỗi tab = một `AssessmentTask` của tôi với người này: có thể là nhiều dự án, nhiều vai trò được đánh giá (Member/TL/PM), nhiều đoạn thời gian (khi người đánh giá thay đổi giữa kỳ), cùng Mentor và Self. Thứ tự tab: nhóm PM/TL/Head (1) → Mentor (2) → Self (3), rồi theo mã dự án, ngày bắt đầu (`CycleService.cs:880-882`). Tab mặc định: phiếu đầu tiên `canEdit`, nếu không có thì phiếu đầu tiên; nếu vào bằng `/tasks/:id` thì đúng phiếu đó (`TaskFormPage.tsx:43-51`).
- Ví dụ thực (`ducanh` đánh giá "Trần Quang Minh", Q3): 2 tab – PM→Member ERP Portal 01/07–16/08 (47 ngày, 100%) và PM→TL ERP Portal 17/08–30/09 (45 ngày); "Lê Thị Hương": PM→Member ERP Portal 60% (92 ngày → 55.2 ngày quy đổi) + Mentor 92 ngày (kiêm nhiều nguồn).
- Nội dung chấm của người khác **không** hiển thị (chỉ phiếu của tôi).

### 4. Chức năng
| Chức năng | Ai | Đối tượng | Điều kiện (BE `EnsureEvaluatorCanWriteTask`) | Kết quả | Popup | API | Loại |
|---|---|---|---|---|---|---|---|
| Xem thông tin phiếu | người đánh giá | phiếu | — | nguồn, vai trò được đánh giá (hoặc "Chung (Toàn kỳ)"), trạng thái, dự án, giai đoạn + số ngày, allocation + ngày quy đổi | — | `GET /assessment-tasks/by-participant/{pid}` | A |
| Chấm điểm từng tiêu chí (1–5 theo rubric) + nhận xét tiêu chí | PM/TL/Head/Mentor | phiếu không-Self | `canEdit` | nhập vào state FE | — | — | A |
| Lưu nháp | người đánh giá | phiếu | evaluator = tôi; kỳ `Open`; hôm nay ∈ [SubmissionStart, SubmissionEnd]; trạng thái Pending/Draft | lưu response, phiếu → `Draft` | — | `PUT /assessment-tasks/{id}/response` | A |
| Nộp phiếu | như trên | phiếu | như lưu nháp + điều kiện nộp (bên dưới) | phiếu → `Submitted`, ghi `SubmittedAt`, không sửa được nữa | TSK-02.M1 | `PUT …/response` rồi `POST …/submit` (If-Match = rowVersion mới) | A |
| Nhập liên kết minh chứng | như trên | phiếu | mỗi dòng 1 URL, **HTTPS tuyệt đối** | lưu `EvidenceLinksJson` | — | cùng PUT | A |
| Tự đánh giá | nhân sự | phiếu Self | như trên | chỉ nhận xét + minh chứng, không có tiêu chí (trọng số 0) | — | cùng | A |
| Đổi tab phiếu | — | — | — | giữ state các tab khác (không unmount) | — | — | A |
| Xem điểm tổng/điểm quy đổi của phiếu | — | — | — | **không hiển thị** điểm phiếu (`Σ điểm×trọng số`) cho người chấm | — | — | không tồn tại |
| Nộp tất cả phiếu một lần | — | — | — | không có (mỗi tab nộp riêng) | — | — | không tồn tại |

**Điều kiện nộp (BE `SubmitTaskAsync`, `CycleService.cs:1020-1078`)**: đã có response (đã lưu), `Comment` (nhận xét tổng quát) không rỗng; phiếu không-Self: **mọi tiêu chí của mẫu đều có điểm 1–5**; điểm **1 hoặc 5 bắt buộc có giải trình** (comment tiêu chí). Lỗi trả dạng `VALIDATION_ERROR` theo `criterion.<code>`. FE không chặn trước (chỉ đổi viền cảnh báo khi 1/5 thiếu giải trình); lưu nháp không yêu cầu đủ.
**Điểm phiếu** = Σ(điểm × trọng số tiêu chí) làm tròn 4 chữ số (`ScoringCalculator.ComputeTaskScore`). Mẫu theo nguồn/vai trò (mặc định, v1): PM→Member 4 tiêu chí (35/25/20/20), TL→Member 4 (35/25/20/20), PM→TL 4, Head→PM 4, Mentor 5 (30/20/20/15/15), Self 0 tiêu chí – xem CYC-02.T3. Mẫu dùng là mẫu **gắn với phiếu lúc sinh** (`TemplateId`), không đổi khi mẫu của kỳ sửa sau (kỳ đã mở khóa mẫu).

### 5. Điều hướng
Từ TSK-01 (popup); ở chế độ trang đi tới `/tasks`. Không có liên kết sang hồ sơ nhân sự/dự án/kết quả/IDP.

### 6. Từng tab
Mỗi tab (**TSK-02.T\<n\>**) ứng với một phiếu (`TaskFormPage.tsx:111-147`); nhãn hiển thị: **chữ đậm trục `Performance|Potential|Tự đánh giá`** + " · <Dự án>" (hoặc " · <Vai trò>" nếu phiếu không có dự án) + tag trạng thái; chuỗi đầy đủ `<Nguồn> · <Dự án> · <Vai trò> (<alloc>%)` chỉ nằm trong tooltip (`title`) của nhãn tab, không hiện trực tiếp (Chưa thực hiện, Đang lưu nháp, Đã nộp, Đã hết hạn, Miễn trừ). Trục: Mentor = "Potential", Self = "Tự đánh giá", PM/TL/Head = "Performance". Panel (`SingleTaskPanel`, key theo `taskId-rowVersion` nên **remount sau mỗi lần lưu/nộp**):
- Nếu `canEdit=false` (kỳ không Open, ngoài cửa sổ nộp, hoặc phiếu Submitted/Expired/Waived): tất cả radio/textarea disabled, nút Lưu/Nộp **không hiển thị**. Có một `Alert` xanh (`:289-295`, chỉ khi `canViewPrivateResponse`): "Phiếu đã hoàn thành — không thể chỉnh sửa." (khi `Submitted`) hoặc "Phiếu đã kết thúc đánh giá — không thể chỉnh sửa." (mọi trạng thái khác, kể cả Pending ngoài cửa sổ nộp / Expired / Waived – vẫn tô xanh "success"), nhưng **không giải thích lý do cụ thể** ("chưa đến hạn bắt đầu nộp"/"kỳ đã đóng").
- Với kỳ `Closed` (Q1–Q3): phiếu hiển thị lại điểm/nhận xét/minh chứng đã nộp (`canViewPrivateResponse = isAssignedEvaluator`), chỉ đọc.
- `canViewPrivateResponse=false` chỉ xảy ra ở TSK-03.

### 7. Popup
**TSK-02.M1 – Xác nhận nộp phiếu** (`modal.confirm`, `TaskFormPage.tsx:401-409`): "Xác nhận nộp phiếu đánh giá này? Sau khi nộp, bạn sẽ không thể chỉnh sửa phiếu đánh giá này." OK = lưu + nộp, toast "Đã nộp phiếu đánh giá thành công.". Lỗi BE gán ra form/toast (`handleApiFormError`).

### 8. Khác biệt role
Không khác về giao diện; khác ở mẫu tiêu chí và trục: PM/TL/Head chấm **Performance** (trên đoạn dự án), Mentor chấm **Potential** (5 tiêu chí, 100% số ngày làm việc), nhân sự chỉ viết tự luận. HRBP/Head **không** dùng màn này để chấm người khác (chỉ khi họ được phân công làm đánh giá viên).

### 9. Quan sát UI/UX
- TSK-OBS-8 (sửa): Form khóa có thông báo chung ("Phiếu đã hoàn thành/đã kết thúc đánh giá — không thể chỉnh sửa") nhưng không nêu nguyên nhân (kỳ đã đóng, chưa tới ngày nộp, hết hạn, miễn trừ); thông báo màu xanh "thành công" cả với phiếu Expired/Waived.
- TSK-OBS-9: Không có điểm tổng tạm tính; không có tổng trọng số hiển thị; người chấm không biết phiếu của mình chiếm bao nhiêu % kết quả (chỉ hiện "Allocation / Ngày quy đổi").
- TSK-OBS-10: Nhãn trục "Performance/Potential" (thuật ngữ tiếng Anh) trong tab.
- TSK-OBS-11: Phải nộp từng phiếu (có thể 6–12 tab cho 1 người); header chỉ báo "Đã nộp x/y phiếu".
- TSK-OBS-12: Sau mỗi lần lưu panel remount do `key` theo `rowVersion` – nhập tiếp phải dựa trên dữ liệu đã lưu.
- TSK-OBS-13: Rubric hiển thị như câu trả lời radio dài; giải trình 1/5 chỉ nhắc bằng placeholder.
- TSK-OBS-14: Người dùng nhập nhận xét nhưng "Lưu nháp" không bắt buộc đầy đủ → dễ nhầm đã nộp (trạng thái "Đang lưu nháp").

### 10. Chưa xác minh
- Chưa thử lưu/nộp (cấm ghi). Logic `Draft→Submitted`, lỗi 409 `OUTSIDE_SUBMISSION_WINDOW` suy từ code [E].
- Hành vi khi mở trước `SubmissionStart` (kỳ `Open` nhưng chưa tới ngày nộp): phiếu đã sinh nhưng không sửa được (suy từ `inWindow`).

---

## TSK-03 – Form phiếu theo mã phiếu (`/tasks/:id`, route "legacy")
**Phân loại**: [A] cho người đánh giá; [D] cho HRBP/Head (chỉ xem, không có đường dẫn từ menu). **Bằng chứng**: `TaskFormPage.tsx:39-106` (nhánh `id` 50-57, fallback 79-93), `CycleService.cs:903-955`, `DashboardPage.tsx:316`.

### 1. Thông tin chung
- Đường vào duy nhất trong UI: danh sách "Phiếu đánh giá sắp đến hạn" trên Dashboard nhân viên (`/tasks/${t.taskId}`); còn lại là URL gõ tay.
- Logic: gọi `GET /assessment-tasks/{id}` → lấy `participantId` → nếu tôi là người đánh giá thì tải `by-participant` và hiển thị **cùng giao diện TSK-02** với tab mở sẵn đúng phiếu `id` (nếu `id` là phiếu `Superseded` thì chọn phiếu `canEdit` đầu tiên).
- Nếu `by-participant` lỗi (tôi không phải người đánh giá của người đó) nhưng `GET /{id}` thành công (HRBP/Head): hiển thị **một panel duy nhất** với tiêu đề "Phiếu đánh giá — <Tên>", back về `/tasks`.
- Nếu `GET /{id}` lỗi (nhân viên khác) → khối lỗi "Không thể tải phiếu đánh giá hoặc bạn không có quyền truy cập."

### 3. Phạm vi dữ liệu (BE `GetTaskByIdAsync`)
| Người xem | Truy cập | `canEdit` | `canViewPrivateResponse` | Kết quả đã kiểm chứng |
|---|---|---|---|---|
| Người đánh giá được giao | có | theo luật cửa sổ/kỳ | true | — |
| HRBP (không phải người đánh giá) | có | false | **false** (không thấy điểm/nhận xét) | `hrbp1` GET phiếu của `ducanh`: `response=null` |
| BU Head (không phải người được đánh giá) | có | false | **true** (đọc nội dung riêng, chỉ xem) | `head1`: có response |
| BU Head đang xem phiếu của chính mình | có | false | false | suy từ `isOwnBeingEvaluated` [E] |
| Nhân viên khác | 403 `TASK_ACCESS_FORBIDDEN` | — | — | `hoaian` bị 403 |

### 4–8. Chức năng, popup, tab
Giống TSK-02 cho người đánh giá. Với HRBP/Head chỉ thấy `Descriptions` + (HRBP) thông báo "Nội dung chi tiết điểm và nhận xét riêng của người đánh giá được bảo mật." hoặc (Head) toàn bộ nội dung phiếu ở chế độ chỉ đọc (không có nút Lưu/Nộp).

### 9. Quan sát
- TSK-OBS-15: Có hai route cho cùng màn; `/tasks/:id` ngầm chuyển thành nhóm theo người (không đổi URL).
- TSK-OBS-16: Head có thể đọc nội dung chấm của mọi phiếu (ngoài kết quả Head thấy ở RES) nhưng không có menu dẫn tới; HRBP bị chặn nội dung phiếu ở TSK-03 nhưng lại xem được trong RES-04 (`canViewPrivateDetails` true cho HRBP).
- TSK-OBS-17: Nhân viên không thể mở phiếu của mình khi đóng vai người *được đánh giá* (chỉ có Self); không có màn xem "ai đánh giá tôi".

### 10. Chưa xác minh
- Hiển thị khi Head mở phiếu của chính mình (không có dữ liệu thử).
