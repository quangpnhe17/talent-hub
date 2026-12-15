# Kiểm kê endpoint Backend (AS-IS) – PeopleCore / TalentHub.API

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt) – dòng #40–#51 (EmployeesController/UsersController) đã cập nhật: ghi nhân sự/tài khoản/role/reset mật khẩu chỉ SysAdmin. Các dòng khác chưa rà lại ở lượt này.

> Nguồn sự thật: mã nguồn `backend/src/TalentHub.API` (working tree, gồm cả thay đổi chưa commit). Đối chiếu bằng GET trên API đang chạy `http://localhost:5271` (proxy tới `:5270`).
> Phân loại: [A] đã triển khai & hoạt động · [B] có trong code nhưng UI không dùng · [C] UI có nhưng BE chưa chạy/lỗi · [D] có điều kiện · [E] chưa xác minh.

## 0. Quy ước chung (áp dụng cho mọi endpoint)

| Mục | Hiện trạng | Bằng chứng |
|---|---|---|
| Tiền tố | `api/v1` (Auth: `api/v1/auth`, Cycles: `api/v1/cycles`, …) | `Controllers/*.cs` đầu file |
| Cơ chế phân quyền | **Chỉ có `[Authorize]` cấp controller (hoặc `[AllowAnonymous]` cho 3 endpoint auth)**. `AddAuthorization()` KHÔNG khai báo policy/role nào. Toàn bộ phân quyền theo vai trò/phạm vi nằm trong **Service** (kiểm `_currentUser.IsHrbp/IsHead/IsSysAdmin` và quan hệ dữ liệu). Không có `[Authorize(Roles=…)]`, không có `[Authorize(Policy=…)]` ở đâu cả. | `Program.cs:160`; grep `Authorize(` chỉ ra `[Authorize]` trơn |
| Xác thực | JWT Bearer (HS256, access 15 phút mặc định), refresh token cookie `th_refresh` (HttpOnly, path `/api/v1/auth`, 7 ngày, xoay vòng, phát hiện tái sử dụng thu hồi cả "family") | `Program.cs:107-158`; `AuthService.cs:140-192`; `AuthController.cs:90-100` |
| Kiểm tra mỗi request | `OnTokenValidated`: tải User+Employee từ DB; từ chối nếu `user.Active=false` hoặc `Employee.Status != Active` hoặc `TokenVersion` lệch; **ghi đè claim `roles_mask` bằng giá trị mới nhất trong DB** → đổi quyền có hiệu lực ngay | `Program.cs:127-156` |
| `ICurrentUser` | `IsHrbp/IsHead/IsSysAdmin/IsEmployee` = kiểm bit trong `roles_mask`. `EmployeeId` lấy claim `emp_id`. | `HttpCurrentUser.cs:22-34` |
| "Hôm nay" | `IClock.TodayVn`: nếu có biến `DEMO_DATE` (mặc định `2026-12-14` khi Development + DB `PeopleCoreDemo2026`) thì cố định ngày đó, ngược lại giờ VN. Mọi điều kiện "current/active/quá hạn" phía BE dùng `TodayVn`. | `Program.cs:23-28`; `SystemClock.cs:5-29` |
| Khoá lạc quan | Hầu hết lệnh sửa/chuyển trạng thái đọc header `If-Match` = `RowVersion` base64; thiếu → **428 PRECONDITION_REQUIRED**; sai → **412**. Cột ghi `[IfMatch]` trong bảng = bắt buộc If-Match. | `DTOs/CommonDtos.cs:54-75` |
| Phân trang | `page` mặc định 1, `pageSize` mặc định 20, tối đa 100 | `CommonDtos.cs:80-88` |
| Mã lỗi nghiệp vụ | `AppException` → 400 VALIDATION_ERROR, 401, 403 FORBIDDEN/…, 404, 409 CONFLICT, 422 (Unprocessable), 412, 428 | `CommonDtos.cs:3-43`; `ExceptionHandlingMiddleware.cs` |
| Audit | Hầu hết lệnh ghi gọi `_audit.Add(...)` (bảng `AuditLogs`). Chỉ SysAdmin đọc được log. | `AuditService.cs`; `ReportingService.cs:370` |
| Export/Import | **Không có endpoint xuất file (CSV/Excel/PDF)** nào. Chỉ có tải tệp minh chứng Goal. Import dataset chỉ qua CLI `--import-dataset-2026`. | grep `export|csv` trong Controllers = 0; `Program.cs:240-253` |

### Lưu ý quan trọng: lệch giữa mã nguồn và bản API đang chạy [E→đã kiểm chứng]
Working tree có thay đổi **chưa commit** (git status: `AssessmentTasksController.cs`, `MentoringController.cs`, `AuthDtos.cs`, `MentoringDtos.cs`, `AuthService.cs`, `CycleService.cs`, `MentorProfileService.cs`, `MentoringService.cs`). Qua GET trên API đang chạy:

| Hành vi | Trong mã nguồn (working tree) | API đang chạy (đã thử) |
|---|---|---|
| `GET /mentor-assignments/my-mentees` | Có (`MentoringController.cs`, `MentoringService.cs:65-101`) | **404** (quochuy) → bản chạy cũ hơn |
| `capabilities.isCurrentMentee` | Có (`AuthService.cs:284-285,309`, `AuthDtos.cs:17`) | **Không có field** trong `/auth/me` và login response |
| `GET /mentors` chỉ HRBP/Head | Có (`MentorProfileService.cs:33-34`) | **200 cho nhân viên thường** (hoaian) → chưa có kiểm tra |
| `GET /assessment-tasks/my-cycles` | Có | 200 (đã có trong bản chạy) |
| `GET /mentor-assignments/{id}` kèm `overview/plans/results` | Có (`MentoringService.cs:150-182`) | [E] chưa xác minh payload (đã thấy list OK) |

→ Mọi mô tả dưới đây theo **mã nguồn working tree**; mục nào khác bản chạy được đánh dấu "(bản chạy ≠ code)".

---

## 1. AuthController — `api/v1/auth` (`Controllers/AuthController.cs`)

| # | Method Path | Authz attr | Scope thực tế | Validation / điều kiện / tác động | Ghi chú |
|---|---|---|---|---|---|
| 1 | `POST /auth/login` (:32-40) | `[AllowAnonymous]` | Ai cũng gọi; chọn User theo `Employee.NormalizedEmail` | Rate-limit: ≥5 lần sai/phút theo email hoặc IP → 429 `RATE_LIMITED` (`AuthService.cs:16-41,88-94`). Sai mật khẩu/không tồn tại → 401 `INVALID_CREDENTIALS`. `User.Active=false` hoặc `Employee.Status=Inactive` → 401 `ACCOUNT_INACTIVE` (kiểm sau khi mật khẩu đúng). Tạo refresh token, đặt cookie, ghi audit `AUTH_LOGIN`. | Trả `accessToken, expiresIn, user{…capabilities}`. `mustChangePassword` chỉ trả cờ, **BE không chặn API khi cờ này bật** (FE xử lý) [xem 05 §3]. |
| 2 | `POST /auth/refresh` (:42-51) | `[AllowAnonymous]` | Cookie `th_refresh` | Kiểm `Origin` ∈ `AllowedOrigins` (403 `INVALID_ORIGIN`). Token đã thu hồi/đã thay → thu hồi cả family + `TokenVersion+1` (401 `REFRESH_TOKEN_REUSE`). Hết hạn → 401. | Xoay vòng refresh token. |
| 3 | `POST /auth/logout` (:53-62) | `[AllowAnonymous]` | Cookie | Kiểm Origin; thu hồi token nếu có; xoá cookie | Luôn trả 200. |
| 4 | `GET /auth/me` (:64-70) | `[Authorize]` | Chính mình | Tính lại capabilities mỗi lần (xem 02_ROLE_INVENTORY §6) | |
| 5 | `POST /auth/change-password` (:72-79) | `[Authorize]` | Chính mình | `newPassword` 12–128 ký tự (`AuthService.cs:268-274`); sai mật khẩu cũ → 400; mới = cũ → 400; `TokenVersion+1`, thu hồi mọi refresh token, cấp phiên mới, `MustChangePassword=false` | Thông báo lỗi có lỗi chính tả trong code: "không đóng" (`AuthService.cs:233`). |

## 2. CyclesController — `api/v1/cycles` (`[Authorize]`, `Controllers/CyclesController.cs`) → `CycleService`

| # | Method Path | Authz attr | Scope thực tế (điều kiện) | Validation / điều kiện trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 6 | `GET /cycles` (:22-31) | `[Authorize]` | **HRBP hoặc BU Head** (`CycleService.cs:35`); không lọc theo BU; SysAdmin & Employee → 403 | Lọc `status`; `includeProgress=true` thêm `requiredTasks/submittedRequiredTasks` (loại Self & Superseded) (`:45-59`). Sắp theo `ObservationStart` giảm dần. | Thực tế có thể chậm với nhiều dữ liệu. |
| 7 | `GET /cycles/{id}` (:33-39) | `[Authorize]` | HRBP/Head (`:64`) | Trả cycle+participants+templates(+criteria)+`previousCycleId` (kỳ Published/Closed liền trước). Gắn `ETag`. | |
| 8 | `POST /cycles` (:41-46) | `[Authorize]` | **Chỉ HRBP** (`:89`, 403 `HRBP_REQUIRED`) — Head không được | `name` ≤150; `observationEnd/submissionEnd` nhập **inclusive**, lưu exclusive (+1 ngày); `ValidateCycleDates` (`:1704-1716`): quan sát kết thúc ≥ bắt đầu; `submissionStart ≥ observationEnd+1`; `submissionEnd ≥ submissionStart`; **không chồng lấn kỳ quan sát với kỳ khác ≠ Cancelled** (409 `CYCLE_OBSERVATION_OVERLAP`, `:1718-1728`). Tạo Draft, `ScoringVersion=2`, seed **6 template V2** (PM→Member, TL→Member, PM→TL, Head→PM, Mentor, Self) + tiêu chí/rubric 1–5 (`DefaultTemplates.cs:217-225`). | |
| 9 | `PATCH /cycles/{id}` (:48-53) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:223`) | **Chỉ khi Draft** (409 `CYCLE_NOT_DRAFT`, `:231`). Cùng validate ngày + chống chồng lấn (loại trừ chính nó). | |
| 10 | `PUT /cycles/{id}/templates/{templateId}` (:55-59) | `[Authorize]` | Chỉ HRBP (`:149`) | **Chỉ khi Draft**. Không sửa template Self (400). ≥1 tiêu chí; mã duy nhất ≤50; nhãn ≤150; `0<weight≤1`; rubric đủ mức 1–5; **tổng trọng số = 100%** (±0.0001). Thay toàn bộ criteria, `Version+1`. Audit `TEMPLATE_UPDATE`. | Không dùng If-Match. |
| 11 | `POST /cycles/{id}/participants` (:61-65) | `[Authorize]` | Chỉ HRBP (`:261`) | **Chỉ khi Draft**. Với mỗi nhân sự (bỏ trùng): `Eligible` nếu số ngày làm việc trong kỳ quan sát ≥ **30** (`MinEmployedDays`) **và** Employee.Status=Active; ngược lại `Excluded` + lý do tự sinh (`:281-296`). Không chặn nhân sự Inactive vào danh sách (vẫn thêm nhưng Excluded). | Cho phép thêm **bất kỳ** Employee (kể cả HRBP/Head/SysAdmin). |
| 12 | `DELETE /cycles/{id}/participants/{participantId}` (:67-72) | `[Authorize]` | Chỉ HRBP (`:319`) | **Chỉ khi Draft**; xoá cứng CycleParticipant. Không audit. | |
| 13 | `POST /cycles/{id}/participants/{participantId}/exclude` (:74-78) | `[Authorize]` | Chỉ HRBP (`:337`) | Draft only; `reason` bắt buộc. Chỉ có hướng Eligible→Excluded (không có endpoint "include lại"; muốn lại phải xoá + thêm). | |
| 14 | `GET /cycles/{id}/preview` (:80-84) | `[Authorize]` | HRBP/Head (`:365`) | Mô phỏng sinh phiếu cho từng participant Eligible; cảnh báo `Có phân công dự án chưa xác nhận Allocation` & mô phỏng điểm 3.0 để dò thiếu phủ (V2) (`:409-426`). Không ghi DB. | Hoạt động ở **mọi** trạng thái cycle (không giới hạn Draft). |
| 15 | `POST /cycles/{id}/open` (:86-92) | `[Authorize]` `[IfMatch]` `Idempotency-Key` | Chỉ HRBP (`:468`) | Serializable transaction. Draft→**Open**. Điều kiện: ≥1 Eligible (422 `NO_ELIGIBLE_PARTICIPANTS`); nếu hệ thống chỉ có **1 BU Head active** và Head đó là participant Eligible → 422 `SOLE_HEAD_INCLUDED`; nếu participant có assignment `NeedsAllocationReview`/`AllocationPercent=null` → 422 `UNRESOLVED_ALLOCATION_CONFLICTS`. Chụp `SnapshotJson` template & participant; tính `Expected*Days`, `Uncovered*`, `SegmentsSnapshotJson`; **sinh toàn bộ AssessmentTask (Pending)** theo quy tắc ở 02_ROLE_INVENTORY §5. Idempotency: nếu đã Open và cùng key → trả lại 200. | Snapshot không tự sinh lại khi phân công đổi sau đó (`ProjectService.cs:990-1004` chỉ cảnh báo). |
| 16 | `POST /cycles/{id}/cancel` (:94-99) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:628`) | `reason` bắt buộc; chỉ từ **Draft hoặc Open** (409 `INVALID_STATE`) → **Cancelled**. Không đụng task. | |
| 17 | `GET /cycles/{id}/progress` (:101-105) | `[Authorize]` | HRBP/Head (`:655`) | Tính tiến độ nộp, coverage theo participant (V2: `ComputeParticipantV2` trên task Submitted); `canStartReview` = Open && (hôm nay ≥ SubmissionEnd+1 **hoặc** không còn Pending/Draft bắt buộc) (`:674`). Trả **toàn bộ task** của kỳ (kèm tên người đánh giá). | |
| 18 | `POST /cycles/{id}/start-review` (:107-112) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:1205`) | Serializable. Chỉ từ **Open**. Nếu hôm nay < SubmissionEnd+1 **và** còn task bắt buộc (không Self) Pending/Draft → 409 `SUBMISSION_INCOMPLETE`. Mọi task Pending/Draft → **Expired** (kể cả Self). Sinh `AssessmentResult` cho **mọi participant Eligible** (`Calculated` nếu đủ dữ liệu, ngược lại `InsufficientData`), `FinalX = RawX`. Cycle → **Reviewing**. | |

## 3. AssessmentTasksController — `api/v1/assessment-tasks` (`[Authorize]`) → `CycleService`

| # | Method Path | Authz attr | Scope thực tế | Validation / trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 19 | `GET /assessment-tasks` (:22-33) | `[Authorize]` | Nếu `mine=true` **hoặc** người gọi không phải HRBP/Head → chỉ task có `EvaluatorId=me` & `Status≠Superseded`. HRBP/Head không truyền `mine` → **toàn bộ task toàn org** (kể cả Superseded) (`CycleService.cs:770-774`). | Lọc `cycleId/source/status`. Sắp theo `SubmissionStart` kỳ giảm dần. | SysAdmin được coi như nhân viên thường (chỉ task của mình; thực tế 0). |
| 20 | `GET /assessment-tasks/my-grouped` (:35-43) | `[Authorize]` | Chỉ task của chính mình, bỏ Superseded; gom theo participant | Trả số tổng/đã nộp/chưa nộp, `submissionEnd`, danh sách source & vai trò được đánh giá. | Mọi role. |
| 21 | `GET /assessment-tasks/my-cycles` (:45-49) [mới, chưa commit nhưng bản chạy có] | `[Authorize]` | **Mọi user đăng nhập**: danh sách kỳ ≠ Cancelled (mốc thời gian, không chứa kết quả) | Dùng cho thanh chọn Q1–Q4 | Dữ liệu cycle (tên/trạng thái/ngày) lộ cho mọi nhân viên, khác với `GET /cycles` (chỉ HRBP/Head). |
| 22 | `GET /assessment-tasks/by-participant/{participantId}` (:51-55) | `[Authorize]` | Người đánh giá được giao ≥1 task cho participant đó; nếu không có task nào → 403 `TASK_ACCESS_FORBIDDEN` (`:880-881`). Chỉ hiện task `EvaluatorId=me`. | Kèm template+response. `canEdit` tính theo `BuildTaskDetailDto`. | HRBP/Head **không** có đặc quyền ở endpoint này. |
| 23 | `GET /assessment-tasks/{id}` (:57-63) | `[Authorize]` | Người đánh giá được giao **hoặc HRBP hoặc Head** (`:916`); khác → 403 | `canEdit = evaluator && Cycle=Open && trong cửa sổ nộp [SubmissionStart, SubmissionEnd+1) && task∈{Pending,Draft}` (`:928-931`). `canViewPrivate = evaluator || (Head && participant≠mình)`: **Head xem được nội dung phiếu của mọi người (trừ của chính mình)**; HRBP **không** xem nội dung response (`:933-947`). | ETag. |
| 24 | `PUT /assessment-tasks/{id}/response` (:65-69) | `[Authorize]` | Chỉ **người đánh giá được giao** (403 `NOT_ASSIGNED_EVALUATOR`) | `EnsureEvaluatorCanWriteTask`: Cycle=Open; hôm nay trong cửa sổ nộp; task∈{Pending,Draft} (`:1366-1381`). Điểm 1–5 theo tiêu chí thuộc template; link bằng chứng phải HTTPS. Lưu nháp: task→**Draft**. Self không lưu điểm. | Không If-Match. |
| 25 | `POST /assessment-tasks/{id}/submit` (:71-76) | `[Authorize]` `[IfMatch]` | Người đánh giá được giao | Serializable. Cần response có `comment` (bắt buộc). Với nguồn ≠ Self: phải chấm đủ mọi tiêu chí, điểm 1 hoặc 5 bắt buộc giải trình (`:1043-1067`). task→**Submitted**, ghi `SubmittedAt`. Audit `TASK_SUBMIT`. | Không có bước "mở lại/rút". |
| 26 | `POST /assessment-tasks/{id}/replace` (:78-83) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:1082`) | `reason` bắt buộc; Cycle=**Open**; task∈{Pending,Draft}; **không cho Self**; người mới ≠ participant, ≠ người cũ, Employee Active; nếu source=Head thì người mới phải là User Active có BUHead. Task cũ→**Superseded**; tạo task mới (Pending) giữ nguyên ObservedDays/Allocation/Effort/khoảng ngày, `ReplacementOfId`. | Người thay thế **không bắt buộc** là PM/TL/Mentor thật của dự án (chỉ riêng Head có kiểm role). |
| 27 | `POST /assessment-tasks/{id}/waive` (:85-90) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:1170`) | `reason` bắt buộc; Cycle=Open; task∈{Pending,Draft}; → **Waived** (**không giảm mẫu số kỳ vọng**, `:1192`). Cho cả Self. | Waived không tính "Submitted" ⇒ phủ thiếu ⇒ có thể dẫn InsufficientData. |

## 4. ResultsController — `api/v1` (`[Authorize]`) → `ResultService`

| # | Method Path | Authz attr | Scope thực tế | Validation / trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 28 | `GET /cycles/{cycleId}/results` (:22-32) | `[Authorize]` | HRBP/Head (`ResultService.cs:48`). Toàn org (không lọc BU). | Lọc `grade, projectId (qua task), status, box (FinalBox)`. Trả điểm PM/TL/Mentor/Head, coverage, box (HRBP cũng thấy điểm theo nguồn ở mức summary). Hoạt động với **mọi** trạng thái kỳ (kết quả chỉ tồn tại từ Reviewing). | Chậm (Include Tasks): ~>60s trên API demo với Q3 [quan sát]. |
| 29 | `GET /cycles/{cycleId}/nine-box` (:34-42) | `[Authorize]` | HRBP/Head (`:83`) | 9 ô theo `FinalBox`; nhân sự `RawBox=null` vào danh sách "thiếu dữ liệu" riêng | |
| 30 | `POST /cycles/{cycleId}/approve` (:44-49) | `[Authorize]` `[IfMatch]` | **Chỉ BU Head** (`:430`, 403 `HEAD_REQUIRED`) | Serializable. Chỉ từ **Reviewing**; **mọi participant Eligible phải có Result `Approved`** (409 `UNAPPROVED_RESULTS`). → **Approved**. | Bất kỳ Head nào (không cần là Head của dự án của họ). |
| 31 | `POST /cycles/{cycleId}/publish` (:51-56) | `[Authorize]` `[IfMatch]` | **Chỉ HRBP** (`:460`) | Chỉ từ **Approved** → **Published**, `PublishedAt=now`. Mở khoá xem kết quả cho chính chủ/Mentor... | |
| 32 | `POST /cycles/{cycleId}/close` (:58-63) | `[Authorize]` `[IfMatch]` | **Chỉ HRBP** (`:488`) | Chỉ từ **Published** → **Closed**. | Published và Closed đối xử như nhau về quyền xem/IDP. |
| 33 | `GET /results/{id}` (:65-71) | `[Authorize]` | HRBP/Head (`:112`) | `BuildResultDetailDto`: `canViewPrivate=(Head||HRBP)&&!isOwn` → breakdown theo task (điểm, nhận xét, link, người đánh giá). **HRBP cũng thấy breakdown chi tiết** (code comment nói HRBP "sanitized" nhưng `canViewPrivate` bao gồm HRBP: `ResultService.cs:133`; chỉ nhánh `else if (viewerIsHrbp\|\|isOwn)` sanitize khi `isOwn`) → xem 05 §FE/BE. `canCalibrate/canReviewOrApprove = Head && !isOwn && Cycle=Reviewing && Status≠Approved`. | ETag. |
| 34 | `GET /results/{id}/calibrations` (:73-77) | `[Authorize]` | HRBP/Head (`:267`) | Lịch sử hiệu chỉnh | |
| 35 | `POST /results/{id}/calibrate` (:79-84) | `[Authorize]` `[IfMatch]` | **Chỉ BU Head** (`:283`) | `performance`,`potential` ∈[1,5]; `reason` 20–2000 ký tự; Cycle=**Reviewing**; Result≠Approved; **không tự hiệu chỉnh kết quả của mình** (403 `CANNOT_CALIBRATE_OWN_RESULT`); **không hiệu chỉnh InsufficientData** (422). Ghi `CalibrationLog`, cập nhật `FinalPerformance/Potential/Box` (Raw giữ nguyên). **Không đổi `Status`** (vẫn Calculated/Reviewed). | Box mới tính lại bằng `ComputeBox`. |
| 36 | `POST /results/{id}/review` (:86-91) | `[Authorize]` `[IfMatch]` | **Chỉ BU Head** | `summary` 10–2000 ký tự; Cycle=Reviewing; Result≠Approved; không tự rà soát mình. → **Reviewed**. Cho phép cả InsufficientData (ghi nhận xét). | Gọi lại nhiều lần được (Reviewed→Reviewed). |
| 37 | `POST /results/{id}/approve` (:93-98) | `[Authorize]` `[IfMatch]` | **Chỉ BU Head** | Cycle=Reviewing; chưa Approved; không tự phê duyệt; **`Summary` ≥10 ký tự bắt buộc** (422 `SUMMARY_REQUIRED`) ⇒ phải Review trước. → **Approved**, ghi `ApprovedBy/At`, `ApprovalSnapshotJson` (bao gồm cả breakdown). **Approved bất biến** (calibrate/review → 409). | InsufficientData vẫn Approve được. |
| 38 | `GET /me/results` (:100-104) | `[Authorize]` | Chỉ Result của **chính mình** trong kỳ **Published/Closed** | Không trả điểm theo nguồn (`MyResultDto`: final perf/pot/box, tên box, gợi ý IDP, summary, planId) | Mọi role. |
| 39 | `GET /me/results/{id}` (:106-110) | `[Authorize]` | Chỉ của mình (403 `RESULT_ACCESS_FORBIDDEN`) và kỳ Published/Closed (403 `RESULT_NOT_PUBLISHED`) | | |

## 5. EmployeesController — `api/v1/employees` → `EmployeeService`

| # | Method Path | Authz attr | Scope thực tế | Validation / trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 40 | `GET /employees` (:22-33) | `[Authorize]` | **HRBP, Head hoặc SysAdmin** (`EmployeeService.cs:44`) — SysAdmin được phép liệt kê; ghi (#44–#48) chỉ SysAdmin | Lọc search/status/grade/sort. Trả `hasAccount, rolesMask, accountActive`. | Nhân viên thường 403. |
| 41 | `GET /employees/directory` (:35-46) | `[Authorize]` | **HRBP, Head hoặc SysAdmin** (`:97`; code mới, đối chiếu 09:40. Build API chạy 08:08 vẫn trả 403 cho SysAdmin [E]) | Danh sách "Head view": dự án hiện tại, Mentor hiện tại, perf/pot/box kết quả Published/Closed mới nhất; lọc `projectId` (assignment hiện tại, dự án Active). | |
| 42 | `GET /employees/{id}` (:48-54) | `[Authorize]` | HRBP, Head, **SysAdmin** (code mới `:147`), **chính mình**, hoặc **Mentor hiện tại** của nhân sự đó (`:147-158`). Build API chạy 08:08: SysAdmin → 403 (đã thử trước khi code đổi) [E với code mới]. Mentee xem Mentor của mình → 403 (đã thử quochuy→haidang). | Trả hồ sơ + toàn bộ project assignments (mọi thời điểm) + mentor assignments (cả vai Mentor lẫn Mentee) + kết quả Published/Closed (final perf/pot/box + summary). | Mentor thấy kết quả đã công bố của mentee. |
| 43 | `GET /employees/{id}/tracking` (:56-60) | `[Authorize]` | HRBP, Head, **chính mình** hoặc **Mentor hiện tại** (`:215-227`; **không** gồm SysAdmin — SysAdmin chỉ xem tracking của chính mình, khác #42) | HRBP/Head (khi **không** xem chính mình) thấy cả kỳ Reviewing/Approved (chưa công bố) (`:254-272`); người khác chỉ Published/Closed. Kèm `ResultDetailDto` (qua `BuildResultDetailDto` với vai trò người xem), goals, plans, assignments. | Head xem **chính mình** chỉ thấy kỳ đã công bố (`!isOwn`). Mentor thấy toàn bộ **goals+plans** của mentee. |
| 44 | `POST /employees` (:62-67) | `[Authorize]` | **Chỉ SysAdmin** (`:367`, 403 `SYSADMIN_REQUIRED`; trước đây HRBP) | Code ≤30 duy nhất (case-insens), họ tên ≤150, email hợp lệ ≤254 duy nhất, title ≤100, **grade ≤30 ký tự – chuỗi tự do (không enum)**, joinedOn ∈ [1990-01-01, hôm nay+1 năm]. Status=Active. Chưa tạo tài khoản. Skills/Languages/OtherSkills/Certificates → chuỗi CSV ≤500/300. | |
| 45 | `PATCH /employees/{id}` (:69-75) | `[Authorize]` `[IfMatch]` | **Chỉ SysAdmin** (`:414`) | Sửa tên/email/title/grade/joinedOn/skills. **Không sửa `Code`**. Không chặn đổi `joinedOn`/`grade` khi đã có kỳ đánh giá/snapshot (snapshot lưu riêng). | |
| 46 | `POST /employees/{id}/deactivate` (:77-83) | `[Authorize]` `[IfMatch]` | **Chỉ SysAdmin** (`:460`) | 409 nếu đã Inactive; **không thể vô hiệu BU Head active cuối cùng** (`LAST_HEAD_PROTECTED`); 409 `UNRESOLVED_ASSESSMENT_TASKS` nếu còn task bắt buộc (≠Self) Pending/Draft của người này trong kỳ Open. Hiệu ứng: ProjectAssignment mở → `EndExclusive=hôm nay` (xoá nếu bắt đầu ≥ hôm nay); MentorAssignment (cả hai chiều) tương tự; `Employee.Status=Inactive`; `User.Active=false`, `TokenVersion+1`, thu hồi refresh token. | **Không** xử lý CycleParticipant/MentorProfile/ProjectHeadAssignment/Goal/IDP. Mentor profile vẫn `IsActive`. |
| 47 | `POST /employees/{id}/activate` (:85-91) | `[Authorize]` `[IfMatch]` | **Chỉ SysAdmin** (`:552`) | Inactive→Active, `User.Active=true`. **Không khôi phục** phân công cũ (comment `:569`). | `TokenVersion` không đổi. |
| 48 | `POST /employees/{id}/account` (:93-98) | `[Authorize]` | **Chỉ SysAdmin** (`:602`, 403 trơn `FORBIDDEN`) | `temporaryPassword` 12–128; Employee Active; chưa có tài khoản; `rolesMask` ∈1..15 **và phải có bit Employee**. `MustChangePassword=true`. | Các nhánh "HRBP không gán BUHead / chỉ SysAdmin gán SysAdmin" (`:619-623`) còn trong code nhưng không đạt tới (cổng SysAdmin ở `:602`). |

## 6. UsersController — `api/v1/users` → `EmployeeService`

| # | Method Path | Authz attr | Scope thực tế | Validation / tác động | Ghi chú |
|---|---|---|---|---|---|
| 49 | `GET /users` (:22-30) | `[Authorize]` | SysAdmin, HRBP hoặc Head (`:579`) | Tìm theo mã/tên/email | Không lọc theo phạm vi. |
| 50 | `PATCH /users/{id}/roles` (:32-37) | `[Authorize]` `[IfMatch]` | **Chỉ SysAdmin** (`:646`, 403 `SYSADMIN_REQUIRED`; HRBP và Head đều bị chặn) | `rolesMask` ∈1..15 có bit1. Chỉ SysAdmin được thay đổi cờ SysAdmin; không thu hồi SysAdmin cuối (`LAST_SYSADMIN_PROTECTED`); không thu hồi BUHead cuối (`LAST_HEAD_PROTECTED`). `TokenVersion+1` ⇒ mọi JWT cũ vô hiệu ngay. SysAdmin có thể tự đổi role của mình (không có ràng buộc "không tự đổi mình"; chỉ có bảo vệ SysAdmin/Head cuối). | |
| 51 | `POST /users/{id}/reset-password` (:39-44) | `[Authorize]` `[IfMatch]` | **Chỉ SysAdmin** (`:693`); các nhánh "HRBP không reset Head/SysAdmin" (`:703-707`) không còn đạt tới | `temporaryPassword` 12–128; `MustChangePassword=true`; `TokenVersion+1`; thu hồi refresh token | |

## 7. ProjectsController — `api/v1` → `ProjectService`

| # | Method Path | Authz attr | Scope thực tế | Validation / trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 52 | `GET /projects` (:22-33) | `[Authorize]` | HRBP/Head: **tất cả**. Người khác (kể cả SysAdmin): chỉ dự án mà họ **từng/đang có bất kỳ assignment** (mọi vai, mọi thời điểm) (`ProjectService.cs:44-48`) | Lọc search/status/type/`endingSoon` (kết thúc trong `EndingSoonDays`). | PM/TL/Member đều xem được danh sách dự án mình thuộc về — không giới hạn PM/TL. |
| 53 | `GET /projects/{id}` (:35-41) | `[Authorize]` | HRBP/Head hoặc người có assignment trong dự án (`:86-90`) | Trả toàn bộ assignments (mọi thành viên, **kèm % allocation** của mọi người) và head assignments. HRBP/Head còn thấy `assignedByName` từ audit. | Một Member thấy allocation của đồng đội. |
| 54 | `POST /projects` (:43-48) | `[Authorize]` | Chỉ HRBP (`:122`) | code ≤30 duy nhất; name ≤150; `type` hợp lệ; `endOn ≥ startOn`. Status=Active. | |
| 55 | `PATCH /projects/{id}` (:50-55) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:164`) | Không sửa dự án Closed; không dời `startOn` sau assignment/head assignment đã có; Name/Description/Start/End/Type. Không sửa Code. | |
| 56 | `POST /projects/{id}/close` (:57-62) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:213`) | `reason` ≥3 ký tự; `endOn ≥ startOn`. Active→**Closed**, `EndExclusive=endOn+1`; assignment/head assignment bắt đầu ≥ ngày đóng bị **xoá cứng**, còn lại bị cắt `EndExclusive` & `EndReason`. | Không có "mở lại dự án". |
| 57 | `GET /projects/{id}/assignments` (:64-68) | `[Authorize]` | Như #53 | | |
| 58 | `POST /projects/{id}/assignments` (:70-75) | `[Authorize]` | Chỉ HRBP (`:281`) | Serializable. Dự án Active; Employee Active; `allocationPercent` 1–100; `startOn ≥ project.StartOn` & `≥ emp.JoinedOn`; nếu dự án có `EndExclusive` thì assignment **phải có endOn ≤ hạn dự án** (không để mở); **1 người chỉ 1 vai/dự án/ngày** (`PROJECT_ROLE_OVERLAP`); **tối đa 1 PM và 1 TL/dự án/ngày** (`PM_OVERLAP/TL_OVERLAP`); **tổng allocation của 1 người ≤100% tại mọi ngày** (`ALLOCATION_EXCEEDS_100`). Trả `retroactiveCycleWarning` nếu giao với kỳ Open/Reviewing. | Không có cột "ai được đánh giá" – quan hệ PM/TL→Member được suy ra từ dữ liệu này khi mở kỳ. |
| 59 | `POST /projects/{id}/assignments/replace-role` (:77-81) | `[Authorize]` | Chỉ HRBP (`:364`) | Chỉ vai PM/TL; `reason`; tìm người đang giữ vai trước `effectiveOn`; cắt tại `effectiveOn`; tạo người mới kế thừa `EndExclusive`. | |
| 60 | `POST /project-assignments/{id}/end` (:83-88) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:329`) | `reason`; `endOn+1 > startOn`; không vượt hạn dự án. | Không kiểm tra dự án Closed. |
| 61 | `POST /project-assignments/{id}/change` (:90-95) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:434`) | Đổi vai/allocation từ `effectiveOn` (cắt bản ghi cũ, tạo bản mới); phải khác hiện tại; `startOn < effectiveOn < endExclusive`. Các invariant như #58. | |
| 62 | `POST /projects/{id}/assignments/batch-transition` (:97-101) | `[Authorize]` | Chỉ HRBP (`:500`) | Gộp thao tác `end/change/add` tại 1 `effectiveOn`, 1 transaction (`:498-653`) [E chi tiết nhánh `add` chưa đọc hết]. | |
| 63 | `POST /projects/{id}/head-assignments` (:103-108) | `[Authorize]` | Chỉ HRBP (`:657`) | Dự án Active; người được gán phải là `Employee Active` + `User Active` + có **bit BUHead** (`ValidateActiveBuHeadAsync`, 400); **không chồng lấn Head khác** trên cùng dự án (`HEAD_OVERLAP`). | Head theo **dự án + thời gian**. |
| 64 | `POST /projects/{id}/head-assignments/replace` (:110-114) | `[Authorize]` | Chỉ HRBP (`:699`) | `reason`; kế thừa `EndExclusive`; người mới ≠ cũ. | |
| 65 | `GET /employees/{employeeId}/allocation-summary` (:116-120) | `[Authorize]` | HRBP/Head hoặc **chính mình** (`:759`) | Tổng allocation hiện tại (assignment active của dự án Active) + danh sách xung đột `NeedsAllocationReview`. | Controller thuộc `ProjectsController` nhưng route dưới `employees/`. |
| 66 | `POST /project-assignments/resolve-conflicts` (:122-126) | `[Authorize]` | Chỉ HRBP (`:785`) | Đặt `AllocationPercent`, xoá cờ `NeedsAllocationReview`; kiểm invariants + ≤100%. | Cơ chế dành cho dữ liệu cũ (legacy). |

## 8. MentorsController — `api/v1/mentors` → `MentorProfileService`

| # | Method Path | Authz attr | Scope thực tế | Validation / tác động | Ghi chú |
|---|---|---|---|---|---|
| 67 | `GET /mentors` (:22-30) | `[Authorize]` | Code: **HRBP/Head** (`MentorProfileService.cs:33-34`, chưa commit). **Bản chạy: ai cũng 200** (hoaian đã thử) | Lọc activeOnly/focusArea/search; kèm danh sách mentee hiện tại | (bản chạy ≠ code) |
| 68 | `GET /mentors/coverage` (:32-40) | `[Authorize]` | HRBP/Head (`:164`) (403 cho nhân viên – đã thử) | Đếm nhân sự Active có/không có Mentor hiện tại; liệt kê (người chưa có Mentor lên đầu) | |
| 69 | `POST /mentors` (:42-47) | `[Authorize]` | Chỉ HRBP (`EnsureHrbp`) | `expertise` bắt buộc ≤300; `maxMentees` 1–20; Employee phải Active; nếu đã là Mentor active → 409; nếu từng bị ngừng → **kích hoạt lại** hồ sơ cũ. Tạo `MentorProfile.IsActive=true`. | Điều kiện để trở thành Mentor (xem 02 §6). |
| 70 | `PUT /mentors/{id}` (:49-54) | `[Authorize]` `[IfMatch]` | Chỉ HRBP | Không ngừng (`IsActive=false`) nếu còn assignment chưa kết thúc (kể cả tương lai) (409); `maxMentees ≥` số assignment mở. | |

## 9. MentoringController — `api/v1/mentor-assignments` → `MentoringService`

| # | Method Path | Authz attr | Scope thực tế | Validation / trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 71 | `GET /mentor-assignments` (:22-32) | `[Authorize]` | HRBP/Head: tất cả. Người khác: assignment mà mình là Mentor **hoặc** Mentee (mọi thời điểm) (`MentoringService.cs:40-44`) | Lọc activeOnly/mentorId/menteeId. | |
| 72 | `GET /mentor-assignments/my-mentees` (:34-37) [chưa commit, **bản chạy 404**] | `[Authorize]` | Mentee hiện tại của chính mình (assignment active hôm nay) | Gom goal + career direction + trạng thái tổng hợp ("NoGoal/Overdue/Completed/InProgress" — **trạng thái tính toán, không lưu DB**, `:97`) | |
| 73 | `GET /mentor-assignments/{id}` (:39-45) | `[Authorize]` | HRBP/Head hoặc Mentor/Mentee của assignment (`:118-121`) | `canViewFeedbacks = Head || participant` (**HRBP không xem feedback**, `:132`); `canWriteFeedback = đang hiệu lực && là Mentor`; trả goals của mentee (tất cả), plans (≠Cancelled), results Published/Closed (không điểm nguồn) | Mentee thấy feedback Mentor viết (nếu là participant). |
| 74 | `POST /mentor-assignments` (:47-52) | `[Authorize]` | Chỉ HRBP (`:187`) | Serializable. Mentor ≠ Mentee; `reason` bắt buộc; Mentor phải có **MentorProfile active** (409 `MENTOR_NOT_REGISTERED`); cả hai Employee Active; `startOn ≥ JoinedOn` cả hai; **1 Mentor/Mentee tại mỗi ngày** (`MENTEE_OVERLAP`); **chống vòng A→B→A** (`MENTORING_CYCLE_DETECTED`, BFS đồ thị mentor→mentee trong khoảng chồng lấn); **không vượt `MaxMentees`** tại thời điểm đồng thời lớn nhất (`MENTOR_AT_CAPACITY`). | Không kiểm tra Mentee phải ở cùng dự án. Cho phép HRBP/Head/SysAdmin làm Mentee/Mentor. |
| 75 | `POST /mentor-assignments/{id}/replace` (:54-59) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:241`) | Cắt assignment cũ tại `effectiveOn`; tạo mới cho Mentor mới (đã đăng ký, Active); invariants #74; **cập nhật `MentorId` của mọi IDP Draft/Active/NeedsAttention của mentee sang Mentor mới** (`:297-304`). Goal đang chờ xử lý **không** đổi người (dựa `IsCurrentMentorOf`). | |
| 76 | `POST /mentor-assignments/{id}/end` (:61-66) | `[Authorize]` `[IfMatch]` | Chỉ HRBP (`:320`) | `reason`; `endOn+1 > startOn`. Kết thúc sớm hoặc dời ngày kết thúc (kể cả kéo dài – không chặn). | Sau khi kết thúc: Mentee không còn Mentor → goal Draft không gửi được (`NO_ACTIVE_MENTOR`). |

## 10. GoalsController — `api/v1` → `GoalService`

| # | Method Path | Authz attr | Scope thực tế | Validation / trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 77 | `GET /goals` (:22-32) | `[Authorize]` | HRBP/Head: tất cả. Người khác: goal của **mình** + goal của **mentee hiện tại** (`GoalService.cs:49-57`). SysAdmin như nhân viên (0). | Lọc `employeeId/status/overdueOnly` (quá hạn tính: `DueOn<hôm nay` & chưa Completed/Cancelled) | |
| 78 | `GET /goals/{id}` (:34-40) | `[Authorize]` | Chủ goal, **Mentor hiện tại**, HRBP hoặc Head (`:93`) | Feedback chỉ cho chủ/mentor hiện tại/**Head** (HRBP không xem, `:97`) | Mentor **cũ** (assignment đã hết) mất quyền xem. |
| 79 | `POST /goals` (:42-47) | `[Authorize]` | **Chủ goal hoặc Mentor hiện tại của chủ** (`:136`, 403 `GOAL_CREATE_FORBIDDEN`). HRBP/Head/PM **không** được tạo goal cho người khác | Employee Active; tiêu đề ≤200, mô tả/tiêu chí ≤2000; `dueOn ≥ startOn`; `CompetencyRules` (loại năng lực hợp lệ, tên ≤150, **target > current**). Tạo ở **Draft**, `CreatedById=me`. | |
| 80 | `PATCH /goals/{id}` (:49-54) | `[Authorize]` `[IfMatch]` | **Người tạo** (`:178`) | Chỉ khi Draft (409 `GOAL_NOT_DRAFT`) | |
| 81 | `POST /goals/{id}/submit` (:56-61) | `[Authorize]` `[IfMatch]` | **Người tạo** (`:219`) | Draft→**Pending**; yêu cầu mentee **đang có Mentor hiện tại** (422 `NO_ACTIVE_MENTOR`); xoá `ReturnReason`. | |
| 82 | `POST /goals/{id}/confirm` (:63-68) | `[Authorize]` `[IfMatch]` | Đối ứng của người tạo: nếu **chủ goal tạo** ⇒ **Mentor hiện tại** xác nhận; nếu **Mentor tạo** ⇒ **chủ goal** xác nhận. Người tạo không tự xác nhận (`:248`) | Pending→**InProgress** | Head/HRBP không xác nhận được. |
| 83 | `POST /goals/{id}/return` (:70-75) | `[Authorize]` `[IfMatch]` | Như #82 | `reason`; Pending→**Draft**, ghi `ReturnReason` | Sau trả về, vẫn chỉ **người tạo** được sửa/gửi lại. |
| 84 | `POST /goals/{id}/updates` (:77-82) | `[Authorize]` `[IfMatch]` | **Chỉ chủ goal** (`:294`) | Chỉ InProgress; progress 0–100; `note` bắt buộc; ghi GoalUpdate | |
| 85 | `POST /goals/{id}/evidences` (JSON) (:84-90) | `[Authorize]` | Chỉ chủ goal (`:329`) | InProgress; kind Link/Text (File phải upload); nội dung ≤2000; Link phải HTTPS | |
| 86 | `POST /goals/{id}/evidences/upload` (:92-103) | `[Authorize]` | Chỉ chủ goal (`:369`) | InProgress; ≤10MB (RequestSizeLimit 12MB); kiểm **chữ ký tệp**: chỉ PDF/PNG/JPEG | |
| 87 | `GET /evidences/{id}/download` (:105-110) | `[Authorize]` | **Chủ goal, Mentor hiện tại, Head** (`:438`). HRBP **không** tải được dù xem được danh sách minh chứng ở #78 | Chỉ Evidence dạng File | |
| 88 | `POST /goals/{id}/request-review` (:112-117) | `[Authorize]` `[IfMatch]` | Chỉ chủ goal (`:456`) | InProgress; **progress phải =100**; ≥1 minh chứng; có Mentor hiện tại → **InReview** | |
| 89 | `POST /goals/{id}/complete` (:119-124) | `[Authorize]` `[IfMatch]` | **Mentor hiện tại** (`:493`) | InReview→**Completed**; nếu gắn IDP item → `RefreshLinkedPlanStatus` (tất cả goal hiệu lực Completed ⇒ IDP **Completed**) | |
| 90 | `POST /goals/{id}/request-changes` (:126-131) | `[Authorize]` `[IfMatch]` | Mentor hiện tại (`:523`) | `reason`; InReview→**InProgress** | |
| 91 | `POST /goals/{id}/cancel` (:133-138) | `[Authorize]` `[IfMatch]` | **Mentor hiện tại** (`:548`) (chủ goal **không tự hủy** được) | `reason`; từ **bất kỳ** trạng thái trừ Completed/Cancelled (kể cả Draft/Pending). Nếu gắn IDP item → IDP → **NeedsAttention** (nếu Active/NeedsAttention). | |
| 92 | `POST /feedbacks` (:140-145) | `[Authorize]` | **Mentor hiện tại** của assignment đang hiệu lực (`:582`) | `content` ≤4000; `goalId` (tuỳ chọn) phải thuộc mentee. Append-only, không sửa/xoá. | Không có GET riêng: đọc qua #73/#78. |

## 11. IdpController — `api/v1` → `IdpService`

| # | Method Path | Authz attr | Scope thực tế | Validation / trạng thái / tác động | Ghi chú |
|---|---|---|---|---|---|
| 93 | `GET /development-plans/eligible-results` (:22-26) | `[Authorize]` | Kết quả Published/Closed của **mentee hiện tại** của tôi, chưa có IDP (`IdpService.cs:24-49`) | Gồm cả `IsInsufficient` (RawBox null) | Người không là Mentor ⇒ mảng rỗng. |
| 94 | `GET /development-plans` (:28-36) | `[Authorize]` | HRBP/Head: tất cả. Người khác: IDP của **mình** + của mentee hiện tại (`:64-72`) | Lọc status | |
| 95 | `GET /development-plans/{id}` (:38-44) | `[Authorize]` | Chủ IDP, Mentor hiện tại, HRBP, Head (`:97`) | Gắn ETag | |
| 96 | `POST /results/{resultId}/development-plan` (:46-51) | `[Authorize]` | **Mentor hiện tại** của chủ Result (`:118`) | Kỳ phải **Published/Closed**; mỗi Result tối đa 1 IDP (unique `ResultId`, `DUPLICATE_IDP`); title ≤200; ≥1 item (mỗi item: title ≤200, tiêu chí ≤2000, `CompetencyRules`). Tạo **Draft**, `MentorId=me`. | Cho cả Result `InsufficientData`. |
| 97 | `PATCH /development-plans/{id}` (:53-58) | `[Authorize]` `[IfMatch]` | Mentor hiện tại (`:169`) | Chỉ Draft; **xoá toàn bộ item cũ và tạo lại**; `MentorId=me` | |
| 98 | `POST /development-plans/{id}/activate` (:60-65) | `[Authorize]` `[IfMatch]` | **Chủ IDP** (`:214`) | Draft→**Active**; ≥1 item; mỗi item tạo **Goal `InProgress`** (bỏ qua Draft/Pending) `CreatedById=plan.MentorId`, `StartOn=hôm nay`, `PlanItemId`, `ConfirmedByEmployee=true`. | Không set `ActivatedAt/StartOn` của plan (cột có nhưng service không ghi). |
| 99 | `POST /development-plans/{id}/cancel` (:67-72) | `[Authorize]` `[IfMatch]` | Mentor hiện tại (`:270`) | `reason`; **chỉ Draft** → **Cancelled**. **Không có đường hủy IDP Active.** | |
| 100 | `POST /development-plans/{id}/replacement-items` (:74-78) | `[Authorize]` | Mentor hiện tại (`:291`) | Plan phải **NeedsAttention**; item cũ phải có goal đã **Cancelled**; item mới `IsReplacement`, chưa xác nhận | |
| 101 | `POST /development-plans/{id}/replacement-items/{itemId}/confirm` (:80-84) | `[Authorize]` | **Chủ IDP** (`:333`) | Tạo Goal InProgress từ item thay thế; tính lại trạng thái plan: không còn goal Cancelled hiệu lực ⇒ Completed (nếu tất cả Completed) hoặc **Active** | |

## 12. ReportsController — `api/v1` → `ReportingService`

| # | Method Path | Authz attr | Scope thực tế | Ghi chú |
|---|---|---|---|---|
| 102 | `GET /dashboard` (:22-26) | `[Authorize]` | **Mọi user**: KPI cá nhân (task Open cần làm, goal còn mở/quá hạn, kết quả đã công bố, IDP chưa kết thúc, box gần nhất). **HRBP và Head nhận cùng một khối dữ liệu toàn org** (nhân sự, dự án, thiếu PM/TL, chưa có Mentor/IDP, tiến độ kỳ chọn, 9-box, thiếu dữ liệu, chờ rà soát/phê duyệt, xu hướng) (`ReportingService.cs:163-312`). **SysAdmin** thêm số tài khoản/khoá/phải đổi mật khẩu/audit 7 ngày (`:314-321`). | Không giới hạn theo BU. `pendingApprovalCount/pendingReviewCount` tính trên kỳ "scored" nên có thể khác kỳ đang chọn. |
| 103 | `GET /me/history` (:28-32) | `[Authorize]` | Chỉ của mình, kỳ Published/Closed | |
| 104 | `GET /reports/development` (:34-38) | `[Authorize]` | **Chỉ Head** (`:23`) — **HRBP 403** (đã thử) | Tổng quan phát triển: nhân sự có IDP, chưa có Mentor, goal quá hạn, tiến độ theo grade, danh sách "cần chú ý" (4 lý do: giảm hiệu suất 3 kỳ, thiếu IDP, goal quá hạn, thiếu Mentor), dịch chuyển kỳ trước. | |
| 105 | `GET /reports/talent` (:40-48) | `[Authorize]` | HRBP/Head (`:443`) | `cycleId` **bắt buộc** (thiếu → 400, đã thử). Phân bố 9-box, trung bình coverage, theo grade. | |
| 106 | `GET /audit-logs` (:50-59) | `[Authorize]` | **Chỉ SysAdmin** (`:370`) — HRBP & Head đều 403 (đã thử) | Lọc search/entityType; trả actor/action/entity/reason/correlationId — **không trả before/after JSON** | |

## 13. Endpoint không phải controller (Minimal API) — `Program.cs`

| # | Method Path | Authz | Ghi chú |
|---|---|---|---|
| 107 | `GET /health/live` (`Program.cs:278`) | Ẩn danh | `{status:"live"}` |
| 108 | `GET /health/ready` (`Program.cs:279-292`) | Ẩn danh | Kiểm tra kết nối DB, 503 khi lỗi |
| – | Swagger `/swagger` | Chỉ Development (`Program.cs:267-272`) | |

---

## 14. Tổng hợp theo mức phân quyền (đếm từ bảng trên)

| Nhóm | Endpoint # |
|---|---|
| Ẩn danh | 1, 2, 3, 107, 108 |
| Chỉ cần đăng nhập, dữ liệu tự lọc theo bản thân/quan hệ | 4, 5, 19 (khi không phải HRBP/Head), 20, 21, 22, 24, 25, 38, 39, 52, 53, 57, 71, 73, 77–79(điều kiện), 94–96, 102, 103 và các lệnh Goal/IDP/Mentor theo quan hệ |
| HRBP **hoặc** Head (đọc) | 6, 7, 14, 17, 28, 29, 33(+Head), 34, 41, 68, 105 |
| **Chỉ HRBP** (ghi) | 8–13, 15, 16, 18, 26, 27, 31, 32, 44–47, 54–56, 58–64, 66, 69, 70, 74–76 |
| **Chỉ Head** | 30, 35, 36, 37, 104 |
| SysAdmin/HRBP/Head | 48, 49, 51 ; SysAdmin hoặc Head: 50 |
| **Chỉ SysAdmin** | 106 (và nhánh số liệu tài khoản ở #102) |
| SysAdmin | 40 cũng cho phép (cùng HRBP/Head) |
| Chỉ chủ thể / Mentor hiện tại / Mentor-Mentee | Goal (79–92), IDP (93–101), mentor-assignments (73) |

Tổng: **106 endpoint controller + 2 health = 108** (Auth 5, Cycles 13, AssessmentTasks 9, Results 12, Employees 9, Users 3, Projects 15, Mentors 4, Mentoring 6, Goals 16, Idp 9, Reports 5).
