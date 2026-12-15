# Bài lab quan sát dịch vụ – DEV8-026
Mẫu biên bản giả lập.

Thiết kế: API A gọi dịch vụ B, cùng truyền trace context. Thu log có trace ID, metric độ trễ và span của từng dịch vụ.
Tình huống 1: B trả lỗi; truy vết từ A sang B.
Tình huống 2: B phản hồi chậm; đối chiếu span duration với metric.

Tiêu chí: xác định đúng dịch vụ gây lỗi và mô tả bằng chứng. Không phải log từ hệ thống thật.
