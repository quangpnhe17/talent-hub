# PEOPLECORE – AUDIT MÀN HÌNH VÀ NGHIỆP VỤ THEO ROLE

**Ngày:** 15/12/2026  
**Phiên bản:** 2 (đã đối chiếu source code hiện tại)  
**Phạm vi:** Đối chiếu hiện trạng (AS-IS) với trách nhiệm nghiệp vụ từng role; đề xuất tổ chức màn hình (TO-BE).  
**Trạng thái:** Đề xuất để review. **Chưa sửa code, chưa redesign UI, chưa đổi DB.** Mọi mục TO-BE chỉ là đề xuất, không phải yêu cầu bắt buộc, cho đến khi người dùng chốt ở Mục 12.

## Quy ước

Mức độ tin cậy của từng kết luận:

| Nhãn | Ý nghĩa |
|---|---|
| **[XN]** | Đã xác nhận bằng đọc source code (có trích dẫn `file:dòng`). |
| **[QS]** | Quan sát/nhận xét thiết kế, không phải lỗi chức năng. |
| **[?]** | Chưa xác minh được. |
| **[CHỐT]** | Nghiệp vụ chưa thống nhất, cần người dùng quyết định. |

Đánh giá màn hình: **Giữ** · **Sửa** · **Gộp** · **Tách** · **Bổ sung** · **Loại bỏ**.

Đường dẫn: FE = `frontend/src`, BE = `backend/src/TalentHub.API`.

Phương pháp: đọc routing (`app/App.tsx`), sidebar (`app/MainLayout.tsx`), guard (`app/workspaceAccess.ts`, `ProtectedRoute.tsx`), từng page trong `features/*`, và các service backend tương ứng (`Services/*.cs`). Chưa chạy ứng dụng, chưa kiểm thử trực tiếp bằng trình duyệt. Một số điểm đã được đọc lại trực tiếp để đối chiếu chéo (`ResultService.cs:130-250`, `MentoringService.cs:116-121`, `AuthService.cs:276-292`, `CycleService.cs:1168`).

---

## 1. Tóm tắt kết luận

1. **Cấu trúc 49 màn hình không cần đập đi xây lại.** Phần lớn chức năng có lý do tồn tại. Vấn đề nằm ở: chức năng đặt ở đâu, role nào dùng, thấy dữ liệu của ai.
2. **Vấn đề nghiêm trọng nhất là sidebar loại trừ lẫn nhau theo role** (`MainLayout.tsx:78-142`). Người kiêm nhiệm bị mất toàn bộ không gian cá nhân hoặc không gian hướng dẫn.
3. **Có rò rỉ dữ liệu điểm đánh giá** ở một số đường truy cập (Mục 6), không chỉ là vấn đề UI.
4. **Audit v1 đúng về hướng**, nhưng cần chỉnh: một số nhận định nhẹ hơn thực tế (multi-role), một số chưa đúng (Mentee, cấu hình kỳ của Head).
5. **Mentor đã có một nửa không gian lấy Mentee làm trung tâm** (`MentoringDetailPage`), chưa phải làm lại từ đầu.

---

## 2. Cách sidebar và route hiện hoạt động (nền tảng cho mọi kết luận)

### 2.1 Quy tắc sidebar `[XN]` (`MainLayout.tsx:72-142`)

```text
if (people = HRBP || Head)
    nhóm: QUẢN LÝ NHÂN SỰ, ĐÁNH GIÁ NHÂN TÀI, PHÁT TRIỂN      // KHÔNG có nhóm cá nhân
else if (!SysAdmin)
    nhóm: CÔNG VIỆC CÁ NHÂN (Tasks, Goals, Plans, My results)
    + PHỐI HỢP (Projects nếu PM/TL; Mentoring nếu Mentor/Mentee)
if ((people || SysAdmin) && điều kiện)                         // chỉ thêm Tasks
    nhóm: CÁ NHÂN → chỉ 'Nhiệm vụ đánh giá'
if (SysAdmin)
    nhóm: QUẢN TRỊ HỆ THỐNG
```

Hệ quả:

| Người dùng | Mất gì ở sidebar |
|---|---|
| HRBP / Head | Mục tiêu, Kế hoạch (IDP), Kết quả cá nhân, Lịch sử cá nhân, Dự án của mình, Mentoring cá nhân |
| SysAdmin | Toàn bộ không gian cá nhân (kể cả khi SysAdmin cũng là nhân sự được đánh giá) |
| Member thuần | Menu Dự án (chỉ hiện khi `isCurrentPmOrTl`, `MainLayout.tsx:124`) |
| PM/TL kiêm Mentor | Không mất menu, nhưng dashboard không phản ánh (xem 5.4) |

Các route `/goals`, `/plans`, `/projects`, `/mentoring/:id`, `/my/results`, `/my/history` **không có `ProtectedRoute`** (`App.tsx:70-75,128-130`), nên người bị ẩn menu vẫn vào được bằng URL; quyền thực tế do backend quyết định.

### 2.2 Cách cờ năng lực được tính `[XN]` (`AuthService.cs:276-316`)

- `isCurrentMentor` / `isCurrentMentee`: có `MentorAssignment` đang hiệu lực hôm nay.
- `isCurrentPmOrTl`: có `ProjectAssignment` role PM hoặc TL đang hiệu lực. **Không kiểm tra `Project.Status`** → vẫn `true` trên dự án đã đóng nếu assignment chưa đóng (`:287-291`).
- Cờ chỉ được tính tại thời điểm login/refresh/`/auth/me`; phân công bắt đầu sau đó chỉ xuất hiện menu khi refresh `[QS]`.

### 2.3 Hai tầng guard không đồng nhất `[XN]`

`workspaceAccess` (`workspaceAccess.ts`): `people` = HRBP||Head; `employees` = +SysAdmin; `accounts` = SysAdmin+HRBP+Head; `audit` = SysAdmin.
Guard thực chất nằm ở backend service (`_currentUser.IsXxx`); frontend chỉ ẩn/hiện. Các điểm lệch xem Mục 6.

---

## 3. Audit theo role

Mỗi role gồm: AS-IS đã kiểm chứng → Vấn đề nghiệp vụ → TO-BE đề xuất → Sidebar đề xuất.

### 3.1 SysAdmin – Quản trị hệ thống

**Trách nhiệm:** quản lý hồ sơ nhân sự gốc, tài khoản, phân quyền, vận hành hệ thống. Không cần xem điểm đánh giá, 9-Box, IDP.

**AS-IS đã kiểm chứng**

| Màn | Hiện trạng | Bằng chứng | Đánh giá |
|---|---|---|---|
| Tổng quan | Nhánh riêng cho SysAdmin thuần: số tài khoản, tài khoản hoạt động, phải đổi mật khẩu, nhật ký 7 ngày. Không có điểm đánh giá. Nếu kiêm HRBP/Head thì nhận dashboard của role đó. | `DashboardPage.tsx:64,71`; `ReportingService.cs:314-319` | Giữ |
| Danh sách nhân sự | Thêm/Sửa/Vô hiệu/Kích hoạt chỉ SysAdmin (BE và FE khớp). Lý do vô hiệu hóa bị hard-code, không có ô nhập. | `HeadEmployeeDirectory.tsx:140-145`; `EmployeesPage.tsx:81`; `EmployeeService.cs:367,414,460,552` | Sửa |
| Cột điểm trong danh sách | **SysAdmin thấy Performance, Potential, 9-Box** trong danh sách. | `HeadEmployeeDirectory.tsx:109-111`; `EmployeeService.cs:97,108-124` | **Sửa (lộ dữ liệu)** `[XN]` |
| Chi tiết nhân sự | Route `/employees/:id` không guard, gọi `/employees/{id}/tracking`; backend từ chối SysAdmin → mọi lần bấm "Xem chi tiết" ra lỗi "Không thể tải dữ liệu". | `App.tsx:53`; `EmployeeTrackingView.tsx:74`; `EmployeeService.cs:211-227` | **Sửa (lỗi 403)** `[XN]` |
| Tài khoản & phân quyền | Chỉ SysAdmin có "Cấp tài khoản", "Phân quyền", "Đặt lại mật khẩu". | `AccountsPage.tsx:150,245-248`; `EmployeeService.cs:602,646,693` | Giữ, có sửa nhỏ |
| Nhật ký hệ thống | SysAdmin only (FE và BE khớp). Lọc: search + entityType. Không hiển thị `entityId`, `correlationId`, before/after; không lọc theo ngày/actor/action. | `AuditLogsPage.tsx`; `ReportingService.cs:370,405-412` | Giữ, bổ sung |
| `/my/history`, `/my/results` | SysAdmin vào bằng URL sẽ bị 403 cùng nguyên nhân. | `MyHistoryPage.tsx:7`; `EmployeeService.cs:215-227` | Xem Mục 3.9 |

**Vấn đề nghiệp vụ**

- **[XN]** Chi tiết nhân sự đang là màn "theo dõi năng lực" (5 tab: hồ sơ, kết quả, lịch sử, phát triển, dự án), không phải hồ sơ hành chính. SysAdmin cần một màn hồ sơ hành chính; hiện tại endpoint `GET /employees/{id}` cho phép SysAdmin (`EmployeeService.cs:147`) nhưng không có màn nào gọi nó ngoài luồng Sửa/Vô hiệu.
- **[XN]** Danh sách nhân sự lộ điểm cho SysAdmin, mâu thuẫn với việc chi tiết bị chặn.
- **[XN]** Không có chức năng khóa/mở khóa tài khoản độc lập. `User.Active` chỉ đổi qua vô hiệu hóa nhân sự (`DeactivateAsync`); **không có endpoint** khóa riêng → thiếu ở backend.
- **[XN]** Tạo nhân sự và cấp tài khoản là hai luồng rời nhau; `POST /employees/{id}/account` chỉ gọi được từ nút "Cấp tài khoản" ở màn Tài khoản. Danh sách nhân sự không có cột "đã có tài khoản" dù `EmployeeDto.hasAccount` có sẵn.
- **[XN]** Màn Tài khoản: bộ lọc Vai trò/Trạng thái/Mật khẩu chạy client-side trên 100 dòng đầu (`AccountsPage.tsx:35-50`); chọn nhân sự cấp tài khoản chỉ lấy 100 người đầu (`/employees?status=Active&pageSize=100`) → nhân sự thứ 101 trở đi không cấp được tài khoản. Bộ lọc vai trò `(mask & x) === x` với bit Nhân viên (1) khớp mọi người.
- **[XN]** Không có revoke session, không có trang chi tiết tài khoản.

**TO-BE đề xuất**

| Màn | Đề xuất |
|---|---|
| Danh sách nhân sự (SysAdmin) | **Sửa:** bỏ cột Performance/Potential/9-Box; thêm cột "Tài khoản"; thêm ô nhập lý do vô hiệu hóa; thêm hành động "Cấp tài khoản" ngay trên dòng. |
| Chi tiết nhân sự (SysAdmin) | **Tách:** màn hồ sơ hành chính (thông tin, lịch sử công tác, trạng thái tài khoản, phân công hiện tại). Không dùng `EmployeeTrackingView`. |
| Tài khoản & phân quyền | **Sửa:** lọc server-side, phân trang đầy đủ, chọn nhân sự có tìm kiếm server. |
| Khóa/mở khóa tài khoản | **Bổ sung (cần backend)** `[CHỐT]` (Quyết định D9). |
| Nhật ký hệ thống | **Bổ sung:** lọc ngày/actor/action, xem chi tiết payload. |

**Sidebar đề xuất:** giữ nguyên.

```text
Tổng quan
QUẢN TRỊ HỆ THỐNG
├── Quản lý nhân sự
├── Tài khoản & phân quyền
└── Nhật ký hệ thống
```

Nếu SysAdmin cũng là nhân sự được đánh giá, xem quyết định D3.

---

### 3.2 HRBP – Vận hành nghiệp vụ nhân sự

**Trách nhiệm:** phân bổ nhân sự, dự án, Mentor–Mentee, tổ chức kỳ đánh giá, theo dõi tiến độ, công bố kết quả.

**AS-IS đã kiểm chứng**

| Màn | Hiện trạng | Bằng chứng | Đánh giá |
|---|---|---|---|
| Tổng quan | Dashboard HRBP: KPI nhân sự/dự án/Mentor, quy trình kỳ, phân bổ theo dự án (top 4), trạng thái Mentoring, việc cần xử lý. Không có phần cá nhân. Nếu kiêm Head chỉ thấy dashboard Head. | `HrbpDashboard.tsx`; `DashboardPage.tsx:156-163` | Sửa |
| Nhân sự | Cùng danh sách `HeadEmployeeDirectory` với Head; chỉ đọc. | `HeadEmployeeDirectory.tsx` | Giữ |
| Chi tiết nhân sự | 5 tab; thấy kết quả khi kỳ ở Reviewing/Approved/Published/Closed, thấy breakdown từng nguồn. | `EmployeeService.cs:211-262`; `ResultService.cs:133` | Sửa (xem 6) |
| Tài khoản | Sidebar riêng "Tài khoản" khi HRBP không kiêm Head. Chỉ đọc, cột thao tác trống; backend `GET /users` mở cho HRBP. | `MainLayout.tsx:82`; `AccountsPage.tsx:150,245`; `EmployeeService.cs:579` | **Loại bỏ khỏi menu** |
| Dự án | `WorkspaceProjects`: tab Danh sách + Phân bổ nhân sự. HRBP là role **duy nhất** có quyền ghi (tạo, đổi loại, đóng, gán PM/TL/Member, gán Head). | `HeadProjects.tsx:203-204`; `ProjectService.cs:122,164,213,281,...` | Giữ |
| Chi tiết dự án | Tab Tổng quan + Phân bổ; mọi thao tác ghi gate `isHrbp && Active`. | `ProjectDetailPage.tsx:77,326-399` | Giữ |
| Mentoring | `MentoringPage`: tab Mentor, tab Nhân sự chưa có Mentor; hành động Đăng ký/Phân công/Đổi/Kết thúc/Sửa hồ sơ/Tạm ngưng đều HRBP. | `MentoringPage.tsx:282,353,376,413,525`; `MentoringService.cs:187,241,320` | Giữ |
| Kỳ đánh giá | `/cycles`: danh sách + menu hành động. Tạo/Mở/Hủy/Cập nhật biểu mẫu/Thêm-Loại participant/Thay người/Miễn trừ/Công bố/Đóng đều HRBP. | `CycleService.cs:89,149,223,261,319,337,468,628,1082,1170,1205`; `ResultService.cs:460,488` | Giữ |
| Tiến độ kỳ | Tab tổng quan, độ phủ, danh sách phiếu (lọc role/trạng thái/dự án). Thay người/Miễn trừ khi kỳ Open. | `CycleProgressPage.tsx`; `HrbpTasks.tsx:195` | Giữ |
| Tổng hợp kết quả | `HrbpResults`: lọc, nút "Công bố" (nút dead khi chưa duyệt). | `HrbpResults.tsx:291-295` | Giữ |
| Chi tiết kết quả | Thấy toàn bộ breakdown + nhận xét từng nguồn + hiệu chỉnh trong kỳ Reviewing, **trước khi Head duyệt**. | `ResultService.cs:133,180-210` | **Sửa (6.1)** |
| Báo cáo nhân tài | `TalentReport`. HRBP **không có** báo cáo phát triển (`/reports/development` chỉ Head). | `ReportsPage.tsx:21-24`; `ReportingService.cs:23` | Giữ / bổ sung |
| IDP, Mục tiêu | Không có menu. Backend trả **toàn bộ** cho HRBP. `PlansPage` vào được qua URL, có tab "của nhân sự/của tôi"; nút "Tạo mục tiêu" luôn hiện dù HRBP không tạo được (backend chỉ cho chủ sở hữu hoặc Mentor hiện tại). Không có hành động quản trị nào. | `IdpService.cs:64-72`; `GoalService.cs:49-57,134-137`; `PlansPage.tsx:77`; `GoalsPage.tsx:155-172` | **Bổ sung màn giám sát** |
| Nhiệm vụ đánh giá | Hiện khi có nhiệm vụ. | `MainLayout.tsx:130` | Giữ |

**Vấn đề nghiệp vụ**

- **[XN]** HRBP không có lối vào theo dõi phát triển; HeadDashboard/HrbpDashboard còn trỏ `/plans` – một route không có trong sidebar (`HrbpDashboard.tsx:111`).
- **[XN]** HRBP có thể là participant của kỳ nhưng **không có guard tự-tham-chiếu**: thêm/loại chính mình, Thay người/Miễn trừ phiếu của chính mình, công bố/đóng kỳ chứa kết quả của mình (`CycleService.cs:261,337,1103,1170`). Head có guard (`ResultService.cs:305,358,385`), HRBP không.
- **[XN]** `WaiveTaskAsync` không từ chối phiếu Self trong backend, trong khi Replace có (`CycleService.cs:1103`); UI ẩn nên chưa xảy ra.
- **[QS]** Modal "Thay người" liệt kê mọi nhân sự, nhưng backend yêu cầu Head cho phiếu nguồn Head → người dùng gặp lỗi sau khi chọn.
- **[XN]** Cờ HRBP có thể là Mentor: `MentoringHome` chỉ cho HRBP vào màn quản lý, không vào danh sách Mentee của mình (6.4).
- **[XN]** `POST /cycles/{id}/cancel` **không có UI** → không hủy được kỳ ở trạng thái Draft/Open từ giao diện (`CyclesController.cs:94`).

**TO-BE đề xuất**

| Màn | Đề xuất |
|---|---|
| Tài khoản (menu HRBP) | **Loại bỏ.** Nếu cần trạng thái tài khoản, hiển thị read-only ở hồ sơ nhân sự. Đồng thời xem xét thu hẹp `GET /users` (cần backend) `[CHỐT D4]`. |
| Theo dõi phát triển | **Bổ sung** một màn riêng (tab IDP, Mục tiêu, Mentoring, Nhân sự cần quan tâm) read-only, dùng chung với Head. Tách khỏi `PlansPage`/`GoalsPage` cá nhân. |
| Báo cáo | **Bổ sung** báo cáo phát triển cho HRBP `[CHỐT D6]`. |
| Chi tiết kết quả | **Sửa** phạm vi theo D5. |
| Hủy kỳ | **Bổ sung** nút Hủy kỳ (backend sẵn). |
| Dashboard HRBP kiêm Head | **Sửa** hiển thị đủ cả hai (hoặc tab). |

**Sidebar đề xuất** (giữ như v1, bổ sung nhóm Cá nhân khi D3 chốt):

```text
Tổng quan
QUẢN LÝ NHÂN SỰ
├── Nhân sự
├── Dự án & phân bổ
└── Quản lý Mentoring
ĐÁNH GIÁ NHÂN TÀI
├── Kỳ đánh giá
└── Báo cáo đánh giá
PHÁT TRIỂN NHÂN SỰ
└── Theo dõi phát triển          (mới)
CÁ NHÂN
├── Nhiệm vụ đánh giá (theo điều kiện)
└── Kết quả & lịch sử của tôi    (theo D3)
```

---

### 3.3 BU Head – Quản lý đơn vị

**Trách nhiệm:** nắm tình hình nhân sự, phân bổ, đánh giá năng lực, hiệu chỉnh, phê duyệt, định hướng phát triển.

**AS-IS đã kiểm chứng**

| Màn | Hiện trạng | Bằng chứng | Đánh giá |
|---|---|---|---|
| Tổng quan BU | KPI, việc cần xử lý (rà soát, thiếu dữ liệu, chưa Mentor, chưa IDP), phân bố grade, tiến độ nguồn, xu hướng. **Không có phần cá nhân** (không có `pendingTasksCount`, `upcomingTasks`). Việc "chưa Mentor/IDP" thuộc HRBP/Mentor chứ không phải Head. | `HeadDashboard.tsx:51-62`; `DashboardPage.tsx:156` | Sửa |
| Nhân sự | Cùng `HeadEmployeeDirectory`. | — | Giữ |
| Chi tiết nhân sự | Thấy trạng thái Reviewing trở lên; calibration/review/approve ngay trong màn (`canCalibrate`, `canReviewOrApprove`). Embedded trong Rà soát. | `EmployeeTrackingView.tsx:874-1011`; `ResultService.cs:224` | Giữ |
| Dự án | Cùng `WorkspaceProjects`, ẩn cột TL, **chỉ đọc** ("Tạo dự án" disabled kèm tooltip). Dữ liệu **không giới hạn** theo dự án phụ trách. | `HeadProjects.tsx:188`; `ProjectsPage.tsx:107`; `ProjectService.cs:44` | Giữ |
| Mentoring | `MentoringPage` ở sidebar; chỉ đọc. Còn tab Mentoring trong "Phát triển & báo cáo" là **cùng component**. | `MentoringPage.tsx`; `HeadDevelopment.tsx:97` | **Gộp** |
| Kỳ đánh giá | Cùng `CyclesPage`. | `HeadCycles.tsx` | Giữ |
| Thiết lập kỳ | **Không có wizard riêng**: dùng chung wizard 5 bước HRBP ở chế độ chỉ đọc (`canEditParticipants = isHrbp && isDraft`), mọi nút ghi ẩn/disabled; backend từ chối ghi của Head (`HRBP_REQUIRED`). Copy hướng dẫn "sinh phiếu… mở kỳ" vẫn hiển thị cho Head. | `CycleSetupPage.tsx:157,344`; `HrbpSetup.tsx:153`; `CycleService.cs:89,149,223,261,319,337,468,628,1205` | Sửa (nhỏ) |
| 9-Box | `HeadNineBox` (lọc cycle/project/grade, so sánh kỳ trước, xuất CSV). Dùng chung cho HRBP. | `HeadNineBox.tsx`; `ResultService.cs:83` | Giữ |
| Rà soát & phê duyệt | Menu trỏ tới `HrbpResults` (không phải màn rà soát); phải bấm "Rà soát từng kết quả" để vào `?view=review` (HeadCycleReview). Có nút "Yêu cầu bổ sung" bị vô hiệu hóa. | `CycleResultsPage.tsx:93,136`; `HeadCycleReview.tsx:340` | Sửa |
| Phát triển & báo cáo | 4 tab: Tổng quan, IDP (`PlansPage` embedded), Mentoring (`MentoringPage` embedded), Báo cáo. | `HeadDevelopment.tsx:34-39,97` | Sửa / Gộp |
| Tài khoản | Không có trong sidebar Head (chỉ trong menu avatar); backend vẫn trả `/users`. | `MainLayout.tsx:81,217` | Loại bỏ |
| Nhiệm vụ đánh giá | Hiện cho Head. Head thực tế chỉ chấm **PM** của dự án mà mình là Head phụ trách. | `MainLayout.tsx:130`; `CycleService.cs:1508-1547` | Giữ |
| Cá nhân (mục tiêu, IDP, kết quả) | Không có menu; `/plans` active key bị map sang `/reports`. | `MainLayout.tsx:156` | Bổ sung theo D3 |

**Vấn đề nghiệp vụ**

- **[XN] Phạm vi dữ liệu Head là toàn tổ chức.** `ProjectService.ListAsync:44` (`IsHrbp || IsHead` → thấy tất cả), `EmployeeService` (Head/HRBP/SysAdmin vào mọi nhân sự), `ResultService`. Phân công "BU Head phụ trách dự án" (`ProjectHeadAssignment`) **chỉ dùng để sinh phiếu Head→PM** (`CycleService.cs:378,508,1402,1522`), **không** dùng giới hạn xem hay phê duyệt. Subtitle trang dự án ghi "trong BU" nhưng backend không có BU filter. → `[CHỐT D1]`.
- **[XN] Head Phê duyệt toàn kỳ cần kết quả của chính Head**: guard calibrate/review/approve từng kết quả có, nhưng `ApproveCycle` (`ResultService.cs:430`) chưa xác minh trường hợp kết quả của Head nằm trong kỳ `[?]`.
- **[XN]** Hai đường vào Mentoring (menu `/mentoring` và tab trong Phát triển & báo cáo) cùng component.
- **[XN]** Head thấy tất cả IDP trong một danh sách phẳng, **lẫn cả IDP của chính mình** (`PlansPage` embedded, không tab).
- **[XN]** Head kiêm Mentor không vào được `MyMentoringPage` (6.4).
- **[XN]** `/reports/development` chỉ Head; HRBP không có.

**TO-BE đề xuất**

| Màn | Đề xuất |
|---|---|
| Thiết lập kỳ (Head) | **Sửa nhẹ:** đổi tên "Cấu hình kỳ (chỉ xem)", ẩn bước tạo/sinh phiếu và copy hướng dẫn thao tác. Không cần xây màn mới. |
| Rà soát & phê duyệt | **Sửa:** menu trỏ thẳng `?view=review`; bỏ hoặc cài đặt nút "Yêu cầu bổ sung" (hiện chết). |
| Phát triển & báo cáo | **Tách:** "Theo dõi phát triển" (IDP, Mục tiêu, Mentoring, chỉ đọc, dùng chung HRBP) và "Báo cáo nhân tài". Bỏ tab Mentoring trùng menu hoặc bỏ menu Mentoring riêng, chọn một `[CHỐT D7]`. |
| Tổng quan BU | **Sửa:** bỏ việc thuộc HRBP/Mentor khỏi danh sách "cần xử lý" của Head; thêm khu vực cá nhân nhỏ (phiếu đang chờ) nếu Head có nhiệm vụ. |
| Tài khoản | **Loại bỏ** khỏi menu avatar; thu hẹp `GET /users` `[CHỐT D4]`. |

**Sidebar đề xuất:** giữ nội dung v1, thêm nhóm Cá nhân theo D3.

```text
Tổng quan BU
QUẢN LÝ NHÂN SỰ
├── Nhân sự
└── Dự án & phân bổ
ĐÁNH GIÁ NHÂN TÀI
├── Kỳ đánh giá
├── Rà soát & phê duyệt
└── Ma trận 9-Box
PHÁT TRIỂN NHÂN TÀI
├── Theo dõi phát triển
└── Báo cáo nhân tài
CÁ NHÂN
├── Nhiệm vụ đánh giá
├── Nhân sự tôi hướng dẫn   (nếu là Mentor)
└── Kết quả & lịch sử của tôi (theo D3)
```

---

### 3.4 PM – Quản lý dự án

PM là vai trò phát sinh từ `ProjectAssignment`, không phải role hệ thống.

**AS-IS đã kiểm chứng**

| Màn | Hiện trạng | Bằng chứng | Đánh giá |
|---|---|---|---|
| Tổng quan | Cùng nhánh "Employee": 4 thẻ (phiếu chờ, mục tiêu, IDP, kết quả gần nhất). Không có số dự án phụ trách, nhân sự cần chấm theo nguồn. | `DashboardPage.tsx:82-336` | Sửa |
| Nhiệm vụ đánh giá | Tab "Nhân sự cần đánh giá" (nhóm theo người, hiển thị nguồn và `+N dự án`) và "Tự đánh giá". Không tách theo vai trò/dự án. | `MyTasksPage.tsx:45-60,158-195,284-291` | Sửa nhẹ |
| Form đánh giá | Tab theo trục + dự án ("Performance · ProjectX"); PM/TL/Head cùng nhãn "Performance", nguồn/kỳ chỉ nằm trong tooltip → khó phân biệt khi cùng người có nhiều phiếu. | `TaskFormPage.tsx:111-135` | Sửa |
| Dự án của tôi | **Một danh sách phẳng** gồm mọi dự án có assignment (cả Member, cả đã đóng). Không có cột "vai trò của tôi". Bộ lọc loại dự án chạy client-side sau phân trang → tổng/số trang sai. Subtitle và empty-state ghi "PM hoặc TL". | `ProjectsPage.tsx:107-164,145`; `ProjectService.cs:44-48` | **Sửa** `[XN]` |
| Chi tiết dự án | 2 tab. Không có nội dung riêng cho PM. Mọi người có assignment (kể cả quá khứ) thấy **toàn bộ danh sách assignment với tỷ lệ phân bổ, lịch sử, lý do kết thúc**; chỉ ẩn `AssignedByName`. FE ẩn link nhân sự nhưng dữ liệu vẫn có trong API response. | `ProjectService.cs:86-106,1032-1041`; `ProjectDetailPage.tsx:39-40` | **Sửa (lộ dữ liệu)** `[XN]` |
| Nhân sự phụ trách | Không có route/API/component. | — | **Bổ sung** `[XN]` |
| Mục tiêu / Kế hoạch / Kết quả cá nhân | Có. | `MainLayout.tsx:108-117` | Giữ |

**Vấn đề nghiệp vụ**

- **[XN]** PM đánh giá: Member trong các segment trùng thời gian của mình (`CycleService.cs:1476-1491`), và TL của dự án (`:1494-1506`). PM tự được Head của dự án đánh giá (`:1508-1547`).
- **[XN]** `isCurrentPmOrTl` đúng cả khi dự án đã đóng nhưng assignment còn mở (`AuthService.cs:287-291`).
- **[XN]** Không có `ProtectedRoute` nào ở `/projects`; Member thuần vào được bằng URL và thấy mọi dự án đã tham gia, nhưng menu bị ẩn.
- **[QS]** Không có dữ liệu nào cho thấy PM cần xem 9-Box/điểm nhân viên; hệ thống hiện không trả, đúng nguyên tắc "PM không phải quản lý hồ sơ năng lực".

**TO-BE đề xuất**

| Màn | Đề xuất |
|---|---|
| Dự án của tôi | **Tách thành 3 tab:** Phụ trách (role PM hoặc TL, Active) / Tham gia / Lịch sử. Thêm cột "Vai trò của tôi". Lọc loại dự án chuyển server-side. |
| Chi tiết dự án (không phải HRBP/Head) | **Sửa:** tùy theo D8: Member chỉ thấy chính mình + PM/TL; PM/TL thấy nhân sự trong dự án nhưng không thấy `AllocationPercent` của người khác nếu không cần (cần backend). |
| Nhân sự phụ trách | **Bổ sung dưới dạng tab trong "Dự án của tôi"** hoặc cột trong chi tiết dự án: danh sách người PM/TL phải đánh giá, trạng thái phiếu. Không tạo module lớn. |
| Tổng quan PM/TL | **Sửa:** thẻ "dự án phụ trách", "phiếu cần chấm theo nguồn". |
| Tab "Performance" trong form | **Sửa:** nhãn gồm nguồn + khoảng thời gian. |

### 3.5 Team Lead – Trưởng nhóm kỹ thuật

**AS-IS đã kiểm chứng**

- **[XN] Xác nhận: TL không có nhóm Member riêng.** Không có entity/field/query nào liên kết TL với một tập con Member. TL đánh giá **mọi Member của dự án** trong các segment trùng thời gian; mỗi Member được **mọi TL** của dự án đánh giá (`CycleService.cs:1476-1491,1586-1625`). Nhiều TL trong một dự án: trọng số chia theo số ngày, không theo nhóm.
- TL là participant → chỉ PM của dự án đánh giá (`:1494-1506`).
- UI dùng chung với PM (cùng nhánh sidebar/dashboard, cùng trang Dự án của tôi).

**Vấn đề nghiệp vụ**

- **[QS]** "Nhân sự phụ trách" của TL = toàn bộ Member dự án. Đề xuất v1 "không tự suy ra TL quản lý nhóm riêng" **đúng với code**; muốn TL chấm theo nhóm cần mô hình mới `[CHỐT D10]`.
- Cùng vấn đề UI như PM (3.4).

**TO-BE:** cùng cấu trúc với PM; khác dữ liệu và biểu mẫu. Không tách hệ thống màn.

**Sidebar đề xuất chung PM/TL:**

```text
Tổng quan
TRÁCH NHIỆM DỰ ÁN
├── Dự án của tôi        (tab Phụ trách / Tham gia / Lịch sử)
└── Nhiệm vụ đánh giá
PHÁT TRIỂN CÁ NHÂN
├── Mục tiêu của tôi
├── Kế hoạch của tôi
└── Kết quả & lịch sử đánh giá
```

---

### 3.6 Mentor – Người hướng dẫn

**AS-IS đã kiểm chứng**

| Màn | Hiện trạng | Bằng chứng | Đánh giá |
|---|---|---|---|
| Tổng quan | Dùng chung nhánh Employee, không có số Mentee, Mentee cần hỗ trợ, mục tiêu chờ nghiệm thu. | `DashboardPage.tsx:82-336` | Sửa |
| Nhân sự tôi hướng dẫn | `MyMentoringPage` tab Mentor: danh sách Mentee **đang hướng dẫn** (tên, định hướng, số mục tiêu, tiến độ, trạng thái). Mentee đã kết thúc không còn trong danh sách. | `MyMentoringPage.tsx:35-46,66`; `MentoringService.cs:65-72` | Giữ |
| Chi tiết Mentoring (Mentee) | 4 tab: Tổng quan năng lực, Kết quả đánh giá (Published/Closed), **Kế hoạch & mục tiêu (gộp)**, Lịch sử hướng dẫn (feedback). Viết feedback khi assignment active. **Không có nút tạo IDP/mục tiêu từ đây.** | `MentoringDetailPage.tsx:90,178-224`; `MentoringService.cs:133` | Sửa |
| Kế hoạch (IDP) | Tab "Kế hoạch của nhân sự" (mặc định) / "Kế hoạch của tôi" – **đã tách**, không trộn. Chỉ tạo IDP từ kết quả đã công bố của Mentee. Không sửa/hủy bản nháp. | `PlansPage.tsx:32,74-83,123-137`; `IdpService.cs:24-49,118` | Sửa |
| Mục tiêu | Tab "Mục tiêu của tôi" / "Mục tiêu được giao" (thực chất = của Mentee). Đếm tab và `mineCount/assignedCount` chỉ tính trên trang hiện tại (phân trang server nhưng tách client). Nút "Tạo mục tiêu" luôn hiển thị. | `GoalsPage.tsx:56-72,155-181` | Sửa |
| Chi tiết mục tiêu | Mentor: Xác nhận/Trả về (khi mentee tạo), Hoàn thành, Yêu cầu sửa, Hủy. **Không sửa bản nháp** dù backend có `PATCH goals/{id}`. | `GoalDetailPage.tsx:318-370`; `GoalService.cs:170` | **Sửa** `[XN]` |
| Chi tiết IDP | Chỉ có "Tạo hạng mục thay thế" khi mục tiêu bị hủy. **Không sửa/hủy nháp** dù backend có `PATCH development-plans/{id}` và `POST …/cancel` (không có lời gọi nào trong FE). | `PlanDetailPage.tsx:219`; `IdpService.cs:158,256` | **Sửa** `[XN]` |
| Kết quả cá nhân | Qua `EmployeeTrackingView` (tracking own). | `MyResultsPage.tsx:12` | Giữ |

**Vấn đề nghiệp vụ**

- **[XN]** Mentor đã có không gian lấy Mentee làm trung tâm ở dạng `MentoringDetailPage` + `EmployeeTrackingView` (tab Phát triển, Dự án & Mentoring). Hướng tái tổ chức nhẹ hơn v1: **bổ sung hành động** (tạo IDP/mục tiêu, sửa nháp) vào chi tiết Mentee và **tách tab IDP/Mục tiêu**, thay vì làm lại.
- **[XN]** Mentor cũ/Mentee cũ vẫn mở được `/mentoring/:id` của assignment **đã kết thúc** và đọc **dữ liệu hiện tại** của Mentee (mục tiêu, IDP, kết quả, feedback). Chỉ chặn ghi (`MentoringService.cs:119-121` – `isParticipant` không kiểm tra thời gian). → `[CHỐT D11]`.
- **[XN]** Mentor chỉ đọc feedback do chính Mentor viết: không có Mentee-authored feedback, không có thực thể "buổi hướng dẫn" (`Feedback`: `GoalId?`, `MentorAssignmentId`, `AuthorId`, `Content`, `AcceptanceDecision?`). `AcceptanceDecision` được map nhưng không service nào đọc/ghi.
- **[XN]** Mentor không có cách sửa/hủy nháp IDP hoặc mục tiêu mình tạo; Mentee trả về mục tiêu (Pending→Draft) rồi **không ai sửa được** trong UI (creator Mentor cần `PATCH`, backend cho phép, UI không có).
- **[XN]** Member **không có chức năng yêu cầu điều chỉnh IDP** (không có endpoint, chỉ có Kích hoạt).
- **[QS]** IDP/mục tiêu mô hình hóa gần như "giao việc": mỗi mục IDP sinh `DevelopmentGoal` `InProgress` do Mentor tạo (`IdpService.cs:223-245`), có luồng nghiệm thu Mentor (`request-review` → `complete`/`request-changes`). Điều kiện "progress 100 + ≥1 minh chứng" kiểm ở FE; backend chưa xác minh `[?]`.

**TO-BE đề xuất**

| Màn | Đề xuất |
|---|---|
| Nhân sự tôi hướng dẫn | **Giữ.** Bổ sung tùy chọn xem Mentee đã kết thúc (nếu D11 chốt cho phép). |
| Chi tiết Mentee | **Tách** tab "Kế hoạch & mục tiêu" thành IDP và Mục tiêu; **Bổ sung** hành động Mentor: tạo IDP, tạo mục tiêu, sửa/hủy nháp. |
| Chi tiết IDP / Mục tiêu | **Bổ sung** sửa nháp / hủy nháp (backend sẵn, chỉ thiếu UI). Cân nhắc "yêu cầu điều chỉnh" cho Mentee `[CHỐT D12]` (cần backend). |
| Mục tiêu / IDP cá nhân của Mentor | **Tách hẳn** khỏi danh sách Mentee: "Mục tiêu của tôi" chỉ của bản thân; Mentee xem trong chi tiết Mentee. |
| Dashboard | **Bổ sung** thẻ Mentee, mục tiêu chờ nghiệm thu, Mentee không có IDP. |

**Sidebar đề xuất:** giữ v1 (Nhân sự tôi hướng dẫn / Nhiệm vụ đánh giá / Cá nhân).

---

### 3.7 Member – Nhân viên

**AS-IS đã kiểm chứng**

| Màn | Hiện trạng | Bằng chứng | Đánh giá |
|---|---|---|---|
| Tổng quan | Thẻ cá nhân. | `DashboardPage.tsx:82-336` | Giữ |
| Nhiệm vụ / Phiếu tự đánh giá | Tab Tự đánh giá; Self task trọng số 0; form chỉ có ô nhận xét (không tiêu chí). | `MyTasksPage.tsx`; `CycleService.cs:1553`; `TaskFormPage.tsx:~300` | Giữ |
| Mục tiêu | Tab "Mục tiêu được giao" luôn trống với Member không phải Mentor; nút "Tạo mục tiêu" luôn có. | `GoalsPage.tsx:176-181` | Sửa nhẹ |
| IDP | Không có nút tạo; thông điệp rỗng giải thích. Chỉ Kích hoạt (không yêu cầu điều chỉnh). | `PlansPage.tsx:171`; `PlanDetailPage.tsx:122-136` | Sửa (D12) |
| Kết quả / Lịch sử | `MyResultsPage` và `MyHistoryPage` cùng là `EmployeeTrackingView(self)`, chỉ khác tab mở đầu; `/my/history` không có menu, chỉ từ link dashboard. Backend `GET /me/results`, `/me/history` không được frontend gọi (đường chết). | `MyResultsPage.tsx:12`; `MyHistoryPage.tsx:7`; `ReportsController.cs:28` | **Gộp** |
| Dự án của tôi | **Không có menu**; vào được bằng URL, thấy dự án đã tham gia. Đường gián tiếp: `/my/results?tab=projects`. | `MainLayout.tsx:124`; `MyResultsPage.tsx:9` | **Bổ sung menu** |
| Hồ sơ cá nhân | Menu avatar → `/employees/:ownId` (cùng `EmployeeTrackingView`). | `MainLayout.tsx:216` | Giữ |

**Vấn đề:** Member thấy tỷ lệ phân bổ của mọi đồng nghiệp trong chi tiết dự án (dữ liệu có trong API) `[XN]` → xem D8.

**TO-BE:** thêm lối vào "Dự án của tôi" (chỉ vai trò và thời gian của chính mình + PM/TL); gộp Kết quả/Lịch sử/Hồ sơ thành một màn nhiều tab; ẩn tab "được giao" khi không phải Mentor.

**Sidebar đề xuất:** như v1.

### 3.8 Mentee – Nhân sự được hướng dẫn

**AS-IS đã kiểm chứng**

- Menu Mentoring hiển thị khi `isCurrentMentor || isCurrentMentee` (`MainLayout.tsx:118-128`). Source đã hỗ trợ; ghi chú v1 về backend chạy lệch phiên bản **chưa được xác minh lại**, bỏ khỏi kết luận `[?]`.
- "Người hướng dẫn của tôi" (`MyMentoringPage` – `MyMentor`): thông tin Mentor hiện tại, bảng mục tiêu, "Góp ý từ người hướng dẫn", lịch sử Mentor cũ (`MyMentoringPage.tsx:125-240`). **Đúng yêu cầu**.
- Mentee **không** có chức năng gửi phản hồi cho Mentor (không có feedback do Mentee viết).

**TO-BE:** không cần bộ màn riêng; bổ sung lối "phản hồi về buổi hướng dẫn" nếu cần `[CHỐT D12]`. Sửa quyền để Head/HRBP kiêm Mentee/Mentor thấy được (3.9).

### 3.9 Kiêm nhiều vai trò – hiện trạng đã kiểm chứng

| Trường hợp | Hiện trạng đã kiểm chứng | Bằng chứng |
|---|---|---|
| Head + Mentor | **Mất hoàn toàn** danh sách Mentee của mình: `MentoringHome` rẽ nhánh chỉ theo `people` → luôn `MentoringPage` quản lý. Endpoint `/mentor-assignments/my-mentees` hoạt động, FE chỉ gọi từ `MyMentoringPage`. Vẫn vào được từng Mentee qua `MentoringPage`/`EmployeeTrackingView`. | `MentoringHome.tsx:10`; `MentoringService.cs:65-72`; `MyMentoringPage.tsx:66` |
| HRBP + Mentor | Như trên. | như trên |
| Head/HRBP + Mentee | Không thấy "Người hướng dẫn của tôi". | `MentoringHome.tsx:10` |
| PM + Mentor | Sidebar có cả Dự án + Mentoring; dashboard không thể hiện. | `MainLayout.tsx:118-128`; `DashboardPage.tsx` |
| Mentor + Mentee | `MyMentoringPage` có cả hai tab khi có hai cờ. | `MyMentoringPage.tsx:35-46` |
| HRBP + Head | Dashboard chỉ Head; HRBP-specific không hiển thị. | `DashboardPage.tsx:156-163` |
| SysAdmin + HRBP/Head | Nhánh `people` lấy trước; nhóm QUẢN TRỊ vẫn thêm; có thể trùng "Nhân sự". Dashboard là của Head/HRBP. Tài khoản: HRBP thuần có menu riêng, Head chỉ qua avatar. | `MainLayout.tsx:78-142`; `DashboardPage.tsx:64` |
| Head/HRBP/SysAdmin là người được đánh giá | **Không có menu Kết quả/Mục tiêu/IDP cá nhân.** Bằng URL thì có. | `MainLayout.tsx:104-117` |
| Member → TL giữa kỳ | Phiếu sinh theo **segment** (dự án × role × khoảng ngày × tỷ lệ), nên giữ đúng vai trò từng giai đoạn. Cảnh báo "Snapshot không tự động sinh lại" khi phân công đổi giữa kỳ. | `CycleService.cs:1398-1580`; `ProjectService.cs:~1000` |
| PM dự án A, TL dự án B | Hai phiếu Performance riêng (key theo segment). `TaskFormPage` hiển thị cùng nhãn "Performance" cho PM/TL/Head → khó phân biệt. | `CycleService.cs:1486,1509`; `TaskFormPage.tsx:111-135` |
| Cùng evaluator, cùng participant, nhiều nguồn | Hợp lệ (PM+TL+Mentor); nhóm theo người trong `MyTasksPage`, nguồn hiển thị dạng badge. Replace evaluator cho phép người thay thế đã có phiếu khác của participant → chồng phiếu. | `MyTasksPage.tsx:45-60`; `CycleService.cs:1128-1160` |

**Nguyên tắc TO-BE đề xuất:** quyền và menu **cộng dồn** theo từng cờ, không dùng `if/else if` loại trừ. `MentoringHome` nên chọn view theo cờ: quản lý (HRBP/Head), "Nhân sự tôi hướng dẫn" (Mentor), "Người hướng dẫn của tôi" (Mentee) và hiển thị tab theo tập cờ hiện có.

---

## 4. Danh sách màn hình, tab, popup

### 4.1 Giữ

Danh sách nhân sự (HRBP/Head), Dự án (HRBP quản lý, Head xem), Chi tiết dự án (HRBP), Mentoring quản lý (HRBP), Kỳ đánh giá, Tiến độ kỳ, Tổng hợp kết quả, 9-Box, Rà soát & duyệt (chức năng), Mentor "Nhân sự tôi hướng dẫn", "Người hướng dẫn của tôi" (Mentee), Nhiệm vụ đánh giá, Mục tiêu/IDP chi tiết (luồng nghiệm thu), Nhật ký hệ thống, Tài khoản (SysAdmin).

### 4.2 Sửa

| Màn / thành phần | Nội dung sửa | Căn cứ |
|---|---|---|
| Chi tiết nhân sự (SysAdmin) | 403, cần màn hồ sơ riêng | `EmployeeService.cs:215-227` |
| Danh sách nhân sự (SysAdmin) | Bỏ cột điểm | `HeadEmployeeDirectory.tsx:109-111` |
| Tài khoản | Lọc/phân trang server, chọn nhân sự có tìm kiếm | `AccountsPage.tsx:35-50` |
| Dự án của tôi | Tab Phụ trách/Tham gia/Lịch sử, cột vai trò, lọc server | `ProjectsPage.tsx:107-164` |
| Chi tiết dự án (non-HRBP) | Giảm dữ liệu phân bổ của người khác | `ProjectService.cs:86-106` |
| Rà soát & phê duyệt (Head) | Menu trỏ đúng; nút "Yêu cầu bổ sung" | `HeadCycleReview.tsx:340` |
| Thiết lập kỳ (Head) | Nhãn read-only, bỏ copy thao tác | `HrbpSetup.tsx:~245` |
| Chi tiết kết quả | Rò điểm cho chính Head/HRBP (mục 6.1–6.3) | `ResultService.cs:133,237` |
| Chi tiết IDP/Mục tiêu | Sửa/hủy nháp | `IdpService.cs:158,256`; `GoalService.cs:170` |
| `GoalsPage` | Đếm tab và tách tab theo server | `GoalsPage.tsx:56-72` |
| `PlansPage` | Giới hạn 100 bản ghi client-side | `PlansPage.tsx:47-54` |
| `TaskFormPage` | Nhãn tab theo nguồn + kỳ | `TaskFormPage.tsx:111-135` |
| `CyclesPage` | Tìm kiếm client-side chỉ trên trang hiện tại, `total` sai | `HeadCycles.tsx:56-58` |
| Dashboard Head/HRBP/PM/Mentor | Theo trách nhiệm | mục 3 |
| Modal "Thay người" | Lọc ứng viên theo nguồn | `CycleProgressPage.tsx:~140`; `CycleService.cs:1118` |

### 4.3 Gộp

| Gộp | Căn cứ |
|---|---|
| `/my/results` + `/my/history` + Hồ sơ cá nhân (`/employees/:ownId`) → một màn "Kết quả & lịch sử của tôi" nhiều tab | cùng `EmployeeTrackingView(self)` |
| Mentoring: menu riêng của Head + tab trong Phát triển & báo cáo | `MainLayout.tsx:78`; `HeadDevelopment.tsx:97` |
| Tài khoản: menu HRBP + avatar + 3 link dashboard SysAdmin | `MainLayout.tsx:82,217` |

### 4.4 Tách

| Tách | Căn cứ |
|---|---|
| Chi tiết nhân sự: hồ sơ hành chính (SysAdmin) / theo dõi năng lực (HRBP, Head, Mentor, bản thân) | `EmployeeTrackingView.tsx` (5 tab cho mọi role) |
| "Phát triển & báo cáo" (Head): Theo dõi phát triển + Báo cáo nhân tài | `HeadDevelopment.tsx:34-39` |
| Tab "Kế hoạch & mục tiêu" trong Chi tiết Mentee thành IDP và Mục tiêu | `MentoringDetailPage.tsx:178-212` |

### 4.5 Bổ sung

| Bổ sung | Phụ thuộc |
|---|---|
| Menu "Dự án của tôi" cho Member | Chỉ FE; dữ liệu có (`ProjectService.cs:44`) |
| Nhóm Cá nhân (Mục tiêu, Kế hoạch, Kết quả) cho HRBP/Head/SysAdmin | Chỉ FE (D3) |
| Mentor view cho Head/HRBP kiêm Mentor | Chỉ FE; endpoint sẵn |
| Theo dõi phát triển (read-only) cho HRBP | FE; `GET /reports/development` đang Head only → cần BE (D6) |
| Nhân sự phụ trách (PM/TL) | FE+BE: endpoint "người tôi phải đánh giá" (có thể dùng `my-grouped`) |
| Khóa/mở khóa tài khoản | **BE mới** |
| Lọc nâng cao + chi tiết Nhật ký | BE mở rộng |
| Nút Hủy kỳ | Chỉ FE; `POST /cycles/{id}/cancel` sẵn |
| Sửa/hủy nháp IDP và Mục tiêu | Chỉ FE; endpoint sẵn |
| Yêu cầu điều chỉnh IDP (Member) | **BE mới** (D12) |
| Lý do vô hiệu hóa nhân sự | Chỉ FE; BE nhận `reason` |

### 4.6 Loại bỏ

| Loại bỏ | Căn cứ |
|---|---|
| Menu "Tài khoản" của HRBP (và avatar HRBP/Head) | Trang chỉ đọc, thao tác chỉ SysAdmin |
| Nút "Công bố" bị vô hiệu hóa khi chưa duyệt | `HrbpResults.tsx:291` |
| Nút "Yêu cầu bổ sung" bị vô hiệu hóa (hoặc cài đặt) | `HeadCycleReview.tsx:340` |
| Endpoint không dùng: `GET /me/results`, `/me/results/{id}`, `/me/history`, `GET /assessment-tasks`, `GET /results/{id}/calibrations`, `GET /projects/{id}/assignments` | Không có lời gọi trong `frontend/src`; chỉ loại bỏ khi chốt D13 |
| Mã chết: kiểm tra `!IsSysAdmin && !IsHead` cho HRBP ở role-assign/reset | `EmployeeService.cs:619-623,658,703-707` (luôn sau gate SysAdmin) |

---

## 5. Kết quả đánh giá, nội dung phiếu, dashboard

### 5.1 Ma trận quyền xem kết quả `[XN]` (`ResultService.cs`, `EmployeeService.cs`, `CycleService.cs`)

| Người xem | `GET /results/:id` | Tracking | Phiếu (`GET /assessment-tasks/:id`) |
|---|---|---|---|
| Bản thân (không HRBP/Head) | 403 | Published/Closed; điểm từng nguồn bị cắt; còn coverage | Chỉ phiếu mình là evaluator |
| Mentor | 403 | Published/Closed của Mentee; như trên | Chỉ phiếu mình |
| HRBP xem người khác | Đủ: breakdown từng evaluator, nhận xét, calibration | Reviewing trở lên | `canViewPrivate=false` (không xem nội dung phiếu) |
| Head xem người khác | Như HRBP + `canCalibrate`, `canReviewOrApprove` | Reviewing trở lên | `canViewPrivate=true` (xem nội dung mọi phiếu của người khác) |
| HRBP/Head xem chính mình | `canViewPrivate=false` nhưng **summary giữ điểm từng nguồn** (xem 6.1) | Published/Closed | Ẩn |
| SysAdmin / PM / TL | 403 | 403 | Chỉ phiếu mình |

### 5.2 Màn kết quả theo role

Danh sách kỳ, 9-Box, Rà soát: xem 3.2/3.3. Chi tiết kết quả = `EmployeeTrackingView` tải lại qua `/employees/:id/tracking` (không dùng chính dữ liệu `GET /results/:id`).

### 5.3 Phạm vi dữ liệu PM/TL, Mentor, Head

| Role | Dữ liệu thấy được | Nguồn |
|---|---|---|
| PM/TL | Dự án mình có assignment (kể cả đã đóng/Member); chi tiết dự án gồm mọi assignment; không có kết quả/9-Box của người khác | `ProjectService.cs:44-48,86-106` |
| Mentor | Mentee **hiện tại** trong danh sách; chi tiết `/mentoring/:id` mở được cả assignment đã kết thúc | `MentoringService.cs:65-72,118-121` |
| Head | Toàn bộ (nhân sự, dự án, kết quả); không giới hạn theo dự án phụ trách | `ProjectService.cs:44`; `EmployeeService.cs:97,147,213` |
| HRBP | Toàn bộ, kể cả IDP/mục tiêu của mọi nhân sự; **không** xem feedback Mentor (chỉ Head/participant) | `IdpService.cs:64-72`; `GoalService.cs:93-97`; `MentoringService.cs` |

### 5.4 Dashboard theo role `[XN]`

| Role | Hiện trạng | Thiếu |
|---|---|---|
| SysAdmin thuần | Tài khoản, nhật ký | — |
| HRBP | Quy trình kỳ, dự án, Mentoring, việc cần xử lý | Việc cá nhân; mất khi kiêm Head |
| Head | KPI, duyệt, 9-Box, xu hướng | Việc cá nhân; việc thuộc HRBP/Mentor lẫn vào |
| PM, TL, Mentor, Member | Chung một nhánh | Dự án phụ trách, nhân sự cần chấm theo nguồn, số Mentee |
| PM + Mentor | Như Member | — |

---

## 6. Lỗi và rủi ro dữ liệu đã xác nhận

### 6.1 Rò điểm từng nguồn của chính HRBP/Head `[XN]`
`ResultService.cs:237-250`: cắt `PmScore/TlScore/HeadScore/MentorScore/Raw*` chỉ khi `!viewerIsHead && !viewerIsHrbp`. HRBP/Head xem kết quả của **chính mình** giữ nguyên các điểm đó, và `canViewPrivate=false` không bù được. Calibration log của chính mình cũng được trả (`:210`).

### 6.2 Danh sách và 9-Box lộ kết quả của chính người xem `[XN]`
`ListCycleResults` và nine-box (`ResultService.cs:40,81`) gồm cả dòng của người xem trong kỳ Reviewing/Approved, trong khi tracking giấu đến khi Published.

### 6.3 Drill-down kết quả của chính mình trống `[XN]`
Bấm dòng của mình → `/results/:id/review` → tracking lọc Published/Closed → "Chưa có kết quả" (`EmployeeTrackingView.tsx:~325`).

### 6.4 Head/HRBP kiêm Mentor/Mentee mất giao diện hướng dẫn `[XN]`
`MentoringHome.tsx:10` (xem 3.9).

### 6.5 Assignment Mentoring đã kết thúc vẫn đọc được `[XN]`
`MentoringService.cs:119-121`.

### 6.6 SysAdmin 403 + lộ điểm trong danh sách `[XN]`
Xem 3.1.

### 6.7 Chi tiết dự án lộ phân bổ của đồng nghiệp `[XN]`
`ProjectService.cs:86-106,1032-1041`.

### 6.8 `GetById` nhân sự lộ kết quả cho SysAdmin/Mentor `[XN]`
`EmployeeService.GetByIdAsync:147-190` trả kết quả đã công bố cho mọi người qua `canAccess` (gồm SysAdmin, Mentor hiện tại); comment nói chỉ Head/HRBP/bản thân.

### 6.9 `/users` mở cho HRBP/Head `[XN]`
`EmployeeService.cs:579`. Thao tác ghi đã chặn; dữ liệu danh sách tài khoản (vai trò, active, mustChange) vẫn lộ.

### 6.10 Khác `[XN]`
- Comment `ResultService.cs:176-180` nói HRBP chỉ thấy segment đã sanitize, code thực tế để HRBP như Head → hoặc comment hoặc chính sách sai (D5).
- HRBP không có chặn tự-tham-chiếu (3.2).
- `isCurrentPmOrTl` bỏ qua trạng thái dự án.
- Lọc loại dự án (PM/TL) client-side sau phân trang.
- `CyclesPage` search client-side trên trang hiện tại.
- `GoalsPage` đếm tab theo trang.
- `GET /my-cycles` trả cả kỳ Draft cho mọi người (`CycleService.cs:793`) `[QS]`.
- Nội dung "Đạt tối thiểu 70% cả 3 nguồn" có thể là luật V1 cũ `[?]`.

---

## 7. Chức năng backend chưa có trên frontend

| Backend | Trạng thái FE |
|---|---|
| `POST /cycles/{id}/cancel` | Không có UI |
| `PATCH /development-plans/{id}` | Không có UI |
| `POST /development-plans/{id}/cancel` | Không có UI |
| `PATCH /goals/{id}` | Không có UI |
| `GET /employees/{id}` | Chỉ dùng ở Sửa/Vô hiệu; chưa có màn hồ sơ |
| `POST /employees/{id}/account` | Chỉ từ màn Tài khoản, không từ Nhân sự |
| Tham số `reason` vô hiệu/kích hoạt nhân sự | FE hard-code |
| `GET /me/results`, `/me/results/{id}`, `/me/history` | Không dùng (FE dùng tracking) |
| `GET /assessment-tasks`, `GET /results/{id}/calibrations`, `GET /projects/{id}/assignments` | Không dùng |
| Audit: `entityId`, `correlationId`, payload before/after | Không hiển thị |
| Khóa/mở khóa tài khoản riêng | **Không có cả ở BE** |
| Cycle reopen, export server-side, buổi hướng dẫn, feedback do Mentee viết, yêu cầu điều chỉnh IDP | **Không có ở BE** |

---

## 8. Ma trận Role × Màn hình × Chức năng × Phạm vi dữ liệu (AS-IS đã kiểm chứng)

Ký hiệu: R = đọc, W = ghi, — = không có. Phạm vi: ALL = toàn tổ chức, OWN = bản thân, MEN = Mentee hiện tại, PRJ = dự án có assignment.

| Màn | SysAdmin | HRBP | Head | PM/TL | Mentor | Member/Mentee |
|---|---|---|---|---|---|---|
| Nhân sự (danh sách) | R+W hồ sơ, ALL (thấy cả điểm) | R, ALL (thấy điểm) | R, ALL (thấy điểm) | — | — | — |
| Chi tiết nhân sự (tracking) | 403 | R, ALL | R+W duyệt/hiệu chỉnh, ALL | — | R, MEN, Published | R, OWN, Published |
| Tài khoản | R+W, ALL | R (list), ALL, không thao tác | R, ALL, không thao tác | — | — | — |
| Nhật ký | R, ALL | — | — | — | — | — |
| Dự án (danh sách) | — | R+W, ALL | R, ALL | R, PRJ (kể cả Member/đã đóng) | — | URL: R, PRJ |
| Chi tiết dự án | — | R+W | R | R, PRJ, thấy mọi phân bổ | — | URL: R, PRJ, thấy mọi phân bổ |
| Mentoring quản lý | — | R+W, ALL | R, ALL | — | — | — |
| Mentoring cá nhân | — | không vào được (nếu kiêm) | không vào được (nếu kiêm) | — | R, MEN, W feedback | R, mentor hiện tại + lịch sử |
| Kỳ đánh giá (cấu hình) | — | R+W | R | — | — | — |
| Tiến độ kỳ | — | R+W (Replace/Waive) | R | — | — | — |
| Tổng hợp kết quả | — | R, công bố/đóng | R, duyệt kỳ | — | — | — |
| Rà soát & phê duyệt | — | — | R+W (không tự duyệt mình) | — | — | — |
| 9-Box tổng thể | — | R, ALL | R, ALL | — | — | — |
| Nhiệm vụ đánh giá | — | R+W (phiếu được giao) | R+W (phiếu được giao) | R+W | R+W | R+W (Self; Mentee: Self) |
| Mục tiêu | URL | URL, ALL | URL, ALL | R+W OWN+MEN (nếu Mentor) | R+W OWN+MEN | R+W OWN |
| IDP | URL | URL, ALL | URL/Reports tab, ALL | R OWN | R+W OWN+MEN | R OWN, W Kích hoạt |
| Báo cáo nhân tài | — | R | R | — | — | — |
| Báo cáo phát triển | — | — | R | — | — | — |
| Kết quả/Lịch sử cá nhân | 403 | URL | URL | R OWN | R OWN | R OWN |

---

## 9. Phạm vi và quyền – các điểm không nhất quán cần quyết định

Xem Mục 12.

---

## 10. TO-BE – Ma trận màn hình đề xuất

Đây là đề xuất, **chưa phải** quyền hiện hành, chưa được phê duyệt. ✓ có màn/lối vào, ◐ theo điều kiện/phạm vi, — không cần.

| Màn / chức năng | Admin | HRBP | Head | PM/TL | Mentor | Member | Mentee |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Tổng quan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Quản lý nhân sự (hồ sơ hành chính) | ✓ | — | — | — | — | — | — |
| Nhân sự (theo dõi năng lực) | — | ✓ | ✓ | — | — | — | — |
| Tài khoản & phân quyền | ✓ | — | — | — | — | — | — |
| Nhật ký hệ thống | ✓ | — | — | — | — | — | — |
| Quản lý dự án | — | ✓ | ✓ (xem) | — | — | — | — |
| Dự án của tôi | — | ◐ | ◐ | ✓ | ◐ | ✓ | ◐ |
| Nhân sự phụ trách dự án | — | — | — | ◐ | — | — | — |
| Quản lý Mentoring | — | ✓ | ◐ (xem) | — | — | — | — |
| Nhân sự tôi hướng dẫn | — | ◐ | ◐ | ◐ | ✓ | — | — |
| Người hướng dẫn của tôi | — | ◐ | ◐ | ◐ | ◐ | ◐ | ✓ |
| Kỳ đánh giá | — | ✓ | ✓ (xem cấu hình) | — | — | — | — |
| Theo dõi tiến độ kỳ | — | ✓ | ✓ | — | — | — | — |
| Nhiệm vụ đánh giá | ◐ | ◐ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Tổng hợp kết quả | — | ✓ | ✓ | — | — | — | — |
| Rà soát & phê duyệt | — | — | ✓ | — | — | — | — |
| 9-Box tổng thể | — | ◐ | ✓ | — | — | — | — |
| Công bố/Đóng kỳ | — | ✓ | — | — | — | — | — |
| Theo dõi phát triển (giám sát) | — | ✓ | ✓ | — | — | — | — |
| Mục tiêu / IDP / Kết quả cá nhân | ◐ | ◐ | ◐ | ✓ | ✓ | ✓ | ✓ |
| Báo cáo nhân tài | — | ✓ | ✓ | — | — | — | — |
| Hồ sơ cá nhân | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Các quyền do kiêm nhiệm được **cộng thêm** theo quan hệ nghiệp vụ, không nhân đôi màn. Ma trận mô tả lối vào, không tự động cấp quyền ghi. Một màn "Nhiệm vụ đánh giá" duy nhất hiển thị mọi phiếu (PM/TL/Mentor/Head/Self) phân biệt theo người, kỳ, dự án, vai trò.

---

## 11. Mức độ ưu tiên đề xuất

| P | Vấn đề | Loại | Phụ thuộc quyết định |
|---|---|---|---|
| P0 | Rò điểm từng nguồn/danh sách/9-Box của chính Head/HRBP (6.1–6.3) | Lỗi dữ liệu | D5 |
| P0 | Sidebar loại trừ role → mất không gian cá nhân/hướng dẫn (3.9) | Lỗi cấu trúc | D3 |
| P0 | Head/HRBP kiêm Mentor/Mentee mất giao diện (6.4) | Lỗi | — |
| P0 | Phạm vi dữ liệu Head | Nghiệp vụ | D1 |
| P0 | SysAdmin 403 + lộ điểm danh sách (6.6) | Lỗi | D2 |
| P1 | Mentoring cũ còn đọc dữ liệu hiện tại (6.5) | Lỗi/nghiệp vụ | D11 |
| P1 | Dự án: Member không có menu; PM/TL list phẳng; lộ phân bổ (6.7) | Thiếu/Lỗi | D8 |
| P1 | Sửa/hủy nháp IDP/mục tiêu (UI thiếu) | Thiếu | — |
| P1 | Theo dõi phát triển cho HRBP/Head, tách khỏi màn cá nhân | Thiếu | D6, D7 |
| P1 | PM/TL thiếu "nhân sự phụ trách", dashboard theo trách nhiệm | Thiếu | D10 |
| P2 | Menu Tài khoản HRBP/Head; `GET /users` mở | Thừa | D4 |
| P2 | Gộp Kết quả/Lịch sử/Hồ sơ; Mentoring trùng | Trùng | D7 |
| P2 | Lọc client-side sai (dự án, cycles, goals) | Lỗi nhỏ | — |
| P2 | Chặn tự-tham-chiếu HRBP; Waive Self | Rủi ro | — |
| P2 | Nút chết, endpoint không dùng, mã chết | Dọn dẹp | D13 |

---

## 12. Quyết định nghiệp vụ cần người dùng chốt

Chưa quyết định nào được coi là đã chốt.

| ID | Câu hỏi | Lựa chọn | Ảnh hưởng |
|---|---|---|---|
| D1 | Head quản lý toàn Dev8 hay theo phạm vi riêng (theo `ProjectHeadAssignment`)? | (a) Toàn Dev8, ghi rõ trong tài liệu; (b) Theo dự án phụ trách | (b) cần đổi backend ở employee/project/result/report/9-Box |
| D2 | SysAdmin có được thấy điểm/9-Box? | (a) Không → bỏ cột, thay chi tiết bằng hồ sơ hành chính; (b) Có (giữ hiện trạng, sửa lại 403) | Danh sách + chi tiết |
| D3 | HRBP/Head/SysAdmin có "không gian cá nhân" (Mục tiêu, IDP, Kết quả của mình) trong sidebar không? | (a) Có nhóm Cá nhân; (b) Chỉ qua menu avatar | Sidebar |
| D4 | HRBP/Head có được xem danh sách tài khoản (`GET /users`)? | (a) Không, SysAdmin only; (b) Chỉ trạng thái tài khoản trong hồ sơ nhân sự | BE + menu |
| D5 | Phạm vi xem điểm/nhận xét: HRBP có được xem breakdown từng nguồn như Head? Có xem trước khi Head duyệt? Người được đánh giá (kể cả HRBP/Head) chỉ xem khi công bố? | Nhiều phương án | `BuildResultDetailDto`, list, 9-Box, tracking |
| D6 | HRBP có "báo cáo phát triển" như Head? | Có/Không | `/reports/development` Head-only |
| D7 | Giữ Mentoring ở một chỗ nào cho Head: menu riêng, hay tab trong Theo dõi phát triển? | — | Sidebar Head |
| D8 | Member/PM/TL xem chi tiết dự án ở mức nào (tỷ lệ phân bổ đồng nghiệp, lịch sử)? | Che bớt ở BE / giữ | `ProjectService` DTO |
| D9 | Có cần khóa tài khoản độc lập vô hiệu hóa nhân sự? | Có/Không | BE mới |
| D10 | TL có quản lý nhóm Member riêng không? | (a) Không, TL chấm toàn dự án (hiện tại); (b) Có, cần mô hình team | Sinh phiếu, "nhân sự phụ trách" |
| D11 | Mentor cũ/Mentee cũ có được xem dữ liệu Mentee sau khi kết thúc? Xem trong phạm vi nào? | Không / Chỉ lịch sử cũ / Như hiện tại | `MentoringService` |
| D12 | Member có quyền "yêu cầu điều chỉnh IDP"? Mentee có gửi phản hồi về Mentor? Có thực thể "buổi hướng dẫn"? | — | BE mới |
| D13 | Có dọn endpoint/mã chết (mục 4.6) không? | — | Dọn dẹp |

---

## 13. Chưa xác minh `[?]`

- ScoringCalculator: Head không có `ProjectAssignment` có luôn "thiếu dữ liệu" không (hộp 9-Box của chính Head có thể không tồn tại).
- `ApproveCycleAsync`: xử lý khi kết quả của Head nằm trong kỳ.
- `RequestReviewAsync` (Goals): backend có ép "progress 100 + ≥1 minh chứng" không.
- SysAdmin có truy cập `/plans`, `/goals` qua URL không; hành vi của người vừa HRBP vừa Head trong `MentoringPage`.
- Có link từ trang Mentoring/dự án tới `/employees/:id` cho Mentor hay PM.
- Danh sách `entityType` audit đã đủ so với thực tế ghi log.
- Chưa chạy ứng dụng; chưa kiểm tra trực tiếp trên trình duyệt, chưa xác minh backend đang chạy có đồng bộ với source (nhận định v1 về Mentee "backend lệch phiên bản" chưa được xác nhận lại).
- Các màn nằm ngoài khảo sát chuyên sâu: nội dung bên trong `HeadNineBox`, `TalentReport` chi tiết, `ProjectDetailPage` các modal thao tác.

---

## 14. Nguồn

Source code (đọc trực tiếp): `frontend/src/app/{App,MainLayout,ProtectedRoute,workspaceAccess}.ts(x)`; `features/{employees,accounts,audit,dashboard,history,projects,mentoring,idp,goals,cycles,results,tasks,reports}`; `backend/src/TalentHub.API/Services/{EmployeeService,ProjectService,CycleService,ResultService,MentoringService,IdpService,GoalService,AuthService,ReportingService}.cs`; `Controllers/*`.

Tài liệu khảo sát v1 (chưa đọc lại trong lượt này): `00_INDEX.md` đến `09_COVERAGE_REPORT.md`.

Khi dùng tài liệu này để implement: phân biệt **[XN]** (lỗi đã xác nhận), đề xuất TO-BE (cần phê duyệt) và các mục **[CHỐT]** (chưa thống nhất). Không tự ý mở rộng quyền hoặc đổi DB trước khi chốt Mục 12.
