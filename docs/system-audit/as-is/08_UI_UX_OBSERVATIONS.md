# 08 – Quan sát UI/UX hiện trạng (phục vụ audit)

> Chỉ ghi dấu hiệu + bằng chứng; KHÔNG đề xuất giải pháp, không quyết định loại bỏ chức năng. Bằng chứng file:dòng nằm trong dòng quan sát. Ảnh: `screenshots/INDEX.md`.

**Tổng: 198 quan sát** (đánh mã trong `screens/*.md`).


## Module ACC (10 quan sát)

- **ACC-OBS-1** (ACC_AUD.md): Người dùng kỳ vọng có "Khóa/Mở khóa tài khoản" (nhãn "Đã khóa", bộ lọc "Đã khóa" đều có) nhưng màn không có hành động nào làm việc đó; khóa chỉ xảy ra khi HRBP vô hiệu hóa NHÂN SỰ ở màn Nhân sự (kéo theo đóng phân công và thu hồi phiên). Bằng chứng: `AccountsPage.tsx:242-250,259-289` vs `EmployeeService.cs:~520-545`; `UsersController.cs` chỉ có list/roles/reset-password.
- **ACC-OBS-2** (ACC_AUD.md): Màn nằm ở 2 nơi khác nhau với nhãn khác nhau tuỳ role ("Tài khoản" cứng / "Tài khoản & Phân quyền"); Head chỉ tìm thấy trong menu avatar. `MainLayout.tsx:82,144,216-218`.
- **ACC-OBS-3** (ACC_AUD.md): HRBP thấy nút "Cấp tài khoản" có ô HRBP bật, nhưng không có ô Head/SysAdmin (bị khóa) và không có "Phân quyền" – quyền gán HRBP được cho nhưng không được sửa sau đó; bất đối xứng giữa "cấp" (HRBP được) và "đổi vai trò" (HRBP không). `AccountsPage.tsx:263,325-334`.
- **ACC-OBS-4** (ACC_AUD.md): Bộ lọc Vai trò/Trạng thái/Mật khẩu chỉ lọc trên 100 dòng đầu; không lưu vào URL; "Nhân viên" luôn khớp tất cả. `AccountsPage.tsx:39-63`.
- **ACC-OBS-5** (ACC_AUD.md): Danh sách chọn nhân sự bị giới hạn 100 nhân sự đầu theo mã (`pageSize=100`), không tìm/phân trang phía BE; khi tất cả đã có tài khoản (hiện tại), dropdown rỗng không giải thích. `AccountsPage.tsx:65-69,126,305-313`.
- **ACC-OBS-6** (ACC_AUD.md): Mật khẩu tạm do người cấp nhập và trao tay (không sinh ngẫu nhiên, không gửi mail); thông báo không hiển thị lại mật khẩu sau khi lưu. `AccountsPage.tsx:303-324`.
- **ACC-OBS-7** (ACC_AUD.md): Cột "Vai trò" luôn hiện pill "Nhân viên" cho cả HRBP/Head/SysAdmin (vì bit 1 luôn có) – người SysAdmin hiện 2 pill; không phân biệt vai trò gốc với vai trò thêm. `format.ts:29-37`.
- **ACC-OBS-8** (ACC_AUD.md): Head có thể mở "Phân quyền" trên dòng SysAdmin và trên chính mình (BE cho phép nếu giữ nguyên bit SysAdmin, chỉ chặn Head cuối cùng). `AccountsPage.tsx:263-275`, `EmployeeService.cs:658`.
- **ACC-OBS-9** (ACC_AUD.md): Reset mật khẩu không yêu cầu lý do, không có xác nhận phụ ngoài modal; ghi audit không kèm lý do. `EmployeeService.cs:~712-715`.
- **ACC-OBS-10** (ACC_AUD.md): Chuỗi lỗi chính tả "Tháng tin nhân sự không hợp lệ." (BE `ValidateEmployeeFields`) và "Mật khẩu hiện tại không đóng." (BE `ChangePasswordAsync`) có thể hiện trực tiếp. `EmployeeService.cs:~742`, `AuthService.cs:~233`.

## Module AUD (7 quan sát)

- **AUD-OBS-1** (ACC_AUD.md): Không biết đối tượng nào bị tác động: UI không hiển thị `entityId`; ví dụ `USER_ROLES_UPDATE` chỉ cho thấy người thực hiện, không thấy tài khoản nào bị đổi, không thấy quyền trước/sau (dù BE đã lưu). `AuditLogsPage.tsx:490-523`, `ReportingService.cs:~400-410`.
- **AUD-OBS-2** (ACC_AUD.md): Nhiều hành động hiện mã thô (khoảng 32% bản ghi hiện có) (`AUTH_LOGIN`, `IDP_CREATE`…); nhãn/nhóm FE lệch với mã BE (TASK_REPLACE vs TASK_REPLACE_EVALUATOR; Goal vs DevelopmentGoal). `AuditLogsPage.tsx:20-48`.
- **AUD-OBS-3** (ACC_AUD.md): Tìm kiếm khớp mã tiếng Anh gốc nhưng cột hiển thị nhãn tiếng Việt, nên gõ nhãn đang thấy không ra kết quả.
- **AUD-OBS-4** (ACC_AUD.md): Nhiều bản ghi nghiệp vụ trộn với nhật ký đăng nhập (AUTH_LOGIN chiếm ≈23% ở dữ liệu hiện có), không có bộ lọc theo hành động/khoảng thời gian để loại nhiễu. `ReportingService.cs`/`AuthService.cs`.
- **AUD-OBS-5** (ACC_AUD.md): Mô tả "thao tác phân quyền, tài khoản và thay đổi nghiệp vụ quan trọng" nhưng dữ liệu có cả cập nhật tiến độ mục tiêu, phiếu đánh giá (TASK_SUBMIT 484 dòng) – chiếm phần lớn trang.
- **AUD-OBS-6** (ACC_AUD.md): Cột "Ghi chú / Lý do" gần như luôn "—" ở dữ liệu seed (lý do chỉ có ở một số hành động).
- **AUD-OBS-7** (ACC_AUD.md): Mô tả dashboard SysAdmin nói tra cứu "công bố kỳ đánh giá và hiệu chỉnh điểm 9-Box": các hành động này có trong log (CYCLE_PUBLISH, RESULT_CALIBRATE) nhưng không có bộ lọc "Kỳ đánh giá" riêng cho từng hành động (nhóm `AssessmentCycle` có).

## Module AUTH (10 quan sát)

- **AUTH-OBS-1** (AUTH_NAV.md): Không có luồng "Quên mật khẩu"; khôi phục chỉ qua Reset của HRBP/Head/SysAdmin (ACC-01.M3). Bằng chứng: `LoginPage.tsx` không có liên kết; `UsersController.cs` `reset-password`.
- **AUTH-OBS-2** (AUTH_NAV.md): Chính sách mật khẩu không nhất quán giữa đăng nhập (không kiểm tra) và các nơi khác (≥12 ký tự): demo dùng `123456` (docs/demo-data/DEMO_ACCOUNTS.md) nhưng biểu mẫu đổi mật khẩu yêu cầu ≥12.
- **AUTH-OBS-3** (AUTH_NAV.md): Người đã đăng nhập vẫn vào được `/login` và thấy form đăng nhập (không điều hướng về trang chủ).
- **AUTH-OBS-4** (AUTH_NAV.md): Thông báo lỗi BE "Mật khẩu hiện tại không đóng." (lỗi chính tả "không đóng") tại `AuthService.cs:~233` (hiện ở AUTH-02/NAV-01.M1; FE có thể ghi đè bằng bản dịch nếu có `messageCode`).
- **AUTH-OBS-5** (AUTH_NAV.md): `LoginPage` hard-code tiếng Việt, không dùng bộ i18n cho nhãn (chỉ lỗi API và `AUTH.PASSWORD_CHANGED` qua i18n).
- **AUTH-OBS-6** (AUTH_NAV.md): Người bị buộc đổi mật khẩu không có đường "Đăng xuất" trên form (chỉ có thể đóng tab hoặc điều hướng thủ công) – form không có nút thoát. Bằng chứng: `LoginPage.tsx:103-126`.
- **AUTH-OBS-7** (AUTH_NAV.md): Cưỡng chế chỉ ở FE (xem mục 3).
- **AUTH-OBS-8** (AUTH_NAV.md): Sau đổi mật khẩu bắt buộc, `from` bị bỏ (luôn về `/`), khác với đăng nhập thường.
- **AUTH-OBS-9** (AUTH_NAV.md): Nhiều tab: refresh xoay vòng token; hai tab cùng refresh gần nhau có thể làm một tab gửi token đã thay thế → BE coi là "reuse" và thu hồi cả family (đăng xuất mọi tab). [E] chưa tái hiện (chỉ suy luận từ `AuthService.cs:~150-170`).
- **AUTH-OBS-10** (AUTH_NAV.md): Badge "Nhiệm vụ đánh giá" lấy từ `capabilities.pendingTasksCount` chỉ nạp lúc đăng nhập/refresh (không refetch sau khi nộp phiếu nếu không có `refreshUser`). Bằng chứng: `MainLayout.tsx:70`, `AuthContext.tsx:176-179` (không có nơi gọi).

## Module NAV (13 quan sát)

- **NAV-OBS-1** (AUTH_NAV.md): Nhãn vai trò chỉ phản ánh role cao nhất; không thể biết user đang kiêm HRBP/SysAdmin/PM/Mentor từ Header. `MainLayout.tsx:242,292`.
- **NAV-OBS-2** (AUTH_NAV.md): Trên sidebar, `Tài khoản` xuất hiện ở các chỗ khác nhau theo role (nhóm QUẢN LÝ NHÂN SỰ cho HRBP-không-Head; nhóm QUẢN TRỊ cho SysAdmin; chỉ trong menu tài khoản cho Head) với nhãn khác nhau ("Tài khoản" cứng vs "Tài khoản & Phân quyền" i18n). `MainLayout.tsx:82,144,216-218`.
- **NAV-OBS-3** (AUTH_NAV.md): SysAdmin kiêm HRBP có `/accounts` xuất hiện HAI lần (nhóm nhân sự và nhóm quản trị) cùng một `key` → antd có thể cảnh báo trùng key, cả hai cùng highlight. `MainLayout.tsx:82,144`. (suy ra từ code; không có tài khoản demo mask 11).
- **NAV-OBS-4** (AUTH_NAV.md): Head mở `/mentoring` thì mục được highlight là "Phát triển & báo cáo" thay vì "Hướng dẫn (Mentoring)" (biến `active` tại `MainLayout.tsx:209` gộp `mentoring` vào `/reports`, trong khi `activeKey` tại `:152-155` thì không; mục Mentoring có trong nhóm QUẢN LÝ NHÂN SỰ của Head).
- **NAV-OBS-5** (AUTH_NAV.md): Các mục phụ thuộc kỳ ("Ma trận 9-Box", "Rà soát & phê duyệt") trỏ động sang kỳ khác nhau tùy dữ liệu; khi chưa có kỳ thì cả hai dẫn về `/cycles` (tab bị bỏ). `MainLayout.tsx:58-64,266-269`.
- **NAV-OBS-6** (AUTH_NAV.md): Mục "Lịch sử đánh giá" (`NAV.MY_HISTORY`) có trong từ điển nhưng KHÔNG có trong sidebar; chỉ vào `/my/history` được qua nút "Xem lịch sử các kỳ" trên dashboard nhân viên. `vi.ts:143`, `DashboardPage.tsx:256`.
- **NAV-OBS-7** (AUTH_NAV.md): Các nhãn nhóm menu (QUẢN LÝ NHÂN SỰ, ĐÁNH GIÁ NHÂN TÀI, PHÁT TRIỂN, CÔNG VIỆC CÁ NHÂN, PHỐI HỢP, CÁ NHÂN, QUẢN TRỊ HỆ THỐNG) và vài nhãn mục ("Tài khoản", "Ma trận 9-Box", "Rà soát & phê duyệt", "Phát triển & báo cáo") là chuỗi cứng tiếng Việt, không qua i18n; đổi sang English chỉ đổi một phần menu. `MainLayout.tsx:78-103`.
- **NAV-OBS-8** (AUTH_NAV.md): Hai nhóm tên khác nhau chứa cùng một mục: nhóm "CÁ NHÂN" (người có vai trò quản lý) và "CÔNG VIỆC CÁ NHÂN" (nhân viên) đều chứa "Nhiệm vụ đánh giá". Với HRBP/Head, các mục cá nhân khác (Mục tiêu, Kế hoạch, Kết quả cá nhân) không có trên sidebar nhưng route vẫn mở được (Dashboard HRBP/Head có link `/plans`).
- **NAV-OBS-9** (AUTH_NAV.md): Route không có guard FE (`/projects`, `/mentoring`, `/goals`, `/plans`, `/tasks`, `/my/*`) mở được với mọi role gồm SysAdmin: BE trả 200 rỗng (đã quan sát `GET /projects`, `/mentor-assignments`, `/goals`, `/development-plans` bằng token sysadmin → 200, total 0) nên SysAdmin gõ URL sẽ thấy trang trống chứ không phải 403. Chỉ `/cycles` trả 403 (BE) – khớp FE.
- **NAV-OBS-10** (AUTH_NAV.md): Mục "Nhiệm vụ đánh giá" ở HRBP không phải Head chỉ hiện khi đã từng có phiếu (`totalTasksCount>0`) hoặc PM/TL/Mentor; HRBP không có phiếu mà bị gán phiếu sau đó sẽ thấy mục xuất hiện sau lần đăng nhập/refresh tiếp theo (cờ chỉ nạp lúc đăng nhập). `MainLayout.tsx:130`.
- **NAV-OBS-11** (AUTH_NAV.md): Điều kiện nhóm "Phối hợp" cho nhân viên thường dùng `isCurrentPmOrTl/Mentor/Mentee` = vai trò HIỆN TẠI theo ngày; khi hết hiệu lực mục tự biến mất ở lần nạp sau, nhưng dữ liệu lịch sử vẫn truy cập được bằng URL.
- **NAV-OBS-12** (AUTH_NAV.md): "Hồ sơ cá nhân" mở màn theo dõi năng lực (tab Kết quả đánh giá) chứ không phải thông tin cá nhân; muốn xem thông tin cơ bản/kỹ năng của mình phải bấm tab "Thông tin nhân viên". Không có chỗ nào để nhân viên tự sửa hồ sơ/kỹ năng (chỉ HRBP sửa qua EMP-01.M1). `EmployeeDetailPage.tsx:7`, `EmployeesPage.tsx`.
- **NAV-OBS-13** (AUTH_NAV.md): Ngôn ngữ không được lưu (reset về `vi` mỗi lần tải). `I18nContext.tsx:50-56`.

## Module CYC (23 quan sát)

- **CYC-OBS-1** (CYC.md): Tìm theo tên chỉ lọc trong trang hiện tại nhưng hiển thị lại tổng = số dòng lọc (`HeadCycles.tsx:52-58`).
- **CYC-OBS-2** (CYC.md): Cột "Tiến độ nộp phiếu" (loại Self) lệch với "Tiến độ hoàn thành" ở CYC-03.T1 (tính cả Self + phiếu Expired): Q3 danh sách 99% (148/149), tab Tổng quan 95% (188/197). Cùng một kỳ, hai con số.
- **CYC-OBS-3** (CYC.md): Không có thao tác Hủy kỳ trên UI dù BE hỗ trợ; kỳ `Cancelled` vẫn có thể hiện ra nhưng không có đường vào từ UI (chỉ có trạng thái hiển thị).
- **CYC-OBS-4** (CYC.md): Sau khi tạo kỳ nháp không điều hướng tới bước tiếp theo.
- **CYC-OBS-5** (CYC.md): Tên file/thành phần `HeadCycles`/`HrbpOverview`… gây hiểu nhầm: thực tế dùng chung cho cả HRBP và Head; mô tả "toàn BU" nhưng dữ liệu là toàn hệ thống.
- **CYC-OBS-6** (CYC.md): Hai nhãn thời gian "Kỳ quan sát" và "Thời gian nộp phiếu" nhưng trong wizard (CYC-02) gọi là "Thời gian đánh giá"/"Bắt đầu nộp phiếu" – thuật ngữ không nhất quán.
- **CYC-OBS-2.1** (CYC.md): Nhãn bước 3 "Tiêu chí & thang điểm" hiển thị khối "Biểu mẫu & Trọng số"; nhãn bước 4 "Mẫu phiếu đánh giá" hiển thị "Xem trước phiếu" (`HrbpSetup.tsx:22-28` so với `CycleSetupPage.tsx:163`).
- **CYC-OBS-2.2** (CYC.md): "Xóa khỏi danh sách" thực thi ngay (không xác nhận) – `CycleSetupPage.tsx:80-90` + `ActionCell`.
- **CYC-OBS-2.3** (CYC.md): Với kỳ đã mở, bước 2 & 4 vẫn gọi preview "live" → số liệu có thể không phải phiếu thực (xem mục 3).
- **CYC-OBS-2.4** (CYC.md): Người dùng chọn thêm nhân sự bị giới hạn 100 người đầu.
- **CYC-OBS-2.5** (CYC.md): Cảnh báo thiếu nguồn không chặn mở kỳ; chỉ allocation-conflict/sole-head/0-eligible mới chặn.
- **CYC-OBS-2.6** (CYC.md): Nút "Hủy" ở bước 1 chỉ điều hướng, dễ hiểu nhầm là hủy kỳ/hủy thay đổi.
- **CYC-OBS-2.7** (CYC.md): Bước 5 không có hành động gì cho người không phải HRBP/kỳ không Draft (chỉ "Quay lại").
- **CYC-OBS-2.8** (CYC.md): Thuật ngữ kỹ thuật lộ ra: "Allocation / Quy đổi", "snapshot", "Eligible" (map thành "Đủ ĐK").
- **CYC-OBS-3.1** (CYC.md): Hai "phần trăm hoàn thành" khác nhau cho cùng kỳ (CYC-01 vs T1/T3/T2) vì khác tập phiếu (có/không Self, tính Expired).
- **CYC-OBS-3.2** (CYC.md): Chỉ số "Thiếu dữ liệu Mentor" luôn 0 ở kỳ V2; "Thiếu dữ liệu PM và TL" ở T1 và T3 định nghĩa khác nhau (T1: 5, T3: 0 trên Q3).
- **CYC-OBS-3.3** (CYC.md): Tổng quan không có dòng "BU Head" trong tiến độ theo nguồn (vẫn có ở T3).
- **CYC-OBS-3.4** (CYC.md): "Soạn nhắc nhở" chỉ là sao chép văn bản; không có lịch sử nhắc.
- **CYC-OBS-3.5** (CYC.md): Quy trình hiển thị 5 chặng nhưng không có chặng "Phê duyệt" thực sự khi Approved (map 4 → bỏ chặng 3).
- **CYC-OBS-3.6** (CYC.md): Sau khi chuyển rà soát, Self chưa nộp bị `Expired` – người dùng không còn nộp được; người đó vẫn xuất hiện trong thống kê "chưa hoàn thành" (state `late`).
- **CYC-OBS-3.7** (CYC.md): Sửa/xem chi tiết phiếu ở T2 không cho xem nội dung chấm (HRBP không có quyền xem phản hồi riêng: `canViewPrivateResponse=false` đã kiểm chứng).
- **CYC-OBS-3.8** (CYC.md): Bộ lọc ở T2 không bám URL (khác CYC-01), chuyển tab mất lọc.
- **CYC-OBS-3.9** (CYC.md): Không có chức năng thêm phiếu mới cho kỳ đang mở khi phân công dự án/mentor thay đổi sau khi mở (chỉ thay người).

## Module DSH (23 quan sát)

- **DSH-OBS-1** (DSH.md): Tên trường BE `latestPublishedCycle*` thực chất là "kỳ đã chấm" (gồm Reviewing/Approved). FE Head hiển thị lời chú "Số liệu kết quả đánh giá từ kỳ …" khi khác kỳ đang chọn. `ReportingService.cs:~265`, `HeadDashboard.tsx:33-34,81`.
- **DSH-OBS-2** (DSH.md): Số liệu HRBP/Head là toàn tổ chức nhưng tiêu đề màn ghi "của Business Unit" / "trong BU" (xem DSH-03/04). Bằng chứng: BE không lọc theo đơn vị; `HeadDashboard.tsx:69`, `HrbpDashboard.tsx:266`.
- **DSH-OBS-3** (DSH.md): Đổi kỳ làm nhấp nháy toàn trang (Skeleton thay cả header). `DashboardPage.tsx:43-51`.
- **DSH-OBS-4** (DSH.md): Người kiêm nhiều vai trò (Head+HRBP, SysAdmin+HRBP…) chỉ thấy một dashboard; phần số liệu của role còn lại (console SysAdmin; dữ liệu cá nhân) không có chỗ hiển thị. `DashboardPage.tsx:64-66`.
- **DSH-OBS-5** (DSH.md): HRBP/Head có dữ liệu cá nhân (phiếu, mục tiêu, kết quả) trả về nhưng dashboard của họ không hiển thị phần này; sidebar HRBP/Head cũng không có Mục tiêu/Kế hoạch/Kết quả cá nhân.
- **DSH-OBS-6** (DSH.md): Ô "Chờ đổi mật khẩu" và "Tổng tài khoản" cùng trỏ `/accounts` không kèm bộ lọc; người dùng phải tự lọc "Cần đổi mật khẩu" (ACC-01). `DashboardPage.tsx:106-113`.
- **DSH-OBS-7** (DSH.md): Hai panel dưới chỉ là đoạn mô tả + liên kết trùng với hai nút ở tiêu đề (lặp điều hướng). `DashboardPage.tsx:124-148`.
- **DSH-OBS-8** (DSH.md): Mô tả nói tra cứu "công bố kỳ đánh giá và hiệu chỉnh điểm 9-Box", nhưng bộ lọc "Nhóm đối tượng" của audit không có đủ các nhóm (xem AUD-01). 
- **DSH-OBS-9** (DSH.md): Mặc định chọn kỳ mới nhất kể cả `Draft`; ở dữ liệu hiện tại màn mở lên toàn số 0 cho phần tiến độ (0/52, nguồn "—") trong khi phần kết quả lại là của kỳ Q3 (có chú thích nhỏ). `ReportingService.cs:~212`.
- **DSH-OBS-10** (DSH.md): Tỉ lệ "tiềm năng cao"/"cần hỗ trợ" tính trên tổng nhân sự (58) chứ không trên số người đã có kết quả (41): 9/58=16%. `HeadDashboard.tsx:53-54`.
- **DSH-OBS-11** (DSH.md): Thẻ "Chờ phê duyệt" đếm kết quả `Status != Approved` của kỳ đã chấm — kỳ đã `Closed` (Q3) vẫn có thể báo 0, nhưng với kỳ `Published/Closed` nếu có bản ghi chưa `Approved` sẽ báo nhầm là "chờ phê duyệt". `ReportingService.cs:~290`.
- **DSH-OBS-12** (DSH.md): "Công việc cần xử lý" trộn việc Head tự làm được (rà soát) với việc Head chỉ xem (chưa có Mentor/IDP do HRBP/Mentor xử lý); đích đến `/plans` là màn của nhân viên/mentor (không có trên sidebar Head).
- **DSH-OBS-13** (DSH.md): Tiêu đề nói "BU" nhưng dữ liệu toàn tổ chức (DSH-OBS-2).
- **DSH-OBS-14** (DSH.md): Stepper cho `Approved` đánh dấu bước "Phê duyệt" là "Đang thực hiện" dù kỳ đã được phê duyệt (chờ công bố); `Published`/`Closed` đều hiện "Hoàn thành" cả 5 bước, không phân biệt đã đóng. `HrbpDashboard.tsx:171-179,330-340`.
- **DSH-OBS-15** (DSH.md): "Kỳ đánh giá chờ công bố" đếm từ 20 kỳ đầu, không phụ thuộc kỳ đang chọn; link `/cycles` (không lọc). `HrbpDashboard.tsx:225,247-252`.
- **DSH-OBS-16** (DSH.md): Nhãn "trong BU" nhưng số liệu toàn tổ chức (DSH-OBS-2).
- **DSH-OBS-17** (DSH.md): "Nhân viên chưa có IDP" dẫn tới `/plans` – màn không có trên sidebar HRBP (xem sidebar-by-role).
- **DSH-OBS-18** (DSH.md): Thanh phân bổ dự án chỉ hiện top 4; không có liên kết "xem tất cả" (nhãn tiêu đề không có link). `HrbpDashboard.tsx:227-229,347-377`.
- **DSH-OBS-19** (DSH.md): PM/TL và Mentor không có chỉ số/danh sách công việc theo vai trò (thành viên dự án, mentee đang hướng dẫn, mục tiêu mentee chờ xác nhận) trên dashboard; chỉ có phiếu đánh giá. Bằng chứng: toàn bộ `DashboardPage.tsx:170-335` chỉ dùng trường cá nhân.
- **DSH-OBS-20** (DSH.md): "Kế hoạch phát triển (IDP)" và "Mục tiêu phát triển" xuất hiện lặp: thẻ số, nút tiêu đề, nút trong panel kết quả, panel mục tiêu (nhiều lối vào cùng đích `/goals`, `/plans`, `/my/results`). `DashboardPage.tsx:177,196-219,255,267`.
- **DSH-OBS-21** (DSH.md): Thẻ "Kết quả gần nhất" và panel bên dưới cùng hiển thị một thông tin (Ô và tên nhóm). `DashboardPage.tsx:212-219,225-258`.
- **DSH-OBS-22** (DSH.md): Mô tả "Cần hoàn thành trước hạn" hiển thị mà không nêu hạn; hạn chỉ có ở panel dưới khi mở.
- **DSH-OBS-23** (DSH.md): Mentee-only không thấy gì về mentor của mình; IDP/mục tiêu chỉ qua thẻ chung.

## Module EMP (26 quan sát)

- **EMP-OBS-1** (EMP.md): Cột đầu là `#` rồi "Mã NV" rồi mới "Họ và tên" (tên bị đẩy sang cột thứ 3). `HeadEmployeeDirectory.tsx:380-390`.
- **EMP-OBS-2** (EMP.md): Cột Performance/Potential/Box là kết quả của kỳ đã công bố gần nhất nhưng bảng không ghi rõ kỳ nào; người xem không biết điểm thuộc kỳ nào (nếu một người vắng kỳ gần nhất vẫn hiện điểm kỳ cũ hơn). `EmployeeService.cs:~118-127`.
- **EMP-OBS-3** (EMP.md): Sắp xếp theo cột chỉ trong trang hiện tại (10/20/50 dòng) trong khi phân trang ở BE; không phản ánh trong URL. `HeadEmployeeDirectory.tsx:306-338`.
- **EMP-OBS-4** (EMP.md): Bộ lọc Cấp bậc thiếu "Director"/"Intern" dù có trong dữ liệu (xem mục 3); biểu mẫu thêm/sửa cũng chỉ cho 7 cấp bậc, nên sửa hồ sơ người "Director" hiển thị giá trị thô không nằm trong danh sách.
- **EMP-OBS-5** (EMP.md): Ô tìm kiếm ghi "mã, họ tên, email" nhưng BE còn khớp theo Chức danh. `EmployeeService.cs:~50-55`.
- **EMP-OBS-6** (EMP.md): Danh sách trộn cả tài khoản quản trị (SysAdmin/HRBP/Head) và nhân viên; mặc định HRBP còn hiện cả người đã ngừng hoạt động. `HeadEmployeeDirectory.tsx:280`.
- **EMP-OBS-7** (EMP.md): Dữ liệu "trong BU" nhưng không có khái niệm BU/đơn vị: toàn bộ nhân sự. Head và HRBP thấy cùng một tập.
- **EMP-OBS-8** (EMP.md): Giá trị mặc định khác nhau (trạng thái, cỡ trang) cho cùng một bảng giữa HRBP và Head; trạng thái mặc định của Head ẩn người ngừng hoạt động.
- **EMP-OBS-9** (EMP.md): Hộp xác nhận vô hiệu hóa không cho nhập lý do, không hiển thị trước các điều kiện chặn (chỉ biết khi BE báo lỗi). `EmployeesPage.tsx:71-84,115-133`.
- **EMP-OBS-10** (EMP.md): Sửa email âm thầm đổi tên đăng nhập; tạo nhân sự và cấp tài khoản là hai thao tác ở hai màn khác nhau không có gợi ý nối tiếp. `AuthService.cs:~97`, `EmployeesPage.tsx:61-67`.
- **EMP-OBS-11** (EMP.md): Mỗi trang gọi riêng `GET /employees/{id}` chỉ để lấy trạng thái/`rowVersion` khi bấm "⋯" (độ trễ trước khi hộp thoại mở). `EmployeesPage.tsx:92-133`.
- **EMP-OBS-12** (EMP.md): Menu "Hồ sơ cá nhân" mở thẳng tab "Kết quả đánh giá"; thông tin cá nhân/kỹ năng ở tab thứ nhất nhưng không mặc định. `EmployeeDetailPage.tsx:7`, `MainLayout.tsx:215`.
- **EMP-OBS-13** (EMP.md): Ba lối vào cho cùng một thân màn của bản thân: "Hồ sơ cá nhân" (`/employees/<tôi>`), "Kết quả cá nhân" (`/my/results`), "Lịch sử các kỳ" (`/my/history`). Header luôn ghi "Theo dõi năng lực cá nhân" cho chính chủ.
- **EMP-OBS-14** (EMP.md): Mentor xem mentee thấy toàn bộ kết quả đã công bố của mọi kỳ (kể cả trước khi quan hệ mentoring bắt đầu), mọi mục tiêu (kể cả Draft), mọi phân công dự án và Allocation – phạm vi rộng hơn vai trò hướng dẫn; đồng thời không có link nào dẫn tới trang này. `EmployeeService.cs:211-231,300-345`.
- **EMP-OBS-15** (EMP.md): HRBP có cùng quyền xem phiếu/điểm chi tiết từng người đánh giá như Head (`canViewPrivate=(Head||HRBP)&&!own`), trong khi chú thích trong code (`ResultService.cs:179-182`) mô tả HRBP chỉ thấy bản đã làm sạch. Thực tế quan sát: `hrbp1` xem `hoaian` có 5 phiếu chi tiết, PM=4. 
- **EMP-OBS-16** (EMP.md): Tab "Lịch sử năng lực" thực chất là lịch sử điểm Performance/Potential; kỹ năng/năng lực nằm rải ở T1 (tag kỹ năng tự do) và T4 (năng lực trong mục tiêu). `EmployeeTrackingView.tsx:350-398`.
- **EMP-OBS-17** (EMP.md): Hồ sơ không có hành động tiếp theo cho người xem: HRBP không thể sửa/vô hiệu hóa từ đây (phải quay lại danh sách), Mentor không thể tạo mục tiêu/IDP từ đây; pill "Cần xác nhận Allocation" không dẫn tới nơi xử lý.
- **EMP-OBS-18** (EMP.md): Cấu trúc tab 5 nhóm trộn dữ liệu bản thân/người khác chung một giao diện (cùng bố cục cho chính chủ và cho HRBP/Head/Mentor). Các khối riêng tư (EMP-03) ẩn theo cờ BE nhưng khung vẫn như nhau.
- **EMP-OBS-19** (EMP.md): Với Head/HRBP xem CHÍNH MÌNH, BE vẫn trả `pmScore/tlScore/headScore/mentorScore/rawPerformance...` (chỉ bị làm sạch khi người xem không phải Head/HRBP: `ResultService.cs:~235-248`) và lịch sử hiệu chỉnh; FE không render do `canViewPrivateDetails=false` nên không hiện, nhưng JSON có. [E] chưa có dữ liệu (Head/HRBP demo không có kết quả).
- **EMP-OBS-20** (EMP.md): Trường `employee` trả về cả `rolesMask`, `hasAccount`, `userId` cho mọi người xem (kể cả mentor) – không hiển thị UI. `EmployeeService.cs:769-773`.
- **EMP-OBS-21** (EMP.md): `?tab=` và `?cycleId=` có hỗ trợ nhưng không có chỗ nào trên UI sinh liên kết kèm `tab=`, nên không thể "mở thẳng" tab Phát triển/Dự án từ màn khác.
- **EMP-OBS-22** (EMP.md): Cùng một khối hiển thị cho chính chủ (xem điểm của mình) và cho Head (rà soát, hiệu chỉnh, phê duyệt) – mục đích khác nhau nhưng dùng chung một component dài, ẩn/hiện bằng cờ BE.
- **EMP-OBS-23** (EMP.md): Kết quả tổng hợp thể hiện hai cách (ô số + ma trận 3×3 + pill) cho cùng một Ô; Ô xem trước ở FE tự tính bằng ngưỡng 2.5/3.75 trong khi Ô thật do BE tính khi lưu (không có cảnh báo nếu hai bên lệch). `EmployeeTrackingView.tsx:35-39,599-602`.
- **EMP-OBS-24** (EMP.md): Nhận xét tổng hợp vừa hiển thị cho người được đánh giá sau công bố vừa được Head nhập ở đây; ô chỉ có một bản, không phân biệt nội dung gửi nhân viên với nội dung nội bộ.
- **EMP-OBS-25** (EMP.md): Với kết quả "thiếu dữ liệu" Head không hiệu chỉnh được (form ẩn do `RawBox == null`) và không có hướng dẫn hành động tiếp ngoài cảnh báo; nút phê duyệt vẫn hiện nếu nhận xét đủ dài.
- **EMP-OBS-26** (EMP.md): Thuật ngữ kỹ thuật lộ ra: "Calibration", "Performance/Potential", "Segment", "Allocation", "scoringVersion" (ẩn), "Ô n", "Độ phủ Perf". `EmployeeTrackingView.tsx:664-745,785-805`.

## Module MEN (22 quan sát)

- **MEN-OBS-1** (MEN.md): Head/HRBP vừa là Mentor vẫn vào MEN-01 (quản lý), không có màn "Nhân sự tôi hướng dẫn". head1 (Trần Quốc Bảo) có `isCurrentMentor=true` (hướng dẫn Bùi Hải Đăng) nhưng chỉ tìm thấy mentee của mình bằng cách chọn thẻ Mentor của chính mình (`MentoringHome.tsx:10`).
- **MEN-OBS-2** (MEN.md): Màn trộn "danh sách Mentor" và "độ phủ nhân sự" ba cột trên cùng trang; panel phải dạng 3 cột chen nhau; thẻ nào cũng gắn tag "Mentor" tím (`:477-479`) dư thừa.
- **MEN-OBS-3** (MEN.md): Nhãn "Những người chưa có mentor (N)" dùng số item đã nạp (tối đa 50) khác KPI "Chưa có Mentor" (tổng thật).
- **MEN-OBS-4** (MEN.md): Danh sách chưa-có-Mentor gồm cả HRBP, Head, SysAdmin; chỉ đẩy xuống cuối bằng heuristic chuỗi (`:68-72`) chứ không loại.
- **MEN-OBS-5** (MEN.md): Danh sách Mentee ở M4 không loại người đã có Mentor, chỉ BE báo `MENTEE_OVERLAP`.
- **MEN-OBS-6** (MEN.md): Hiển thị sức chứa dựa trên số hiệu lực hôm nay; BE kiểm theo khoảng thời gian → lệch.
- **MEN-OBS-7** (MEN.md): Tab Lịch sử gắn "Kết thúc" cho cả phân công chưa bắt đầu.
- **MEN-OBS-8** (MEN.md): Số Mentor tối đa 100 hồ sơ, 50 nhân sự chưa có Mentor, 100 nhân sự trong Select: giới hạn cứng, không phân trang server (dữ liệu hiện nhỏ).
- **MEN-OBS-9** (MEN.md): "Đăng ký Mentor" và "Phân công Mentee" là hai bước tách bạch; ở M4 nhãn "Mục tiêu hướng dẫn" nhưng lưu vào trường `reason` (lý do phân công).
- **MEN-OBS-10** (MEN.md): Thuật ngữ trộn "Mentor/Mentee/mentee" và "Người hướng dẫn/Nhân sự được hướng dẫn" giữa MEN-01 và MEN-02/03.
- **MEN-OBS-11** (MEN.md): Môi trường hiện tại: hoaian/thihuong (chỉ Mentee) không có menu và `/mentoring` hiện khung rỗng dù đang có Mentor (do `isCurrentMentee` chưa có trong API đang chạy).
- **MEN-OBS-12** (MEN.md): Tab "Nhân sự tôi hướng dẫn" biết trước dữ liệu số mục tiêu (loại Cancelled) nhưng chi tiết đếm cả mục tiêu huỷ.
- **MEN-OBS-13** (MEN.md): Nội dung IDP/mục tiêu/mentoring chồng chéo: T1 hiển thị mục tiêu của mentee (do `DevelopmentGoal`), "Định hướng phát triển" (IDP) và mentoring ngay trong một bảng; Mentee thấy lại toàn bộ mục tiêu của mình đã có ở `/goals`.
- **MEN-OBS-14** (MEN.md): Mentee không có chức năng phản hồi/đánh giá Mentor; luồng một chiều (Mentor → Mentee).
- **MEN-OBS-15** (MEN.md): Nhãn "Phân công" kết thúc/chưa bắt đầu của Mentee đều xếp vào "Người hướng dẫn trước đây".
- **MEN-OBS-16** (MEN.md): Người vừa Mentor vừa Mentee: mặc định mở tab Mentor; không có chỉ báo số mục chờ ở tab còn lại.
- **MEN-OBS-17** (MEN.md): Mentor/Mentee thấy kết quả đánh giá đã công bố của Mentee (Performance, Potential, ô 9-Box) trong màn mentoring; Mentee thấy bản thân, Mentor thấy mentee (dữ liệu ngoài vai trò "hướng dẫn phát triển" thuần).
- **MEN-OBS-18** (MEN.md): Mentor nhìn thấy mục tiêu Cancelled và mọi mục tiêu (kể cả không do mình tạo), khác với danh sách MEN-02.T1 (loại Cancelled).
- **MEN-OBS-19** (MEN.md): `backTo` luôn `/mentoring`; Head vào từ `/reports?tab=mentoring` nhưng nút "Quay lại" về `/mentoring` (trang khác).
- **MEN-OBS-20** (MEN.md): HRBP quản lý nhưng không xem được nội dung phản hồi; không có chỉ báo "bạn không có quyền xem" thay thế (tab chỉ biến mất).
- **MEN-OBS-21** (MEN.md): Chi tiết gồm nhiều khối (năng lực, kết quả, IDP, mục tiêu, phản hồi) – IDP/mục tiêu/mentoring chồng chéo với `/goals`, `/plans`.
- **MEN-OBS-22** (MEN.md): Không có thao tác quản lý (đổi/kết thúc) tại màn chi tiết; chỉ thấy trạng thái "Đã kết thúc" ở phụ đề.

## Module PRJ (22 quan sát)

- **PRJ-OBS-1** (PRJ.md): Phụ đề "Quản lý danh sách dự án và phân bổ nhân sự trong BU" (`HeadProjects.tsx:129`) nhưng BE không lọc BU: head2 thấy dự án đang do head1 phụ trách (`ProjectService.cs:45-49`).
- **PRJ-OBS-2** (PRJ.md): Ô tìm ghi "Tìm theo tên dự án" nhưng BE tìm cả mã; cột mã dự án không có trong bảng (`HeadProjects.tsx:139,152-159`) trong khi PRJ-02 có cột "Mã DA" – hai biến thể cùng route khác cột.
- **PRJ-OBS-3** (PRJ.md): Sắp xếp cột chỉ có hiệu lực trong 1 trang dữ liệu (`:84-109`), số thứ tự `#` tính theo vị trí sau sắp xếp trong trang.
- **PRJ-OBS-4** (PRJ.md): Icon thùng rác dùng cho "Kết thúc phân công" (không phải xoá) ở T2 (`:254`); icon bút dùng cho "Thay người" (không phải sửa thông tin).
- **PRJ-OBS-5** (PRJ.md): T2 không hiển thị Allocation (%) dù đây là "phân bổ nhân sự"; phải vào PRJ-03.T2 mới thấy %.
- **PRJ-OBS-6** (PRJ.md): Cột "Phân công bởi" rỗng ở toàn bộ dữ liệu thực (phụ thuộc audit log) nên luôn "—".
- **PRJ-OBS-7** (PRJ.md): Đóng dự án xoá vĩnh viễn phân công bắt đầu sau ngày đóng mà hộp thoại không cảnh báo (`ProjectService.cs:240-246`).
- **PRJ-OBS-8** (PRJ.md): Thuật ngữ trạng thái không đồng nhất: danh sách "Đang thực hiện/Đã hoàn thành" vs chi tiết "Đang hoạt động/Đã đóng" (`HeadProjects.tsx:17`, `ProjectDetailPage.tsx:301-303`); lọc ở PRJ-02 chỉ có 2 trạng thái, PRJ-01 có 3.
- **PRJ-OBS-9** (PRJ.md): Phân trang kiểu 2 khối (Pagination + Select số dòng) khác với `WorkspaceTable` pagination của PRJ-02 (filter/bảng/phân trang không đồng nhất).
- **PRJ-OBS-10** (PRJ.md): Tiêu đề/phụ đề nói "dự án bạn đang đảm nhiệm PM/TL" nhưng bảng gồm cả dự án làm Member và dự án đã kết thúc (ducanh thấy ERP đã hết vai trò PM). Trộn dự án hiện tại và lịch sử.
- **PRJ-OBS-11** (PRJ.md): Menu chỉ hiện khi đang là PM/TL, nhưng route và dữ liệu mở cho mọi người; ducanh/hoaian không có menu vẫn truy cập được bằng URL.
- **PRJ-OBS-12** (PRJ.md): Chip "Thiếu PM/TL" hiển thị cả với dự án đã đóng (PM/TL luôn null khi đóng) → thông tin sai ngữ nghĩa (`:168,173`).
- **PRJ-OBS-13** (PRJ.md): Bộ lọc "Loại dự án" chỉ lọc trang đang tải, tổng số không đổi.
- **PRJ-OBS-14** (PRJ.md): Hai biến thể cùng route khác hẳn bố cục/cột/bộ lọc/phân trang.
- **PRJ-OBS-15** (PRJ.md): Thành viên thường thấy Allocation % và lịch sử vai trò của đồng nghiệp (dữ liệu ngoài phạm vi trách nhiệm cá nhân) (`ProjectDetailPage.tsx:326-422`, BE không lọc).
- **PRJ-OBS-16** (PRJ.md): Alert "ảnh hưởng đến tỷ lệ hoàn thành đánh giá" hiển thị cả cho người không có quyền xử lý (`:510-517`).
- **PRJ-OBS-17** (PRJ.md): Thuật ngữ kỹ thuật "Allocation" tiếng Anh trong cột/popup lẫn "Tỷ lệ phân bổ".
- **PRJ-OBS-18** (PRJ.md): Lịch sử và phân công hiện hành chung một bảng không lọc; ERP có 15 dòng.
- **PRJ-OBS-19** (PRJ.md): Lịch sử BU Head có trong DTO nhưng UI chỉ hiện Head hiện tại.
- **PRJ-OBS-20** (PRJ.md): Tab đang xem không giữ khi tải lại (không lưu URL); tab mặc định đổi theo tham số `from`.
- **PRJ-OBS-21** (PRJ.md): Chọn nhân sự trong M1/M2/M6 chỉ lấy 100 nhân sự Active đầu tiên (`pageSize=100`), không tìm theo server.
- **PRJ-OBS-22** (PRJ.md): Hai cách vào cùng thao tác (nút ở PRJ-03 và icon ở PRJ-01.T2) → tự mở modal bằng tham số URL `action`.

## Module RES (25 quan sát)

- **RES-OBS-1** (RES.md): Sau Approved nút "Công bố" nằm ở chân trang/popover tuỳ chế độ; trong RES-02 còn có một nút "Công bố kết quả" **disabled** hiển thị cho cả Head khi kỳ Open/Reviewing (tooltip "Cần phê duyệt kỳ trước khi công bố") – Head không công bố được.
- **RES-OBS-2** (RES.md): Chỉ Head phê duyệt toàn kỳ, chỉ HRBP công bố; nếu một người có cả hai quyền thì thấy hai nút (không có kiểm tra tách quyền).
- **RES-OBS-3** (RES.md): Cuối quy trình (Closed) không còn hành động nào; không có "mở lại".
- **RES-OBS-4** (RES.md): Kỳ có `Open` vẫn vào được trang này qua tab "Kết quả" và hiện danh sách "Chưa có kết quả".
- **RES-OBS-5** (RES.md): Hai thang xếp loại cho cùng điểm (4 hạng 4.5/4.0/3.0 trên Performance vs 3 mức 2.5/3.75 của 9-Box). Ví dụ 3.8 → "Đạt" nhưng Performance mức "Cao" trong 9-Box.
- **RES-OBS-6** (RES.md): Bảng không hiển thị Potential/Box/trạng thái duyệt dù đây là màn "Tổng hợp"; muốn biết ai đã được duyệt phải vào RES-03.
- **RES-OBS-7** (RES.md): "Top kết quả" bỏ hạng "Đạt" (chỉ chỉ số 0,1,3), nhãn "xếp loại" lặp.
- **RES-OBS-8** (RES.md): Cột "Dự án" của kết quả dựa trên phiếu đánh giá, không phải phân công hiện tại.
- **RES-OBS-9** (RES.md): Xuất CSV gồm cột "Xếp loại" 4 hạng chỉ có trong FE, không có ở BE/báo cáo khác.
- **RES-OBS-10** (RES.md): Đối với Head, kết quả của chính họ nằm trong danh sách nhưng không thao tác được (không báo lý do trên danh sách; checkbox vẫn bật, nút "Phê duyệt" bị tắt do `canApprove`).
- **RES-OBS-11** (RES.md): Kết quả thiếu dữ liệu đã được Head viết nhận xét (status Reviewed) nhưng chưa duyệt vẫn chỉ hiện nhãn "Thiếu dữ liệu" (nhãn Approved mới được ưu tiên cao hơn), nên không phân biệt được đã rà soát hay chưa.
- **RES-OBS-12** (RES.md): Không có bước đảo/hủy phê duyệt hay mở lại kết quả sau khi Approved.
- **RES-OBS-13** (RES.md): Phê duyệt hàng loạt là chuỗi request riêng lẻ (có thể xong một phần).
- **RES-OBS-14** (RES.md): Tab "Đã hiệu chỉnh" gộp theo `hasCalibration`, nên kết quả đã hiệu chỉnh + đã duyệt chỉ ở tab "Đã phê duyệt".
- **RES-OBS-15** (RES.md): Panel này đồng thời là hồ sơ cá nhân (5 tab) nên người rà soát bị lẫn với thông tin nhân sự/dự án/IDP (thanh tab trong panel hẹp bên phải RES-03).
- **RES-OBS-16** (RES.md): Phiếu Self (và nhận xét riêng) hiện cho HRBP/Head trong breakdown, nhưng ở TSK-03 HRBP bị chặn xem nội dung → hai quy tắc khác nhau cho cùng dữ liệu.
- **RES-OBS-17** (RES.md): Nhân sự thấy các "lý do thiếu dữ liệu" mang số ngày/độ phủ nội bộ.
- **RES-OBS-18** (RES.md): Nếu chưa có nhận xét tổng hợp, nhân sự thấy mô tả chung của ô 9-Box thay vì nhận xét cá nhân.
- **RES-OBS-19** (RES.md): Giải thích cách tính điểm cho nhân sự không có (chỉ có "Độ phủ hợp lệ" từng đoạn dự án).
- **RES-OBS-23** (RES.md): **Ba bộ tên ô 9-Box không thống nhất**: `HeadNineBox` (ô 1 "Cần hỗ trợ đặc biệt", ô 9 "Nhân tài xuất sắc"), `BOX_LABELS` (ô 1 "Cần hỗ trợ sát", ô 9 "Ngôi sao kế cận") và BE `BoxDefinitions` (ô 1 "Cần hỗ trợ sát (Risk / Underperformer)", ô 9 "Ngôi sao / Lãnh đạo kế cận (Future Leader / Star)"); mô tả/đề xuất ô 9 ở FE là chuỗi cố định riêng.
- **RES-OBS-24** (RES.md): Thông báo trong Drawer M2 ("chưa đạt tối thiểu 70% ở cả 3 nguồn PM, TL, Mentor") là quy tắc V1; V2 là độ phủ Performance ≥70% (theo vai trò Member/TL/PM), tham gia dự án ≥30% và Mentor ≥70% (`NineBoxPage.tsx:125` so `ScoringCalculator.cs`).
- **RES-OBS-25** (RES.md): Danh sách kỳ trong bộ lọc gồm cả kỳ Draft/Open nên chọn được ma trận trống.
- **RES-OBS-26** (RES.md): Ô hiển thị tên "Box n" + số người nhưng không hiển thị tên nhân sự trên lưới, phải mở drawer.
- **RES-OBS-27** (RES.md): "Kỳ trước" ở 9-Box (FE tự suy) khác định nghĩa `previousPublishedCycleId` ở RES-02.
- **RES-OBS-28** (RES.md): Một lần gọi `nine-box` đầu tiên (HRBP/Head, kỳ Q3) trả HTTP 500 thoáng qua lúc khảo sát; gọi lại lập tức OK (không tái hiện) [E].

## Module TSK (17 quan sát)

- **TSK-OBS-1** (TSK.md): "Đã hoàn thành" ≠ "đã nộp": phiếu `Expired` bị tính là xong; đồng thời thẻ "Đã hoàn thành" đếm các người này (`isOpenTask` chỉ xét Pending/Draft, `MyTasksPage.tsx:53,59-71`).
- **TSK-OBS-2** (TSK.md): Chọn kỳ theo "quý của ngày bắt đầu quan sát" thay vì danh sách kỳ thực; hai kỳ cùng quý chỉ hiện một; kỳ nằm vắt quý hiển thị theo quý bắt đầu. Kỳ lấy từ `my-cycles` gồm cả kỳ Draft chưa có phiếu (Q4 hiện ra, trống).
- **TSK-OBS-3** (TSK.md): Thẻ thống kê trộn đơn vị: số **người** (không phải số phiếu) nhưng tiêu đề "phiếu" ở cột tiến độ.
- **TSK-OBS-4** (TSK.md): Tab "Tự đánh giá" nằm cùng màn "nhiệm vụ đánh giá người khác" nhưng chỉ có đếm số phiếu, không có metric; bộ lọc không áp dụng.
- **TSK-OBS-5** (TSK.md): Bảng không hiển thị hạn/ngày nộp từng người; hạn chỉ ở banner.
- **TSK-OBS-6** (TSK.md): Nhiệm vụ của HRBP/Head chỉ hiện trong sidebar khi có điều kiện (`totalTasksCount>0…`), HRBP không tự thấy màn này nếu chưa có phiếu.
- **TSK-OBS-7** (TSK.md): Nhãn vai trò khác nhau giữa bảng ("Team Leader") và form/tab ("Trưởng nhóm kỹ thuật (TL)").
- **TSK-OBS-8** (TSK.md): Form khóa im lặng (không giải thích kỳ đã đóng/chưa tới hạn).
- **TSK-OBS-9** (TSK.md): Không có điểm tổng tạm tính; không có tổng trọng số hiển thị; người chấm không biết phiếu của mình chiếm bao nhiêu % kết quả (chỉ hiện "Allocation / Ngày quy đổi").
- **TSK-OBS-10** (TSK.md): Nhãn trục "Performance/Potential" (thuật ngữ tiếng Anh) trong tab.
- **TSK-OBS-11** (TSK.md): Phải nộp từng phiếu (có thể 6–12 tab cho 1 người); header chỉ báo "Đã nộp x/y phiếu".
- **TSK-OBS-12** (TSK.md): Sau mỗi lần lưu panel remount do `key` theo `rowVersion` – nhập tiếp phải dựa trên dữ liệu đã lưu.
- **TSK-OBS-13** (TSK.md): Rubric hiển thị như câu trả lời radio dài; giải trình 1/5 chỉ nhắc bằng placeholder.
- **TSK-OBS-14** (TSK.md): Người dùng nhập nhận xét nhưng "Lưu nháp" không bắt buộc đầy đủ → dễ nhầm đã nộp (trạng thái "Đang lưu nháp").
- **TSK-OBS-15** (TSK.md): Có hai route cho cùng màn; `/tasks/:id` ngầm chuyển thành nhóm theo người (không đổi URL).
- **TSK-OBS-16** (TSK.md): Head có thể đọc nội dung chấm của mọi phiếu (ngoài kết quả Head thấy ở RES) nhưng không có menu dẫn tới; HRBP bị chặn nội dung phiếu ở TSK-03 nhưng lại xem được trong RES-04 (`canViewPrivateDetails` true cho HRBP).
- **TSK-OBS-17** (TSK.md): Nhân viên không thể mở phiếu của mình khi đóng vai người *được đánh giá* (chỉ có Self); không có màn xem "ai đánh giá tôi".

---

# Tổng hợp theo checklist (xuyên module)

> Mỗi dòng trỏ về mã quan sát/bằng chứng gốc. Chỉ ghi nhận hiện trạng.

| Nhóm dấu hiệu | Hiện trạng quan sát được | Tham chiếu |
|---|---|---|
| Dữ liệu ngoài phạm vi trách nhiệm | HRBP và Head đều thấy toàn bộ 8 dự án; BE không lọc theo BU hay `ProjectHeadAssignment` (head2 thấy dự án của head1) dù phụ đề UI ghi "trong BU". Dashboard "BU" thực chất là toàn tổ chức (58 nhân sự). Không có thực thể BU. | PRJ.md PRJ-01; DSH.md; `05_PERMISSION_DATA_SCOPE_MATRIX.md` |
| Trộn dữ liệu bản thân/người khác | Nhân sự thường thấy mọi dự án từng có phân công (kể cả Member, đã kết thúc) dưới tiêu đề "dự án bạn đang là PM/TL"; thấy Allocation % và lịch sử vai trò của mọi đồng nghiệp trong dự án. "Hồ sơ cá nhân", "Kết quả cá nhân", "Lịch sử đánh giá" là cùng một component (`EmployeeTrackingView`) chỉ khác tab mặc định. | PRJ-OBS-10/11; EMP.md |
| Dùng chung UI quản lý cho role mục đích khác | `/projects`, `/mentoring`, `/reports`, `/cycles`, `/accounts`, `/` có nhiều biến thể trên cùng route/tên menu. HRBP và Head dùng chung màn Kỳ đánh giá/Kết quả với quyền khác nhau (HRBP không duyệt, Head không tạo). | `03_NAVIGATION_INVENTORY.md` mục 4 |
| Menu thiếu logic/trùng lặp | Head có 2 đường vào Mentoring (`/mentoring`, `/reports?tab=mentoring`) và 2 giao diện IDP (`/plans`, `/reports?tab=idp`); `/my/history` không có menu; HRBP/Head không có menu `/goals`,`/plans`; Head ở `/mentoring` bị highlight "Phát triển & báo cáo"; `/accounts` trùng key khi SysAdmin+HRBP; "Tài khoản" chỉ hiện ở sidebar khi HRBP không phải Head. | `_evidence/sidebar-by-role.md`; GOL/IDP/MEN OBS |
| Chức năng trên UI mà người dùng không làm được | "Yêu cầu bổ sung" (RES-03) bị disable [C]; nút "Tải xuống" minh chứng hiện cho HRBP nhưng BE 403; Head thấy icon "Phân quyền" trên dòng SysAdmin/chính mình; "Nhắc nhở" chỉ sao chép văn bản; nút "Quay lại" chi tiết Mentoring luôn về `/mentoring`. | RES, GOL, ACC_AUD, CYC |
| Chức năng có ở BE nhưng không có trên UI [B] | Hủy kỳ đánh giá; `/me/results`; `/results/{id}/calibrations`; sửa/hủy mục tiêu & IDP nháp; `GET /me/history`; `GET /projects/{id}/assignments`; sửa tên/mô tả/ngày dự án; lịch sử Head dự án; nhiều cột không service nào ghi (ActivatedAt, CompletedAt, CancelledAt…). | `_evidence/backend-endpoint-inventory.md`; PRJ, CYC, GOL |
| Luồng thiếu hành động tiếp theo | Mentee chỉ nhận hướng dẫn một chiều, không phản hồi/đánh giá Mentor; nhân sự không có khiếu nại kết quả; nhân viên chỉ có "Kích hoạt" IDP (không từ chối/sửa); form chấm phiếu khoá im lặng khi kỳ không Open (không nêu lý do); không có xuất dữ liệu server-side. | MEN, IDP, TSK, RPT |
| Thứ tự thông tin/tên nhân sự | Xem từng `*-OBS` của EMP, PRJ, CYC (cột tên NV so với cột phụ) trong các mục module bên trên; chưa gom riêng theo thứ tự cột. | EMP.md, CYC.md |
| Kỳ đánh giá/thông tin chung lặp từng dòng | Xem OBS module GOL/IDP/RES (cột "Kỳ" trên từng dòng). Chưa gom riêng. | GOL.md, IDP.md, RES.md |
| Mã nội bộ & thuật ngữ kỹ thuật lộ ra | "Allocation/Quy đổi", "snapshot", "Eligible/Đủ ĐK", mã `DEV8-xxx`, mã hành động audit thô (~32% bản ghi hiện mã thô; nhãn FE chỉ 18/≈57 mã); `InsufficientData`; "Superseded" ở một số chỗ. | CYC-OBS-2.8; AUD-01 |
| Tab/chức năng trùng lặp | Head: IDP và Mentoring xuất hiện ở cả menu riêng và tab "Phát triển & báo cáo"; HIS = tab của EMP-02; Hai thang xếp loại cho cùng điểm Performance (RES-02: 4 hạng; 9-Box: 2.5/3.75); ba bộ tên ô 9-Box không thống nhất (HeadNineBox, `BOX_LABELS`, BE `BoxDefinitions`). | RES-OBS; RPT-02 |
| Số liệu không nhất quán giữa các màn | Tiến độ Q3: 99% (CYC-01) vs 95% (tab Tổng quan); "Thiếu dữ liệu PM/TL": 5 vs 0; "chưa có IDP": 41 (dashboard Head) vs 39 (Tổng quan phát triển); số mục tiêu mentor-list loại hủy nhưng chi tiết đếm cả hủy; danh sách Goals chỉ tải 20 bản ghi, 22 mục tiêu ⇒ ẩn 2 mục & sai số đếm tab. | CYC-OBS-3.1/3.2; HIS_RPT; GOL; MEN-OBS |
| Bộ lọc, bảng, popup, header, phân trang không đồng nhất | Lọc/sắp xếp/phân trang phía FE trên 100 dòng đầu (Mentor, Accounts, Projects), bộ lọc "Loại dự án" chỉ lọc trang đang tải; một số lọc bám URL (CYC-01) số khác không (CYC T2); bộ lọc cấp bậc thiếu Director/Intern; `PlansPage` vẫn là giao diện cũ trong khi trang khác chuyển sang `shared/list`; nhãn trạng thái không đồng nhất ("Nháp"/"Bản nháp"). | PRJ, ACC_AUD, EMP, IDP, GOL |
| IDP – Mục tiêu – Mentoring chồng chéo / mang tính giao task | Chỉ Mentor hiện tại tạo được IDP; kích hoạt IDP tự sinh mục tiêu `InProgress` do Mentor tạo; Mentor đặt năng lực/hoạt động/hạn cho mentee; tab T2 tên "Mục tiêu được giao"; nghiệm thu/hoàn thành/hủy luôn do Mentor; PM/TL/HRBP/Head không có thao tác. Không có khoá liên kết `DevelopmentGoal`/`DevelopmentPlan` ↔ `AssessmentTask`. 22/22 mục tiêu demo đều sinh từ IDP. | GOL.md (cuối), IDP.md, `_evidence/development-flow-notes.md` |
| Trạng thái hiển thị tính toán ≠ trạng thái nghiệp vụ | "Quá hạn" phiếu tính ở FE theo ngày trình duyệt, BE dùng `TodayVn`/`DEMO_DATE`; phân công Mentor/Dự án không có cột Status (suy từ ngày; phân công chưa bắt đầu bị gắn nhãn "Kết thúc"); "đã hoàn thành" ở TSK-01 tính cả `Expired`; "thiếu dữ liệu" chỉ nhận biết bằng `RawBox==null`. | `07_STATUS_LIFECYCLE.md` |
| Cưỡng chế chỉ ở FE | `MustChangePassword` chỉ FE chặn; BE vẫn cho gọi API. | AUTH_NAV; `05_...` |
| Mặc định kỳ/ngữ cảnh gây hiểu nhầm | Dashboard và báo cáo Head mặc định mở Q4/2026 (`Draft`): tiến độ toàn 0, tab Báo cáo toàn 0, trong khi khối 9-Box là của Q3. | DSH-OBS; RPT |
| Quyền xem hồ sơ không thấy được trên UI | Mentor xem được hồ sơ/kết quả/mục tiêu Draft của mentee ở BE nhưng không có link nào dẫn tới trang; HRBP xem breakdown từng nguồn như Head, trái chú thích code ("đã làm sạch"). | EMP, RES |
