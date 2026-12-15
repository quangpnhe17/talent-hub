# TalentHub — Enterprise Talent Management & 9-Box Assessment Platform

Full-stack web application built from `TALENTHUB_MASTER_SPEC.md` (Single Source of Truth) for managing BU personnel, projects, mentoring, development goals, multi-source assessments (PM / TL / Mentor / Self), 9-Box matrix, BU Head calibration, publication, and Individual Development Plans (IDP).

## Technology Stack
- **Backend**: .NET 8 LTS ASP.NET Core Web API, Entity Framework Core 8, SQL Server (LocalDB / SQL Server 2022)
- **Frontend**: React 19, TypeScript (strict), Vite 6, Ant Design 5, TanStack Query 5, React Router 7, Recharts
- **Testing**: xUnit (Unit + SQL Server Integration via `WebApplicationFactory`), Playwright Chromium E2E
- **Deployment**: Docker Compose (SQL Server 2022 + one-shot EF Migrator + ASP.NET Core API + Nginx reverse proxy for React SPA)

---

## Quick Start (Local Development)

Install the .NET 8 SDK to build and run the backend locally.

### 1. Environment Variables
Copy `.env.example` to `.env` (never commit secrets):
```powershell
Copy-Item .env.example .env
```

### 2. Seed the DEV8 2026 demo

Use the isolated SQL Server database `PeopleCoreDemo2026` and follow the [DEV8 setup guide](docs/demo-data/DEMO_SETUP_GUIDE.md).

### 3. Run Backend API
```powershell
$env:ASPNETCORE_ENVIRONMENT="Development"
$env:ASPNETCORE_URLS="http://localhost:5000"
dotnet run --project backend/src/TalentHub.API/TalentHub.API.csproj
```
- Swagger UI (Dev only): `http://localhost:5000/swagger`
- OpenAPI JSON: `http://localhost:5000/swagger/v1/swagger.json` (exported snapshot in `docs/openapi.json`)
- To try protected endpoints, run `POST /api/v1/auth/login` in Swagger UI, then paste the returned `accessToken` into **Authorize**.
- Health checks: `http://localhost:5000/health/live` and `http://localhost:5000/health/ready`

### 4. Run Frontend Dev Server
```powershell
cd frontend
npm ci
npm run dev
```
Open `http://localhost:5173`.

---

## Demo Accounts

Use the [DEV8 demo accounts](docs/demo-data/DEMO_ACCOUNTS.md) with the local demo password `123456`. Start with `hrbp1@dev8.example.test`.

---

## Running Tests

### Backend Unit & Integration Tests (Real SQL Server Test DB)
```powershell
dotnet test backend/TalentHub.sln
```

### Frontend Lint, Typecheck & Build
```powershell
cd frontend
npm run lint
npm run typecheck
npm run build
```

### Playwright E2E Tests
With Backend running on `http://localhost:5000` and Frontend on `http://localhost:5173`:
```powershell
cd e2e
npm ci
npx playwright install chromium
npx playwright test
```

---

## Docker Compose Deployment
```powershell
docker compose up --build -d
```
- `mssql`: SQL Server 2022 with persistent volume `mssql_data` and healthcheck
- `migrator`: One-shot EF Core migration runner (`--migrate-only`)
- `api`: ASP.NET Core Web API with persistent volume `evidence_storage`
- `web`: Nginx serving static React build + reverse proxying `/api` and `/health` on `http://localhost:8080`

