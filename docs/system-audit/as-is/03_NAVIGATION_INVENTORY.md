# 03 – Kiểm kê điều hướng (Sidebar & Route) – AS-IS

> Mã tham chiếu: NAV-xx xem `screens/AUTH_NAV.md`. Ảnh sidebar thật theo role: `screenshots/<role>/`. Đối chiếu DOM thật: `_evidence/browser-observations.md`.

> Đối chiếu lại với code lúc 09:30 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt).

Nguồn: `frontend/src/app/MainLayout.tsx:66-177` (dựng menu), `:205-213` (mục được highlight), `frontend/src/app/workspaceAccess.ts:3-8`. Capability do BE `AuthService.BuildUserDtoAsync` (`AuthService.cs:276-310`) tính. Nhãn lấy từ `vi.ts:132-147` (khóa `NAV.*`) hoặc chuỗi cứng trong `MainLayout.tsx`.

Ký hiệu: `H`=isHrbp, `D`=isHead, `S`=isSysAdmin, `PT`=isCurrentPmOrTl, `MR`=isCurrentMentor, `ME`=isCurrentMentee, `pend`=pendingTasksCount, `tot`=totalTasksCount.
Biến suy ra: `people = H||D`; `employees = H||D||S` (chỉ dùng cho guard route `/employees`, không dùng dựng menu); `audit = S` (SysAdmin). Mục "Tổng quan" (`/`) luôn nằm trên cùng, ngoài nhóm.

## 1. Quy tắc dựng nhóm (trích code)

| Nhóm (nhãn hiển thị) | Điều kiện xuất hiện | Dòng |
|---|---|---|
| QUẢN LÝ NHÂN SỰ (`grp-people`) | `people` | 74-86 |
| ĐÁNH GIÁ NHÂN TÀI (`grp-assessment`) | `people` | 87-98 |
| PHÁT TRIỂN (`grp-development`) | `people` | 99-104 |
| CÔNG VIỆC CÁ NHÂN (`grp-personal`) | `!people && !S` | 106-117 |
| PHỐI HỢP (`grp-collab`) | `!people && !S && (PT||MR||ME)` | 118-128 |
| CÁ NHÂN (`grp-tasks`) | `(people||S) && (D || tot>0 || pend>0 || PT || MR)` | 130-137 |
| QUẢN TRỊ HỆ THỐNG (`grp-admin`) | `S` – gồm 3 mục: Nhân sự, Tài khoản & Phân quyền, Nhật ký hệ thống | 138-149 |

Mục con có điều kiện riêng:
- `Tài khoản` (`/accounts`, nhãn cứng) trong QUẢN LÝ NHÂN SỰ: chỉ khi `H && !D` (`:82`).
- `Ma trận 9-Box` và `Rà soát & phê duyệt` trong ĐÁNH GIÁ NHÂN TÀI: chỉ khi `D` (`:93-96`).
- Nhãn mục báo cáo: `D` → "Phát triển & báo cáo"; ngược lại "Báo cáo nhân tài" (`:103`).
- Trong PHỐI HỢP: "Dự án" khi `PT`; "Hướng dẫn (Mentoring)" khi `MR||ME` (`:124-125`).
- Trong QUẢN TRỊ HỆ THỐNG (mới so với bản trước): mục "Nhân sự" (`/employees`, `t('NAV.EMPLOYEES')`) đứng ĐẦU nhóm, trước "Tài khoản & Phân quyền" và "Nhật ký hệ thống" (`:144-146`).
- Badge số trên "Nhiệm vụ đánh giá" = `pend`.

Thứ tự các nhóm khi cùng xuất hiện: (people: 3 nhóm) hoặc (personal [+collab]) → CÁ NHÂN → QUẢN TRỊ.

## 2. Cây theo từng tổ hợp

Định dạng: Nhóm → Mục (route). "(*)" = mục có điều kiện thêm (ghi chú cuối).

### T1. SysAdmin thuần (`S` only; vd `sysadmin`, mask 9)
- Tổng quan (`/`)
- QUẢN TRỊ HỆ THỐNG
  - Nhân sự (`/employees`) – MỚI (code 09:15): bảng quản lý nhân sự; SysAdmin là role duy nhất có Thêm/Sửa/Vô hiệu hóa (xem EMP-01)
  - Tài khoản & Phân quyền (`/accounts`)
  - Nhật ký hệ thống (`/audit-logs`)
- (*) CÁ NHÂN → Nhiệm vụ đánh giá (`/tasks`) chỉ khi `tot>0 || pend>0 || PT || MR` (SysAdmin thuần quan sát được: `tot=0` ⇒ KHÔNG hiện).
- Không có: nhóm quản lý, nhóm cá nhân, Dự án, Mentoring.
- Dòng nhỏ dưới logo "System Admin"; nhãn vai trò "SysAdmin"; menu tài khoản KHÔNG có "Tài khoản & Phân quyền" (vì `audit`).
- Lưu ý: ảnh `screenshots/sysadmin/*` chụp trước khi thêm mục "Nhân sự" nên sidebar trong ảnh chỉ có 2 mục con trong nhóm quản trị.

### T2. HRBP không Head (`H`, vd `hrbp1`,`hrbp2`, mask 3)
- Tổng quan (`/`)
- QUẢN LÝ NHÂN SỰ
  - Nhân sự (`/employees`)
  - Tài khoản (`/accounts`)
  - Dự án (`/projects`)
  - Hướng dẫn (Mentoring) (`/mentoring`)
- ĐÁNH GIÁ NHÂN TÀI
  - Kỳ đánh giá (`/cycles`)
- PHÁT TRIỂN
  - Báo cáo nhân tài (`/reports`)
- (*) CÁ NHÂN → Nhiệm vụ đánh giá (`/tasks`) nếu `tot>0 || pend>0 || PT || MR` (quan sát `hrbp1`: `tot=0` ⇒ không hiện).
- Logo nhỏ "HR Operations"; vai trò "HRBP"; menu tài khoản có "Hồ sơ cá nhân", "Tài khoản & Phân quyền", "Đổi mật khẩu", ngôn ngữ, "Đăng xuất".
- Quyền ghi đã đổi (BE `EmployeeService.cs:367,414,460,552,602,646,693`): HRBP chỉ XEM danh sách `/employees` và `/accounts`; Thêm/Sửa/Vô hiệu hóa nhân sự và Cấp tài khoản/Phân quyền/Đặt lại mật khẩu chỉ SysAdmin.

### T3. BU Head (`D`, không H, không S; vd `head1`,`head2`, mask 5)
- Tổng quan (`/`)
- QUẢN LÝ NHÂN SỰ
  - Nhân sự (`/employees`)
  - Dự án (`/projects`)
  - Hướng dẫn (Mentoring) (`/mentoring`)
  - (KHÔNG có "Tài khoản" trên sidebar; vào qua menu tài khoản, chỉ để xem danh sách)
- ĐÁNH GIÁ NHÂN TÀI
  - Kỳ đánh giá (`/cycles`)
  - Ma trận 9-Box (`/cycles/<cycleId>/nine-box`; không có kỳ → `/cycles?tab=nine-box` nhưng bấm sẽ về `/cycles`)
  - Rà soát & phê duyệt (`/cycles/<cycleId>/results`; tương tự)
- PHÁT TRIỂN
  - Phát triển & báo cáo (`/reports`)
- CÁ NHÂN → Nhiệm vụ đánh giá (`/tasks`) – LUÔN hiện với Head (`D` làm điều kiện đủ).
- Logo nhỏ "BU Management"; vai trò "BU Head"; "Tài khoản & Phân quyền" chỉ có trong menu tài khoản (Head CÓ mục này: `MainLayout.tsx:217-219`, điều kiện `accounts(caps) && !audit`); mở ra là danh sách tài khoản chỉ đọc (Head không còn Phân quyền/Reset/Cấp tài khoản).

### T4. Head + HRBP (`D`+`H`, mask 7 – không có tài khoản demo; suy ra từ code) 
- Giống T3 hoàn toàn (nhãn "BU Head", Dashboard Head). Điều kiện `H && !D` sai ⇒ KHÔNG có "Tài khoản" trên sidebar; chỉ vào qua menu tài khoản. Khác T3 ở nội dung trang: `CyclesPage` `canCreate`, `ProjectsPage` `canManage` (cờ `isHrbp`). `EmployeesPage` KHÔNG còn coi Head+HRBP là `canManage`: `canManage = isSysAdmin` (`EmployeesPage.tsx:17,138`) nên không có nút Thêm/Sửa/Vô hiệu hóa.
- Dashboard hiển thị là HeadDashboard (không bao giờ thấy HrbpDashboard). [E] suy từ code `DashboardPage.tsx:156-165`.

### T5. Nhân viên thuần (mask 1, không PT/MR/ME; vd `hoaian`,`thihuong`)
- Tổng quan (`/`)
- CÔNG VIỆC CÁ NHÂN
  - Nhiệm vụ đánh giá (`/tasks`) (+badge)
  - Mục tiêu phát triển (`/goals`)
  - Kế hoạch phát triển (`/plans`)
  - Kết quả cá nhân (`/my/results`)
- Không có nhóm PHỐI HỢP. Logo nhỏ "My Workspace"; vai trò "Nhân viên"; menu tài khoản KHÔNG có "Tài khoản & Phân quyền".

### T6. Nhân viên + PM/TL (`PT`; vd `quangminh`)
- T5 + PHỐI HỢP → Dự án (`/projects`).

### T7. Nhân viên + Mentor (`MR`; vd `quochuy`, `ducanh`, `thanhcong`)
- T5 + PHỐI HỢP → Hướng dẫn (Mentoring) (`/mentoring`).

### T8. Nhân viên + Mentee (`ME`)
- Theo source: T5 + PHỐI HỢP → Hướng dẫn (Mentoring). BE source trả `isCurrentMentee` (`AuthService.cs:284-285,309`; `AuthDtos.cs` `IsCurrentMentee`).
- Trên instance API đang chạy (build 08:08; kiểm lại 09:2x qua `POST /auth/login` của head1: vẫn 8 trường capabilities, không có `isCurrentMentee`) ⇒ KHÔNG có nhóm PHỐI HỢP nếu chỉ là Mentee. [D] phụ thuộc phiên bản build BE (xem AUTH_NAV.md NAV-01 mục 3).

### T9. Nhân viên + PM/TL + Mentor (vd `quynhtrang`, `haidang`, `giaphuc`)
- T5 + PHỐI HỢP → Dự án (`/projects`), Hướng dẫn (Mentoring) (`/mentoring`).

### T10. Tổ hợp khác của nhân viên
- Mentor+Mentee: PHỐI HỢP chỉ có MỘT mục Mentoring (không nhân đôi).
- PM/TL+Mentee: Dự án + Mentoring. PM/TL+Mentor+Mentee: Dự án + Mentoring.
- Việc có phiếu hay không KHÔNG ảnh hưởng nhóm CÔNG VIỆC CÁ NHÂN: "Nhiệm vụ đánh giá" luôn hiện cho nhân viên thường.

### T11. SysAdmin kết hợp role khác (không có tài khoản demo; suy ra từ code)
- `S+H` (mask 11): nhóm QUẢN LÝ NHÂN SỰ (có "Tài khoản" vì `H && !D`) + ĐÁNH GIÁ NHÂN TÀI (Kỳ đánh giá) + PHÁT TRIỂN (Báo cáo nhân tài) + (*) CÁ NHÂN + QUẢN TRỊ HỆ THỐNG (Nhân sự, Tài khoản & Phân quyền, Nhật ký). `/accounts` VÀ `/employees` đều xuất hiện 2 lần (key trùng; `/employees` trùng là mới). Dashboard = HRBP; nhãn "HRBP"; menu tài khoản không có mục Tài khoản.
- `S+D` (13) và `S+H+D` (15): như T3 nhưng thêm QUẢN TRỊ HỆ THỐNG (Nhân sự, Tài khoản & Phân quyền, Nhật ký); Dashboard = Head; nhãn "BU Head"; không có "Tài khoản" trong nhóm nhân sự (còn có ở nhóm quản trị); `/employees` xuất hiện 2 lần (nhóm nhân sự + nhóm quản trị, key trùng).
- `S` + nhân viên có `PT/MR` hoặc có phiếu: T1 + CÁ NHÂN → Nhiệm vụ đánh giá. SysAdmin KHÔNG có "Mục tiêu / Kế hoạch / Kết quả cá nhân / Dự án / Mentoring" trên sidebar dù là nhân viên.

### T12. Tổ hợp HRBP/Head + PM/TL/Mentor/Mentee
- Các cờ `PT/MR/ME` KHÔNG tạo nhóm PHỐI HỢP cho người có `people` (nhánh `else if` bị bỏ qua, `MainLayout.tsx:106`). Tác dụng duy nhất: `PT||MR` làm xuất hiện mục CÁ NHÂN → Nhiệm vụ đánh giá cho HRBP (Head đã luôn có). `ME` không có tác dụng nào với HRBP/Head.
- Mục Dự án/Mentoring có sẵn trong nhóm QUẢN LÝ NHÂN SỰ nhưng cùng route với bản dành nhân viên (xem mục 4: "cùng tên khác nội dung").

## 3. Phân loại menu: luôn hiện / có điều kiện / dùng chung

| Mục | Phân loại | Điều kiện cụ thể |
|---|---|---|
| Tổng quan `/` | Luôn hiện | mọi user đăng nhập |
| Nhân sự `/employees` (nhóm QUẢN LÝ NHÂN SỰ) | Có điều kiện | `H||D` |
| Nhân sự `/employees` (nhóm QUẢN TRỊ HỆ THỐNG) | Có điều kiện | `S` (mới) |
| Tài khoản `/accounts` (nhóm nhân sự) | Có điều kiện | `H && !D` (HRBP không phải Head) |
| Tài khoản & Phân quyền `/accounts` (nhóm quản trị) | Có điều kiện | `S` |
| (menu tài khoản) Tài khoản & Phân quyền | Có điều kiện | `(S||H||D) && !S` ⇒ `(H||D) && !S` (code: `workspaceAccess.accounts(caps) && !audit`, `MainLayout.tsx:217`) – HIỆN cho Head thuần và HRBP thuần |
| Dự án `/projects` (nhóm nhân sự) | Có điều kiện (dùng chung route) | `H||D` |
| Dự án `/projects` (nhóm phối hợp) | Có điều kiện | `!people && !S && PT` |
| Hướng dẫn (Mentoring) `/mentoring` (nhóm nhân sự) | Có điều kiện (dùng chung route) | `H||D` |
| Hướng dẫn (Mentoring) `/mentoring` (nhóm phối hợp) | Có điều kiện | `!people && !S && (MR||ME)` |
| Kỳ đánh giá `/cycles` | Có điều kiện (dùng chung HRBP/Head) | `H||D` |
| Ma trận 9-Box | Có điều kiện | `D` |
| Rà soát & phê duyệt | Có điều kiện | `D` |
| Báo cáo nhân tài / Phát triển & báo cáo `/reports` | Có điều kiện (cùng route, khác nhãn+nội dung) | `H||D` (nhãn theo `D`) |
| Nhiệm vụ đánh giá `/tasks` (CÔNG VIỆC CÁ NHÂN) | Luôn hiện cho `!people && !S` | – |
| Nhiệm vụ đánh giá `/tasks` (CÁ NHÂN) | Có điều kiện | `(people||S) && (D||tot>0||pend>0||PT||MR)` |
| Mục tiêu phát triển `/goals`, Kế hoạch phát triển `/plans`, Kết quả cá nhân `/my/results` | Có điều kiện | `!people && !S` (nhân viên thuần/PM/Mentor) – KHÔNG có cho HRBP/Head/SysAdmin |
| Nhật ký hệ thống `/audit-logs` | Có điều kiện | `S` |
| Hồ sơ cá nhân (menu tài khoản) | Luôn hiện | – |

Trùng `key` route trên cùng cây: `/accounts` (khi `S+H`), `/employees` (khi `S+H`, `S+D`, `S+H+D`), `/tasks` KHÔNG trùng (nhóm CÁ NHÂN và CÔNG VIỆC CÁ NHÂN loại trừ nhau).

## 4. Menu CÙNG TÊN nhưng khác nội dung theo role

| Mục / route | Role A | Role B | Khác biệt |
|---|---|---|---|
| Dự án `/projects` | HRBP/Head: `WorkspaceProjects` (canManage = HRBP; `showTechnicalLead = !Head`) – `ProjectsPage.tsx:30-32,104` | PM/TL: bản danh sách thường của `ProjectsPage` | Hai giao diện khác nhau trên cùng route; HRBP có tạo/đóng dự án, Head chỉ xem |
| Hướng dẫn (Mentoring) `/mentoring` | HRBP/Head: `MentoringPage` (quản lý phân công) | Mentor/Mentee: `MyMentoringPage` (tab "Nhân sự tôi hướng dẫn" / "Người hướng dẫn của tôi") | `MentoringHome.tsx:10` rẽ theo `people` |
| Báo cáo `/reports` | HRBP: `TalentReport` ("Báo cáo nhân tài") | Head: `HeadDevelopment` ("Phát triển & báo cáo") | `ReportsPage.tsx:25`; Head đổi nhãn menu |
| Kỳ đánh giá `/cycles` | HRBP: `canCreate` | Head: chỉ xem/phê duyệt | `CyclesPage.tsx:14,49` |
| Tài khoản `/accounts` | HRBP: chỉ xem danh sách (cột Thao tác trống) | Head: chỉ xem danh sách | SysAdmin: nút Cấp tài khoản + Phân quyền + Đặt lại mật khẩu | xem ACC-01 (BE `EmployeeService.cs:602,646,693` chỉ SysAdmin) |
| Tổng quan `/` | 4 biến thể: Console SysAdmin / HeadDashboard / HrbpDashboard / Dashboard cá nhân | | xem DSH.md |
| Kết quả cá nhân `/my/results`, Hồ sơ cá nhân `/employees/<tôi>`, Lịch sử `/my/history` | Cùng component `EmployeeTrackingView` cho chính mình | | Đều mở màn theo dõi năng lực của bản thân (chỉ khác tab mặc định: results/results/history) |

## 5. Quy tắc highlight (mục đang chọn)

Biến `active` (`MainLayout.tsx:205-213`) từ `/<section>`:
- `section='my'` → `/my/results` (kể cả `/my/history`: không có mục lịch sử nên sáng "Kết quả cá nhân").
- `D`: `/cycles/:id/nine-box` → mục Ma trận; `/results/...` hoặc `/cycles/:id/results` → mục Rà soát; `plans|mentoring|goals` → `/reports` ("Phát triển & báo cáo"). (Lưu ý `mentoring` được gộp trong `active` nhưng không có trong `activeKey` dùng để mở nhóm.)
- Không phải Head: `results` → `/cycles`.
- Còn lại: `/<section>` (ví dụ `/employees/xyz` → `/employees`, `/projects/xyz` → `/projects`, `/tasks/xyz` → `/tasks`, `/cycles/xyz/setup` → `/cycles`).
- `/employees/<id của chính mình>` mở từ menu tài khoản: HRBP/Head thấy "Nhân sự" sáng (nhóm QUẢN LÝ NHÂN SỰ); SysAdmin thấy "Nhân sự" sáng (nhóm QUẢN TRỊ HỆ THỐNG; mới); nhân viên thuần không có mục nào sáng.

## 6. Route KHÔNG nằm trên sidebar và cách truy cập

| Route | Cách truy cập thực tế trên UI |
|---|---|
| `/login` | Redirect khi chưa đăng nhập/đăng xuất; `/login` cũng hiện form bắt buộc đổi mật khẩu |
| `/employees/:id` | Click tên/biểu tượng "Xem chi tiết" ở danh sách `/employees` (HRBP/Head/SysAdmin; với SysAdmin, trừ hồ sơ của chính mình, trang mở ra lỗi 403 từ `…/tracking` – xem EMP-02); menu tài khoản → "Hồ sơ cá nhân" (mọi role); link tên người ở màn dự án (`ProjectDetailPage.tsx:350`, `HeadProjects.tsx:246`), báo cáo phát triển Head (`HeadDevelopment.tsx:144,150`). Mentor KHÔNG có link nào tới hồ sơ mentee dù BE cho phép |
| `/projects/:id` | Click dòng ở `/projects`; link tên dự án ở dashboard HRBP, hồ sơ nhân sự |
| `/mentoring/:id` | Click dòng/nút ở `/mentoring` (cả bản quản lý lẫn bản cá nhân) |
| `/goals/:id` | Click mục tiêu ở `/goals`, dashboard nhân viên, hồ sơ nhân sự (tab Phát triển cá nhân), mentoring |
| `/plans/:id` | Click từ `/plans`, hồ sơ (tab Phát triển cá nhân, "Xem IDP liên kết"), mentoring |
| `/tasks/:id`, `/tasks/participant/:participantId` | Click phiếu ở `/tasks`, dashboard nhân viên "Thực hiện" |
| `/cycles/:id/setup|progress|results|nine-box` | Từ `/cycles` (HRBP/Head); Head còn có sidebar trỏ `nine-box`/`results`; dashboard Head trỏ `results/nine-box`; dashboard HRBP trỏ `progress` |
| `/results/:id/review` | Từ màn kết quả kỳ (`/cycles/:id/results`) |
| `/my/history` | Chỉ nút "Xem lịch sử các kỳ" trong dashboard nhân viên (`DashboardPage.tsx:256`) |
| `/my/results` (HRBP/Head/SysAdmin) | Không có link (chỉ gõ URL); chúng dùng "Hồ sơ cá nhân" thay thế |
| `/goals`, `/plans` (HRBP/Head) | Không có trên sidebar; dashboard HRBP/Head có link "Nhân viên chưa có IDP" → `/plans`. Head: highlight gộp vào "Phát triển & báo cáo" |
| `/accounts` (Head, Head+HRBP) | Chỉ qua menu tài khoản "Tài khoản & Phân quyền" (xem danh sách chỉ đọc); dashboard SysAdmin có nút "Quản lý tài khoản" |
| `/audit-logs` | Sidebar (SysAdmin) và nút "Nhật ký hệ thống" trên dashboard SysAdmin |
| `/` (alias) và `*` | `*` chuyển về `/` |

## 7. Số liệu quan sát (API đang chạy, token từng tài khoản demo)

| Tài khoản | Mask | H | D | S | PT | MR | ME(*) | pend | tot | Tổ hợp sidebar |
|---|---|---|---|---|---|---|---|---|---|---|
| sysadmin | 9 | 0 | 0 | 1 | 0 | 0 | n/a | 0 | 0 | T1 |
| hrbp1, hrbp2 | 3 | 1 | 0 | 0 | 0 | 0 | n/a | 0 | 0 | T2 (không có mục tasks) |
| head1 | 5 | 0 | 1 | 0 | 0 | 1 | n/a | 0 | 14 | T3 |
| head2 | 5 | 0 | 1 | 0 | 0 | 0 | n/a | 0 | 7 | T3 |
| hoaian, thihuong | 1 | 0 | 0 | 0 | 0 | 0 | n/a | 0 | 3 | T5 |
| quangminh | 1 | 0 | 0 | 0 | 1 | 0 | n/a | 0 | 10 | T6 |
| ducanh, thanhcong, quochuy | 1 | 0 | 0 | 0 | 0 | 1 | n/a | 0 | 46/38/17 | T7 |
| quynhtrang, haidang, giaphuc | 1 | 0 | 0 | 0 | 1 | 1 | n/a | 0 | 39/45/16 | T9 |

(*) `isCurrentMentee` không có trong phản hồi API đang chạy (build cũ hơn source). Không tài khoản demo nào có H+D, S+H, S+D hoặc mask 11/13/15: các tổ hợp T4, T11 chỉ suy ra từ code [E]. `pend=0` cho mọi tài khoản (kỳ Q4/2026 đang `Draft`, không có kỳ `Open`), nên badge chưa hiển thị được trong dữ liệu hiện tại.
