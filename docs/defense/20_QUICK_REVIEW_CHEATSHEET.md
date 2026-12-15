# Ôn nhanh trước giờ bảo vệ

## 30 câu nghiệp vụ

1. **PeopleCore giải quyết việc gì?** Chuẩn hóa đánh giá và phát triển nhân sự trong BU phần mềm; kết nối phân công, kỳ đánh giá và IDP.
2. **Vì sao quy trình thủ công khó?** Bảng tính dễ mất mốc giao vai trò hoặc người quan sát, khiến chấm nhầm nguồn.
3. **Ai dùng hệ thống?** HRBP điều phối; Head phê duyệt; PM, TL, Mentor chấm; Employee đọc và phát triển; SysAdmin quản trị.
4. **Performance là gì?** Kết quả công việc theo đoạn dự án và nguồn của vai trò đó.
5. **Potential là gì?** Trục tiềm năng rút từ phiếu Mentor và số ngày quan sát.
6. **Vì sao có hai trục?** Hai nhân viên cùng kết quả giao hàng có thể khác về tiềm năng phát triển, nên hành động tiếp theo khác nhau.
7. **9-Box dùng vào lúc nào?** Khi có cả hai điểm, ô giúp đối thoại về nhóm phát triển; hiệu chỉnh có lý do.
8. **Mentoring đóng vai trò gì?** Mentor là nguồn Potential và đối tác theo dõi mục tiêu sau kỳ.
9. **IDP đưa kết quả vào hành động thế nào?** Mentor tạo kế hoạch từ kết quả đã công bố rồi kích hoạt hạng mục thành mục tiêu.
10. **Phạm vi HRM tới đâu?** Code tập trung nhân sự phục vụ chấm, phân công và phát triển; lương và tuyển dụng ngoài phạm vi.
11. **Đâu là bài toán khó nhất?** Giữ đúng nguồn theo những khoảng thay đổi, rồi cân theo effort và độ phủ.
12. **Vai trò Head có hai ngữ cảnh gì?** BUHead là cờ hệ thống; Head phụ trách dự án là quan hệ lịch sử sinh phiếu PM.
13. **Vì sao lưu kết quả lịch sử?** So sánh qua kỳ và giải trình theo dữ liệu đã chốt, kể cả khi phân công hiện tại thay đổi.
14. **Self đóng góp gì?** Ghi góc nhìn cá nhân để đọc khi rà soát, hai trục dùng các nguồn chấm.
15. **Khi không đủ dữ liệu thì nói gì?** Chỉ ra gate nào thiếu; kết quả không có Raw Box để phân nhóm.
16. **Xử lý bench thế nào?** Participation 0; có thể vẫn có Mentor và Self
17. **Xử lý pm kiêm mentor thế nào?** Hai phiếu có nguồn và rubric riêng
18. **Xử lý tl kiêm mentor thế nào?** Quan hệ dự án và mentoring cùng tồn tại
19. **Xử lý member kiêm mentor thế nào?** Vai trò Mentor suy từ phân công, không từ ProjectRole
20. **Xử lý mentor là mentee thế nào?** Hợp lệ nếu không có đường quay về
21. **Xử lý một người chấm cả hai trục thế nào?** V2 ghi multi-source nếu cả nguồn có phiếu nộp
22. **Xử lý đổi mentor thế nào?** Hai phiếu; Potential cân 40/60 theo ngày
23. **Xử lý không có mentor thế nào?** Mentor coverage 0; Raw null
24. **Xử lý pm cấp cao thiếu mentor thế nào?** Đủ P vẫn thiếu Potential
25. **Xử lý tự mentoring thế nào?** Bị service và check constraint chặn
26. **Xử lý chu trình đồng thời thế nào?** Từ chối do có phần giao trên đường đi
27. **Xử lý chu trình lịch sử thế nào?** Không có giao thời gian trên đường đi; không bị chặn vì chu trình
28. **Xử lý nhiều phiếu một người thế nào?** Một participant, ít nhất bốn phiếu trong ví dụ
29. **Xử lý một evaluator nhiều phiếu thế nào?** Phiếu tách theo dự án và đoạn
30. **Xử lý pm hoặc tl đổi thế nào?** Hai phiếu của nguồn đó theo ngày thực tế

## 30 câu kỹ thuật

1. **Entry point ASP.NET nằm đâu?** Program dùng top-level statements để cấu hình host, service, middleware và endpoint.
2. **Controller làm gì?** Nhận HTTP và DTO, chuyển sang service rồi trả kết quả; guard nghiệp vụ phần lớn ở service.
3. **Routing hoạt động thế nào?** Prefix ở Route của lớp kết hợp HttpGet/HttpPost của action; guid constraint lọc đường dẫn.
4. **Model binding đọc gì?** Route ID, query phân trang, body DTO và header được bind theo action.
5. **DTO có ích gì?** Giới hạn dữ liệu qua API và tách nghiệp vụ khỏi persistence model.
6. **Khi nào dùng GET?** Đọc tài nguyên hoặc preview mà không ghi dữ liệu; ví dụ preview kỳ.
7. **Khi nào API dùng POST?** Tạo tài nguyên hoặc kích hoạt command có side effect như Open hoặc Publish.
8. **Khi nào dùng PATCH?** Đổi một phần dữ liệu entity với contract của update action.
9. **Khi nào dùng PUT?** Template update thay tập tiêu chí thông qua endpoint PUT.
10. **400 và 422 khác nhau thế nào?** 400 cho input sai quy tắc khai báo, 422 khi điều kiện nghiệp vụ không đạt như thiếu người Eligible.
11. **401 và 403 phân biệt ra sao?** 401 liên quan xác thực; 403 dành cho actor đã xác thực nhưng thiếu quyền thao tác.
12. **409 dùng ở đâu?** Xung đột với trạng thái hiện tại, ví dụ sửa template sau Draft.
13. **Score liên hệ criterion thế nào?** Unique ResponseId + CriterionId chống hai điểm cho cùng tiêu chí trong response.
14. **Tại sao Result unique ParticipantId?** Chặn ghi hai tổng hợp cho một người trong cùng cycle.
15. **Log calibration chứa gì?** Liên kết Result và actor để lưu dấu vết lý do và điểm thay đổi.
16. **Bản ghi thay phiếu tham chiếu gì?** Phiếu mới liên kết phiếu trước bằng ReplacementOfId.
17. **NormalizedCode có tác dụng gì?** Unique trên giá trị chuẩn hóa để đồng nhất tra cứu và tránh trùng.
18. **SQL kiểm tra được tổng Allocation không?** Check hiện tại xác thực từng giá trị, service tính tổng trên các khoảng chồng.
19. **Khoảng nửa mở giúp gì?** Ngày chuyển thuộc đoạn bắt đầu tại ngày đó; tính số ngày bằng hiệu hai DayNumber.
20. **Check Score kiểm tra gì?** Điểm từng tiêu chí từ 1 đến 5.
21. **Template có khóa gì?** Unique theo CycleId, Source và TargetRole.
22. **Mutation dùng cho việc gì?** Đổi dữ liệu qua API, chẳng hạn cập nhật phân công.
23. **Invalidate cache để làm gì?** Đánh dấu dữ liệu cũ rồi nạp lại theo chính sách React Query sau ghi.
24. **Router nối màn hình ra sao?** Routes lồng qua MainLayout; param id phân biệt object detail.
25. **ProtectedRoute kiểm tra gì?** Session và quyền hiển thị route dựa trên thông tin xác thực.
26. **Menu dựa trên gì?** Workspace và quyền tính từ dữ liệu người đăng nhập, xem logic ghép menu trong layout.
27. **Ẩn menu có bảo vệ API không?** Menu giúp điều hướng. Service kiểm tra quyền độc lập trên request.
28. **HTTP client thêm gì?** Đóng gói fetch, auth header, parse lỗi và retry refresh khi phù hợp.
29. **Token nằm ở đâu?** Access token giữ trong bộ nhớ HTTP client. Refresh đi qua hợp đồng phiên với backend.
30. **Trang đăng nhập xử lý gì?** Thu thập thông tin, gọi AuthContext và phản ánh lỗi hoặc điều hướng.

## 15 công thức và quy tắc

1. Khoảng ngày `[StartOn, EndExclusive)`.
2. TaskScore = Σ Score × Weight, làm tròn 4 chữ số.
3. Allocation từng phân công từ 1 đến 100, tổng trên đoạn giao không vượt 100.
4. EffectiveEffortDays = ObservedDays × Allocation / 100.
5. ExpectedEffortDays dựa vào toàn đoạn của nhân viên.
6. Member dùng phần giao PM và TL.
7. TL dùng PM, PM dùng Head.
8. Segment coverage = valid effort / expected effort, cần ≥70%.
9. Performance coverage = valid effort từ đoạn đạt / tổng expected, cần ≥70%.
10. Participation = expected effort / EligibleDays, cần ≥30%.
11. Mentor coverage = SubmittedMentorDays / EligibleDays V2, cần ≥70%.
12. Potential cân theo ObservedDays của phiếu Mentor đã nộp.
13. Self chỉ phản tư; Waived, Superseded và Expired không đóng góp điểm.
14. Level đổi ở 2.5 và 3.75, Box = 3×Level(T)+Level(P)+1.
15. Raw ghi calculator; Final ghi kết quả sau calibration.

## 20 file

1. [Program.cs](../../backend/src/TalentHub.API/Program.cs)
2. [AppDbContext.cs](../../backend/src/TalentHub.API/Data/AppDbContext.cs)
3. [UnitOfWork.cs](../../backend/src/TalentHub.API/Repositories/UnitOfWork.cs)
4. [AuthService.cs](../../backend/src/TalentHub.API/Services/AuthService.cs)
5. [EmployeeService.cs](../../backend/src/TalentHub.API/Services/EmployeeService.cs)
6. [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs)
7. [MentoringService.cs](../../backend/src/TalentHub.API/Services/MentoringService.cs)
8. [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs)
9. [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs)
10. [ResultService.cs](../../backend/src/TalentHub.API/Services/ResultService.cs)
11. [IdpService.cs](../../backend/src/TalentHub.API/Services/IdpService.cs)
12. [GoalService.cs](../../backend/src/TalentHub.API/Services/GoalService.cs)
13. [ReportingService.cs](../../backend/src/TalentHub.API/Services/ReportingService.cs)
14. [DemoSeeder.cs](../../backend/src/TalentHub.API/Data/DemoSeeder.cs)
15. [App.tsx](../../frontend/src/app/App.tsx)
16. [MainLayout.tsx](../../frontend/src/app/MainLayout.tsx)
17. [http.ts](../../frontend/src/shared/api/http.ts)
18. [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx)
19. [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx)
20. [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx)

## Kiểm tra cuối

- Vòng đời kỳ Draft → Open → Reviewing → Approved → Published → Closed. Có nhánh Cancelled từ Draft và Open.
- Endpoints cốt lõi preview/open/progress/start-review trong cycles, task draft/submit, calibration/approve/publish trong controllers. [11_API_REFERENCE](11_API_REFERENCE.md)
- Bảng quan trọng ProjectAssignments, MentorAssignments, CycleParticipants, AssessmentTasks, AssessmentResults, CalibrationLogs và DevelopmentPlans. [07_DATABASE_GUIDE](07_DATABASE_GUIDE.md)
- Ai chấm ai và phạm vi dữ liệu. [03_ACTORS_AND_PERMISSIONS](03_ACTORS_AND_PERMISSIONS.md)
- Ngoại lệ thử miệng 80%/80% giao 60%, Head tự duyệt, kỳ V1/V2, sửa template sau Open. [04_BUSINESS_EDGE_CASES](04_BUSINESS_EDGE_CASES.md) · [22_KNOWN_LIMITATIONS](22_KNOWN_LIMITATIONS.md)
