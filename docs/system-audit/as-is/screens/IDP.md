# IDP – Kế hoạch phát triển cá nhân (AS-IS)

> Đối chiếu lại với code lúc 09:36 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). `PlansPage.tsx` và `PlanDetailPage.tsx` đã chuyển sang bộ khung `@/shared/list`: **IDP-01 nay có 2 tab** (HRBP/Head/Mentor hiện tại), bảng bỏ cột "Ô 9-Box" và thêm cột "Mentor", "Tiến độ"; bộ lọc 9-Box thu vào "Bộ lọc nâng cao"; `PeriodSwitcher` đã gỡ. BE không đổi. Chi tiết: `_evidence/reconcile-log-B.md`.

Phạm vi: module `IDP` (`DevelopmentPlan`, `DevelopmentPlanItem`). Nguồn: code working tree ngày 15/12/2026 (khoảng 08:25) + quan sát API `GET` bằng các tài khoản `hrbp1`, `head1`, `head2`, `hoaian`, `ducanh`, `thanhcong`, `quochuy`, `thihuong`, `haidang`, `quynhtrang`, `quangminh`. Cả `PlansPage.tsx` và `PlanDetailPage.tsx` đều đã dùng bộ khung danh sách mới `@/shared/list` (bản đầu của tài liệu ghi `PlansPage` chưa chuyển – nay không còn đúng). Không đề xuất giải pháp.

## Mục lục màn hình

| Mã | Tên | Route | Ghi chú |
|---|---|---|---|
| IDP-01 | Danh sách kế hoạch phát triển (IDP) | `/plans` (và nhúng trong `/reports?tab=idp` cho Head, xem `HIS_RPT.md` RPT-02.T2) | 2 tab (`IDP-01.T1` Kế hoạch của nhân sự, `IDP-01.T2` Kế hoạch của tôi) – chỉ hiện ở bản độc lập và chỉ cho người HRBP/Head/Mentor hiện tại; popup `IDP-01.M1` Tạo IDP |
| IDP-02 | Chi tiết kế hoạch phát triển (IDP) | `/plans/:id` | không tab; popup `IDP-02.M1` xác nhận kích hoạt, `IDP-02.M2` Tạo hạng mục thay thế |

Thống kê: 2 route, 2 tab (cả hai thuộc IDP-01, có điều kiện), 3 popup (1 form tạo, 1 hộp xác nhận, 1 form hạng mục thay thế). Bản trước ghi 0 tab.

Giải thích: `DevelopmentPlanStatus` = `Draft` ("Chờ nhân viên xác nhận"), `Active`, `NeedsAttention`, `Completed`, `Cancelled` (BE `Models/Enums.cs:101`). Một IDP gắn **một** `AssessmentResult` (kết quả đánh giá kỳ đã công bố), thuộc **một** nhân viên, do **một** Mentor lập; gồm ≥ 1 hạng mục (`DevelopmentPlanItem`), mỗi hạng mục sinh ra đúng một `DevelopmentGoal` khi nhân viên kích hoạt.

---

## IDP-01 – Danh sách kế hoạch phát triển (IDP)
**Phân loại**: [A]. Phần tạo IDP là [D] (chỉ Mentor hiện tại có kết quả chưa có IDP). Hai bản giao diện cho cùng dữ liệu (độc lập `/plans` và nhúng trong tab của Head). **Bằng chứng**: FE `frontend/src/features/idp/PlansPage.tsx` (route `frontend/src/app/App.tsx:128`); BE `IdpController.List` (`Controllers/IdpController.cs:28-36`), `IdpService.ListAsync` (`Services/IdpService.cs:51-86`), `IdpService.GetEligibleResultsForMentorAsync` (`:24-49`). Ảnh: `screenshots/<role>/plans.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/plans` không có `ProtectedRoute`. BE `[Authorize]` mức controller, phạm vi theo service (mục 3).
- Sidebar: "Kế hoạch phát triển" (`NAV.PLANS`) cùng nhóm "CÔNG VIỆC CÁ NHÂN" như GOL, chỉ dựng cho người **không** phải HRBP/Head/SysAdmin (`MainLayout.tsx:105-117`). HRBP và Head không có menu `/plans`; nhưng Dashboard HRBP và Dashboard Head có thẻ "Nhân viên chưa có IDP" trỏ vào `/plans` (`HrbpDashboard.tsx:108-111`, `HeadDashboard.tsx:61`), và Dashboard cá nhân có nút "Kế hoạch phát triển (n)" (`DashboardPage.tsx:255`). Với Head, `/plans` tô sáng mục "Phát triển & báo cáo" (`MainLayout.tsx:155,209`). Head còn có bản nhúng cùng danh sách trong tab IDP của `/reports` (xem tab ở `HIS_RPT.md`).
- Mục đích theo code: theo dõi IDP "gắn với kết quả đánh giá 9-Box" (phụ đề trang: "Theo dõi lộ trình phát triển năng lực gắn với kết quả đánh giá 9-Box.", `PlansPage.tsx:252`), kèm điểm vào tạo IDP từ kết quả đã công bố.
- Đối tượng: nhân viên (xem/kích hoạt IDP của mình), Mentor (lập IDP cho mentee), HRBP/Head (giám sát).

### 2. Bố cục giao diện
**Bản độc lập** (`embedded=false`, `PlansPage.tsx:248-256`): khung `ListLayout` (chiều cao khớp viewport, chỉ bảng cuộn) – `PageHeader` (breadcrumb "Phát triển năng lực / Kế hoạch phát triển cá nhân (IDP)", tiêu đề "Kế hoạch phát triển cá nhân (IDP)", phụ đề; nút "Tạo IDP từ kết quả đã công bố" ở góc phải, **chỉ khi** `GET /development-plans/eligible-results` trả ≥ 1 bản ghi) → `PageTabs` (xem mục 6; chỉ khi `managesOthers`) → `FilterBar` → `DataTable` (gồm phân trang).
- `FilterBar` (`:186-224`): ô tìm ("Tìm theo kế hoạch, nhân sự, Mentor..."); "Năm" (nhãn "Tất cả" đổi thành **năm hiện tại**, thêm 2 lựa chọn năm sau/năm trước); "Kỳ đánh giá" (Tất cả/Q1–Q4); "Trạng thái" (5 trạng thái IDP: Chờ nhân viên xác nhận, Đang thực hiện, Cần bổ sung mục tiêu, Hoàn thành, Đã hủy); **"Bộ lọc nâng cao"** (nút thu gọn) chứa "Ô 9-Box" (Ô 1–9 hoặc "Chưa có ô"); nút "Đặt lại" (disabled khi không lọc). `PeriodSwitcher` **không còn** dùng.
- Cột (`:152-168`): **Nhân sự** (chỉ ở tab "Kế hoạch của nhân sự" và bản nhúng; tên là link tới `/plans/:id`) | **Kế hoạch phát triển** (tiêu đề, chữ thường, **không còn là link**) | **Mentor** (ẩn khi người xem chỉ là Mentor thuần, không HRBP/Head, ở tab "của nhân sự") | **Tiến độ** (trung bình tiến độ các mục tiêu liên kết của các hạng mục, `linkedGoalProgress ?? 0`; sắp xếp được) | **Hạn hoàn thành** | **Trạng thái** (badge) | **Thao tác** (icon mắt "Xem chi tiết"). **Không còn cột "Ô 9-Box"** và không còn dòng phụ "Mentor: …" dưới tên nhân sự; cột đầu và cột Thao tác được ghim; các cột có `dataIndex` sắp xếp phía client.
- Phân trang client: "Hiển thị a – b trên N kế hoạch", "Số dòng/trang" (mặc định 20) (`DataTable` không nhận `pagination`).
**Bản nhúng** (`embedded=true`, trong tab IDP của Head, `:242-246`): không có `ListLayout`/`PageHeader`/`PageTabs`; nút "Tạo IDP…" nằm một hàng riêng căn phải phía trên thanh lọc; `FilterBar` + `DataTable` giữ nguyên, hiển thị **tất cả** kế hoạch phạm vi của Head (không chia tab) với cột Nhân sự và Mentor.
Không có thẻ thống kê, không nút xuất dữ liệu.

### 3. Phạm vi dữ liệu (BẮT BUỘC)
**BE** (`IdpService.ListAsync`):
- HRBP/Head: **mọi** IDP (kể cả `Cancelled`), không lọc theo BU/dự án.
- Role khác: `EmployeeId == me` hoặc thuộc mentee hiện tại của `me` (cùng điều kiện assignment còn hiệu lực hôm nay như GOL).
- Lọc server: `status`. Sắp xếp `CreatedAt` giảm dần. Trả thêm `isOwner`, `isCurrentMentor`.
- `GET /development-plans/eligible-results`: danh sách `AssessmentResult` của **mentee hiện tại của người gọi**, kỳ đánh giá ở trạng thái `Published` hoặc `Closed`, **chưa có** IDP (`r.DevelopmentPlan == null`), mới nhất trước (`IdpService.cs:36-48`). Không giới hạn kỳ gần nhất: mọi kỳ cũ chưa có IDP đều đủ điều kiện. Người không có mentee nhận mảng rỗng.
**FE** (`PlansPage.tsx:33-83`): luôn gọi `GET /development-plans?page=1&pageSize=100` (+ `status` nếu chọn lọc trạng thái); lọc **client** thêm: từ khóa (tiêu đề, tên/mã NV, tên Mentor), kỳ (`periodOf(cycleName, dueOn)`: ưu tiên "Qn/YYYY" trong tên kỳ, nếu không thì quý của `dueOn`; `inPeriod`: nếu chọn "Tất cả" quý thì bỏ lọc cả năm, nếu chọn một quý thì chỉ lấy đúng quý của **năm đang chọn**, mặc định năm hiện tại), ô 9-Box (`finalBox`), và tab ("của tôi" = `employeeId === user.employeeId`, "của nhân sự" = còn lại). Số đếm trong nhãn tab tính trên danh sách đã qua lọc từ khóa/kỳ/9-Box (không tính lọc trạng thái phía server). Khớp BE trừ phần lọc kỳ/ô 9-Box/tab chỉ làm trên 100 bản ghi tải về. Với dữ liệu thực (HRBP/Head: 30 IDP) vẫn vừa trong 100.
**Quan sát API**:
| Tài khoản | số IDP thấy | trạng thái | số kết quả đủ điều kiện tạo IDP |
|---|---|---|---|
| `hrbp1`/`head1`/`head2` | 30 | Draft 8, Active 17, Completed 5 | `hrbp1`:0, `head1`:2, `head2`:0 |
| `ducanh` | 4 | Draft 2, Active 1, Completed 1 | 11 |
| `thanhcong` | 6 | Draft 2, Active 3, Completed 1 | 4 |
| `quochuy` | 6 | Active 3, Completed 2, Draft 1 | 9 |
| `haidang` | 3 | Active 3 | 7 |
| `hoaian` | 3 | Active 1, Draft 1, Completed 1 | 0 |
| `thihuong`, `quangminh` | 1–2 | – | 0 |
| `quynhtrang` | 1 | Completed 1 | 10 |
30 IDP thuộc ba kỳ Q1, Q2, Q3/2026 (10 mỗi kỳ); không IDP nào thuộc Q4/2026 (kỳ `Draft`). Mỗi IDP có đúng 1 hạng mục; 8 IDP `Draft` chưa sinh mục tiêu; không IDP nào có `careerDirection`/`reason`/`attentionReason`/`startOn`.

### 4. Chức năng
| Chức năng | Ai thực hiện | Đối tượng | Điều kiện | Kết quả | Popup/chuyển màn/đổi trạng thái | API | Phân loại |
|---|---|---|---|---|---|---|---|
| Xem danh sách | mọi role | IDP trong phạm vi | – | bảng | – | `GET /development-plans` | [A] |
| Tìm / lọc trạng thái, năm, kỳ, ô 9-Box; chuyển tab "của nhân sự"/"của tôi" | mọi role (tab: HRBP, Head, Mentor hiện tại) | danh sách | – | lọc (năm/kỳ, ô 9-Box, tìm kiếm, tab ở client; trạng thái ở server) | – | `?status=` | [A] |
| Tạo IDP từ kết quả đã công bố | **Mentor hiện tại** của nhân viên | `AssessmentResult` chưa có IDP | FE: chỉ hiện nút khi có kết quả đủ điều kiện. BE (`CreateFromResultAsync`, `IdpService.cs:103-156`): kỳ `Published`/`Closed` (`CYCLE_NOT_PUBLISHED`), là Mentor hiện tại (`CURRENT_MENTOR_REQUIRED`), chưa có IDP (`DUPLICATE_IDP`), ≥1 hạng mục | tạo IDP `Draft` (MentorId = người tạo) | mở `IDP-01.M1` | `POST /results/{resultId}/development-plan` | [A]/[D] |
| Mở chi tiết | mọi role trong phạm vi | 1 IDP | – | `/plans/:id` | tiêu đề (liên kết) hoặc biểu tượng mắt | – | [A] |
| Sửa IDP nháp | Mentor hiện tại | IDP `Draft` | BE có `PATCH /development-plans/{id}` (thay toàn bộ hạng mục) | – | **không có UI** | `PATCH` | [B] |
| Hủy IDP nháp | Mentor hiện tại | IDP `Draft` | BE có `POST …/cancel` (lý do bắt buộc) | `Draft → Cancelled` | **không có UI** | `POST /development-plans/{id}/cancel` | [B] |
| Xuất dữ liệu | – | – | – | không có | – | – | không có |

### 5. Điều hướng & liên kết
- Đến từ: sidebar (không phải HRBP/Head), Dashboard (thẻ/nút), tab IDP của Head, tab "Phát triển cá nhân" của hồ sơ nhân sự, liên kết "Xem IDP liên kết" ở tab Kết quả của hồ sơ nhân sự (`EmployeeTrackingView.tsx:323`), Mentoring chi tiết (nút "Xem chi tiết" ở bảng kế hoạch, `MentoringDetailPage.tsx:191`).
- Đi tới: `/plans/:id` (IDP-02). Click vào dòng không mở; chỉ liên kết tên nhân sự (ở tab "của nhân sự"/bản nhúng) và icon "Xem chi tiết" (tiêu đề kế hoạch không còn là link; ở tab "Kế hoạch của tôi" chỉ còn icon).
- Sau tạo thành công: toast "Đã tạo kế hoạch phát triển (IDP) ở trạng thái Nháp.", đóng popup, làm mới danh sách và danh sách kết quả đủ điều kiện; ở lại danh sách.
- Không liên kết trực tiếp sang hồ sơ nhân sự hay kết quả đánh giá từ danh sách (danh sách không còn hiển thị ô 9-Box; chỉ lọc được theo ô 9-Box trong "Bộ lọc nâng cao").

### 6. Từng tab
Tab chỉ có ở **bản độc lập** và chỉ khi `managesOthers = isCurrentMentor || isHrbp || isHead` (`PlansPage.tsx:32,77`); nhân viên/PM/TL/Mentee thuần **không thấy thanh tab** (chỉ có danh sách "của tôi"). Tab lưu trong URL (`?tab=team|mine`, `syncUrl: !embedded`); mặc định `team` khi `managesOthers`, ngược lại `mine`.
#### IDP-01.T1 – Kế hoạch của nhân sự (mặc định cho HRBP/Head/Mentor hiện tại)
- Nhãn "Kế hoạch của nhân sự (n)". Đối tượng: IDP có `employeeId` ≠ tôi trong phạm vi BE (Mentor: mentee hiện tại; HRBP/Head: mọi người khác). Có cột "Nhân sự"; cột "Mentor" ẩn nếu người xem chỉ là Mentor (không HRBP/Head). Câu rỗng: "Chưa có kế hoạch phát triển nào của nhân sự bạn phụ trách."
#### IDP-01.T2 – Kế hoạch của tôi
- Nhãn "Kế hoạch của tôi (n)". Đối tượng: IDP có `employeeId` = tôi; không có cột "Nhân sự"; có cột "Mentor". Câu rỗng: "Bạn chưa có kế hoạch phát triển cá nhân nào." + "Mentor sẽ lập IDP cho bạn sau khi kết quả đánh giá được công bố." Với HRBP/Head tab này hầu như luôn rỗng (họ không phải đối tượng lập IDP) [E: chưa quan sát bằng giao diện].
- Bộ lọc dùng chung hai tab (cùng state); đổi tab giữ nguyên lọc. Bản nhúng của Head (`/reports?tab=idp`): không tab, state lọc cục bộ không ghi URL.

### 7. Popup / Modal / Form
#### IDP-01.M1 – Tạo kế hoạch phát triển (IDP)
- Mở từ nút "Tạo IDP từ kết quả đã công bố". Mặc định: `dueOn` = hôm nay + 90 ngày; một hạng mục rỗng (`dueOn` = hôm nay + 60 ngày, mặc định năng lực).
- Nhóm: (1) **Kết quả đánh giá của Mentee** (select; nhãn "Tên (Tên kỳ · Ô n | · Thiếu DL)" – không còn mã NV, `PlansPage.tsx:270-276`); (2) Tiêu đề kế hoạch IDP (≤ 200); (3) Hạn hoàn thành tổng thể; (4) danh sách động "Các năng lực cần phát triển (mỗi mục sinh một mục tiêu khi nhân sự kích hoạt)": mỗi thẻ gồm Loại năng lực, Năng lực, Mức hiện tại, Mức mục tiêu (`CompetencyFields`), Hoạt động thực hành, Tiêu chí hoàn thành, Hạn mục tiêu; nút "Thêm hạng mục", biểu tượng xóa (khi > 1 hạng mục).
- Validate FE: tất cả bắt buộc; mức đích > mức hiện tại. BE (`ValidatePlanInput`, `IdpService.cs:401-415`): tiêu đề IDP ≤ 200, ≥1 hạng mục, mỗi hạng mục có tiêu đề ≤ 200 và tiêu chí ≤ 2000, `CompetencyRules.Validate`. BE **không** kiểm tra ngày (`dueOn` của IDP/hạng mục có thể trước hôm nay hoặc sau hạn tổng thể).
- Lưu: `POST /results/{id}/development-plan` → IDP `Draft`; Hủy: đóng, mất dữ liệu nhập.
- Ghi chú: danh sách kết quả cho phép chọn kết quả "Thiếu DL" (thiếu dữ liệu 9-Box); không có ràng buộc.

### 8. Khác biệt giữa các role trên cùng màn
| | Nhân viên | Mentor | PM/TL | HRBP | Head |
|---|---|---|---|---|---|
| Menu | có | có | có | không | không (qua "Phát triển & báo cáo") |
| Phạm vi | IDP của mình | mình + mentee | như Nhân viên | tất cả | tất cả |
| Nút "Tạo IDP" | không (không có mentee) | có nếu có kết quả đủ điều kiện | không | không (không phải Mentor) | có nếu Head là Mentor (`head1`: 2 kết quả) |
| Thanh tab (T1/T2) | không | có (mặc định T1 "của nhân sự") | không | có (T1 gần như toàn bộ IDP; T2 rỗng) | có ở `/plans` độc lập; không có ở bản nhúng |

### 9. Quan sát UI/UX
- IDP-01-OBS-1 (sửa): Cùng một danh sách IDP có hai giao diện cho Head: `/plans` (độc lập, có header + 2 tab + nút tạo IDP ở header) và `/reports?tab=idp` (nhúng, không tab, không header, nút tạo IDP trên thanh riêng); thẻ dashboard dẫn vào bản độc lập nhưng sidebar tô sáng "Phát triển & báo cáo" (`MainLayout.tsx:155`). Back-link của chi tiết IDP đưa Head về `/reports?tab=idp` (`PlanDetailPage.tsx:108`), không về `/plans`.
- IDP-01-OBS-2: HRBP không có menu và không có bản nhúng nào cho IDP; chỉ đến được qua thẻ dashboard "Nhân viên chưa có IDP" (`HrbpDashboard.tsx:108-111`) mà thẻ này dẫn vào **danh sách IDP đang có**, không phải danh sách nhân viên chưa có IDP (con số 41 trên Dashboard Head không có bảng tương ứng).
- IDP-01-OBS-3: Số liệu "chưa có IDP" không thống nhất: Dashboard dùng IDP `Draft/Active/NeedsAttention` (41 nhân sự không có IDP, `ReportingService.cs:202-209`), còn tổng quan Phát triển của Head dùng mọi IDP không hủy (kể cả `Completed`) ⇒ 19/58 nhân sự có IDP, tức 39 chưa có (`ReportingService.cs:29-31`).
- IDP-01-OBS-4 (sửa): Kỳ đánh giá không có cột riêng dù bộ chọn Năm/Kỳ lọc theo nó và mỗi IDP luôn thuộc một kỳ (người xem chỉ thấy kỳ nếu tên IDP có tiền tố như "Q3 · …" ở dữ liệu mẫu). Cột "Mentor" nay là cột riêng (trước đây là dòng phụ dưới tên nhân sự).
- IDP-01-OBS-5 (sửa): Lọc kỳ chạy ở client trên tối đa 100 bản ghi đã tải; khi chọn một quý thì chỉ hiện IDP của **năm đang chọn** (mặc định năm hiện tại, `inPeriod` ở `shared/utils/period.ts`), còn để quý "Tất cả" thì bỏ lọc cả năm lẫn quý – ô Năm vẫn bấm được nhưng không có tác dụng khi quý là "Tất cả"; nhãn lựa chọn mặc định của ô Năm là năm hiện tại (không phải "Tất cả") (`PlansPage.tsx:202-216`).
- IDP-01-OBS-6: Nút tạo IDP biến mất hoàn toàn khi không có kết quả đủ điều kiện, không có thông báo giải thích vì sao Mentor không tạo được (Mentor có thể không biết cần kỳ đã công bố). Thông báo ở hồ sơ nhân sự ("IDP chỉ tạo được từ kết quả của kỳ đã công bố, bởi Mentor hiện tại", `EmployeeTrackingView.tsx:412`) không hiện ở đây.
- IDP-01-OBS-7 (đã giải quyết): danh sách nay dùng `PLAN_STATUS_META` chung (`PlansPage.tsx:22,165,222`) nên nhãn trạng thái khớp chi tiết/hồ sơ ("Chờ nhân viên xác nhận", "Cần bổ sung mục tiêu", `labels.ts:85-91`).
- IDP-01-OBS-8 (đã giải quyết một phần): `PlansPage` nay dùng bộ khung `@/shared/list` như `GoalsPage`. Còn khác: Goals có cột STT và công tắc "Chỉ quá hạn", Plans không có STT nhưng có bộ lọc Năm/Kỳ và "Bộ lọc nâng cao"; Goals tải 20 bản ghi, Plans tải 100.
- IDP-01-OBS-9 (đã hết hiệu lực): cột "Ô 9-Box" có tô màu không chú giải đã bị gỡ khỏi bảng; ô 9-Box chỉ còn ở bộ lọc nâng cao và ở IDP-02.
- IDP-01-OBS-11 (mới): Ô 9-Box – thông tin cốt lõi của IDP – không còn hiển thị trong danh sách nhưng vẫn lọc được (ẩn sau "Bộ lọc nâng cao", `PlansPage.tsx:189-199`).
- IDP-01-OBS-12 (mới): Tab "Kế hoạch của tôi" luôn hiện cho HRBP/Head (vì `managesOthers`) dù họ không có IDP cá nhân; HRBP/Head không có menu `/plans` nhưng khi vào bằng URL mặc định rơi vào tab "của nhân sự".
- IDP-01-OBS-10: BE hỗ trợ sửa IDP nháp và hủy IDP nháp nhưng FE không có; Mentor lập IDP sai chỉ có thể chờ nhân viên kích hoạt (không thể sửa/hủy từ UI).

### 10. Chưa xác minh
- Ảnh chụp; thao tác `POST` (tạo IDP) chưa chạy.
- Chưa mở màn bằng `sysadmin` (IDP chỉ theo mentee của nó) [E].
- Không có IDP `Cancelled`/`NeedsAttention` trong dữ liệu mẫu nên nhánh hiển thị tương ứng chưa quan sát bằng dữ liệu thật.

---

## IDP-02 – Chi tiết kế hoạch phát triển (IDP)
**Phân loại**: [A]; nút kích hoạt [D] (chỉ chủ IDP khi `Draft`); luồng thay thế [D] (chỉ khi IDP `NeedsAttention`, chưa có dữ liệu mẫu). **Bằng chứng**: FE `frontend/src/features/idp/PlanDetailPage.tsx` (route `App.tsx:129`); BE `IdpController` (`:38-84`), `IdpService.GetByIdAsync` (`:88-101`), `ActivateAsync` (`:204-254`), `AddReplacementItemAsync` (`:282-325`), `ConfirmReplacementItemAsync` (`:327-386`), `GoalService.RefreshLinkedPlanStatusAsync` (`GoalService.cs:609-643`). Ảnh: `screenshots/<role>/plans-detail.png` (ảnh: chờ).

### 1. Thông tin chung
- Route `/plans/:id`, không `ProtectedRoute`. BE `GET /development-plans/{id}` cho: chủ IDP, Mentor hiện tại của chủ IDP, HRBP, Head; người khác 403 (`IdpService.cs:97-98`).
- Tới từ: IDP-01, tab hồ sơ nhân sự, Mentoring. Back-link: Head → `/reports?tab=idp` (nhãn "Danh sách IDP"); role khác → `/plans`.
- Mục đích: hiển thị cơ sở lập kế hoạch (9-Box, gợi ý), các hạng mục và mục tiêu liên kết; chủ IDP kích hoạt; Mentor thay thế hạng mục có mục tiêu bị hủy.

### 2. Bố cục giao diện
Trang cuộn thường (không `ListLayout`). Header (`PlanDetailPage.tsx:106-138`: tiêu đề "Kế hoạch phát triển: <tên>", phụ đề: badge trạng thái + "<kỳ> · <Tên nhân sự>" – **không còn mã NV**), nút "Xác nhận & Kích hoạt IDP" (chỉ khi `Draft` và `isOwner`). Nếu `NeedsAttention`: dải cảnh báo (`attentionReason` hoặc câu mặc định). Panel `Descriptions` (`:152-172`): Nhân sự (chỉ tên), Mentor, Kỳ đánh giá, Hạn hoàn thành, Phân loại 9-Box ("Ô n — tên nhóm" hoặc "Chưa có / Chưa đủ dữ liệu"), Trạng thái; thêm (nếu có) Định hướng phát triển, Cơ sở lập kế hoạch, Gợi ý theo 9-Box. Panel "Hạng mục phát triển & Mục tiêu liên kết (n)" (`:174-249`, `DataTable`): cột **Năng lực** (+ nhãn loại năng lực dòng nhỏ, + badge "Thay thế") | **Mức mục tiêu** (mức hiện tại → mức đích) | **Hoạt động thực hành** | **Hạn** | **Tiến độ** (thanh % của mục tiêu liên kết, hoặc "Chưa sinh mục tiêu") | **Trạng thái** (badge trạng thái mục tiêu liên kết, hoặc "—") | **Thao tác** (`ActionCell`: hành động chính theo điều kiện – "Tạo hạng mục thay thế" / "Xác nhận thay thế" – và/hoặc "Xem mục tiêu"). **Không còn cột "Tiêu chí hoàn thành"** (tiêu chí hạng mục chỉ nhập ở popup tạo/thay thế, không hiển thị lại ở trang chi tiết). Không phân trang (≤20 dòng thì không có thanh phân trang), không tab, không tìm kiếm.

### 3. Phạm vi dữ liệu
- Một IDP, toàn bộ hạng mục (sắp theo `CreatedAt`), tiến độ/trạng thái mục tiêu liên kết lấy từ `LinkedGoal`. Gợi ý 9-Box (`idpSuggestion`) lấy từ `DefaultTemplates.BoxDefinitions[finalBox]` (văn bản mẫu theo ô), không phải nội dung do người lập nhập.
- Cho mọi role có quyền xem: cùng nội dung, khác ở nút. FE không lọc thêm.
- Quan sát API (ví dụ `thanhcong` xem IDP của Trần Quang Minh): trạng thái `Draft`, kỳ Q3/2026, `finalBox=8` "Nhân sự tăng trưởng (Growth Talent)", `idpSuggestion` = "Giao phạm vi trách nhiệm lớn hơn, chuẩn bị cho vai trò dẫn dắt.", 1 hạng mục chưa sinh mục tiêu, `careerDirection`/`reason` = null, `isCurrentMentor=true`.

### 4. Chức năng
| Chức năng | Ai thực hiện | Đối tượng | Điều kiện | Kết quả | Popup/đổi trạng thái | API | Phân loại |
|---|---|---|---|---|---|---|---|
| Xem chi tiết | chủ IDP, Mentor hiện tại, HRBP, Head | IDP | BE 403 người khác | hiển thị | – | `GET /development-plans/{id}` | [A] |
| Xác nhận & kích hoạt IDP | **chủ IDP (nhân viên)** | IDP `Draft` | FE: `Draft && isOwner`. BE: `EmployeeId==me`, `Draft`, ≥1 hạng mục; chạy trong transaction `Serializable` | `Draft → Active`; **tự tạo một `DevelopmentGoal` cho mỗi hạng mục** với `Status=InProgress`, `CreatedById=MentorId của IDP`, `StartOn=hôm nay`, `DueOn=max(hạn hạng mục, hôm nay)`, `Description="Mục tiêu phát triển từ IDP: <tên IDP>"`, `PlanItemId`; hạng mục `ConfirmedByEmployee=true` | `IDP-02.M1` (xác nhận) | `POST /development-plans/{id}/activate` (If-Match) | [A] |
| Tạo hạng mục thay thế | **Mentor hiện tại** | hạng mục có mục tiêu `Cancelled` trong IDP `NeedsAttention` | FE: `NeedsAttention && isCurrentMentor && linkedGoalStatus==='Cancelled'`. BE: cũng yêu cầu `GoalStatus.Cancelled` | thêm hạng mục `IsReplacement` (chưa xác nhận) | `IDP-02.M2` | `POST /development-plans/{id}/replacement-items` | [A]/[D] |
| Xác nhận hạng mục thay thế | **chủ IDP** | hạng mục thay thế chưa xác nhận | FE: `isReplacement && !confirmedByEmployee && isOwner` | tạo mục tiêu `InProgress` mới (`CreatedById = Mentor của IDP`), tính lại trạng thái IDP (`Active`/`Completed`) | không popup | `POST /development-plans/{id}/replacement-items/{itemId}/confirm` | [A]/[D] |
| Mở mục tiêu liên kết | mọi người xem được cả hai | hạng mục có mục tiêu | quyền xem mục tiêu theo GOL | chuyển `/goals/:id` | – | – | [A] |
| Sửa IDP nháp / hủy IDP nháp | Mentor hiện tại | `Draft` | BE có | – | không có UI | `PATCH`, `POST …/cancel` | [B] |

### 5. Điều hướng & liên kết
- Quay lại: Head → `/reports?tab=idp`; khác → `/plans`. Liên kết đi: "Xem mục tiêu" → `/goals/:id`. Không có liên kết tới hồ sơ nhân sự, tới kết quả đánh giá nguồn (BE trả `resultId`, `cycleId` nhưng FE chỉ hiển thị chữ), hoặc sang Mentoring.
- Sau kích hoạt/ thay thế: toast, làm mới `plan`, `plans`, `goals`; ở lại trang.

### 6. Từng tab
Không có tab.

### 7. Popup / Modal / Form
#### IDP-02.M1 – Xác nhận kích hoạt
- Hộp xác nhận (`modal.confirm`): tiêu đề "Xác nhận kích hoạt kế hoạch IDP?", nội dung "Hệ thống sẽ tạo tự động các mục tiêu phát triển ở trạng thái Đang thực hiện (InProgress)." Nút OK gọi API. Không có hủy kèm lý do. Từ chối = đóng hộp.
#### IDP-02.M2 – Tạo hạng mục thay thế cho mục tiêu đã hủy
- Mở từ nút "Tạo hạng mục thay thế" ở hàng có mục tiêu hủy. Điền sẵn năng lực/mức từ hạng mục cũ, `dueOn` = hôm nay + 45 ngày. Trường: năng lực (CompetencyFields), Hoạt động thực hành, Tiêu chí hoàn thành, Hạn. Validate BE: tiêu đề và tiêu chí bắt buộc; `CompetencyRules.Validate`. Lưu: toast "Đã thêm hạng mục thay thế. Chờ nhân sự xác nhận."

### 8. Khác biệt giữa các role trên cùng màn
| | Chủ IDP | Mentor hiện tại | HRBP | Head |
|---|---|---|---|---|
| Xem | có | có | có | có |
| Kích hoạt | có (Draft) | không | không | không |
| Tạo thay thế | không | có (NeedsAttention) | không | không |
| Xác nhận thay thế | có | không | không | không |
| Back-link | `/plans` | `/plans` | `/plans` | `/reports?tab=idp` |

### 9. Quan sát UI/UX
- IDP-02-OBS-1: Nhân viên xác nhận **cả IDP** một lần để sinh mục tiêu; các mục tiêu sinh ra không qua bước "Chờ xác nhận" riêng và có "Người tạo" là Mentor (xem GOL-02-OBS-5). IDP là cơ chế Mentor đề xuất – nhân viên chấp nhận tổng thể; khi nhân viên không đồng ý chỉ có hai khả năng: không bấm kích hoạt (IDP nằm ở `Draft`) hoặc, BE có `cancel` do Mentor (không có UI). Nhân viên không có nút "Từ chối/Yêu cầu sửa IDP" (khác với mục tiêu tạo tay có "Trả về").
- IDP-02-OBS-2: IDP `Draft` (8 bản ghi thực) không có hạn xử lý hay nhắc; không thấy ngày tạo/người tạo trên trang (có `createdAt` trong DTO nhưng không hiển thị).
- IDP-02-OBS-3: "Cơ sở lập kế hoạch" và "Định hướng phát triển" chỉ hiện khi có dữ liệu; không có đường nhập qua UI (hai trường này không có trong form tạo/sửa, chỉ có trong dữ liệu seed/import); trong 30 IDP thật cả hai đều rỗng. Khối "Gợi ý theo 9-Box" là câu mẫu theo ô, không phân biệt nhân viên.
- IDP-02-OBS-4 (sửa): Cột "Thao tác" nay luôn có icon "Xem mục tiêu" ở hàng đã sinh mục tiêu (hàng `Draft` chưa sinh mục tiêu thì ô rỗng); hai hành động chính (tạo/xác nhận hạng mục thay thế) vẫn chỉ xuất hiện khi điều kiện hiếm; nút kích hoạt vẫn nằm ở header, cách xa bảng hạng mục mà nó tác động (`PlanDetailPage.tsx:121-137,213-246`).
- IDP-02-OBS-8 (mới): Trang chi tiết không còn hiển thị "Tiêu chí hoàn thành" của từng hạng mục (chỉ còn ở popup tạo/thay thế và dữ liệu BE), nên nhân viên khi xác nhận kích hoạt IDP không thấy tiêu chí đo lường trên màn này; tiêu chí chỉ xuất hiện ở mục tiêu sinh ra (GOL-02).
- IDP-02-OBS-5: Trạng thái `NeedsAttention` do mục tiêu bị Mentor hủy (`GoalService.CancelAsync` → `RefreshLinkedPlanStatusAsync`, `GoalService.cs:559-562,633-637`) không đặt `AttentionReason` ở code (grep: chỉ seed/importer gán), nên dải cảnh báo luôn dùng câu mặc định khi sinh tự nhiên.
- IDP-02-OBS-6: Đổi Mentor (`MentoringService.cs:295-303`) cập nhật `MentorId` của IDP đang mở sang Mentor mới nhưng không đổi `CreatedById` của mục tiêu đã sinh; "Người tạo" mục tiêu vẫn là Mentor cũ. Việc xác nhận/nghiệm thu mục tiêu theo "Mentor hiện tại" (động), còn hiển thị "Mentor" của IDP theo `MentorId` đã cập nhật.
- IDP-02-OBS-7: Tên gọi và kết nối với kết quả đánh giá chỉ hiển thị dạng chữ; không có liên kết sang kết quả 9-Box nguồn (`/my/results?cycleId=`) từ IDP, trong khi chiều ngược lại (kết quả → IDP) có "Xem IDP liên kết".

### 10. Chưa xác minh
- Luồng `NeedsAttention`/thay thế (chưa có dữ liệu mẫu; không thể `POST`).
- Hộp xác nhận/ảnh giao diện (chờ).

---

## Liên hệ IDP với kết quả đánh giá, Goals và Mentoring (bằng chứng code)
- **Với kết quả đánh giá**: IDP chỉ tạo được từ một `AssessmentResult` của kỳ `Published`/`Closed` (`IdpService.cs:115-116`), 1 IDP/kết quả (`DUPLICATE_IDP`, `:121-122`); IDP lấy `FinalBox` và văn bản gợi ý từ cấu hình 9-Box (`IdpService.cs:421-425`). Việc tạo IDP không phụ thuộc ô 9-Box (kể cả "Thiếu DL"). Cuối cùng kết quả → IDP chỉ do Mentor khởi tạo; HRBP/Head/nhân viên không tạo được.
- **Với Goals**: hạng mục IDP → mục tiêu (1–1 qua `PlanItemId`), trạng thái IDP được tính ngược từ trạng thái mục tiêu: có mục tiêu bị hủy ⇒ `NeedsAttention`; tất cả mục tiêu hiệu lực `Completed` ⇒ `Completed` (`GoalService.cs:609-643`). Dữ liệu thực: 22/22 mục tiêu đều có `planItemId` (không có mục tiêu tự lập trong dữ liệu mẫu).
- **Với Mentoring**: Mentor hiện tại là người duy nhất lập/sửa/hủy IDP; đổi Mentor thì IDP mở được gán sang Mentor mới. Màn Mentoring cũng liệt kê IDP và mục tiêu của mentee (`MentoringService.cs:77-97,154-157`).
- **"Giao task"?**: IDP là nơi Mentor đặt ra danh sách "năng lực + hoạt động thực hành + tiêu chí + hạn" cho nhân viên; nhân viên chỉ có hành động "Xác nhận & kích hoạt" (không từ chối/thương lượng). Sau đó mục tiêu thực thi bởi nhân viên (cập nhật tiến độ) và Mentor nghiệm thu/hủy. Về hình thức đây là kế hoạch giao việc phát triển của Mentor cho mentee, có xác nhận tổng thể của mentee; không liên quan tới `AssessmentTask` (phiếu đánh giá) – hai thực thể không có khóa chung.
