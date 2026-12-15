# Kiến trúc hệ thống

```mermaid
flowchart LR
 BU[Người dùng trong BU] --> FE[React trên trình duyệt]
 FE --> API[ASP.NET Core]
 API --> DB[(SQL Server)]
 API --> FS[(Tệp minh chứng)]
```

```mermaid
flowchart LR
 Browser --> Web[Nginx phục vụ React và reverse proxy]
 Web --> Api[Container API]
 Api --> Db[(Container SQL Server)]
 Api --> Vol[(Volume tệp)]
```

Compose mô tả môi trường container. Phát triển dùng Vite và API riêng. Health/live kiểm tra tiến trình, health/ready kiểm tra DB. [compose.yaml](../../compose.yaml) · [README.md](../../README.md)

```mermaid
flowchart TB
 Controllers --> Services
 Services --> Calculator[ScoringCalculator]
 Services --> UoW[Unit of Work]
 UoW --> Repositories
 Repositories --> DbContext
 DbContext --> SQL[(SQL Server)]
```

```mermaid
flowchart TB
 Main[main.tsx] --> App[Providers và App Router]
 App --> Layout[MainLayout và ProtectedRoute]
 Layout --> Feature[Feature pages]
 Feature --> Shared[Shared components, types, i18n]
 Feature --> Query[TanStack Query và HTTP client]
 Query --> Api[REST API]
```

React 19, TypeScript, Ant Design, React Router, TanStack Query, Vite, Day.js và Recharts phục vụ giao diện. Backend một project ASP.NET Core/.NET 8 với EF Core SQL Server, Swagger, JWT Bearer và PasswordHasher. Controller gắn contract HTTP, service giữ nghiệp vụ, repository truy cập dữ liệu, Unit of Work điều phối lưu và transaction. Layered mô tả cách chia trách nhiệm, monolith mô tả đơn vị triển khai. Clean Architecture chú trọng hướng phụ thuộc vào lõi. Microservices chia dịch vụ triển khai độc lập. Một API phù hợp phạm vi BU và giữ các thay đổi liên quan trong cùng transaction.

```mermaid
sequenceDiagram
 participant FE as React
 participant M as Middleware
 participant C as Controller
 participant S as Service
 participant D as EF Core và SQL Server
 FE->>M: JSON và Bearer
 M->>C: claims và binding
 C->>S: DTO và header
 S->>D: đọc, kiểm tra, lưu
 D-->>S: dữ liệu hoặc lỗi
 S-->>FE: DTO hoặc lỗi qua middleware
```

[Program.cs · AddDbContext](../../backend/src/TalentHub.API/Program.cs#L26) dòng 26 · [UnitOfWork.cs](../../backend/src/TalentHub.API/Repositories/UnitOfWork.cs) · [main.tsx](../../frontend/src/main.tsx) · [10_FULLSTACK_CODE_FLOW](10_FULLSTACK_CODE_FLOW.md)
