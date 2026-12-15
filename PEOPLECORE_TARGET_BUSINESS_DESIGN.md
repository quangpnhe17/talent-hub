# PEOPLECORE – THIẾT KẾ NGHIỆP VỤ TO-BE

**Ngày:** 15/12/2026  
**Phiên bản:** 2 (đã review lần cuối, chỉnh theo 11 điểm phản hồi; xem Mục 1B)  
**Căn cứ:** `PEOPLECORE_ROLE_SCREEN_BUSINESS_AUDIT.md` v2 + 13 quyết định D1–D13 đã được thống nhất.  
**Trạng thái:** Bản thiết kế để review và chốt lần cuối. **Chưa implement, chưa sửa code, chưa migration, chưa đổi database.**  
**Nguyên tắc thiết kế:** tận dụng tối đa màn hình, component, API và mô hình dữ liệu hiện có; chỉ thêm khi nghiệp vụ không thể đáp ứng bằng cái sẵn có.

Đường dẫn: FE = `frontend/src`, BE = `backend/src/TalentHub.API`. Tên route mới là **đề xuất**, có thể đổi khi implement.

## Nhãn

| Nhãn | Ý nghĩa |
|---|---|
| **[XN]** | Đã xác nhận bằng đọc code (có `file:dòng`). |
| **[TB]** | Thiết kế TO-BE (đề xuất, chờ chốt). |
| **[MĐ]** | Giả định mặc định do tài liệu tự đặt ra khi D1–D13 chưa nói rõ; liệt kê ở Mục 13 để người dùng xác nhận. |
| **[?]** | Chưa xác minh. |

---

## 0. Quyết định đã chốt và cách áp dụng

| ID | Quyết định | Áp dụng trong thiết kế |
|---|---|---|
| D1 | Head quản lý toàn Dev8, không nhiều BU | Giữ phạm vi toàn tổ chức cho Head. `ProjectHeadAssignment` chỉ dùng để sinh phiếu Head→PM; không dùng để giới hạn dữ liệu. Ghi rõ trong tài liệu và subtitle UI. |
| D2 | SysAdmin chỉ quản trị hành chính/tài khoản/phân quyền/nhật ký; không xem điểm của người khác | Bỏ cột điểm khỏi danh sách; màn hồ sơ hành chính riêng; chặn dữ liệu đánh giá ở `GetById`. |
| D3 | Cộng dồn không gian theo vai trò và trách nhiệm thực tế | Sidebar và dashboard được **ghép từ các khối theo cờ năng lực** (Mục 2), không còn `if/else if` loại trừ. |
| D4 | Bỏ quản lý tài khoản khỏi HRBP/Head | Bỏ menu/route `/accounts` cho HRBP/Head, `GET /users` chỉ SysAdmin; hiển thị trạng thái tài khoản trong hồ sơ nhân sự. |
| D5 | Head xem chi tiết để rà soát/duyệt; HRBP xem dữ liệu tổng hợp; người được đánh giá (kể cả HRBP/Head) không xem kết quả của mình trước công bố | Ma trận quyền xem kết quả mới (Mục 6). |
| D6 | HRBP có giám sát phát triển nhân sự | Màn **Theo dõi phát triển** dùng chung HRBP/Head. |
| D7 | Gộp Mentoring của Head vào Theo dõi phát triển | Head bỏ menu Mentoring; Mentoring quản lý là một tab của Theo dõi phát triển. |
| D8 | Giới hạn dữ liệu dự án theo trách nhiệm PM/TL/Member | Dữ liệu chi tiết dự án được che theo quan hệ của người xem (Mục 5.D). |
| D9 | Hoãn khóa tài khoản độc lập | Không thiết kế. |
| D10 | Giữ mô hình TL đánh giá theo dự án + thời gian | Không thêm mô hình nhóm. |
| D11 | Mentor cũ chỉ xem lịch sử trong thời gian mình phụ trách | Cửa sổ thời gian theo `MentorAssignment` (Mục 5.E, 6). |
| D12 | Đề xuất luồng yêu cầu điều chỉnh IDP; chưa mở rộng buổi hướng dẫn / đánh giá Mentor | Mục 7.4. Chỉ phạm vi IDP. |
| D13 | Không xóa endpoint/code cũ | "Loại bỏ" trong tài liệu = **ẩn khỏi UI**, không xóa. |

---

## 1. Kiểm chứng các điểm chưa chốt trong audit v2

Đã đọc lại code để đóng các điểm `[?]` của v2 và để chỉnh các nhận định chưa chính xác.

| # | Điểm | Kết quả kiểm chứng | Hệ quả thiết kế |
|---|---|---|---|
| V1 | Backend có ép "tiến độ 100% + ≥1 minh chứng" khi gửi nghiệm thu mục tiêu không? | **Có.** `GoalService.RequestReviewAsync:462-469` ép `Progress == 100` và `EVIDENCE_REQUIRED`; còn yêu cầu có Mentor hiện tại (`:471-473`). | Không phải rủi ro. Bỏ khỏi danh sách chưa xác minh. |
| V2 | Phê duyệt toàn kỳ khi kết quả của Head nằm trong kỳ | `ApproveCycleAsync:428-452` yêu cầu **mọi** participant Eligible có kết quả `Approved`; Head không tự duyệt kết quả của mình (`:385`). `OpenCycle` chỉ chặn trường hợp **đúng 1 Head** active và nằm trong kỳ (`CycleService.cs:491-500`, `SOLE_HEAD_INCLUDED`). | Với ≥2 Head, các Head duyệt chéo nhau là hợp lệ. Với 1 Head, Head phải bị loại khỏi kỳ. Không cần sửa; cần test (TC-H1..H3). |
| V3 | Head không có dự án có luôn "thiếu dữ liệu"? | Điều kiện Performance: tham gia dự án ≥30% ngày và độ phủ ≥70% (`ScoringCalculator.cs:380-398`); Potential cần nguồn Mentor ≥70% (`:403-413`). Phiếu Performance chỉ phát sinh từ `ProjectAssignment` (PM/TL/Member). Head chỉ có phiếu Head→PM khi **là người được gán Head dự án** (`CycleService.cs:1519-1547`). | Head không tham gia dự án và không có Mentor sẽ ra "Thiếu dữ liệu". Đây là hành vi hợp lệ, không phải lỗi; cần hiển thị rõ lý do và mô tả trong tiêu chí kiểm thử. |
| V4 | `GetTrackingAsync` có cho SysAdmin? | Không. Chỉ HRBP/Head/bản thân/Mentor hiện tại (`EmployeeService.cs:215-227`). | Phù hợp D2. Chỉ FE cần điều hướng SysAdmin sang màn hồ sơ. |
| V5 | Danh sách nhân sự: Head/HRBP thấy điểm của chính mình? (v2 mục 3 danh sách) | Danh sách (`ListHeadDirectoryAsync:97-124`) chỉ lấy kết quả **Published/Closed**, nên điểm của chính mình hiển thị sau công bố là **đúng D5**. | Hạ mức: **không phải lỗi** với Head/HRBP. Chỉ SysAdmin thấy điểm là sai (D2). |
| V6 | `GetByIdAsync` trả kết quả cho SysAdmin/Mentor (v2 6.8) | Mentor: kết quả đã công bố của Mentee, phù hợp quyền Mentor. SysAdmin: vi phạm D2. | Chỉ che dữ liệu đánh giá khi người gọi là SysAdmin (không phải Mentor). |
| V7 | Đường rò điểm của chính Head/HRBP (v2 6.1–6.3) | Còn nguyên: `ResultService.cs:133,237` (summary chỉ cắt điểm khi `!Head && !HRBP`); danh sách/9-Box vẫn gồm dòng của chính mình trong Reviewing/Approved. | Vi phạm D5, cần sửa (BE-1). |
| V8 | HRBP xem breakdown nội bộ (v2 6.10) | `ResultService.cs:133,195-210`: HRBP cùng `canViewPrivate`, thấy calibration và breakdown từng nguồn trong kỳ Reviewing. | Vi phạm D5 ("HRBP xem tổng hợp"), cần sửa (BE-2). |
| V9 | `/users` mở cho HRBP/Head | `EmployeeService.ListUsersAsync:579`. | Vi phạm D4, cần thu hẹp (BE-6). |
| V10 | Mentor cũ đọc dữ liệu hiện tại | `MentoringService.GetByIdAsync:118-121`: `isParticipant` không kiểm tra hiệu lực; DTO trả mục tiêu/IDP/kết quả **hiện tại**. | Cần cửa sổ thời gian theo D11 (BE-8). |
| V11 | Head vào được `PlansPage`/`GoalsPage` dạng "tất cả" | `IdpService.ListAsync:64-72`, `GoalService.ListAsync:49-57`: HRBP/Head nhận toàn bộ; không có tham số phạm vi. | Thêm tham số `scope` (BE-9) để tách "của tôi" khỏi "giám sát". |
| V12 | `isCurrentPmOrTl` ngay cả khi dự án đã đóng | `AuthService.cs:287-291`: không lọc `Project.Status`. | **Đề xuất cải thiện, không bắt buộc.** Thêm cờ `hasProjectAssignment` (BE-11); lọc dự án Active nếu muốn chính xác hơn. |
| V13 | Waive không chặn phiếu Self | `CycleService.cs:1168-1175` không có kiểm tra Self; Replace có (`:1103`). UI ẩn nút. | **Cải thiện nhỏ** (BE-13), không bắt buộc. |
| V14 | `my-cycles` trả kỳ Draft cho mọi người | `CycleService.cs:793`. | **Quan sát**, mức thấp; đề xuất lọc (BE-18), không bắt buộc. |
| V15 | `CyclesPage` search client-side sai tổng | `HeadCycles.tsx:56-58`. | Lỗi UI nhỏ, gộp vào FE-12. |
| V16 | Thay đổi phân công giữa kỳ | `ProjectService.cs:1003`: phiếu/snapshot của kỳ đang mở **không tự sinh lại**, chỉ cảnh báo. | Giữ nguyên (D10). Ghi vào trường hợp kiểm thử (T-series). Không đề xuất sinh lại tự động. |

**Những điều v2 nêu nhưng không xem là lỗi bắt buộc** (giữ ở mức cải thiện tùy chọn, không đưa vào phạm vi bắt buộc): tên nhãn tab "Performance" trùng nhau trong form (chỉ khó đọc), `GoalsPage` đếm tab theo trang (UX), `GET /my-cycles` lộ kỳ Draft, nút "Yêu cầu bổ sung" bị vô hiệu hóa (có thể giữ nguyên và ẩn), trần 100 bản ghi của `PlansPage`.

### Kiểm chứng bổ sung ở lượt review cuối

| # | Điểm | Kết quả | Hệ quả |
|---|---|---|---|
| V17 | RolesMask / SysAdmin thuần | Bit Employee **luôn bật** (DB check `AppDbContext.cs:117`, `EmployeeService.cs:745-749`, seeder `DemoSeeder.cs:54`, `Demo2026Organisation.cs:97`, `AuthService.cs:301`). Tài khoản SysAdmin seed có mask 9 (Employee+SysAdmin). | Không dùng `isEmployee` để phân biệt. SysAdmin thuần = có cờ SysAdmin, **không** HRBP/Head, và **không có quan hệ nghiệp vụ cá nhân** (Mục 2.1). |
| V18 | Mọi đường truy cập dữ liệu đánh giá | Xem **Mục 6B**. Ngoài các đường đã biết (`GET /results/{id}`, danh sách, 9-Box), còn: `GetDevelopmentReport` dùng `FinalPerformance/Potential` của kỳ **Reviewing/Approved** để tính xu hướng, "Hiệu suất giảm" và 9-Box movement (`ReportingService.cs:50-90`) — gồm cả người xem; dashboard Head: `nineBoxSummary`, `trend` gồm kết quả của chính người xem và kỳ chưa duyệt (`:259-320`); `GetTalentReportAsync` (`:437-`) không lọc trạng thái kỳ, không loại dòng của mình; `MapSummary` trả điểm từng nguồn cho HRBP trong danh sách. | Quy tắc truy cập tập trung `ResultVisibility` (Mục 6B) dùng cho mọi đường. |
| V19 | `ScoringCalculator` + sinh phiếu khi một người đánh giá nhiều vai trò/dự án/khoảng thời gian | Mỗi cặp (evaluator, evaluatee, nguồn, dự án, khoảng thời gian, % phân bổ) là một phiếu có `AssignmentKey` riêng (`CycleService.cs:1618`); `SegmentKey` = dự án × vai trò × khoảng × %. Điểm Performance tính **theo segment** rồi gộp theo `ValidEffortDays` (`ScoringCalculator.cs:252-346,432-436`); Potential từ nguồn Mentor độc lập, ≥70% ngày (`:403-413`). Service **bảo đảm tại thời điểm phân công**: mỗi dự án tại mỗi ngày chỉ có 1 PM, 1 TL (`BR-ALLOC-04`, `ProjectService.cs:896-901,938-942`), một người chỉ giữ 1 vai trò/dự án/ngày (`:893-894`, `BR-ALLOC-03`), tổng phân bổ ≤100%. Nhờ đó không xảy ra tình trạng hai evaluator cùng nguồn chồng ngày trong một segment làm nhân đôi trọng số. "Multi-source evaluator" (một người chấm ≥2 nguồn cho cùng một người) chỉ được **ghi nhận để hiển thị** (`:415-424`), không ảnh hưởng điểm. | **Không tìm thấy lỗi công thức, không có căn cứ nghiệp vụ để đổi** → giữ nguyên. Ràng buộc nằm ở service chứ không ở DB; rủi ro dữ liệu import/seed bypass service ghi nhận ở Mục 14. |
| V20 | Dữ liệu lịch sử có lưu để cho Mentor cũ xem (D11) | Có dấu thời gian: `Feedback`, `GoalUpdate` (`AppendOnlyEntity.CreatedAt`, `Progress`, `Note`), `Evidence`, mục tiêu (`CreatedAt`, `SubmittedForAcceptanceAt`, `CompletedAt`, `CancelledAt`), IDP (`CreatedAt`, `ActivatedAt`, `CompletedAt`, `CancelledAt`), kỳ (`PublishedAt`), kết quả (đóng băng sau công bố), nhật ký `AuditLog`. **Không có** snapshot trạng thái/tiến độ/năng lực theo từng thời điểm; `Status`, `Progress`, `Competency`, `Title` chỉ lưu giá trị hiện tại. | Mentor cũ chỉ nhận **danh sách sự kiện** có dấu thời gian trong cửa sổ, không nhận giá trị hiện tại (Mục 5.E3). |
| V21 | Snapshot khi mở kỳ | Phiếu và segment được tính tại lúc **mở kỳ** (`CycleService.cs:571-600`). Sau đó thay đổi phân công **không sinh lại**, chỉ cảnh báo (`ProjectService.cs:1003`). Đổi phân công **trước** khi mở kỳ (kỳ Draft) được phản ánh vì phiếu chưa sinh. | TC-X1..X7 được viết lại theo hai pha: trước mở kỳ / sau mở kỳ. |
| V22 | Kết quả của chính mình trong dashboard Head | `nineBoxSummary` và `cycleTrends` (`ReportingService.cs:270-320`) bao gồm mọi kết quả (kể cả chính mình, kỳ Reviewing/Approved). Báo cáo phát triển còn liệt kê "người cần quan tâm" gồm cả chính người xem. | Loại dòng của người xem khỏi mọi tổng hợp **khi kỳ chưa Published** (xem Mục 6B, quy tắc A3). |

---

## 1B. Kết quả review lần cuối (thay đổi so với bản trước)

| # | Phản hồi | Kết quả | Thay đổi trong tài liệu |
|---|---|---|---|
| 1 | Không dùng `!isEmployee` | **Đúng**, bản trước sai (V17) | Mục 2.1: SysAdmin thuần xác định theo quan hệ nghiệp vụ |
| 2 | Sidebar cộng dồn từng menu độc lập | Đồng ý | Mục 2.2 viết lại: **mỗi menu một điều kiện riêng**, gồm Mentor/Mentee cũ và người không có nhiệm vụ hiện tại |
| 3 | Tách route quản lý / cá nhân | Đồng ý | Mục 2.3: route theo **ngữ cảnh**, không theo ưu tiên role; thêm `/admin/employees` |
| 4 | PM/TL xem phân bổ trong dự án phụ trách; Member chỉ thông tin cơ bản + phân bổ của mình | Đồng ý, **đảo MĐ-3** | Mục 5.D4, TC-P2..P4 |
| 5 | Mentor cũ chỉ xem lịch sử, không trả trạng thái hiện tại | Kiểm tra dữ liệu lưu được (V20) | Mục 5.E3, TC-M1..M3 |
| 6 | Kiểm tra mọi đường truy cập dữ liệu đánh giá | V18, V22 | **Mục 6B** (bảng đường truy cập + quy tắc A1..A7) |
| 7 | Kiểm chứng `ScoringCalculator` | V19: không có lỗi công thức | Không đổi công thức |
| 8 | Snapshot trước/sau khi mở kỳ | V21 | TC-X1..X7 viết lại |
| 9 | IDP adjustment chỉ Draft, đưa cuối | Đồng ý | Mục 7.4, MĐ-9, Phase 4 cuối |
| 10 | Nâng ưu tiên tự tham chiếu HRBP/Waive Self/Replace | Đồng ý | BE-12/13 → **Phase 1**; TC-S1..S5 |
| 11 | Giữ chức năng đúng, không xóa/refactor ngoài phạm vi | Đồng ý | Mục 0 D13; Mục 11.4 |

---

## 2. Mô hình cộng dồn vai trò

### 2.1 Cờ năng lực (capabilities)

Hiện có: `isEmployee` (**luôn true**, V17), `isHrbp, isHead, isSysAdmin, isCurrentMentor, isCurrentMentee, isCurrentPmOrTl, pendingTasksCount, totalTasksCount`.

Đề xuất bổ sung (chỉ đọc, tính ở `AuthService.BuildUserDtoAsync` từ bảng hiện có, **không đổi DB**). Mỗi cờ độc lập, không suy ra từ cờ khác:

| Cờ mới | Ý nghĩa | Dùng cho menu/khối |
|---|---|---|
| `isCurrentPm` / `isCurrentTl` | Có assignment PM / TL đang hiệu lực (giữ `isCurrentPmOrTl` nguyên nghĩa cũ để tương thích) | Tab Phụ trách; thẻ dashboard |
| `hasProjectHistory` | Có ≥1 `ProjectAssignment` (mọi vai trò, mọi thời điểm) | **Dự án của tôi** |
| `hasMentorHistory` | Từng/đang là Mentor (có ≥1 `MentorAssignment` với `MentorId = tôi`) | **Nhân sự tôi hướng dẫn** (+ tab Lịch sử) |
| `hasMenteeHistory` | Từng/đang là Mentee | **Người hướng dẫn của tôi** |
| `hasPersonalWorkspace` | Không phải "SysAdmin thuần" (định nghĩa dưới) | Phiếu, Mục tiêu, Kế hoạch, Kết quả & lịch sử |

**SysAdmin thuần** (không dùng bit Employee): `isSysAdmin && !isHrbp && !isHead && !hasProjectHistory && !hasMentorHistory && !hasMenteeHistory && totalTasksCount == 0 && không có IDP/mục tiêu/kết quả cá nhân`. Khi SysAdmin được phân công dự án, Mentor/Mentee, có phiếu, hoặc có kỳ đánh giá của mình thì **tự có** không gian cá nhân tương ứng. `hasPersonalWorkspace = !SysAdminThuần`.

### 2.2 Quy tắc ghép sidebar – điều kiện **từng menu**

Sidebar = `Tổng quan` + từng mục xuất hiện khi **điều kiện riêng của mục đó** đúng. Không có mục nào phụ thuộc vào việc người dùng *không* có role khác. Nhóm (heading) chỉ hiển thị khi có ≥1 mục. Thứ tự cố định; mục trùng `key` chỉ xuất hiện một lần.

| Nhóm | Mục (route) | Điều kiện hiển thị |
|---|---|---|
| QUẢN TRỊ HỆ THỐNG | Quản lý nhân sự (hành chính) `/admin/employees` | `isSysAdmin` |
| | Tài khoản & phân quyền `/accounts` | `isSysAdmin` |
| | Nhật ký hệ thống `/audit-logs` | `isSysAdmin` |
| QUẢN LÝ NHÂN SỰ | Nhân sự (theo dõi) `/employees` | `isHrbp || isHead` |
| | Dự án & phân bổ `/projects` | `isHrbp || isHead` |
| ĐÁNH GIÁ NHÂN TÀI | Kỳ đánh giá `/cycles` | `isHrbp || isHead` |
| | Rà soát & phê duyệt | `isHead` |
| | Ma trận 9-Box | `isHead` |
| | Báo cáo đánh giá `/reports` | `isHrbp || isHead` |
| PHÁT TRIỂN NHÂN TÀI | Theo dõi phát triển `/development` | `isHrbp || isHead` |
| TRÁCH NHIỆM CỦA TÔI | Nhiệm vụ đánh giá `/tasks` | `hasPersonalWorkspace` (kể cả khi chưa có phiếu: hiển thị trạng thái rỗng) |
| | Dự án của tôi `/my/projects` | `hasProjectHistory` (**không phụ thuộc phiếu**, vai trò hiện tại, hay `isCurrentPmOrTl`) |
| | Nhân sự tôi hướng dẫn `/mentoring?tab=mentees` | `hasMentorHistory` (Mentor hiện tại **hoặc đã kết thúc**) |
| PHÁT TRIỂN CÁ NHÂN | Người hướng dẫn của tôi `/mentoring?tab=mentor` | `hasMenteeHistory` |
| | Mục tiêu của tôi `/goals` | `hasPersonalWorkspace` |
| | Kế hoạch của tôi `/plans` | `hasPersonalWorkspace` |
| | Kết quả & lịch sử đánh giá `/my/results` | `hasPersonalWorkspace` |

Người dùng chỉ là Mentor/Mentee **cũ** không có nhiệm vụ nào hiện tại vẫn thấy "Nhân sự tôi hướng dẫn"/"Người hướng dẫn của tôi" (tab hiển thị lịch sử); nội dung rỗng ở tab hiện tại, có dữ liệu ở tab Lịch sử. Thành viên dự án **đã kết thúc** vẫn thấy "Dự án của tôi" (tab Lịch sử). "Dự án & phân bổ" (quản lý toàn tổ chức) và "Dự án của tôi" (phân công của chính mình) là **hai mục độc lập, hai route**, có thể cùng xuất hiện cho HRBP/Head có phân công dự án.

### 2.3 Route theo ngữ cảnh (không theo ưu tiên role)

Nguyên tắc: **mỗi route chỉ phục vụ một nghiệp vụ**; quyền truy cập (guard) quyết định có vào được hay không, **không** chọn giao diện theo role ưu tiên. Hai menu khác nghiệp vụ không được mở cùng một giao diện.

| Nghiệp vụ | Route | Ai | Ghi chú |
|---|---|---|---|
| Quản trị hồ sơ hành chính nhân sự | `/admin/employees`, `/admin/employees/:id` | `isSysAdmin` | Giao diện hành chính (B1, B2) |
| Theo dõi nhân sự | `/employees`, `/employees/:id` | `isHrbp || isHead` (và chủ hồ sơ/Mentor hiện tại với `:id`) | Giao diện theo dõi |
| Tài khoản & phân quyền | `/accounts` | `isSysAdmin` | |
| Quản lý dự án | `/projects`, `/projects/:id` | `isHrbp || isHead` (quản lý); người có assignment (chi tiết, che theo D8) | |
| Dự án của tôi | `/my/projects` | `hasProjectHistory` | `ProjectsPage` nhánh cá nhân |
| Quản lý Mentoring | `/development?tab=mentoring` | `isHrbp || isHead` | `MentoringPage` |
| Mentoring cá nhân | `/mentoring?tab=…`, `/mentoring/:assignmentId` | `hasMentorHistory || hasMenteeHistory` | `MyMentoringPage`; **không** nhánh `people()` |
| Giám sát IDP/mục tiêu | `/development?tab=idp|goals` | `isHrbp || isHead` | `scope=all` |
| IDP / mục tiêu cá nhân | `/plans`, `/goals` | `hasPersonalWorkspace` | `scope=mine|mentees` |
| Kỳ đánh giá & kết quả vận hành | `/cycles/**`, `/reports` | `isHrbp || isHead` | |
| Kết quả của tôi | `/my/results` | `hasPersonalWorkspace` | |

Route cũ giữ hoạt động (D13) bằng **redirect có điều kiện**, không đổi dữ liệu: `/employees` + SysAdmin thuần → `/admin/employees`; `/mentoring` + người chỉ có `isHrbp||isHead` và không có cờ hướng dẫn → `/development?tab=mentoring`; `/reports` + Head với `?tab=idp|mentoring|overview` → `/development?tab=…`.

Hệ quả cho tổ hợp: **SysAdmin + HRBP/Head** có hai menu nhân sự, hai route, hai giao diện (hành chính và theo dõi); **HRBP/Head + Mentor** có "Nhân sự tôi hướng dẫn" (cá nhân, `/mentoring`) và "Theo dõi phát triển › Mentoring" (giám sát/quản lý, `/development`) là hai route khác nhau.

---

## 3. Trách nhiệm từng role

| Role | Trách nhiệm | Không thuộc trách nhiệm |
|---|---|---|
| **SysAdmin** | Hồ sơ hành chính nhân sự; cấp tài khoản, phân quyền, đặt lại mật khẩu; nhật ký hệ thống | Xem điểm/9-Box/IDP/nhận xét của người khác; vận hành kỳ đánh giá |
| **HRBP** | Dự án & phân bổ; Mentor–Mentee; tổ chức kỳ đánh giá (thiết lập, theo dõi tiến độ, thay người/miễn trừ, công bố, đóng); giám sát phát triển nhân sự; báo cáo vận hành | Xem nội dung chi tiết đánh giá của từng nguồn; hiệu chỉnh/phê duyệt kết quả; quản trị tài khoản; lập IDP/nghiệm thu mục tiêu của nhân viên (trừ khi kiêm Mentor) |
| **Head** (toàn Dev8) | Nắm tình hình nhân sự/dự án; rà soát chi tiết, hiệu chỉnh, phê duyệt kết quả; xem 9-Box; giám sát phát triển (IDP, mục tiêu, Mentoring chỉ đọc); báo cáo nhân tài; đánh giá PM của dự án mình phụ trách | Tạo/sửa dự án, kỳ đánh giá; công bố/đóng kỳ; phân công Mentor; quản trị tài khoản; duyệt kết quả của chính mình |
| **PM** | Đánh giá Member/TL trong dự án mình phụ trách theo thời gian phân công; theo dõi dự án đang phụ trách | Xem điểm/9-Box/nhận xét của nhân viên; thay đổi phân bổ |
| **TL** | Đánh giá Member của dự án theo thời gian phân công (không có nhóm riêng, D10) | như PM |
| **Mentor** | Hướng dẫn Mentee: lập IDP, tạo/xác nhận/nghiệm thu mục tiêu, phản hồi, đánh giá Potential của Mentee | Phân công Mentor–Mentee; xem dữ liệu Mentee ngoài thời gian mình phụ trách |
| **Member** | Tự đánh giá; xem kết quả đã công bố; thực hiện mục tiêu/IDP; xem dự án mình tham gia | Xem phân bổ của đồng nghiệp |
| **Mentee** | = Member + xem Mentor hiện tại, lịch sử Mentor, góp ý, yêu cầu điều chỉnh IDP | — |

Mọi người dùng (kể cả HRBP/Head): **không xem kết quả đánh giá của chính mình trước công bố**, không xem dữ liệu đánh giá nội bộ không thuộc quyền.

---

## 4. Sidebar chính thức đề xuất

### 4.1 Từng role thuần

**SysAdmin (thuần)**
```text
Tổng quan
QUẢN TRỊ HỆ THỐNG
├── Quản lý nhân sự          /admin/employees
├── Tài khoản & phân quyền   /accounts
└── Nhật ký hệ thống         /audit-logs
```

(SysAdmin thuần không có nhóm TRÁCH NHIỆM / PHÁT TRIỂN CÁ NHÂN theo Mục 2.2; các nhóm đó tự xuất hiện khi SysAdmin có quan hệ nghiệp vụ cá nhân.)

**HRBP**
```text
Tổng quan
QUẢN LÝ NHÂN SỰ
├── Nhân sự                  /employees
└── Dự án & phân bổ          /projects
ĐÁNH GIÁ NHÂN TÀI
├── Kỳ đánh giá              /cycles
└── Báo cáo đánh giá         /reports
PHÁT TRIỂN NHÂN TÀI
└── Theo dõi phát triển      /development
TRÁCH NHIỆM CỦA TÔI
├── Nhiệm vụ đánh giá        /tasks
├── Dự án của tôi            (nếu hasProjectHistory)
└── Nhân sự tôi hướng dẫn    (nếu hasMentorHistory)
PHÁT TRIỂN CÁ NHÂN
├── Người hướng dẫn của tôi  (nếu hasMenteeHistory)
├── Mục tiêu của tôi / Kế hoạch của tôi / Kết quả & lịch sử đánh giá
```
(Các mục TRÁCH NHIỆM/CÁ NHÂN của HRBP và Head áp dụng đúng điều kiện ở Mục 2.2; không còn phụ thuộc "có phiếu".)

**Head**
```text
Tổng quan
QUẢN LÝ NHÂN SỰ
├── Nhân sự                  /employees
└── Dự án & phân bổ          /projects          (chỉ xem)
ĐÁNH GIÁ NHÂN TÀI
├── Kỳ đánh giá              /cycles            (cấu hình chỉ xem)
├── Rà soát & phê duyệt      /cycles/:id/results?view=review
├── Ma trận 9-Box            /cycles/:id/nine-box
└── Báo cáo nhân tài         /reports
PHÁT TRIỂN NHÂN TÀI
└── Theo dõi phát triển      /development      (gồm tab Mentoring, chỉ xem)
TRÁCH NHIỆM CỦA TÔI
└── Nhiệm vụ đánh giá        /tasks
PHÁT TRIỂN CÁ NHÂN
├── Mục tiêu / Kế hoạch / Kết quả & lịch sử
```

**PM, TL (dùng chung)** — mỗi mục theo điều kiện riêng ở Mục 2.2
```text
Tổng quan
TRÁCH NHIỆM CỦA TÔI
├── Dự án của tôi            /my/projects   (tab Phụ trách | Tham gia | Lịch sử)
└── Nhiệm vụ đánh giá        /tasks
PHÁT TRIỂN CÁ NHÂN
├── Mục tiêu của tôi
├── Kế hoạch của tôi
└── Kết quả & lịch sử đánh giá
```

**Mentor**
```text
Tổng quan
TRÁCH NHIỆM CỦA TÔI
├── Nhân sự tôi hướng dẫn    /mentoring?tab=mentees
└── Nhiệm vụ đánh giá        /tasks
PHÁT TRIỂN CÁ NHÂN
├── Mục tiêu / Kế hoạch / Kết quả & lịch sử
```

**Member**
```text
Tổng quan
TRÁCH NHIỆM CỦA TÔI
├── Dự án của tôi            /my/projects  (mới – hiện thiếu menu)
└── Nhiệm vụ đánh giá        /tasks
PHÁT TRIỂN CÁ NHÂN
├── Mục tiêu của tôi / Kế hoạch của tôi / Kết quả & lịch sử đánh giá
```

**Mentee** = Member + `Người hướng dẫn của tôi  /mentoring?tab=mentor` trong PHÁT TRIỂN CÁ NHÂN.

### 4.2 Menu avatar
`Hồ sơ cá nhân` (SysAdmin thuần: hồ sơ hành chính của mình), `Đổi mật khẩu`, `Đăng xuất`. **Bỏ mục "Tài khoản" khỏi avatar của HRBP/Head** (D4).

### 4.3 Ví dụ ghép (D3)

| Người dùng | Khối hiển thị |
|---|---|
| **PM + Mentor + Mentee** | TRÁCH NHIỆM: Dự án của tôi, Nhiệm vụ đánh giá, Nhân sự tôi hướng dẫn · CÁ NHÂN: Người hướng dẫn của tôi, Mục tiêu, Kế hoạch, Kết quả |
| **Head + Mentor** | QUẢN LÝ NHÂN SỰ · ĐÁNH GIÁ · PHÁT TRIỂN NHÂN TÀI · TRÁCH NHIỆM: Nhiệm vụ đánh giá, **Nhân sự tôi hướng dẫn** · CÁ NHÂN |
| **HRBP + Head** | Hợp của hai: Kỳ đánh giá (HRBP có quyền ghi) + Rà soát + 9-Box + Báo cáo; Theo dõi phát triển có quyền ghi Mentoring (HRBP) |
| **SysAdmin + HRBP** | QUẢN TRỊ (Quản lý nhân sự `/admin/employees`, Tài khoản, Nhật ký) + khối HRBP (Nhân sự `/employees`). Hai mục nhân sự là **hai nghiệp vụ, hai route, hai giao diện**, nhãn phân biệt "Quản lý nhân sự (hành chính)" và "Nhân sự (theo dõi)"; không có logic ưu tiên role chọn giao diện. |
| **Member đã hết dự án, không có phiếu hiện tại** | "Dự án của tôi" vẫn có (tab Lịch sử) vì `hasProjectHistory`; "Nhiệm vụ đánh giá" có (trạng thái rỗng) |
| **Mentor cũ (không còn Mentee)** | "Nhân sự tôi hướng dẫn" vẫn có (tab Lịch sử hướng dẫn) vì `hasMentorHistory` |
| **Member → TL giữa kỳ** | "Dự án của tôi" có cả tab Phụ trách (TL hiện tại) và Tham gia/Lịch sử (Member trước đó) |

---

## 5. Danh sách màn hình theo nhóm chức năng

Mỗi màn: **Mục đích · Ai thấy · Tab/bảng/lọc · Nút & popup · Dữ liệu & phạm vi · Hành động theo trạng thái · Điều hướng · Tình trạng (Giữ/Sửa/...)**. Chi tiết chỉ nêu phần **thay đổi hoặc quyết định**; phần giữ nguyên chỉ tóm tắt và dẫn component hiện có.

### 5.A Tổng quan (Dashboard)

**Mục đích:** điểm vào theo trách nhiệm thực tế. **Ai:** mọi người. **Tình trạng:** Sửa (ghép khối).

Cấu trúc ghép [TB]:
1. Dải **Việc của tôi** (hiện khi `hasPersonalWorkspace`): phiếu chờ đánh giá, mục tiêu đang thực hiện, IDP chờ kích hoạt, kết quả gần nhất đã công bố; thêm thẻ khi có cờ: **Dự án tôi phụ trách** (PM/TL), **Mentee của tôi / Mục tiêu chờ nghiệm thu** (Mentor).
2. Khối quản lý (hiện theo cờ), nếu ≥2 khối thì dùng **tab**: `Quản trị hệ thống | Điều hành nhân sự (HRBP) | Đơn vị (Head)`. Nội dung từng tab = `DashboardPage` SysAdmin / `HrbpDashboard` / `HeadDashboard` hiện có.

Thay đổi so với hiện tại:
- Head: bỏ các việc thuộc HRBP/Mentor khỏi "Công việc cần xử lý" (chưa Mentor, chưa IDP chuyển sang tab/khối HRBP); giữ "Kết quả cần rà soát", "Thiếu dữ liệu".
- Liên kết trong dashboard HRBP/Head tới `/plans` phải đổi thành `/development` (tránh đưa người dùng vào không gian cá nhân).
- BE: mở rộng `GET /dashboard` thêm trường cho PM/TL (số dự án phụ trách, số người cần chấm theo nguồn) và Mentor (số Mentee, mục tiêu chờ nghiệm thu) `[BE-19]`. Dữ liệu tính được từ bảng hiện có.

### 5.B Nhân sự và hồ sơ

#### B1. Danh sách nhân sự – hai route, hai giao diện
`/admin/employees` (SysAdmin, hành chính) và `/employees` (HRBP/Head, theo dõi). Cùng tái dụng `HeadEmployeeDirectory` với tham số `mode="admin"|"tracking"` do **route** quyết định (không do role ưu tiên). `/employees` mở cho SysAdmin thuần được redirect sang `/admin/employees`; SysAdmin kiêm HRBP/Head vào `/employees` thấy giao diện theo dõi:

| | SysAdmin (hồ sơ hành chính) | HRBP / Head (theo dõi) |
|---|---|---|
| Cột | Mã NV, Họ tên, Email, Chức danh, Cấp bậc, Ngày vào, Trạng thái nhân sự, **Tài khoản** (Có/Chưa/Khóa theo vô hiệu) | Họ tên, Dự án hiện tại, Mentor, Performance, Potential, 9-Box (**chỉ kết quả đã công bố**), Trạng thái |
| Bỏ | **Performance, Potential, 9-Box, Mentor/Dự án** (không cần cho quản trị) | Mã NV |
| Lọc | search, Cấp bậc, Trạng thái, **Có/chưa có tài khoản** | search, Dự án, Cấp bậc, Trạng thái |
| Nút | Thêm nhân sự; hàng: Xem hồ sơ, Sửa hồ sơ, Vô hiệu hóa (popup **có ô lý do**), Kích hoạt lại, **Cấp tài khoản** (khi chưa có) | Hàng: Xem chi tiết |
| Phạm vi | Toàn bộ | Toàn bộ (D1) |

- BE: `ListHeadDirectoryAsync` bỏ điểm khi người gọi **chỉ** là SysAdmin; không đổi khi người gọi cũng là HRBP/Head (vì họ có quyền theo vai trò khác) `[BE-3]`.
- FE: `HeadEmployeeDirectory` ẩn cột điểm khi `isSysAdmin && !isHrbp && !isHead`; thêm cột Tài khoản và lọc (đã có `EmployeeDto.hasAccount/accountActive`); hộp xác nhận vô hiệu hóa thêm ô lý do (BE đã nhận `reason`).
- **Cấp tài khoản từ danh sách:** tái dụng modal "Cấp tài khoản" của `AccountsPage` (tách thành component dùng chung).

#### B2. Chi tiết nhân sự – `/admin/employees/:id` và `/employees/:id`
Hai route, hai màn `[TB]` (route quyết định, không phải ưu tiên role):

| Người xem | Màn | Tái dụng |
|---|---|---|
| **SysAdmin** (không kiêm HRBP/Head, không phải chủ hồ sơ) | **Hồ sơ hành chính** (mới, nhẹ): thông tin cá nhân, kỹ năng/chứng chỉ, lịch sử công tác (trạng thái, vô hiệu hóa), **trạng thái tài khoản** (có/chưa, hoạt động, phải đổi mật khẩu, vai trò), phân công hiện tại ở mức tên dự án/vai trò. **Không có tab Kết quả/Lịch sử/Phát triển.** | Gọi `GET /employees/{id}` (đã có); khung `Card` sẵn trong `EmployeeTrackingView` tab profile có thể tách thành component `EmployeeProfileCard` |
| HRBP, Head, Mentor (Mentee hiện tại), chính chủ | `EmployeeTrackingView` hiện có (5 tab) với dữ liệu lọc theo Mục 6 | Giữ |

- BE `GetByIdAsync`: khi người gọi là SysAdmin (không kiêm HRBP/Head/chính chủ/Mentor) **không trả** `FinalPerformance/Potential/Box/Summary` `[BE-4]`.
- Trạng thái tài khoản hiển thị cho HRBP/Head ở tab Hồ sơ của `EmployeeTrackingView` dưới dạng chip "Tài khoản: Hoạt động/Chưa có" **chỉ đọc**; **không** hiển thị vai trò/maks (D4).
- Điều hướng: `FE` — `EmployeeDetailPage` chọn view theo cờ; `backTo` giữ nguyên.

#### B3. Hồ sơ cá nhân (menu avatar) – `/employees/:ownId`
- Với người có `hasPersonalWorkspace`: mở `EmployeeTrackingView` tab Hồ sơ.
- SysAdmin thuần: mở Hồ sơ hành chính của chính mình.

### 5.C Tài khoản và nhật ký (chỉ SysAdmin)

#### C1. Tài khoản & phân quyền – `/accounts`
**Mục đích:** cấp tài khoản, phân quyền, đặt lại mật khẩu. **Ai:** SysAdmin (D4: **HRBP/Head bị chặn cả route lẫn BE**).
- Tab/bảng: một bảng `UserAccountDto`; lọc: search, Vai trò, Trạng thái, Mật khẩu.
- Nút: Cấp tài khoản (modal), hàng: Phân quyền (modal), Đặt lại mật khẩu (modal).
- Sửa: chuyển ba bộ lọc từ client sang server (hiện chỉ lọc trên 100 dòng đầu); ô chọn nhân sự khi cấp tài khoản dùng tìm kiếm server (hiện chặn ở 100 người đầu); bit vai trò **Nhân viên** không dùng làm bộ lọc "có vai trò" (hiện khớp mọi người). `[FE-10; BE: thêm tham số lọc cho GET /users – BE-6]`
- `workspaceAccess.accounts` → chỉ SysAdmin. `GET /users` → chỉ SysAdmin. Mã kiểm tra HRBP/Head trong role-assign/reset trở thành vô nghĩa nhưng **giữ nguyên** (D13).

#### C2. Nhật ký hệ thống – `/audit-logs`
Giữ. Bổ sung (tùy chọn, ưu tiên thấp): hiển thị `entityId`, `correlationId`; lọc theo khoảng ngày; mở rộng popup xem before/after. BE đã lưu; cần mở rộng DTO/tham số `[BE-19b, tùy chọn]`.

### 5.D Dự án

#### D1. Dự án & phân bổ (quản lý) – `/projects` — HRBP, Head
Giữ `WorkspaceProjects` (tab **Danh sách dự án**, **Phân bổ nhân sự**).
- HRBP ghi, Head chỉ đọc (đã đúng). Subtitle ghi "toàn Dev8" thay vì "trong BU" (D1).
- Head: giữ ẩn cột TL **không** nhất quán (HRBP thấy TL, Head không); `[MĐ-2]` hiển thị cột TL cho cả hai (Head cần thấy cơ cấu PM/TL/Member theo audit v1).
- Không đổi phạm vi dữ liệu (toàn bộ).

#### D2. Chi tiết dự án (quản lý) – `/projects/:id` — HRBP, Head
Giữ 2 tab; popup quản lý chỉ cho HRBP khi dự án Active. Không đổi.

#### D3. Dự án của tôi – `/my/projects` (mới, tái dụng `ProjectsPage` nhánh cá nhân) — **mọi người có `hasProjectHistory`**
**Mục đích:** người dùng thấy dự án mình tham gia theo vai trò và trách nhiệm.

| Tab | Điều kiện hiện | Nội dung | Lọc |
|---|---|---|---|
| **Phụ trách** | `isCurrentPm || isCurrentTl` | Dự án Active mà tôi có assignment PM/TL đang hiệu lực | search, loại dự án (server-side) |
| **Tham gia** | luôn | Dự án Active mà tôi là Member | search |
| **Lịch sử** | luôn | Assignment đã kết thúc hoặc dự án đã đóng | năm, vai trò |

- Cột: Dự án, **Vai trò của tôi**, Thời gian tham gia của tôi, PM, TL, Trạng thái, (tab Phụ trách thêm) Số nhân sự, **Phiếu cần chấm**.
- Hành động: Xem chi tiết; (tab Phụ trách) "Đến nhiệm vụ đánh giá của dự án này" (điều hướng `/tasks?projectId=…`).
- BE: `GET /projects` thêm tham số `mine=true&role=PM|TL|Member&scope=active|history` để lọc **server-side** (sửa lỗi lọc loại dự án sau phân trang) `[BE-7a]`. Với HRBP/Head, `mine=true` trả dự án của chính họ (nếu có).
- **"Nhân sự phụ trách" (PM/TL):** không tạo module riêng. Trong tab Phụ trách, mở rộng dòng (expand) hoặc cột "Nhân sự" mở drawer **Danh sách người cần chấm** (tên, vai trò trong dự án, thời gian trùng, trạng thái phiếu) dựa trên `GET /assessment-tasks/my-grouped` đã có (lọc theo dự án) → FE-only `[FE-6]`.

#### D4. Chi tiết dự án (cá nhân) – `/projects/:id`
Cùng route với D2; **nội dung thu hẹp theo quan hệ người xem (D8)**:

| Người xem | Thấy |
|---|---|
| HRBP, Head | Toàn bộ (như hiện tại) |
| **PM/TL hiện tại của dự án** (phạm vi: dự án mình đang phụ trách) | Thông tin dự án; PM/TL; **danh sách nhân sự của dự án: tên, vai trò, thời gian tham gia, tỷ lệ phân bổ** (`AllocationPercent`), trạng thái; cảnh báo thiếu PM/TL. **Không** hiển thị `EndReason`, `NeedsAllocationReview`, `AssignedByName`; **không** có dữ liệu kết quả/điểm đánh giá |
| **Member** (dự án mình đang/đã tham gia) | Thông tin dự án; PM/TL hiện tại; **thông tin cơ bản của đội** (tên, chức danh, vai trò trong dự án, đang tham gia/đã rời); **chỉ dòng assignment của chính mình có thời gian và tỷ lệ phân bổ**. **Không** thấy tỷ lệ phân bổ, thời gian và lý do kết thúc của đồng nghiệp |
| **PM/TL đã kết thúc** (không còn phụ trách) | Như Member (chỉ dòng của chính mình) |

- Không mở rộng quyền xem kết quả đánh giá của đồng nghiệp: màn này **không chứa** điểm/hạng/9-Box ở mọi vai trò (chi tiết dự án không có dữ liệu đánh giá; giữ nguyên).
- BE: `ProjectService.GetByIdAsync` che DTO theo `viewerRelation` (`Management | CurrentLead | Participant`) `[BE-7]`; **cùng DTO, bỏ/để rỗng trường** để FE không phải đổi nhiều. Tab "Phân bổ nhân sự" hiển thị cho Management và CurrentLead; Participant chỉ thấy danh sách đội dạng cơ bản.
- Vì dữ liệu che tại BE, response JSON của Member **không** chứa `allocationPercent`/`startOn`/`endOn` của người khác (kiểm tra bằng test API, TC-P2).
- Cảnh báo "thiếu PM/TL" và xung đột phân bổ chỉ hiển thị cho HRBP/Head.

### 5.E Phát triển nhân tài: Theo dõi phát triển, Mentoring, IDP, Mục tiêu

#### E1. Theo dõi phát triển – `/development` (mới, đổi tên/tách từ `HeadDevelopment`) — HRBP, Head
**Mục đích:** giám sát tình hình phát triển toàn đơn vị (D6, D7). **Không** thay chức năng cá nhân của Mentor/Member.

| Tab | Nội dung | HRBP | Head |
|---|---|---|---|
| **Tổng quan** | `/reports/development`: IDP coverage, mục tiêu hoàn thành/quá hạn, nhân sự chưa Mentor, xu hướng, "Nhân sự cần quan tâm" | R | R |
| **IDP** | Danh sách IDP toàn đơn vị (`PlansPage` chế độ `scope=all`, **chỉ xem**, không nút tạo) | R | R |
| **Mục tiêu** | Danh sách mục tiêu toàn đơn vị (`GoalsPage` chế độ `scope=all`, **chỉ xem**) `[MĐ-4]` | R | R |
| **Mentoring** | `MentoringPage` (tab Mentor, Nhân sự chưa có Mentor, drawer Mentor) | **R+W** | R |

- Lọc dùng chung: kỳ/năm, search, trạng thái, ô 9-Box.
- Hành động HRBP ở tab Mentoring (đã có, gate `isHrbp`): Đăng ký Mentor, Phân công Mentee, Đổi Mentor, Kết thúc phân công, Sửa hồ sơ Mentor, Tạm ngưng/Kích hoạt.
- Điều hướng: từng dòng → chi tiết IDP/mục tiêu (`/plans/:id`, `/goals/:id` – chỉ xem với HRBP/Head) hoặc `Chi tiết Mentoring` (`/mentoring/:id`).
- **Báo cáo nhân tài** (tab "Báo cáo" cũ của Head) tách ra khỏi màn này sang `/reports` (mục 5.G) để HRBP và Head cùng một nơi; tab Mentoring/IDP của Head không còn lặp với menu.
- BE: `GET /reports/development` mở cho HRBP `[BE-10]`; `IdpService.ListAsync` và `GoalService.ListAsync` nhận `scope=all` (chỉ HRBP/Head); mặc định `scope` phụ thuộc ngữ cảnh gọi.
- FE: `/reports` route cũ của Head trỏ về `/development`; `HeadDevelopment` đổi tên `DevelopmentMonitor`, bỏ tab "Báo cáo"; bỏ mục sidebar "Mentoring" của Head (`MainLayout.tsx:78`).

#### E2. Mentoring cá nhân – `/mentoring` — Mentor, Mentee, HRBP/Head kiêm Mentor/Mentee
Tái dụng `MyMentoringPage` và **không còn phụ thuộc `people()`**. `MentoringHome` trở thành: có cờ Mentor/Mentee/lịch sử → `MyMentoringPage`; người chỉ là HRBP/Head không có cờ → chuyển hướng `/development?tab=mentoring` `[FE-3]`.

| Tab | Điều kiện | Nội dung |
|---|---|---|
| **Nhân sự tôi hướng dẫn** | `isCurrentMentor` | Danh sách Mentee **đang hướng dẫn** (hiện có) |
| **Người hướng dẫn của tôi** | `isCurrentMentee` hoặc từng là Mentee | Mentor hiện tại, mục tiêu, góp ý, lịch sử Mentor (hiện có) |
| **Lịch sử hướng dẫn** | `hasMentorHistory` (Mentor cũ) | Danh sách assignment **đã kết thúc** của tôi với tư cách Mentor (D11) |

- Hiện tab chỉ hiển thị khi có ≥2 (`MyMentoringPage.tsx:35-46`); giữ.
- Sidebar có hai lối: "Nhân sự tôi hướng dẫn" (`?tab=mentees`) và "Người hướng dẫn của tôi" (`?tab=mentor`).
- BE: `GET /mentor-assignments/my-mentees` thêm tham số `includeEnded=true` trả cả assignment đã kết thúc `[BE-8]`.

#### E3. Chi tiết Mentoring (Mentee) – `/mentoring/:assignmentId`
Tái dụng `MentoringDetailPage` (hiện 4 tab). Thay đổi:

| Hạng mục | Thiết kế |
|---|---|
| Tab | Tổng quan năng lực · Kết quả đánh giá · **IDP** · **Mục tiêu** · Lịch sử hướng dẫn (tách tab "Kế hoạch & mục tiêu" thành hai) |
| Mentor hiện tại | Nút **Tạo IDP từ kết quả đã công bố** (nếu có kết quả đủ điều kiện), **Tạo mục tiêu** cho Mentee, **Viết phản hồi** (đã có); trên dòng IDP/mục tiêu bản nháp: **Sửa nháp**, **Hủy nháp** (xem 5.E5/E6) |
| HRBP, Head | Chỉ xem (đã có, không đổi) |
| **Mentor cũ** (assignment đã kết thúc) | Chế độ **chỉ xem lịch sử** trong cửa sổ `[StartOn, EndExclusive)`; **không** nút ghi |
| Mentee | Xem của mình (không đổi) |

**Lịch sử D11 – chỉ trả sự kiện thực sự được lưu** `[BE-8]` (V20). Hệ thống **không** có snapshot trạng thái/tiến độ/năng lực theo thời điểm, nên với assignment đã kết thúc, người gọi là **Mentor cũ** nhận một **danh sách sự kiện** (mỗi dòng: loại, thời điểm, nhãn ngắn), mỗi sự kiện có dấu thời gian `t` thỏa `StartOn ≤ t < EndExclusive` của assignment đó. **Không** trả `Status`, `Progress`, `Competency`, mức năng lực hiện tại, kế hoạch hiện tại hay bất cứ dữ liệu phát sinh sau khi kết thúc.

| Loại sự kiện | Nguồn lưu | Điều kiện |
|---|---|---|
| Phản hồi | `Feedback.CreatedAt` | Trong cửa sổ (do bất kỳ Mentor nào viết trong assignment này) |
| Mục tiêu được tạo / gửi nghiệm thu / hoàn thành / hủy | `DevelopmentGoal.CreatedAt`, `SubmittedForAcceptanceAt`, `CompletedAt`, `CancelledAt` | Chỉ các sự kiện có mốc trong cửa sổ; **chỉ hiển thị tiêu đề mục tiêu** (không tiến độ/trạng thái hiện tại) |
| Cập nhật tiến độ | `GoalUpdate.CreatedAt`, `Progress`, `Note` | Chỉ bản ghi cập nhật trong cửa sổ (giá trị tại thời điểm cập nhật, do bản ghi append-only) |
| IDP được tạo / kích hoạt / hoàn thành / hủy | `DevelopmentPlan.CreatedAt`, `ActivatedAt`, `CompletedAt`, `CancelledAt` | Chỉ mốc trong cửa sổ; chỉ tiêu đề |
| Kết quả đánh giá đã công bố | `AssessmentCycle.PublishedAt`; kết quả đã đóng băng sau công bố | `PublishedAt` trong cửa sổ; hiển thị hạng/Performance/Potential **như đã công bố** (không điểm từng nguồn) |

Không trả: hồ sơ năng lực hiện tại, kỹ năng/chứng chỉ, dự án hiện tại, mục tiêu/IDP chưa từng có sự kiện trong cửa sổ, kết quả công bố sau cửa sổ. Nếu một loại dữ liệu không có dấu thời gian lưu trữ thì **không** hiển thị ở chế độ lịch sử (không suy diễn). Mentor **hiện tại** giữ phạm vi như hiện nay (Mentee hiện tại). HRBP/Head không bị giới hạn. Mentee xem dữ liệu của chính mình bình thường.

#### E4. Kế hoạch phát triển (IDP) cá nhân – `/plans`
Tái dụng `PlansPage` ở chế độ **cá nhân** `[FE-4]`:
- Mọi người: tab "Kế hoạch của tôi" (`scope=mine`).
- Mentor: thêm tab "Kế hoạch của Mentee" (`scope=mentees`), nút **Tạo IDP từ kết quả đã công bố**.
- HRBP/Head: chỉ tab của tôi (không còn danh sách toàn bộ ở đây).
- BE: `IdpService.ListAsync` nhận `scope=mine|mentees|all`; `all` chỉ HRBP/Head `[BE-9]`.

#### E5. Chi tiết IDP – `/plans/:id`
Hành động theo vai trò và trạng thái (Mục 7.3). Bổ sung:
- **Mentor (chủ kế hoạch của Mentee, Draft):** **Sửa nháp** (`PATCH /development-plans/{id}`), **Hủy nháp** (`POST …/cancel`, bắt buộc lý do) – endpoint đã có, chỉ thiếu UI `[FE-5]`.
- **Mentee (chủ IDP):** **Yêu cầu điều chỉnh** (D12, Mục 7.4).
- HRBP/Head: chỉ xem.

#### E6. Mục tiêu cá nhân – `/goals`, Chi tiết – `/goals/:id`
- `/goals`: `scope=mine` mặc định; Mentor có thêm tab **"Mục tiêu của Mentee"** (đổi nhãn "được giao" → "của Mentee"); **ẩn tab này với người không phải Mentor**; nút "Tạo mục tiêu" chỉ cho tôi và Mentee hiện tại (Mentor) `[FE-4]`.
- Chi tiết: bổ sung **Sửa nháp** (người tạo, khi Draft; `PATCH /goals/{id}` đã có) `[FE-5]`. Các nút xác nhận/trả về/nghiệm thu giữ nguyên.
- HRBP/Head xem mục tiêu của người khác từ Theo dõi phát triển hoặc chi tiết nhân sự (chỉ đọc).

### 5.F Kỳ đánh giá (vận hành)

#### F1. Danh sách kỳ – `/cycles` — HRBP, Head
Giữ `HeadCycles`/`CyclesPage`. Sửa: tìm kiếm và `total` tính trên **toàn bộ** (hiện chỉ trên trang hiện tại, `HeadCycles.tsx:56-58`); thêm hành động hàng **Hủy kỳ** (HRBP, khi Draft/Open; `POST /cycles/{id}/cancel` đã có) `[FE-7]`.

#### F2. Thiết lập kỳ – `/cycles/:id/setup` — HRBP (ghi), Head (xem)
Giữ wizard 5 bước. Sửa cho Head (`canEdit = false`): tiêu đề bước thể hiện "Cấu hình kỳ (chỉ xem)"; ẩn đoạn hướng dẫn thao tác "sinh phiếu… mở kỳ"; **không** xây wizard riêng. `[FE-8]`

#### F3. Theo dõi tiến độ – `/cycles/:id/progress` — HRBP, Head
Giữ 3 tab (tổng quan, độ phủ, phiếu). Hành động ghi (Nhắc việc, **Thay người/Miễn trừ**, **Chuyển rà soát**) chỉ HRBP và chỉ khi kỳ Open. Sửa: modal "Thay người" lọc ứng viên theo nguồn (Head-source chỉ liệt kê người có quyền Head, tránh lỗi sau chọn); chặn phiếu mà HRBP là người được đánh giá `[BE-12, tùy chọn]`.
- **Quyền thấy dữ liệu:** HRBP thấy trạng thái/độ phủ/lý do thiếu dữ liệu; **không** thấy nội dung phiếu (đã đúng, `CycleService.cs:934`).

### 5.G Kết quả, rà soát, 9-Box, báo cáo

#### G1. Tổng hợp kết quả – `/cycles/:id/results` — HRBP, Head
Mặc định `HrbpResults` (lọc hạng, chức danh, dự án, search; nút Xem 9-Box; Công bố/Đóng theo trạng thái).
- **Dòng của chính người xem:** hiển thị trạng thái nhưng **ẩn toàn bộ điểm, hạng, ô 9-Box** cho đến khi kỳ Published (D5) `[BE-1]`.
- **HRBP** thấy cột Performance/Potential/Hạng/9-Box **từ trạng thái Approved** (khi cần để công bố); trước đó chỉ thấy độ phủ và lý do thiếu dữ liệu `[MĐ-6, BE-2]`. Không có drill-down vào breakdown nguồn.
- **Head** thấy điểm từ Reviewing (đang rà soát).

Hành động theo trạng thái kỳ (Mục 7.1): Head **Phê duyệt kỳ** (Reviewing, khi mọi kết quả Approved), HRBP **Công bố** (Approved), HRBP **Đóng** (Published).

#### G2. Rà soát & phê duyệt – `/cycles/:id/results?view=review` — **Head**
Tái dụng `HeadCycleReview`. Sửa:
- Menu sidebar trỏ **thẳng** `?view=review` (hiện rơi vào `HrbpResults`).
- Tab: Cần rà soát · Đã hiệu chỉnh · Đã duyệt; lọc hạng; bulk approve (loại trừ kết quả của chính mình); xuất CSV.
- **Kết quả của chính Head không xuất hiện** trong danh sách rà soát (D5) `[BE-1]`.
- Nút "Yêu cầu bổ sung" đang bị vô hiệu hóa: **ẩn** (giữ code, D13) cho đến khi có nghiệp vụ.
- Chi tiết từng kết quả: `/results/:id/review` → `EmployeeTrackingView` embedded (Head). Giữ.

#### G3. Ma trận 9-Box – `/cycles/:id/nine-box` — Head (HRBP ở chế độ tổng hợp)
Tái dụng `HeadNineBox`. 
- **Head:** từ Reviewing; **không** gồm ô của chính mình trước Published.
- **HRBP:** từ Approved; chỉ số lượng/phân bố, drawer danh sách tên **không** dẫn tới drill-down breakdown `[MĐ-6]`.
- Sidebar: chỉ Head có mục "Ma trận 9-Box"; HRBP vào từ nút "Xem biểu đồ 9-Box" trong Tổng hợp kết quả (đúng như hiện tại).

#### G4. Báo cáo nhân tài – `/reports` — HRBP, Head
Giữ `TalentReport`. Cùng một màn cho cả hai (Head không còn bị bọc trong `HeadDevelopment`). Cập nhật câu mô tả ngưỡng cho khớp V2 (tham gia ≥30%, độ phủ ≥70%) khi implement (xác minh nội dung hiện tại trước, `[?]`).

#### G5. Kết quả & lịch sử của tôi – `/my/results` (gộp `/my/history`, hồ sơ cá nhân) — mọi người có không gian cá nhân
Gộp thành **một màn nhiều tab** (tái dụng `EmployeeTrackingView(self)`): Kết quả · Lịch sử · Phát triển · Dự án & Mentoring · Hồ sơ. `/my/history` và `/employees/:ownId` trỏ về cùng màn với tab tương ứng (không xóa route, D13).
- Chỉ kết quả **Published/Closed** (đã đúng ở tracking); đường `GET /results/:id` của chính mình **không** trả điểm nguồn (BE-1).
- Điều hướng: không gian cá nhân có trong sidebar của **mọi** role có `hasPersonalWorkspace` (sửa lỗi thiếu menu cho HRBP/Head).

### 5.H Nhiệm vụ đánh giá – `/tasks` (một màn duy nhất)

Tái dụng `MyTasksPage`/`TaskFormPage`.
- Tab: **Nhân sự cần đánh giá** (nhóm theo người; badge nguồn PM/TL/Mentor/Head; "+N dự án"), **Tự đánh giá**.
- Lọc: năm, quý, nguồn, trạng thái, search, **dự án** (mới, để liên kết từ Dự án của tôi).
- Form (`/tasks/:id`, `/tasks/participant/:pid`): tab theo trục; **bổ sung nguồn + khoảng thời gian vào nhãn tab** khi cùng người có ≥2 phiếu trùng trục/dự án (cải thiện, không bắt buộc) `[FE-9]`.
- Quyền: chỉ evaluator được giao (BE đã đúng). Head đọc được nội dung phiếu của người khác theo quyền duyệt (D5); HRBP không.
- Hiển thị cho mọi role có phiếu (kể cả HRBP/Head/Mentor).

---

## 6. Ma trận quyền xem kết quả TO-BE (D5, D2, D11)

Cột = dữ liệu; hàng = người xem. "Published" = kỳ đã công bố/đóng.

| Người xem → người được đánh giá | Trạng thái nội bộ (Open/Reviewing) | Approved | Published/Closed |
|---|---|---|---|
| **Chính mình** (mọi role, gồm HRBP/Head) | Không thấy gì | Không thấy gì | Hạng, Performance, Potential, 9-Box, nhận xét tổng hợp; **không** điểm từng nguồn |
| **Head** → người khác | Đầy đủ: điểm từng nguồn, nhận xét từng phiếu, calibration, breakdown (để rà soát) | Đầy đủ | Đầy đủ |
| **HRBP** → người khác | Chỉ **trạng thái, độ phủ, lý do thiếu dữ liệu** | + Performance, Potential, Hạng, 9-Box (tổng hợp, để công bố) | Như Approved; **không** breakdown nguồn, nhận xét phiếu, calibration |
| **Mentor hiện tại** → Mentee | Không | Không | Như "chính mình" của Mentee (không điểm nguồn) |
| **Mentor cũ** → Mentee cũ | Không | Không | Chỉ kỳ Published giao với cửa sổ assignment (D11), như trên |
| **SysAdmin** | Không | Không | Không (D2) |
| **PM/TL/Member** → người khác | Không | Không | Không |

Phạm vi theo endpoint (để BE kiểm soát nhất quán):

| Endpoint | Thay đổi |
|---|---|
| `GET /results/{id}` | Chính chủ → 403 trước Published; HRBP → DTO tổng hợp; Head giữ nguyên |
| `GET /cycles/{id}/results`, `/nine-box` | Ẩn điểm/ô của dòng chính người xem trước Published; HRBP ẩn điểm trước Approved |
| `GET /employees/{id}/tracking` | Giữ; HRBP trong Reviewing không thấy điểm (chỉ trạng thái/độ phủ) |
| `GET /employees/{id}` | SysAdmin không nhận trường đánh giá |
| `GET /assessment-tasks/{id}` | Giữ (evaluator; Head đọc người khác) |
| Dashboard Head/HRBP | Loại chính mình khỏi tổng hợp khi kỳ chưa Published (quy tắc A3, Mục 6B) |

### 6B. Kiểm kê mọi đường truy cập dữ liệu đánh giá

**Quy tắc chung (áp dụng ở BE, tập trung qua một helper `ResultVisibility` để mọi đường dùng chung):**

- **A1.** Dòng/kết quả của **chính người xem** (`Participant.EmployeeId == me`): ẩn mọi điểm/hạng/ô 9-Box/nhận xét/calibration cho đến khi kỳ `Published`/`Closed`. Hiển thị tối đa: tên kỳ, trạng thái tiến độ chung (không lộ kết quả).
- **A2.** HRBP (xem người khác): trước `Approved` chỉ trạng thái, độ phủ, lý do thiếu dữ liệu; từ `Approved` thêm hạng/Performance/Potential/9-Box tổng hợp; **không bao giờ** điểm từng nguồn, nhận xét phiếu, calibration log, breakdown segment.
- **A3.** Mọi **tổng hợp** (đếm 9-Box, trung bình, xu hướng, "người cần quan tâm", phân bố hạng) tính trên tập đã trừ dòng của người xem, **khi kỳ chưa Published**. Nhờ đó không suy ra điểm mình bằng hiệu của hai lần đếm.
- **A4.** Head (xem người khác): đầy đủ từ `Reviewing`. SysAdmin, PM/TL/Member (không là HRBP/Head): không có quyền xem kết quả của người khác.
- **A5.** Xuất CSV là **client-side** từ chính DTO của danh sách/9-Box (`HeadCycleReview`, `HeadNineBox`, `exportCycle`); không có endpoint xuất. Do đó chỉ cần bảo đảm DTO tuân thủ A1–A4, CSV không lộ thêm.
- **A6.** Drawer/popup (ô 9-Box, "thiếu dữ liệu", chi tiết kết quả) dùng cùng DTO; điều hướng `/results/:id/review` phải trả 403 theo A1 thay vì mở trang rỗng.
- **A7.** Kỳ `Draft`/`Open` không có điểm; `GET /my-cycles` giữ nguyên (V14, quan sát).

**Bảng đường truy cập** (hiện trạng → xử lý):

| # | Đường truy cập | Hiện trạng (bằng chứng) | Cần xử lý | Quy tắc |
|---|---|---|---|---|
| 1 | `GET /cycles/{id}/results` | HRBP/Head, gồm dòng của mình, `MapSummary` trả điểm từng nguồn (`ResultService.cs:40-80`) | Lọc điểm theo A1, A2 | A1, A2 |
| 2 | `GET /cycles/{id}/nine-box` | Dựng từ (1) (`:82-110`) → thừa hưởng rò | Sửa tự động khi sửa (1) | A1, A2, A3 |
| 3 | `GET /results/{id}` | Chính chủ HRBP/Head được vào; summary giữ điểm nguồn (`:133,237`); HRBP thấy breakdown | 403 cho chính chủ trước công bố; DTO HRBP tổng hợp | A1, A2 |
| 4 | `GET /results/{id}/calibrations` (không dùng FE) | Chưa kiểm tra | Phải áp A1/A2 hoặc giữ Head-only | A2, A4 |
| 5 | `POST …/calibrate|review|approve` | Đã chặn tự thao tác (`:305,358,385`) | Giữ | — |
| 6 | `GET /employees/{id}/tracking` | Chính chủ: Published/Closed (đúng); HRBP/Head: Reviewing+ (`EmployeeService.cs:211-262`) | HRBP trước Approved không điểm (A2) | A2 |
| 7 | `GET /employees/{id}` | SysAdmin/Mentor nhận kết quả (`:147-190`) | SysAdmin không nhận dữ liệu đánh giá | A4 |
| 8 | `GET /employees/directory` | Chỉ kết quả Published/Closed (`:108-124`); SysAdmin thấy | Ẩn điểm cho SysAdmin thuần | A4 |
| 9 | `GET /dashboard` – `nineBoxSummary`, `pendingApprovalCount`, `cycleTrends` | Gồm mọi kết quả, cả kỳ Reviewing/Approved, cả mình (`ReportingService.cs:259-320`) | Trừ dòng của người xem (A3); HRBP chỉ từ Approved | A2, A3 |
| 10 | `GET /dashboard` – `latestMine*` | Chỉ Published/Closed (`:124-130`) | Giữ | — |
| 11 | `GET /reports/development` | Head only; dùng điểm kỳ Reviewing/Approved cho xu hướng, "Hiệu suất giảm", movement (`:50-90`), gồm cả người xem | Trừ dòng người xem; khi mở cho HRBP chỉ dùng kỳ Published/Closed | A2, A3 |
| 12 | `GET /reports/talent` (`GetTalentReportAsync`) | Không lọc trạng thái kỳ, không loại dòng mình (`:437-`) | Áp A1–A3 | A1–A3 |
| 13 | `GET /me/results`, `/me/history`, `/me/results/{id}` | Chỉ Published/Closed của chính mình (`:420-440`); FE không gọi | Giữ (D13) | — |
| 14 | `GET /cycles/{id}/progress` | HRBP/Head: trạng thái phiếu; cần kiểm tra không kèm điểm | Rà soát khi implement | A2 |
| 15 | `GET /assessment-tasks/*` | Evaluator; Head đọc phiếu người khác (không phải mình) (`CycleService.cs:916-934`); HRBP không | Giữ | A4 |
| 16 | Dashboard Mentor/Mentee, `MentoringService.GetByIdAsync` (kết quả của Mentee) | Published/Closed cho participant; Mentor cũ đọc dữ liệu hiện tại (`:118-121`) | Mentor cũ: chỉ sự kiện lịch sử (Mục 5.E3) | D11 |
| 17 | FE: CSV, drawer 9-Box, `ResultReviewPage` | Dùng DTO ở (1)(2)(3) | Sau khi BE đúng; FE không tự lọc thay BE | A5, A6 |

**Điều không suy ra được:** tên người xem không xuất hiện trong danh sách thiếu dữ liệu/"cần quan tâm" của chính mình trước công bố; số lượng tổng hợp không đổi theo kết quả của người xem (A3). Nhóm quá nhỏ (≤2 người) có thể bị suy ra dù đã loại dòng của mình; không xử lý ở đợt này `[?]` (ghi nhận ở Mục 14).

---

## 7. Hành động theo trạng thái

### 7.1 Kỳ đánh giá

| Trạng thái | HRBP | Head | Người được giao phiếu |
|---|---|---|---|
| **Draft** | Sửa thông tin/biểu mẫu, thêm/loại participant, **Mở kỳ**, **Hủy kỳ** | Xem cấu hình | — |
| **Open** | Theo dõi, Nhắc, Thay người/Miễn trừ, **Chuyển rà soát**, Hủy kỳ | Xem tiến độ | Điền/nộp phiếu |
| **Reviewing** | Xem tiến độ/độ phủ | Hiệu chỉnh, nhận xét, **Duyệt từng kết quả**, **Duyệt kỳ** (khi mọi kết quả Approved) | — |
| **Approved** | **Công bố** | Xem | — |
| **Published** | **Đóng** | Xem | Xem kết quả của mình |
| **Closed** / **Cancelled** | Xem | Xem | Xem kết quả (Closed) |

Ràng buộc: Head không calibrate/review/approve kết quả của chính mình (`ResultService.cs:305,358,385`); `Open` chặn khi chỉ có 1 Head và Head nằm trong kỳ (`CycleService.cs:491-500`).

### 7.2 Phiếu đánh giá (Task)
`Pending → Draft → Submitted`; `Superseded` (bị thay), `Waived` (miễn trừ). Evaluator điền khi kỳ Open. HRBP chỉ Thay người/Miễn trừ khi Pending/Draft và không phải phiếu Self.

### 7.3 Mục tiêu và IDP

| Đối tượng | Trạng thái | Chủ sở hữu (Mentee) | Mentor hiện tại |
|---|---|---|---|
| **IDP** | Draft | Kích hoạt; **Yêu cầu điều chỉnh** (mới, chỉ Draft) | Sửa nháp, Hủy nháp (mới trong UI), trả lời yêu cầu điều chỉnh |
| | Active | Xem (không có yêu cầu điều chỉnh, D12 giới hạn ở Draft) | Hủy mục tiêu → Tạo hạng mục thay thế (đã có) |
| | NeedsAttention | Xác nhận hạng mục thay thế | Tạo hạng mục thay thế |
| | Completed/Cancelled | Xem | Xem |
| **Mục tiêu** | Draft | Gửi xác nhận (nếu do mình tạo); sửa nháp (người tạo) | Sửa nháp (nếu do Mentor tạo) |
| | Pending | Xác nhận/Trả về (nếu do Mentor tạo) | Xác nhận/Trả về (nếu do Mentee tạo) |
| | InProgress | Cập nhật tiến độ, minh chứng, **Gửi nghiệm thu** (cần 100% + ≥1 minh chứng, BE đã ép) | Hủy |
| | InReview | — | **Hoàn thành** / **Yêu cầu sửa** / Hủy |
| | Completed/Cancelled | Xem | Xem |

HRBP/Head: chỉ xem mọi trạng thái.

### 7.4 Luồng yêu cầu điều chỉnh IDP (D12) `[TB — mới]`

Phạm vi: **chỉ IDP**; không thêm buổi hướng dẫn/đánh giá Mentor.

```text
Mentee ──(Yêu cầu điều chỉnh + lý do)──► Yêu cầu: Open
Mentor ──(Sửa nháp / Hủy nháp)──► Yêu cầu: Resolved   (kèm ghi chú tùy chọn)
Mentor ──(Từ chối + phản hồi)──► Yêu cầu: Declined               (Mentee vẫn kích hoạt được)
```

- **Phạm vi: chỉ IDP ở trạng thái Draft.** Không áp dụng cho Active/NeedsAttention (đã có luồng hạng mục thay thế); không mở rộng sang buổi hướng dẫn hay đánh giá Mentor.
- Điều kiện tạo: người gửi là **chủ IDP**; IDP đang **Draft**; **tối đa 1 yêu cầu Open** trên một IDP; lý do bắt buộc.
- Điều kiện xử lý: **Mentor hiện tại** của chủ IDP. Khi Mentor `PATCH` bản nháp (hoặc hủy nháp), yêu cầu được đánh dấu `Resolved`; khi IDP được kích hoạt hoặc hủy, mọi yêu cầu Open tự đóng.
- **Triển khai ở giai đoạn cuối** (Phase 4, sau các phần không cần migration) vì cần bảng mới; phần Sửa/Hủy nháp (không cần migration) triển khai trước.
- Hiển thị: banner trên chi tiết IDP cho cả hai bên; chip "Yêu cầu điều chỉnh" trong danh sách IDP của Mentor; thẻ dashboard Mentor "Yêu cầu điều chỉnh chờ xử lý".
- Audit: ghi `_audit.Add` như các hành động hiện có.
- API/DB: xem 11.3 (`[BE-14]`).

---

## 8. Điều hướng giữa các màn

| Từ | Đến | Ghi chú |
|---|---|---|
| Dashboard Head → "Kết quả cần rà soát" | `/cycles/:id/results?view=review` | |
| Dashboard Head/HRBP → "Chưa có IDP / chưa Mentor" | `/development?tab=idp|mentoring` | Sửa: hiện trỏ `/plans`, `/mentoring` |
| Dashboard Mentor → "Mentee" | `/mentoring?tab=mentees` | |
| Dashboard PM/TL → "Dự án phụ trách" | `/my/projects?tab=lead` | |
| Dự án của tôi (tab Phụ trách) → "Nhiệm vụ đánh giá" | `/tasks?projectId=…` | |
| Nhiệm vụ đánh giá → chi tiết dự án | `/projects/:id` (nội dung theo D8) | |
| Theo dõi phát triển → dòng IDP/mục tiêu | `/plans/:id`, `/goals/:id` | Chỉ xem với HRBP/Head |
| Theo dõi phát triển → "Nhân sự cần quan tâm" | `/employees/:id` (HRBP/Head) | |
| Nhân sự tôi hướng dẫn → Mentee | `/mentoring/:assignmentId` | |
| Chi tiết Mentee → IDP/mục tiêu | `/plans/:id`, `/goals/:id` | |
| Danh sách nhân sự (SysAdmin) → Xem hồ sơ | `/employees/:id` (Hồ sơ hành chính) | |
| Danh sách nhân sự (SysAdmin) → Cấp tài khoản | modal tại chỗ (không rời màn) | |
| Danh sách nhân sự (HRBP/Head) → Xem chi tiết | `/employees/:id` (`EmployeeTrackingView`) | |
| Chi tiết kết quả của chính mình | `/my/results` | Không đi qua `/results/:id/review` |
| `/mentoring` (HRBP/Head không có cờ hướng dẫn) | `/development?tab=mentoring` | |
| `/accounts` (HRBP/Head) | Màn "Không có quyền" (route guard) | |

Route cũ giữ nguyên hoạt động (D13): `/reports` (Head cũ → chuyển hướng tab cũ sang `/development`), `/my/history`, `/employees/:ownId`, `/mentoring` (HRBP/Head).

---

## 9. Hiển thị khi người dùng kiêm nhiều vai trò

### 9.1 Nguyên tắc
1. Mỗi **cờ** bật một khối nội dung; khối không loại trừ nhau (Mục 2.2).
2. Quyền **ghi** không tự cộng dồn từ quyền **xem**: Head xem dự án nhưng không sửa; HRBP kiêm Head vẫn không có quyền duyệt kết quả nếu thiếu cờ Head (đã đúng).
3. Cùng một màn nhưng khác ngữ cảnh phải **phân tab rõ** (ví dụ `/goals` "của tôi" vs "của Mentee").
4. Hành động đối với **chính mình** luôn bị chặn: duyệt/hiệu chỉnh kết quả của mình, xem kết quả của mình trước công bố.

### 9.2 Bảng tổ hợp thường gặp

| Tổ hợp | Điều chỉnh so với hiện tại |
|---|---|
| Head + Mentor | Có thêm "Nhân sự tôi hướng dẫn" (`/mentoring`) trong TRÁCH NHIỆM CỦA TÔI; dashboard thêm thẻ Mentee; **Theo dõi phát triển** hiển thị tab Mentoring (chỉ xem) cho toàn đơn vị – hai không gian phân biệt (của tôi vs giám sát) |
| HRBP + Mentor | Tương tự; HRBP có quyền ghi Mentoring ở Theo dõi phát triển |
| Head/HRBP + Mentee | "Người hướng dẫn của tôi" trong CÁ NHÂN |
| PM + Mentor | "Dự án của tôi" + "Nhân sự tôi hướng dẫn"; dashboard có cả thẻ dự án và Mentee |
| Mentor + Mentee | `/mentoring` có hai tab; sidebar có hai lối |
| HRBP + Head | Dashboard dạng tab; Kỳ đánh giá: HRBP có ghi (cờ HRBP), Head có duyệt (cờ Head); trên Tổng hợp kết quả không dòng nào là của chính mình về điểm |
| SysAdmin + HRBP/Head | Khối QUẢN TRỊ + khối role kia; hai mục "Nhân sự" nhãn khác nhau |
| Member + Mentee + PM (nhiều dự án) | "Dự án của tôi": tab Phụ trách (PM), Tham gia (Member), Lịch sử |

### 9.3 Đánh giá trong cùng một kỳ khi một người có nhiều vai trò
- Mỗi cặp *(người đánh giá, người được đánh giá, nguồn, dự án, khoảng thời gian, tỷ lệ phân bổ)* là một phiếu riêng (`CycleService.cs:1398-1580`). Người đánh giá có thể có nhiều phiếu cho cùng người được đánh giá (PM + TL + Mentor).
- `MyTasksPage` nhóm theo người, hiển thị nguồn bằng badge, tiến độ N/M; **không nhân đôi màn** theo vai trò.
- Head là người được đánh giá: dùng cơ chế chung; Head duyệt chéo khi có ≥2 Head (V2); không có dự án/Mentor thì "Thiếu dữ liệu" (V3).

---

## 10. Danh sách màn: giữ / sửa / gộp / tách / bổ sung / loại bỏ

**"Loại bỏ" = ẩn khỏi UI/sidebar, không xóa code, endpoint, DB (D13).**

### 10.1 Giữ nguyên
Dự án & phân bổ (quản lý), Chi tiết dự án (quản lý), Nhật ký (chức năng chính), Wizard thiết lập kỳ (HRBP), Theo dõi tiến độ kỳ, Tổng hợp kết quả (cấu trúc), Ma trận 9-Box (cấu trúc), Rà soát từng kết quả (`ResultReviewPage`), `MentoringPage` (quản lý, chuyển vào tab), `MyMentoringPage` (cấu trúc), chi tiết mục tiêu (luồng), Báo cáo nhân tài.

### 10.2 Sửa
| Màn | Nội dung |
|---|---|
| Dashboard (mọi role) | Ghép khối theo cờ; bỏ việc không thuộc trách nhiệm khỏi Head; sửa link `/plans`/`/mentoring` |
| Danh sách nhân sự | Hai giao diện (hành chính / theo dõi); bỏ điểm với SysAdmin; thêm cột Tài khoản; lý do vô hiệu hóa |
| Chi tiết nhân sự | SysAdmin → Hồ sơ hành chính; thêm chip trạng thái tài khoản cho HRBP/Head |
| Tài khoản | Chỉ SysAdmin; lọc/phân trang server |
| Dự án của tôi (`ProjectsPage` cá nhân) | Tab Phụ trách/Tham gia/Lịch sử; cột vai trò; lọc server |
| Chi tiết dự án | Che dữ liệu theo quan hệ (D8) |
| Rà soát & phê duyệt | Menu trỏ thẳng; ẩn nút chết; loại dòng của chính mình |
| Tổng hợp kết quả / 9-Box | Ẩn điểm của chính mình; HRBP chỉ tổng hợp (từ Approved) |
| Chi tiết Mentee | Tách tab IDP / Mục tiêu; thêm hành động Mentor; chế độ lịch sử Mentor cũ |
| Chi tiết IDP, chi tiết mục tiêu | Sửa/Hủy nháp; Yêu cầu điều chỉnh |
| `GoalsPage`, `PlansPage` | `scope`; tab Mentee chỉ cho Mentor |
| Kỳ đánh giá | Tổng/tìm kiếm; Hủy kỳ; chế độ chỉ xem cho Head |
| Nhiệm vụ đánh giá | Lọc theo dự án |

### 10.3 Gộp
| Gộp | Thành |
|---|---|
| `/my/results` + `/my/history` + Hồ sơ cá nhân (`/employees/:ownId`) | Kết quả & lịch sử của tôi (một màn nhiều tab) |
| Mentoring Head (menu) + tab Mentoring trong Phát triển & báo cáo + Mentoring HRBP (menu) | Tab Mentoring trong Theo dõi phát triển (D7) |
| Tab IDP trong Phát triển & báo cáo của Head + danh sách IDP của HRBP (vào bằng URL) | Tab IDP trong Theo dõi phát triển |
| Dashboard HRBP + Dashboard Head cho người kiêm hai role | Dashboard dạng tab |

### 10.4 Tách
| Tách | Thành |
|---|---|
| Chi tiết nhân sự | Hồ sơ hành chính (SysAdmin) / Theo dõi năng lực (còn lại) |
| "Phát triển & báo cáo" (Head) | Theo dõi phát triển (`/development`) + Báo cáo nhân tài (`/reports`) |
| `MentoringHome` (chia theo `people`) | Cá nhân (`/mentoring`) và Quản lý (`/development?tab=mentoring`) |
| Tab "Kế hoạch & mục tiêu" trong Chi tiết Mentee | IDP và Mục tiêu |
| `GoalsPage`/`PlansPage` | "Của tôi" và "Giám sát (scope=all)" |

### 10.5 Bổ sung
| Bổ sung | Loại |
|---|---|
| Menu **Dự án của tôi** cho Member (`/my/projects`) | FE + cờ |
| Nhóm CÁ NHÂN cho HRBP/Head (và SysAdmin khi có) | FE |
| **Hồ sơ hành chính** SysAdmin | FE (BE có sẵn) |
| **Theo dõi phát triển** cho HRBP | FE + BE (mở báo cáo) |
| Tab **Lịch sử hướng dẫn** (Mentor cũ) | FE + BE |
| Drawer **Người cần chấm** (PM/TL) | FE (dùng API có sẵn) |
| Sửa/Hủy nháp IDP, Sửa nháp mục tiêu | FE (BE có sẵn) |
| **Yêu cầu điều chỉnh IDP** | FE + BE + DB |
| Hủy kỳ | FE (BE có sẵn) |
| Cấp tài khoản từ Danh sách nhân sự | FE |
| Lọc nâng cao nhật ký | BE+FE, tùy chọn |

### 10.6 Loại bỏ (ẩn)
| Ẩn | Lý do |
|---|---|
| Mục "Tài khoản" ở sidebar HRBP và avatar HRBP/Head; route `/accounts` cho họ | D4 |
| Mục "Mentoring" riêng của Head | D7 |
| Tab "Báo cáo" bọc trong Phát triển của Head (chuyển ra `/reports`) | Gộp |
| Cột Performance/Potential/9-Box cho SysAdmin | D2 |
| Nút "Yêu cầu bổ sung" (disabled) và nút "Công bố" disabled khi chưa duyệt | Nút chết |
| Tab "Mục tiêu được giao" với người không phải Mentor | Luôn trống |

Không xóa (D13): `GET /me/results`, `/me/results/{id}`, `/me/history`, `GET /assessment-tasks`, `GET /results/{id}/calibrations`, `GET /projects/{id}/assignments`, các kiểm tra HRBP trong role-assign/reset.

---

## 11. Thay đổi kỹ thuật cần thiết

### 11.1 Frontend

| ID | Thay đổi | Tái dụng | Ưu tiên |
|---|---|---|---|
| FE-1 | **Sidebar ghép khối theo cờ**, dedupe, bỏ `if/else if` (`MainLayout.tsx:72-142`); bỏ mục Tài khoản khỏi avatar HRBP/Head | Khối hiện có, chỉ tổ chức lại | P0 |
| FE-2 | Route guard: `/accounts` chỉ SysAdmin; `workspaceAccess.accounts` | `ProtectedRoute` | P0 |
| FE-3 | `MentoringHome`: theo cờ Mentor/Mentee/lịch sử; HRBP/Head không cờ → redirect `/development?tab=mentoring` | `MyMentoringPage`, `MentoringPage` | P0 |
| FE-4 | `PlansPage`/`GoalsPage`: tham số `scope`; ẩn tab Mentee với non-Mentor; nút tạo theo quyền | cùng component | P1 |
| FE-5 | Chi tiết IDP/mục tiêu: Sửa nháp, Hủy nháp; Yêu cầu điều chỉnh (khi BE-14) | `PlanDetailPage`, `GoalDetailPage` | P1 |
| FE-6 | Dự án của tôi: tab Phụ trách/Tham gia/Lịch sử + cột vai trò + drawer Người cần chấm | `ProjectsPage` nhánh cá nhân, `my-grouped` | P1 |
| FE-7 | Hủy kỳ; sửa tìm kiếm/tổng ở `HeadCycles` | `HeadCycles` | P2 |
| FE-8 | Head xem cấu hình: nhãn read-only, ẩn hướng dẫn thao tác | `HrbpSetup` | P2 |
| FE-9 | Nhãn tab form theo nguồn + thời gian; lọc theo dự án ở Nhiệm vụ đánh giá | `TaskFormPage`, `MyTasksPage` | P2 |
| FE-10 | Tài khoản: lọc server, chọn nhân sự server-search; tách modal "Cấp tài khoản" dùng chung | `AccountsPage` | P2 |
| FE-11 | `DevelopmentMonitor` (từ `HeadDevelopment`): tab Tổng quan/IDP/Mục tiêu/Mentoring; dùng chung HRBP/Head | `HeadDevelopment` | P1 |
| FE-12 | Danh sách nhân sự: hai giao diện, cột Tài khoản, ô lý do vô hiệu hóa | `HeadEmployeeDirectory`, `EmployeesPage` | P1 |
| FE-13 | `EmployeeDetailPage`: chọn Hồ sơ hành chính / Tracking; tách `EmployeeProfileCard` | `EmployeeTrackingView` | P1 |
| FE-14 | Dashboard ghép khối + tab khi ≥2 khối quản lý; sửa link | `DashboardPage`, Hrbp/Head | P1 |
| FE-15 | Gộp `/my/results`/`/my/history`/hồ sơ thành một màn nhiều tab; ẩn nút chết | `EmployeeTrackingView` | P2 |
| FE-16 | `HeadCycleReview`: menu trỏ thẳng; loại dòng của chính mình (nếu BE chưa lọc) | cùng component | P0 |

### 11.2 Backend và API

| ID | Thay đổi | File chính | Ưu tiên |
|---|---|---|---|
| BE-1 | **Che kết quả của chính người xem trước Published trên MỌI đường (Mục 6B)**: helper `ResultVisibility`; `BuildResultDetailDto`, `ListCycleResults`, `NineBox`, `GetTracking`, dashboard (`nineBoxSummary`, `cycleTrends`), `GetDevelopmentReport`, `GetTalentReport`; trừ dòng người xem khỏi tổng hợp | `ResultService.cs:40,81,133,210,237`; `ReportingService.cs:50-90,259-320,437-` | **P0 (Phase 1)** |
| BE-2 | **HRBP dữ liệu tổng hợp**: HRBP không nhận breakdown nguồn/nhận xét/calibration/điểm nguồn trong `MapSummary`; điểm tổng hợp từ Approved | `ResultService.cs:133,195-210`, `EmployeeService.GetTracking` | **P0 (Phase 1)** |
| BE-3 | Danh sách nhân sự: bỏ điểm khi người gọi chỉ là SysAdmin | `EmployeeService.cs:97-124` | P0 |
| BE-4 | `GetByIdAsync`: bỏ trường đánh giá khi người gọi chỉ là SysAdmin (không phải chính chủ/Mentor/HRBP/Head) | `EmployeeService.cs:147-190` | P0 |
| BE-6 | `GET /users` chỉ SysAdmin; thêm tham số lọc server (role, active, mustChange); **không** trả `rolesMask`/cờ tài khoản chi tiết cho HRBP/Head ở `EmployeeDto` (chỉ `hasAccount`, `accountActive`) `[?]` kiểm tra DTO | `EmployeeService.cs:579` | P1 |
| BE-7 | `GetByIdAsync` dự án che theo quan hệ người xem (PM/TL hiện tại: nhân sự + vai trò + thời gian + phân bổ; Member/PM-TL cũ: thông tin cơ bản đội + dòng của mình) | `ProjectService.cs:86-106,1032-1041` | P1 (Phase 3; che dữ liệu nhạy cảm có thể đưa Phase 1) |
| BE-7a | `GET /projects`: `mine`, `role`, `scope=active|history` server-side | `ProjectService.cs:44-48` | P1 |
| BE-8 | Mentor cũ: `GetByIdAsync` trả **danh sách sự kiện lịch sử** trong cửa sổ (Mục 5.E3), không trả trạng thái hiện tại; `my-mentees?includeEnded` | `MentoringService.cs:65-72,118-121` | **P0 phần chặn rò (Phase 1)**; P1 phần UI lịch sử (Phase 4) |
| BE-9 | `IdpService.ListAsync`/`GoalService.ListAsync`: `scope=mine|mentees|all` (`all` chỉ HRBP/Head) | `IdpService.cs:64-72`, `GoalService.cs:49-57` | P1 |
| BE-10 | `GET /reports/development` mở cho HRBP | `ReportingService.cs:23` | P1 |
| BE-11 | Cờ capabilities mới (`hasProjectHistory`, `hasMentorHistory`, `hasMenteeHistory`, tách PM/TL, `hasPersonalWorkspace`); tùy chọn lọc dự án Active cho `isCurrentPm/Tl` | `AuthService.cs:276-316`, DTO `UserCapabilities` | P0 |
| BE-12 | **Chặn tự tham chiếu của HRBP**: không thêm/loại participant là chính mình; không Thay người/Miễn trừ phiếu mà mình là người được đánh giá | `CycleService.cs:261,337,1082,1170` | **P0 (Phase 1)** — đây là kiểm soát nghiệp vụ, không phải cải thiện UI |
| BE-13 | `WaiveTask` từ chối phiếu Self (đồng nhất với Replace); Replace chỉ nhận người có quyền phù hợp nguồn Head | `CycleService.cs:1103,1118,1168-1175` | **P0 (Phase 1)** |
| BE-14 | **Yêu cầu điều chỉnh IDP (chỉ IDP Draft)**: `POST /development-plans/{id}/adjustment-requests`, `POST /development-plan-adjustment-requests/{id}/resolve`; DTO chi tiết IDP gồm yêu cầu Open gần nhất; **cần migration** | `IdpService`, `IdpController` mới | **Cuối Phase 4 (sau cùng)** |
| BE-18 | `GET /my-cycles` không trả kỳ Draft cho người không phải HRBP/Head | `CycleService.cs:793` | P3, tùy chọn |
| BE-19 | `GET /dashboard` thêm trường PM/TL (dự án phụ trách, người cần chấm) và Mentor (Mentee, mục tiêu chờ nghiệm thu, yêu cầu điều chỉnh chờ xử lý) | `ReportingService.cs:104-359` | P1 |
| BE-19b | Nhật ký: DTO/tham số lọc ngày, actor, payload | `ReportingService.cs:370-412` | P3, tùy chọn |

Không có endpoint nào bị xóa hoặc đổi tên (D13). Các thay đổi chỉ **thêm tham số tùy chọn** hoặc **thu hẹp dữ liệu trả về**; client cũ vẫn gọi được.

### 11.3 Cơ sở dữ liệu

| Hạng mục | Cần? | Ghi chú |
|---|---|---|
| **Cờ capabilities, `scope`, cửa sổ Mentor cũ, che dữ liệu dự án/kết quả** | **Không** | Tính từ bảng hiện có (`ProjectAssignment`, `MentorAssignment`, `Feedback`, `DevelopmentGoal`, `DevelopmentPlan`, `AssessmentResult`) |
| **Yêu cầu điều chỉnh IDP (D12)** | **1 bảng mới** `DevelopmentPlanAdjustmentRequest` | Cột đề xuất: `Id`, `PlanId`, `PlanItemId?`, `RequestedById`, `Reason`, `Status` (Open/Resolved/Declined), `ResolvedById?`, `ResolvedAt?`, `ResponseNote?`, `CreatedAt`, `RowVersion`; chỉ mục `(PlanId, Status)`; ràng buộc 1 Open/Plan (chỉ mục duy nhất có điều kiện hoặc kiểm tra ở service). Phương án thay thế **không thêm bảng**: lưu 2–3 cột nullable trên `DevelopmentPlan` + `_audit` làm lịch sử, nhưng mất lịch sử nhiều lần yêu cầu. `[MĐ-8]` |
| Khóa tài khoản độc lập | Hoãn (D9) | — |
| Mô hình nhóm TL, buổi hướng dẫn, đánh giá Mentor | Không (D10, D12) | — |

Tài liệu này **không** tạo migration. Migration (nếu chốt phương án bảng) thực hiện ở giai đoạn implement.

### 11.4 Kế hoạch triển khai theo Phase

Nguyên tắc xuyên suốt: không xóa endpoint/dữ liệu; không refactor ngoài phạm vi; giữ dữ liệu demo; tận dụng component sẵn có; kiểm tra BE + FE + test (unit/API/Playwright với tài khoản demo) sau **mỗi** phase; báo cáo tiến độ + thay đổi + kết quả kiểm thử sau mỗi phase; **báo cáo trước** khi đổi DB hoặc công thức tính điểm (hiện không có thay đổi nào ở hai loại này trừ BE-14 ở cuối Phase 4).

| Phase | Nội dung | Hạng mục |
|---|---|---|
| **1** | Phân quyền, bảo mật dữ liệu, multi-role, điều hướng | BE-1, BE-2, BE-3, BE-4, BE-6 (giới hạn `/users` + route), BE-8 (phần chặn rò Mentor cũ), BE-11 (cờ năng lực), BE-12, BE-13; FE-1 (sidebar độc lập), FE-2, FE-3, FE-16, route `/admin/employees`, redirect có điều kiện |
| **2** | Màn SysAdmin, HRBP, Head | FE-12, FE-13 (hồ sơ hành chính), FE-10, FE-8, FE-7, FE-11 (Theo dõi phát triển) + BE-9, BE-10 |
| **3** | Màn PM, TL, Member, Dự án của tôi | FE-6, BE-7, BE-7a, drawer người cần chấm, FE-9 |
| **4** | Mentor, Mentee, Mentoring, IDP, mục tiêu | Tab Lịch sử hướng dẫn (BE-8 UI), FE-4, FE-5 (Sửa/Hủy nháp IDP, sửa nháp mục tiêu), tách tab IDP/Mục tiêu; **cuối cùng:** BE-14 + FE-5 (Yêu cầu điều chỉnh, **chỉ IDP Draft**, có migration, báo cáo trước khi chạy) |
| **5** | Dashboard, UI/UX, component dùng chung, trạng thái, bảng, tab, popup, điều hướng | BE-19, FE-14, FE-15, đồng bộ trạng thái rỗng/loading/lỗi |
| **6** | Kiểm thử toàn hệ thống theo role và tổ hợp kiêm nhiệm | Playwright: từng role + tổ hợp (Mục 12); bổ sung dữ liệu test cho tổ hợp chưa có trong demo |

Các mục tùy chọn (V13–V15, BE-18, BE-19b) chỉ làm khi còn thời gian và không thuộc điều kiện hoàn thành.

---

## 12. Trường hợp nghiệp vụ phức tạp và tiêu chí kiểm thử

Quy ước: **G** = Given, **W** = When, **T** = Then.

### 12.1 Sidebar và không gian cộng dồn

| ID | Kịch bản | Kết quả mong đợi |
|---|---|---|
| TC-N1 | **G** Head kiêm Mentor có 2 Mentee. **W** đăng nhập | Sidebar có "Nhân sự tôi hướng dẫn" trong TRÁCH NHIỆM; `/mentoring` hiển thị 2 Mentee, **không** hiển thị màn quản lý Mentoring |
| TC-N2 | **G** HRBP thuần, không Mentor. **W** vào `/mentoring` | Chuyển hướng `/development?tab=mentoring` |
| TC-N3 | **G** HRBP/Head. **W** xem sidebar | Có nhóm PHÁT TRIỂN CÁ NHÂN (Mục tiêu, Kế hoạch, Kết quả); **không** có mục "Tài khoản" |
| TC-N4 | **G** Member có assignment Member ở dự án A, **chưa có phiếu nào**. **W** đăng nhập | "Dự án của tôi" có (`hasProjectHistory`); tab Tham gia hiển thị A; không có tab Phụ trách; "Nhiệm vụ đánh giá" có, trạng thái rỗng |
| TC-N5 | **G** SysAdmin thuần (mask 9, không quan hệ nghiệp vụ cá nhân). **W** xem sidebar | Chỉ QUẢN TRỊ; không nhóm CÁ NHÂN; `/my/results` hiển thị thông báo rõ ràng, **không** là lỗi "không thể tải dữ liệu" |
| TC-N8 | **G** Người từng là Mentor (assignment đã kết thúc), hiện không có Mentee/phiếu. **W** xem sidebar | "Nhân sự tôi hướng dẫn" có (`hasMentorHistory`); tab hiện tại trống, tab Lịch sử có dữ liệu |
| TC-N9 | **G** Người đã rời dự án, không còn phân công | "Dự án của tôi" có, tab Lịch sử |
| TC-N10 | **G** SysAdmin được phân công làm Member dự án. **W** xem sidebar | Xuất hiện "Dự án của tôi" và nhóm CÁ NHÂN tương ứng; vẫn có đủ QUẢN TRỊ |
| TC-N11 | **G** SysAdmin + HRBP. **W** mở `/admin/employees` và `/employees` | Hai giao diện **khác nhau** (hành chính vs theo dõi); không giao diện nào bị chọn theo ưu tiên role |
| TC-N12 | **G** HRBP + Mentor. **W** mở `/mentoring` và `/development?tab=mentoring` | `/mentoring` = Mentee của tôi; `/development?tab=mentoring` = quản lý Mentor toàn đơn vị; hai route không hoán đổi |
| TC-N6 | **G** PM + Mentor + Mentee. **W** xem sidebar | Mỗi mục xuất hiện **đúng một lần**; "Nhiệm vụ đánh giá" một mục |
| TC-N7 | **G** SysAdmin + HRBP. **W** xem sidebar | Hai mục nhân sự (hành chính / theo dõi) với nhãn và route khác nhau; "Tài khoản" có (từ cờ SysAdmin) |

### 12.2 Phân quyền dữ liệu đánh giá (D5, D2)

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-R1 | **G** Kỳ Reviewing; Head có kết quả. **W** Head mở Rà soát | Dòng của chính Head **không** có trong danh sách; `GET /results/{headResultId}` bởi chính Head trả 403 |
| TC-R2 | **G** Như R1. **W** Head mở 9-Box | Không có ô của chính Head trước Published |
| TC-R3 | **G** Kỳ Reviewing. **W** HRBP gọi `GET /results/{id}` người khác | DTO tổng hợp: không có breakdown nguồn, nhận xét phiếu, calibration; điểm ẩn trước Approved |
| TC-R4 | **G** Kỳ Approved. **W** HRBP xem Tổng hợp | Thấy Performance/Potential/Hạng/9-Box tổng hợp; không có đường vào breakdown |
| TC-R5 | **G** Kỳ Published. **W** Head/HRBP xem kết quả của chính mình | Thấy hạng, Performance, Potential, 9-Box, nhận xét tổng hợp; **không** điểm từng nguồn |
| TC-R6 | **G** SysAdmin thuần. **W** mở danh sách nhân sự | Không có cột điểm/9-Box/Mentor; mở "Xem hồ sơ" thấy Hồ sơ hành chính, **không** thấy lỗi 403 |
| TC-R7 | **G** SysAdmin thuần. **W** gọi `GET /employees/{id}` | Không có `FinalPerformance/Potential/Box/Summary` |
| TC-R8 | **G** HRBP/Head. **W** gọi `GET /users` | 403 |
| TC-R9 | **G** Mentor hiện tại. **W** xem Mentee | Chỉ kỳ Published; không điểm từng nguồn |
| TC-R10 | **G** Kỳ Reviewing; Head H có kết quả. **W** H gọi `GET /dashboard`, `/reports/development`, `/reports/talent` | Tổng hợp (đếm 9-Box, xu hướng, "cần quan tâm") **không** gồm kết quả của H; thêm/bớt kết quả của H không làm đổi số liệu H nhìn thấy |
| TC-R11 | **G** Như R10 nhưng người gọi là HRBP có kết quả riêng | Tương tự; HRBP chỉ thấy tổng hợp từ Approved |
| TC-R12 | **G** Kỳ Reviewing. **W** Head xuất CSV Rà soát và CSV 9-Box | CSV không có dòng của chính Head; không có cột điểm nguồn cho HRBP |
| TC-R13 | **G** Head H mở drawer "thiếu dữ liệu"/ô 9-Box ở kỳ Reviewing | Không có tên H; link `/results/{idCủaH}/review` không tồn tại trong UI và trả 403 nếu gọi tay |
| TC-R14 | **G** HRBP gọi `GET /cycles/{id}/results` kỳ Reviewing | Không có `PmScore/TlScore/HeadScore/MentorScore/Raw*`, không `HasCalibration` chi tiết; trạng thái/độ phủ có |
| TC-R15 | **G** Người dùng bất kỳ (kể cả HRBP/Head) gọi API kết quả của chính mình trước Published | Không nhận được điểm/hạng/ô; sau Published nhận hạng, Performance, Potential, nhận xét tổng hợp |

### 12.3 Mentoring và Mentor cũ (D11)

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-M1 | **G** Mentor A hướng dẫn X từ 01/03 đến 30/06 rồi kết thúc; mục tiêu G1 tạo 15/05 (hoàn thành 20/09, sau cửa sổ); mục tiêu G2 tạo 10/09 bởi Mentor B. **W** A mở Lịch sử hướng dẫn → X | Thấy sự kiện "tạo G1 – 15/05" và các phản hồi/cập nhật tiến độ có mốc trong cửa sổ. **Không** thấy sự kiện hoàn thành G1 (20/09), **không** thấy `Status`/`Progress` hiện tại của G1, **không** thấy G2, IDP hiện tại, hồ sơ năng lực |
| TC-M2 | **G** Như M1. **W** A cố ghi phản hồi/tạo mục tiêu | Bị chặn (BE và UI) |
| TC-M3 | **G** Kỳ Q2 (quan sát 01/04–30/06) **công bố 10/07**; A là Mentor 01/03–30/06. **W** A xem lịch sử X | **Không** thấy kết quả Q2 (công bố sau cửa sổ). Nếu công bố 20/06 → thấy hạng/Performance/Potential như đã công bố, không điểm nguồn |
| TC-M7 | **G** Loại dữ liệu không có dấu thời gian lưu (ví dụ năng lực hiện tại, tiêu đề đã sửa) | Không hiển thị ở chế độ lịch sử; API trả danh sách sự kiện, không trả đối tượng hiện tại |
| TC-M8 | **G** Mentor A cũ gọi API `GET /mentoring/{id}` của assignment đã kết thúc | DTO ở chế độ lịch sử (chỉ danh sách sự kiện); không có trường `goals[].status/progress`, `plans[].status`, `competencies` |
| TC-M4 | **G** Mentor A là mentor của X và X cũng là Mentor của A | Hai tab trong `/mentoring`; không có xung đột dữ liệu |
| TC-M5 | **G** Đổi Mentor giữa kỳ (A → B). **W** kết thúc kỳ | Có hai phiếu Mentor theo từng đoạn thời gian; A điền phiếu đoạn mình; B đoạn của B |
| TC-M6 | **G** Mentee X mở `/mentoring/:id` của assignment người khác | 403 |

### 12.4 IDP và mục tiêu

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-I1 | **G** IDP Draft do Mentor tạo. **W** Mentor sửa nháp / hủy nháp | Thành công; hủy nháp bắt buộc lý do; audit ghi nhận |
| TC-I2 | **G** IDP Draft. **W** Mentee Yêu cầu điều chỉnh có lý do | Yêu cầu Open; Mentor thấy banner/chip; không tạo được yêu cầu thứ hai khi đã có Open |
| TC-I3 | **G** Yêu cầu Open trên IDP Draft. **W** Mentor sửa nháp | Yêu cầu được đánh dấu Resolved; Mentee kích hoạt được |
| TC-I4 | **G** Yêu cầu Open. **W** Mentor Từ chối kèm phản hồi | Declined; Mentee vẫn có thể kích hoạt |
| TC-I5 | **G** IDP Active, mục tiêu Cancelled → NeedsAttention. **W** Mentor tạo hạng mục thay thế | Mentee xác nhận (luồng hiện có không đổi); **không** có nút "Yêu cầu điều chỉnh" ở IDP Active/NeedsAttention |
| TC-I11 | **G** IDP có yêu cầu Open; **W** Mentee kích hoạt hoặc Mentor hủy nháp | Yêu cầu tự đóng; không còn Open |
| TC-I6 | **G** HRBP/Head. **W** mở IDP trong Theo dõi phát triển | Chỉ xem; không có nút Tạo/Sửa/Hủy/Kích hoạt/Yêu cầu |
| TC-I7 | **G** Mục tiêu Draft do Mentor tạo, Mentee Trả về → Draft. **W** Mentor sửa nháp | Sửa được trong UI (PATCH có sẵn) |
| TC-I8 | **G** Mục tiêu InProgress, tiến độ 90%. **W** Gửi nghiệm thu | Bị từ chối `PROGRESS_NOT_COMPLETE`; không có minh chứng → `EVIDENCE_REQUIRED` (BE đã ép) |
| TC-I9 | **G** Member không phải Mentor. **W** vào `/goals` | Không có tab "Mục tiêu của Mentee" |
| TC-I10 | **G** HRBP kiêm Mentor. **W** `/plans` | Chỉ IDP của mình + của Mentee; **không** toàn đơn vị (xem ở Theo dõi phát triển) |

### 12.5 Dự án, PM/TL, nhiều vai trò (D8, D10)

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-P1 | **G** Người dùng là PM dự án A, TL dự án B, Member dự án C | "Dự án của tôi": Phụ trách = A, B (cột vai trò PM/TL); Tham gia = C |
| TC-P2 | **G** Member trong dự án có 5 người. **W** mở chi tiết dự án | Thấy thông tin dự án, PM/TL, thông tin cơ bản của đội (tên, chức danh, vai trò, đang tham gia/đã rời) và **thời gian + tỷ lệ phân bổ của chính mình**; JSON response **không** chứa `allocationPercent`, `startOn`, `endOn`, `endReason` của người khác; không có dữ liệu đánh giá |
| TC-P3 | **G** PM/TL hiện tại của dự án X. **W** mở chi tiết X | Thấy danh sách nhân sự với **vai trò, thời gian, tỷ lệ phân bổ**; không thấy `EndReason`/`NeedsAllocationReview`/`AssignedByName`; không có điểm/hạng/9-Box |
| TC-P4 | **G** PM cũ (assignment đã kết thúc). **W** mở dự án | Như Member: chỉ dòng của chính mình có phân bổ; **không** thấy phân bổ của người khác |
| TC-P9 | **G** Người dùng là PM dự án A và Member dự án B. **W** mở chi tiết B | Chỉ quyền Member ở B (không thấy phân bổ của đồng đội); ở A có quyền PM |
| TC-P10 | **G** Member không có phiếu đánh giá nào (kỳ chưa mở) nhưng có assignment | Menu "Dự án của tôi" vẫn hiển thị; "Nhiệm vụ đánh giá" hiển thị trạng thái rỗng |
| TC-P5 | **G** Dự án đã đóng nhưng assignment PM còn mở. **W** đăng nhập | Với tùy chọn BE-11 (lọc Active): không còn tab Phụ trách; vẫn thấy ở Lịch sử |
| TC-P6 | **G** Head xem dự án. **W** bấm Tạo/Đổi loại/Đóng/Phân công | Không có nút hoặc disabled; gọi API trực tiếp → 403 `HRBP_REQUIRED` |
| TC-P7 | **G** Dự án có 2 TL. **W** sinh phiếu | Mỗi Member có phiếu từ **mỗi** TL, trọng số chia theo ngày (D10 – không thay đổi) |
| TC-P8 | **G** Lọc loại dự án ở "Dự án của tôi". **W** phân trang | Tổng và số trang đúng (server-side) |

### 12.6 Thay đổi vai trò giữa kỳ (V16, V21)

**Nguyên tắc snapshot (V21):** phiếu/segment được **tính lúc mở kỳ**. Thay đổi phân công **trước khi mở kỳ** (kỳ Draft) được phản ánh khi mở. Thay đổi **sau khi mở kỳ** không sinh lại phiếu, chỉ cảnh báo; ngoại lệ duy nhất là HRBP Thay người/Miễn trừ từng phiếu.

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-X1 | **G** Kỳ quan sát 01/04–30/06 đang **Draft**. Member được đổi thành TL từ 15/05 **trước khi** HRBP Mở kỳ. **W** Mở kỳ | Segment Member 01/04–14/05 (PM và TL đánh giá) và segment TL 15/05–30/06 (PM đánh giá), sinh đúng theo phân công tại thời điểm mở |
| TC-X2 | **G** Kỳ đã **Open**. PM A kết thúc 31/05, PM B bắt đầu 01/06 **sau khi** mở. **W** kết thúc kỳ | Snapshot giữ nguyên: PM A có phiếu cho cả đoạn đã tính khi mở; PM B **không** có phiếu; HRBP thấy cảnh báo; đây là **hành vi đúng của snapshot**, không phải lỗi. Muốn PM B chấm: HRBP dùng **Thay người** trên phiếu hiện có |
| TC-X6 | **G** Kỳ đã Open; Member đổi sang TL sau khi mở | Phiếu không đổi; Member vẫn được đánh giá theo vai trò tại thời điểm mở; "Dự án của tôi" hiển thị vai trò mới (tab Phụ trách) nhưng `Nhiệm vụ đánh giá` không có phiếu TL mới |
| TC-X7 | **G** Assignment bị kết thúc sau khi mở kỳ, **người đó có phiếu chưa nộp** | Phiếu vẫn thuộc người đó (theo snapshot); HRBP có thể Thay người/Miễn trừ nếu không còn khả năng |
| TC-X3 | **G** Người dùng đang PM, đến giữa kỳ thôi PM. **W** làm mới phiên | `isCurrentPm` đổi; menu "Dự án của tôi" **vẫn còn** (`hasProjectHistory`), tab Phụ trách trống; phiếu đã giao vẫn còn trong Nhiệm vụ đánh giá |

| TC-X4 | **G** Một người vừa là PM, TL (hai dự án) và Mentor của cùng một Member trong kỳ | Ba phiếu riêng cho Member đó; hiển thị 1 hàng người với 3 badge nguồn; tổng tiến độ 3/N |
| TC-X5 | **G** Replace evaluator cho phiếu đã có | Phiếu cũ Superseded; phiếu mới Pending; người thay không phải chính người được đánh giá |
| TC-X8 | **G** Một Member ở dự án A (PM = P1, TL = T1) giai đoạn 01/04–30/06; dự án có đúng 1 PM và 1 TL tại mỗi ngày (BR-ALLOC-04) | Mỗi nguồn sinh đúng một phiếu theo khoảng thời gian; coverage không vượt 100%; không nhân đôi trọng số (V19) |
| TC-X9 | **G** Kiểm tra dữ liệu seed/import có 2 TL chồng ngày trên một dự án (bypass service) | Báo cáo kiểm tra dữ liệu `[?]`; không sửa công thức; xử lý ở tầng dữ liệu nếu tồn tại |

### 12.6B Tự tham chiếu của HRBP, miễn trừ Self, thay người (ưu tiên cao, Phase 1)

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-S1 | **G** HRBP là participant của kỳ Draft. **W** HRBP thêm/loại chính mình qua `AddParticipants`/`Exclude` | Bị chặn (BE) với mã lỗi rõ; UI không cung cấp thao tác trên dòng của mình |
| TC-S2 | **G** Kỳ Open, phiếu của HRBP (HRBP là **người được đánh giá**). **W** HRBP Thay người / Miễn trừ phiếu đó | Bị chặn |
| TC-S3 | **G** Phiếu nguồn Self. **W** HRBP gọi `waive` bằng API | Bị chặn `SELF_TASK_NOT_WAIVABLE` (đồng nhất với Replace, `CycleService.cs:1103`) |
| TC-S4 | **G** Phiếu nguồn Head. **W** HRBP thay người bằng người không có quyền Head | Bị chặn trước khi lưu (`CycleService.cs:1118`); UI chỉ liệt kê người hợp lệ |
| TC-S5 | **G** Kỳ Published chứa kết quả của HRBP. **W** HRBP Công bố/Đóng | Cho phép (HRBP không duyệt điểm); HRBP không thấy điểm của mình trước Published (A1) |

### 12.7 Head được đánh giá cùng kỳ (V2, V3)

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-H1 | **G** Hệ thống có 1 Head active; Head nằm trong participants. **W** Mở kỳ | Bị chặn `SOLE_HEAD_INCLUDED` |
| TC-H2 | **G** 2 Head (A, B) cùng trong kỳ. **W** Reviewing | A duyệt/hiệu chỉnh kết quả của B và ngược lại; không ai duyệt của chính mình; A không thấy kết quả của A trong danh sách rà soát |
| TC-H3 | **G** TC-H2. **W** A bấm Duyệt kỳ khi kết quả của B chưa Approved | Bị chặn `UNAPPROVED_RESULTS` |
| TC-H4 | **G** Head không có dự án, không có Mentor. **W** Kết thúc kỳ | Kết quả "Thiếu dữ liệu" với lý do `INSUFFICIENT_PROJECT_PARTICIPATION` / `INSUFFICIENT_MENTOR_COVERAGE`; Head thấy lý do ở kết quả của mình **chỉ sau Published** |
| TC-H5 | **G** Head là Head phụ trách dự án X. **W** Mở kỳ | Head có phiếu **Head→PM** cho PM của X; không có phiếu cho chính mình |
| TC-H6 | **G** Head kiêm Mentor/PM của một dự án | Phiếu theo từng nguồn; Head điền được phiếu được giao nhưng không đọc nội dung phiếu của chính mình bị đánh giá |
| TC-H7 | **G** HRBP có kết quả trong kỳ. **W** HRBP Công bố | Cho phép (HRBP không duyệt); HRBP không thấy điểm của chính mình trước Published (BE-1) |

### 12.8 Tài khoản và hồ sơ (D2, D4)

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC-A1 | **G** HRBP. **W** vào `/accounts` | "Không có quyền" |
| TC-A2 | **G** HRBP mở hồ sơ nhân sự | Chip "Tài khoản: Hoạt động/Chưa có"; không hiển thị vai trò/mật khẩu |
| TC-A3 | **G** SysAdmin Vô hiệu hóa nhân sự | Phải nhập lý do; lý do lưu vào nhật ký |
| TC-A4 | **G** Có > 100 nhân sự chưa có tài khoản. **W** Cấp tài khoản | Tìm được nhân sự thứ 101 trở đi |
| TC-A5 | **G** Bộ lọc Vai trò=HRBP ở Tài khoản với >100 tài khoản | Kết quả đúng toàn bộ, phân trang |

### 12.9 Tiêu chí không hồi quy
- Mọi endpoint hiện có vẫn trả HTTP 2xx/4xx như cũ cho client cũ khi không dùng tham số mới (trừ các điểm thu hẹp quyền ở BE-1/2/3/4/6).
- Mỗi đợt có bộ e2e role (đã có thư mục `e2e/`): đăng nhập từng role seed và kiểm tra sidebar (TC-N), chặn quyền (TC-R, TC-A), luồng IDP (TC-I).
- Test đơn vị cho `BuildResultDetailDto` với ma trận (self/Head/HRBP/Mentor × Open/Reviewing/Approved/Published).

---

## 13. Giả định mặc định cần xác nhận lần cuối `[MĐ]`

D1–D13 chưa nói rõ các điểm sau; tài liệu tạm lấy mặc định như bảng. Đề nghị xác nhận hoặc điều chỉnh.

| ID | Điểm | Mặc định trong tài liệu | Phương án khác |
|---|---|---|---|
| MĐ-1 | ~~SysAdmin có không gian cá nhân?~~ **Đã đóng**: xác định theo quan hệ nghiệp vụ, không dùng bit Employee (V17, Mục 2.1) | — | — |
| MĐ-2 | Head thấy cột TL ở Dự án? | Có (cùng HRBP) | Giữ ẩn như hiện tại |
| MĐ-3 | ~~PM/TL thấy phân bổ?~~ **Đã đóng theo phản hồi**: PM/TL thấy phân bổ trong dự án phụ trách; Member chỉ của mình (Mục 5.D4) | — | — |
| MĐ-4 | Có tab **Mục tiêu** trong Theo dõi phát triển? | Có (chỉ xem) | Chỉ IDP + Mentoring |
| MĐ-5 | ~~Cửa sổ D11~~ **Đã đóng**: chỉ sự kiện lịch sử có dấu thời gian trong cửa sổ (Mục 5.E3) | — | — |
| MĐ-6 | HRBP thấy điểm tổng hợp **từ Approved** (không phải Reviewing) | Có | HRBP chỉ thấy sau Published, hoặc từ Reviewing như hiện tại |
| MĐ-7 | ~~Tổng hợp có gồm chính người xem?~~ **Đã đóng**: loại trừ khi kỳ chưa Published (quy tắc A3) | — | — |
| MĐ-8 | D12 dùng **bảng mới** hay 2–3 cột trên `DevelopmentPlan` | Bảng mới | Cột nullable (không lịch sử) |
| MĐ-9 | ~~Phạm vi yêu cầu điều chỉnh~~ **Đã đóng**: chỉ IDP Draft | — | — |
| MĐ-10 | Mentee có ghi chú phản hồi riêng cho Mentor? | **Không** (ngoài D12) | — |
| MĐ-11 | Member thấy "thông tin cơ bản của đội" gồm những trường nào | Tên, chức danh, vai trò trong dự án, đang tham gia/đã rời; không phân bổ/thời gian của người khác | Chỉ tên và vai trò |

## 14. Việc chưa xác minh `[?]`

- Ràng buộc "mỗi dự án tại mỗi ngày chỉ 1 PM, 1 TL" nằm ở **service**, không ở DB; dữ liệu import/seed có thể vi phạm → cần script kiểm tra dữ liệu (không sửa công thức, không sửa dữ liệu) (TC-X9).
- Nhóm quá nhỏ (≤2 người) vẫn có thể suy ra kết quả từ tổng hợp dù đã loại dòng của người xem; chưa xử lý ở đợt này.
- `GET /results/{id}/calibrations` và `GET /cycles/{id}/progress`: chưa đọc để xác nhận có lộ điểm; cần kiểm khi implement Phase 1.
- Thời điểm lưu `Evidence.CreatedAt`: giả định có (entity kế thừa thực thể lịch sử); xác nhận khi implement lịch sử Mentor cũ.

- Nội dung `TalentReport` hiện tại và câu mô tả ngưỡng (V1/V2) có còn đúng với V2 hay không.
- `EmployeeDto` (danh sách/chi tiết) hiện trả `rolesMask`/`accountActive` cho HRBP/Head hay không – cần đọc `EmployeeService` phần map trước khi quyết BE-6.
- Cách `ListCycleResults`/`NineBox` hiện xử lý dòng của chính người xem trong từng trạng thái (đã quan sát qua khảo sát, chưa đọc từng dòng; cần đọc khi implement BE-1).
- Hành vi **multi-source evaluator detection** trong `ScoringCalculator` (ghi chú ở mục "Multi-source evaluator detection") đối với người vừa PM vừa TL vừa Mentor của cùng một người.
- `HeadNineBox` và `TalentReport` chi tiết (không khảo sát sâu); drawer 9-Box khi HRBP xem.
- Chưa chạy ứng dụng hoặc kiểm thử trên trình duyệt; mọi nhận định dựa trên đọc source.

## 15. Nguồn

Tài liệu: `PEOPLECORE_ROLE_SCREEN_BUSINESS_AUDIT.md` v2. Source: `frontend/src/app/*`, `features/*`; `backend/src/TalentHub.API/Services/{AuthService,EmployeeService,ProjectService,CycleService,ResultService,MentoringService,IdpService,GoalService,ScoringCalculator,ReportingService}.cs`; `Controllers/*`; `Models/Enums.cs`; `Data/DemoSeeder.cs`.

Các điểm kiểm chứng lại ở lượt này: `GoalService.cs:450-480`, `ResultService.cs:425-452`, `CycleService.cs:484-500,1398-1430`, `ScoringCalculator.cs:380-415`, `ProjectService.cs:1003`, `Models/Enums.cs:4-11`.
