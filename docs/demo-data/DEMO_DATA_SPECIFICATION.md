# Dữ liệu demo PeopleCore 2026

DEV8 mô phỏng một đơn vị phần mềm với 60 hồ sơ hư cấu và 8 dự án. Mỗi người có mã `DEV8-000` đến `DEV8-059`, email thuộc `dev8.example.test` và ngày gia nhập riêng. Có 2 BU Head, 2 HRBP, 1 SysAdmin, 6 người từng làm PM, 10 người từng làm TL và 15 Mentor đang có Mentee tại ngày 13/12/2026. Mỗi Mentor đang hướng dẫn từ 1 đến 5 người. Có 80 phân công dự án, 51 giai đoạn hướng dẫn, 30 IDP và 15 phản hồi Mentor.

Hồ sơ, dự án, ngày hiệu lực và mục tiêu phát triển được dựng từ dữ liệu khai báo. Quy tắc điểm dùng hồ sơ năng lực theo nhân vật, tiêu chí, nguồn và kỳ. Giá trị nghiệp vụ tái lập khi seed lại. UUID, rowversion và salt mật khẩu do hệ thống cấp khi tạo bản ghi.

Đánh giá Q1–Q3 chạy qua CycleService, ResultService, IdpService và GoalService, với tác nhân HRBP, người đánh giá, Head và Mentor theo từng bước. Kết quả, rubric snapshot, phân đoạn Allocation, trạng thái phiếu, log hiệu chỉnh và snapshot phê duyệt do service hiện hành tạo. Q4 chỉ có hồ sơ kỳ, mẫu và danh sách tham gia để Preview.

## Phạm vi schema

- DEV8 là bối cảnh của toàn bộ database demo. Schema hiện tại không có thực thể Business Unit.
- Employee giữ cấp bậc và trạng thái hiện tại. Snapshot của kỳ giữ thông tin lúc mở kỳ. Thăng vai trò và chuyển dự án được lưu bằng các dòng phân công có hiệu lực kế tiếp. Ngày rời đơn vị thể hiện qua thời điểm kết thúc phân công/hướng dẫn và ngày cập nhật trạng thái hồ sơ.
- Project hỗ trợ Active và Closed. Data Integration Hub bắt đầu ngày 23/11 và ở Active. Bench được thể hiện bằng khoảng không có phân công.
- Phiếu Self là tự nhận xét và không góp điểm. Khi thiếu dữ liệu, kết quả đã được duyệt vẫn giữ cờ thiếu dữ liệu và FinalBox rỗng.
- Quá hạn là trạng thái suy ra từ hạn của mục tiêu. Kế hoạch Draft và mục tiêu InProgress với 0% minh họa hai trường hợp chưa bắt đầu.

Đối chiếu [audit](../../ASSESSMENT_BUSINESS_AUDIT.md), [kế hoạch](../../ASSESSMENT_IMPLEMENTATION_PLAN.md) và [trạng thái nghiệp vụ đánh giá](../../ASSESSMENT_IMPLEMENTATION_STATUS.md).

