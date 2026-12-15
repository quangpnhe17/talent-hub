# Mô hình nghiệp vụ hoàn tiền – DEV8-029
Mẫu minh chứng giả lập.

Trạng thái: Requested → Approved → Processing → Refunded. Nhánh thay thế: Rejected, Failed.
- Không hoàn tiền vượt số tiền đã thanh toán.
- Yêu cầu lặp phải nhận diện bằng mã yêu cầu để tránh hoàn tiền hai lần.
- Nếu kết quả xử lý chưa rõ, kiểm tra trạng thái trước khi gửi lại.
- Lưu lịch sử thay đổi và đối chiếu với giao dịch gốc.

Phạm vi: đánh giá khả năng giải thích nghiệp vụ, không phải đặc tả dự án thực.
