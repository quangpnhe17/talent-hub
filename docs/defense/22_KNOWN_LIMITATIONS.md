# Hạn chế và khác biệt cần nhớ

| Quan sát | Hệ quả khi trình bày |
| --- | --- |
| Audit ban đầu mô tả hạn chế cũ, plan mô tả đích | Đối chiếu source cho mỗi nhận định. Ví dụ PM đã có nguồn Head trong V2 |
| Bảng UT-11 đời đầu trong plan ghi Performance Coverage 60% cho fixture một segment | Code và nghiệm thu phân biệt SegmentCoverage 60% với PerformanceCoverage toàn kỳ 0% do đoạn này không qua ngưỡng |
| Báo cáo tiến độ ghi đã bổ sung Head vào các màn hình tiến độ | Danh sách nguồn riêng ở ReportingService.GetDashboardAsync vẫn khai báo bốn nguồn. Màn Cycle Progress và dashboard là hai đầu đọc cần kiểm riêng |
| Q3/Q4 trong DemoSeeder dùng V1 dù phân công có Allocation | Dùng kỳ Audit V2 hoặc tạo kỳ mới để chứng minh V2 |
| Kỳ demo local có V2 Published và hai kỳ seed V1 | Dữ liệu audit có thể khác theo máy. Căn cứ hiện tại là SQL local đọc được ngày 13/12/2026 |
| README mô tả Hương thiếu mentor | SQL hiện tại cho Q3 của EMP012 Raw P=2.00, T=2.00, Box=1. Dùng một fixture thiếu Mentor hoặc EMP008 trong kỳ Audit V2 để minh họa kết quả Approved với Raw rỗng |
| Cộng effort Member theo từng cặp PM/TL giao | Dữ liệu lịch sử lỗi hoặc trùng task cùng nguồn có thể làm phần giao bị cộng lặp. DB và service dựa vào bất biến phân công, task và replacement |
| ScoringCalculator lưu điểm làm tròn 4 chữ số, điều kiện so tỷ số trước làm tròn | Một tỷ số hiển thị 70% sau làm tròn vẫn có thể thiếu nếu giá trị thật dưới 0.70 |
| Nguồn không có người quan sát trong cả đoạn | Waive xử lý việc giao và tiến độ, expected effort vẫn ở mẫu số theo snapshot |
| Dashboard liệt kê tiến độ PM/TL/Mentor/Self, tổng phiếu có thể gồm Head | Đối chiếu Cycle Progress và API tiến độ cho phiếu Head V2 thay vì cộng các hàng source progress của Dashboard |
| Kỳ đã công bố giữ điểm và dữ liệu đã chốt; view có thể lấy thông tin hiện tại từ entity | Đọc DTO và snapshot từng endpoint trước khi cam kết toàn bộ tên hoặc metadata luôn bất biến |
| EF và service áp hai lớp kiểm tra | Sửa dữ liệu trực tiếp dễ bỏ qua invariant theo nhiều hàng |
| NuGet báo NU1902 và NU1903 trên `System.Security.Cryptography.Pkcs` 9.0.4 khi chạy unit tests | Ghi nhận cảnh báo phụ thuộc ở snapshot; kết quả unit vẫn 28/28 |
| Readiness cổng 5000 và 8080 timeout trong lần kiểm tra | Xác minh cổng và phiên ứng dụng trước khi trình chiếu |

`dotnet test backend/tests/UnitTests/UnitTests.csproj --no-restore --verbosity quiet` qua 28/28 và `npm run typecheck --prefix frontend` qua. Integration/E2E được đối chiếu source và báo cáo nghiệm thu, chưa chạy lại trong lượt tạo tài liệu. Đọc SQL cục bộ xác nhận dữ liệu demo, chưa xác nhận toàn bộ luồng qua UI.

[ASSESSMENT_FINAL_ACCEPTANCE_AUDIT.md](../../ASSESSMENT_FINAL_ACCEPTANCE_AUDIT.md) · [ScoringCalculator.cs · overlapEffortSum](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L302) dòng 302 · [DemoSeeder.cs · ScoringVersion = 1](../../backend/src/TalentHub.API/Data/DemoSeeder.cs#L511) dòng 511
