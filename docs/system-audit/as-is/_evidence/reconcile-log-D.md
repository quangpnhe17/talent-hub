# Reconcile log – cụm D (02, 06 LUỒNG 2–6, 07 §8, 01, 08 checklist, evidence)

Đối chiếu lúc 09:40 15/12/2026 (snapshot `_evidence/code-snapshot-1.txt`). Chỉ sửa tài liệu. `git diff HEAD -- backend/src` rỗng (BE đã nằm trong HEAD); đọc trực tiếp `EmployeeService.cs`, `EmployeesController.cs`, `UsersController.cs`, `AuthService.cs:276-322`, `workspaceAccess.ts`, `MainLayout.tsx`, các bảng FE (EmployeeCell).

## Sự kiện code dùng để sửa
- Chỉ SysAdmin: tạo/sửa/vô hiệu/kích hoạt nhân sự (`EmployeeService.cs:367,414,460,552`), cấp tài khoản (`:602`), đổi role (`:646`), reset mật khẩu (`:693`). HRBP/Head: xem `/employees`, `/accounts`.
- `GET /employees/directory` (`:97`) và `/{id}` (`:147`) cho SysAdmin; `/tracking` (`:215-222`) không gồm SysAdmin (chỉ mình). Các nhánh kiểm "HRBP không cấp BUHead/SysAdmin", "HRBP không reset Head" (`:619-623,658,703-707`) còn nhưng không đạt tới.
- 106 endpoint, 29 `<Route>`: không đổi. `workspaceAccess` 4 khóa.

## Thay đổi theo file
| File | Thay đổi |
|---|---|
| 02_ROLE_INVENTORY | Thêm dòng đối chiếu; L1/L2 "ai gán" -> chỉ SysAdmin; "Cách gán" role (tạo TK, đổi role) -> chỉ SysAdmin + ghi chú nhánh chết; "người cuối" thêm `LAST_SYSADMIN_PROTECTED`, ghi chưa có bảo vệ vô hiệu SysAdmin cuối [E]; mô tả HRBP/BUHead/SysAdmin (bỏ CRUD nhân sự khỏi HRBP, bỏ đổi role/reset khỏi Head, SysAdmin có ghi nhân sự + chi tiết GET); Grade/Code/Skills do SysAdmin; bảng tổng hợp §7 SysAdmin/HRBP |
| 06 LUỒNG 2 | IDP-01 2 tab; form IDP không có "định hướng"; tiêu chí hạng mục không hiển thị lại ở IDP-02 |
| 06 LUỒNG 3 | Nguồn/popup PRJ-01.T1/T2/PRJ-03 (đường vào từ PRJ-01.T2 sang PRJ-03), bỏ cột Mã DA, tooltip lý do kết thúc |
| 06 LUỒNG 4 | MEN-01 = 2 tab + Drawer; điểm vào M1–M6 mới (menu "…", Drawer D1.T3, tab "Nhân sự chưa có Mentor"); MEN-02 -> MEN-03 |
| 06 LUỒNG 5 | **Viết lại**: mọi thao tác ghi nhân sự/tài khoản chỉ SysAdmin; HRBP/Head chỉ xem; hệ quả cho HRBP |
| 06 LUỒNG 6 | Thêm dòng HRBP/Head không thêm nhân sự/cấp TK; SysAdmin trùng key `/accounts`+`/employees` |
| 06 LUỒNG 1 | Chỉ sửa 1 câu (sidebar "Tài khoản" chỉ dựng khi `isHrbp && !isHead`; Head vào qua menu avatar); phần còn lại nhất quán với cụm C |
| 07 §8 | Tạo/vô hiệu/kích hoạt: HRBP -> SysAdmin (dòng code); thêm quyền tạo TK/đổi role/reset; không còn chỗ nào khác nói HRBP làm việc nhân sự/tài khoản |
| 01 | Dòng đối chiếu; 4 khóa `workspaceAccess`; bảng 4 nhóm (SysAdmin 3 mục quản trị + Tổng quan; HRBP/Head chỉ xem nhân sự/TK); module EMP/ACC/MEN; ghi chú tổ hợp role; đặc điểm #5 |
| 08 checklist | Kiểm 19 dòng; sửa 12 dòng (xem dưới); thêm đầy đủ 2 dòng "Thứ tự thông tin/tên nhân sự", "Kỳ đánh giá lặp từng dòng" kèm file:dòng; phần OBS theo module (trên) KHÔNG đụng |
| screens/TSK.md | Thêm **TSK-OBS-20** (cột "Kỳ đánh giá" lặp cùng giá trị ở TSK-01.T2, `MyTasksPage.tsx:219`) để dòng tổng hợp có mã OBS; lead cần sinh lại phần module của 08 (TSK: 17 -> 18 OBS) |
| _evidence/backend-endpoint-inventory | #41,#42,#43,#44–#51 và #40: quyền SysAdmin/HRBP/Head theo code mới |
| _evidence/data-model | Chỉ thêm dòng đối chiếu (không có dòng Authz; không migration mới) |

### 08 – dòng tổng hợp đã sửa
Dữ liệu ngoài phạm vi (+nhân sự/TK chỉ xem); Dùng chung UI quản lý (+`/employees`,`/accounts`); Menu thiếu logic (trùng key thêm `/employees`, Head chỉ qua menu avatar); Chức năng UI không làm được (bỏ "Head thấy icon Phân quyền" = ACC-OBS-8 lỗi thời; thêm ACC-OBS-3, EMP-OBS-27, MEN-OBS-19); BE có UI không (+route `/tasks/participant/:id`, `PeriodSwitcher`); Luồng thiếu hành động (TSK-OBS-8: không còn "im lặng"; HRBP/Head không tự thêm nhân sự); Mã nội bộ (audit 32% -> ≈10%, nhãn 18 -> 19); Tab trùng (+MEN-OBS-23); Số liệu không nhất quán (+MEN-OBS-3); Bộ lọc/bảng (viết lại: `PlansPage` đã dùng shared/list; Loại dự án chỉ lỗi ở PRJ-02; 7 điểm lệch còn lại); Mặc định kỳ (+TSK-OBS-2); Quyền xem hồ sơ (+EMP-OBS-27). Giữ nguyên: Trộn dữ liệu bản thân/người khác, Cưỡng chế chỉ ở FE, Trạng thái tính toán, IDP–Goals chồng chéo (+IDP-02-OBS-8).

## Chưa xác minh [E]
- API chạy là build cũ 08:08: nhánh `SYSADMIN_REQUIRED`, SysAdmin 200 ở `/employees/{id}` chỉ theo code.
- Không có tài khoản demo mang >=2 cờ đặc quyền (trùng key `/employees` S+H/S+D chỉ suy từ code).
- Ghi chú trong `screens/EMP.md:182` còn ghi "kỹ năng ... do HRBP nhập" (ngoài phạm vi D; đã sửa thành "SysAdmin nhập").
- `04_SCREEN_INVENTORY.md` (49 màn/42 tab/37 popup) không thuộc nhiệm vụ D; chưa kiểm số liệu sau khi MEN-01 thêm Drawer/2 tab, IDP-01 +2 tab, TSK-01.M1.
