# Vấn đáp ASP.NET Core và Backend

### BE-01 · Entry point ASP.NET nằm đâu?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Program dùng top-level statements để cấu hình host, service, middleware và endpoint. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · WebApplication.CreateBuilder](../../backend/src/TalentHub.API/Program.cs#L16) dòng 16.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-02 · Controller làm gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Nhận HTTP và DTO, chuyển sang service rồi trả kết quả; guard nghiệp vụ phần lớn ở service. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeesController.cs](../../backend/src/TalentHub.API/Controllers/EmployeesController.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-03 · Routing hoạt động thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Prefix ở Route của lớp kết hợp HttpGet/HttpPost của action; guid constraint lọc đường dẫn. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CyclesController.cs · Route](../../backend/src/TalentHub.API/Controllers/CyclesController.cs#L12) dòng 12.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-04 · Model binding đọc gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Route ID, query phân trang, body DTO và header được bind theo action. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectsController.cs](../../backend/src/TalentHub.API/Controllers/ProjectsController.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-05 · DTO có ích gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Giới hạn dữ liệu qua API và tách nghiệp vụ khỏi persistence model. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AssessmentDtos.cs](../../backend/src/TalentHub.API/DTOs/AssessmentDtos.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-06 · Khi nào dùng GET?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đọc tài nguyên hoặc preview mà không ghi dữ liệu; ví dụ preview kỳ. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CyclesController.cs · preview](../../backend/src/TalentHub.API/Controllers/CyclesController.cs#L80) dòng 80.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-07 · Khi nào API dùng POST?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Tạo tài nguyên hoặc kích hoạt command có side effect như Open hoặc Publish. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CyclesController.cs · /open](../../backend/src/TalentHub.API/Controllers/CyclesController.cs#L86) dòng 86.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-08 · Khi nào dùng PATCH?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đổi một phần dữ liệu entity với contract của update action. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeesController.cs · HttpPatch](../../backend/src/TalentHub.API/Controllers/EmployeesController.cs#L69) dòng 69.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-09 · Khi nào dùng PUT?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Template update thay tập tiêu chí thông qua endpoint PUT. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CyclesController.cs · HttpPut](../../backend/src/TalentHub.API/Controllers/CyclesController.cs#L55) dòng 55.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-10 · 400 và 422 khác nhau thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** 400 cho input sai quy tắc khai báo, 422 khi điều kiện nghiệp vụ không đạt như thiếu người Eligible. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · NO_ELIGIBLE_PARTICIPANTS](../../backend/src/TalentHub.API/Services/CycleService.cs#L492) dòng 492.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-11 · 401 và 403 phân biệt ra sao?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** 401 liên quan xác thực; 403 dành cho actor đã xác thực nhưng thiếu quyền thao tác. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddAuthentication](../../backend/src/TalentHub.API/Program.cs#L88) dòng 88.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-12 · 409 dùng ở đâu?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Xung đột với trạng thái hiện tại, ví dụ sửa template sau Draft. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · CYCLE_NOT_DRAFT](../../backend/src/TalentHub.API/Services/CycleService.cs#L161) dòng 161.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-13 · 412 và 428 dùng thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** If-Match khác bản hiện tại trả 412; thiếu điều kiện bắt buộc trả 428. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CommonDtos.cs · VerifyIfMatch](../../backend/src/TalentHub.API/DTOs/CommonDtos.cs#L54) dòng 54.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-14 · DI giúp gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Service nhận IUnitOfWork, IClock và ICurrentUser qua constructor, dễ thay trong test. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · public CycleService](../../backend/src/TalentHub.API/Services/CycleService.cs#L27) dòng 27.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-15 · Scoped nghĩa là gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Mỗi scope request chia sẻ DbContext và repository đã đăng ký Scoped. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddScoped](../../backend/src/TalentHub.API/Program.cs#L30) dòng 30.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-16 · Singleton có gì cần lưu ý?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** IClock, password hasher và file storage có vòng đời ứng dụng theo đăng ký; tránh giữ state gắn request tùy tiện. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddSingleton](../../backend/src/TalentHub.API/Program.cs#L24) dòng 24.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-17 · Transient được hiểu thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Mỗi lần resolve tạo instance mới; so với CycleService đăng ký Scoped tại composition root. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddScoped<CycleService>](../../backend/src/TalentHub.API/Program.cs#L72) dòng 72.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-18 · Middleware xử lý gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Chạy theo thứ tự đăng ký; middleware lỗi bao các bước sau để chuẩn hóa response khi có exception. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · UseMiddleware](../../backend/src/TalentHub.API/Program.cs#L244) dòng 244.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-19 · Authentication làm gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** JWT Bearer xác minh token trước khi ứng dụng sử dụng claims. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddJwtBearer](../../backend/src/TalentHub.API/Program.cs#L89) dòng 89.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-20 · Authorization làm gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Guard xác định danh tính này có quyền với action và đối tượng hay không. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · EnsureEvaluatorCanWriteTask](../../backend/src/TalentHub.API/Services/CycleService.cs#L784) dòng 784.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-21 · JWT có phải là refresh token không?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** JWT là access token cho Bearer; refresh dùng token phiên và lưu hash ở DB. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AuthService.cs](../../backend/src/TalentHub.API/Services/AuthService.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-22 · EF Core làm gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Ánh xạ entity và quan hệ, dịch query LINQ, theo dõi thay đổi và lưu SQL. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AppDbContext.cs](../../backend/src/TalentHub.API/Data/AppDbContext.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-23 · DbContext đại diện gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Đơn vị quản lý truy cập EF và thay đổi trong scope thao tác. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [UnitOfWork.cs](../../backend/src/TalentHub.API/Repositories/UnitOfWork.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-24 · LINQ thể hiện ở đâu?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** GetTracking xây query và projection cho kết quả theo người và kỳ. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeService.cs · GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-25 · IQueryable khác IEnumerable thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** IQueryable còn xây biểu thức để provider dịch SQL; sau materialize phép lọc dùng dữ liệu trong bộ nhớ. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeService.cs · AsNoTracking](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L48) dòng 48.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-26 · Vì sao dùng async/await?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Giải phóng thread trong lúc chờ I/O; các method truyền CancellationToken xuống EF. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeService.cs · GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-27 · Repository làm gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Đóng gói truy cập entity qua IUnitOfWork và phân biệt query đọc với thay đổi entity. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [Repository.cs](../../backend/src/TalentHub.API/Repositories/Repository.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-28 · Unit of Work làm gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Kết nối các repository qua cùng DbContext, điều phối SaveChanges và transaction. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [UnitOfWork.cs](../../backend/src/TalentHub.API/Repositories/UnitOfWork.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-29 · Serializable dùng ở đâu?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Open và nhiều luồng thay đổi phân công cần kiểm tra rồi ghi nhất quán trong transaction. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · ExecuteInSerializableTransactionAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L474) dòng 474.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-30 · Tại sao Entity và DTO tách?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Entity gắn quan hệ DB; DTO chứa dữ liệu UI thật sự cần, như coverage breakdown. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ResultDtos.cs](../../backend/src/TalentHub.API/DTOs/ResultDtos.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-31 · Exception xử lý chỗ nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Service phát AppException; middleware ánh xạ thành error envelope và mã HTTP. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ExceptionHandlingMiddleware.cs](../../backend/src/TalentHub.API/Middleware/ExceptionHandlingMiddleware.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-32 · Optimistic concurrency là gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** So If-Match với RowVersion trước ghi; EF rowversion hỗ trợ phát hiện cập nhật cạnh tranh. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CommonDtos.cs · VerifyIfMatch](../../backend/src/TalentHub.API/DTOs/CommonDtos.cs#L54) dòng 54.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-33 · Swagger để làm gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Swagger dựng từ metadata controller và mô tả Bearer trong môi trường được cấu hình. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [Program.cs · AddSwaggerGen](../../backend/src/TalentHub.API/Program.cs#L170) dòng 170.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-34 · Validation rubric kiểm tra gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Điểm 1–5 cần mô tả đủ và tổng trọng số theo quy tắc update template. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · UpdateTemplateAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L150) dòng 150.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-35 · SOLID thể hiện ở đâu?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Tách trách nhiệm tính điểm thuần, nghiệp vụ kỳ và lưu trữ; service nhận abstraction qua DI. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-36 · OOP ghi nhận ở đâu?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Entity kế thừa lớp cơ sở và các interface biểu diễn hợp đồng thiết bị phụ thuộc. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [BaseEntity.cs](../../backend/src/TalentHub.API/Models/BaseEntity.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-37 · Tại sao có IClock?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Ngày hiệu lực và cửa sổ nộp cần nhất quán; clock có thể dùng ngày demo. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [SystemClock.cs](../../backend/src/TalentHub.API/Services/SystemClock.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-38 · Snapshot dùng trong start review thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Deserialize segment đã chốt và chỉ lấy metrics phiếu Submitted để tính V2. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [CycleService.cs · DeserializeSegments](../../backend/src/TalentHub.API/Services/CycleService.cs#L686) dòng 686.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-39 · Allocation kiểm tra nhiều dòng ra sao?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Kiểm tra ràng buộc phân công và tổng effort phần giao trước khi thêm hoặc đổi. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectService.cs · EnsureProjectAssignmentInvariantsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L303) dòng 303.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### BE-40 · Logic calibration có điều kiện gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Head, kỳ Reviewing, có dữ liệu, khác chủ kết quả, lý do hợp lệ và chưa duyệt. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ResultService.cs · CalibrateAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L271) dòng 271.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.
