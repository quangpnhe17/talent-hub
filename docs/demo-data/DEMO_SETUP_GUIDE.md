# Khởi động bộ demo DEV8

## Seed lần đầu

Cần .NET 8 SDK, SQL Server và Node.js. Chạy từ thư mục gốc của repo. Ví dụ dùng Windows Authentication với SQL Server cục bộ. Có thể thay máy chủ và thông tin xác thực trong connection string, giữ tên database `PeopleCoreDemo2026`.

```powershell
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:TALENTHUB_DB_CONNECTION = 'Server=.\NQUANG;Database=PeopleCoreDemo2026;Trusted_Connection=True;TrustServerCertificate=True'
$env:ASPNETCORE_URLS = 'http://localhost:5270'
$env:ALLOWED_ORIGINS = 'http://localhost:5271'
dotnet run --project backend/src/TalentHub.API --no-launch-profile -- --seed-demo
dotnet run --project backend/src/TalentHub.API --no-launch-profile
```

Trong terminal thứ hai:

```powershell
cd frontend
npm ci
$env:VITE_API_PROXY_TARGET = 'http://localhost:5270'
npm run dev -- --port 5271 --strictPort
```

Mật khẩu mặc định của tài khoản demo là `123456`. Nếu cần mật khẩu riêng, đặt `DEMO_PASSWORD` từ 12 ký tự trước khi seed hoặc reset.

Mở [PeopleCore](http://localhost:5271) và dùng [tài khoản demo](DEMO_ACCOUNTS.md). `--seed-demo` chạy migration rồi seed một lần, trong giao dịch có SQL Server application lock. Lần chạy sau giữ dữ liệu demo và mật khẩu đã cấu hình lúc seed. Backend startup áp dụng migration khi chạy ở Development.

## Chạy demo Q4

Ngày mặc định của nghiệp vụ là 13/12/2026. Với môi trường demo dành riêng cho buổi diễn tập, đặt `$env:DEMO_DATE = '2027-01-05'` rồi khởi động lại API trên database demo. HRBP mở kỳ từ Setup, sau đó đăng nhập tài khoản người đánh giá để điền phiếu trong cửa sổ 01–12/01/2027. Đến ngày 13/01/2027, HRBP có thể chuyển sang rà soát khi đã hết hạn, Head rà soát và duyệt kết quả, HRBP công bố và đóng kỳ. Đổi business date bằng cách khởi động lại API sau khi cập nhật biến. JWT và thời hạn phiên vẫn dùng UTC thực.

Mốc 13/12 dùng cho dữ liệu bàn giao. Muốn quay lại trạng thái Draft sau diễn tập có ghi dữ liệu, dùng reset với xác nhận bên dưới.

## Reset

Reset thay toàn bộ dữ liệu trong bộ demo, kể cả thay đổi đã thực hiện khi diễn tập. Dừng các phiên đang thao tác vào demo trước khi reset. Lệnh chỉ hoạt động ở Development với tên database dành riêng, kiểm tra dấu nhận dạng bộ seed, rồi xóa và tái tạo bản ghi trong cùng giao dịch. Database/schema được giữ lại.

```powershell
dotnet run --project backend/src/TalentHub.API --no-launch-profile -- --reset-demo --confirm-reset=PeopleCoreDemo2026
```

## Kiểm tra lại

```powershell
sqlcmd -S '.\NQUANG' -E -C -d PeopleCoreDemo2026 -b -i docs/demo-data/validate.sql
$env:DEMO_WEB_URL = 'http://localhost:5271'
$env:DEMO_BROWSER_CHANNEL = 'msedge'
node e2e/verify-dev8-demo.mjs
```

Script trình duyệt dùng package Playwright trong `e2e`. Chạy `npm ci` trong thư mục này nếu thiếu package. Với Chromium do Playwright cài đặt, bỏ biến `DEMO_BROWSER_CHANNEL`. Xem [báo cáo xác minh](DEMO_VALIDATION_REPORT.md).
