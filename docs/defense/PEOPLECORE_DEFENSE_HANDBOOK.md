# PeopleCore Defense Handbook

PeopleCore quản lý phân công dự án, đánh giá đa nguồn và phát triển nhân viên trong một BU. Khi bảo vệ, lấy một nhân viên đi xuyên suốt luồng. Mở bộ demo DEV8 để theo dõi lịch sử ERP của Nguyễn Hoài An qua ba kỳ đã công bố. Dẫn từ Allocation và mentor đến phiếu, từ phiếu đến hai trục điểm, rồi từ kết quả công bố đến IDP.

Tài khoản mở màn là `hrbp1@dev8.example.test`, mật khẩu demo mặc định là `123456`. Xem [tất cả tài khoản](../demo-data/DEMO_ACCOUNTS.md).

## Nội dung cần giải thích thành lời

- System role xác định năng lực quản trị. Project role phụ thuộc dự án và ngày. Mentor/Mentee phụ thuộc quan hệ.
- V2 chấm Member từ PM và TL trên khoảng giao, TL từ PM, PM từ Head. Mentor cho Potential, Self để phản tư.
- Trọng số tiêu chí tạo điểm phiếu. Effort tạo trọng số thời gian. Ngưỡng coverage đo chất lượng đủ bằng chứng trước khi xếp Box.
- Mở kỳ chốt đầu vào và giao phiếu. Start Review đóng thu thập và tổng hợp. Head hiệu chỉnh Final, ghi lý do, duyệt. HRBP mới công bố.
- Khi bị hỏi code, mở controller để định vị HTTP, service để giải thích rule, calculator để chứng minh công thức, mapping để nói dữ liệu, rồi chỉ test bao phủ.

## Một bài tính nên thuộc

Member 100 ngày có PM phủ [0,80) và TL phủ [20,100). Giao [20,80) là 60 ngày, dù mỗi nguồn đạt 80%. Với Allocation 100%, Coverage đoạn là 60/100. Segment không đạt nên nó giữ expected effort trong mẫu số nhưng không đóng góp valid effort cho toàn kỳ. Nếu đoạn này là dự án duy nhất, kết quả thiếu dữ liệu V2.

## Bằng chứng tại workspace

Phiên bản được nhận diện bằng migration và SHA-256 trong mục lục. Unit test 28/28, frontend typecheck thành công. SQL local xác nhận An Q3 V1 Raw Box 6 → Final Box 9 và kỳ Audit V2 có AUD1885 Raw Box 9. Integration/E2E chưa chạy lại trong lượt tạo tài liệu.

## Thư viện học

- [00_README](00_README.md)
- [01_SYSTEM_OVERVIEW](01_SYSTEM_OVERVIEW.md)
- [02_BUSINESS_SPECIFICATION](02_BUSINESS_SPECIFICATION.md)
- [03_ACTORS_AND_PERMISSIONS](03_ACTORS_AND_PERMISSIONS.md)
- [04_BUSINESS_EDGE_CASES](04_BUSINESS_EDGE_CASES.md)
- [05_SCORING_ENGINE_GUIDE](05_SCORING_ENGINE_GUIDE.md)
- [06_SYSTEM_ARCHITECTURE](06_SYSTEM_ARCHITECTURE.md)
- [07_DATABASE_GUIDE](07_DATABASE_GUIDE.md)
- [08_BACKEND_CODE_READING](08_BACKEND_CODE_READING.md)
- [09_FRONTEND_CODE_READING](09_FRONTEND_CODE_READING.md)
- [10_FULLSTACK_CODE_FLOW](10_FULLSTACK_CODE_FLOW.md)
- [11_API_REFERENCE](11_API_REFERENCE.md)
- [12_BUSINESS_QA](12_BUSINESS_QA.md)
- [13_BACKEND_QA](13_BACKEND_QA.md)
- [14_FRONTEND_QA](14_FRONTEND_QA.md)
- [15_DATABASE_ARCHITECTURE_QA](15_DATABASE_ARCHITECTURE_QA.md)
- [16_TESTING_DEPLOYMENT_QA](16_TESTING_DEPLOYMENT_QA.md)
- [17_LIVE_CODING_GUIDE](17_LIVE_CODING_GUIDE.md)
- [18_DEMO_SCRIPT_50_MINUTES](18_DEMO_SCRIPT_50_MINUTES.md)
- [19_MOCK_DEFENSE](19_MOCK_DEFENSE.md)
- [20_QUICK_REVIEW_CHEATSHEET](20_QUICK_REVIEW_CHEATSHEET.md)
- [21_STUDY_ROADMAP](21_STUDY_ROADMAP.md)
- [22_KNOWN_LIMITATIONS](22_KNOWN_LIMITATIONS.md)
