# Actor và phạm vi quyền

System role là cờ `Employee = 1`, `HRBP = 2`, `BUHead = 4`, `SysAdmin = 8` trong `RolesMask`. Project role là PM, TL hoặc Member trong một khoảng phân công cụ thể. Mentoring role suy từ hai đầu quan hệ. Cùng một người có thể là Employee ở cấp hệ thống, là PM dự án A, là Member dự án B và làm Mentor của C. Khi làm một thao tác, service kiểm tra cờ hệ thống hoặc quan hệ mà thao tác đó yêu cầu.

| Actor | Mục tiêu và điều kiện | Phạm vi cần nhớ |
| --- | --- | --- |
| SysAdmin | Quản lý tài khoản và vai trò, xem nhật ký theo quyền | Endpoint quản trị; quyền dữ liệu nghiệp vụ vẫn theo guard cụ thể |
| HRBP | Quản lý nghiệp vụ nhân sự, dự án, mentor, kỳ, xử lý ngoại lệ và công bố | Điều phối kỳ; Head thực hiện calibration và duyệt |
| BU Head | Xem danh sách nghiệp vụ theo guard, review, calibrate, approve; chấm PM khi có phiếu | Chống tự review/calibrate/approve; Head của dự án là quan hệ sinh phiếu |
| PM, TL | Xem dữ liệu dự án theo quan hệ, làm phiếu được giao | Vai trò của chính họ có hiệu lực cùng phạm vi quan sát |
| Member | Làm Self và theo dõi kết quả cá nhân công bố | Phiếu ghi theo evaluator, kết quả theo chủ dữ liệu |
| Mentor | Feedback, Potential, IDP và action trên goal được phép | Các thao tác phát triển kiểm tra mentor hiện tại |
| Mentee | Cập nhật mục tiêu và minh chứng, đọc kết quả thuộc mình | Kiểm tra chủ sở hữu và trạng thái |

[Enums.cs · public enum RolesMask](../../backend/src/TalentHub.API/Models/Enums.cs#L4) dòng 4 · [EmployeeService.cs · public async Task<EmployeeTrackingDto>](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211 · [CycleService.cs · EnsureEvaluatorCanWriteTask(AssessmentTask task)](../../backend/src/TalentHub.API/Services/CycleService.cs#L1184) dòng 1184.

## Ma trận sinh phiếu V2

### Use case của nhóm vận hành

```mermaid
flowchart LR
  Admin[SysAdmin] --> Account([Quản lý tài khoản và vai trò])
  HRBP --> Assignment([Quản lý phân công dự án và mentoring])
  HRBP --> Cycle([Thiết lập, mở và theo dõi kỳ])
  HRBP --> Publish([Công bố và đóng kỳ])
  Head[BU Head] --> Review([Rà soát, hiệu chỉnh và phê duyệt])
  Review --> Publish
```

### Use case của evaluator và nhân viên

```mermaid
flowchart LR
  PM --> ReviewTask([Điền phiếu Performance])
  TL --> ReviewTask
  Head[BU Head phụ trách] --> ReviewTask
  Mentor --> Potential([Điền phiếu Potential])
  Member[Nhân viên] --> Self([Tự đánh giá])
  Member --> Results([Xem kết quả cá nhân đã công bố])
  Mentor --> Plan([Tạo IDP và nghiệm thu])
  Mentee --> Goal([Cập nhật mục tiêu và minh chứng])
  Plan --> Goal
```

### Nguồn điểm theo vai trò dự án

| Người được đánh giá | Performance | Potential | Phản tư |
| --- | --- | --- | --- |
| Member | PM + TL trên phần giao đã nộp | Mentor | Self |
| TL | PM | Mentor | Self |
| PM | Head phụ trách dự án | Mentor | Self |
| Một người đổi vai trò | Xét từng đoạn tương ứng | Theo lịch sử Mentor | Self theo người trong kỳ |

## Phạm vi theo thao tác

| Thao tác | Điều kiện hệ thống hoặc quan hệ | Giới hạn dữ liệu |
| --- | --- | --- |
| Tra cứu tracking | HRBP, BU Head, chính chủ hoặc Mentor hiện tại | HRBP và BU Head xem Reviewing/Approved của người khác; chính chủ và Mentor xem Published/Closed |
| Điền phiếu | Chính evaluator được gán | Phiếu thuộc kỳ Open, trong submission window, ở trạng thái ghi được |
| Thay evaluator hoặc miễn phiếu | HRBP | Kỳ Open, phiếu chưa xử lý; thay evaluator không áp dụng cho Self |
| Calibration, review, approve cá nhân | BU Head | Không xử lý kết quả chính mình; calibration cần kết quả đủ dữ liệu |
| Publish hoặc Close | HRBP | Chỉ kỳ đạt trạng thái liền trước tương ứng |
| Đọc kết quả cá nhân | Chính nhân viên | Published hoặc Closed |
| Ghi feedback mentoring | Mentor hiện tại | Goal liên kết phải thuộc đúng Mentee |
| Tạo IDP từ kết quả | Mentor hiện tại theo guard IDP | Kết quả ở kỳ Published hoặc Closed và chưa có plan |

Xem [EmployeeService.GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211), [CycleService.EnsureEvaluatorCanWriteTask](../../backend/src/TalentHub.API/Services/CycleService.cs#L1356) và [ResultService.GetMyPublishedResultsAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L499).

```mermaid
flowchart LR
 HRBP --> A[Quản lý nhân sự và phân công]
 HRBP --> B[Thiết lập kỳ và công bố]
 Head[BU Head] --> C[Rà soát và duyệt]
 Head --> D[Làm phiếu được giao]
 PM --> D
 TL --> D
 Mentor --> D
 Mentor --> E[Feedback và IDP]
 Member --> F[Self và kết quả cá nhân]
 Mentee --> E
 SysAdmin --> G[Tài khoản và nhật ký]
```

- Nhóm vận hành dùng hồ sơ, phân công, kế hoạch kỳ và tiến độ. Đối chiếu controller và service theo từng action. [11_API_REFERENCE](11_API_REFERENCE.md)
- Nhóm evaluator mở phiếu theo người được đánh giá, lưu nháp và nộp trong cửa sổ. [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx)
- Nhóm phát triển đi từ phần kết quả theo kỳ sang mục tiêu. [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx) · [GoalService.cs](../../backend/src/TalentHub.API/Services/GoalService.cs)
