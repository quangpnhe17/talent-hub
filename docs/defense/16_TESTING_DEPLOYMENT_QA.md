# Vấn đáp kiểm thử và triển khai

### TEST-01 · Unit test Scoring kiểm tra gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Tập trung đầu vào và đầu ra thuần như effort, overlap, coverage và Box. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculatorV2Tests.cs](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-02 · Integration có giá trị gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Kiểm nhiều tầng cùng HTTP, DI, EF, database và quyền qua WebApplicationFactory. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [TalentHubWebFactory.cs](../../backend/tests/IntegrationTests/TalentHubWebFactory.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-03 · E2E kiểm tra gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Playwright đóng vai người dùng, mở trang, thao tác và đối chiếu UI xuyên các role. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [multi-role-golden.spec.ts](../../e2e/tests/multi-role-golden.spec.ts).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-04 · Vì sao cần ba lớp test?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Unit khoanh nhanh công thức, integration bắt sai contract/lưu, E2E bắt luồng người dùng. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CycleAndTaskTests.cs](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-05 · Kiểm đúng 70% thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Dựng hai khoảng PM/TL có phần giao đúng ngưỡng và kiểm tra Raw dựa trên phần giao. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculatorV2Tests.cs · UT_12_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L326) dòng 326.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-06 · Kiểm 80%/80% giao 60% thế nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Viết fixture hai khoảng lệch nhau và assert thiếu dữ liệu V2. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ScoringCalculatorV2Tests.cs · UT_11_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L293) dòng 293.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-07 · Kiểm phân quyền bằng gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Gọi API bằng nhiều tài khoản và đối chiếu HTTP/visibility. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AuthAndEmployeeTests.cs](../../backend/tests/IntegrationTests/AuthAndEmployeeTests.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-08 · Kiểm thay Allocation ra sao?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Integration tạo xung đột hơn 100% và thử chuyển nhiều phân công. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-09 · Kiểm publish ra sao?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Chuỗi review, calibration, approve và publish cùng kiểm quyền đọc cá nhân. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ReviewAndPublishTests.cs](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-10 · Build frontend thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Trong frontend chạy npm ci, npm run build; script chạy TypeScript rồi Vite. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [frontend/package.json](../../frontend/package.json).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-11 · Build backend thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Chạy dotnet build backend/TalentHub.sln với SDK theo csproj. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [TalentHub.API.csproj](../../backend/src/TalentHub.API/TalentHub.API.csproj).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-12 · Migration rollback thế nào?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đọc Down, dùng DB thử nghiệm và target migration trước; đánh giá dữ liệu ở cột/bảng bị loại. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs](../../backend/src/TalentHub.API/Data/Migrations/20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-13 · Triển khai container bố trí gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Nginx, API và SQL Server; xem biến môi trường, health checks và volume trong Compose. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [compose.yaml](../../compose.yaml).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-14 · Có thể tuyên bố production-ready không?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Repo mô tả môi trường và có test, nhưng cần bằng chứng vận hành, backup, log và tải trên môi trường đích. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [README.md](../../README.md).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### TEST-15 · Tại sao seed V1 không đủ chứng minh V2?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Seeder tạo Q3/Q4 với ScoringVersion 1; cần dùng kỳ mới hoặc kiểm thử V2. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [DemoSeeder.cs · ScoringVersion = 1](../../backend/src/TalentHub.API/Data/DemoSeeder.cs#L511) dòng 511.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.
