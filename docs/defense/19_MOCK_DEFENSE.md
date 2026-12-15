# Ba buổi bảo vệ mô phỏng

Mỗi lượt, giảng viên đọc câu hỏi trước. Sinh viên có tối đa một phút để đáp. Dùng câu truy vấn ngay sau lời đáp nếu người trả lời bỏ qua dữ liệu, điều kiện hoặc điểm đọc code.

## Bộ 1 · Giảng viên nghiệp vụ

### Lượt 1

**Giảng viên.** PeopleCore giải quyết việc gì?

**Sinh viên.** Chuẩn hóa đánh giá và phát triển nhân sự trong BU phần mềm; kết nối phân công, kỳ đánh giá và IDP.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs) · [SYS-01](12_BUSINESS_QA.md).

### Lượt 2

**Giảng viên.** Vì sao quy trình thủ công khó?

**Sinh viên.** Bảng tính dễ mất mốc giao vai trò hoặc người quan sát, khiến chấm nhầm nguồn.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs) · [SYS-02](12_BUSINESS_QA.md).

### Lượt 3

**Giảng viên.** Ai dùng hệ thống?

**Sinh viên.** HRBP điều phối; Head phê duyệt; PM, TL, Mentor chấm; Employee đọc và phát triển; SysAdmin quản trị.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [Enums.cs](../../backend/src/TalentHub.API/Models/Enums.cs) · [SYS-03](12_BUSINESS_QA.md).

### Lượt 4

**Giảng viên.** Performance là gì?

**Sinh viên.** Kết quả công việc theo đoạn dự án và nguồn của vai trò đó.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs) · [SYS-04](12_BUSINESS_QA.md).

### Lượt 5

**Giảng viên.** Potential là gì?

**Sinh viên.** Trục tiềm năng rút từ phiếu Mentor và số ngày quan sát.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs) · [SYS-05](12_BUSINESS_QA.md).

### Lượt 6

**Giảng viên.** Xử lý hai dự án đồng thời thế nào?

**Sinh viên.** Có hai segment, effort 60 và 40

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “An có A=60%, B=40% trong 100 ngày”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-01](12_BUSINESS_QA.md).

### Lượt 7

**Giảng viên.** Xử lý ba dự án đồng thời thế nào?

**Sinh viên.** Ba segment; tổng effort bằng eligible days nếu hiệu lực cả kỳ

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “A=40%, B=35%, C=25%”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-02](12_BUSINESS_QA.md).

### Lượt 8

**Giảng viên.** Xử lý ba vai trò ở ba dự án thế nào?

**Sinh viên.** A cần PM và TL, B cần PM, C cần Head

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “A Member 40%, B TL 35%, C PM 25%”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-03](12_BUSINESS_QA.md).

### Lượt 9

**Giảng viên.** Xử lý member nửa kỳ rồi tl thế nào?

**Sinh viên.** Ngày chuyển thuộc TL; hai segment

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Ngày 51 cắt hàng Member, tạo TL”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-04](12_BUSINESS_QA.md).

### Lượt 10

**Giảng viên.** Xử lý tl lên pm giữa kỳ thế nào?

**Sinh viên.** PM chấm thời gian TL, Head chấm thời gian PM

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “50 ngày mỗi vai trò”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-05](12_BUSINESS_QA.md).

### Lượt 11

**Giảng viên.** Xử lý member → tl → pm thế nào?

**Sinh viên.** Dùng nguồn tương ứng cho từng đoạn

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Ba đoạn 30/30/40 ngày”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [BUS-06](12_BUSINESS_QA.md).

### Lượt 12

**Giảng viên.** Xử lý pm xuống member thế nào?

**Sinh viên.** Head chấm 40 ngày đầu; PM mới và TL chấm phần sau

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Ngày 41 chuyển và có PM mới”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-07](12_BUSINESS_QA.md).

### Lượt 13

**Giảng viên.** Xử lý đổi allocation thế nào?

**Sinh viên.** Expected effort 25+50=75

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “50 ngày 50% rồi 50 ngày 100%”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-08](12_BUSINESS_QA.md).

### Lượt 14

**Giảng viên.** Xử lý cùng ngày khác allocation thế nào?

**Sinh viên.** Ngày lịch giống nhau nhưng trọng số effort tỷ lệ 4:1

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Hai dự án trùng 100 ngày, 80% và 20%”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [BUS-09](12_BUSINESS_QA.md).

### Lượt 15

**Giảng viên.** Xử lý vượt tổng phân bổ thế nào?

**Sinh viên.** Từ chối phần giao 110%

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “A=70% và B thêm 40% có ngày giao”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ProjectService.cs · EnsureProjectAssignmentInvariantsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L878) dòng 878 · [BUS-10](12_BUSINESS_QA.md).

### Lượt 16

**Giảng viên.** Xử lý tự mentoring thế nào?

**Sinh viên.** Bị service và check constraint chặn

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “A → A”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [BUS-23](12_BUSINESS_QA.md).

### Lượt 17

**Giảng viên.** Xử lý chu trình đồng thời thế nào?

**Sinh viên.** Từ chối do có phần giao trên đường đi

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “A → B → C → A có cùng ngày”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [BUS-24](12_BUSINESS_QA.md).

### Lượt 18

**Giảng viên.** Xử lý chu trình lịch sử thế nào?

**Sinh viên.** Không có giao thời gian trên đường đi; không bị chặn vì chu trình

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “A → B và B → C tháng 1, C → A tháng 2”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [BUS-25](12_BUSINESS_QA.md).

### Lượt 19

**Giảng viên.** Xử lý nhiều phiếu một người thế nào?

**Sinh viên.** Một participant, ít nhất bốn phiếu trong ví dụ

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Một Member đủ PM, TL, Mentor và Self”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [BUS-26](12_BUSINESS_QA.md).

### Lượt 20

**Giảng viên.** Xử lý một evaluator nhiều phiếu thế nào?

**Sinh viên.** Phiếu tách theo dự án và đoạn

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Cùng PM quan sát An tại A và B”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [BUS-27](12_BUSINESS_QA.md).

### Lượt 21

**Giảng viên.** Xử lý pm hoặc tl đổi thế nào?

**Sinh viên.** Hai phiếu của nguồn đó theo ngày thực tế

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Mỗi evaluator 50 ngày”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [BUS-28](12_BUSINESS_QA.md).

### Lượt 22

**Giảng viên.** Xử lý head đổi giữa kỳ thế nào?

**Sinh viên.** Hai phiếu Head; mỗi phiếu chỉ quan sát phần giao

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Hai Head nối tiếp nhau khi chấm PM”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [BUS-29](12_BUSINESS_QA.md).

### Lượt 23

**Giảng viên.** Xử lý dự án thiếu pm hoặc tl thế nào?

**Sinh viên.** Có phiếu nguồn hiện diện; thiếu giao nên đoạn rớt

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Chỉ có PM với Member”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [BUS-30](12_BUSINESS_QA.md).

### Lượt 24

**Giảng viên.** Xử lý ngưỡng 9-box thế nào?

**Sinh viên.** P Medium, T High, Box 8

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “P=2.5, T=3.75”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ScoringCalculator.cs · ComputeLevel](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L467) dòng 467 · [BUS-42](12_BUSINESS_QA.md).

### Lượt 25

**Giảng viên.** Xử lý head vừa chấm vừa duyệt thế nào?

**Sinh viên.** Guard chống tự duyệt theo người được đánh giá; quy trình không buộc đổi Head vì đã chấm

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Head chấm PM khác rồi rà soát”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360 · [BUS-43](12_BUSINESS_QA.md).

### Lượt 26

**Giảng viên.** Xử lý head tự duyệt thế nào?

**Sinh viên.** 403; cần Head khác xử lý, hoặc loại trừ ở Draft trong trường hợp Head duy nhất

**Giảng viên hỏi sâu.** Áp câu trả lời vào dữ liệu “Result thuộc chính Head”. Em sẽ chỉ số liệu hoặc trạng thái nào để kiểm tra?

**Căn cứ đối chiếu.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360 · [BUS-44](12_BUSINESS_QA.md).

## Bộ 2 · Giảng viên Backend và Database

### Lượt 1

**Giảng viên.** Entry point ASP.NET nằm đâu?

**Sinh viên.** Program dùng top-level statements để cấu hình host, service, middleware và endpoint.

**Giảng viên hỏi sâu.** Em mở Program.cs và chỉ WebApplication.CreateBuilder. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [Program.cs · WebApplication.CreateBuilder](../../backend/src/TalentHub.API/Program.cs#L16) dòng 16 · [BE-01](13_BACKEND_QA.md).

### Lượt 2

**Giảng viên.** Controller làm gì?

**Sinh viên.** Nhận HTTP và DTO, chuyển sang service rồi trả kết quả; guard nghiệp vụ phần lớn ở service.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [EmployeesController.cs](../../backend/src/TalentHub.API/Controllers/EmployeesController.cs) · [BE-02](13_BACKEND_QA.md).

### Lượt 3

**Giảng viên.** Routing hoạt động thế nào?

**Sinh viên.** Prefix ở Route của lớp kết hợp HttpGet/HttpPost của action; guid constraint lọc đường dẫn.

**Giảng viên hỏi sâu.** Em mở CyclesController.cs và chỉ Route. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [CyclesController.cs · Route](../../backend/src/TalentHub.API/Controllers/CyclesController.cs#L12) dòng 12 · [BE-03](13_BACKEND_QA.md).

### Lượt 4

**Giảng viên.** Model binding đọc gì?

**Sinh viên.** Route ID, query phân trang, body DTO và header được bind theo action.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [ProjectsController.cs](../../backend/src/TalentHub.API/Controllers/ProjectsController.cs) · [BE-04](13_BACKEND_QA.md).

### Lượt 5

**Giảng viên.** DTO có ích gì?

**Sinh viên.** Giới hạn dữ liệu qua API và tách nghiệp vụ khỏi persistence model.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [AssessmentDtos.cs](../../backend/src/TalentHub.API/DTOs/AssessmentDtos.cs) · [BE-05](13_BACKEND_QA.md).

### Lượt 6

**Giảng viên.** Khi nào dùng GET?

**Sinh viên.** Đọc tài nguyên hoặc preview mà không ghi dữ liệu; ví dụ preview kỳ.

**Giảng viên hỏi sâu.** Em mở CyclesController.cs và chỉ preview. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [CyclesController.cs · preview](../../backend/src/TalentHub.API/Controllers/CyclesController.cs#L80) dòng 80 · [BE-06](13_BACKEND_QA.md).

### Lượt 7

**Giảng viên.** Khi nào API dùng POST?

**Sinh viên.** Tạo tài nguyên hoặc kích hoạt command có side effect như Open hoặc Publish.

**Giảng viên hỏi sâu.** Em mở CyclesController.cs và chỉ /open. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [CyclesController.cs · /open](../../backend/src/TalentHub.API/Controllers/CyclesController.cs#L86) dòng 86 · [BE-07](13_BACKEND_QA.md).

### Lượt 8

**Giảng viên.** Khi nào dùng PATCH?

**Sinh viên.** Đổi một phần dữ liệu entity với contract của update action.

**Giảng viên hỏi sâu.** Em mở EmployeesController.cs và chỉ HttpPatch. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [EmployeesController.cs · HttpPatch](../../backend/src/TalentHub.API/Controllers/EmployeesController.cs#L69) dòng 69 · [BE-08](13_BACKEND_QA.md).

### Lượt 9

**Giảng viên.** IQueryable khác IEnumerable thế nào?

**Sinh viên.** IQueryable còn xây biểu thức để provider dịch SQL; sau materialize phép lọc dùng dữ liệu trong bộ nhớ.

**Giảng viên hỏi sâu.** Em mở EmployeeService.cs và chỉ AsNoTracking. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [EmployeeService.cs · AsNoTracking](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L48) dòng 48 · [BE-25](13_BACKEND_QA.md).

### Lượt 10

**Giảng viên.** Vì sao dùng async/await?

**Sinh viên.** Giải phóng thread trong lúc chờ I/O; các method truyền CancellationToken xuống EF.

**Giảng viên hỏi sâu.** Em mở EmployeeService.cs và chỉ GetTrackingAsync. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [EmployeeService.cs · GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211 · [BE-26](13_BACKEND_QA.md).

### Lượt 11

**Giảng viên.** Repository làm gì?

**Sinh viên.** Đóng gói truy cập entity qua IUnitOfWork và phân biệt query đọc với thay đổi entity.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [Repository.cs](../../backend/src/TalentHub.API/Repositories/Repository.cs) · [BE-27](13_BACKEND_QA.md).

### Lượt 12

**Giảng viên.** Unit of Work làm gì?

**Sinh viên.** Kết nối các repository qua cùng DbContext, điều phối SaveChanges và transaction.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [UnitOfWork.cs](../../backend/src/TalentHub.API/Repositories/UnitOfWork.cs) · [BE-28](13_BACKEND_QA.md).

### Lượt 13

**Giảng viên.** Serializable dùng ở đâu?

**Sinh viên.** Open và nhiều luồng thay đổi phân công cần kiểm tra rồi ghi nhất quán trong transaction.

**Giảng viên hỏi sâu.** Em mở CycleService.cs và chỉ ExecuteInSerializableTransactionAsync. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [CycleService.cs · ExecuteInSerializableTransactionAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L474) dòng 474 · [BE-29](13_BACKEND_QA.md).

### Lượt 14

**Giảng viên.** Tại sao Entity và DTO tách?

**Sinh viên.** Entity gắn quan hệ DB; DTO chứa dữ liệu UI thật sự cần, như coverage breakdown.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [ResultDtos.cs](../../backend/src/TalentHub.API/DTOs/ResultDtos.cs) · [BE-30](13_BACKEND_QA.md).

### Lượt 15

**Giảng viên.** Exception xử lý chỗ nào?

**Sinh viên.** Service phát AppException; middleware ánh xạ thành error envelope và mã HTTP.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [ExceptionHandlingMiddleware.cs](../../backend/src/TalentHub.API/Middleware/ExceptionHandlingMiddleware.cs) · [BE-31](13_BACKEND_QA.md).

### Lượt 16

**Giảng viên.** Optimistic concurrency là gì?

**Sinh viên.** So If-Match với RowVersion trước ghi; EF rowversion hỗ trợ phát hiện cập nhật cạnh tranh.

**Giảng viên hỏi sâu.** Em mở CommonDtos.cs và chỉ VerifyIfMatch. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [CommonDtos.cs · VerifyIfMatch](../../backend/src/TalentHub.API/DTOs/CommonDtos.cs#L54) dòng 54 · [BE-32](13_BACKEND_QA.md).

### Lượt 17

**Giảng viên.** Swagger để làm gì?

**Sinh viên.** Swagger dựng từ metadata controller và mô tả Bearer trong môi trường được cấu hình.

**Giảng viên hỏi sâu.** Em mở Program.cs và chỉ AddSwaggerGen. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [Program.cs · AddSwaggerGen](../../backend/src/TalentHub.API/Program.cs#L170) dòng 170 · [BE-33](13_BACKEND_QA.md).

### Lượt 18

**Giảng viên.** Validation rubric kiểm tra gì?

**Sinh viên.** Điểm 1–5 cần mô tả đủ và tổng trọng số theo quy tắc update template.

**Giảng viên hỏi sâu.** Em mở CycleService.cs và chỉ UpdateTemplateAsync. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [CycleService.cs · UpdateTemplateAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L150) dòng 150 · [BE-34](13_BACKEND_QA.md).

### Lượt 19

**Giảng viên.** SOLID thể hiện ở đâu?

**Sinh viên.** Tách trách nhiệm tính điểm thuần, nghiệp vụ kỳ và lưu trữ; service nhận abstraction qua DI.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs) · [BE-35](13_BACKEND_QA.md).

### Lượt 20

**Giảng viên.** Vì sao tách Employees và Users?

**Sinh viên.** Hồ sơ và thông tin xác thực có vòng đời khác nhau, Users unique theo EmployeeId.

**Giảng viên hỏi sâu.** Em mở AppDbContext.cs và chỉ CK_Users_RolesMask. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [AppDbContext.cs · CK_Users_RolesMask](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L110) dòng 110 · [DB-01](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 21

**Giảng viên.** Quan hệ nhiều-nhiều ở đâu?

**Sinh viên.** Employee và Project nối qua ProjectAssignments có thuộc tính vai trò và hiệu lực.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [ProjectAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectAssignment.cs) · [DB-02](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 22

**Giảng viên.** Tại sao không lưu role dự án trên Employees?

**Sinh viên.** Một người có nhiều vai trò theo dự án và có lịch sử theo ngày.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [ProjectAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectAssignment.cs) · [DB-03](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 23

**Giảng viên.** MentorAssignment giữ gì?

**Sinh viên.** Hai FK người và khoảng hiệu lực, phục vụ lịch sử sinh Potential.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [MentorAssignment.cs](../../backend/src/TalentHub.API/Models/MentorAssignment.cs) · [DB-04](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 24

**Giảng viên.** Vì sao cần ProjectHeadAssignment?

**Sinh viên.** Một dự án có Head phụ trách thay đổi theo ngày, dùng thời gian quan sát để sinh phiếu.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [ProjectHeadAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectHeadAssignment.cs) · [DB-05](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 25

**Giảng viên.** Participant unique theo gì?

**Sinh viên.** Một hàng cho cặp CycleId và EmployeeId.

**Giảng viên hỏi sâu.** Em mở AppDbContext.cs và chỉ new { x.CycleId, x.EmployeeId }. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [AppDbContext.cs · new { x.CycleId, x.EmployeeId }](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L385) dòng 385 · [DB-06](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 26

**Giảng viên.** Tại sao có Task và Result?

**Sinh viên.** Một người nhiều nguồn/đoạn phiếu nhưng một tổng hợp theo participant.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [AssessmentTask.cs](../../backend/src/TalentHub.API/Models/AssessmentTask.cs) · [DB-07](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 27

**Giảng viên.** Response liên hệ Task thế nào?

**Sinh viên.** TaskId unique nên tối đa một response trên một task.

**Giảng viên hỏi sâu.** Em mở AppDbContext.cs và chỉ x.TaskId).IsUnique. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [AppDbContext.cs · x.TaskId).IsUnique](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L451) dòng 451 · [DB-08](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 28

**Giảng viên.** Score liên hệ criterion thế nào?

**Sinh viên.** Unique ResponseId + CriterionId chống hai điểm cho cùng tiêu chí trong response.

**Giảng viên hỏi sâu.** Em mở AppDbContext.cs và chỉ x.ResponseId, x.CriterionId. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [AppDbContext.cs · x.ResponseId, x.CriterionId](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L466) dòng 466 · [DB-09](15_DATABASE_ARCHITECTURE_QA.md).

## Bộ 3 · Giảng viên Fullstack và live coding

### Lượt 1

**Giảng viên.** React bắt đầu ở đâu?

**Sinh viên.** Vite tải main.tsx từ index.html; createRoot render cây provider và App.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [main.tsx](../../frontend/src/main.tsx) · [FE-01](14_FRONTEND_QA.md).

### Lượt 2

**Giảng viên.** TypeScript giúp gì với DTO?

**Sinh viên.** Kiểu giữ shape API khi component đọc properties; compile-time không xác minh payload thật.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [api.ts](../../frontend/src/shared/types/api.ts) · [FE-02](14_FRONTEND_QA.md).

### Lượt 3

**Giảng viên.** Component là gì?

**Sinh viên.** Hàm dựng giao diện từ props, state và context; PersonalNineBoxMatrix nhận dữ liệu để vẽ ô.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [PersonalNineBoxMatrix.tsx](../../frontend/src/shared/components/PersonalNineBoxMatrix.tsx) · [FE-03](14_FRONTEND_QA.md).

### Lượt 4

**Giảng viên.** Props dùng khi nào?

**Sinh viên.** Cha truyền dữ liệu hoặc callback xuống thành phần dùng chung như widget 9-Box.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [PersonalNineBoxMatrix.tsx](../../frontend/src/shared/components/PersonalNineBoxMatrix.tsx) · [FE-04](14_FRONTEND_QA.md).

### Lượt 5

**Giảng viên.** State cục bộ là gì?

**Sinh viên.** Giá trị thay đổi theo thao tác, ví dụ kỳ đang chọn trong tracking.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx) · [FE-05](14_FRONTEND_QA.md).

### Lượt 6

**Giảng viên.** useEffect dùng khi nào?

**Sinh viên.** Đồng bộ theo thay đổi phụ thuộc; xem TaskFormPage khi dữ liệu phiếu đổi.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) · [FE-06](14_FRONTEND_QA.md).

### Lượt 7

**Giảng viên.** useMemo giúp gì?

**Sinh viên.** Tái sử dụng kết quả tính từ inputs cho đến khi dependencies đổi.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) · [FE-07](14_FRONTEND_QA.md).

### Lượt 8

**Giảng viên.** useAuth trả gì?

**Sinh viên.** Context cung cấp trạng thái xác thực, thông tin người dùng và thao tác phiên.

**Giảng viên hỏi sâu.** Em mở AuthContext.tsx và chỉ function useAuth. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [AuthContext.tsx · function useAuth](../../frontend/src/app/AuthContext.tsx#L87) dòng 87 · [FE-08](14_FRONTEND_QA.md).

### Lượt 9

**Giảng viên.** ProtectedRoute kiểm tra gì?

**Sinh viên.** Session và quyền hiển thị route dựa trên thông tin xác thực.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [ProtectedRoute.tsx](../../frontend/src/app/ProtectedRoute.tsx) · [FE-14](14_FRONTEND_QA.md).

### Lượt 10

**Giảng viên.** Menu dựa trên gì?

**Sinh viên.** Workspace và quyền tính từ dữ liệu người đăng nhập, xem logic ghép menu trong layout.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [MainLayout.tsx](../../frontend/src/app/MainLayout.tsx) · [FE-15](14_FRONTEND_QA.md).

### Lượt 11

**Giảng viên.** Ẩn menu có bảo vệ API không?

**Sinh viên.** Menu giúp điều hướng. Service kiểm tra quyền độc lập trên request.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [workspaceAccess.ts](../../frontend/src/app/workspaceAccess.ts) · [FE-16](14_FRONTEND_QA.md).

### Lượt 12

**Giảng viên.** HTTP client thêm gì?

**Sinh viên.** Đóng gói fetch, auth header, parse lỗi và retry refresh khi phù hợp.

**Giảng viên hỏi sâu.** Em mở http.ts và chỉ function apiRequest. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [http.ts · function apiRequest](../../frontend/src/shared/api/http.ts#L82) dòng 82 · [FE-17](14_FRONTEND_QA.md).

### Lượt 13

**Giảng viên.** Token nằm ở đâu?

**Sinh viên.** Access token giữ trong bộ nhớ HTTP client. Refresh đi qua hợp đồng phiên với backend.

**Giảng viên hỏi sâu.** Em mở http.ts và chỉ function setAccessToken. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [http.ts · function setAccessToken](../../frontend/src/shared/api/http.ts#L27) dòng 27 · [FE-18](14_FRONTEND_QA.md).

### Lượt 14

**Giảng viên.** Trang đăng nhập xử lý gì?

**Sinh viên.** Thu thập thông tin, gọi AuthContext và phản ánh lỗi hoặc điều hướng.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [LoginPage.tsx](../../frontend/src/features/auth/LoginPage.tsx) · [FE-19](14_FRONTEND_QA.md).

### Lượt 15

**Giảng viên.** Ant Design Form giúp gì?

**Sinh viên.** Quản lý field, validation và submit handler; backend vẫn kiểm tra rule nghiệp vụ.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [EmployeesPage.tsx](../../frontend/src/features/employees/EmployeesPage.tsx) · [FE-20](14_FRONTEND_QA.md).

### Lượt 16

**Giảng viên.** Control field nghĩa là gì?

**Sinh viên.** Dữ liệu trường gắn vào form hoặc state để React biết giá trị lúc render và submit.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) · [FE-21](14_FRONTEND_QA.md).

### Lượt 17

**Giảng viên.** Khi nào re-render?

**Sinh viên.** State, props, context hoặc kết quả query thay đổi khiến cây UI cập nhật.

**Giảng viên hỏi sâu.** Nếu thay quyền hoặc dữ liệu đầu vào, em dự đoán đầu ra thay đổi ra sao?

**Căn cứ đối chiếu.** [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx) · [FE-22](14_FRONTEND_QA.md).

### Lượt 18

**Giảng viên.** Loading khác empty ra sao?

**Sinh viên.** Loading đang chờ I/O; empty đã tải và không có bản ghi phù hợp.

**Giảng viên hỏi sâu.** Nếu chạy thử, em lấy bằng chứng ở UI, API hay bản ghi nào?

**Căn cứ đối chiếu.** [WorkspaceTable.tsx](../../frontend/src/shared/components/WorkspaceTable.tsx) · [FE-23](14_FRONTEND_QA.md).

### Lượt 19

**Giảng viên.** Controller gọi DbContext trực tiếp có chi phí gì?

**Sinh viên.** Ghép HTTP với truy vấn, khó tái dùng guard và transaction; cấu trúc hiện tại chuyển qua service.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [EmployeesController.cs](../../backend/src/TalentHub.API/Controllers/EmployeesController.cs) · [ARC-04](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 20

**Giảng viên.** Đổi ID URL rồi API làm gì?

**Sinh viên.** Tracking so người dùng với chủ dữ liệu, role và quan hệ mentor trước khi trả.

**Giảng viên hỏi sâu.** Em mở EmployeeService.cs và chỉ GetTrackingAsync. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [EmployeeService.cs · GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211 · [ARC-05](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 21

**Giảng viên.** Postman khác UI về quyền không?

**Sinh viên.** Cùng route và cùng service guard cho mọi client.

**Giảng viên hỏi sâu.** Em mở CycleService.cs và chỉ EnsureEvaluatorCanWriteTask. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [CycleService.cs · EnsureEvaluatorCanWriteTask](../../backend/src/TalentHub.API/Services/CycleService.cs#L784) dòng 784 · [ARC-06](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 22

**Giảng viên.** CORS phục vụ gì?

**Sinh viên.** Cho phép origin cấu hình gọi qua trình duyệt theo chính sách, còn authorization xử lý quyền dữ liệu.

**Giảng viên hỏi sâu.** Em mở Program.cs và chỉ AddCors. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [Program.cs · AddCors](../../backend/src/TalentHub.API/Program.cs#L150) dòng 150 · [ARC-07](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 23

**Giảng viên.** Bearer hết hạn thì sao?

**Sinh viên.** Client có logic refresh và thử lại theo chính sách; hết phiên thì mất xác thực.

**Giảng viên hỏi sâu.** Em mở http.ts và chỉ tryRefreshSession. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [http.ts · tryRefreshSession](../../frontend/src/shared/api/http.ts#L48) dòng 48 · [ARC-08](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 24

**Giảng viên.** Tài khoản bị khóa giữa phiên có tác động gì?

**Sinh viên.** JWT validation tải lại người dùng để kiểm tra trạng thái và quyền.

**Giảng viên hỏi sâu.** Em mở Program.cs và chỉ OnTokenValidated. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [Program.cs · OnTokenValidated](../../backend/src/TalentHub.API/Program.cs#L108) dòng 108 · [ARC-09](15_DATABASE_ARCHITECTURE_QA.md).

### Lượt 25

**Giảng viên.** Vì sao cần ba lớp test?

**Sinh viên.** Unit khoanh nhanh công thức, integration bắt sai contract/lưu, E2E bắt luồng người dùng.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [CycleAndTaskTests.cs](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs) · [TEST-04](16_TESTING_DEPLOYMENT_QA.md).

### Lượt 26

**Giảng viên.** Kiểm đúng 70% thế nào?

**Sinh viên.** Dựng hai khoảng PM/TL có phần giao đúng ngưỡng và kiểm tra Raw dựa trên phần giao.

**Giảng viên hỏi sâu.** Em mở ScoringCalculatorV2Tests.cs và chỉ UT_12_. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [ScoringCalculatorV2Tests.cs · UT_12_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L326) dòng 326 · [TEST-05](16_TESTING_DEPLOYMENT_QA.md).

### Lượt 27

**Giảng viên.** Kiểm 80%/80% giao 60% thế nào?

**Sinh viên.** Viết fixture hai khoảng lệch nhau và assert thiếu dữ liệu V2.

**Giảng viên hỏi sâu.** Em mở ScoringCalculatorV2Tests.cs và chỉ UT_11_. Dữ liệu nào khiến nhánh xử lý đổi?

**Căn cứ đối chiếu.** [ScoringCalculatorV2Tests.cs · UT_11_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L293) dòng 293 · [TEST-06](16_TESTING_DEPLOYMENT_QA.md).

### Lượt 28

**Giảng viên.** Kiểm phân quyền bằng gì?

**Sinh viên.** Gọi API bằng nhiều tài khoản và đối chiếu HTTP/visibility.

**Giảng viên hỏi sâu.** Nếu câu trả lời chỉ là định nghĩa, em chỉ màn hình hoặc API nào thể hiện hành vi đó?

**Căn cứ đối chiếu.** [AuthAndEmployeeTests.cs](../../backend/tests/IntegrationTests/AuthAndEmployeeTests.cs) · [TEST-07](16_TESTING_DEPLOYMENT_QA.md).
