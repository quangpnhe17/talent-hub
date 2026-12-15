# TalentHub — bộ dữ liệu demo 2026 đã chuẩn hóa

Mốc chốt: 14/12/2026. Nguồn: DATA_AUDIT_2026-12-14.md và DATA_CATALOG_2026-12-14.md. Tất cả nội dung phát triển mới là dữ liệu mô phỏng, không phải hồ sơ nhân sự thực.

## Tệp chính
- `TALENTHUB_DATA_2026.json`: dữ liệu đã được xác định, dùng làm nguồn duy nhất cho nội dung import.
- `DATA_CATALOG_REDESIGNED_2026.md`: danh mục 60 người để người dùng review trước khi import.
- `csv/`: các bảng chuẩn hóa để đọc/so sánh.
- `evidence_files/`: 4 tệp minh chứng mô phỏng có nội dung thật trong gói; upload qua cơ chế đính kèm ứng dụng.
- `VALIDATION.json`: kết quả kiểm tra cấu trúc và thống kê, không phải test trực tiếp DB.

## Phạm vi thay thế
- Giữ nguyên 60 nhân sự, 8 dự án, 80 phân công dự án, tài khoản/quyền, 4 kỳ đánh giá, phiếu gốc, điểm gốc, ô 9-Box và hiệu chỉnh. `source_snapshot` chỉ dùng đối chiếu; không insert lại các thực thể này. Q4 Draft với lịch nộp tháng 1/2027 được giữ nguyên. Không đổi mật khẩu hay tài khoản.
- Thay nội dung nhận xét tổng hợp của 132 kết quả bằng `proposed_comment`, theo khóa kỳ + mã nhân sự. Không dùng `source_comment` (đã bị cắt ngắn ở catalog gốc). Không sửa phiếu đánh giá chi tiết, điểm số, trọng số hoặc trạng thái chỉ để làm đẹp dashboard.
- Mentor: 19 hồ sơ (4 bổ sung), 77 lượt phân công (51 lịch sử gốc, 26 bổ sung/chuyển giao), 52 Mentee hiện tại. Chuyển giao mới sau công bố Q3; không làm thay đổi nguồn đánh giá lịch sử. Tăng sức chứa cho DEV8-012, 013, 016 để cân đối. DEV8-058 vẫn chưa có Mentor. Các mục tiêu có phạm vi ngoài chuyên môn Mentor chính cần đồng nghiệp có chuyên môn review; không suy ra Mentor có chứng chỉ.
- Thay bộ IDP, hạng mục, mục tiêu, cập nhật, minh chứng và phản hồi hiện tại bằng bộ đã soạn. Các khóa logic là định danh seed ổn định, không phải GUID/PK của SQL Server. 1 IDP nháp không sinh goal; mục tiêu hoàn thành có nghiệm thu; mục tiêu đã hủy có liên kết kế thừa. Một số mục tiêu quá hạn được giữ có chủ đích.
- Ngày hết hạn có thể sau mốc chốt; sự kiện đã thực hiện không được ở tương lai. Tiến độ là tiến độ thực hiện kế hoạch, không được quy đổi trực tiếp thành mức năng lực đạt được.

## Hướng dẫn tích hợp (không sáng tác lại dữ liệu)
1. Backup database demo; xác nhận đúng `PeopleCoreDemo2026`, không chạy production. Đọc model/entity, migration, service, enum và quy tắc IDP hiện tại. Đối chiếu khóa DEV8 và kỳ; nếu không khớp thì báo lỗi trước khi ghi.
2. Lập bảng mapping cho từng collection JSON sang entity hiện có. Các trường như career_direction, completion_criteria, replacement linkage có thể cần map vào trường mô tả hiện có; không tự sửa schema hoặc bỏ mất nội dung. `PendingConfirmation`, `PendingAcceptance`, `NeedsAttention`, `Cancelled` là tên trạng thái logic; phải xác nhận enum và state machine thực tế trước khi ánh xạ. Nếu state machine không hỗ trợ một trường hợp, báo cáo blocker thay vì tự đổi thành trạng thái khác.
3. Dùng transaction hoặc staging + rollback. Upsert hồ sơ Mentor theo mã NS, giữ đúng phân công lịch sử và cập nhật ngày kết thúc; tạo lượt mới sau Q3. Nếu dữ liệu thật đã khác so với snapshot, dừng và báo khác biệt. Không tái sinh phiếu/kết quả Q1–Q3 từ thay đổi Mentor hiện tại.
4. Thay đúng phạm vi IDP demo cũ theo thứ tự phụ thuộc; tránh xóa dữ liệu không thuộc seed. Dùng khóa logic để chống duplicate. Tạo IDP/hạng mục trước, goal theo quy tắc kích hoạt hiện tại; không tạo goal cho IDP nháp, không tạo goal trùng nếu service tự sinh. Import progress/evidence/feedback theo thứ tự thời gian; dùng endpoint/service phù hợp hoặc seed transaction có kiểm soát. Đối với type File, upload tệp tương ứng trong `evidence_files` và ánh xạ attachment ID, không lưu đường dẫn máy local thành URL. Không sinh audit log giả; nếu hệ thống ghi audit tại lúc nhập, phân biệt thời gian sự kiện mô phỏng với thời gian import.
5. Dùng `proposed_comment` để cập nhật nhận xét tổng hợp 132 kết quả theo khóa kỳ + mã NS; bảo toàn điểm, ô, trạng thái, bản ghi phiếu, calibration. Không tự chuyển Approved sang InsufficientData khi chưa xác nhận state machine. Dashboard phải đọc được kỳ đã công bố rồi Closed theo nghiệp vụ.
6. Kiểm tra lại bằng truy vấn DB và E2E: số lượng, mapping, FK, trùng mục tiêu, sức chứa Mentor, quyền xem, danh sách mục tiêu hiển thị competency/title chứ không hiển thị activity, các trạng thái nghiệm thu, lịch sử 9-Box, minh chứng đính kèm. Xuất báo cáo đối chiếu số lượng và lỗi. Chỉ commit khi mapping/validation thành công. Chạy lại không được tạo duplicate.

## Giới hạn đã biết
- Không có source code, schema SQL, GUID/PK, phiếu đánh giá chi tiết, rubric, head assignment history hay audit log đầy đủ. Không thể cung cấp SQL chạy thẳng an toàn, tái tính 9-Box hoặc bảo đảm import thành công chỉ từ catalog.
- Điểm 132 kết quả và phân bố 9-Box chưa được thiết kế lại; 15 kết quả thiếu ô giữ trạng thái nguồn. Q4 vẫn chưa có phiếu đúng lịch. Cần kiểm tra logic đọc dashboard và trạng thái kết quả trong source.
- Nội dung mục tiêu/tiêu chí/cập nhật chính/phản hồi và nhận xét từng kỳ đã được soạn theo từng người; lịch sự kiện, tiến độ ban đầu và một số phần diễn giải chung được dựng theo quy tắc có kiểm tra. Dữ liệu là synthetic; 82 minh chứng Text là tự ghi nhận, 4 File là tài liệu thực hành mô phỏng đi kèm, không có chứng chỉ thật hoặc link tài liệu nội bộ giả. Không tự tạo kỳ đánh giá thứ năm.
