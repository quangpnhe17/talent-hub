# Vấn đáp Database, kiến trúc và bảo mật

### DB-01 · Vì sao tách Employees và Users?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Hồ sơ và thông tin xác thực có vòng đời khác nhau, Users unique theo EmployeeId. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · CK_Users_RolesMask](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L110) dòng 110.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-02 · Quan hệ nhiều-nhiều ở đâu?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Employee và Project nối qua ProjectAssignments có thuộc tính vai trò và hiệu lực. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectAssignment.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-03 · Tại sao không lưu role dự án trên Employees?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Một người có nhiều vai trò theo dự án và có lịch sử theo ngày. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectAssignment.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-04 · MentorAssignment giữ gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Hai FK người và khoảng hiệu lực, phục vụ lịch sử sinh Potential. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [MentorAssignment.cs](../../backend/src/TalentHub.API/Models/MentorAssignment.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-05 · Vì sao cần ProjectHeadAssignment?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Một dự án có Head phụ trách thay đổi theo ngày, dùng thời gian quan sát để sinh phiếu. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectHeadAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectHeadAssignment.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-06 · Participant unique theo gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Một hàng cho cặp CycleId và EmployeeId. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · new { x.CycleId, x.EmployeeId }](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L385) dòng 385.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-07 · Tại sao có Task và Result?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Một người nhiều nguồn/đoạn phiếu nhưng một tổng hợp theo participant. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AssessmentTask.cs](../../backend/src/TalentHub.API/Models/AssessmentTask.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-08 · Response liên hệ Task thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** TaskId unique nên tối đa một response trên một task. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · x.TaskId).IsUnique](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L451) dòng 451.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-09 · Score liên hệ criterion thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Unique ResponseId + CriterionId chống hai điểm cho cùng tiêu chí trong response. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · x.ResponseId, x.CriterionId](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L466) dòng 466.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-10 · Tại sao Result unique ParticipantId?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Chặn ghi hai tổng hợp cho một người trong cùng cycle. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · x.ParticipantId).IsUnique](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L505) dòng 505.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-11 · Log calibration chứa gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Liên kết Result và actor để lưu dấu vết lý do và điểm thay đổi. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CalibrationLog.cs](../../backend/src/TalentHub.API/Models/CalibrationLog.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-12 · Bản ghi thay phiếu tham chiếu gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Phiếu mới liên kết phiếu trước bằng ReplacementOfId. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AssessmentTask.cs](../../backend/src/TalentHub.API/Models/AssessmentTask.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-13 · NormalizedCode có tác dụng gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Unique trên giá trị chuẩn hóa để đồng nhất tra cứu và tránh trùng. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · x.NormalizedCode](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L94) dòng 94.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-14 · SQL kiểm tra được tổng Allocation không?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Check hiện tại xác thực từng giá trị, service tính tổng trên các khoảng chồng. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · CK_ProjectAssignments_Allocation](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L162) dòng 162.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-15 · Khoảng nửa mở giúp gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Ngày chuyển thuộc đoạn bắt đầu tại ngày đó; tính số ngày bằng hiệu hai DayNumber. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs · record DateInterval](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L5) dòng 5.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-16 · Check Score kiểm tra gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Điểm từng tiêu chí từ 1 đến 5. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · CK_AssessmentScores_Score](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L463) dòng 463.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-17 · Template có khóa gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Unique theo CycleId, Source và TargetRole. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · x.CycleId, x.Source, x.TargetRole](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L344) dòng 344.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-18 · Tại sao dùng Restrict?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Hạn chế xóa bản ghi đang được tham chiếu trong lịch sử nghiệp vụ. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · DeleteBehavior.Restrict](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L117) dòng 117.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-19 · RowVersion do đâu cấu hình?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Mapping gắn IsRowVersion cho entity thay đổi; API truyền base64. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · IsRowVersion](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L76) dòng 76.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-20 · Snapshot segment nằm đâu?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** SegmentsSnapshotJson trên CycleParticipant giữ đầu vào Performance đã chốt. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CycleParticipant.cs](../../backend/src/TalentHub.API/Models/CycleParticipant.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-21 · ScoringVersion lưu ở đâu?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Cycle mang version tính và Result lưu version sử dụng. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AssessmentResult.cs](../../backend/src/TalentHub.API/Models/AssessmentResult.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-22 · Migration đa vai trò thêm gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Đọc Up/Down để thấy thay đổi về allocation, Head và lịch sử scoring. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs](../../backend/src/TalentHub.API/Data/Migrations/20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-23 · DevelopmentPlan gắn với bao nhiêu Result?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Mỗi plan tham chiếu một Result, unique ResultId giới hạn tối đa một plan trên kết quả. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · x.ResultId).IsUnique](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L546) dòng 546.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-24 · Goal gắn PlanItem thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** PlanItemId nullable và filter unique cho goal có liên kết. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs · x.PlanItemId).IsUnique](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L239) dòng 239.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### DB-25 · RefreshToken lưu gì đáng chú ý?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Hash token và FamilyId để quản lý phiên và rotation. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [RefreshToken.cs](../../backend/src/TalentHub.API/Models/RefreshToken.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-01 · Vì sao chọn Layered?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Chia trách nhiệm controller, nghiệp vụ và dữ liệu trong một ứng dụng dễ triển khai. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs](../../backend/src/TalentHub.API/Program.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-02 · Vì sao chưa cần Microservices?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Các luồng kỳ, phiếu và kết quả cần transaction cùng dữ liệu, quy mô đồ án phù hợp một API. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [UnitOfWork.cs](../../backend/src/TalentHub.API/Repositories/UnitOfWork.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-03 · Layered khác Clean Architecture thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Layered mô tả tầng; Clean nhấn hướng phụ thuộc vào lõi. PeopleCore tổ chức nhiều thư mục trong một project. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [TalentHub.API.csproj](../../backend/src/TalentHub.API/TalentHub.API.csproj).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-04 · Controller gọi DbContext trực tiếp có chi phí gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Ghép HTTP với truy vấn, khó tái dùng guard và transaction; cấu trúc hiện tại chuyển qua service. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeesController.cs](../../backend/src/TalentHub.API/Controllers/EmployeesController.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-05 · Đổi ID URL rồi API làm gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Tracking so người dùng với chủ dữ liệu, role và quan hệ mentor trước khi trả. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeService.cs · GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-06 · Postman khác UI về quyền không?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Cùng route và cùng service guard cho mọi client. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · EnsureEvaluatorCanWriteTask](../../backend/src/TalentHub.API/Services/CycleService.cs#L784) dòng 784.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-07 · CORS phục vụ gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Cho phép origin cấu hình gọi qua trình duyệt theo chính sách, còn authorization xử lý quyền dữ liệu. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddCors](../../backend/src/TalentHub.API/Program.cs#L150) dòng 150.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-08 · Bearer hết hạn thì sao?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Client có logic refresh và thử lại theo chính sách; hết phiên thì mất xác thực. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [http.ts · tryRefreshSession](../../frontend/src/shared/api/http.ts#L48) dòng 48.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-09 · Tài khoản bị khóa giữa phiên có tác động gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** JWT validation tải lại người dùng để kiểm tra trạng thái và quyền. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · OnTokenValidated](../../backend/src/TalentHub.API/Program.cs#L108) dòng 108.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-10 · SQL injection được giảm thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Query LINQ qua EF dùng cơ chế tham số hóa cho giá trị; raw SQL cần kiểm tra riêng. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [Repository.cs](../../backend/src/TalentHub.API/Repositories/Repository.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-11 · React hỗ trợ giảm XSS ra sao?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Text render thông thường được escape; kiểm tra cách gắn URL và dữ liệu minh chứng trong feature. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [GoalDetailPage.tsx](../../frontend/src/features/goals/GoalDetailPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-12 · Bằng chứng URL hợp lệ kiểm tra ở đâu?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** CycleService giới hạn liên kết minh chứng phiếu qua HTTPS. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ValidateEvidenceLinks](../../backend/src/TalentHub.API/Services/CycleService.cs#L798) dòng 798.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-13 · Có tự chấm ngoài Self được không?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Planner bỏ evaluator trùng evaluatee; thay evaluator cũng có guard. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · GenerateProjectEvaluatorTasks](../../backend/src/TalentHub.API/Services/CycleService.cs#L1307) dòng 1307.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-14 · Có tự duyệt được không?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** ApproveResult kiểm tra EmployeeId của người duyệt với chủ kết quả. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · CANNOT_APPROVE_OWN_RESULT](../../backend/src/TalentHub.API/Services/ResultService.cs#L375) dòng 375.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-15 · Refresh rotation giải quyết gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Quản lý thay refresh token theo phiên và xử lý token đã sử dụng. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AuthService.cs](../../backend/src/TalentHub.API/Services/AuthService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-16 · Race mở kỳ giảm bằng gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Transaction Serializable, guard trạng thái, If-Match và idempotency key. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · OpenCycleAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L469) dòng 469.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-17 · Snapshot bảo toàn phần nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đầu vào segment/template và lịch sử kết quả; tên hiển thị ở các nơi join live vẫn cần kiểm tra. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CycleParticipant.cs](../../backend/src/TalentHub.API/Models/CycleParticipant.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-18 · Tệp minh chứng lưu đâu?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** IFileStorage đăng ký LocalFileStorage, metadata nằm trong bảng Evidences. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [LocalFileStorage.cs](../../backend/src/TalentHub.API/Services/LocalFileStorage.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-19 · Mở rộng nhiều API instance lưu ý gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Storage cục bộ phải được chia sẻ hoặc thay bằng provider chung; kiểm tra cơ chế rate limit cùng lúc. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddSingleton](../../backend/src/TalentHub.API/Program.cs#L24) dòng 24.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### ARC-20 · Audit và calibration log khác gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Audit phản ánh hành động chung, CalibrationLog lưu chi tiết chuyên biệt của hiệu chỉnh. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CalibrationLog.cs](../../backend/src/TalentHub.API/Models/CalibrationLog.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.
