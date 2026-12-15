# 08 – Quan sát UI/UX hiện trạng (phục vụ audit)

> Chỉ ghi dấu hiệu + bằng chứng; KHÔNG đề xuất giải pháp, không quyết định loại bỏ chức năng. Bằng chứng file:dòng nằm trong dòng quan sát. Ảnh: `screenshots/INDEX.md`. Phần A: danh sách quan sát theo module (sinh tự động từ `screens/*.md`, gồm cả OBS của HRBP/Head đã đối chiếu lại). Phần B (cuối file): tổng hợp theo checklist xuyên module. Quan sát theo vai trò (RMR/RME/RMX…) nằm trong `roles/`.

**Phần A: 236 quan sát đánh mã trong `screens/*.md`.**


## Module ACC (10 quan sát)

- **ACC-OBS-1** (ACC_AUD.md): Người dùng kỳ vọng có "Khóa/Mở khóa tài khoản" (nhãn "Đã khóa", bộ lọc "Đã khóa" đều có) nhưng màn không có hành động nào làm việc đó; khóa chỉ xảy ra khi HRBP vô hiệu hóa NHÂN SỰ ở màn Nhân sự (kéo theo đóng phân công và thu hồi phiên). Bằng chứng: `AccountsPage.tsx:226-250` vs `EmployeeService.cs:~520-545`; `UsersController.cs` chỉ có list/roles/reset-password. Từ 09:15 việc vô hiệu hóa nhân sự cũng chỉ còn SysAdmin (không còn HRBP).
- **ACC-OBS-2** (ACC_AUD.md): Màn nằm ở 2–3 nơi khác nhau với nhãn khác nhau tuỳ role ("Tài khoản" cứng cho HRBP / "Tài khoản & Phân quyền" cho SysAdmin và menu avatar); Head chỉ tìm thấy trong menu avatar. `MainLayout.tsx:82,145,217-219`.
- **ACC-OBS-3** (ACC_AUD.md): HRBP/Head vào được trang "Quản lý Tài khoản & Phân quyền" (tiêu đề/phụ đề nói về cấp tài khoản, phân quyền, đặt lại mật khẩu) nhưng không có nút nào dùng được: không "Cấp tài khoản", cột "Thao tác" trống, không có giải thích "chỉ xem". (Thay thế quan sát cũ về bất đối xứng "cấp được HRBP nhưng không sửa vai trò", đã hết hiệu lực khi HRBP mất quyền cấp.) `AccountsPage.tsx:146-155,240-250`.
- **ACC-OBS-4** (ACC_AUD.md): Bộ lọc Vai trò/Trạng thái/Mật khẩu chỉ lọc trên 100 dòng đầu; không lưu vào URL; "Nhân viên" luôn khớp tất cả. `AccountsPage.tsx:35-59`.
- **ACC-OBS-5** (ACC_AUD.md): Danh sách chọn nhân sự bị giới hạn 100 nhân sự đầu theo mã (`pageSize=100`), không tìm/phân trang phía BE; khi tất cả đã có tài khoản (hiện tại), dropdown rỗng không giải thích. `AccountsPage.tsx:61-65,122,264-274`.
- **ACC-OBS-6** (ACC_AUD.md): Mật khẩu tạm do người cấp nhập và trao tay (không sinh ngẫu nhiên, không gửi mail); thông báo không hiển thị lại mật khẩu sau khi lưu. `AccountsPage.tsx:275-284,331-340`.
- **ACC-OBS-7** (ACC_AUD.md): Cột "Vai trò" luôn hiện pill "Nhân viên" cho cả HRBP/Head/SysAdmin (vì bit 1 luôn có) – người SysAdmin hiện 2 pill; không phân biệt vai trò gốc với vai trò thêm. `format.ts:29-37`.
- **ACC-OBS-8** (ACC_AUD.md): (ĐÃ LỖI THỜI từ 09:15) Trước đây Head có thể mở "Phân quyền" trên dòng SysAdmin/chính mình; nay Head không có nút Phân quyền và BE chặn (`SYSADMIN_REQUIRED`, `EmployeeService.cs:646`). Quan sát thay thế: chỉ SysAdmin được đổi vai trò và có thể tự đổi vai trò của chính mình (chỉ bị chặn bởi "SysAdmin cuối cùng"/"Head cuối cùng", `:664-680`). [E] chưa thử ghi.
- **ACC-OBS-9** (ACC_AUD.md): Reset mật khẩu không yêu cầu lý do, không có xác nhận phụ ngoài modal; ghi audit không kèm lý do. `EmployeeService.cs:~691-715`.
- **ACC-OBS-10** (ACC_AUD.md): Chuỗi lỗi chính tả "Tháng tin nhân sự không hợp lệ." (BE `ValidateEmployeeFields`) và "Mật khẩu hiện tại không đóng." (BE `ChangePasswordAsync`) có thể hiện trực tiếp. `EmployeeService.cs:~742`, `AuthService.cs:~233`.

## Module AUD (7 quan sát)

- **AUD-OBS-1** (ACC_AUD.md): Không biết đối tượng nào bị tác động: UI không hiển thị `entityId`; ví dụ `USER_ROLES_UPDATE` chỉ cho thấy người thực hiện, không thấy tài khoản nào bị đổi, không thấy quyền trước/sau (dù BE đã lưu). `AuditLogsPage.tsx:99-114`, `ReportingService.cs:~400-410`.
- **AUD-OBS-2** (ACC_AUD.md): Nhiều hành động hiện mã thô (khoảng 10% bản ghi hiện có; `AUTH_LOGIN` đã có nhãn "Đăng nhập") (`IDP_CREATE`, `GOAL_COMPLETE`…); nhãn/nhóm FE lệch với mã BE (TASK_REPLACE vs TASK_REPLACE_EVALUATOR; Goal vs DevelopmentGoal). `AuditLogsPage.tsx:11-44`.
- **AUD-OBS-3** (ACC_AUD.md): Tìm kiếm khớp mã tiếng Anh gốc nhưng cột hiển thị nhãn tiếng Việt, nên gõ nhãn đang thấy không ra kết quả.
- **AUD-OBS-4** (ACC_AUD.md): Nhiều bản ghi nghiệp vụ trộn với nhật ký đăng nhập (AUTH_LOGIN chiếm ≈23% ở dữ liệu hiện có; nay hiện nhãn "Đăng nhập" nhưng vẫn lẫn), không có bộ lọc theo hành động/khoảng thời gian để loại nhiễu. `ReportingService.cs`/`AuthService.cs`.
- **AUD-OBS-5** (ACC_AUD.md): Mô tả "thao tác phân quyền, tài khoản và thay đổi nghiệp vụ quan trọng" nhưng dữ liệu có cả cập nhật tiến độ mục tiêu, phiếu đánh giá (TASK_SUBMIT 484 dòng) – chiếm phần lớn trang.
- **AUD-OBS-6** (ACC_AUD.md): Cột "Ghi chú / Lý do" gần như luôn "—" ở dữ liệu seed (lý do chỉ có ở một số hành động).
- **AUD-OBS-7** (ACC_AUD.md): Mô tả dashboard SysAdmin nói tra cứu "công bố kỳ đánh giá và hiệu chỉnh điểm 9-Box": các hành động này có trong log (CYCLE_PUBLISH, RESULT_CALIBRATE) nhưng không có bộ lọc "Kỳ đánh giá" riêng cho từng hành động (nhóm `AssessmentCycle` có).

## Module AUTH (10 quan sát)

- **AUTH-OBS-1** (AUTH_NAV.md): Không có luồng "Quên mật khẩu"; khôi phục chỉ qua Reset của SysAdmin (ACC-01.M3; từ 09:15 HRBP/Head không còn quyền reset). Bằng chứng: `LoginPage.tsx` không có liên kết; `UsersController.cs` `reset-password`.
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

- **NAV-OBS-1** (AUTH_NAV.md): Nhãn vai trò chỉ phản ánh role cao nhất; không thể biết user đang kiêm HRBP/SysAdmin/PM/Mentor từ Header. `MainLayout.tsx:243,293`.
- **NAV-OBS-2** (AUTH_NAV.md): Trên sidebar, `Tài khoản` xuất hiện ở các chỗ khác nhau theo role (nhóm QUẢN LÝ NHÂN SỰ cho HRBP-không-Head; nhóm QUẢN TRỊ cho SysAdmin; chỉ trong menu tài khoản cho Head – Head CÓ mục "Tài khoản & Phân quyền" ở menu này) với nhãn khác nhau ("Tài khoản" cứng vs "Tài khoản & Phân quyền" i18n). Từ 09:15 chỉ SysAdmin còn thao tác được trên màn đó; HRBP/Head chỉ xem. Tương tự "Nhân sự" nay xuất hiện ở 2 nhóm tuỳ role (QUẢN LÝ NHÂN SỰ cho HRBP/Head; QUẢN TRỊ HỆ THỐNG cho SysAdmin). `MainLayout.tsx:81-82,144-145,217-219`.
- **NAV-OBS-3** (AUTH_NAV.md): SysAdmin kiêm HRBP có `/accounts` xuất hiện HAI lần (nhóm nhân sự và nhóm quản trị) cùng một `key`; SysAdmin kiêm HRBP hoặc Head (mask 11/13/15) còn có `/employees` xuất hiện HAI lần (nhóm QUẢN LÝ NHÂN SỰ và nhóm QUẢN TRỊ HỆ THỐNG) → antd có thể cảnh báo trùng key, cả hai cùng highlight. `MainLayout.tsx:81-82,144-145`. (suy ra từ code; không có tài khoản demo mask 11/13/15) [E].
- **NAV-OBS-4** (AUTH_NAV.md): Head mở `/mentoring` thì mục được highlight là "Phát triển & báo cáo" thay vì "Hướng dẫn (Mentoring)" (biến `active` tại `MainLayout.tsx:210` gộp `mentoring` vào `/reports`, trong khi `activeKey` tại `:151-159` thì không; mục Mentoring có trong nhóm QUẢN LÝ NHÂN SỰ của Head).
- **NAV-OBS-5** (AUTH_NAV.md): Các mục phụ thuộc kỳ ("Ma trận 9-Box", "Rà soát & phê duyệt") trỏ động sang kỳ khác nhau tùy dữ liệu; khi chưa có kỳ thì cả hai dẫn về `/cycles` (tab bị bỏ). `MainLayout.tsx:58-64,267-270`.
- **NAV-OBS-6** (AUTH_NAV.md): Mục "Lịch sử đánh giá" (`NAV.MY_HISTORY`) có trong từ điển nhưng KHÔNG có trong sidebar; chỉ vào `/my/history` được qua nút "Xem lịch sử các kỳ" trên dashboard nhân viên. `vi.ts:143`, `DashboardPage.tsx:256`.
- **NAV-OBS-7** (AUTH_NAV.md): Các nhãn nhóm menu (QUẢN LÝ NHÂN SỰ, ĐÁNH GIÁ NHÂN TÀI, PHÁT TRIỂN, CÔNG VIỆC CÁ NHÂN, PHỐI HỢP, CÁ NHÂN, QUẢN TRỊ HỆ THỐNG) và vài nhãn mục ("Tài khoản", "Ma trận 9-Box", "Rà soát & phê duyệt", "Phát triển & báo cáo") là chuỗi cứng tiếng Việt, không qua i18n; đổi sang English chỉ đổi một phần menu. `MainLayout.tsx:78-103`.
- **NAV-OBS-8** (AUTH_NAV.md): Hai nhóm tên khác nhau chứa cùng một mục: nhóm "CÁ NHÂN" (người có vai trò quản lý) và "CÔNG VIỆC CÁ NHÂN" (nhân viên) đều chứa "Nhiệm vụ đánh giá". Với HRBP/Head, các mục cá nhân khác (Mục tiêu, Kế hoạch, Kết quả cá nhân) không có trên sidebar nhưng route vẫn mở được (Dashboard HRBP/Head có link `/plans`).
- **NAV-OBS-9** (AUTH_NAV.md): Route không có guard FE (`/projects`, `/mentoring`, `/goals`, `/plans`, `/tasks`, `/my/*`) mở được với mọi role gồm SysAdmin: BE trả 200 rỗng (đã quan sát `GET /projects`, `/mentor-assignments`, `/goals`, `/development-plans` bằng token sysadmin → 200, total 0) nên SysAdmin gõ URL sẽ thấy trang trống chứ không phải 403. Chỉ `/cycles` trả 403 (BE) – khớp FE.
- **NAV-OBS-10** (AUTH_NAV.md): Mục "Nhiệm vụ đánh giá" ở HRBP không phải Head chỉ hiện khi đã từng có phiếu (`totalTasksCount>0`) hoặc PM/TL/Mentor; HRBP không có phiếu mà bị gán phiếu sau đó sẽ thấy mục xuất hiện sau lần đăng nhập/refresh tiếp theo (cờ chỉ nạp lúc đăng nhập). `MainLayout.tsx:130`.
- **NAV-OBS-11** (AUTH_NAV.md): Điều kiện nhóm "Phối hợp" cho nhân viên thường dùng `isCurrentPmOrTl/Mentor/Mentee` = vai trò HIỆN TẠI theo ngày; khi hết hiệu lực mục tự biến mất ở lần nạp sau, nhưng dữ liệu lịch sử vẫn truy cập được bằng URL.
- **NAV-OBS-12** (AUTH_NAV.md): "Hồ sơ cá nhân" mở màn theo dõi năng lực (tab Kết quả đánh giá) chứ không phải thông tin cá nhân; muốn xem thông tin cơ bản/kỹ năng của mình phải bấm tab "Thông tin nhân viên". Không có chỗ nào để nhân viên tự sửa hồ sơ/kỹ năng (chỉ SysAdmin sửa qua EMP-01.M1; HRBP không còn). `EmployeeDetailPage.tsx:7`, `EmployeesPage.tsx`.
- **NAV-OBS-13** (AUTH_NAV.md): Ngôn ngữ không được lưu (reset về `vi` mỗi lần tải). `I18nContext.tsx:50-56`.

## Module CYC (23 quan sát)

- **CYC-OBS-1** (CYC.md): Tìm theo tên chỉ lọc trong trang hiện tại nhưng hiển thị lại tổng = số dòng lọc (`HeadCycles.tsx:54-59`; thanh phân trang vì thế ghi "trên N" theo số dòng đã lọc của trang).
- **CYC-OBS-2** (CYC.md): Cột "Tiến độ nộp phiếu" (loại Self) lệch với "Tiến độ hoàn thành" ở CYC-03.T1 (tính cả Self + phiếu Expired): Q3 danh sách 99% (148/149), tab Tổng quan 95% (188/197). Cùng một kỳ, hai con số.
- **CYC-OBS-3** (CYC.md): Không có thao tác Hủy kỳ trên UI dù BE hỗ trợ; kỳ `Cancelled` vẫn có thể hiện ra nhưng không có đường vào từ UI (chỉ có trạng thái hiển thị).
- **CYC-OBS-4** (CYC.md): Sau khi tạo kỳ nháp không điều hướng tới bước tiếp theo.
- **CYC-OBS-5** (CYC.md): Tên file/thành phần `HeadCycles`/`HrbpOverview`… gây hiểu nhầm: thực tế dùng chung cho cả HRBP và Head; mô tả "toàn BU" nhưng dữ liệu là toàn hệ thống.
- **CYC-OBS-6** (CYC.md): Hai nhãn thời gian "Kỳ quan sát" và "Thời gian nộp phiếu" nhưng trong wizard (CYC-02) gọi là "Thời gian đánh giá"/"Bắt đầu nộp phiếu" – thuật ngữ không nhất quán.
- **CYC-OBS-2.1** (CYC.md): Nhãn bước 3 "Tiêu chí & thang điểm" hiển thị khối "Biểu mẫu & Trọng số"; nhãn bước 4 "Mẫu phiếu đánh giá" hiển thị "Xem trước phiếu" (`HrbpSetup.tsx:22-28` so với `CycleSetupPage.tsx:163`).
- **CYC-OBS-2.2** (CYC.md): "Xóa khỏi danh sách" thực thi ngay (không xác nhận) – `CycleSetupPage.tsx:80-89,210` (mục "Xóa khỏi danh sách" `danger` trong menu "…" của `ActionCell`, gọi thẳng `removeMutation`).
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

- **EMP-OBS-1** (EMP.md): (đã đổi) Trước đây cột đầu là `#` rồi "Mã NV" rồi "Họ và tên". Nay tên (cùng cấp bậc) ở cột thứ 2 ngay sau `#`; "Mã NV" chỉ hiện cho SysAdmin, HRBP/Head không còn thấy mã nhân viên trong bảng. `HeadEmployeeDirectory.tsx:108-114`.
- **EMP-OBS-2** (EMP.md): Cột Performance/Potential/Box là kết quả của kỳ đã công bố gần nhất nhưng bảng không ghi rõ kỳ nào; người xem không biết điểm thuộc kỳ nào (nếu một người vắng kỳ gần nhất vẫn hiện điểm kỳ cũ hơn). `EmployeeService.cs:~118-127`.
- **EMP-OBS-3** (EMP.md): Sắp xếp theo cột chỉ trong trang hiện tại (10/20/50 dòng) trong khi phân trang ở BE; không phản ánh trong URL. `shared/list/DataTable.tsx:44-52`.
- **EMP-OBS-4** (EMP.md): Bộ lọc Cấp bậc thiếu "Director"/"Intern" dù có trong dữ liệu (xem mục 3); biểu mẫu thêm/sửa cũng chỉ cho 7 cấp bậc, nên sửa hồ sơ người "Director" hiển thị giá trị thô không nằm trong danh sách.
- **EMP-OBS-5** (EMP.md): Ô tìm kiếm ghi "mã, họ tên, email" nhưng BE còn khớp theo Chức danh. `EmployeeService.cs:~50-55`.
- **EMP-OBS-6** (EMP.md): Danh sách trộn cả tài khoản quản trị (SysAdmin/HRBP/Head) và nhân viên; mặc định HRBP còn hiện cả người đã ngừng hoạt động. `HeadEmployeeDirectory.tsx:51`.
- **EMP-OBS-7** (EMP.md): Dữ liệu "trong BU" nhưng không có khái niệm BU/đơn vị: toàn bộ nhân sự. Head và HRBP thấy cùng một tập.
- **EMP-OBS-8** (EMP.md): Giá trị mặc định khác nhau (trạng thái, cỡ trang) cho cùng một bảng giữa SysAdmin (Tất cả/20) và HRBP/Head (Đang làm việc/10); HRBP/Head mặc định ẩn người ngừng hoạt động (trước đây chỉ Head).
- **EMP-OBS-9** (EMP.md): Hộp xác nhận vô hiệu hóa không cho nhập lý do, không hiển thị trước các điều kiện chặn (chỉ biết khi BE báo lỗi). `EmployeesPage.tsx:71-84,115-133`.
- **EMP-OBS-10** (EMP.md): Sửa email âm thầm đổi tên đăng nhập; tạo nhân sự và cấp tài khoản là hai thao tác ở hai màn khác nhau (nay cùng do SysAdmin làm) không có gợi ý nối tiếp. `AuthService.cs:~97`, `EmployeesPage.tsx:61-67`.
- **EMP-OBS-11** (EMP.md): Mỗi trang gọi riêng `GET /employees/{id}` chỉ để lấy trạng thái/`rowVersion` khi bấm "⋯" (độ trễ trước khi hộp thoại mở). `EmployeesPage.tsx:92-133`.
- **EMP-OBS-12** (EMP.md): Menu "Hồ sơ cá nhân" mở thẳng tab "Kết quả đánh giá"; thông tin cá nhân/kỹ năng ở tab thứ nhất nhưng không mặc định. `EmployeeDetailPage.tsx:7`, `MainLayout.tsx:216`.
- **EMP-OBS-13** (EMP.md): Ba lối vào cho cùng một thân màn của bản thân: "Hồ sơ cá nhân" (`/employees/<tôi>`), "Kết quả cá nhân" (`/my/results`), "Lịch sử các kỳ" (`/my/history`). Header luôn ghi "Theo dõi năng lực cá nhân" cho chính chủ.
- **EMP-OBS-14** (EMP.md): Mentor xem mentee thấy toàn bộ kết quả đã công bố của mọi kỳ (kể cả trước khi quan hệ mentoring bắt đầu), mọi mục tiêu (kể cả Draft), mọi phân công dự án và Allocation – phạm vi rộng hơn vai trò hướng dẫn; đồng thời không có link nào dẫn tới trang này. `EmployeeService.cs:211-231,300-345`.
- **EMP-OBS-15** (EMP.md): HRBP có cùng quyền xem phiếu/điểm chi tiết từng người đánh giá như Head (`canViewPrivate=(Head||HRBP)&&!own`), trong khi chú thích trong code (`ResultService.cs:179-182`) mô tả HRBP chỉ thấy bản đã làm sạch. Thực tế quan sát: `hrbp1` xem `hoaian` có 5 phiếu chi tiết, PM=4. 
- **EMP-OBS-16** (EMP.md): Tab "Lịch sử năng lực" thực chất là lịch sử điểm Performance/Potential; kỹ năng/năng lực nằm rải ở T1 (tag kỹ năng tự do) và T4 (năng lực trong mục tiêu). `EmployeeTrackingView.tsx:351-400`.
- **EMP-OBS-17** (EMP.md): Hồ sơ không có hành động tiếp theo cho người xem: không ai sửa/vô hiệu hóa được từ đây (SysAdmin phải quay lại danh sách; HRBP không còn quyền sửa), Mentor không thể tạo mục tiêu/IDP từ đây; pill "Cần xác nhận Allocation" không dẫn tới nơi xử lý.
- **EMP-OBS-18** (EMP.md): Cấu trúc tab 5 nhóm trộn dữ liệu bản thân/người khác chung một giao diện (cùng bố cục cho chính chủ và cho HRBP/Head/Mentor). Các khối riêng tư (EMP-03) ẩn theo cờ BE nhưng khung vẫn như nhau.
- **EMP-OBS-19** (EMP.md): Với Head/HRBP xem CHÍNH MÌNH, BE vẫn trả `pmScore/tlScore/headScore/mentorScore/rawPerformance...` (chỉ bị làm sạch khi người xem không phải Head/HRBP: `ResultService.cs:~235-248`) và lịch sử hiệu chỉnh; FE không render do `canViewPrivateDetails=false` nên không hiện, nhưng JSON có. [E] chưa có dữ liệu (Head/HRBP demo không có kết quả).
- **EMP-OBS-20** (EMP.md): Trường `employee` trả về cả `rolesMask`, `hasAccount`, `userId` cho mọi người xem (kể cả mentor) – không hiển thị UI. `EmployeeService.cs:769-773`.
- **EMP-OBS-21** (EMP.md): `?tab=` và `?cycleId=` có hỗ trợ nhưng không có chỗ nào trên UI sinh liên kết kèm `tab=`, nên không thể "mở thẳng" tab Phát triển/Dự án từ màn khác.
- **EMP-OBS-22** (EMP.md): Cùng một khối hiển thị cho chính chủ (xem điểm của mình) và cho Head (rà soát, hiệu chỉnh, phê duyệt) – mục đích khác nhau nhưng dùng chung một component dài, ẩn/hiện bằng cờ BE.
- **EMP-OBS-23** (EMP.md): Kết quả tổng hợp thể hiện hai cách (ô số + ma trận 3×3 + pill) cho cùng một Ô; Ô xem trước ở FE tự tính bằng ngưỡng 2.5/3.75 trong khi Ô thật do BE tính khi lưu (không có cảnh báo nếu hai bên lệch). `EmployeeTrackingView.tsx:35-39,606-609`.
- **EMP-OBS-24** (EMP.md): Nhận xét tổng hợp vừa hiển thị cho người được đánh giá sau công bố vừa được Head nhập ở đây; ô chỉ có một bản, không phân biệt nội dung gửi nhân viên với nội dung nội bộ.
- **EMP-OBS-25** (EMP.md): Với kết quả "thiếu dữ liệu" Head không hiệu chỉnh được (form ẩn do `RawBox == null`) và không có hướng dẫn hành động tiếp ngoài cảnh báo; nút phê duyệt vẫn hiện nếu nhận xét đủ dài.
- **EMP-OBS-26** (EMP.md): Thuật ngữ kỹ thuật lộ ra: "Calibration", "Performance/Potential", "Segment", "Allocation", "scoringVersion" (ẩn), "Ô n", "Độ phủ Perf". `EmployeeTrackingView.tsx:671-752,790-810`.

## Module GOL (19 quan sát)

- **GOL-01-OBS-1** (GOL.md): Trang chỉ tải 20 bản ghi khi không lọc và không có phân trang server (`GoalsPage.tsx:56-59,214`). Dữ liệu HRBP/Head `total=22` ⇒ 2 mục tiêu ẩn; số đếm trên tab (`mineCount`, `assignedCount`, dòng 67-68) tính trên 20 dòng đã tải, không phải tổng thực.
- **GOL-01-OBS-2** (GOL.md): Tên tab "Mục tiêu được giao" mang sắc thái giao việc nhưng định nghĩa chỉ là "không phải của tôi"; với HRBP/Head là toàn bộ tổ chức. Thông báo rỗng nói "nhân sự bạn phụ trách" không đúng cho HRBP/Head (`GoalsPage.tsx:222`). Xem thêm mục "Ranh giới" bên dưới.
- **GOL-01-OBS-3** (GOL.md): HRBP và Head không có menu vào danh sách này (`MainLayout.tsx:106-117`) dù BE cho họ xem toàn bộ; nút "Tạo mục tiêu" vẫn hiện cho họ trong khi họ không thể tạo cho người khác.
- **GOL-01-OBS-4** (GOL.md): Trạng thái "Quá hạn" **thay thế** nhãn trạng thái thật (`GoalsPage.tsx` cột Trạng thái: `isOverdue && s !== 'Completed' ? 'Quá hạn'`). Dữ liệu thực: 13/22 mục tiêu quá hạn, đều đang `InProgress`; người xem không thấy được "Đang thực hiện" hay "Chờ nghiệm thu" trên danh sách khi quá hạn. Công tắc "Chỉ quá hạn" được tính cùng định nghĩa.
- **GOL-01-OBS-5** (GOL.md): Nhãn trạng thái không đồng nhất giữa các màn: danh sách dùng "Nháp" (`GoalsPage.tsx:25`), chi tiết và hồ sơ nhân sự dùng "Bản nháp" (`shared/utils/labels.ts:37`).
- **GOL-01-OBS-6** (GOL.md): Cột "Mục tiêu phát triển" hiển thị "hoạt động thực hành" (`title`) làm tiêu đề, còn tiêu đề trang chi tiết lại là tên năng lực (`GoalDetailPage.tsx:322`): cùng một đối tượng được gọi bằng hai tên khác nhau giữa danh sách và chi tiết.
- **GOL-01-OBS-7** (GOL.md): Người tạo mục tiêu (`createdByName`) không hiển thị ở danh sách bản hiện tại (bản cũ có "Tạo bởi"); trong khi 22/22 mục tiêu thực tế do người khác (Mentor) tạo cho nhân viên. Người xem không phân biệt được mục tiêu tự lập với mục tiêu Mentor lập.
- **GOL-01-OBS-8** (GOL.md): Cột "Nhân sự" chỉ có ở tab T2 và không có liên kết hồ sơ; bộ lọc/ô tìm kiếm cho phép tìm theo mã NV nhưng cột không hiển thị mã NV.
- **GOL-01-OBS-9** (GOL.md): Bộ lọc "Mức mục tiêu" chỉ có 4 giá trị (Đang phát triển/Thành thạo/Nâng cao/Chuyên gia) (không có "Basic", trong khi `ProficiencyLevel` có 5 mức, `competency.ts:11-17`), vì mức đích phải cao hơn mức hiện tại.
- **GOL-02-OBS-1** (GOL.md): Người xem là Head/HRBP/người xem từ liên kết thấy chi tiết nhưng không có hành động; dải cảnh báo thiếu Mentor hiển thị cho cả họ dù họ không có quyền xử lý.
- **GOL-02-OBS-2** (GOL.md): Nút "Gửi nghiệm thu" bị vô hiệu khi `progress<100` hoặc chưa có minh chứng nhưng **không có thông báo lý do** (`GoalDetailPage.tsx:347-356`); người dùng phải tự suy ra.
- **GOL-02-OBS-3** (GOL.md): Người tạo bản nháp bị trả về (hoặc nháp mới) không có chức năng sửa (BE `PATCH` có, FE không); chỉ còn "Gửi xác nhận" lại nguyên nội dung, hoặc để Mentor "Hủy mục tiêu".
- **GOL-02-OBS-4** (GOL.md): Không có liên kết từ mục tiêu về IDP/hạng mục IDP nguồn (`planItemId` có trong `GoalDto` nhưng FE không dùng). Mô tả của mục tiêu sinh từ IDP là câu cố định "Mục tiêu phát triển từ IDP: <tên IDP>" (`IdpService.cs:237`), là văn bản duy nhất chỉ ra nguồn.
- **GOL-02-OBS-5** (GOL.md): Mục tiêu từ IDP có `CreatedBy` = Mentor nhưng được tạo thẳng ở `InProgress` (bỏ qua Nháp/Chờ xác nhận) khi nhân viên kích hoạt IDP; Steps hiển thị như đã đi qua các bước đầu. Người xem thấy "Người tạo" là Mentor mà không có dấu vết xác nhận riêng cho từng mục tiêu.
- **GOL-02-OBS-6** (GOL.md): Nhãn "Người tạo" trong Descriptions và `ReturnReason` dùng chung nhãn "Lý do trả về / yêu cầu sửa" cho cả hai chiều (Trả về Pending và Yêu cầu sửa InReview); `ReturnReason` không bị xóa khi mục tiêu quay lại `InReview` sau khi sửa (BE chỉ xóa khi `submit`, `GoalService.cs:228`) nên có thể hiển thị lý do cũ.
- **GOL-02-OBS-7** (GOL.md): Nút "Tải xuống" hiện cho HRBP nhưng BE trả 403 (`GoalDetailPage.tsx:260-271` so với `GoalService.cs:438`); dữ liệu mẫu hiện không có minh chứng dạng File nên chưa gặp.
- **GOL-02-OBS-8** (GOL.md): Tab "Phản hồi" biến mất khi không có phản hồi; phản hồi của Mentor ghi ở màn khác (Mentoring) nên chủ sở hữu mục tiêu không biết nơi tạo ra các phản hồi này từ màn mục tiêu.
- **GOL-02-OBS-9** (GOL.md): Tên "Người tạo", "Nhân sự", "Hoạt động thực hành" (thực chất là `title`) dùng thuật ngữ khác nhau giữa form tạo ("Hoạt động thực hành", ≤ 200) và tiêu đề trang (tên năng lực).
- **GOL-02-OBS-10** (GOL.md): Đơn vị đo tiến độ: 22 mục tiêu thực tế có 13 mục tiêu quá hạn (đều `InProgress`, tiến độ 0%–65%) đồng thời có mục tiêu `InProgress` ở 100% nhưng 0 minh chứng (mục tiêu của An, xem bởi `thanhcong`), tức là chưa gửi nghiệm thu được theo điều kiện BE; dữ liệu mẫu có trạng thái này.

## Module HIS (7 quan sát)

- **HIS-01-OBS-1** (HIS_RPT.md): Màn "Lịch sử" không có mục menu; chỉ vào từ nút nhỏ (dạng link) trong ô "Kết quả đánh giá gần nhất" của Dashboard; sidebar không có mục tương ứng và tô sáng "Kết quả cá nhân" (`MainLayout.tsx:152,206`).
- **HIS-01-OBS-2** (HIS_RPT.md): `/my/history`, `/my/results?tab=history` và `/employees/:id?tab=history` là **cùng một component** (`EmployeeTrackingView`) với đủ 5 tab; `MyHistoryPage` chỉ chọn sẵn tab thứ ba. Người dùng vào "Lịch sử" nhưng thấy cả "Thông tin nhân viên", "Kết quả đánh giá", "Phát triển cá nhân", "Dự án & Mentoring" – tên màn ("Theo dõi năng lực cá nhân" trong breadcrumb) không khớp tên route/nút ("Lịch sử").
- **HIS-01-OBS-3** (HIS_RPT.md): Tab "Phát triển cá nhân" trộn IDP và Goals của chính người dùng, trùng với `/plans` và `/goals`; tab "Dự án & Mentoring" trộn dự án và quan hệ Mentoring trong cùng màn lịch sử điểm.
- **HIS-01-OBS-4** (HIS_RPT.md): Dữ liệu hiển thị cùng hai nguồn BE (`/employees/{id}/tracking` dùng thật; `/me/history` không dùng) – hai API cùng nội dung cho một nhu cầu.
- **HIS-01-OBS-5** (HIS_RPT.md): Bảng lịch sử không có liên kết sang chi tiết kỳ tương ứng; không có cột kỳ quan sát/ngày công bố dù BE `EmployeeResultSummaryDto` có `PublishedAt`.
- **HIS-01-OBS-6** (HIS_RPT.md): Trục Y của biểu đồ có các nấc "2.5" và "3.75" (`EmployeeTrackingView.tsx` trục `YAxis ticks`) mà không có chú giải ý nghĩa.
- **HIS-01-OBS-7** (HIS_RPT.md): Với Head/HRBP bản thân không có kết quả (0 điểm), tab trống nhưng người dùng vẫn mở màn được theo URL; không có menu dẫn tới.

## Module RPT (16 quan sát)

- **RPT-01-OBS-1** (HIS_RPT.md): Báo cáo là một trang tĩnh chỉ đọc; không có xuất dữ liệu, không drill-down về danh sách nhân sự/kết quả tương ứng, dù nhiều thẻ ("Chưa đủ dữ liệu: n") ngụ ý hành động tiếp theo.
- **RPT-01-OBS-2** (HIS_RPT.md): Lọc cấp bậc cố định 7 giá trị nhưng dữ liệu có cấp "Director"; chọn Director không có trong danh sách; gọi API `grade=Director` cho kỳ Q3 trả 0 nhân sự đủ điều kiện.
- **RPT-01-OBS-3** (HIS_RPT.md): Thẻ "Đủ dữ liệu 9-Box" có mô tả cố định "Đạt tối thiểu 70% cả 3 nguồn" (`ReportsPage.tsx:103`); BE dùng ngưỡng `MinCoverageThreshold = 0.70` (`ScoringCalculator.cs:151,189`) nhưng việc "cả 3 nguồn" có chính xác với công thức PM/TL/Head/Segment chưa xác minh [E].
- **RPT-01-OBS-4** (HIS_RPT.md): Bảng cấp bậc mặc định sắp theo chữ cái (Fresher, Junior, Lead, Middle, Senior), không theo thứ bậc nghề nghiệp; người dùng có thể bấm tiêu đề để xếp lại nhưng cột "Cấp bậc" cũng xếp theo chữ cái (không có thứ bậc).
- **RPT-01-OBS-5** (HIS_RPT.md): Kỳ chưa đóng/`Draft` (Q4/2026) vẫn nằm trong bộ chọn kỳ và cho ra báo cáo gồm toàn số 0 (52 đủ điều kiện, 0 đủ dữ liệu, 6 dòng cấp bậc toàn 0, điểm trung bình trống); người xem không có cảnh báo "kỳ chưa có kết quả".
- **RPT-01-OBS-6** (HIS_RPT.md): Bộ lọc Dự án chỉ lấy 100 dự án đầu (`pageSize=100`); nhãn "Tỷ lệ đánh giá (PM)" có mô tả "Độ phủ trung bình nguồn PM" – thuật ngữ nội bộ "độ phủ" không giải thích.
- **RPT-01-OBS-7** (HIS_RPT.md): Header mô tả "độ phủ theo nguồn" và có thẻ Mentor, nhưng nguồn đánh giá hiển thị chỉ PM/TL/Mentor; nguồn "Head" (`HeadCoverage` trong BE) không có thẻ.
- **RPT-02-OBS-1** (HIS_RPT.md): Màn Head trộn ba mục đích trong một trang "Phát triển & báo cáo": tổng quan phát triển, danh sách IDP, mentoring (màn MEN) và báo cáo nhân tài; bộ chọn kỳ ở header chỉ áp dụng cho T1 (phần) và T4, không cho T2/T3, trong khi đứng ở header toàn trang (`HeadDevelopment.tsx:87-90`).
- **RPT-02-OBS-2** (HIS_RPT.md): Kỳ mặc định là kỳ mới nhất (Q4/2026, `Draft`) nên khi mới vào, "Biến động phân loại nhân tài" luôn rỗng và tab "Báo cáo" toàn số 0; muốn thấy số liệu phải chọn kỳ khác ở header.
- **RPT-02-OBS-3** (HIS_RPT.md): Số liệu IDP không thống nhất giữa Dashboard Head và Tổng quan: "Nhân viên chưa có IDP" ở Dashboard = 41 (không tính IDP `Completed`) trong khi Tổng quan "Nhân viên có IDP" = 19/58 (tính cả `Completed`) ⇒ 39 chưa có. Hai nơi cùng khái niệm nhưng khác công thức.
- **RPT-02-OBS-4** (HIS_RPT.md): "Top nhân sự cần quan tâm" chỉ liệt kê tối đa 4 người (mỗi loại vấn đề một người) nhưng nhãn là "Top"; số người có từng vấn đề thật (ví dụ 39 người chưa có IDP, 13 mục tiêu quá hạn) không hiển thị. Nút "Xem IDP"/"Mentoring" chuyển sang tab mà không lọc theo nhân sự được nêu.
- **RPT-02-OBS-5** (HIS_RPT.md): Danh sách "cần quan tâm" và số liệu "chưa có Mentor" gồm tài khoản không thuộc diện phát triển (SysAdmin "Võ Thanh Bình", chính Head "Trần Quốc Bảo"); tính cả vào mẫu số 58.
- **RPT-02-OBS-6** (HIS_RPT.md): Thẻ "Mục tiêu hoàn thành" dùng mẫu số gồm mục tiêu `Pending/InProgress/InReview/Completed` không phân biệt có thuộc IDP hay không, còn "Tiến độ mục tiêu phát triển (IDP)" chỉ lấy mục tiêu thuộc IDP; hai khối cùng liên quan mục tiêu nhưng tập dữ liệu khác nhau (hiện tại 22/22 mục tiêu thuộc IDP nên chưa lệch).
- **RPT-02-OBS-7** (HIS_RPT.md): Phụ đề nói "của BU" nhưng dữ liệu là toàn tổ chức (không có khái niệm BU trong BE).
- **RPT-02-OBS-8** (HIS_RPT.md): Cùng một danh sách IDP có hai đường: tab T2 (nhúng) và `/plans` (độc lập; thẻ Dashboard Head dẫn vào đây). Chi tiết IDP luôn trả về tab T2 của Head.
- **RPT-02-OBS-9** (HIS_RPT.md): Head chỉ xem được chi tiết mục tiêu (không hành động); không có đường dẫn từ báo cáo tới danh sách mục tiêu toàn tổ chức ngoài nút "Xem mục tiêu" của một người duy nhất mỗi lần.

## Module IDP (10 quan sát)

- **IDP-01-OBS-2** (IDP.md): HRBP không có menu và không có bản nhúng nào cho IDP; chỉ đến được qua thẻ dashboard "Nhân viên chưa có IDP" (`HrbpDashboard.tsx:108-111`) mà thẻ này dẫn vào **danh sách IDP đang có**, không phải danh sách nhân viên chưa có IDP (con số 41 trên Dashboard Head không có bảng tương ứng).
- **IDP-01-OBS-3** (IDP.md): Số liệu "chưa có IDP" không thống nhất: Dashboard dùng IDP `Draft/Active/NeedsAttention` (41 nhân sự không có IDP, `ReportingService.cs:202-209`), còn tổng quan Phát triển của Head dùng mọi IDP không hủy (kể cả `Completed`) ⇒ 19/58 nhân sự có IDP, tức 39 chưa có (`ReportingService.cs:29-31`).
- **IDP-01-OBS-6** (IDP.md): Nút tạo IDP biến mất hoàn toàn khi không có kết quả đủ điều kiện, không có thông báo giải thích vì sao Mentor không tạo được (Mentor có thể không biết cần kỳ đã công bố). Thông báo ở hồ sơ nhân sự ("IDP chỉ tạo được từ kết quả của kỳ đã công bố, bởi Mentor hiện tại", `EmployeeTrackingView.tsx:412`) không hiện ở đây.
- **IDP-01-OBS-10** (IDP.md): BE hỗ trợ sửa IDP nháp và hủy IDP nháp nhưng FE không có; Mentor lập IDP sai chỉ có thể chờ nhân viên kích hoạt (không thể sửa/hủy từ UI).
- **IDP-02-OBS-1** (IDP.md): Nhân viên xác nhận **cả IDP** một lần để sinh mục tiêu; các mục tiêu sinh ra không qua bước "Chờ xác nhận" riêng và có "Người tạo" là Mentor (xem GOL-02-OBS-5). IDP là cơ chế Mentor đề xuất – nhân viên chấp nhận tổng thể; khi nhân viên không đồng ý chỉ có hai khả năng: không bấm kích hoạt (IDP nằm ở `Draft`) hoặc, BE có `cancel` do Mentor (không có UI). Nhân viên không có nút "Từ chối/Yêu cầu sửa IDP" (khác với mục tiêu tạo tay có "Trả về").
- **IDP-02-OBS-2** (IDP.md): IDP `Draft` (8 bản ghi thực) không có hạn xử lý hay nhắc; không thấy ngày tạo/người tạo trên trang (có `createdAt` trong DTO nhưng không hiển thị).
- **IDP-02-OBS-3** (IDP.md): "Cơ sở lập kế hoạch" và "Định hướng phát triển" chỉ hiện khi có dữ liệu; không có đường nhập qua UI (hai trường này không có trong form tạo/sửa, chỉ có trong dữ liệu seed/import); trong 30 IDP thật cả hai đều rỗng. Khối "Gợi ý theo 9-Box" là câu mẫu theo ô, không phân biệt nhân viên.
- **IDP-02-OBS-5** (IDP.md): Trạng thái `NeedsAttention` do mục tiêu bị Mentor hủy (`GoalService.CancelAsync` → `RefreshLinkedPlanStatusAsync`, `GoalService.cs:559-562,633-637`) không đặt `AttentionReason` ở code (grep: chỉ seed/importer gán), nên dải cảnh báo luôn dùng câu mặc định khi sinh tự nhiên.
- **IDP-02-OBS-6** (IDP.md): Đổi Mentor (`MentoringService.cs:295-303`) cập nhật `MentorId` của IDP đang mở sang Mentor mới nhưng không đổi `CreatedById` của mục tiêu đã sinh; "Người tạo" mục tiêu vẫn là Mentor cũ. Việc xác nhận/nghiệm thu mục tiêu theo "Mentor hiện tại" (động), còn hiển thị "Mentor" của IDP theo `MentorId` đã cập nhật.
- **IDP-02-OBS-7** (IDP.md): Tên gọi và kết nối với kết quả đánh giá chỉ hiển thị dạng chữ; không có liên kết sang kết quả 9-Box nguồn (`/my/results?cycleId=`) từ IDP, trong khi chiều ngược lại (kết quả → IDP) có "Xem IDP liên kết".

## Module MEN (18 quan sát)

- **MEN-OBS-1** (MEN.md): Head/HRBP vừa là Mentor vẫn vào MEN-01 (quản lý), không có màn "Nhân sự tôi hướng dẫn". head1 (Trần Quốc Bảo) có `isCurrentMentor=true` (hướng dẫn Bùi Hải Đăng) nhưng chỉ tìm thấy mentee của mình bằng cách mở Drawer của chính mình trong bảng Mentor (`MentoringHome.tsx:10`).
- **MEN-OBS-4** (MEN.md): Danh sách chưa-có-Mentor gồm cả HRBP, Head, SysAdmin; chỉ đẩy xuống cuối bằng heuristic chuỗi (`:34-38`) chứ không loại.
- **MEN-OBS-5** (MEN.md): Danh sách Mentee ở M4 không loại người đã có Mentor, chỉ BE báo `MENTEE_OVERLAP`.
- **MEN-OBS-6** (MEN.md): Hiển thị sức chứa dựa trên số hiệu lực hôm nay; BE kiểm theo khoảng thời gian → lệch.
- **MEN-OBS-7** (MEN.md): Tab Lịch sử gắn "Kết thúc" cho cả phân công chưa bắt đầu.
- **MEN-OBS-8** (MEN.md): Số Mentor tối đa 100 hồ sơ, 50 nhân sự chưa có Mentor, 100 nhân sự trong Select: giới hạn cứng, không phân trang server (dữ liệu hiện nhỏ).
- **MEN-OBS-9** (MEN.md): "Đăng ký Mentor" và "Phân công Mentee" là hai bước tách bạch; ở M4 nhãn "Mục tiêu hướng dẫn" nhưng lưu vào trường `reason` (lý do phân công).
- **MEN-OBS-10** (MEN.md): Thuật ngữ trộn "Mentor/Mentee/mentee" và "Người hướng dẫn/Nhân sự được hướng dẫn" giữa MEN-01 và MEN-02/03.
- **MEN-OBS-11** (MEN.md): Môi trường hiện tại: hoaian/thihuong (chỉ Mentee) không có menu và `/mentoring` hiện khung rỗng dù đang có Mentor (do `isCurrentMentee` chưa có trong API đang chạy).
- **MEN-OBS-12** (MEN.md): Tab "Nhân sự tôi hướng dẫn" tính số mục tiêu (loại Cancelled) nhưng chi tiết (MEN-03) đếm cả mục tiêu huỷ.
- **MEN-OBS-14** (MEN.md): Mentee không có chức năng phản hồi/đánh giá Mentor; luồng một chiều (Mentor → Mentee).
- **MEN-OBS-15** (MEN.md): Nhãn "Phân công" kết thúc/chưa bắt đầu của Mentee đều xếp vào "Người hướng dẫn trước đây".
- **MEN-OBS-17** (MEN.md): Mentor/Mentee thấy kết quả đánh giá đã công bố của Mentee (Performance, Potential, ô 9-Box) trong màn mentoring; Mentee thấy bản thân, Mentor thấy mentee (dữ liệu ngoài vai trò "hướng dẫn phát triển" thuần).
- **MEN-OBS-18** (MEN.md): Mentor nhìn thấy mục tiêu Cancelled và mọi mục tiêu (kể cả không do mình tạo), khác với danh sách MEN-02.T1 (loại Cancelled).
- **MEN-OBS-19** (MEN.md): `backTo` luôn `/mentoring`; Head vào từ `/reports?tab=mentoring` nhưng nút "Quay lại" về `/mentoring` (trang khác).
- **MEN-OBS-20** (MEN.md): HRBP quản lý nhưng không xem được nội dung phản hồi; không có chỉ báo "bạn không có quyền xem" thay thế (tab chỉ biến mất).
- **MEN-OBS-21** (MEN.md): Chi tiết gồm nhiều khối (năng lực, kết quả, IDP, mục tiêu, phản hồi) – IDP/mục tiêu/mentoring chồng chéo với `/goals`, `/plans`.
- **MEN-OBS-22** (MEN.md): Không có thao tác quản lý (đổi/kết thúc) tại màn chi tiết; chỉ thấy trạng thái "Đã kết thúc" ở phụ đề.

## Module PRJ (16 quan sát)

- **PRJ-OBS-1** (PRJ.md): Phụ đề "Quản lý danh sách dự án và phân bổ nhân sự trong BU" (`HeadProjects.tsx:193`) nhưng BE không lọc BU: head2 thấy dự án đang do head1 phụ trách (`ProjectService.cs:45-49`).
- **PRJ-OBS-5** (PRJ.md): T2 không hiển thị Allocation (%) dù đây là "phân bổ nhân sự"; phải vào PRJ-03.T2 mới thấy %.
- **PRJ-OBS-6** (PRJ.md): Cột "Phân công bởi" rỗng ở toàn bộ dữ liệu thực (phụ thuộc audit log) nên luôn "—".
- **PRJ-OBS-7** (PRJ.md): Đóng dự án xoá vĩnh viễn phân công bắt đầu sau ngày đóng mà hộp thoại không cảnh báo (`ProjectService.cs:240-246`).
- **PRJ-OBS-10** (PRJ.md): Tiêu đề/phụ đề nói "dự án bạn đang đảm nhiệm PM/TL" nhưng bảng gồm cả dự án làm Member và dự án đã kết thúc (ducanh thấy ERP đã hết vai trò PM). Trộn dự án hiện tại và lịch sử.
- **PRJ-OBS-11** (PRJ.md): Menu chỉ hiện khi đang là PM/TL, nhưng route và dữ liệu mở cho mọi người; ducanh/hoaian không có menu vẫn truy cập được bằng URL.
- **PRJ-OBS-12** (PRJ.md): Badge "Thiếu PM/TL" hiển thị cả với dự án đã đóng (PM/TL luôn null khi đóng) → thông tin sai ngữ nghĩa (`ProjectsPage.tsx:151,157`).
- **PRJ-OBS-13** (PRJ.md): Bộ lọc "Loại dự án" chỉ lọc trang đang tải, tổng số không đổi (`:131`).
- **PRJ-OBS-15** (PRJ.md): Thành viên thường thấy Allocation % và lịch sử vai trò của đồng nghiệp (dữ liệu ngoài phạm vi trách nhiệm cá nhân) (`ProjectDetailPage.tsx:324-406`, BE không lọc).
- **PRJ-OBS-16** (PRJ.md): Alert "ảnh hưởng đến tỷ lệ hoàn thành đánh giá" hiển thị cả cho người không có quyền xử lý (`:494-501`).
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

## Module TSK (13 quan sát)

- **TSK-OBS-1** (TSK.md): "Đã hoàn thành" ≠ "đã nộp": phiếu `Expired` bị tính là xong (`isOpenTask` chỉ xét Pending/Draft, `MyTasksPage.tsx:41,43-61`); thanh tiến độ cùng dòng vẫn <100%.
- **TSK-OBS-2** (TSK.md): Chọn kỳ theo "quý của ngày bắt đầu quan sát" thay vì danh sách kỳ thực; hai kỳ cùng quý chỉ hiện một; kỳ nằm vắt quý hiển thị theo quý bắt đầu. Kỳ lấy từ `my-cycles` gồm cả kỳ Draft chưa có phiếu (Q4 hiện ra, trống). Năm/quý không có kỳ vẫn chọn được (Q nào cũng bấm được) → Empty "Chưa có kỳ đánh giá …".
- **TSK-OBS-6** (TSK.md): Nhiệm vụ của HRBP/Head chỉ hiện trong sidebar khi có điều kiện (`totalTasksCount>0…`), HRBP không tự thấy màn này nếu chưa có phiếu.
- **TSK-OBS-7** (TSK.md): Nhãn vai trò khác nhau giữa bảng ("Team Leader", `SOURCE_SHORT_LABEL`) và form/tab ("Trưởng nhóm kỹ thuật (TL)") và màn tiến độ kỳ ("Team Leader" ở `taskProgress.ts:2`, "Project Manager" thay vì "PM").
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

> Mỗi dòng trỏ về mã quan sát/bằng chứng gốc. Chỉ ghi nhận hiện trạng. Phần này đã đối chiếu lại từng dòng với `screens/*.md` mới lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt; xem `_evidence/reconcile-log-D.md`).

| Nhóm dấu hiệu | Hiện trạng quan sát được | Tham chiếu |
|---|---|---|
| Dữ liệu ngoài phạm vi trách nhiệm | HRBP và Head đều thấy toàn bộ 8 dự án; BE không lọc theo BU hay `ProjectHeadAssignment` (head2 thấy dự án của head1) dù phụ đề UI ghi "trong BU". Dashboard "BU" thực chất là toàn tổ chức (58 nhân sự). Không có thực thể BU. HRBP/Head cũng thấy toàn bộ danh sách nhân sự và tài khoản (chỉ xem). | PRJ.md PRJ-01; DSH.md; EMP.md EMP-01; ACC_AUD.md ACC-OBS-3; `05_PERMISSION_DATA_SCOPE_MATRIX.md` |
| Trộn dữ liệu bản thân/người khác | Nhân sự thường thấy mọi dự án từng có phân công (kể cả Member, đã kết thúc) dưới tiêu đề "dự án bạn đang là PM/TL"; thấy Allocation % và lịch sử vai trò của mọi đồng nghiệp trong dự án. "Hồ sơ cá nhân", "Kết quả cá nhân", "Lịch sử đánh giá" là cùng một component (`EmployeeTrackingView`) chỉ khác tab mặc định. | PRJ-OBS-10/11; EMP.md |
| Dùng chung UI quản lý cho role mục đích khác | `/projects`, `/mentoring`, `/reports`, `/cycles`, `/accounts`, `/employees`, `/` có nhiều biến thể trên cùng route/tên menu (`/employees`: SysAdmin quản lý, HRBP/Head chỉ xem; `/accounts`: SysAdmin ghi, HRBP/Head chỉ xem). HRBP và Head dùng chung màn Kỳ đánh giá/Kết quả với quyền khác nhau (HRBP không duyệt, Head không tạo). | `03_NAVIGATION_INVENTORY.md` mục 4; EMP-01; ACC-01 |
| Menu thiếu logic/trùng lặp | Head có 2 đường vào Mentoring (`/mentoring`, `/reports?tab=mentoring`) và 2 giao diện IDP (`/plans`, `/reports?tab=idp`); `/my/history` không có menu; HRBP/Head không có menu `/goals`,`/plans`; Head ở `/mentoring` bị highlight "Phát triển & báo cáo"; tổ hợp SysAdmin+HRBP/Head trùng key antd ở **cả `/accounts` và `/employees`** (sau khi SysAdmin có thêm mục "Nhân sự"); "Tài khoản" chỉ hiện ở sidebar khi HRBP không phải Head, Head chỉ vào qua menu avatar (nhãn khác nhau theo role). | `_evidence/sidebar-by-role.md`; ACC-OBS-2; GOL/IDP/MEN OBS |
| Chức năng trên UI mà người dùng không làm được | "Yêu cầu bổ sung" (RES-03) bị disable [C] (`HeadCycleReview.tsx` phần chân danh sách); nút "Tải xuống" minh chứng hiện cho HRBP nhưng BE 403; HRBP/Head vào "Quản lý Tài khoản & Phân quyền" với tiêu đề nói về cấp tài khoản nhưng cột Thao tác trống, không giải thích "chỉ xem" (ACC-OBS-3; thay cho ACC-OBS-8 đã lỗi thời: Head không còn icon "Phân quyền"); SysAdmin bấm tên/"Xem chi tiết" ở danh sách nhân sự → 403 (EMP-OBS-27 [E]); "Nhắc nhở" chỉ sao chép văn bản; nút "Quay lại" chi tiết Mentoring luôn về `/mentoring` (MEN-OBS-19). | RES, GOL, ACC_AUD, EMP, CYC, MEN |
| Chức năng có ở BE nhưng không có trên UI [B] | Hủy kỳ đánh giá; `/me/results`; `/results/{id}/calibrations`; sửa/hủy mục tiêu & IDP nháp; `GET /me/history`; `GET /projects/{id}/assignments`; sửa tên/mô tả/ngày dự án; lịch sử Head dự án; route `/tasks/participant/:id` không còn nút dẫn tới (TSK-01 mở phiếu bằng popup); `PeriodSwitcher.tsx` không còn nơi dùng (TSK-OBS-19); nhiều cột không service nào ghi (ActivatedAt, CompletedAt, CancelledAt…). | `_evidence/backend-endpoint-inventory.md`; PRJ, CYC, GOL, TSK |
| Luồng thiếu hành động tiếp theo | Mentee chỉ nhận hướng dẫn một chiều, không phản hồi/đánh giá Mentor; nhân sự không có khiếu nại kết quả; nhân viên chỉ có "Kích hoạt" IDP (không từ chối/sửa); form chấm phiếu khoá có thông báo chung "Phiếu đã hoàn thành/đã kết thúc…" nhưng không nêu nguyên nhân (đã đổi: không còn khoá im lặng); HRBP/Head không có đường tự thêm nhân sự/cấp tài khoản (chỉ SysAdmin; không có luồng yêu cầu trong hệ thống); không có xuất dữ liệu server-side. | MEN, IDP-02-OBS-1, TSK-OBS-8, RPT, EMP-OBS-17 |
| Thứ tự thông tin/tên nhân sự | **Tên nhân sự luôn là ô đầu của bảng (`EmployeeCell`) nhưng dòng phụ dưới tên không thống nhất**: cấp bậc (EMP-01 `HeadEmployeeDirectory.tsx:113`; TSK-01 `MyTasksPage.tsx:158`; CYC-03.T2 `HrbpTasks.tsx:168`; RES-03 `HeadCycleReview.tsx:313`), chức danh (RES-02 `HrbpResults.tsx:254`; PRJ-01.T2 `HeadProjects.tsx:154`; PRJ-03.T2 `ProjectDetailPage.tsx:340`), "chức danh · cấp bậc" (MEN-01.T1 `MentoringPage.tsx:325`; MEN-02 `MyMentoringPage.tsx:86`), email (ACC-01 `AccountsPage.tsx:212`), không có dòng phụ (GOL-01 `GoalsPage.tsx:225`; IDP-01 `PlansPage.tsx:154`; MEN-01 T2/Drawer `MentoringPage.tsx:372,394,426`). Nhãn cột cũng khác nhau: "Nhân sự" / "Nhân sự được đánh giá" (`HrbpTasks.tsx:166`) / "Nhân viên" (`HeadDevelopment.tsx:145`) / "Mentee" / "Mentor". Tên là liên kết ở EMP-01 (→ hồ sơ), IDP-01 (→ `/plans/:id`, `PlansPage.tsx:154`), PRJ-01.T2/PRJ-03.T2 (→ hồ sơ), nhưng không liên kết ở GOL-01, MEN, RES-02, TSK-01. Trong cùng một dòng, người được đánh giá có avatar còn "Người đánh giá" là chữ thường (`HrbpTasks.tsx:166-171`); PM/TL ở danh sách dự án hiển thị không avatar (`HeadProjects.tsx:109`, `ProjectsPage.tsx:151` `avatar={false}`) trong khi cột "Nhân sự" ở PRJ-01.T2/PRJ-03.T2 có avatar + dòng phụ. "Mã NV" chỉ hiện cho SysAdmin ở EMP-01 và đứng **sau** cột tên (`HeadEmployeeDirectory.tsx:114`); các bảng khác bỏ mã nhưng ô tìm vẫn khớp mã (GOL-01-OBS-8, MEN-OBS-26; CYC-03 tìm cả mã NV). Chức danh/cấp bậc gộp thành dòng phụ nên không sắp xếp/lọc riêng được (RES-OBS-30). Thứ tự cột sau tên khác nhau: EMP-01 = Dự án → Mentor → Performance → Potential → Ô 9-Box → Trạng thái → Thao tác; RES-03 = Perf. → Pot. → Box → Trạng thái (không có Dự án, `:310-330`); IDP-01 = Kế hoạch → Mentor → Tiến độ → Hạn → Trạng thái (`PlansPage.tsx:153-166`). | EMP-OBS-1; GOL-01-OBS-8; MEN-OBS-26; RES-OBS-30; TSK.md TSK-01; IDP-01-OBS-4 |
| Kỳ đánh giá/thông tin chung lặp từng dòng | **Lặp cùng một giá trị ở mọi dòng**: TSK-01.T2 "Kỳ đánh giá" hiển thị đúng kỳ đang chọn ở bộ lọc Năm/Kỳ, lặp ở phụ đề header (`MyTasksPage.tsx:219` so với bộ lọc `:253-262`; TSK-OBS-20). **Hiển thị kỳ không đều giữa các danh sách cùng một nhóm kỳ**: IDP-01 không có cột kỳ dù lọc theo kỳ, kỳ chỉ lộ qua tiền tố tên IDP "Q3 · …" ở dữ liệu mẫu (IDP-01-OBS-4); bảng IDP trong hồ sơ nhân viên có cột "Kỳ đánh giá" cho từng IDP của một người (`EmployeeTrackingView.tsx:424`, HIS-01.T4; MEN-03.T3 lại không có cột kỳ, `MentoringDetailPage.tsx:176-185`); lịch sử kết quả (MEN-03.T2 `:158`, EMP-02.T2 `EmployeeTrackingView.tsx:379`) có cột kỳ theo từng dòng (mỗi dòng một kỳ khác nhau, không lặp); HIS-01 không có cột kỳ quan sát/ngày công bố (HIS-01-OBS-5). Các bảng trong một kỳ đã chọn (RES-02/03, CYC-03.T2) không lặp cột kỳ (kỳ nằm ở header/bộ chọn). Bộ chọn kỳ khác nhau giữa các màn: 2 `Select` Năm/Kỳ Q1–Q4 (TSK-01, IDP-01, TSK-OBS-19) và bộ chọn tên kỳ ở header Head/EMP-02; trong RPT-02 hai bộ chọn kỳ độc lập (RPT-02-OBS-10). | TSK-OBS-20 (mới); IDP-01-OBS-4; HIS-01-OBS-5; TSK-OBS-19; RPT-02-OBS-10 |
| Mã nội bộ & thuật ngữ kỹ thuật lộ ra | "Allocation/Quy đổi", "snapshot", "Eligible/Đủ ĐK", mã `DEV8-xxx`, mã hành động audit thô (≈10% bản ghi hiện mã thô sau khi `AUTH_LOGIN` có nhãn; nhãn FE 19/≈57 mã; ước tính); `InsufficientData`; "Superseded" ở một số chỗ. Mã NV nay chỉ hiện cho SysAdmin ở danh sách nhân sự (nhưng vẫn lộ trong nhãn chọn nhân sự của ACC-01.M1 "{mã} — {tên}"). | CYC-OBS-2.8; AUD-OBS-2; EMP-OBS-1 |
| Tab/chức năng trùng lặp | Head: IDP và Mentoring xuất hiện ở cả menu riêng và tab "Phát triển & báo cáo"; HIS = tab của EMP-02; Hai thang xếp loại cho cùng điểm Performance (RES-02: 4 hạng; 9-Box: 2.5/3.75); ba bộ tên ô 9-Box không thống nhất (HeadNineBox, `BOX_LABELS`, BE `BoxDefinitions`); cùng danh sách Mentor có 2 giao diện theo role (MEN-01 vs MEN-02, MEN-OBS-23). | RES-OBS; RPT-02; MEN-OBS-23 |
| Số liệu không nhất quán giữa các màn | Tiến độ Q3: 99% (CYC-01) vs 95% (tab Tổng quan); "Thiếu dữ liệu PM/TL": 5 vs 0; "chưa có IDP": 41 (dashboard Head) vs 39 (Tổng quan phát triển); số mục tiêu mentor-list loại hủy nhưng chi tiết đếm cả hủy; danh sách Goals chỉ tải 20 bản ghi, 22 mục tiêu ⇒ ẩn 2 mục & sai số đếm tab; nhãn tab "Nhân sự chưa có Mentor (n)" là tổng thật nhưng bảng chỉ nạp 50 dòng (MEN-OBS-3). | CYC-OBS-3.1/3.2; HIS_RPT; GOL-01-OBS-1; MEN-OBS-3 |
| Bộ lọc, bảng, popup, header, phân trang không đồng nhất | Phần lớn danh sách đã dùng khung `shared/list` (kể cả `PlansPage`, IDP-01-OBS-8) nên cùng kiểu `FilterBar`/`DataTable`/chọn 10-20-50-100; còn lệch: (1) sắp xếp client chỉ trong trang đang tải dù phân trang BE (PRJ-OBS-3, CYC-OBS-7, RES-OBS-31); (2) PRJ-01 T1 phân trang BE còn T2 client (PRJ-OBS-23), PRJ-03 vẫn trang cuộn thường (PRJ-OBS-25); (3) bộ lọc chạy trên 100 dòng đầu: Accounts (ACC-OBS-4), chọn nhân sự/Mentor (ACC-OBS-5, PRJ-OBS-21, MEN-OBS-8), IDP-01 lọc kỳ/ô 9-Box/tab client trên ≤100 bản ghi (IDP-01-OBS-5); bộ lọc "Loại dự án" ở PRJ-02 chỉ lọc trang đang tải (PRJ-OBS-13), ở PRJ-01 lọc phía BE; (4) bộ lọc bám URL ở EMP-01, PRJ-01.T1, CYC-01 nhưng không ở CYC-03 (CYC-OBS-3.10), MEN-01 (MEN-OBS-25), IDP-01 nhúng (RPT-02-OBS-10); (5) nút "Đặt lại" có ở hầu hết nhưng RES-03 không có dù gợi ý dùng (RES-OBS-31); (6) bộ lọc cấp bậc thiếu Director/Intern (EMP-OBS-4, RPT-01-OBS-2); (7) nhãn "Nháp" (`GoalsPage.tsx:25`) vs "Bản nháp" (`labels.ts:37,52`; `GoalDetailPage.tsx:133`) cho cùng trạng thái Draft (IDP-OBS-7 đã giải quyết riêng cho IDP). | PRJ, ACC_AUD, EMP, MEN, IDP, GOL, CYC, RES, HIS_RPT |
| IDP – Mục tiêu – Mentoring chồng chéo / mang tính giao task | Chỉ Mentor hiện tại tạo được IDP; kích hoạt IDP tự sinh mục tiêu `InProgress` do Mentor tạo; Mentor đặt năng lực/hoạt động/hạn cho mentee; tab T2 tên "Mục tiêu được giao"; nghiệm thu/hoàn thành/hủy luôn do Mentor; PM/TL/HRBP/Head không có thao tác. Không có khoá liên kết `DevelopmentGoal`/`DevelopmentPlan` ↔ `AssessmentTask`. 22/22 mục tiêu demo đều sinh từ IDP. IDP-02 không còn hiển thị "Tiêu chí hoàn thành" của hạng mục (IDP-02-OBS-8). | GOL.md (cuối), IDP.md, `_evidence/development-flow-notes.md` |
| Trạng thái hiển thị tính toán ≠ trạng thái nghiệp vụ | "Quá hạn" phiếu tính ở FE theo ngày trình duyệt, BE dùng `TodayVn`/`DEMO_DATE`; phân công Mentor/Dự án không có cột Status (suy từ ngày; phân công chưa bắt đầu bị gắn nhãn "Kết thúc"); "đã hoàn thành" ở TSK-01 tính cả `Expired`; "thiếu dữ liệu" chỉ nhận biết bằng `RawBox==null`. | `07_STATUS_LIFECYCLE.md` |
| Cưỡng chế chỉ ở FE | `MustChangePassword` chỉ FE chặn; BE vẫn cho gọi API. | AUTH_NAV; `05_...` |
| Mặc định kỳ/ngữ cảnh gây hiểu nhầm | Dashboard và báo cáo Head mặc định mở Q4/2026 (`Draft`): tiến độ toàn 0, tab Báo cáo toàn 0, trong khi khối 9-Box là của Q3; TSK-01 kỳ lấy từ `my-cycles` gồm cả kỳ Draft chưa có phiếu (TSK-OBS-2). | DSH-OBS; RPT-02-OBS-2; TSK-OBS-2 |
| Quyền xem hồ sơ không thấy được trên UI | Mentor xem được hồ sơ/kết quả/mục tiêu Draft của mentee ở BE nhưng không có link nào dẫn tới trang hồ sơ (MEN-03 chỉ có "Xem chi tiết" tới mục tiêu/kế hoạch); HRBP xem breakdown từng nguồn như Head, trái chú thích code ("đã làm sạch"); SysAdmin được phép liệt kê nhân sự nhưng chỉ xem hồ sơ của mình (EMP-OBS-27). | EMP-OBS-14; RES; EMP-OBS-27 |
