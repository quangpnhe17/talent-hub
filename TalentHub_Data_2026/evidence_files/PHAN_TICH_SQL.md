# Phiếu phân tích truy vấn – DEV8-018
Dữ liệu mô phỏng.

Bài tập: so sánh truy vấn theo customer_id và created_at trên dữ liệu mẫu.
- Trước: quét bảng khi không có chỉ mục phù hợp.
- Sau: thử chỉ mục ghép (customer_id, created_at), đối chiếu execution plan và chi phí đọc.
- Lưu ý: chỉ mục tăng chi phí ghi; cần đo bằng dữ liệu thực trước khi áp dụng sản xuất.

Tiêu chí nghiệm thu: giải thích thứ tự cột, độ chọn lọc và đánh đổi đọc/ghi. Không phải kết quả đo trên hệ thống thật.
