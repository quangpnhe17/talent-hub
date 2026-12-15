# Thuyết trình và demo trong 50 phút

## Chuẩn bị dữ liệu và tài khoản

Đăng nhập DEV8 bằng `hrbp1@dev8.example.test` với mật khẩu mặc định `123456`. Dùng [danh sách tài khoản](../demo-data/DEMO_ACCOUNTS.md) để đổi vai trò. Kịch bản theo dữ liệu hiện tại nằm trong [hướng dẫn trình bày DEV8](../demo-data/DEMO_PRESENTATION_GUIDE.md).

Dữ liệu đọc từ SQL Server local ngày 13/12/2026 có PRJ-A Core Banking API, PRJ-B Mobile Wallet, PRJ-C Data Analytics Hub. Q3/2026 là Published V1, An có Raw P 3.89, T 3.65, Box 6 và Final Box 9. Q4/2026 là Open V1 với 16 Pending, gồm PM 5, TL 5, Mentor 3 và Self 3, cửa sổ 11/12/2026 đến hết 04/01/2027. Kỳ `Audit V2 Cycle AUD1885` là Published V2, nhân viên `AUD1885` có Raw P=4, T=4 và Box 9. Đây là bằng chứng đọc tại SQL local, hành trình UI xuyên vai trò cần chạy thử tại môi trường trình chiếu.

Chuẩn bị một kỳ V2 riêng có timeline phù hợp đồng hồ demo. Có một Member chia hai dự án đủ PM/TL, một PM có Head và Mentor, và một tình huống thiếu nguồn. Dùng kỳ seed và kỳ audit để trình bày lịch sử. Chốt danh sách và giới hạn thời gian thao tác trước khi bảo vệ.

| Phút | Mục tiêu và tài khoản | Màn hình và thao tác | Lời thoại và kết quả | Hỏi nhanh và dự phòng |
| --- | --- | --- | --- | --- |
| 0–5 | Bài toán BU · HRBP | Mở Dashboard, nêu An làm PRJ-A và PRJ-B | Mỗi nguồn quan sát một mặt, PeopleCore gắn nhận xét với đoạn thực tế. | Hỏi khác HRM ở đâu. Dùng sơ đồ ở handbook khi API chưa sẵn sàng. |
| 5–10 | Actor và vòng đời · HRBP, Head | Chỉ menu của hai vai trò và luồng Draft đến Closed | HRBP điều phối, Head quyết định kết quả, nhân viên đọc khi công bố. | Hỏi Project Role có phải system role. Dùng sơ đồ state. |
| 10–20 | Phân bổ, thay vai trò, Mentor · HRBP | PRJ-A/PRJ-B xem An 60/40, vào Mentoring xem lịch sử. Trên fixture thử chuyển vai trò ngày hiệu lực. | Ngày chuyển là cuối loại trừ của đoạn cũ. Tải lại timeline để thấy hai đoạn. | Hỏi 70+40 xử lý sao. Dùng SQL đọc trong Database Guide. |
| 20–30 | Thiết lập và chấm · HRBP, PM, TL, Mentor | V2 Draft → Preview → Open trên fixture đã chuẩn bị. Mở nhóm phiếu, lưu nháp rồi nộp một phiếu. | Phiếu cùng người vẫn khác nguồn, dự án và đoạn. Cho thấy trạng thái Submitted. | Hỏi vì sao V1 seed khác ma trận V2. Nếu phiên gửi lỗi, dùng Q4 chỉ để xem và dùng kỳ Audit minh họa đầu ra V2. |
| 30–38 | Rà soát và duyệt · HRBP, head1 | Dùng fixture đủ phiếu đã chuẩn bị để Start Review. Head đọc chi tiết, calibration, lưu summary và duyệt. | Raw giữ kết quả máy tính, Final ghi điều chỉnh có lý do. Duyệt cá nhân rồi duyệt kỳ. | Hỏi Head tự duyệt được không. Nếu fixture chưa Reviewing thì đọc log Raw/Final của An. |
| 38–45 | Công bố, tracking và IDP · HRBP, An, Mentor | Publish fixture. Đổi sang An xem kết quả Q3, 9-Box, tracking và plan. Head mở kết quả audit V2. | Sau Publish, người nhận thấy kết quả. IDP nối nhận xét với mục tiêu. | Hỏi IDP sinh goal lúc nào. Nếu quyền session lỗi, trình bày ảnh chụp đã chuẩn bị hoặc số liệu SQL. |
| 45–50 | Kiến trúc và giới hạn | Trình chiếu sơ đồ FE–API–DB, recap sample 80/80 overlap 60 | Chốt vai trò snapshot, dữ liệu thiếu và khác nhau giữa seed với kỳ V2. | Hỏi vì sao không chia microservices. Để dành mở code cho phần vấn đáp. |

Nếu gọi health readiness không phản hồi, kiểm tra đúng cổng API của phiên trình chiếu. Lần kiểm tra local, Vite trên 5173 trả 200, còn 5000 và 8080 hết thời gian chờ readiness. SQL đọc được qua instance `NQUANG`.
