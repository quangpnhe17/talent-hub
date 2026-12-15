# Kết quả xác minh DEV8

Kiểm tra trên SQL Server cục bộ `.\NQUANG`, ASP.NET Core Development, Vite và Microsoft Edge. Backend và frontend lần lượt dùng cổng 5270 và 5271.

| Kiểm tra | Kết quả |
|---|---|
| Seed, reset được xác nhận, seed lại | Đã dựng đủ dữ liệu. Chạy lại in “DEV8 demo is already seeded” và giữ số liệu. |
| Chặn thao tác ngoài phạm vi | Production, database sai tên và reset thiếu xác nhận đều bị từ chối. Database tên sai dùng thử vẫn chưa được tạo. |
| SQL Server | `DBCC CHECKCONSTRAINTS` và [validate.sql](validate.sql) đạt. Kiểm tra Allocation theo biên ngày, PM/TL/Head chồng lấn, Mentor trùng hoặc có chu trình, số Mentee đồng thời, tự đánh giá ngoài Self, số tiêu chí và ngày nộp, snapshot và công thức 9-Box. Unique index kiểm soát phiếu trùng và kết quả trùng Participant. |
| Vòng đời | Q1–Q3 đạt Closed sau khi từng kết quả được duyệt và kỳ được công bố. Q4 ở Draft với 0 phiếu và 0 kết quả. Preview API trả 52 đủ điều kiện, 1 loại và 216 phiếu dự kiến. |
| Dashboard và danh sách | HRBP API cho 58 nhân sự hoạt động, khớp danh sách lọc Active, và 6 dự án hoạt động. Q3 Progress trả đúng 197 phiếu, 188 đã nộp. |
| Đối chiếu 9-Box | API của ba kỳ cho 35, 40, 42 nhân sự được xếp Box. Số thiếu dữ liệu tương ứng 5, 4, 6. Xem [báo cáo quý](DEMO_QUARTERLY_REPORT.md) và [ví dụ tính lại](DEMO_SCORING_EXAMPLES.md). |
| Đăng nhập và quyền | Đã đăng nhập bằng 12 tài khoản qua UI. Member nhận 403 khi gọi kết quả toàn kỳ hoặc danh bạ quản trị. Tài khoản Hoài An xem 3 kết quả đã công bố và IDP cá nhân. |
| Trình duyệt | 26 ảnh từ ứng dụng đang chạy. Script Playwright không ghi nhận lỗi JavaScript hoặc lỗi HTTP API ngoài các kiểm tra quyền chủ động và phiên ẩn danh lúc mở trang đăng nhập. |
| Bộ kiểm thử hiện có | 28 unit test và 13 integration test đạt. Integration test chạy trên database test độc lập. |

[Screenshots](screenshots/) gồm quản trị tài khoản, HRBP, Head, PM, TL, Mentor, đa vai trò và nhân viên. [Script Playwright](../../e2e/verify-dev8-demo.mjs) kiểm tra lại Dashboard, phạm vi quyền, tiến độ, 9-Box, Calibration, Q4 Preview và luồng màn chính.

Lần chạy xác minh giữ Q4 ở baseline 13/12. Chưa chạy một vòng Q4 tương tác từ mở đến công bố ở mốc 01/2027. Quy trình giả lập có trong [hướng dẫn thiết lập](DEMO_SETUP_GUIDE.md). Build còn hai cảnh báo NU1902 và NU1903 từ phiên bản `System.Security.Cryptography.Pkcs` có sẵn trong repo.

