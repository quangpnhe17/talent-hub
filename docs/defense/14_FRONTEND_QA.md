# Vấn đáp React và Frontend

### FE-01 · React bắt đầu ở đâu?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Vite tải main.tsx từ index.html; createRoot render cây provider và App. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [main.tsx](../../frontend/src/main.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-02 · TypeScript giúp gì với DTO?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Kiểu giữ shape API khi component đọc properties; compile-time không xác minh payload thật. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [api.ts](../../frontend/src/shared/types/api.ts).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-03 · Component là gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Hàm dựng giao diện từ props, state và context; PersonalNineBoxMatrix nhận dữ liệu để vẽ ô. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [PersonalNineBoxMatrix.tsx](../../frontend/src/shared/components/PersonalNineBoxMatrix.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-04 · Props dùng khi nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Cha truyền dữ liệu hoặc callback xuống thành phần dùng chung như widget 9-Box. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [PersonalNineBoxMatrix.tsx](../../frontend/src/shared/components/PersonalNineBoxMatrix.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-05 · State cục bộ là gì?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Giá trị thay đổi theo thao tác, ví dụ kỳ đang chọn trong tracking. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-06 · useEffect dùng khi nào?

**Mức độ** Basic · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đồng bộ theo thay đổi phụ thuộc; xem TaskFormPage khi dữ liệu phiếu đổi. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-07 · useMemo giúp gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Tái sử dụng kết quả tính từ inputs cho đến khi dependencies đổi. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-08 · useAuth trả gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Context cung cấp trạng thái xác thực, thông tin người dùng và thao tác phiên. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [AuthContext.tsx · function useAuth](../../frontend/src/app/AuthContext.tsx#L87) dòng 87.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-09 · React Query dùng cho state nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Dữ liệu server như tiến độ kỳ, quản lý fetch và cache theo key. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-10 · Query Key nên chứa gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Phạm vi của query, ví dụ ID kỳ hoặc bộ lọc nếu dữ liệu phụ thuộc điều kiện đó. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-11 · Mutation dùng cho việc gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đổi dữ liệu qua API, chẳng hạn cập nhật phân công. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectDetailPage.tsx](../../frontend/src/features/projects/ProjectDetailPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-12 · Invalidate cache để làm gì?

**Mức độ** Intermediate · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đánh dấu dữ liệu cũ rồi nạp lại theo chính sách React Query sau ghi. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectDetailPage.tsx · invalidateQueries](../../frontend/src/features/projects/ProjectDetailPage.tsx#L109) dòng 109.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-13 · Router nối màn hình ra sao?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Routes lồng qua MainLayout; param id phân biệt object detail. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [App.tsx](../../frontend/src/app/App.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-14 · ProtectedRoute kiểm tra gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Session và quyền hiển thị route dựa trên thông tin xác thực. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProtectedRoute.tsx](../../frontend/src/app/ProtectedRoute.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-15 · Menu dựa trên gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Workspace và quyền tính từ dữ liệu người đăng nhập, xem logic ghép menu trong layout. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [MainLayout.tsx](../../frontend/src/app/MainLayout.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-16 · Ẩn menu có bảo vệ API không?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Menu giúp điều hướng. Service kiểm tra quyền độc lập trên request. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [workspaceAccess.ts](../../frontend/src/app/workspaceAccess.ts).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-17 · HTTP client thêm gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Đóng gói fetch, auth header, parse lỗi và retry refresh khi phù hợp. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [http.ts · function apiRequest](../../frontend/src/shared/api/http.ts#L82) dòng 82.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-18 · Token nằm ở đâu?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Access token giữ trong bộ nhớ HTTP client. Refresh đi qua hợp đồng phiên với backend. 

**Giải thích sâu.** Mở vị trí được dẫn và đọc điều kiện ngay trước khi dữ liệu được trả hay thay đổi. 

**Liên hệ PeopleCore và bằng chứng.** [http.ts · function setAccessToken](../../frontend/src/shared/api/http.ts#L27) dòng 27.

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-19 · Trang đăng nhập xử lý gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Thu thập thông tin, gọi AuthContext và phản ánh lỗi hoặc điều hướng. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [LoginPage.tsx](../../frontend/src/features/auth/LoginPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-20 · Ant Design Form giúp gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Quản lý field, validation và submit handler; backend vẫn kiểm tra rule nghiệp vụ. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeesPage.tsx](../../frontend/src/features/employees/EmployeesPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-21 · Control field nghĩa là gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Dữ liệu trường gắn vào form hoặc state để React biết giá trị lúc render và submit. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-22 · Khi nào re-render?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** State, props, context hoặc kết quả query thay đổi khiến cây UI cập nhật. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-23 · Loading khác empty ra sao?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Loading đang chờ I/O; empty đã tải và không có bản ghi phù hợp. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [WorkspaceTable.tsx](../../frontend/src/shared/components/WorkspaceTable.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-24 · UI biểu diễn lỗi query thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Dùng nhánh lỗi từ query và component phản hồi dùng chung khi phù hợp. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [WorkspaceQueryError.tsx](../../frontend/src/shared/components/WorkspaceQueryError.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-25 · Responsive đọc ở đâu?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Xem CSS feature và workspace layout để tìm quy tắc theo viewport. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [workspace.css](../../frontend/src/app/workspace.css).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-26 · Component tái sử dụng giúp gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Giữ cách hiển thị avatar, bảng và trạng thái nhất quán ở nhiều feature. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [WorkspaceStatusPill.tsx](../../frontend/src/shared/components/WorkspaceStatusPill.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-27 · Phân công cập nhật UI thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Gửi ngày hiệu lực và Allocation, xử lý mutation rồi tải dữ liệu timeline mới. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ProjectDetailPage.tsx](../../frontend/src/features/projects/ProjectDetailPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-28 · Preview khác Open ở UI ra sao?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Preview hiển thị dự kiến; Open xác nhận hành động thay đổi kỳ và sinh phiếu. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [CycleSetupPage.tsx](../../frontend/src/features/cycles/CycleSetupPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-29 · Màn phiếu phân nhóm theo gì?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Participant là nhóm, mỗi task có nguồn và trạng thái độc lập. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [MyTasksPage.tsx](../../frontend/src/features/tasks/MyTasksPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-30 · Nộp phiếu khác lưu nháp thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Draft lưu response; submit có validation và chuyển trạng thái cuối của phiên bản phiếu. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-31 · Hiển thị 9-Box dựa trên gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Các trục và ô gắn DTO kết quả; backend là nguồn quyết định kết quả. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [NineBoxPage.tsx](../../frontend/src/features/results/NineBoxPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-32 · Đổi kỳ trong tracking ảnh hưởng gì?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Lựa chọn cycleId đổi query và dữ liệu breakdown đang xem. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-33 · Calibration cập nhật trạng thái UI thế nào?

**Mức độ** Advanced · **Ưu tiên** MUST KNOW

**Trả lời trong 30–60 giây.** Form gửi điểm và lý do, UI đọc lại detail để thấy Final khác Raw. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [ResultReviewPage.tsx](../../frontend/src/features/results/ResultReviewPage.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-34 · i18n nằm đâu?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Provider và từ điển vi/en hỗ trợ nhãn dùng theo locale. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [I18nContext.tsx](../../frontend/src/shared/i18n/I18nContext.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.

### FE-35 · State quản lý chia thế nào?

**Mức độ** Intermediate · **Ưu tiên** SHOULD KNOW

**Trả lời trong 30–60 giây.** Auth context giữ phiên, React Query giữ dữ liệu server, hooks và form giữ tương tác cục bộ. 

**Giải thích sâu.** Đối chiếu khái niệm với trách nhiệm của thành phần được dẫn và luồng gọi của nó. 

**Liên hệ PeopleCore và bằng chứng.** [AuthContext.tsx](../../frontend/src/app/AuthContext.tsx).

**Hỏi tiếp.** Em sẽ quan sát dữ liệu hoặc hành vi nào để chứng minh câu trả lời này trên PeopleCore?

**Sai lầm dễ mắc.** Trả lời bằng định nghĩa mà bỏ qua hành vi cụ thể và dữ liệu của hệ thống.
