# Vấn đáp tổng quan và nghiệp vụ

### SYS-01 · PeopleCore giải quyết việc gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Chuẩn hóa đánh giá và phát triển nhân sự trong BU phần mềm; kết nối phân công, kỳ đánh giá và IDP. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-02 · Vì sao quy trình thủ công khó?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Bảng tính dễ mất mốc giao vai trò hoặc người quan sát, khiến chấm nhầm nguồn. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-03 · Ai dùng hệ thống?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** HRBP điều phối; Head phê duyệt; PM, TL, Mentor chấm; Employee đọc và phát triển; SysAdmin quản trị. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [Enums.cs](../../backend/src/TalentHub.API/Models/Enums.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-04 · Performance là gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Kết quả công việc theo đoạn dự án và nguồn của vai trò đó. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-05 · Potential là gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Trục tiềm năng rút từ phiếu Mentor và số ngày quan sát. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-06 · Vì sao có hai trục?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Hai nhân viên cùng kết quả giao hàng có thể khác về tiềm năng phát triển, nên hành động tiếp theo khác nhau. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AssessmentResult.cs](../../backend/src/TalentHub.API/Models/AssessmentResult.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-07 · 9-Box dùng vào lúc nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Khi có cả hai điểm, ô giúp đối thoại về nhóm phát triển; hiệu chỉnh có lý do. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs](../../backend/src/TalentHub.API/Services/ResultService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-08 · Mentoring đóng vai trò gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Mentor là nguồn Potential và đối tác theo dõi mục tiêu sau kỳ. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs](../../backend/src/TalentHub.API/Services/MentoringService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-09 · IDP đưa kết quả vào hành động thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Mentor tạo kế hoạch từ kết quả đã công bố rồi kích hoạt hạng mục thành mục tiêu. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [IdpService.cs](../../backend/src/TalentHub.API/Services/IdpService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-10 · Phạm vi HRM tới đâu?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Code tập trung nhân sự phục vụ chấm, phân công và phát triển; lương và tuyển dụng ngoài phạm vi. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs](../../backend/src/TalentHub.API/Data/AppDbContext.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-11 · Đâu là bài toán khó nhất?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Giữ đúng nguồn theo những khoảng thay đổi, rồi cân theo effort và độ phủ. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-12 · Vai trò Head có hai ngữ cảnh gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** BUHead là cờ hệ thống; Head phụ trách dự án là quan hệ lịch sử sinh phiếu PM. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectHeadAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectHeadAssignment.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-13 · Vì sao lưu kết quả lịch sử?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** So sánh qua kỳ và giải trình theo dữ liệu đã chốt, kể cả khi phân công hiện tại thay đổi. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeService.cs](../../backend/src/TalentHub.API/Services/EmployeeService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-14 · Self đóng góp gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Ghi góc nhìn cá nhân để đọc khi rà soát, hai trục dùng các nguồn chấm. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Enums.cs](../../backend/src/TalentHub.API/Models/Enums.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### SYS-15 · Khi không đủ dữ liệu thì nói gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Chỉ ra gate nào thiếu; kết quả không có Raw Box để phân nhóm. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BUS-01 · Xử lý hai dự án đồng thời thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Có hai segment, effort 60 và 40. Ví dụ đầu vào. An có A=60%, B=40% trong 100 ngày.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 01 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “An có A=60%, B=40% trong 100 ngày”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-02 · Xử lý ba dự án đồng thời thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Ba segment; tổng effort bằng eligible days nếu hiệu lực cả kỳ. Ví dụ đầu vào. A=40%, B=35%, C=25%.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 02 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “A=40%, B=35%, C=25%”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-03 · Xử lý ba vai trò ở ba dự án thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** A cần PM và TL, B cần PM, C cần Head. Ví dụ đầu vào. A Member 40%, B TL 35%, C PM 25%.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 03 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “A Member 40%, B TL 35%, C PM 25%”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-04 · Xử lý member nửa kỳ rồi tl thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Ngày chuyển thuộc TL; hai segment. Ví dụ đầu vào. Ngày 51 cắt hàng Member, tạo TL.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 04 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Ngày 51 cắt hàng Member, tạo TL”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-05 · Xử lý tl lên pm giữa kỳ thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** PM chấm thời gian TL, Head chấm thời gian PM. Ví dụ đầu vào. 50 ngày mỗi vai trò.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 05 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “50 ngày mỗi vai trò”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-06 · Xử lý member → tl → pm thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Dùng nguồn tương ứng cho từng đoạn. Ví dụ đầu vào. Ba đoạn 30/30/40 ngày.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 06 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Ba đoạn 30/30/40 ngày”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-07 · Xử lý pm xuống member thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Head chấm 40 ngày đầu; PM mới và TL chấm phần sau. Ví dụ đầu vào. Ngày 41 chuyển và có PM mới.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 07 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Ngày 41 chuyển và có PM mới”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-08 · Xử lý đổi allocation thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Expected effort 25+50=75. Ví dụ đầu vào. 50 ngày 50% rồi 50 ngày 100%.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 08 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “50 ngày 50% rồi 50 ngày 100%”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-09 · Xử lý cùng ngày khác allocation thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Ngày lịch giống nhau nhưng trọng số effort tỷ lệ 4:1. Ví dụ đầu vào. Hai dự án trùng 100 ngày, 80% và 20%.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 09 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Hai dự án trùng 100 ngày, 80% và 20%”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-10 · Xử lý vượt tổng phân bổ thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Từ chối phần giao 110%. Ví dụ đầu vào. A=70% và B thêm 40% có ngày giao.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 10 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · EnsureProjectAssignmentInvariantsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L878) dòng 878.

**Hỏi tiếp.** Nếu thay một điều kiện trong “A=70% và B thêm 40% có ngày giao”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-11 · Xử lý hai vai trò cùng dự án thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Từ chối dù tổng allocation ≤100%. Ví dụ đầu vào. Đang TL, thêm PM với ngày trùng.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 11 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Đang TL, thêm PM với ngày trùng”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-12 · Xử lý nhiều thay đổi cùng ngày thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Batch kiểm tra trạng thái sau cả nhóm thay đổi. Ví dụ đầu vào. PM cũ và mới chuyển cùng mốc.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 12 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · BatchTransitionAssignmentsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L498) dòng 498.

**Hỏi tiếp.** Nếu thay một điều kiện trong “PM cũ và mới chuyển cùng mốc”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-13 · Xử lý chỉ tham gia vài ngày thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Participation 5%; thiếu dữ liệu V2. Ví dụ đầu vào. 5 ngày 100% trong kỳ 100 ngày.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 13 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “5 ngày 100% trong kỳ 100 ngày”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-14 · Xử lý bench thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Participation 0; có thể vẫn có Mentor và Self. Ví dụ đầu vào. Không có phân công.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 14 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Không có phân công”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-15 · Xử lý pm kiêm mentor thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Hai phiếu có nguồn và rubric riêng. Ví dụ đầu vào. Cùng ID chấm P và T cho Member.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 15 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs · multiSourceEvaluators =](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L416) dòng 416.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Cùng ID chấm P và T cho Member”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-16 · Xử lý tl kiêm mentor thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Quan hệ dự án và mentoring cùng tồn tại. Ví dụ đầu vào. TL của A cũng là Mentor của B.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 16 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “TL của A cũng là Mentor của B”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-17 · Xử lý member kiêm mentor thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Vai trò Mentor suy từ phân công, không từ ProjectRole. Ví dụ đầu vào. Một Member được HRBP gán làm Mentor.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 17 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Một Member được HRBP gán làm Mentor”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-18 · Xử lý mentor là mentee thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Hợp lệ nếu không có đường quay về. Ví dụ đầu vào. A → B và B → C.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 18 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “A → B và B → C”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-19 · Xử lý một người chấm cả hai trục thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** V2 ghi multi-source nếu cả nguồn có phiếu nộp. Ví dụ đầu vào. PM=4, Mentor=3 là một người.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 19 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “PM=4, Mentor=3 là một người”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-20 · Xử lý đổi mentor thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Hai phiếu; Potential cân 40/60 theo ngày. Ví dụ đầu vào. 40 ngày A, 60 ngày B.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 20 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · ReplaceAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L166) dòng 166.

**Hỏi tiếp.** Nếu thay một điều kiện trong “40 ngày A, 60 ngày B”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-21 · Xử lý không có mentor thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Mentor coverage 0; Raw null. Ví dụ đầu vào. Member có P đủ nhưng 0 ngày Mentor.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 21 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Member có P đủ nhưng 0 ngày Mentor”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-22 · Xử lý pm cấp cao thiếu mentor thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Đủ P vẫn thiếu Potential. Ví dụ đầu vào. Head chấm đủ 100%, mentor trống.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 22 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Head chấm đủ 100%, mentor trống”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-23 · Xử lý tự mentoring thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Bị service và check constraint chặn. Ví dụ đầu vào. A → A.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 23 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “A → A”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-24 · Xử lý chu trình đồng thời thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Từ chối do có phần giao trên đường đi. Ví dụ đầu vào. A → B → C → A có cùng ngày.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 24 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “A → B → C → A có cùng ngày”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-25 · Xử lý chu trình lịch sử thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Không có giao thời gian trên đường đi; không bị chặn vì chu trình. Ví dụ đầu vào. A → B và B → C tháng 1, C → A tháng 2.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 25 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273.

**Hỏi tiếp.** Nếu thay một điều kiện trong “A → B và B → C tháng 1, C → A tháng 2”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-26 · Xử lý nhiều phiếu một người thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Một participant, ít nhất bốn phiếu trong ví dụ. Ví dụ đầu vào. Một Member đủ PM, TL, Mentor và Self.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 26 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Một Member đủ PM, TL, Mentor và Self”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-27 · Xử lý một evaluator nhiều phiếu thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Phiếu tách theo dự án và đoạn. Ví dụ đầu vào. Cùng PM quan sát An tại A và B.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 27 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Cùng PM quan sát An tại A và B”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-28 · Xử lý pm hoặc tl đổi thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Hai phiếu của nguồn đó theo ngày thực tế. Ví dụ đầu vào. Mỗi evaluator 50 ngày.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 28 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Mỗi evaluator 50 ngày”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-29 · Xử lý head đổi giữa kỳ thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Hai phiếu Head; mỗi phiếu chỉ quan sát phần giao. Ví dụ đầu vào. Hai Head nối tiếp nhau khi chấm PM.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 29 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Hai Head nối tiếp nhau khi chấm PM”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-30 · Xử lý dự án thiếu pm hoặc tl thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Có phiếu nguồn hiện diện; thiếu giao nên đoạn rớt. Ví dụ đầu vào. Chỉ có PM với Member.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 30 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Chỉ có PM với Member”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-31 · Xử lý thiếu head thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Không có Head task cho phần trống; ảnh hưởng coverage. Ví dụ đầu vào. PM không có Head phụ trách.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 31 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “PM không có Head phụ trách”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-32 · Xử lý thiếu phiếu bắt buộc thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Không chuyển Reviewing nếu phiếu bắt buộc chưa xử lý. Ví dụ đầu vào. Còn Pending trước deadline.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 32 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Còn Pending trước deadline”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-33 · Xử lý evaluator bị khóa thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Deactivate nhân viên trả 409 UNRESOLVED_ASSESSMENT_TASKS; HRBP thay evaluator hoặc miễn phiếu trước khi thực hiện lại. Ví dụ đầu vào. Evaluator có phiếu bắt buộc Pending trong kỳ Open.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 33 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Evaluator có phiếu bắt buộc Pending trong kỳ Open”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-34 · Xử lý waived thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Không tính điểm phiếu; expected effort giữ nguyên. Ví dụ đầu vào. HRBP miễn phiếu PM chưa nộp kèm lý do.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 34 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · WaiveTaskAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1158) dòng 1158.

**Hỏi tiếp.** Nếu thay một điều kiện trong “HRBP miễn phiếu PM chưa nộp kèm lý do”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-35 · Xử lý replaced thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Gốc Superseded, phiếu mới giữ segment effort. Ví dụ đầu vào. HRBP thay PM, phiếu gốc Pending.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 35 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ReplaceTaskEvaluatorAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1070) dòng 1070.

**Hỏi tiếp.** Nếu thay một điều kiện trong “HRBP thay PM, phiếu gốc Pending”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-36 · Xử lý expired thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Draft đổi Expired; không có điểm tổng hợp. Ví dụ đầu vào. Còn Draft lúc hết hạn và bắt đầu review.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 36 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · StartReviewAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1193) dòng 1193.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Còn Draft lúc hết hạn và bắt đầu review”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-37 · Xử lý self thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Chỉ góp phản tư, không tính hai trục. Ví dụ đầu vào. Nhân viên tự ghi nhận xét.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 37 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Nhân viên tự ghi nhận xét”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-38 · Xử lý tự chấm ngoài self thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Bỏ evaluator tự chấm khi sinh phiếu; khi thay thì từ chối. Ví dụ đầu vào. EvaluatorId trùng EmployeeId.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 38 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388.

**Hỏi tiếp.** Nếu thay một điều kiện trong “EvaluatorId trùng EmployeeId”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-39 · Xử lý 80% + 80% chỉ giao 60% thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Coverage hợp lệ 60%, segment Member rớt. Ví dụ đầu vào. [0,80) và [20,100).

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 39 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs · ComputeParticipantV2](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L240) dòng 240.

**Hỏi tiếp.** Nếu thay một điều kiện trong “[0,80) và [20,100)”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-40 · Xử lý đúng 70% thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Giao đúng 70 ngày; đoạn đạt. Ví dụ đầu vào. [0,85) và [15,100).

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 40 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs · ComputeParticipantV2](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L240) dòng 240.

**Hỏi tiếp.** Nếu thay một điều kiện trong “[0,85) và [15,100)”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-41 · Xử lý đúng 30% thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Participation đạt, vẫn xét hai coverage. Ví dụ đầu vào. Expected effort 30, eligible 100.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 41 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs · MinProjectParticipationThreshold](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L152) dòng 152.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Expected effort 30, eligible 100”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-42 · Xử lý ngưỡng 9-box thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** P Medium, T High, Box 8. Ví dụ đầu vào. P=2.5, T=3.75.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 42 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs · ComputeLevel](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L467) dòng 467.

**Hỏi tiếp.** Nếu thay một điều kiện trong “P=2.5, T=3.75”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-43 · Xử lý head vừa chấm vừa duyệt thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Guard chống tự duyệt theo người được đánh giá; quy trình không buộc đổi Head vì đã chấm. Ví dụ đầu vào. Head chấm PM khác rồi rà soát.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 43 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Head chấm PM khác rồi rà soát”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-44 · Xử lý head tự duyệt thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** 403; cần Head khác xử lý, hoặc loại trừ ở Draft trong trường hợp Head duy nhất. Ví dụ đầu vào. Result thuộc chính Head.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 44 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Result thuộc chính Head”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-45 · Xử lý head không đồng ý điểm thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Calibration ghi điểm Final và lý do, giữ Raw. Ví dụ đầu vào. Kết quả đủ dữ liệu đang Reviewing.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 45 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · CalibrateAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L271) dòng 271.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Kết quả đủ dữ liệu đang Reviewing”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-46 · Xử lý đổi ô do calibration thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Box 8 → 9. Ví dụ đầu vào. P=3.5 → 4, T=4.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 46 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · CalibrateAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L271) dòng 271.

**Hỏi tiếp.** Nếu thay một điều kiện trong “P=3.5 → 4, T=4”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-47 · Xử lý sửa phân công sau open thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Phiếu và segment đã chốt cho kỳ không sinh lại. Ví dụ đầu vào. HRBP đổi Allocation trong thời gian nộp.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 47 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360.

**Hỏi tiếp.** Nếu thay một điều kiện trong “HRBP đổi Allocation trong thời gian nộp”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-48 · Xử lý sửa template sau open thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** 409 CYCLE_NOT_DRAFT. Ví dụ đầu vào. PUT template trên kỳ Open.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 48 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · UpdateTemplateAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L147) dòng 147.

**Hỏi tiếp.** Nếu thay một điều kiện trong “PUT template trên kỳ Open”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-49 · Xử lý mở kỳ đồng thời thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Serializable, kiểm tra trạng thái và RowVersion; retry cùng key khi Open trả trạng thái hiện tại. Ví dụ đầu vào. Hai yêu cầu trên cùng bản Draft.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 49 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · OpenCycleAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L466) dòng 466.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Hai yêu cầu trên cùng bản Draft”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.

### BUS-50 · Xử lý xem trước công bố thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Kết quả kỳ chưa Published/Closed không xuất hiện. Ví dụ đầu vào. Nhân viên mở mục kết quả cá nhân lúc Approved.

**Giải thích sâu.** Đối chiếu dữ liệu đầu vào với điều kiện và đầu ra ở đoạn code được dẫn. Case 50 trong [tình huống thực hành](04_BUSINESS_EDGE_CASES.md)

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · PublishCycleAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L448) dòng 448.

**Hỏi tiếp.** Nếu thay một điều kiện trong “Nhân viên mở mục kết quả cá nhân lúc Approved”, kiểm tra giá trị nào trước?

**Sai lầm dễ mắc.** Suy kết quả từ tên trạng thái hoặc chức danh mà bỏ dữ liệu đầu vào.
