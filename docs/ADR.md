# Architecture Decision Records (ADR)

## ADR-001: .NET 8 LTS + EF Core 8 + SQL Server
- **Decision**: Use .NET 8 LTS (`net8.0`), EF Core 8.0.34, and SQL Server (LocalDB for local Windows dev/tests, SQL Server 2022 container in `compose.yaml` and CI).
- **Rationale**: Uses the .NET 8 option documented in Section 1 of `TALENTHUB_MASTER_SPEC.md`.

## ADR-002: Swashbuckle.AspNetCore for Dev Swagger/OpenAPI
- **Decision**: Use `Swashbuckle.AspNetCore` 7.2.0 (removing `Microsoft.AspNetCore.OpenApi` to avoid `Microsoft.OpenApi` v2 assembly conflict) so `/swagger` UI and `/swagger/v1/swagger.json` are served cleanly in Development.

## ADR-003: Timezone & Deterministic Clock
- **Decision**: `IClock` abstracts `UtcNow` and `TodayVn` (`Asia/Ho_Chi_Minh` / Windows `SE Asia Standard Time`), supporting `DEMO_DATE` environment override for deterministic demos and tests.

## ADR-004: Date Interval Convention
- **Decision**: All database intervals are stored as `[StartOn, EndExclusive)`. API accepts inclusive `endOn` in request payloads (as specified in UI/UX contract) and converts to `EndExclusive = endOn.AddDays(1)` on write and `endOn = EndExclusive.AddDays(-1)` on display, while also returning `endExclusive` where helpful.

## ADR-005: Single-Project Layered Architecture (Controller – Service – Repository)
- **Decision**: Consolidate backend into a single ASP.NET Core Web API project (`backend/src/TalentHub.API/TalentHub.API.csproj`) organized by folders: `Controllers`, `Services`, `Repositories`, `Models`, `DTOs`, `Data`, `Middleware`.
- **Rationale**: Keeps the project simple, idiomatic for ASP.NET Core Layered Architecture with `IRepository<T>` / `IUnitOfWork` via DI, without multi-project Clean Architecture/DDD/CQRS overhead.
