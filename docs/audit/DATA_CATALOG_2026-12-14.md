# Danh mục dữ liệu chi tiết — PeopleCore / TalentHub

- **Nguồn:** database `PeopleCoreDemo2026`, truy vấn trực tiếp ngày 14/12/2026 (ngày hiện hành của app).
- **Quy ước:** ô ghi **CHƯA CÓ** nghĩa là dữ liệu đó không tồn tại trong hệ thống.
- Đi kèm báo cáo tổng hợp: `DATA_AUDIT_2026-12-14.md`.

**Mục lục:** 1 Hồ sơ 360° từng nhân sự · 2 Dự án · 3 Phân công dự án · 4 Mentor và Mentee · 5 Phân công Mentor · 6 Kỳ đánh giá · 7 Kết quả đánh giá · 8 Kế hoạch phát triển (IDP) · 9 Mục tiêu · 10 Cập nhật, minh chứng, phản hồi · 11 Hiệu chỉnh · 12 Tài khoản và vai trò

## 1. Hồ sơ 360° từng nhân sự

Mỗi dòng là một nhân sự. Cột nào ghi CHƯA CÓ thì nhân sự đó không có dữ liệu tương ứng.

| Code | Họ tên | Chức danh | Cấp | Vào làm | Trạng thái | Dự án hiện tại | Mentor hiện tại | Là Mentor (đang hdẫn/tối đa) | Mục tiêu | IDP | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|---|---|---|
| DEV8-000 | Võ Thanh Bình | Quản trị hệ thống | Senior | 2022-01-01 | Active | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-001 | Trần Quốc Bảo | Giám đốc đơn vị | Director | 2023-08-12 | Active | CHƯA CÓ | CHƯA CÓ | 1/3 (Leadership) | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-002 | Lê Hoàng Nam | Phó giám đốc đơn vị | Director | 2024-03-23 | Active | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-003 | Phạm Minh Châu | HR Business Partner | Senior | 2022-10-07 | Active | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-004 | Hồ Thảo Nguyên | HR Business Partner | Middle | 2023-05-18 | Active | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-005 | Nguyễn Đức Anh | Quản lý dự án | Senior | 2024-12-02 | Active | DEV8-MFG(Member 100%) | Huỳnh Quốc Huy | 5/5 (ProjectManagement) | 1 | 2 | Q3/2026: ô 9 |
| DEV8-006 | Đỗ Quỳnh Trang | Quản lý dự án | Senior | 2022-07-13 | Active | DEV8-DOC(PM 65%), DEV8-MFG(PM 35%) | Phạm Yến Nhi | 4/4 (ProjectManagement) | 1 | 1 | Q3/2026: ô 5 |
| DEV8-007 | Phan Tuấn Vũ | Quản lý dự án | Senior | 2023-02-24 | Active | DEV8-BNK(PM 100%) | Hoàng Tuấn Kiệt | 3/3 (ProjectManagement) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-008 | Đặng Ngọc Hà | Quản lý dự án | Senior | 2024-09-08 | Active | DEV8-ERP(PM 100%) | Hoàng Tuấn Kiệt | 2/3 (ProjectManagement) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-009 | Trịnh Việt Khang | Quản lý dự án | Senior | 2022-04-19 | Active | DEV8-SUP(PM 55%) | Hoàng Tuấn Kiệt | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-010 | Vũ Thành Công | Kỹ sư Backend | Lead | 2023-11-03 | Active | DEV8-DOC(Member 100%) | Bùi Hải Đăng | 4/4 (Technical) | 1 | 1 | Q3/2026: ô 5 |
| DEV8-011 | Hoàng Tuấn Kiệt | Kỹ sư Fullstack | Lead | 2024-06-14 | Active | DEV8-DOC(TL 100%) | Phạm Yến Nhi | 5/5 (Technical) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-012 | Bùi Hải Đăng | Kiến trúc sư tích hợp | Lead | 2022-01-25 | Active | DEV8-ERP(Member 35%), DEV8-BNK(TL 40%), DEV8-DAT(PM 25%) | Trần Quốc Bảo | 4/4 (Technical) | 1 | 1 | Q3/2026: ô 9 |
| DEV8-013 | Ngô Thanh Tùng | Kỹ sư Frontend | Lead | 2023-08-09 | Active | DEV8-SUP(Member 100%) | Nguyễn Đức Anh | 3/3 (Technical) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-014 | Mai Thùy Dương | Kỹ sư kiểm thử | Lead | 2024-03-20 | Active | DEV8-DOC(Member 100%) | Nguyễn Đức Anh | 1/3 (Quality) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-015 | Lý Gia Phúc | Kỹ sư Fullstack | Senior | 2025-10-04 | Active | DEV8-MFG(TL 100%) | Đỗ Quỳnh Trang | 2/3 (Technical) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-016 | Võ Đình Khôi | Kỹ sư DevOps | Senior | 2024-05-15 | Active | DEV8-BNK(Member 100%) | Đỗ Quỳnh Trang | 3/3 (Technical) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-017 | Đinh Bảo Linh | Kỹ sư dữ liệu | Senior | 2025-12-26 | Active | DEV8-BNK(Member 25%), DEV8-DAT(TL 75%) | Phan Tuấn Vũ | 3/3 (Technical) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-018 | Huỳnh Quốc Huy | Kỹ sư Backend | Senior | 2024-07-10 | Active | DEV8-BNK(Member 100%) | Bùi Hải Đăng | 5/5 (Technical) | 1 | 1 | Q3/2026: ô 6 |
| DEV8-019 | Phạm Yến Nhi | Chuyên viên phân tích nghiệp vụ | Senior | 2025-02-21 | Active | DEV8-DOC(Member 100%) | Huỳnh Quốc Huy | 3/3 (BusinessDomain) | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-020 | Đào Mạnh Duy | Kỹ sư Fullstack | Senior | 2024-09-05 | Active | DEV8-SUP(TL 100%) | Hoàng Tuấn Kiệt | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-021 | Trần Quang Minh | Kỹ sư Backend | Middle | 2025-04-16 | Active | DEV8-ERP(TL 100%) | Vũ Thành Công | CHƯA CÓ | 1 | 2 | Q3/2026: ô 8 |
| DEV8-022 | Nguyễn Hoài An | Kỹ sư Backend | Junior | 2024-11-27 | Active | DEV8-ERP(Member 100%) | Vũ Thành Công | CHƯA CÓ | 2 | 3 | Q3/2026: ô 9 |
| DEV8-023 | Lê Thị Hương | Kỹ sư kiểm thử | Middle | 2025-06-11 | Active | DEV8-ERP(Member 60%), DEV8-BNK(Member 40%) | Nguyễn Đức Anh | CHƯA CÓ | 1 | 2 | Q3/2026: ô 5 |
| DEV8-024 | Đoàn Hữu Nghĩa | Kỹ sư Frontend | Junior | 2024-01-22 | Active | DEV8-ERP(Member 85%) | Ngô Thanh Tùng | CHƯA CÓ | 1 | 1 | Q3/2026: ô 5 |
| DEV8-025 | Nguyễn Trà My | Chuyên viên phân tích nghiệp vụ | Middle | 2025-08-06 | Active | DEV8-DOC(Member 100%) | Mai Thùy Dương | CHƯA CÓ | 1 | 1 | Q3/2026: ô 5 |
| DEV8-026 | Cao Hồng Phúc | Kỹ sư Backend | Middle | 2024-03-17 | Active | DEV8-BNK(Member 100%) | Huỳnh Quốc Huy | CHƯA CÓ | 1 | 1 | Q3/2026: ô 5 |
| DEV8-027 | Võ Nhật Vy | Kỹ sư kiểm thử | Junior | 2025-10-01 | Active | DEV8-SUP(Member 100%) | Lý Gia Phúc | CHƯA CÓ | CHƯA CÓ | 1 | Q3/2026: ô 5 |
| DEV8-028 | Đặng Gia Hân | Kỹ sư Backend | Junior | 2024-05-12 | Active | DEV8-BNK(Member 100%) | Đinh Bảo Linh | CHƯA CÓ | 2 | 2 | Q3/2026: ô 8 |
| DEV8-029 | Lương Khánh Duy | Kỹ sư Fullstack | Middle | 2025-12-23 | Active | DEV8-MFG(Member 100%) | Đinh Bảo Linh | CHƯA CÓ | 2 | 3 | Q3/2026: ô 4 |
| DEV8-030 | Phan Đức Long | Kỹ sư DevOps | Junior | 2024-07-07 | Active | DEV8-BNK(Member 100%) | Võ Đình Khôi | CHƯA CÓ | 1 | 1 | Q3/2026: KHÔNG CÓ Ô 9-Box |
| DEV8-031 | Nguyễn Mỹ Duyên | Kỹ sư kiểm thử | Middle | 2025-02-18 | Active | DEV8-SUP(Member 100%) | Phạm Yến Nhi | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: KHÔNG CÓ Ô 9-Box |
| DEV8-032 | Trương Xuân Vinh | Kỹ sư Backend | Senior | 2024-09-02 | Active | DEV8-BNK(Member 100%) | Huỳnh Quốc Huy | CHƯA CÓ | 2 | 2 | Q3/2026: ô 9 |
| DEV8-033 | Hà Ngọc Anh | Kỹ sư Frontend | Junior | 2025-04-13 | Active | DEV8-SUP(Member 90%) | Ngô Thanh Tùng | CHƯA CÓ | 2 | 3 | Q3/2026: ô 7 |
| DEV8-034 | Lâm Bích Ngọc | Chuyên viên phân tích nghiệp vụ | Middle | 2024-11-24 | Active | DEV8-ERP(Member 100%) | Nguyễn Đức Anh | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-035 | Đinh Quang Hòa | Kỹ sư Backend | Middle | 2025-06-08 | Active | DEV8-SUP(Member 100%) | Đỗ Quỳnh Trang | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-036 | Hồ Kim Chi | Kỹ sư kiểm thử | Senior | 2024-01-19 | Active | DEV8-BNK(Member 85%) | Phan Tuấn Vũ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 3 |
| DEV8-037 | Nguyễn Chí Thành | Kỹ sư DevOps | Middle | 2025-08-03 | Active | DEV8-ERP(Member 100%) | Đặng Ngọc Hà | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 8 |
| DEV8-038 | Phạm Lê Phương | Kỹ sư Frontend | Middle | 2024-03-14 | Active | DEV8-DOC(Member 100%) | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: KHÔNG CÓ Ô 9-Box |
| DEV8-039 | Bùi Minh Đức | Kỹ sư Fullstack | Junior | 2025-10-25 | Active | DEV8-BNK(Member 100%) | Vũ Thành Công | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 1 |
| DEV8-040 | Trần Tú Uyên | Chuyên viên phân tích nghiệp vụ | Junior | 2024-05-09 | Active | DEV8-SUP(Member 100%) | Hoàng Tuấn Kiệt | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-041 | Lê Hữu Toàn | Kỹ sư Backend | Senior | 2025-12-20 | Active | DEV8-DOC(Member 100%) | Bùi Hải Đăng | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 6 |
| DEV8-042 | Nguyễn Tường Vi | Kỹ sư kiểm thử | Junior | 2024-07-04 | Active | DEV8-BNK(Member 100%) | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: KHÔNG CÓ Ô 9-Box |
| DEV8-043 | Vương Anh Khoa | Kỹ sư Fullstack | Middle | 2025-02-15 | Inactive | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q2/2026: ô 5 |
| DEV8-044 | Dương Thanh Trúc | Kỹ sư Frontend | Junior | 2024-09-26 | Inactive | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-045 | Lê Phương Thảo | Kỹ sư Frontend | Fresher | 2026-04-08 | Active | DEV8-MFG(Member 100%) | Võ Đình Khôi | CHƯA CÓ | 1 | 1 | Q3/2026: ô 8 |
| DEV8-046 | Phan Gia Huy | Kỹ sư Backend | Fresher | 2026-04-20 | Active | DEV8-ERP(Member 100%) | Đinh Bảo Linh | CHƯA CÓ | CHƯA CÓ | 1 | Q3/2026: ô 1 |
| DEV8-047 | Ngô Đức Thiện | Kỹ sư DevOps | Middle | 2026-05-04 | Active | DEV8-MFG(Member 100%) | Huỳnh Quốc Huy | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-048 | Trần Thu Giang | Kỹ sư kiểm thử | Junior | 2026-05-18 | Active | DEV8-BNK(Member 85%) | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: KHÔNG CÓ Ô 9-Box |
| DEV8-049 | Hoàng Minh Tâm | Chuyên viên phân tích nghiệp vụ | Junior | 2026-06-15 | Active | DEV8-MFG(Member 100%) | Nguyễn Đức Anh | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-050 | Vũ Hà Phương | Kỹ sư Fullstack | Junior | 2026-07-06 | Active | DEV8-MFG(Member 100%) | Đỗ Quỳnh Trang | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-051 | Tạ Trung Hiếu | Kỹ sư dữ liệu | Middle | 2026-07-20 | Active | DEV8-MFG(Member 100%) | Phan Tuấn Vũ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-052 | Huỳnh Lan Anh | Kỹ sư kiểm thử | Fresher | 2026-08-03 | Active | DEV8-MFG(Member 100%) | Đặng Ngọc Hà | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: ô 5 |
| DEV8-053 | Lê Bảo Khánh | Kỹ sư Frontend | Fresher | 2026-08-17 | Active | DEV8-DOC(Member 100%) | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | Q3/2026: KHÔNG CÓ Ô 9-Box |
| DEV8-054 | Nguyễn Hữu Tín | Kỹ sư Backend | Intern | 2026-09-14 | Active | DEV8-BNK(Member 100%) | Vũ Thành Công | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-055 | Trần Ánh Dương | Kỹ sư DevOps | Junior | 2026-09-21 | Active | DEV8-MFG(Member 100%) | Võ Đình Khôi | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-056 | Võ Quỳnh Mai | Chuyên viên phân tích nghiệp vụ | Junior | 2026-10-05 | Active | DEV8-DOC(Member 85%) | Bùi Hải Đăng | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-057 | Phạm Đăng Khoa | Kỹ sư Backend | Fresher | 2026-10-19 | Active | DEV8-DAT(Member 100%) | Ngô Thanh Tùng | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-058 | Lưu Khánh Linh | Kỹ sư kiểm thử | Intern | 2026-11-09 | Active | DEV8-ERP(Member 100%) | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |
| DEV8-059 | Đỗ Hải Yến | Kỹ sư Frontend | Fresher | 2026-12-07 | Active | DEV8-DAT(Member 100%) | Lý Gia Phúc | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ |

*60 dòng.*

## 2. Dự án

| Code | Tên | Loại | Trạng thái | Bắt đầu | Kết thúc | Head | PM hiện tại | TL hiện tại | Tổng phân công |
|---|---|---|---|---|---|---|---|---|---|
| DEV8-BNK | Banking Gateway | Client | Active | 2026-01-05 | (đang chạy) | Lê Hoàng Nam | Phan Tuấn Vũ | Bùi Hải Đăng | 19 |
| DEV8-COM | E-commerce Platform | Client | Closed | 2026-07-06 | 2026-09-30 | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | 5 |
| DEV8-DAT | Data Integration Hub | Internal | Active | 2026-11-23 | (đang chạy) | Lê Hoàng Nam | Bùi Hải Đăng | Đinh Bảo Linh | 4 |
| DEV8-DOC | Document Workflow | Internal | Active | 2025-11-17 | (đang chạy) | Trần Quốc Bảo | Đỗ Quỳnh Trang | Hoàng Tuấn Kiệt | 10 |
| DEV8-ERP | ERP Portal | Internal | Active | 2025-10-06 | (đang chạy) | Lê Hoàng Nam | Đặng Ngọc Hà | Trần Quang Minh | 15 |
| DEV8-LRN | Smart Learning | Internal | Closed | 2026-01-01 | 2026-09-26 | CHƯA CÓ | CHƯA CÓ | CHƯA CÓ | 6 |
| DEV8-MFG | Manufacturing Dashboard | Client | Active | 2026-04-13 | (đang chạy) | Trần Quốc Bảo | Đỗ Quỳnh Trang | Lý Gia Phúc | 12 |
| DEV8-SUP | Customer Support Platform | Client | Active | 2026-02-02 | (đang chạy) | Lê Hoàng Nam | Trịnh Việt Khang | Đào Mạnh Duy | 9 |

*8 dòng.*

## 3. Phân công dự án (toàn bộ lịch sử)

| Dự án | Mã NS | Nhân sự | Vai trò | Phân bổ | Từ | Đến (loại trừ) | Lý do kết thúc |
|---|---|---|---|---|---|---|---|
| DEV8-BNK | DEV8-016 | Võ Đình Khôi | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-BNK | DEV8-017 | Đinh Bảo Linh | Member | 100% | 2026-01-05 | 2026-11-23 |  |
| DEV8-BNK | DEV8-017 | Đinh Bảo Linh | Member | 25% | 2026-11-23 | (hiện tại) |  |
| DEV8-BNK | DEV8-018 | Huỳnh Quốc Huy | Member | 100% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-023 | Lê Thị Hương | Member | 20% | 2026-01-05 | 2026-07-01 |  |
| DEV8-BNK | DEV8-023 | Lê Thị Hương | Member | 40% | 2026-07-01 | (hiện tại) |  |
| DEV8-BNK | DEV8-026 | Cao Hồng Phúc | Member | 100% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-028 | Đặng Gia Hân | Member | 100% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-030 | Phan Đức Long | Member | 100% | 2026-01-05 | 2026-07-10 |  |
| DEV8-BNK | DEV8-030 | Phan Đức Long | Member | 100% | 2026-09-21 | (hiện tại) |  |
| DEV8-BNK | DEV8-032 | Trương Xuân Vinh | Member | 100% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-036 | Hồ Kim Chi | Member | 85% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-039 | Bùi Minh Đức | Member | 100% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-042 | Nguyễn Tường Vi | Member | 100% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-048 | Trần Thu Giang | Member | 85% | 2026-05-18 | (hiện tại) |  |
| DEV8-BNK | DEV8-054 | Nguyễn Hữu Tín | Member | 100% | 2026-09-14 | (hiện tại) |  |
| DEV8-BNK | DEV8-007 | Phan Tuấn Vũ | PM | 100% | 2026-01-05 | (hiện tại) |  |
| DEV8-BNK | DEV8-012 | Bùi Hải Đăng | TL | 65% | 2026-01-05 | 2026-11-23 |  |
| DEV8-BNK | DEV8-012 | Bùi Hải Đăng | TL | 40% | 2026-11-23 | (hiện tại) |  |
| DEV8-COM | DEV8-029 | Lương Khánh Duy | Member | 100% | 2026-07-06 | 2026-09-30 |  |
| DEV8-COM | DEV8-051 | Tạ Trung Hiếu | Member | 100% | 2026-07-20 | 2026-09-30 |  |
| DEV8-COM | DEV8-052 | Huỳnh Lan Anh | Member | 85% | 2026-08-03 | 2026-09-30 |  |
| DEV8-COM | DEV8-009 | Trịnh Việt Khang | PM | 45% | 2026-07-06 | 2026-09-30 |  |
| DEV8-COM | DEV8-016 | Võ Đình Khôi | TL | 100% | 2026-07-06 | 2026-09-30 |  |
| DEV8-DAT | DEV8-057 | Phạm Đăng Khoa | Member | 100% | 2026-11-23 | (hiện tại) |  |
| DEV8-DAT | DEV8-059 | Đỗ Hải Yến | Member | 100% | 2026-12-07 | (hiện tại) |  |
| DEV8-DAT | DEV8-012 | Bùi Hải Đăng | PM | 25% | 2026-11-23 | (hiện tại) |  |
| DEV8-DAT | DEV8-017 | Đinh Bảo Linh | TL | 75% | 2026-11-23 | (hiện tại) |  |
| DEV8-DOC | DEV8-010 | Vũ Thành Công | Member | 100% | 2026-08-17 | (hiện tại) |  |
| DEV8-DOC | DEV8-014 | Mai Thùy Dương | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-DOC | DEV8-019 | Phạm Yến Nhi | Member | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-DOC | DEV8-025 | Nguyễn Trà My | Member | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-DOC | DEV8-038 | Phạm Lê Phương | Member | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-DOC | DEV8-041 | Lê Hữu Toàn | Member | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-DOC | DEV8-053 | Lê Bảo Khánh | Member | 100% | 2026-08-17 | (hiện tại) |  |
| DEV8-DOC | DEV8-056 | Võ Quỳnh Mai | Member | 85% | 2026-10-05 | (hiện tại) |  |
| DEV8-DOC | DEV8-006 | Đỗ Quỳnh Trang | PM | 65% | 2026-01-01 | (hiện tại) |  |
| DEV8-DOC | DEV8-011 | Hoàng Tuấn Kiệt | TL | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-012 | Bùi Hải Đăng | Member | 35% | 2026-01-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-021 | Trần Quang Minh | Member | 100% | 2026-01-01 | 2026-08-17 |  |
| DEV8-ERP | DEV8-022 | Nguyễn Hoài An | Member | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-023 | Lê Thị Hương | Member | 80% | 2026-01-01 | 2026-07-01 |  |
| DEV8-ERP | DEV8-023 | Lê Thị Hương | Member | 60% | 2026-07-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-024 | Đoàn Hữu Nghĩa | Member | 85% | 2026-01-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-029 | Lương Khánh Duy | Member | 100% | 2026-01-01 | 2026-07-06 |  |
| DEV8-ERP | DEV8-034 | Lâm Bích Ngọc | Member | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-037 | Nguyễn Chí Thành | Member | 100% | 2026-01-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-046 | Phan Gia Huy | Member | 100% | 2026-04-20 | (hiện tại) |  |
| DEV8-ERP | DEV8-058 | Lưu Khánh Linh | Member | 100% | 2026-11-09 | (hiện tại) |  |
| DEV8-ERP | DEV8-005 | Nguyễn Đức Anh | PM | 100% | 2026-01-01 | 2026-10-01 |  |
| DEV8-ERP | DEV8-008 | Đặng Ngọc Hà | PM | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-ERP | DEV8-010 | Vũ Thành Công | TL | 100% | 2026-01-01 | 2026-08-17 |  |
| DEV8-ERP | DEV8-021 | Trần Quang Minh | TL | 100% | 2026-08-17 | (hiện tại) |  |
| DEV8-LRN | DEV8-020 | Đào Mạnh Duy | Member | 100% | 2026-01-01 | 2026-09-26 |  |
| DEV8-LRN | DEV8-035 | Đinh Quang Hòa | Member | 100% | 2026-01-01 | 2026-09-26 |  |
| DEV8-LRN | DEV8-040 | Trần Tú Uyên | Member | 85% | 2026-01-01 | 2026-09-26 |  |
| DEV8-LRN | DEV8-044 | Dương Thanh Trúc | Member | 85% | 2026-01-01 | 2026-09-26 |  |
| DEV8-LRN | DEV8-008 | Đặng Ngọc Hà | PM | 100% | 2026-01-01 | 2026-09-26 |  |
| DEV8-LRN | DEV8-013 | Ngô Thanh Tùng | TL | 100% | 2026-01-01 | 2026-09-26 |  |
| DEV8-MFG | DEV8-005 | Nguyễn Đức Anh | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-MFG | DEV8-029 | Lương Khánh Duy | Member | 100% | 2026-10-12 | (hiện tại) |  |
| DEV8-MFG | DEV8-043 | Vương Anh Khoa | Member | 100% | 2026-04-13 | 2026-07-01 |  |
| DEV8-MFG | DEV8-045 | Lê Phương Thảo | Member | 100% | 2026-04-13 | (hiện tại) |  |
| DEV8-MFG | DEV8-047 | Ngô Đức Thiện | Member | 100% | 2026-05-04 | (hiện tại) |  |
| DEV8-MFG | DEV8-049 | Hoàng Minh Tâm | Member | 100% | 2026-06-15 | (hiện tại) |  |
| DEV8-MFG | DEV8-050 | Vũ Hà Phương | Member | 100% | 2026-07-06 | (hiện tại) |  |
| DEV8-MFG | DEV8-051 | Tạ Trung Hiếu | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-MFG | DEV8-052 | Huỳnh Lan Anh | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-MFG | DEV8-055 | Trần Ánh Dương | Member | 100% | 2026-09-21 | (hiện tại) |  |
| DEV8-MFG | DEV8-006 | Đỗ Quỳnh Trang | PM | 35% | 2026-04-13 | (hiện tại) |  |
| DEV8-MFG | DEV8-015 | Lý Gia Phúc | TL | 100% | 2026-04-13 | (hiện tại) |  |
| DEV8-SUP | DEV8-013 | Ngô Thanh Tùng | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-SUP | DEV8-027 | Võ Nhật Vy | Member | 100% | 2026-02-02 | (hiện tại) |  |
| DEV8-SUP | DEV8-031 | Nguyễn Mỹ Duyên | Member | 100% | 2026-02-02 | (hiện tại) |  |
| DEV8-SUP | DEV8-033 | Hà Ngọc Anh | Member | 90% | 2026-02-02 | (hiện tại) |  |
| DEV8-SUP | DEV8-035 | Đinh Quang Hòa | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-SUP | DEV8-040 | Trần Tú Uyên | Member | 100% | 2026-10-01 | (hiện tại) |  |
| DEV8-SUP | DEV8-009 | Trịnh Việt Khang | PM | 55% | 2026-02-02 | (hiện tại) |  |
| DEV8-SUP | DEV8-014 | Mai Thùy Dương | TL | 100% | 2026-02-02 | 2026-10-01 |  |
| DEV8-SUP | DEV8-020 | Đào Mạnh Duy | TL | 100% | 2026-10-01 | (hiện tại) |  |

*80 dòng.*

## 4. Mentor và danh sách Mentee đang hướng dẫn

| Code | Mentor | Chức danh | Lĩnh vực | Chuyên môn | Tối đa | Đang hdẫn | Hoạt động | Mentee hiện tại |
|---|---|---|---|---|---|---|---|---|
| DEV8-001 | Trần Quốc Bảo | Giám đốc đơn vị | Leadership | Giám đốc đơn vị | 3 | 1 | 1 | Bùi Hải Đăng (DEV8-012) |
| DEV8-005 | Nguyễn Đức Anh | Quản lý dự án | ProjectManagement | Quản lý dự án | 5 | 5 | 1 | Lê Thị Hương (DEV8-023), Hoàng Minh Tâm (DEV8-049), Mai Thùy Dương (DEV8-014), Ngô Thanh Tùng (DEV8-013), Lâm Bích Ngọc (DEV8-034) |
| DEV8-006 | Đỗ Quỳnh Trang | Quản lý dự án | ProjectManagement | Quản lý dự án | 4 | 4 | 1 | Lý Gia Phúc (DEV8-015), Võ Đình Khôi (DEV8-016), Đinh Quang Hòa (DEV8-035), Vũ Hà Phương (DEV8-050) |
| DEV8-007 | Phan Tuấn Vũ | Quản lý dự án | ProjectManagement | Quản lý dự án | 3 | 3 | 1 | Hồ Kim Chi (DEV8-036), Đinh Bảo Linh (DEV8-017), Tạ Trung Hiếu (DEV8-051) |
| DEV8-008 | Đặng Ngọc Hà | Quản lý dự án | ProjectManagement | Quản lý dự án | 3 | 2 | 1 | Nguyễn Chí Thành (DEV8-037), Huỳnh Lan Anh (DEV8-052) |
| DEV8-010 | Vũ Thành Công | Kỹ sư Backend | Technical | Kỹ sư Backend | 4 | 4 | 1 | Bùi Minh Đức (DEV8-039), Nguyễn Hữu Tín (DEV8-054), Trần Quang Minh (DEV8-021), Nguyễn Hoài An (DEV8-022) |
| DEV8-011 | Hoàng Tuấn Kiệt | Kỹ sư Fullstack | Technical | Kỹ sư Fullstack | 5 | 5 | 1 | Trịnh Việt Khang (DEV8-009), Phan Tuấn Vũ (DEV8-007), Đào Mạnh Duy (DEV8-020), Đặng Ngọc Hà (DEV8-008), Trần Tú Uyên (DEV8-040) |
| DEV8-012 | Bùi Hải Đăng | Kiến trúc sư tích hợp | Technical | Kiến trúc sư tích hợp | 4 | 4 | 1 | Võ Quỳnh Mai (DEV8-056), Huỳnh Quốc Huy (DEV8-018), Vũ Thành Công (DEV8-010), Lê Hữu Toàn (DEV8-041) |
| DEV8-013 | Ngô Thanh Tùng | Kỹ sư Frontend | Technical | Kỹ sư Frontend | 3 | 3 | 1 | Đoàn Hữu Nghĩa (DEV8-024), Hà Ngọc Anh (DEV8-033), Phạm Đăng Khoa (DEV8-057) |
| DEV8-014 | Mai Thùy Dương | Kỹ sư kiểm thử | Quality | Kỹ sư kiểm thử | 3 | 1 | 1 | Nguyễn Trà My (DEV8-025) |
| DEV8-015 | Lý Gia Phúc | Kỹ sư Fullstack | Technical | Kỹ sư Fullstack | 3 | 2 | 1 | Võ Nhật Vy (DEV8-027), Đỗ Hải Yến (DEV8-059) |
| DEV8-016 | Võ Đình Khôi | Kỹ sư DevOps | Technical | Kỹ sư DevOps | 3 | 3 | 1 | Phan Đức Long (DEV8-030), Trần Ánh Dương (DEV8-055), Lê Phương Thảo (DEV8-045) |
| DEV8-017 | Đinh Bảo Linh | Kỹ sư dữ liệu | Technical | Kỹ sư dữ liệu | 3 | 3 | 1 | Phan Gia Huy (DEV8-046), Lương Khánh Duy (DEV8-029), Đặng Gia Hân (DEV8-028) |
| DEV8-018 | Huỳnh Quốc Huy | Kỹ sư Backend | Technical | Kỹ sư Backend | 5 | 5 | 1 | Trương Xuân Vinh (DEV8-032), Cao Hồng Phúc (DEV8-026), Ngô Đức Thiện (DEV8-047), Phạm Yến Nhi (DEV8-019), Nguyễn Đức Anh (DEV8-005) |
| DEV8-019 | Phạm Yến Nhi | Chuyên viên phân tích nghiệp vụ | BusinessDomain | Chuyên viên phân tích nghiệp vụ | 3 | 3 | 1 | Hoàng Tuấn Kiệt (DEV8-011), Nguyễn Mỹ Duyên (DEV8-031), Đỗ Quỳnh Trang (DEV8-006) |

*15 dòng.*

## 5. Phân công Mentor (toàn bộ lịch sử)

| Mã Mentor | Mentor | Mã Mentee | Mentee | Từ | Đến (loại trừ) | Mục tiêu hướng dẫn | Lý do kết thúc |
|---|---|---|---|---|---|---|---|
| DEV8-001 | Trần Quốc Bảo | DEV8-012 | Bùi Hải Đăng | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-005 | Nguyễn Đức Anh | DEV8-013 | Ngô Thanh Tùng | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-005 | Nguyễn Đức Anh | DEV8-014 | Mai Thùy Dương | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-005 | Nguyễn Đức Anh | DEV8-023 | Lê Thị Hương | 2026-01-01 | (hiện tại) | Điều phối UAT ERP và phân tích lỗi đối soát giữa hai nhóm. |  |
| DEV8-005 | Nguyễn Đức Anh | DEV8-034 | Lâm Bích Ngọc | 2026-01-01 | (hiện tại) | Chuẩn bị walkthrough cho phần việc đầu tiên phụ trách. |  |
| DEV8-005 | Nguyễn Đức Anh | DEV8-049 | Hoàng Minh Tâm | 2026-06-15 | (hiện tại) | Chuẩn bị walkthrough cho phần việc đầu tiên phụ trách. |  |
| DEV8-006 | Đỗ Quỳnh Trang | DEV8-015 | Lý Gia Phúc | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-006 | Đỗ Quỳnh Trang | DEV8-016 | Võ Đình Khôi | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-006 | Đỗ Quỳnh Trang | DEV8-035 | Đinh Quang Hòa | 2026-01-01 | (hiện tại) | Chuẩn hóa bước tái hiện lỗi trước khi đưa vào sprint. |  |
| DEV8-006 | Đỗ Quỳnh Trang | DEV8-050 | Vũ Hà Phương | 2026-07-06 | (hiện tại) | Chuẩn hóa bước tái hiện lỗi trước khi đưa vào sprint. |  |
| DEV8-007 | Phan Tuấn Vũ | DEV8-017 | Đinh Bảo Linh | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-007 | Phan Tuấn Vũ | DEV8-036 | Hồ Kim Chi | 2026-01-01 | (hiện tại) | Luyện trình bày lựa chọn kỹ thuật trong buổi bàn giao. |  |
| DEV8-007 | Phan Tuấn Vũ | DEV8-051 | Tạ Trung Hiếu | 2026-07-20 | (hiện tại) | Luyện trình bày lựa chọn kỹ thuật trong buổi bàn giao. |  |
| DEV8-008 | Đặng Ngọc Hà | DEV8-037 | Nguyễn Chí Thành | 2026-01-01 | (hiện tại) | Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm thu. |  |
| DEV8-008 | Đặng Ngọc Hà | DEV8-052 | Huỳnh Lan Anh | 2026-08-03 | (hiện tại) | Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm thu. |  |
| DEV8-010 | Vũ Thành Công | DEV8-021 | Trần Quang Minh | 2026-01-01 | (hiện tại) | Chuẩn bị chuyển giao review kỹ thuật cho nhóm ERP. |  |
| DEV8-010 | Vũ Thành Công | DEV8-022 | Nguyễn Hoài An | 2026-01-01 | (hiện tại) | Tách kiểm thử tích hợp khỏi dữ liệu đối soát của sprint. |  |
| DEV8-010 | Vũ Thành Công | DEV8-039 | Bùi Minh Đức | 2026-01-01 | (hiện tại) | Chuẩn bị walkthrough cho phần việc đầu tiên phụ trách. |  |
| DEV8-010 | Vũ Thành Công | DEV8-054 | Nguyễn Hữu Tín | 2026-09-14 | (hiện tại) | Chuẩn bị walkthrough cho phần việc đầu tiên phụ trách. |  |
| DEV8-011 | Hoàng Tuấn Kiệt | DEV8-007 | Phan Tuấn Vũ | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-011 | Hoàng Tuấn Kiệt | DEV8-008 | Đặng Ngọc Hà | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-011 | Hoàng Tuấn Kiệt | DEV8-009 | Trịnh Việt Khang | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-011 | Hoàng Tuấn Kiệt | DEV8-020 | Đào Mạnh Duy | 2026-01-01 | (hiện tại) | Tập phân tích tồn đọng ticket trước khi tiếp nhận nhóm. |  |
| DEV8-011 | Hoàng Tuấn Kiệt | DEV8-040 | Trần Tú Uyên | 2026-01-01 | (hiện tại) | Chuẩn hóa bước tái hiện lỗi trước khi đưa vào sprint. |  |
| DEV8-012 | Bùi Hải Đăng | DEV8-010 | Vũ Thành Công | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-012 | Bùi Hải Đăng | DEV8-018 | Huỳnh Quốc Huy | 2026-01-01 | (hiện tại) | Xây dựng bài diễn tập lỗi bù trừ cho nhóm tích hợp. |  |
| DEV8-012 | Bùi Hải Đăng | DEV8-041 | Lê Hữu Toàn | 2026-01-01 | (hiện tại) | Luyện trình bày lựa chọn kỹ thuật trong buổi bàn giao. |  |
| DEV8-012 | Bùi Hải Đăng | DEV8-056 | Võ Quỳnh Mai | 2026-10-05 | (hiện tại) | Luyện trình bày lựa chọn kỹ thuật trong buổi bàn giao. |  |
| DEV8-013 | Ngô Thanh Tùng | DEV8-024 | Đoàn Hữu Nghĩa | 2026-01-01 | (hiện tại) | Review cách thiết kế biểu mẫu để tái sử dụng giữa các nhóm. |  |
| DEV8-013 | Ngô Thanh Tùng | DEV8-033 | Hà Ngọc Anh | 2026-01-01 | (hiện tại) | Chia nhỏ công việc UI và tự kiểm tra trạng thái lỗi trước khi giao. |  |
| DEV8-013 | Ngô Thanh Tùng | DEV8-057 | Phạm Đăng Khoa | 2026-10-19 | (hiện tại) | Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm thu. |  |
| DEV8-014 | Mai Thùy Dương | DEV8-025 | Nguyễn Trà My | 2026-01-01 | (hiện tại) | Chuyển điều kiện phê duyệt thành kịch bản kiểm thử. |  |
| DEV8-014 | Mai Thùy Dương | DEV8-043 | Vương Anh Khoa | 2026-01-01 | 2026-07-01 | Rà soát kết quả staging và ghi lại bước khôi phục. | Bàn giao lộ trình hoặc kết thúc đợt hướng dẫn. |
| DEV8-015 | Lý Gia Phúc | DEV8-027 | Võ Nhật Vy | 2026-01-01 | (hiện tại) | Phân loại lỗi giao diện và lỗi đồng bộ trong báo cáo kiểm thử. |  |
| DEV8-015 | Lý Gia Phúc | DEV8-044 | Dương Thanh Trúc | 2026-01-01 | 2026-10-01 | Chuẩn bị walkthrough cho phần việc đầu tiên phụ trách. | Bàn giao lộ trình hoặc kết thúc đợt hướng dẫn. |
| DEV8-015 | Lý Gia Phúc | DEV8-059 | Đỗ Hải Yến | 2026-12-07 | (hiện tại) | Chuẩn bị walkthrough cho phần việc đầu tiên phụ trách. |  |
| DEV8-016 | Võ Đình Khôi | DEV8-028 | Đặng Gia Hân | 2026-01-01 | 2026-08-15 | Viết kịch bản giám sát độ trễ. | Bàn giao lộ trình hoặc kết thúc đợt hướng dẫn. |
| DEV8-016 | Võ Đình Khôi | DEV8-030 | Phan Đức Long | 2026-01-01 | (hiện tại) | Diễn tập truy vết lỗi cấu hình trong môi trường staging. |  |
| DEV8-016 | Võ Đình Khôi | DEV8-045 | Lê Phương Thảo | 2026-04-08 | (hiện tại) | Chuẩn hóa bước tái hiện lỗi trước khi đưa vào sprint. |  |
| DEV8-016 | Võ Đình Khôi | DEV8-055 | Trần Ánh Dương | 2026-09-21 | (hiện tại) | Chuẩn hóa bước tái hiện lỗi trước khi đưa vào sprint. |  |
| DEV8-017 | Đinh Bảo Linh | DEV8-028 | Đặng Gia Hân | 2026-08-15 | (hiện tại) | Chuyển sang theo dõi chất lượng dữ liệu và chuẩn bị kịch bản phát lại. |  |
| DEV8-017 | Đinh Bảo Linh | DEV8-029 | Lương Khánh Duy | 2026-01-01 | (hiện tại) | Kiểm tra dữ liệu hoàn tiền trước khi bàn giao mỗi sprint. |  |
| DEV8-017 | Đinh Bảo Linh | DEV8-046 | Phan Gia Huy | 2026-04-20 | (hiện tại) | Luyện trình bày lựa chọn kỹ thuật trong buổi bàn giao. |  |
| DEV8-018 | Huỳnh Quốc Huy | DEV8-005 | Nguyễn Đức Anh | 2026-01-01 | (hiện tại) | Trao đổi cách kiểm soát việc cắt chuyển và phương án quay lui. |  |
| DEV8-018 | Huỳnh Quốc Huy | DEV8-019 | Phạm Yến Nhi | 2026-01-01 | (hiện tại) | Đối chiếu nghiệp vụ ký số với nhật ký thay đổi. |  |
| DEV8-018 | Huỳnh Quốc Huy | DEV8-026 | Cao Hồng Phúc | 2026-01-01 | (hiện tại) | Đọc log và truy dấu giao dịch theo mã tương quan. |  |
| DEV8-018 | Huỳnh Quốc Huy | DEV8-032 | Trương Xuân Vinh | 2026-01-01 | (hiện tại) | Diễn tập phục hồi khi giao dịch bị gửi lại. |  |
| DEV8-018 | Huỳnh Quốc Huy | DEV8-047 | Ngô Đức Thiện | 2026-05-04 | (hiện tại) | Đối chiếu bộ dữ liệu kiểm thử với tiêu chí nghiệm thu. |  |
| DEV8-019 | Phạm Yến Nhi | DEV8-006 | Đỗ Quỳnh Trang | 2026-01-01 | (hiện tại) | Rà soát cách thống nhất phạm vi nghiệm thu với khách hàng. |  |
| DEV8-019 | Phạm Yến Nhi | DEV8-011 | Hoàng Tuấn Kiệt | 2026-01-01 | (hiện tại) | Rà soát điểm bàn giao phụ trách và cách theo dõi rủi ro theo sprint. |  |
| DEV8-019 | Phạm Yến Nhi | DEV8-031 | Nguyễn Mỹ Duyên | 2026-01-01 | (hiện tại) | Đối chiếu điều kiện SLA với các mốc chuyển trạng thái. |  |

*51 dòng.*

## 6. Kỳ đánh giá

| Kỳ | Trạng thái | Quan sát từ | đến | Nộp từ | đến  | Công bố lúc | Đủ ĐK | Loại trừ | Phiếu | Kết quả |
|---|---|---|---|---|---|---|---|---|---|---|
| DEV8 · Q1/2026 | Closed | 2026-01-01 | 2026-04-01 | 2026-04-01 | 2026-04-13 | 2026-04-14 03:00:00 | 40 | 0 | 146 | 40 |
| DEV8 · Q2/2026 | Closed | 2026-04-01 | 2026-07-01 | 2026-07-01 | 2026-07-13 | 2026-07-14 03:00:00 | 44 | 1 | 165 | 44 |
| DEV8 · Q3/2026 | Closed | 2026-07-01 | 2026-10-01 | 2026-10-01 | 2026-10-13 | 2026-10-14 03:00:00 | 48 | 2 | 197 | 48 |
| DEV8 · Q4/2026 | Draft | 2026-10-01 | 2027-01-01 | 2027-01-01 | 2027-01-13 | CHƯA CÓ | 52 | 1 | 0 | 0 |

*4 dòng.*

## 6b. Người bị loại trừ khỏi kỳ

| Kỳ | Code | Nhân sự | Lý do |
|---|---|---|---|
| DEV8 · Q2/2026 | DEV8-049 | Hoàng Minh Tâm | Thời gian làm việc trong kỳ quan sát (16 ngày) dưới ngưỡng tối thiểu 30 ngày |
| DEV8 · Q3/2026 | DEV8-054 | Nguyễn Hữu Tín | Thời gian làm việc trong kỳ quan sát (17 ngày) dưới ngưỡng tối thiểu 30 ngày |
| DEV8 · Q3/2026 | DEV8-055 | Trần Ánh Dương | Thời gian làm việc trong kỳ quan sát (10 ngày) dưới ngưỡng tối thiểu 30 ngày |
| DEV8 · Q4/2026 | DEV8-059 | Đỗ Hải Yến | Thời gian làm việc trong kỳ quan sát (25 ngày) dưới ngưỡng tối thiểu 30 ngày |

*4 dòng.*

## 6c. Phiếu đánh giá theo kỳ, nguồn và trạng thái

| Kỳ | Nguồn | Trạng thái | Số phiếu |
|---|---|---|---|
| DEV8 · Q1/2026 | Head | Submitted | 5 |
| DEV8 · Q1/2026 | Mentor | Submitted | 38 |
| DEV8 · Q1/2026 | PM | Submitted | 34 |
| DEV8 · Q1/2026 | Self | Expired | 7 |
| DEV8 · Q1/2026 | Self | Submitted | 33 |
| DEV8 · Q1/2026 | TL | Submitted | 29 |
| DEV8 · Q2/2026 | Head | Submitted | 6 |
| DEV8 · Q2/2026 | Mentor | Submitted | 41 |
| DEV8 · Q2/2026 | PM | Submitted | 40 |
| DEV8 · Q2/2026 | Self | Expired | 8 |
| DEV8 · Q2/2026 | Self | Submitted | 36 |
| DEV8 · Q2/2026 | TL | Submitted | 34 |
| DEV8 · Q3/2026 | Head | Submitted | 7 |
| DEV8 · Q3/2026 | Mentor | Expired | 1 |
| DEV8 · Q3/2026 | Mentor | Submitted | 44 |
| DEV8 · Q3/2026 | PM | Submitted | 49 |
| DEV8 · Q3/2026 | Self | Expired | 8 |
| DEV8 · Q3/2026 | Self | Submitted | 40 |
| DEV8 · Q3/2026 | TL | Submitted | 48 |

*19 dòng.*

## 7. Kết quả đánh giá từng người, từng kỳ

| Kỳ | Code | Nhân sự | Cấp | Trạng thái | Hiệu suất | Tiềm năng | Ô 9-Box | Nhận xét tổng hợp |
|---|---|---|---|---|---|---|---|---|
| DEV8 · Q1/2026 | DEV8-005 | Nguyễn Đức Anh | Senior | Approved | 3.90 | 2.95 | 6 | Nguyễn Đức Anh · Q1 · kế hoạch khóa sổ ERP. Trong kỳ, đã chốt với kế toán thứ tự nghiệm thu và đầu mối hỗ trợ. Việc tiếp theo là làm rõ quyề |
| DEV8 · Q1/2026 | DEV8-006 | Đỗ Quỳnh Trang | Senior | Approved | 3.35 | 3.00 | 5 | Đỗ Quỳnh Trang · Q1 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điề |
| DEV8 · Q1/2026 | DEV8-007 | Phan Tuấn Vũ | Senior | Approved | 2.80 | 2.90 | 5 | Phan Tuấn Vũ · Q1 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điều  |
| DEV8 · Q1/2026 | DEV8-008 | Đặng Ngọc Hà | Senior | Approved | 3.00 | 3.15 | 5 | Đặng Ngọc Hà · Q1 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điều  |
| DEV8 · Q1/2026 | DEV8-009 | Trịnh Việt Khang | Senior | Approved | 2.95 | 3.00 | 5 | Trịnh Việt Khang · Q1 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước đ |
| DEV8 · Q1/2026 | DEV8-010 | Vũ Thành Công | Lead | Approved | 3.35 | 2.95 | 5 | Vũ Thành Công · Q1 · đợt tách quyền duyệt ERP. Trong kỳ, đã tách phần review kỹ thuật khỏi kiểm thử nghiệp vụ. Việc tiếp theo là giao dần qu |
| DEV8 · Q1/2026 | DEV8-011 | Hoàng Tuấn Kiệt | Lead | Approved | 2.80 | 3.00 | 5 | Hoàng Tuấn Kiệt · Q1 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho  |
| DEV8 · Q1/2026 | DEV8-012 | Bùi Hải Đăng | Lead | Approved | 3.99 | 3.90 | 9 | Bùi Hải Đăng · Q1 · dịch vụ tích hợp giao dịch. Trong kỳ, đã phân tách retry khỏi luồng đối soát. Việc tiếp theo là thống nhất SLA giữa nhóm |
| DEV8 · Q1/2026 | DEV8-013 | Ngô Thanh Tùng | Lead | Approved | 2.95 | 3.15 | 5 | Ngô Thanh Tùng · Q1 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho b |
| DEV8 · Q1/2026 | DEV8-014 | Mai Thùy Dương | Lead | Approved | 2.90 | 3.00 | 5 | Mai Thùy Dương · Q1 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu |
| DEV8 · Q1/2026 | DEV8-015 | Lý Gia Phúc | Senior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Lý Gia Phúc · Q1 · xử lý lỗi tích hợp. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là bổ sung ca kiểm thử cho dữ liệu đầu vào không đầy đủ. |
| DEV8 · Q1/2026 | DEV8-016 | Võ Đình Khôi | Senior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Võ Đình Khôi · Q1 · quy trình triển khai staging. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là diễn tập khôi phục cấu hình khi triển khai |
| DEV8 · Q1/2026 | DEV8-017 | Đinh Bảo Linh | Senior | Approved | 2.98 | 2.90 | 5 | Đinh Bảo Linh · Q1 · theo dõi batch tích hợp. Trong kỳ, đã phân loại các bản ghi thiếu khóa đối chiếu. Việc tiếp theo là thêm hẹn giờ cảnh b |
| DEV8 · Q1/2026 | DEV8-018 | Huỳnh Quốc Huy | Senior | Approved | 3.93 | 3.15 | 6 | Huỳnh Quốc Huy · Q1 · pipeline đối soát. Trong kỳ, đã khoanh vùng lỗi dữ liệu trước ca vận hành. Việc tiếp theo là viết hướng dẫn xử lý bản  |
| DEV8 · Q1/2026 | DEV8-019 | Phạm Yến Nhi | Senior | Approved | 3.13 | 3.00 | 5 | Phạm Yến Nhi · Q1 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước  |
| DEV8 · Q1/2026 | DEV8-020 | Đào Mạnh Duy | Senior | Approved | 3.08 | 2.95 | 5 | Đào Mạnh Duy · Q1 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q1/2026 | DEV8-021 | Trần Quang Minh | Middle | Approved | 2.90 | 4.00 | 8 | Trần Quang Minh · Q1 · mô-đun phân quyền ERP. Trong kỳ, đã chia việc review theo từng quyết định kỹ thuật. Việc tiếp theo là giao lại phần k |
| DEV8 · Q1/2026 | DEV8-022 | Nguyễn Hoài An | Junior | Approved | 2.00 | 2.00 | 1 | Nguyễn Hoài An · Q1 · API đối soát chi phí. Trong kỳ, đã thêm kiểm thử cho chứng từ bị khóa và tự xử lý lỗi validation. Việc tiếp theo là ph |
| DEV8 · Q1/2026 | DEV8-023 | Lê Thị Hương | Middle | Approved | 3.81 | 3.00 | 6 | Lê Thị Hương · Q1 · đối soát UAT giữa ERP và Banking. Trong kỳ, đã tách sai lệch dữ liệu nguồn khỏi lỗi phân quyền. Việc tiếp theo là chốt b |
| DEV8 · Q1/2026 | DEV8-024 | Đoàn Hữu Nghĩa | Junior | Approved | 3.13 | 3.00 | 5 | Đoàn Hữu Nghĩa · Q1 · màn hình duyệt chi. Trong kỳ, đã xử lý lỗi giữ dữ liệu khi chuyển tab. Việc tiếp theo là ghi lại quy ước hiển thị lỗi  |
| DEV8 · Q1/2026 | DEV8-025 | Nguyễn Trà My | Middle | Approved | 3.08 | 2.95 | 5 | Nguyễn Trà My · Q1 · luồng ký hợp đồng. Trong kỳ, đã phát hiện thiếu nhánh ủy quyền khi người ký vắng. Việc tiếp theo là bổ sung sơ đồ dữ li |
| DEV8 · Q1/2026 | DEV8-026 | Cao Hồng Phúc | Middle | Approved | 2.90 | 3.00 | 5 | Cao Hồng Phúc · Q1 · truy vết giao dịch liên ngân hàng. Trong kỳ, đã gắn mã tương quan vào các bước đối soát. Việc tiếp theo là thử lại kịch |
| DEV8 · Q1/2026 | DEV8-027 | Võ Nhật Vy | Junior | Approved | 2.98 | 2.90 | 5 | Võ Nhật Vy · Q1 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu cho |
| DEV8 · Q1/2026 | DEV8-028 | Đặng Gia Hân | Junior | Approved | 2.93 | 4.15 | 8 | Đặng Gia Hân · Q1 · giám sát hàng đợi giao dịch. Trong kỳ, đã phân biệt được lỗi timeout và tải tăng đột biến. Việc tiếp theo là chuẩn hóa c |
| DEV8 · Q1/2026 | DEV8-029 | Lương Khánh Duy | Middle | Approved | 4.13 | 3.00 | 6 | Lương Khánh Duy · Q1 · chuyển từ ERP sang luồng hoàn tiền. Trong kỳ, cần hỗ trợ khi đối chiếu trạng thái hoàn tiền từng phần. Việc tiếp theo |
| DEV8 · Q1/2026 | DEV8-030 | Phan Đức Long | Junior | Approved | 3.08 | 2.95 | 5 | Phan Đức Long · Q1 · trực staging và thời gian bench. Trong kỳ, đã hỗ trợ cấu hình lúc quay lại nhưng thời gian phân bổ quý này còn ngắn. Vi |
| DEV8 · Q1/2026 | DEV8-031 | Nguyễn Mỹ Duyên | Middle | Approved | 2.90 | 3.00 | 5 | Nguyễn Mỹ Duyên · Q1 · kiểm thử chuyển trạng thái SLA. Trong kỳ, đã phát hiện ticket chuyển sai hàng đợi khi đổi mức ưu tiên. Việc tiếp theo |
| DEV8 · Q1/2026 | DEV8-032 | Trương Xuân Vinh | Senior | Approved | 3.98 | 2.90 | 6 | Trương Xuân Vinh · Q1 · khôi phục giao dịch gửi lại. Trong kỳ, đã dẫn buổi diễn tập mất kết nối và thống nhất đường lui với hai nhóm. Việc t |
| DEV8 · Q1/2026 | DEV8-033 | Hà Ngọc Anh | Junior | Approved | 2.00 | 4.00 | 7 | Hà Ngọc Anh · Q1 · màn hình danh sách ticket. Trong kỳ, còn bỏ sót trạng thái lỗi, nhưng đã tự tìm được hướng tách thành phần UI. Việc tiếp  |
| DEV8 · Q1/2026 | DEV8-034 | Lâm Bích Ngọc | Middle | Approved | 3.13 | 3.00 | 5 | Lâm Bích Ngọc · Q1 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước |
| DEV8 · Q1/2026 | DEV8-035 | Đinh Quang Hòa | Middle | Approved | 3.08 | 2.95 | 5 | Đinh Quang Hòa · Q1 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho d |
| DEV8 · Q1/2026 | DEV8-036 | Hồ Kim Chi | Senior | Approved | 3.90 | 2.00 | 3 | Hồ Kim Chi · Q1 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu cho |
| DEV8 · Q1/2026 | DEV8-037 | Nguyễn Chí Thành | Middle | Approved | 2.98 | 3.90 | 8 | Nguyễn Chí Thành · Q1 · quy trình triển khai staging. Trong kỳ, đã rút ngắn phần kiểm tra thủ công trước khi bàn giao. Việc tiếp theo là diễ |
| DEV8 · Q1/2026 | DEV8-038 | Phạm Lê Phương | Middle | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Phạm Lê Phương · Q1 · luồng nhập liệu. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là bổ sung kiểm tra bàn phím cho biểu mẫu chính. |
| DEV8 · Q1/2026 | DEV8-039 | Bùi Minh Đức | Junior | Approved | 2.13 | 2.00 | 1 | Bùi Minh Đức · Q1 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q1/2026 | DEV8-040 | Trần Tú Uyên | Junior | Approved | 3.08 | 2.95 | 5 | Trần Tú Uyên · Q1 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước  |
| DEV8 · Q1/2026 | DEV8-041 | Lê Hữu Toàn | Senior | Approved | 3.90 | 3.00 | 6 | Lê Hữu Toàn · Q1 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ l |
| DEV8 · Q1/2026 | DEV8-042 | Nguyễn Tường Vi | Junior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Nguyễn Tường Vi · Q1 · kiểm thử hồi quy. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là thêm bộ dữ liệu cho trường hợp sửa và gửi lại. |
| DEV8 · Q1/2026 | DEV8-043 | Vương Anh Khoa | Middle | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Vương Anh Khoa · Q1 · xử lý lỗi tích hợp. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là bổ sung ca kiểm thử cho dữ liệu đầu vào không đầy  |
| DEV8 · Q1/2026 | DEV8-044 | Dương Thanh Trúc | Junior | Approved | 3.13 | 3.00 | 5 | Dương Thanh Trúc · Q1 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho |
| DEV8 · Q2/2026 | DEV8-005 | Nguyễn Đức Anh | Senior | Approved | 4.35 | 3.00 | 6 | Nguyễn Đức Anh · Q2 · kế hoạch khóa sổ ERP. Trong kỳ, đã chốt với kế toán thứ tự nghiệm thu và đầu mối hỗ trợ. Việc tiếp theo là làm rõ quyề |
| DEV8 · Q2/2026 | DEV8-006 | Đỗ Quỳnh Trang | Senior | Approved | 2.80 | 2.90 | 5 | Đỗ Quỳnh Trang · Q2 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điề |
| DEV8 · Q2/2026 | DEV8-007 | Phan Tuấn Vũ | Senior | Approved | 3.00 | 3.15 | 5 | Phan Tuấn Vũ · Q2 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điều  |
| DEV8 · Q2/2026 | DEV8-008 | Đặng Ngọc Hà | Senior | Approved | 2.95 | 3.00 | 5 | Đặng Ngọc Hà · Q2 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điều  |
| DEV8 · Q2/2026 | DEV8-009 | Trịnh Việt Khang | Senior | Approved | 2.90 | 2.95 | 5 | Trịnh Việt Khang · Q2 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước đ |
| DEV8 · Q2/2026 | DEV8-010 | Vũ Thành Công | Lead | Approved | 2.80 | 3.00 | 5 | Vũ Thành Công · Q2 · đợt tách quyền duyệt ERP. Trong kỳ, đã tách phần review kỹ thuật khỏi kiểm thử nghiệp vụ. Việc tiếp theo là giao dần qu |
| DEV8 · Q2/2026 | DEV8-011 | Hoàng Tuấn Kiệt | Lead | Approved | 3.00 | 2.90 | 5 | Hoàng Tuấn Kiệt · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho  |
| DEV8 · Q2/2026 | DEV8-012 | Bùi Hải Đăng | Lead | Approved | 3.94 | 4.15 | 9 | Bùi Hải Đăng · Q2 · dịch vụ tích hợp giao dịch. Trong kỳ, đã phân tách retry khỏi luồng đối soát. Việc tiếp theo là thống nhất SLA giữa nhóm |
| DEV8 · Q2/2026 | DEV8-013 | Ngô Thanh Tùng | Lead | Approved | 2.90 | 3.00 | 5 | Ngô Thanh Tùng · Q2 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho b |
| DEV8 · Q2/2026 | DEV8-014 | Mai Thùy Dương | Lead | Approved | 3.35 | 2.95 | 5 | Mai Thùy Dương · Q2 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu |
| DEV8 · Q2/2026 | DEV8-015 | Lý Gia Phúc | Senior | Approved | 2.80 | 3.00 | 5 | Lý Gia Phúc · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ l |
| DEV8 · Q2/2026 | DEV8-016 | Võ Đình Khôi | Senior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Võ Đình Khôi · Q2 · quy trình triển khai staging. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là diễn tập khôi phục cấu hình khi triển khai |
| DEV8 · Q2/2026 | DEV8-017 | Đinh Bảo Linh | Senior | Approved | 2.93 | 3.15 | 5 | Đinh Bảo Linh · Q2 · theo dõi batch tích hợp. Trong kỳ, đã phân loại các bản ghi thiếu khóa đối chiếu. Việc tiếp theo là thêm hẹn giờ cảnh b |
| DEV8 · Q2/2026 | DEV8-018 | Huỳnh Quốc Huy | Senior | Approved | 4.13 | 3.00 | 6 | Huỳnh Quốc Huy · Q2 · pipeline đối soát. Trong kỳ, đã khoanh vùng lỗi dữ liệu trước ca vận hành. Việc tiếp theo là viết hướng dẫn xử lý bản  |
| DEV8 · Q2/2026 | DEV8-019 | Phạm Yến Nhi | Senior | Approved | 3.08 | 2.95 | 5 | Phạm Yến Nhi · Q2 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước  |
| DEV8 · Q2/2026 | DEV8-020 | Đào Mạnh Duy | Senior | Approved | 2.90 | 3.00 | 5 | Đào Mạnh Duy · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q2/2026 | DEV8-021 | Trần Quang Minh | Middle | Approved | 2.98 | 3.90 | 8 | Trần Quang Minh · Q2 · mô-đun phân quyền ERP. Trong kỳ, đã chia việc review theo từng quyết định kỹ thuật. Việc tiếp theo là giao lại phần k |
| DEV8 · Q2/2026 | DEV8-022 | Nguyễn Hoài An | Junior | Approved | 3.00 | 3.00 | 5 | Nguyễn Hoài An · Q2 · API đối soát chi phí. Trong kỳ, đã thêm kiểm thử cho chứng từ bị khóa và tự xử lý lỗi validation. Việc tiếp theo là ph |
| DEV8 · Q2/2026 | DEV8-023 | Lê Thị Hương | Middle | Approved | 3.80 | 3.00 | 6 | Lê Thị Hương · Q2 · đối soát UAT giữa ERP và Banking. Trong kỳ, đã tách sai lệch dữ liệu nguồn khỏi lỗi phân quyền. Việc tiếp theo là chốt b |
| DEV8 · Q2/2026 | DEV8-024 | Đoàn Hữu Nghĩa | Junior | Approved | 3.08 | 2.95 | 5 | Đoàn Hữu Nghĩa · Q2 · màn hình duyệt chi. Trong kỳ, đã xử lý lỗi giữ dữ liệu khi chuyển tab. Việc tiếp theo là ghi lại quy ước hiển thị lỗi  |
| DEV8 · Q2/2026 | DEV8-025 | Nguyễn Trà My | Middle | Approved | 2.90 | 3.00 | 5 | Nguyễn Trà My · Q2 · luồng ký hợp đồng. Trong kỳ, đã phát hiện thiếu nhánh ủy quyền khi người ký vắng. Việc tiếp theo là bổ sung sơ đồ dữ li |
| DEV8 · Q2/2026 | DEV8-026 | Cao Hồng Phúc | Middle | Approved | 2.98 | 2.90 | 5 | Cao Hồng Phúc · Q2 · truy vết giao dịch liên ngân hàng. Trong kỳ, đã gắn mã tương quan vào các bước đối soát. Việc tiếp theo là thử lại kịch |
| DEV8 · Q2/2026 | DEV8-027 | Võ Nhật Vy | Junior | Approved | 2.93 | 3.15 | 5 | Võ Nhật Vy · Q2 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu cho |
| DEV8 · Q2/2026 | DEV8-028 | Đặng Gia Hân | Junior | Approved | 3.13 | 4.00 | 8 | Đặng Gia Hân · Q2 · giám sát hàng đợi giao dịch. Trong kỳ, đã phân biệt được lỗi timeout và tải tăng đột biến. Việc tiếp theo là chuẩn hóa c |
| DEV8 · Q2/2026 | DEV8-029 | Lương Khánh Duy | Middle | Approved | 3.08 | 2.95 | 5 | Lương Khánh Duy · Q2 · chuyển từ ERP sang luồng hoàn tiền. Trong kỳ, cần hỗ trợ khi đối chiếu trạng thái hoàn tiền từng phần. Việc tiếp theo |
| DEV8 · Q2/2026 | DEV8-030 | Phan Đức Long | Junior | Approved | 2.90 | 3.00 | 5 | Phan Đức Long · Q2 · trực staging và thời gian bench. Trong kỳ, đã hỗ trợ cấu hình lúc quay lại nhưng thời gian phân bổ quý này còn ngắn. Vi |
| DEV8 · Q2/2026 | DEV8-031 | Nguyễn Mỹ Duyên | Middle | Approved | 2.98 | 2.90 | 5 | Nguyễn Mỹ Duyên · Q2 · kiểm thử chuyển trạng thái SLA. Trong kỳ, đã phát hiện ticket chuyển sai hàng đợi khi đổi mức ưu tiên. Việc tiếp theo |
| DEV8 · Q2/2026 | DEV8-032 | Trương Xuân Vinh | Senior | Approved | 3.93 | 3.15 | 6 | Trương Xuân Vinh · Q2 · khôi phục giao dịch gửi lại. Trong kỳ, đã dẫn buổi diễn tập mất kết nối và thống nhất đường lui với hai nhóm. Việc t |
| DEV8 · Q2/2026 | DEV8-033 | Hà Ngọc Anh | Junior | Approved | 2.00 | 4.00 | 7 | Hà Ngọc Anh · Q2 · màn hình danh sách ticket. Trong kỳ, còn bỏ sót trạng thái lỗi, nhưng đã tự tìm được hướng tách thành phần UI. Việc tiếp  |
| DEV8 · Q2/2026 | DEV8-034 | Lâm Bích Ngọc | Middle | Approved | 3.08 | 2.95 | 5 | Lâm Bích Ngọc · Q2 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước |
| DEV8 · Q2/2026 | DEV8-035 | Đinh Quang Hòa | Middle | Approved | 2.90 | 3.00 | 5 | Đinh Quang Hòa · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho d |
| DEV8 · Q2/2026 | DEV8-036 | Hồ Kim Chi | Senior | Approved | 3.98 | 1.90 | 3 | Hồ Kim Chi · Q2 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu cho |
| DEV8 · Q2/2026 | DEV8-037 | Nguyễn Chí Thành | Middle | Approved | 2.93 | 4.15 | 8 | Nguyễn Chí Thành · Q2 · quy trình triển khai staging. Trong kỳ, đã rút ngắn phần kiểm tra thủ công trước khi bàn giao. Việc tiếp theo là diễ |
| DEV8 · Q2/2026 | DEV8-038 | Phạm Lê Phương | Middle | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Phạm Lê Phương · Q2 · luồng nhập liệu. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là bổ sung kiểm tra bàn phím cho biểu mẫu chính. |
| DEV8 · Q2/2026 | DEV8-039 | Bùi Minh Đức | Junior | Approved | 2.08 | 1.95 | 1 | Bùi Minh Đức · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q2/2026 | DEV8-040 | Trần Tú Uyên | Junior | Approved | 2.90 | 3.00 | 5 | Trần Tú Uyên · Q2 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước  |
| DEV8 · Q2/2026 | DEV8-041 | Lê Hữu Toàn | Senior | Approved | 3.98 | 2.90 | 6 | Lê Hữu Toàn · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ l |
| DEV8 · Q2/2026 | DEV8-042 | Nguyễn Tường Vi | Junior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Nguyễn Tường Vi · Q2 · kiểm thử hồi quy. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là thêm bộ dữ liệu cho trường hợp sửa và gửi lại. |
| DEV8 · Q2/2026 | DEV8-043 | Vương Anh Khoa | Middle | Approved | 3.13 | 3.00 | 5 | Vương Anh Khoa · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho d |
| DEV8 · Q2/2026 | DEV8-044 | Dương Thanh Trúc | Junior | Approved | 3.08 | 2.95 | 5 | Dương Thanh Trúc · Q2 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho |
| DEV8 · Q2/2026 | DEV8-045 | Lê Phương Thảo | Fresher | Approved | 2.90 | 4.00 | 8 | Lê Phương Thảo · Q2 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho b |
| DEV8 · Q2/2026 | DEV8-046 | Phan Gia Huy | Fresher | Approved | 1.98 | 1.90 | 1 | Phan Gia Huy · Q2 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q2/2026 | DEV8-047 | Ngô Đức Thiện | Middle | Approved | 2.93 | 3.15 | 5 | Ngô Đức Thiện · Q2 · quy trình triển khai staging. Trong kỳ, đã rút ngắn phần kiểm tra thủ công trước khi bàn giao. Việc tiếp theo là diễn t |
| DEV8 · Q2/2026 | DEV8-048 | Trần Thu Giang | Junior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Trần Thu Giang · Q2 · kiểm thử hồi quy. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là thêm bộ dữ liệu cho trường hợp sửa và gửi lại. |
| DEV8 · Q3/2026 | DEV8-005 | Nguyễn Đức Anh | Senior | Approved | 3.80 | 4.10 | 9 | Nguyễn Đức Anh · Q3 · kế hoạch khóa sổ ERP. Trong kỳ, đã chốt với kế toán thứ tự nghiệm thu và đầu mối hỗ trợ. Việc tiếp theo là làm rõ quyề |
| DEV8 · Q3/2026 | DEV8-006 | Đỗ Quỳnh Trang | Senior | Approved | 3.00 | 3.15 | 5 | Đỗ Quỳnh Trang · Q3 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điề |
| DEV8 · Q3/2026 | DEV8-007 | Phan Tuấn Vũ | Senior | Approved | 2.95 | 3.00 | 5 | Phan Tuấn Vũ · Q3 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điều  |
| DEV8 · Q3/2026 | DEV8-008 | Đặng Ngọc Hà | Senior | Approved | 2.90 | 2.95 | 5 | Đặng Ngọc Hà · Q3 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước điều  |
| DEV8 · Q3/2026 | DEV8-009 | Trịnh Việt Khang | Senior | Approved | 3.35 | 3.00 | 5 | Trịnh Việt Khang · Q3 · kế hoạch bàn giao. Trong kỳ, đã theo dõi phụ thuộc giữa các nhóm theo mốc nghiệm thu. Việc tiếp theo là chốt trước đ |
| DEV8 · Q3/2026 | DEV8-010 | Vũ Thành Công | Lead | Approved | 2.99 | 2.90 | 5 | Vũ Thành Công · Q3 · đợt tách quyền duyệt ERP. Trong kỳ, đã tách phần review kỹ thuật khỏi kiểm thử nghiệp vụ. Việc tiếp theo là giao dần qu |
| DEV8 · Q3/2026 | DEV8-011 | Hoàng Tuấn Kiệt | Lead | Approved | 2.95 | 3.15 | 5 | Hoàng Tuấn Kiệt · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho  |
| DEV8 · Q3/2026 | DEV8-012 | Bùi Hải Đăng | Lead | Approved | 3.98 | 4.00 | 9 | Bùi Hải Đăng · Q3 · dịch vụ tích hợp giao dịch. Trong kỳ, đã phân tách retry khỏi luồng đối soát. Việc tiếp theo là thống nhất SLA giữa nhóm |
| DEV8 · Q3/2026 | DEV8-013 | Ngô Thanh Tùng | Lead | Approved | 3.35 | 2.95 | 5 | Ngô Thanh Tùng · Q3 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho b |
| DEV8 · Q3/2026 | DEV8-014 | Mai Thùy Dương | Lead | Approved | 2.80 | 3.00 | 5 | Mai Thùy Dương · Q3 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu |
| DEV8 · Q3/2026 | DEV8-015 | Lý Gia Phúc | Senior | Approved | 3.00 | 2.90 | 5 | Lý Gia Phúc · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ l |
| DEV8 · Q3/2026 | DEV8-016 | Võ Đình Khôi | Senior | Approved | 2.95 | 3.15 | 5 | Võ Đình Khôi · Q3 · quy trình triển khai staging. Trong kỳ, đã rút ngắn phần kiểm tra thủ công trước khi bàn giao. Việc tiếp theo là diễn tậ |
| DEV8 · Q3/2026 | DEV8-017 | Đinh Bảo Linh | Senior | Approved | 3.13 | 3.00 | 5 | Đinh Bảo Linh · Q3 · theo dõi batch tích hợp. Trong kỳ, đã phân loại các bản ghi thiếu khóa đối chiếu. Việc tiếp theo là thêm hẹn giờ cảnh b |
| DEV8 · Q3/2026 | DEV8-018 | Huỳnh Quốc Huy | Senior | Approved | 4.08 | 2.95 | 6 | Huỳnh Quốc Huy · Q3 · pipeline đối soát. Trong kỳ, đã khoanh vùng lỗi dữ liệu trước ca vận hành. Việc tiếp theo là viết hướng dẫn xử lý bản  |
| DEV8 · Q3/2026 | DEV8-019 | Phạm Yến Nhi | Senior | Approved | 2.90 | 3.00 | 5 | Phạm Yến Nhi · Q3 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước  |
| DEV8 · Q3/2026 | DEV8-020 | Đào Mạnh Duy | Senior | Approved | 2.98 | 2.90 | 5 | Đào Mạnh Duy · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q3/2026 | DEV8-021 | Trần Quang Minh | Middle | Approved | 2.94 | 4.15 | 8 | Trần Quang Minh · Q3 · mô-đun phân quyền ERP. Trong kỳ, đã chia việc review theo từng quyết định kỹ thuật. Việc tiếp theo là giao lại phần k |
| DEV8 · Q3/2026 | DEV8-022 | Nguyễn Hoài An | Junior | Approved | 4.00 | 4.00 | 9 | Nguyễn Hoài An · Q3 · API đối soát chi phí. Trong kỳ, đã thêm kiểm thử cho chứng từ bị khóa và tự xử lý lỗi validation. Việc tiếp theo là ph |
| DEV8 · Q3/2026 | DEV8-023 | Lê Thị Hương | Middle | Approved | 3.60 | 3.00 | 5 | Lê Thị Hương · Q3 · đối soát UAT giữa ERP và Banking. Trong kỳ, đã tách sai lệch dữ liệu nguồn khỏi lỗi phân quyền. Việc tiếp theo là chốt b |
| DEV8 · Q3/2026 | DEV8-024 | Đoàn Hữu Nghĩa | Junior | Approved | 2.90 | 3.00 | 5 | Đoàn Hữu Nghĩa · Q3 · màn hình duyệt chi. Trong kỳ, đã xử lý lỗi giữ dữ liệu khi chuyển tab. Việc tiếp theo là ghi lại quy ước hiển thị lỗi  |
| DEV8 · Q3/2026 | DEV8-025 | Nguyễn Trà My | Middle | Approved | 2.98 | 2.90 | 5 | Nguyễn Trà My · Q3 · luồng ký hợp đồng. Trong kỳ, đã phát hiện thiếu nhánh ủy quyền khi người ký vắng. Việc tiếp theo là bổ sung sơ đồ dữ li |
| DEV8 · Q3/2026 | DEV8-026 | Cao Hồng Phúc | Middle | Approved | 2.93 | 3.15 | 5 | Cao Hồng Phúc · Q3 · truy vết giao dịch liên ngân hàng. Trong kỳ, đã gắn mã tương quan vào các bước đối soát. Việc tiếp theo là thử lại kịch |
| DEV8 · Q3/2026 | DEV8-027 | Võ Nhật Vy | Junior | Approved | 3.13 | 3.00 | 5 | Võ Nhật Vy · Q3 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu cho |
| DEV8 · Q3/2026 | DEV8-028 | Đặng Gia Hân | Junior | Approved | 3.08 | 3.95 | 8 | Đặng Gia Hân · Q3 · giám sát hàng đợi giao dịch. Trong kỳ, đã phân biệt được lỗi timeout và tải tăng đột biến. Việc tiếp theo là chuẩn hóa c |
| DEV8 · Q3/2026 | DEV8-029 | Lương Khánh Duy | Middle | Approved | 1.90 | 3.00 | 4 | Lương Khánh Duy · Q3 · chuyển từ ERP sang luồng hoàn tiền. Trong kỳ, cần hỗ trợ khi đối chiếu trạng thái hoàn tiền từng phần. Việc tiếp theo |
| DEV8 · Q3/2026 | DEV8-030 | Phan Đức Long | Junior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Phan Đức Long · Q3 · trực staging và thời gian bench. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là thực hành một ca trực có người hướng d |
| DEV8 · Q3/2026 | DEV8-031 | Nguyễn Mỹ Duyên | Middle | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Nguyễn Mỹ Duyên · Q3 · kiểm thử chuyển trạng thái SLA. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là bổ sung phần mentoring còn thiếu cho  |
| DEV8 · Q3/2026 | DEV8-032 | Trương Xuân Vinh | Senior | Approved | 4.13 | 4.10 | 9 | Trương Xuân Vinh · Q3 · khôi phục giao dịch gửi lại. Trong kỳ, đã dẫn buổi diễn tập mất kết nối và thống nhất đường lui với hai nhóm. Việc t |
| DEV8 · Q3/2026 | DEV8-033 | Hà Ngọc Anh | Junior | Approved | 2.00 | 4.00 | 7 | Hà Ngọc Anh · Q3 · màn hình danh sách ticket. Trong kỳ, còn bỏ sót trạng thái lỗi, nhưng đã tự tìm được hướng tách thành phần UI. Việc tiếp  |
| DEV8 · Q3/2026 | DEV8-034 | Lâm Bích Ngọc | Middle | Approved | 2.90 | 3.00 | 5 | Lâm Bích Ngọc · Q3 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước |
| DEV8 · Q3/2026 | DEV8-035 | Đinh Quang Hòa | Middle | Approved | 2.98 | 2.90 | 5 | Đinh Quang Hòa · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho d |
| DEV8 · Q3/2026 | DEV8-036 | Hồ Kim Chi | Senior | Approved | 3.93 | 2.15 | 3 | Hồ Kim Chi · Q3 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu cho |
| DEV8 · Q3/2026 | DEV8-037 | Nguyễn Chí Thành | Middle | Approved | 3.13 | 4.00 | 8 | Nguyễn Chí Thành · Q3 · quy trình triển khai staging. Trong kỳ, đã rút ngắn phần kiểm tra thủ công trước khi bàn giao. Việc tiếp theo là diễ |
| DEV8 · Q3/2026 | DEV8-038 | Phạm Lê Phương | Middle | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Phạm Lê Phương · Q3 · luồng nhập liệu. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là bổ sung kiểm tra bàn phím cho biểu mẫu chính. |
| DEV8 · Q3/2026 | DEV8-039 | Bùi Minh Đức | Junior | Approved | 1.90 | 2.00 | 1 | Bùi Minh Đức · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q3/2026 | DEV8-040 | Trần Tú Uyên | Junior | Approved | 2.98 | 2.90 | 5 | Trần Tú Uyên · Q3 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trước  |
| DEV8 · Q3/2026 | DEV8-041 | Lê Hữu Toàn | Senior | Approved | 3.93 | 3.15 | 6 | Lê Hữu Toàn · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ l |
| DEV8 · Q3/2026 | DEV8-042 | Nguyễn Tường Vi | Junior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Nguyễn Tường Vi · Q3 · kiểm thử hồi quy. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là thêm bộ dữ liệu cho trường hợp sửa và gửi lại. |
| DEV8 · Q3/2026 | DEV8-044 | Dương Thanh Trúc | Junior | Approved | 2.90 | 3.00 | 5 | Dương Thanh Trúc · Q3 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho |
| DEV8 · Q3/2026 | DEV8-045 | Lê Phương Thảo | Fresher | Approved | 2.98 | 3.90 | 8 | Lê Phương Thảo · Q3 · luồng nhập liệu. Trong kỳ, đã rà soát các trạng thái tải và gửi lại. Việc tiếp theo là bổ sung kiểm tra bàn phím cho b |
| DEV8 · Q3/2026 | DEV8-046 | Phan Gia Huy | Fresher | Approved | 1.93 | 2.15 | 1 | Phan Gia Huy · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q3/2026 | DEV8-047 | Ngô Đức Thiện | Middle | Approved | 3.13 | 3.00 | 5 | Ngô Đức Thiện · Q3 · quy trình triển khai staging. Trong kỳ, đã rút ngắn phần kiểm tra thủ công trước khi bàn giao. Việc tiếp theo là diễn t |
| DEV8 · Q3/2026 | DEV8-048 | Trần Thu Giang | Junior | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Trần Thu Giang · Q3 · kiểm thử hồi quy. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là thêm bộ dữ liệu cho trường hợp sửa và gửi lại. |
| DEV8 · Q3/2026 | DEV8-049 | Hoàng Minh Tâm | Junior | Approved | 2.90 | 3.00 | 5 | Hoàng Minh Tâm · Q3 · bàn giao yêu cầu. Trong kỳ, đã ghi ví dụ cụ thể cho các bước rẽ nhánh. Việc tiếp theo là chốt tiêu chí nghiệm thu trướ |
| DEV8 · Q3/2026 | DEV8-050 | Vũ Hà Phương | Junior | Approved | 2.98 | 2.90 | 5 | Vũ Hà Phương · Q3 · xử lý lỗi tích hợp. Trong kỳ, đã cô lập nhánh xử lý dữ liệu trước khi sửa. Việc tiếp theo là bổ sung ca kiểm thử cho dữ  |
| DEV8 · Q3/2026 | DEV8-051 | Tạ Trung Hiếu | Middle | Approved | 2.93 | 3.15 | 5 | Tạ Trung Hiếu · Q3 · theo dõi batch tích hợp. Trong kỳ, đã phân loại các bản ghi thiếu khóa đối chiếu. Việc tiếp theo là thêm hẹn giờ cảnh b |
| DEV8 · Q3/2026 | DEV8-052 | Huỳnh Lan Anh | Fresher | Approved | 3.13 | 3.00 | 5 | Huỳnh Lan Anh · Q3 · kiểm thử hồi quy. Trong kỳ, đã ghi lại điều kiện tái hiện theo phiên bản triển khai. Việc tiếp theo là thêm bộ dữ liệu  |
| DEV8 · Q3/2026 | DEV8-053 | Lê Bảo Khánh | Fresher | Approved | CHƯA CÓ | CHƯA CÓ | KHÔNG CÓ Ô | Lê Bảo Khánh · Q3 · luồng nhập liệu. Chưa đủ dữ liệu để xếp 9-Box. Việc tiếp theo là bổ sung kiểm tra bàn phím cho biểu mẫu chính. |

*132 dòng.*

## 8. Kế hoạch phát triển (IDP) và hạng mục

| Code | Nhân sự | Mentor | Kế hoạch | TT kế hoạch | Hạn | Loại NL | Năng lực | Mức | Hoạt động thực hành | Mục tiêu sinh ra |
|---|---|---|---|---|---|---|---|---|---|---|
| DEV8-005 | Nguyễn Đức Anh | Huỳnh Quốc Huy | Q1 · kế hoạch khóa sổ ERP | Draft | 2026-06-20 | Management | Quản lý rủi ro & kế hoạch cắt chuyển (cutover) | Developing → Proficient | Thực hành kế hoạch khóa sổ ERP | CHƯA CÓ (chưa kích hoạt) |
| DEV8-005 | Nguyễn Đức Anh | Huỳnh Quốc Huy | Q3 · kế hoạch khóa sổ ERP | Completed | 2026-12-20 | Management | Quản lý rủi ro & kế hoạch cắt chuyển (cutover) | Developing → Proficient | Thực hành kế hoạch khóa sổ ERP | Completed 100% |
| DEV8-006 | Đỗ Quỳnh Trang | Phạm Yến Nhi | Q2 · kế hoạch bàn giao | Completed | 2026-08-25 | Management | Quản lý stakeholder & phụ thuộc giữa các nhóm | Developing → Proficient | Thực hành kế hoạch bàn giao | Completed 100% |
| DEV8-010 | Vũ Thành Công | Bùi Hải Đăng | Q1 · đợt tách quyền duyệt ERP | Active | 2026-06-20 | Management | Ủy quyền & phân công review kỹ thuật cho nhóm | Developing → Proficient | Thực hành đợt tách quyền duyệt ERP | InProgress 0% |
| DEV8-012 | Bùi Hải Đăng | Trần Quốc Bảo | Q2 · dịch vụ tích hợp giao dịch | Active | 2026-08-25 | Technology | Kafka + Outbox pattern cho tích hợp giao dịch | Proficient → Advanced | Thực hành dịch vụ tích hợp giao dịch | InProgress 35% |
| DEV8-018 | Huỳnh Quốc Huy | Bùi Hải Đăng | Q1 · pipeline đối soát | Active | 2026-05-26 | Technology | SQL Server – tối ưu truy vấn dữ liệu đối soát | Proficient → Advanced | Thực hành pipeline đối soát | InProgress 0% |
| DEV8-021 | Trần Quang Minh | Vũ Thành Công | Q1 · mô-đun phân quyền ERP | Active | 2026-05-26 | EngineeringSkill | Thiết kế phân quyền (RBAC) & code review | Developing → Proficient | Thực hành mô-đun phân quyền ERP | InProgress 35% |
| DEV8-021 | Trần Quang Minh | Vũ Thành Công | Q3 · mô-đun phân quyền ERP | Draft | 2026-11-25 | EngineeringSkill | Thiết kế phân quyền (RBAC) & code review | Developing → Proficient | Thực hành mô-đun phân quyền ERP | CHƯA CÓ (chưa kích hoạt) |
| DEV8-022 | Nguyễn Hoài An | Vũ Thành Công | Q1 · API đối soát chi phí | Completed | 2026-06-20 | Technology | .NET 8 + xUnit – kiểm thử tự động API | Basic → Developing | Bổ sung kiểm thử API đối soát chi phí | Completed 100% |
| DEV8-022 | Nguyễn Hoài An | Vũ Thành Công | Q2 · API đối soát chi phí | Draft | 2026-09-19 | EngineeringSkill | Làm chủ trọn vẹn một thay đổi (phân tích → UAT) | Developing → Proficient | Phụ trách thay đổi khóa sổ từ phân tích đến UAT | CHƯA CÓ (chưa kích hoạt) |
| DEV8-022 | Nguyễn Hoài An | Vũ Thành Công | Q3 · API đối soát chi phí | Active | 2026-12-20 | EngineeringSkill | Code review & dẫn dắt buổi review kỹ thuật | Developing → Proficient | Điều phối review mô-đun đối soát | InProgress 65% |
| DEV8-023 | Lê Thị Hương | Nguyễn Đức Anh | Q1 · đối soát UAT giữa ERP và Banking | Draft | 2026-06-20 | Domain | Nghiệp vụ đối soát ERP – Core Banking | Developing → Proficient | Thực hành đối soát UAT giữa ERP và Banking | CHƯA CÓ (chưa kích hoạt) |
| DEV8-023 | Lê Thị Hương | Nguyễn Đức Anh | Q3 · đối soát UAT giữa ERP và Banking | Active | 2026-12-20 | Domain | Nghiệp vụ đối soát ERP – Core Banking | Developing → Proficient | Thực hành đối soát UAT giữa ERP và Banking | InProgress 35% |
| DEV8-024 | Đoàn Hữu Nghĩa | Ngô Thanh Tùng | Q2 · màn hình duyệt chi | Active | 2026-08-25 | Technology | React + TypeScript – quản lý state biểu mẫu | Basic → Developing | Thực hành màn hình duyệt chi | InProgress 35% |
| DEV8-025 | Nguyễn Trà My | Mai Thùy Dương | Q1 · luồng ký hợp đồng | Active | 2026-06-20 | Domain | Nghiệp vụ ký số & ủy quyền hợp đồng | Developing → Proficient | Thực hành luồng ký hợp đồng | InProgress 35% |
| DEV8-026 | Cao Hồng Phúc | Huỳnh Quốc Huy | Q2 · truy vết giao dịch liên ngân hàng | Completed | 2026-09-19 | Technology | OpenTelemetry – truy vết giao dịch phân tán | Developing → Proficient | Thực hành truy vết giao dịch liên ngân hàng | Completed 100% |
| DEV8-027 | Võ Nhật Vy | Lý Gia Phúc | Q3 · kiểm thử hồi quy | Draft | 2026-11-25 | Technology | Playwright – kiểm thử hồi quy tự động | Basic → Developing | Thực hành kiểm thử hồi quy | CHƯA CÓ (chưa kích hoạt) |
| DEV8-028 | Đặng Gia Hân | Võ Đình Khôi | Q1 · giám sát hàng đợi giao dịch | Active | 2026-06-20 | Technology | RabbitMQ – giám sát & xử lý hàng đợi | Basic → Developing | Thực hành giám sát hàng đợi giao dịch | InProgress 65% |
| DEV8-028 | Đặng Gia Hân | Đinh Bảo Linh | Q3 · giám sát hàng đợi giao dịch | Active | 2026-12-20 | Technology | RabbitMQ – giám sát & xử lý hàng đợi | Basic → Developing | Thực hành giám sát hàng đợi giao dịch | InProgress 0% |
| DEV8-029 | Lương Khánh Duy | Đinh Bảo Linh | Q1 · chuyển từ ERP sang luồng hoàn tiền | Draft | 2026-06-20 | Domain | Nghiệp vụ hoàn tiền thanh toán | Basic → Developing | Thực hành chuyển từ ERP sang luồng hoàn tiền | CHƯA CÓ (chưa kích hoạt) |
| DEV8-029 | Lương Khánh Duy | Đinh Bảo Linh | Q2 · chuyển từ ERP sang luồng hoàn tiền | Active | 2026-09-19 | Domain | Nghiệp vụ hoàn tiền thanh toán | Basic → Developing | Thực hành chuyển từ ERP sang luồng hoàn tiền | InProgress 0% |
| DEV8-029 | Lương Khánh Duy | Đinh Bảo Linh | Q3 · chuyển từ ERP sang luồng hoàn tiền | Completed | 2026-12-20 | Domain | Nghiệp vụ hoàn tiền thanh toán | Basic → Developing | Vẽ bảng trạng thái hoàn tiền cùng BA | Completed 100% |
| DEV8-030 | Phan Đức Long | Võ Đình Khôi | Q3 · trực staging và thời gian bench | Active | 2026-11-25 | Technology | Docker & Kubernetes – vận hành môi trường staging | Basic → Developing | Thực hành trực staging và thời gian bench | InProgress 65% |
| DEV8-032 | Trương Xuân Vinh | Huỳnh Quốc Huy | Q2 · khôi phục giao dịch gửi lại | Active | 2026-09-19 | Management | Điều phối xử lý sự cố (incident management) | Proficient → Advanced | Thực hành khôi phục giao dịch gửi lại | InProgress 35% |
| DEV8-032 | Trương Xuân Vinh | Huỳnh Quốc Huy | Q3 · khôi phục giao dịch gửi lại | Active | 2026-12-20 | Management | Điều phối xử lý sự cố (incident management) | Proficient → Advanced | Thực hành khôi phục giao dịch gửi lại | InProgress 0% |
| DEV8-033 | Hà Ngọc Anh | Ngô Thanh Tùng | Q1 · màn hình danh sách ticket | Active | 2026-05-26 | Technology | React – xử lý trạng thái lỗi & loading | Basic → Developing | Bổ sung ca lỗi cho danh sách ticket | InProgress 35% |
| DEV8-033 | Hà Ngọc Anh | Ngô Thanh Tùng | Q2 · màn hình danh sách ticket | Active | 2026-08-25 | Technology | React – xử lý trạng thái lỗi & loading | Basic → Developing | Bổ sung ca lỗi cho danh sách ticket | InProgress 0% |
| DEV8-033 | Hà Ngọc Anh | Ngô Thanh Tùng | Q3 · màn hình danh sách ticket | Draft | 2026-11-25 | Technology | React – xử lý trạng thái lỗi & loading | Basic → Developing | Bổ sung ca lỗi cho danh sách ticket | CHƯA CÓ (chưa kích hoạt) |
| DEV8-045 | Lê Phương Thảo | Võ Đình Khôi | Q2 · luồng nhập liệu | Active | 2026-08-25 | EngineeringSkill | Gỡ lỗi tích hợp hệ thống | Developing → Proficient | Thực hành luồng nhập liệu | InProgress 0% |
| DEV8-046 | Phan Gia Huy | Đinh Bảo Linh | Q2 · xử lý lỗi tích hợp | Draft | 2026-09-19 | EngineeringSkill | Accessibility (WCAG) cho biểu mẫu | Basic → Developing | Thực hành xử lý lỗi tích hợp | CHƯA CÓ (chưa kích hoạt) |

*30 dòng.*

## 9. Mục tiêu phát triển (22)

| Code | Nhân sự | Loại NL | Năng lực | Mức | Hoạt động thực hành | Trạng thái | Tiến độ | Bắt đầu | Hạn | Quá hạn | Cập nhật | Minh chứng | Phản hồi |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DEV8-005 | Nguyễn Đức Anh | Management | Quản lý rủi ro & kế hoạch cắt chuyển (cutover) | Developing → Proficient | Thực hành kế hoạch khóa sổ ERP | Completed | 100% | 2026-10-16 | 2026-12-20 |  | 1 | 1 | 1 |
| DEV8-006 | Đỗ Quỳnh Trang | Management | Quản lý stakeholder & phụ thuộc giữa các nhóm | Developing → Proficient | Thực hành kế hoạch bàn giao | Completed | 100% | 2026-07-16 | 2026-08-25 |  | 1 | 1 | 1 |
| DEV8-010 | Vũ Thành Công | Management | Ủy quyền & phân công review kỹ thuật cho nhóm | Developing → Proficient | Thực hành đợt tách quyền duyệt ERP | InProgress | 0% | 2026-04-16 | 2026-06-20 | QUÁ HẠN | 0 | 0 | 0 |
| DEV8-012 | Bùi Hải Đăng | Technology | Kafka + Outbox pattern cho tích hợp giao dịch | Proficient → Advanced | Thực hành dịch vụ tích hợp giao dịch | InProgress | 35% | 2026-07-16 | 2026-08-25 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-018 | Huỳnh Quốc Huy | Technology | SQL Server – tối ưu truy vấn dữ liệu đối soát | Proficient → Advanced | Thực hành pipeline đối soát | InProgress | 0% | 2026-04-16 | 2026-05-26 | QUÁ HẠN | 0 | 0 | 0 |
| DEV8-021 | Trần Quang Minh | EngineeringSkill | Thiết kế phân quyền (RBAC) & code review | Developing → Proficient | Thực hành mô-đun phân quyền ERP | InProgress | 35% | 2026-04-16 | 2026-05-26 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-022 | Nguyễn Hoài An | Technology | .NET 8 + xUnit – kiểm thử tự động API | Basic → Developing | Bổ sung kiểm thử API đối soát chi phí | Completed | 100% | 2026-04-16 | 2026-06-20 |  | 1 | 1 | 1 |
| DEV8-022 | Nguyễn Hoài An | EngineeringSkill | Code review & dẫn dắt buổi review kỹ thuật | Developing → Proficient | Điều phối review mô-đun đối soát | InProgress | 65% | 2026-10-16 | 2026-12-20 |  | 1 | 0 | 1 |
| DEV8-023 | Lê Thị Hương | Domain | Nghiệp vụ đối soát ERP – Core Banking | Developing → Proficient | Thực hành đối soát UAT giữa ERP và Banking | InProgress | 35% | 2026-10-16 | 2026-12-20 |  | 1 | 0 | 1 |
| DEV8-024 | Đoàn Hữu Nghĩa | Technology | React + TypeScript – quản lý state biểu mẫu | Basic → Developing | Thực hành màn hình duyệt chi | InProgress | 35% | 2026-07-16 | 2026-08-25 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-025 | Nguyễn Trà My | Domain | Nghiệp vụ ký số & ủy quyền hợp đồng | Developing → Proficient | Thực hành luồng ký hợp đồng | InProgress | 35% | 2026-04-16 | 2026-06-20 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-026 | Cao Hồng Phúc | Technology | OpenTelemetry – truy vết giao dịch phân tán | Developing → Proficient | Thực hành truy vết giao dịch liên ngân hàng | Completed | 100% | 2026-07-16 | 2026-09-19 |  | 1 | 1 | 1 |
| DEV8-028 | Đặng Gia Hân | Technology | RabbitMQ – giám sát & xử lý hàng đợi | Basic → Developing | Thực hành giám sát hàng đợi giao dịch | InProgress | 65% | 2026-04-16 | 2026-06-20 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-028 | Đặng Gia Hân | Technology | RabbitMQ – giám sát & xử lý hàng đợi | Basic → Developing | Thực hành giám sát hàng đợi giao dịch | InProgress | 0% | 2026-10-16 | 2026-12-20 |  | 0 | 0 | 0 |
| DEV8-029 | Lương Khánh Duy | Domain | Nghiệp vụ hoàn tiền thanh toán | Basic → Developing | Thực hành chuyển từ ERP sang luồng hoàn tiền | InProgress | 0% | 2026-07-16 | 2026-09-19 | QUÁ HẠN | 0 | 0 | 0 |
| DEV8-029 | Lương Khánh Duy | Domain | Nghiệp vụ hoàn tiền thanh toán | Basic → Developing | Vẽ bảng trạng thái hoàn tiền cùng BA | Completed | 100% | 2026-10-16 | 2026-12-20 |  | 1 | 1 | 1 |
| DEV8-030 | Phan Đức Long | Technology | Docker & Kubernetes – vận hành môi trường staging | Basic → Developing | Thực hành trực staging và thời gian bench | InProgress | 65% | 2026-10-16 | 2026-11-25 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-032 | Trương Xuân Vinh | Management | Điều phối xử lý sự cố (incident management) | Proficient → Advanced | Thực hành khôi phục giao dịch gửi lại | InProgress | 35% | 2026-07-16 | 2026-09-19 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-032 | Trương Xuân Vinh | Management | Điều phối xử lý sự cố (incident management) | Proficient → Advanced | Thực hành khôi phục giao dịch gửi lại | InProgress | 0% | 2026-10-16 | 2026-12-20 |  | 0 | 0 | 0 |
| DEV8-033 | Hà Ngọc Anh | Technology | React – xử lý trạng thái lỗi & loading | Basic → Developing | Bổ sung ca lỗi cho danh sách ticket | InProgress | 35% | 2026-04-16 | 2026-05-26 | QUÁ HẠN | 1 | 0 | 1 |
| DEV8-033 | Hà Ngọc Anh | Technology | React – xử lý trạng thái lỗi & loading | Basic → Developing | Bổ sung ca lỗi cho danh sách ticket | InProgress | 0% | 2026-07-16 | 2026-08-25 | QUÁ HẠN | 0 | 0 | 0 |
| DEV8-045 | Lê Phương Thảo | EngineeringSkill | Gỡ lỗi tích hợp hệ thống | Developing → Proficient | Thực hành luồng nhập liệu | InProgress | 0% | 2026-07-16 | 2026-08-25 | QUÁ HẠN | 0 | 0 | 0 |

*22 dòng.*

## 9b. Nhân sự đang làm việc CHƯA CÓ mục tiêu nào

| Code | Nhân sự | Chức danh | Cấp | Số IDP | Mentor hiện tại |
|---|---|---|---|---|---|
| DEV8-000 | Võ Thanh Bình | Quản trị hệ thống | Senior | 0 | CHƯA CÓ |
| DEV8-001 | Trần Quốc Bảo | Giám đốc đơn vị | Director | 0 | CHƯA CÓ |
| DEV8-002 | Lê Hoàng Nam | Phó giám đốc đơn vị | Director | 0 | CHƯA CÓ |
| DEV8-003 | Phạm Minh Châu | HR Business Partner | Senior | 0 | CHƯA CÓ |
| DEV8-004 | Hồ Thảo Nguyên | HR Business Partner | Middle | 0 | CHƯA CÓ |
| DEV8-007 | Phan Tuấn Vũ | Quản lý dự án | Senior | 0 | Hoàng Tuấn Kiệt |
| DEV8-008 | Đặng Ngọc Hà | Quản lý dự án | Senior | 0 | Hoàng Tuấn Kiệt |
| DEV8-009 | Trịnh Việt Khang | Quản lý dự án | Senior | 0 | Hoàng Tuấn Kiệt |
| DEV8-011 | Hoàng Tuấn Kiệt | Kỹ sư Fullstack | Lead | 0 | Phạm Yến Nhi |
| DEV8-013 | Ngô Thanh Tùng | Kỹ sư Frontend | Lead | 0 | Nguyễn Đức Anh |
| DEV8-014 | Mai Thùy Dương | Kỹ sư kiểm thử | Lead | 0 | Nguyễn Đức Anh |
| DEV8-015 | Lý Gia Phúc | Kỹ sư Fullstack | Senior | 0 | Đỗ Quỳnh Trang |
| DEV8-016 | Võ Đình Khôi | Kỹ sư DevOps | Senior | 0 | Đỗ Quỳnh Trang |
| DEV8-017 | Đinh Bảo Linh | Kỹ sư dữ liệu | Senior | 0 | Phan Tuấn Vũ |
| DEV8-019 | Phạm Yến Nhi | Chuyên viên phân tích nghiệp vụ | Senior | 0 | Huỳnh Quốc Huy |
| DEV8-020 | Đào Mạnh Duy | Kỹ sư Fullstack | Senior | 0 | Hoàng Tuấn Kiệt |
| DEV8-027 | Võ Nhật Vy | Kỹ sư kiểm thử | Junior | 1 | Lý Gia Phúc |
| DEV8-031 | Nguyễn Mỹ Duyên | Kỹ sư kiểm thử | Middle | 0 | Phạm Yến Nhi |
| DEV8-034 | Lâm Bích Ngọc | Chuyên viên phân tích nghiệp vụ | Middle | 0 | Nguyễn Đức Anh |
| DEV8-035 | Đinh Quang Hòa | Kỹ sư Backend | Middle | 0 | Đỗ Quỳnh Trang |
| DEV8-036 | Hồ Kim Chi | Kỹ sư kiểm thử | Senior | 0 | Phan Tuấn Vũ |
| DEV8-037 | Nguyễn Chí Thành | Kỹ sư DevOps | Middle | 0 | Đặng Ngọc Hà |
| DEV8-038 | Phạm Lê Phương | Kỹ sư Frontend | Middle | 0 | CHƯA CÓ |
| DEV8-039 | Bùi Minh Đức | Kỹ sư Fullstack | Junior | 0 | Vũ Thành Công |
| DEV8-040 | Trần Tú Uyên | Chuyên viên phân tích nghiệp vụ | Junior | 0 | Hoàng Tuấn Kiệt |
| DEV8-041 | Lê Hữu Toàn | Kỹ sư Backend | Senior | 0 | Bùi Hải Đăng |
| DEV8-042 | Nguyễn Tường Vi | Kỹ sư kiểm thử | Junior | 0 | CHƯA CÓ |
| DEV8-046 | Phan Gia Huy | Kỹ sư Backend | Fresher | 1 | Đinh Bảo Linh |
| DEV8-047 | Ngô Đức Thiện | Kỹ sư DevOps | Middle | 0 | Huỳnh Quốc Huy |
| DEV8-048 | Trần Thu Giang | Kỹ sư kiểm thử | Junior | 0 | CHƯA CÓ |
| DEV8-049 | Hoàng Minh Tâm | Chuyên viên phân tích nghiệp vụ | Junior | 0 | Nguyễn Đức Anh |
| DEV8-050 | Vũ Hà Phương | Kỹ sư Fullstack | Junior | 0 | Đỗ Quỳnh Trang |
| DEV8-051 | Tạ Trung Hiếu | Kỹ sư dữ liệu | Middle | 0 | Phan Tuấn Vũ |
| DEV8-052 | Huỳnh Lan Anh | Kỹ sư kiểm thử | Fresher | 0 | Đặng Ngọc Hà |
| DEV8-053 | Lê Bảo Khánh | Kỹ sư Frontend | Fresher | 0 | CHƯA CÓ |
| DEV8-054 | Nguyễn Hữu Tín | Kỹ sư Backend | Intern | 0 | Vũ Thành Công |
| DEV8-055 | Trần Ánh Dương | Kỹ sư DevOps | Junior | 0 | Võ Đình Khôi |
| DEV8-056 | Võ Quỳnh Mai | Chuyên viên phân tích nghiệp vụ | Junior | 0 | Bùi Hải Đăng |
| DEV8-057 | Phạm Đăng Khoa | Kỹ sư Backend | Fresher | 0 | Ngô Thanh Tùng |
| DEV8-058 | Lưu Khánh Linh | Kỹ sư kiểm thử | Intern | 0 | CHƯA CÓ |
| DEV8-059 | Đỗ Hải Yến | Kỹ sư Frontend | Fresher | 0 | Lý Gia Phúc |

*41 dòng.*

## 10a. Cập nhật tiến độ mục tiêu

| Code | Nhân sự | Năng lực | % | Lúc | Ghi chú |
|---|---|---|---|---|---|
| DEV8-022 | Nguyễn Hoài An | .NET 8 + xUnit – kiểm thử tự động API | 100 | 2026-05-09 03:00:00 | Đã thực hành phần API đối soát chi phí trên staging. Bước còn lại trong buổi review là phụ trách trọn một thay đổi từ phân tích đến bàn giao. |
| DEV8-028 | Đặng Gia Hân | RabbitMQ – giám sát & xử lý hàng đợi | 65 | 2026-05-09 03:00:00 | Đã thực hành phần giám sát hàng đợi giao dịch trên staging. Bước còn lại trong buổi review là chuẩn hóa cách phát lại batch với mentor mới. |
| DEV8-025 | Nguyễn Trà My | Nghiệp vụ ký số & ủy quyền hợp đồng | 35 | 2026-05-09 03:00:00 | Đã thực hành phần luồng ký hợp đồng trên staging. Bước còn lại trong buổi review là bổ sung sơ đồ dữ liệu cho nhánh ký thay. |
| DEV8-033 | Hà Ngọc Anh | React – xử lý trạng thái lỗi & loading | 35 | 2026-05-09 03:00:00 | Đã thực hành phần màn hình danh sách ticket trên staging. Bước còn lại trong buổi review là chia nhỏ việc theo tiêu chí nghiệm thu và demo giữa sprint. |
| DEV8-021 | Trần Quang Minh | Thiết kế phân quyền (RBAC) & code review | 35 | 2026-05-09 03:00:00 | Đã thực hành phần mô-đun phân quyền ERP trên staging. Bước còn lại trong buổi review là giao lại phần kiểm thử hồi quy cho thành viên. |
| DEV8-012 | Bùi Hải Đăng | Kafka + Outbox pattern cho tích hợp giao dịch | 35 | 2026-08-08 03:00:00 | Đã thực hành phần dịch vụ tích hợp giao dịch trên staging. Bước còn lại trong buổi review là thống nhất SLA giữa nhóm giao dịch và nhóm dữ liệu. |
| DEV8-026 | Cao Hồng Phúc | OpenTelemetry – truy vết giao dịch phân tán | 100 | 2026-08-08 03:00:00 | Đã thực hành phần truy vết giao dịch liên ngân hàng trên staging. Bước còn lại trong buổi review là thử lại kịch bản giao dịch hết hạn giữa hai dịch vụ. |
| DEV8-024 | Đoàn Hữu Nghĩa | React + TypeScript – quản lý state biểu mẫu | 35 | 2026-08-08 03:00:00 | Đã thực hành phần màn hình duyệt chi trên staging. Bước còn lại trong buổi review là ghi lại quy ước hiển thị lỗi để bàn giao cho nhóm. |
| DEV8-032 | Trương Xuân Vinh | Điều phối xử lý sự cố (incident management) | 35 | 2026-08-08 03:00:00 | Đã thực hành phần khôi phục giao dịch gửi lại trên staging. Bước còn lại trong buổi review là viết checklist phục hồi và giao một buổi diễn tập cho thành viên. |
| DEV8-006 | Đỗ Quỳnh Trang | Quản lý stakeholder & phụ thuộc giữa các nhóm | 100 | 2026-08-08 03:00:00 | Đã thực hành phần kế hoạch bàn giao trên staging. Bước còn lại trong buổi review là chốt trước điều kiện kích hoạt phương án dự phòng. |
| DEV8-030 | Phan Đức Long | Docker & Kubernetes – vận hành môi trường staging | 65 | 2026-11-08 03:00:00 | Đã thực hành phần trực staging và thời gian bench trên staging. Bước còn lại trong buổi review là thực hành một ca trực có người hướng dẫn. |
| DEV8-022 | Nguyễn Hoài An | Code review & dẫn dắt buổi review kỹ thuật | 65 | 2026-11-08 03:00:00 | Đã thực hành phần API đối soát chi phí trên staging. Bước còn lại trong buổi review là phụ trách trọn một thay đổi từ phân tích đến bàn giao. |
| DEV8-023 | Lê Thị Hương | Nghiệp vụ đối soát ERP – Core Banking | 35 | 2026-11-08 03:00:00 | Đã thực hành phần đối soát UAT giữa ERP và Banking trên staging. Bước còn lại trong buổi review là chốt bộ dữ liệu mẫu với BA trước khi đổi dự án. |
| DEV8-005 | Nguyễn Đức Anh | Quản lý rủi ro & kế hoạch cắt chuyển (cutover) | 100 | 2026-11-08 03:00:00 | Đã thực hành phần kế hoạch khóa sổ ERP trên staging. Bước còn lại trong buổi review là làm rõ quyền quyết định khi bàn giao lịch cắt chuyển. |
| DEV8-029 | Lương Khánh Duy | Nghiệp vụ hoàn tiền thanh toán | 100 | 2026-11-08 03:00:00 | Đã thực hành phần chuyển từ ERP sang luồng hoàn tiền trên staging. Bước còn lại trong buổi review là ghép cặp với BA để vẽ bảng chuyển trạng thái. |

*15 dòng.*

## 10b. Minh chứng

| Code | Nhân sự | Năng lực | Loại | Lúc | Nội dung |
|---|---|---|---|---|---|
| DEV8-022 | Nguyễn Hoài An | .NET 8 + xUnit – kiểm thử tự động API | Text | 2026-05-09 03:00:00 | Nhật ký DEV8-022: nhóm đã xem kết quả chạy thử cho mục “Bổ sung kiểm thử API đối soát chi phí” tại buổi bàn giao sprint. |
| DEV8-026 | Cao Hồng Phúc | OpenTelemetry – truy vết giao dịch phân tán | Text | 2026-08-08 03:00:00 | Nhật ký DEV8-026: nhóm đã xem kết quả chạy thử cho mục “Thực hành truy vết giao dịch liên ngân hàng” tại buổi bàn giao sprint. |
| DEV8-006 | Đỗ Quỳnh Trang | Quản lý stakeholder & phụ thuộc giữa các nhóm | Text | 2026-08-08 03:00:00 | Nhật ký DEV8-006: nhóm đã xem kết quả chạy thử cho mục “Thực hành kế hoạch bàn giao” tại buổi bàn giao sprint. |
| DEV8-005 | Nguyễn Đức Anh | Quản lý rủi ro & kế hoạch cắt chuyển (cutover) | Text | 2026-11-08 03:00:00 | Nhật ký DEV8-005: nhóm đã xem kết quả chạy thử cho mục “Thực hành kế hoạch khóa sổ ERP” tại buổi bàn giao sprint. |
| DEV8-029 | Lương Khánh Duy | Nghiệp vụ hoàn tiền thanh toán | Text | 2026-11-08 03:00:00 | Nhật ký DEV8-029: nhóm đã xem kết quả chạy thử cho mục “Vẽ bảng trạng thái hoàn tiền cùng BA” tại buổi bàn giao sprint. |

*5 dòng.*

## 10c. Phản hồi của Mentor

| Mentee | Mentor (tác giả) | Mục tiêu | Lúc | Nội dung |
|---|---|---|---|---|
| Nguyễn Hoài An | Vũ Thành Công | .NET 8 + xUnit – kiểm thử tự động API | 2026-05-09 03:00:00 | Nguyễn Hoài An · Q1. Ở buổi xem lại API đối soát chi phí, đề nghị phụ trách trọn một thay đổi từ phân tích đến bàn giao. |
| Hà Ngọc Anh | Ngô Thanh Tùng | React – xử lý trạng thái lỗi & loading | 2026-05-09 03:00:00 | Hà Ngọc Anh · Q1. Ở buổi xem lại màn hình danh sách ticket, đề nghị chia nhỏ việc theo tiêu chí nghiệm thu và demo giữa sprint. |
| Trần Quang Minh | Vũ Thành Công | Thiết kế phân quyền (RBAC) & code review | 2026-05-09 03:00:00 | Trần Quang Minh · Q1. Ở buổi xem lại mô-đun phân quyền ERP, đề nghị giao lại phần kiểm thử hồi quy cho thành viên. |
| Nguyễn Trà My | Mai Thùy Dương | Nghiệp vụ ký số & ủy quyền hợp đồng | 2026-05-09 03:00:00 | Nguyễn Trà My · Q1. Ở buổi xem lại luồng ký hợp đồng, đề nghị bổ sung sơ đồ dữ liệu cho nhánh ký thay. |
| Đặng Gia Hân | Võ Đình Khôi | RabbitMQ – giám sát & xử lý hàng đợi | 2026-05-09 03:00:00 | Đặng Gia Hân · Q1. Ở buổi xem lại giám sát hàng đợi giao dịch, đề nghị chuẩn hóa cách phát lại batch với mentor mới. |
| Bùi Hải Đăng | Trần Quốc Bảo | Kafka + Outbox pattern cho tích hợp giao dịch | 2026-08-08 03:00:00 | Bùi Hải Đăng · Q2. Ở buổi xem lại dịch vụ tích hợp giao dịch, đề nghị thống nhất SLA giữa nhóm giao dịch và nhóm dữ liệu. |
| Trương Xuân Vinh | Huỳnh Quốc Huy | Điều phối xử lý sự cố (incident management) | 2026-08-08 03:00:00 | Trương Xuân Vinh · Q2. Ở buổi xem lại khôi phục giao dịch gửi lại, đề nghị viết checklist phục hồi và giao một buổi diễn tập cho thành viên. |
| Đỗ Quỳnh Trang | Phạm Yến Nhi | Quản lý stakeholder & phụ thuộc giữa các nhóm | 2026-08-08 03:00:00 | Đỗ Quỳnh Trang · Q2. Ở buổi xem lại kế hoạch bàn giao, đề nghị chốt trước điều kiện kích hoạt phương án dự phòng. |
| Đoàn Hữu Nghĩa | Ngô Thanh Tùng | React + TypeScript – quản lý state biểu mẫu | 2026-08-08 03:00:00 | Đoàn Hữu Nghĩa · Q2. Ở buổi xem lại màn hình duyệt chi, đề nghị ghi lại quy ước hiển thị lỗi để bàn giao cho nhóm. |
| Cao Hồng Phúc | Huỳnh Quốc Huy | OpenTelemetry – truy vết giao dịch phân tán | 2026-08-08 03:00:00 | Cao Hồng Phúc · Q2. Ở buổi xem lại truy vết giao dịch liên ngân hàng, đề nghị thử lại kịch bản giao dịch hết hạn giữa hai dịch vụ. |
| Nguyễn Đức Anh | Huỳnh Quốc Huy | Quản lý rủi ro & kế hoạch cắt chuyển (cutover) | 2026-11-08 03:00:00 | Nguyễn Đức Anh · Q3. Ở buổi xem lại kế hoạch khóa sổ ERP, đề nghị làm rõ quyền quyết định khi bàn giao lịch cắt chuyển. |
| Nguyễn Hoài An | Vũ Thành Công | Code review & dẫn dắt buổi review kỹ thuật | 2026-11-08 03:00:00 | Nguyễn Hoài An · Q3. Ở buổi xem lại API đối soát chi phí, đề nghị phụ trách trọn một thay đổi từ phân tích đến bàn giao. |
| Lương Khánh Duy | Đinh Bảo Linh | Nghiệp vụ hoàn tiền thanh toán | 2026-11-08 03:00:00 | Lương Khánh Duy · Q3. Ở buổi xem lại chuyển từ ERP sang luồng hoàn tiền, đề nghị ghép cặp với BA để vẽ bảng chuyển trạng thái. |
| Phan Đức Long | Võ Đình Khôi | Docker & Kubernetes – vận hành môi trường staging | 2026-11-08 03:00:00 | Phan Đức Long · Q3. Ở buổi xem lại trực staging và thời gian bench, đề nghị thực hành một ca trực có người hướng dẫn. |
| Lê Thị Hương | Nguyễn Đức Anh | Nghiệp vụ đối soát ERP – Core Banking | 2026-11-08 03:00:00 | Lê Thị Hương · Q3. Ở buổi xem lại đối soát UAT giữa ERP và Banking, đề nghị chốt bộ dữ liệu mẫu với BA trước khi đổi dự án. |

*15 dòng.*

## 11. Hiệu chỉnh kết quả (calibration)

| Code | Nhân sự | Kỳ | Ô 9-Box | Lý do | Lúc |
|---|---|---|---|---|---|
| DEV8-032 | Trương Xuân Vinh | DEV8 · Q3/2026 | 6 → 9 | Đối chiếu biên bản diễn tập lỗi liên dịch vụ, nhân sự đã tự điều phối hai nhóm và trình bày phương án khôi phục. | 2026-10-13 03:00:00 |
| DEV8-005 | Nguyễn Đức Anh | DEV8 · Q3/2026 | 6 → 9 | Đối chiếu cuộc họp nghiệm thu ERP, Anh đã xử lý bất đồng về lịch cắt chuyển và hướng dẫn PM kế nhiệm. | 2026-10-13 03:00:00 |

*2 dòng.*

## 12. Tài khoản và vai trò

| Code | Nhân sự | Vai trò | Tài khoản | Ghi chú |
|---|---|---|---|---|
| DEV8-000 | Võ Thanh Bình | Nhân viên + SysAdmin | Hoạt động |  |
| DEV8-001 | Trần Quốc Bảo | Nhân viên + BU Head | Hoạt động |  |
| DEV8-002 | Lê Hoàng Nam | Nhân viên + BU Head | Hoạt động |  |
| DEV8-003 | Phạm Minh Châu | Nhân viên + HRBP | Hoạt động |  |
| DEV8-004 | Hồ Thảo Nguyên | Nhân viên + HRBP | Hoạt động |  |
| DEV8-005 | Nguyễn Đức Anh | Nhân viên | Hoạt động |  |
| DEV8-006 | Đỗ Quỳnh Trang | Nhân viên | Hoạt động |  |
| DEV8-007 | Phan Tuấn Vũ | Nhân viên | Hoạt động |  |
| DEV8-008 | Đặng Ngọc Hà | Nhân viên | Hoạt động |  |
| DEV8-009 | Trịnh Việt Khang | Nhân viên | Hoạt động |  |
| DEV8-010 | Vũ Thành Công | Nhân viên | Hoạt động |  |
| DEV8-011 | Hoàng Tuấn Kiệt | Nhân viên | Hoạt động |  |
| DEV8-012 | Bùi Hải Đăng | Nhân viên | Hoạt động |  |
| DEV8-013 | Ngô Thanh Tùng | Nhân viên | Hoạt động |  |
| DEV8-014 | Mai Thùy Dương | Nhân viên | Hoạt động |  |
| DEV8-015 | Lý Gia Phúc | Nhân viên | Hoạt động |  |
| DEV8-016 | Võ Đình Khôi | Nhân viên | Hoạt động |  |
| DEV8-017 | Đinh Bảo Linh | Nhân viên | Hoạt động |  |
| DEV8-018 | Huỳnh Quốc Huy | Nhân viên | Hoạt động |  |
| DEV8-019 | Phạm Yến Nhi | Nhân viên | Hoạt động |  |
| DEV8-020 | Đào Mạnh Duy | Nhân viên | Hoạt động |  |
| DEV8-021 | Trần Quang Minh | Nhân viên | Hoạt động |  |
| DEV8-022 | Nguyễn Hoài An | Nhân viên | Hoạt động |  |
| DEV8-023 | Lê Thị Hương | Nhân viên | Hoạt động |  |
| DEV8-024 | Đoàn Hữu Nghĩa | Nhân viên | Hoạt động |  |
| DEV8-025 | Nguyễn Trà My | Nhân viên | Hoạt động |  |
| DEV8-026 | Cao Hồng Phúc | Nhân viên | Hoạt động |  |
| DEV8-027 | Võ Nhật Vy | Nhân viên | Hoạt động |  |
| DEV8-028 | Đặng Gia Hân | Nhân viên | Hoạt động |  |
| DEV8-029 | Lương Khánh Duy | Nhân viên | Hoạt động |  |
| DEV8-030 | Phan Đức Long | Nhân viên | Hoạt động |  |
| DEV8-031 | Nguyễn Mỹ Duyên | Nhân viên | Hoạt động |  |
| DEV8-032 | Trương Xuân Vinh | Nhân viên | Hoạt động |  |
| DEV8-033 | Hà Ngọc Anh | Nhân viên | Hoạt động |  |
| DEV8-034 | Lâm Bích Ngọc | Nhân viên | Hoạt động |  |
| DEV8-035 | Đinh Quang Hòa | Nhân viên | Hoạt động |  |
| DEV8-036 | Hồ Kim Chi | Nhân viên | Hoạt động |  |
| DEV8-037 | Nguyễn Chí Thành | Nhân viên | Hoạt động |  |
| DEV8-038 | Phạm Lê Phương | Nhân viên | Hoạt động |  |
| DEV8-039 | Bùi Minh Đức | Nhân viên | Hoạt động |  |
| DEV8-040 | Trần Tú Uyên | Nhân viên | Hoạt động |  |
| DEV8-041 | Lê Hữu Toàn | Nhân viên | Hoạt động |  |
| DEV8-042 | Nguyễn Tường Vi | Nhân viên | Hoạt động |  |
| DEV8-043 | Vương Anh Khoa | Nhân viên | Khóa |  |
| DEV8-044 | Dương Thanh Trúc | Nhân viên | Khóa |  |
| DEV8-045 | Lê Phương Thảo | Nhân viên | Hoạt động |  |
| DEV8-046 | Phan Gia Huy | Nhân viên | Hoạt động |  |
| DEV8-047 | Ngô Đức Thiện | Nhân viên | Hoạt động |  |
| DEV8-048 | Trần Thu Giang | Nhân viên | Hoạt động |  |
| DEV8-049 | Hoàng Minh Tâm | Nhân viên | Hoạt động |  |
| DEV8-050 | Vũ Hà Phương | Nhân viên | Hoạt động |  |
| DEV8-051 | Tạ Trung Hiếu | Nhân viên | Hoạt động |  |
| DEV8-052 | Huỳnh Lan Anh | Nhân viên | Hoạt động |  |
| DEV8-053 | Lê Bảo Khánh | Nhân viên | Hoạt động |  |
| DEV8-054 | Nguyễn Hữu Tín | Nhân viên | Hoạt động |  |
| DEV8-055 | Trần Ánh Dương | Nhân viên | Hoạt động |  |
| DEV8-056 | Võ Quỳnh Mai | Nhân viên | Hoạt động |  |
| DEV8-057 | Phạm Đăng Khoa | Nhân viên | Hoạt động |  |
| DEV8-058 | Lưu Khánh Linh | Nhân viên | Hoạt động |  |
| DEV8-059 | Đỗ Hải Yến | Nhân viên | Hoạt động |  |

*60 dòng.*


