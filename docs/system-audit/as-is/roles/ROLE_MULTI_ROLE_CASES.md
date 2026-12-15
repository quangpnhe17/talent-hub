# ROLE_MULTI_ROLE_CASES – Các tổ hợp vai trò thực tế (AS-IS)

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt). Đã rà các tham chiếu tới PRJ/MEN/GOL/IDP theo giao diện mới; cấu trúc tổ hợp vai trò không đổi (logic phân quyền BE/`MainLayout` không đổi). API đang chạy vẫn là build 08:08.

Ngày khảo sát: 15/12/2026. Đối chiếu code (FE `frontend/src/app/MainLayout.tsx`, `workspaceAccess.ts`; BE `AuthService.cs:276-309`, `MentoringService`, `GoalService`, `IdpService`, `EmployeeService`, `CycleService`) với API GET trên môi trường chạy và ảnh `screenshots/`.

Gắn nhãn bắt buộc:
- **[A]** đã quan sát qua tài khoản demo (UI hoặc API GET).
- **[E]** chỉ suy từ code (không có tài khoản/dữ liệu demo hoặc không chạy được vì cấm ghi).
- Khi cần: **[theo code]** (working tree) vs **[môi trường chạy]** (API build cũ: thiếu `isCurrentMentee`, thiếu `my-mentees`).

Nguyên tắc nền (05 §tổ hợp): quyền của tổ hợp = **hợp (OR)** quyền các thành phần, vì mỗi kiểm tra BE độc lập (`IsHrbp/IsHead` hoặc quan hệ dữ liệu theo ngày). Ngoại lệ là các rule "không tự …" theo `EmployeeId` (Head không tự calibrate/review/approve kết quả của mình; người tạo mục tiêu không tự xác nhận; evaluator ≠ participant). PM/TL/Mentor/Mentee **không** nằm trong `RolesMask`.

Số liệu chung [A]: `RolesMask` trong dữ liệu chỉ có 4 giá trị: **1** (55 người), **3** (HRBP: Phạm Minh Châu, Hồ Thảo Nguyên), **5** (BU Head: Trần Quốc Bảo, Lê Hoàng Nam), **9** (SysAdmin: Võ Thanh Bình). Không ai mang mask 7, 11, 13, 15 → các tổ hợp HRBP+Head, SysAdmin+HRBP/Head chỉ [E].

## 0. Bảng tổng hợp

| # | Tổ hợp | Tài khoản [A] | Sidebar (môi trường chạy) | Phiếu Q3/2026 (đã đóng): **điền** / **nhận** | Điểm lạ nổi bật |
|---|---|---|---|---|---|
| 1 | PM + Mentor (+Mentee) | `ducanh` (PM ERP đến 30/09), `quynhtrang` (PM hiện tại) | T7 / T9 | ducanh 17 / 3; quynhtrang 17 / 4 | cùng người chấm PM và Mentor cho cùng Mentee |
| 2 | Member + Mentor + Mentee | `quochuy` | T7 | 6 / 4 | không ảnh; Self Q3 `Expired` |
| 3 | TL + Member + PM đồng thời | `haidang` | T9 | 16 / 6 | Q4 xem trước 33 phiếu điền (nhiều nhất) |
| 4 | TL→Member giữa kỳ | `quangminh` (Member→TL), `thanhcong` (TL→Member) | T6 / T7 | quangminh 8 / 5; thanhcong 13 / 5 | phiếu theo đoạn ngày; sidebar thiếu Mentoring cho Mentee thuần |
| 5 | Mentor nhiều Mentee | `ducanh` 5, `quochuy` 5, `thanhcong`/`haidang`/`quynhtrang` 4 | – | Mentor: 5/5/3/3/4 | – |
| 6 | Vừa Mentor vừa Mentee | 14/15 Mentor | – | – | chuỗi Bảo→Đăng→Huy→Đức Anh→{…} |
| 7 | Head + Mentor | `head1` | T3 | 5 / 0 | vào MEN-01 chứ không MEN-02 |
| 8 | HRBP/Head + PM/Mentor/Mentee | (không có HRBP; head1 chỉ Head+Mentor) | – | – | không tạo nhóm PHỐI HỢP [E] |
| 9 | SysAdmin + HRBP | không có | – | – | [E] trùng key `/accounts`, `/employees` |
| 10 | Head + HRBP | không có | – | – | [E] |

Cách tính: "điền" = phiếu `EvaluatorId=tôi` (kể cả Self) trong `GET /assessment-tasks/my-grouped`; "nhận" = phiếu có `employeeId=tôi` trong `GET /assessment-tasks?cycleId=…` (token HRBP, đọc). Q4/2026 đang `Draft` → chỉ có **xem trước** `GET /cycles/{id}/preview`, chưa có phiếu thật.

---

## 1. PM + Mentor (ducanh, quynhtrang) [A]

**Dữ liệu**
- `ducanh` (Nguyễn Đức Anh, Senior): PM ERP 100% đến 30/09/2026 (đã kết thúc); từ 01/10 là **Member MFG 100%**. Mentor 5 người (Tâm, Dương, Hương, Tùng, Ngọc), Mentee của Huỳnh Quốc Huy.
- `quynhtrang` (Đỗ Quỳnh Trang, Senior): PM DOC 65% + MFG 35% (hiện tại). Mentor 4 người (Phương, Khôi, Phúc, Hòa), Mentee của Phạm Yến Nhi.

**Sidebar thật**: `ducanh` = Tổng quan + CÔNG VIỆC CÁ NHÂN (Nhiệm vụ đánh giá•, Mục tiêu, Kế hoạch, Kết quả cá nhân) + PHỐI HỢP (**chỉ** Hướng dẫn) vì `isCurrentPmOrTl=false` (PM đã hết hạn) – ảnh `screenshots/ducanh/mentoring.png`. `quynhtrang` = như trên + PHỐI HỢP có thêm **Dự án** (T9) – ảnh `screenshots/quynhtrang/mentoring__tab-nhan-su-toi-huong-dan.png`.

**Màn truy cập**: tất cả màn nhân viên (`/`, `/tasks`, `/goals`, `/plans`, `/my/results`, `/my/history`), `/projects` (dự án mình có assignment; ducanh vẫn thấy ERP và MFG qua `GET /projects` = 2 dù chỉ còn MFG đang chạy), `/mentoring` (MEN-02), `/mentoring/:id`, `/employees/:id` của Mentee. Không vào `/employees` (403), `/cycles`, `/reports` (ảnh `ducanh/employees.png`).

**Phiếu Q3 (điền)** [A]: ducanh 17 = PM×Member 9 + PM×TL 2 + Mentor 5 + Self 1 (đều Submitted); quynhtrang 17 = PM×Member 10 + PM×TL 2 + Mentor 4 + Self 1 (**Self Expired**). Q4 xem trước: ducanh 6 (Self 1 + Mentor 5; không còn phiếu PM vì hết PM từ 01/10), quynhtrang 24 (PM×Member 17, PM×TL 2, Mentor 4, Self 1).
**Phiếu nhận Q3**: ducanh 3 (Mentor từ Huy, Head×PM@ERP, Self); quynhtrang 4 (Mentor từ Yến Nhi, Head×PM@MFG, Head×PM@DOC, Self).

**Dữ liệu thấy**: tập hợp quyền PM (xem dự án + assignments, điền phiếu PM) và Mentor (hồ sơ/goal/IDP/kết quả đã công bố của Mentee). PM không có thêm quyền sửa dự án (HRBP).

**Xung đột / điểm lạ**
- [A] Cùng một người chấm **hai nguồn** cho cùng một nhân sự: Q3 ducanh→{Hương, Ngọc} `[Mentor + PM×Member]`; quynhtrang→{Phương `Mentor+PM×Member`, Phúc `Mentor+PM×TL`}. Hệ thống chỉ gắn `MultiSourceEvaluators`, **không loại / không giảm trọng số** (`ScoringCalculator.cs:416-424`, 02 §tổ hợp) – Performance (PM) và Potential (Mentor) của cùng Mentee cùng do một người quyết định.
- [A] Người vừa là PM của Mentee vừa là Mentor đọc IDP/mục tiêu của Mentee; PM không có vai trò trong quy trình mục tiêu (chỉ Mentor).
- [A] Sidebar: PM hết hạn nhưng Mentor còn → mục "Dự án" biến mất, dữ liệu dự án cũ vẫn gọi được qua URL (NAV-OBS-11).
- Self Q3 `Expired` (quynhtrang) – người vừa chấm 16 phiếu mà không nộp Self.

## 2. Member + Mentor + Mentee (quochuy) [A]

**Dữ liệu**: Huỳnh Quốc Huy (Senior, Kỹ sư Backend): Member BNK 100%; Mentor của 5 người (Thiện từ 04/05/2026, Phúc, Đức Anh, Yến Nhi, Xuân Vinh); Mentee của Bùi Hải Đăng. Không có tài khoản PM/TL.

**Sidebar thật** [môi trường chạy]: T7 (PHỐI HỢP chỉ có Hướng dẫn; có nhờ `isCurrentMentor`). [theo code]: giống (một mục Mentoring duy nhất; Mentee không nhân đôi). **Không có ảnh** `screenshots/quochuy/` (chưa crawl) – quan sát qua API.

**Màn truy cập**
- MEN-02: [theo code] 2 tab "Nhân sự tôi hướng dẫn" (mặc định) + "Người hướng dẫn của tôi" → khung tab hiện vì `tabs.length>1`. [môi trường chạy] chỉ tab Mentor (thiếu `isCurrentMentee`) và bảng lỗi 404 (`my-mentees`) [A] (tương tự ảnh `haidang/mentoring.png`).
- MEN-03: mở phân công mình là **Mentor** (vd Đức Anh `d487f742`): `canViewFeedbacks=true`, `canWriteFeedback=true`, có form phản hồi; mở phân công mình là **Mentee** (`84fef5a2`, Đăng→Huy): `view=true`, `write=false` [A].
- Hồ sơ: `GET /employees/{Đức Anh}` 200 (Mentee của mình), `GET /employees/{Đăng}` 403 (Mentor của mình), `GET /employees/{Lê Thị Hương}` 403 (Mentee của Đức Anh, cấp 2) [A].
- `/goals`: 5 mục tiêu (1 của mình + 4 của Mentee); `/plans`: 6 IDP; `eligible-results` 9 kết quả [A].

**Phiếu**: Q3 điền 6 = Mentor 5 (Submitted) + Self 1 (**Expired**); nhận 4 = Mentor 1 + PM×Member@BNK 1 + TL×Member@BNK 1 + Self 1. Q4 xem trước: điền 6; nhận 5 (Mentor 1, PM×Member 1, TL×Member 2, Self 1) [A].

**Xung đột / điểm lạ**: Mentor Đăng (Potential của Huy) đồng thời là TL của Huy trong BNK (`haidang` Q3 nhóm `Huỳnh Quốc Huy [Mentor + TL×Member]`) – người chấm Potential và Performance cho cùng một người [A]. Self Q3 Expired.

## 3. TL + Member + PM đồng thời (haidang) [A]

**Dữ liệu** (tracking, HRBP đọc): Bùi Hải Đăng (Lead, Kiến trúc sư tích hợp), phân bổ hiện tại 100%:
- DEV8-BNK **TL** 40% (từ 23/11/2026; trước đó TL 65% từ 05/01 đến 22/11, đã kết thúc);
- DEV8-DAT **PM** 25% (từ 23/11/2026);
- DEV8-ERP **Member** 35% (từ 01/01).
Mentor của 4 người (Mai từ 05/10/2026, Công, Huy, Toàn); Mentee của Trần Quốc Bảo (head1).

**Sidebar thật**: T9 – PHỐI HỢP có Dự án + Hướng dẫn (`isCurrentMentor`, `isCurrentPmOrTl`); ảnh `screenshots/haidang/mentoring.png`. `GET /projects` = 3 (BNK, DAT, ERP).

**Màn truy cập**: như mục 1 (+ `/projects/:id` của cả 3 dự án vì đều có assignment, tab "Phân bổ nhân sự" xem được allocation của cả nhóm – PRJ.md); MEN-02 (bảng Mentee, lỗi 404 trên môi trường chạy); `/tasks` nhiều tab.

**Phiếu**
- Q3 điền 16 = TL×Member 12 + Mentor 3 + Self 1 (**Self Expired**). Q3 nhận 6 = Mentor 1 + PM×Member@ERP 1 + TL×Member@ERP 2 + PM×TL@BNK 1 + Self 1 (một người nhận phiếu theo **từng đoạn vai trò/dự án**).
- Q4 xem trước: điền **33** (TL×Member 26, Mentor 4, PM×TL 1, PM×Member 1, Self 1) – nhiều nhất hệ thống; nhận 7 (Mentor 1, Head×PM 1, PM×TL 2, PM×Member 1, TL×Member 1, Self 1) [A].
- Ba vai trò dự án (TL, PM, Member) → ba nhóm phiếu khác nhau cho cùng participant, mỗi assignment giao kỳ là một segment riêng (key theo dự án/vai trò/ngày/%).

**Xung đột / điểm lạ**
- [A] Chuyển vai TL 65%→40% và thêm PM DAT 25% ngày 23/11 (nằm trong Q4) → Q4 đoạn TL BNK tách 2 phần (02 §5, 06 §5.2).
- [A] Cùng người vừa TL của Huy vừa Mentor của Huy (nhóm đa nguồn) – xem mục 2.
- [A] Head×PM@DAT do **head2** (Head phụ trách DAT) chấm, không phải head1 (Mentor của Đăng): hai Head khác nhau cho hai quan hệ; không trùng người.
- [E] Q4 sau khi mở kỳ: nếu thay PM/TL/Mentor giữa kỳ thì **không sinh lại phiếu** (chỉ `retroactiveCycleWarning`; HRBP chỉ thay người) (`ProjectService.cs:990-1004`; `CycleService.cs:1121-1153`).

## 4. TL → Member chuyển giữa kỳ (quangminh, thanhcong) [A]

**Dữ liệu**
- `quangminh` (Trần Quang Minh, Middle): **Member ERP 100% (01/01–16/08/2026)** → **TL ERP 100% từ 17/08/2026**. Mentee của Vũ Thành Công; không là Mentor.
- `thanhcong` (Vũ Thành Công, Lead): **TL ERP 100% (01/01–16/08)** → **Member DOC 100% từ 17/08**. Mentor 4 người (Tín từ 14/09/2026, Minh, An, Đức); Mentee của Bùi Hải Đăng. Hai người **đổi chỗ** vị trí TL ERP đúng ngày 17/08.

**Sidebar thật**
- `quangminh`: PHỐI HỢP chỉ **Dự án** (T6) trên môi trường chạy; ảnh `screenshots/quangminh/mentoring.png` (đã xem): `/mentoring` hiện "Bạn chưa được phân công hướng dẫn nhân sự nào và chưa có người hướng dẫn" dù Công đang là Mentor của anh (thiếu `isCurrentMentee`) – [theo code] sidebar có thêm Hướng dẫn [E].
- `thanhcong`: T7 (Hướng dẫn, **không** có Dự án vì `isCurrentPmOrTl=false`; Q3 vẫn điền 9 phiếu TL×Member) – ảnh `screenshots/thanhcong/tasks.png`.

**Phiếu Q3** [A]
- quangminh: điền 8 (TL×Member 7 + Self 1, đều Submitted); nhận 5 = PM×Member@ERP 1 + TL×Member@ERP 1 + PM×TL@ERP 1 + Mentor 1 + Self 1. Tức là cùng participant nhận phiếu cho **hai đoạn**: Member (01/07–16/08) và TL (17/08–30/09) – khớp mô tả TSK.md:100 (ducanh chấm Minh 2 tab: PM→Member 47 ngày, PM→TL 45 ngày).
- thanhcong: điền 13 (TL×Member 9 + Mentor 3 + Self 1); nhận 5 = Mentor 1 + TL×Member@DOC 1 + PM×Member@DOC 1 + PM×TL@ERP 1 + Self 1. Q4 xem trước: điền 5 (Self + Mentor 4), **không còn phiếu TL**.

**Màn truy cập**: như nhân viên; thanhcong vẫn thấy dự án cũ qua `GET /projects` = 2 (DOC, ERP); quangminh `GET /projects` = 1 (ERP). Mentor Công xem hồ sơ Minh (200) – chuỗi Mentor/PM/TL: Công là Mentor của Minh và trước 17/08 là **TL trực tiếp** của Minh; sau 17/08 Minh trở thành TL (cấp trên theo vai trò dự án) của chính Mentor của mình.

**Điểm lạ**
- [A] Hai người đổi vai trò dự án ngay ngày 17/08, vẫn là Mentor/Mentee của nhau suốt kỳ (Mentor Công – Mentee Minh) → Mentor chấm Potential cho người đang là TL của mình.
- [A] `thanhcong` Mentor Tín từ 14/09 nhưng Q3 chỉ có 3 phiếu Mentor (không có Tín) – lý do chưa xác minh [E].
- [E] Mentor không thể xem "phiếu PM×TL" về chính mình; chỉ HRBP/Head xem được.

## 5. Mentor nhiều Mentee [A]

Tham chiếu chi tiết: `ROLE_MENTOR.md` mục 8.2.
- Sức chứa & số lượng hiện tại: ducanh 5/5, quochuy 5/5, thanhcong 4/4, haidang 4/4, quynhtrang 4/4, head1 1/3 (15 Mentor, 13 có ≥2 Mentee).
- Sidebar không đổi (một mục Mentoring). MEN-02.T1 một dòng/Mentee; mỗi Mentee một trang MEN-03; 1 phiếu Mentor/Mentee/kỳ (Q3: ducanh 5, quochuy 5, thanhcong 3, haidang 3, quynhtrang 4).
- Tổng hợp trên `/goals` (tab "Mục tiêu được giao") và `/plans` (tab "Kế hoạch của nhân sự", mặc định với Mentor). Ví dụ ducanh: 5 Mentee nhưng `GET /goals` chỉ 2 mục tiêu (1 mình, 1 Hương); `eligible-results` 11.
- Không có nhóm/so sánh giữa các Mentee.

## 6. Vừa Mentor vừa Mentee [A]

- 14/15 Mentor đồng thời là Mentee. Chuỗi thực: Trần Quốc Bảo → Bùi Hải Đăng → {Huỳnh Quốc Huy, Vũ Thành Công, Võ Quỳnh Mai, Lê Hữu Toàn}; Huy → {Đức Anh, Thiện, Phúc, Yến Nhi, Xuân Vinh}; Đức Anh → {Tâm, Dương, Hương, Tùng, Ngọc}; Công → {Minh, An, Đức, Tín}.
- Cấm vòng khép kín (`MENTORING_CYCLE_DETECTED`), chỉ 1 Mentor mỗi lúc (`MENTEE_OVERLAP`).
- Quyền theo **hướng**: là Mentor của X → xem hồ sơ/goal/IDP/kết quả X, ghi phản hồi, chấm Potential; là Mentee của Y → không xem hồ sơ Y (403), không ghi phản hồi (`write=false`), xác nhận/kích hoạt mục tiêu/IDP của mình. Mentor của Mentor **không** xem được Mentee cấp hai (quochuy→Hương 403) [A].
- Giao diện [theo code]: MEN-02 hai tab (thanh tab chỉ vẽ khi có ≥ 2 tab), mặc định "Nhân sự tôi hướng dẫn"; không có chỉ báo số việc ở tab còn lại (MEN-OBS-16). [môi trường chạy]: chỉ tab Mentor.
- Ví dụ `haidang`: Mentor 4 người + Mentee của head1: IDP list 3 (1 của mình Active, 2 của Mentee: Công, Huy); goals 3 (Đăng do Bảo tạo; Công và Huy do Đăng tạo) [A].

## 7. Head + Mentor (head1) [A]

- Trần Quốc Bảo, mask 5, Mentor của Bùi Hải Đăng (`maxMentees=3`, 1/3), **không có Mentor** (chưa là Mentee).
- Sidebar [A] (ảnh `screenshots/head1/mentoring.png`): T3 – QUẢN LÝ NHÂN SỰ (Nhân sự, Dự án, Hướng dẫn), ĐÁNH GIÁ NHÂN TÀI (Kỳ đánh giá, Ma trận 9-Box, Rà soát & phê duyệt), PHÁT TRIỂN (Phát triển & báo cáo), CÁ NHÂN (Nhiệm vụ đánh giá•). **Không** nhóm PHỐI HỢP, **không** Mục tiêu/Kế hoạch/Kết quả cá nhân. Ở `/mentoring` mục sáng là "Phát triển & báo cáo", breadcrumb "Phối hợp > Hướng dẫn (Mentoring)" (NAV-OBS-4).
- Màn Mentoring: MEN-01 (quản lý, chỉ xem với Head; tab "Mentor (N)" / "Nhân sự chưa có Mentor"), không phải MEN-02 (`MentoringHome.tsx:10`). Mentee của mình: bấm "Xem chi tiết" ở dòng của mình trong bảng Mentor (tab "Mentor") → Drawer (tab "Mentee đang hướng dẫn"/"Lịch sử phân công") → "Xem chi tiết" → MEN-03. API: `canWriteFeedback=true` (assignment `0bad478d`) [A] → vẫn có form phản hồi.
- Dữ liệu: Head thấy **toàn tổ chức** (22 mục tiêu, 30 IDP, 51 phân công, 8 dự án); riêng Mentor-only quyền ghi cho Đăng (tạo mục tiêu, IDP – `eligible-results` 2: Q1, Q3). Muốn tạo mục tiêu/IDP phải gõ `/goals`, `/plans` (không có menu) [E cho giao diện].
- Phiếu: Q3 điền 5 = Head×PM 4 + Mentor 1; **không có Self** (Head không phải participant); nhận 0. Q4 xem trước: điền 3 (Head×PM 2 + Mentor 1).
- Điểm lạ: [E] Head vừa chấm Potential (Mentor) cho Đăng vừa là người rà soát/phê duyệt kết quả (Head không tự review chính mình nhưng được review Mentee của mình). Head×PM của Đăng ở Q4 do **head2** chấm (DAT thuộc head2) nên không trùng với Mentor.

## 8. HRBP / Head + PM / Mentor / Mentee – sidebar không tạo nhóm "Phối hợp"

**Code (`MainLayout.tsx:73-137`)**: nhóm CÔNG VIỆC CÁ NHÂN + PHỐI HỢP chỉ dựng ở nhánh `else if (!audit)` của `if (people)`; HRBP/Head (people) **không bao giờ** có PHỐI HỢP. Tác dụng của các cờ:
- `isCurrentPmOrTl || isCurrentMentor` → làm hiện nhóm **CÁ NHÂN → Nhiệm vụ đánh giá** cho HRBP (Head luôn có).
- `isCurrentMentee` → không có tác dụng gì cho HRBP/Head.
- "Dự án" và "Hướng dẫn (Mentoring)" có sẵn trong QUẢN LÝ NHÂN SỰ nhưng là **cùng route khác nội dung**: `/projects` → `WorkspaceProjects` (không phải "Dự án của tôi"), `/mentoring` → MEN-01.
- Không có `/goals`, `/plans`, `/my/results` trên sidebar; HRBP/Head chỉ vào bằng URL hoặc "Hồ sơ cá nhân".

**Quan sát [A] duy nhất**: head1 (Head + Mentor) – mục 7. **HRBP + Mentor/PM/Mentee và Head + PM/Mentee: không có tài khoản/dữ liệu → [E]**: hrbp1/hrbp2 `isCurrentMentor=false`, `isCurrentPmOrTl=false`, `totalTasksCount=0`, nên mục "Nhiệm vụ đánh giá" cũng không hiện cho HRBP (NAV-OBS-10).

Phiếu phát sinh cho HRBP/Head có vai trò khác [E, theo 02]: HRBP **không** là evaluator mặc định, chỉ khi được gán làm PM/TL/Mentor (là Employee). Head có phiếu Head×PM và Mentor; không có Self (head1 quan sát [A]).

Xung đột [E]: người vừa HRBP vừa Mentor/PM nhìn dữ liệu toàn tổ chức, nhưng khi tạo mục tiêu cho người khác BE chỉ chấp nhận chủ hoặc Mentor hiện tại (`GOAL_CREATE_FORBIDDEN` với HRBP/Head không là Mentor).

## 9. SysAdmin + HRBP, và SysAdmin thuần

- **SysAdmin thuần** `sysadmin` (Võ Thanh Bình, mask 9, Employee+SysAdmin) [A]: Dashboard "Bảng điều khiển Quản trị hệ thống"; sidebar (ảnh `screenshots/sysadmin/dashboard.png`, đã xem) QUẢN TRỊ HỆ THỐNG: Tài khoản & Phân quyền, Nhật ký hệ thống; không có Nhiệm vụ/Mục tiêu/Mentoring dù là Employee. Mã hiện tại (`MainLayout.tsx:138-148`) đã thêm "Nhân sự" vào nhóm này → ảnh crawl cũ chưa có mục đó [drift FE]. BE: `GET /employees` 200, `/employees/{id}` 403 (người khác), `/projects|goals|mentor-assignments` 200 rỗng.
- **SysAdmin + HRBP (mask 11)** [E]: sidebar = nhóm QUẢN LÝ NHÂN SỰ (có "Tài khoản" vì `isHrbp && !isHead`) + ĐÁNH GIÁ NHÂN TÀI (Kỳ đánh giá) + PHÁT TRIỂN (Báo cáo nhân tài) + CÁ NHÂN (nếu điều kiện) + QUẢN TRỊ HỆ THỐNG (Nhân sự, Tài khoản & Phân quyền, Nhật ký). **Trùng key** `/accounts` và `/employees` (menu antd cùng key) – 02/sidebar-by-role T11 (ghi nhận `/accounts` trùng); mã hiện tại còn thêm trùng `/employees`. Dashboard = HRBP; nhãn "HRBP"; menu tài khoản không có "Tài khoản & Phân quyền" (vì `audit`).
- **SysAdmin + Head (13)**, **SysAdmin + HRBP + Head (15)** [E]: như Head + nhóm QUẢN TRỊ; Dashboard Head; nhãn "BU Head".
- Quyền BE [E]: `GET /employees/{id}` chỉ cho HRBP/Head/chính chủ/Mentor hiện tại (`EmployeeService.cs:143-158`, không có nhánh SysAdmin). SysAdmin thuần bị 403 [A]; khi kiêm HRBP hoặc Head thì `canAccess` đúng → xem được hồ sơ toàn tổ chức (suy từ code).

## 10. Head + HRBP (mask 7) [E]

- Sidebar giống Head (T3): không có "Tài khoản" trong QUẢN LÝ NHÂN SỰ (`isHrbp && !isHead` sai) – chỉ qua menu tài khoản "Tài khoản & Phân quyền". Nhãn "BU Head", Dashboard Head (không thấy HrbpDashboard).
- Quyền nội dung là **hợp**: `EmployeesPage` coi `canManage` (thêm/sửa/vô hiệu), `CyclesPage` `canCreate`, `ProjectsPage` `canManage`, MEN-01 có đủ nút HRBP (Đăng ký Mentor, Phân công, Đổi, Kết thúc) – vì kiểm tra FE/BE độc lập.
- Quyền kiêm nhiệm có thể xung đột: HRBP tạo/mở/công bố kỳ + Head hiệu chỉnh/duyệt → một người nắm cả hai phía (không có rule tách).
- Không thể xác minh: không có tài khoản mask 7 trong dữ liệu.

---

## 11. Quan sát UI/UX (mã OBS)

Tham chiếu có sẵn: NAV-OBS-1, 4, 9, 10, 11; MEN-OBS-1, 11, 16; DSH-OBS-19, 23; TSK; EMP-OBS-14.
Mới:
- **RMX-OBS-1** [A]: Mentee của người khác nhưng còn là TL (quangminh) / Mentor+TL+PM (haidang, quochuy): trên môi trường chạy `isCurrentMentee` thiếu → tab Mentee không bao giờ hiện; quangminh thấy câu "chưa có người hướng dẫn" dù Công đang hướng dẫn.
- **RMX-OBS-2** [A]: Nhóm phiếu đa nguồn cùng một evaluator (Mentor+PM, Mentor+TL) tồn tại ở 4 người trong dữ liệu Q3 (ducanh 2, quynhtrang 2, haidang 1, thanhcong 2 nhóm) nhưng UI Task chỉ gộp nhãn vai trò, không cảnh báo "bạn chấm cùng người ở hai trục".
- **RMX-OBS-3** [A]: PM hết hạn (ducanh, 30/09) mất menu "Dự án" nhưng còn phiếu PM Q3 trong `/tasks` – không có đường từ phiếu về dự án trong sidebar.
- **RMX-OBS-4** [A]: Self Q3 `Expired` ở ba người có nhiều vai trò nhất (haidang, quochuy, quynhtrang) – khối lượng phiếu chấm người khác cao nhưng Self chưa nộp (23/24 phiếu Expired toàn hệ thống là Self).
- **RMX-OBS-5** [A]: Mặc định kỳ ở `/tasks` là Q4 (đang Draft, 0 phiếu) trong khi dữ liệu thật ở Q3 – người nhiều vai trò thấy "Nhân sự cần đánh giá (0)" ngay lần mở đầu (ảnh `thanhcong/tasks.png`).
- **RMX-OBS-6** [A]: Chấm xanh trên "Nhiệm vụ đánh giá" cả khi `pendingTasksCount=0` (ducanh, thihuong, thanhcong, head1).
- **RMX-OBS-7** [E]: Tổ hợp HRBP/Head + vai trò khác không có phối hợp riêng; trùng key menu cho `S+H`.
- **RMX-OBS-8** [A]: Ảnh `sysadmin/dashboard.png` thiếu mục "Nhân sự" mà code hiện tại có trong QUẢN TRỊ HỆ THỐNG → tài liệu `sidebar-by-role.md` (T1) cần đối chiếu lại.

## 12. Chưa xác minh

1. Tổ hợp HRBP+Head, SysAdmin+HRBP/Head, HRBP/Head + PM/TL/Mentor/Mentee: không có tài khoản demo → toàn bộ [E] suy từ code (`MainLayout.tsx`, `DashboardPage.tsx`).
2. `quochuy` không có ảnh; sidebar và màn của `quochuy` suy từ API + code (cùng tổ hợp T7 như ducanh/thanhcong, đã xem ảnh các tài khoản tương đương).
3. Giao diện sau khi bản BE mới (có `isCurrentMentee`, `my-mentees`) chạy: sidebar quangminh/thihuong, tab thứ hai của quochuy/haidang – chưa quan sát.
4. Điền/nộp phiếu thật, nút tạo mục tiêu/IDP, thao tác ghi: cấm ghi; không có kỳ `Open`.
5. Lý do thiếu phiếu Mentor Q3 cho Mentee bắt đầu muộn (Tín từ 14/09; Tâm từ 15/06 ở Q2) – chưa xác minh.
6. Mối quan hệ chính xác giữa việc Head chấm Mentor Potential và quy trình rà soát/duyệt kết quả của chính Mentee (ràng buộc "không tự review" chỉ theo chính chủ) – suy từ code [E].
