# StajAdSyncMonitor

An enterprise web application for monitoring and managing Active Directory (AD) user synchronization records. Developed as an internship project at **Bimar / Arkas Holding**.

---

## Project Purpose

Track and manage AD user synchronization records (`ADUser` table) through a centralized interface. Each record represents a personnel change captured from Active Directory:

- **Insert (I)** — a new employee joined
- **Delete (D)** — an employee left
- **Modify (M)** — an existing employee's information changed

Every record has a **status** (`New`, `Completed`, `Error`) representing where it stands in the sync pipeline.

**In short:** a monitoring panel that lets operators easily manage the personnel join/leave/change queue.

---

## Project Status

Currently in **M2 — Frontend Read-Only**. Backend filtering, sorting, and pagination (M1) are complete. Frontend filtering/sorting UI is complete; the display/pagination table is being finalized as the two developers' independent implementations are merged. See [docs/ROADMAP.md](docs/ROADMAP.md) for full milestone details and current status.

---

## Tech Stack

### Backend
| Layer | Technology | Version |
|---|---|---|
| Framework | ASP.NET Core Web API | .NET 10 |
| ORM | Entity Framework Core | 10.x |
| Database | SQL Server Express | 2019+ |
| API Versioning | Asp.Versioning.Mvc | Latest |
| API Docs | Built-in OpenAPI + Scalar | .NET 10 native |
| Testing | xUnit + Moq | Latest |

### Frontend
| Layer | Technology | Version |
|---|---|---|
| Library | React | 19 |
| Build Tool | Vite | 8 |
| Language | JavaScript (with optional JSDoc type hints) | ES2022+ |
| Server State | TanStack Query (React Query) | 5.x |
| HTTP Client | Axios | Latest |

### DevOps & Infrastructure
| Purpose | Service |
|---|---|
| Source Control | Azure DevOps (Git) |
| Backend Deploy | Azure App Service *(planned, M5)* |
| Frontend Deploy | Azure Static Web Apps *(planned, M5)* |
| Database | Azure SQL Database *(planned, M5)* |

---

## Folder Structure

```
StajAdSyncMonitor/
│
├── backend/                                    .NET solution
│   ├── src/
│   │   ├── StajAdSyncMonitor.Api/               Web API layer
│   │   │   ├── Controllers/V1/                  Versioned controllers
│   │   │   ├── Mapping/                         Entity → DTO mapping extensions
│   │   │   └── Program.cs
│   │   └── StajAdSyncMonitor.Data/               Data layer
│   │       ├── Entities/                         EF Core entities
│   │       ├── Models/                           DTOs & query parameter models
│   │       ├── Configurations/                   EF Core Fluent API configurations
│   │       ├── Repositories/                      Repository interfaces + implementations
│   │       ├── Migrations/                        EF Core migrations
│   │       └── AdSyncDbContext.cs
│   └── tests/
│       └── StajAdSyncMonitor.Tests/               xUnit test project
│
├── frontend/                                     React + Vite project
│   ├── src/
│   │   ├── api/                                   API client, endpoint functions
│   │   ├── components/
│   │   │   ├── filters/                           FilterBar, DateRangeFilter, SelectFilter, TextFilter
│   │   │   └── results/                            Results/table display components
│   │   ├── pages/                                  Page components (e.g., ADUsersPage.jsx)
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── database/                                      SQL scripts
│   └── adsync_schema_script.sql                    Table schema + sample data
│
├── docs/                                           Project documentation
│   ├── SETUP.md                                    Detailed setup guide
│   └── ROADMAP.md                                  Roadmap, work division, ADRs
│
├── .gitignore
├── CONTRIBUTING.md                                 Contribution guidelines
├── PLAN.md                                         Execution plan (working style, cadence, DoD)
└── README.md                                       This file
```

**Layer principle:** Dependency flows in one direction: `Api → Data` (Api knows Data; Data knows nothing). This is also why DTOs and query-parameter models live under `Data/Models/` rather than `Api/DTOs/` — a repository interface accepting a query DTO needs that DTO to live on the `Data` side (see [docs/ROADMAP.md](docs/ROADMAP.md) ADR-004 and [CONTRIBUTING.md](CONTRIBUTING.md) §1.2).

---

## Quick Start

> For a step-by-step setup, see: **[docs/SETUP.md](docs/SETUP.md)**

Prerequisites (must be installed beforehand): **SQL Server Express**, **.NET 10 SDK**, **Node.js 20+**, **Git**, **SSMS**.

```powershell
# 1. Clone the repo and switch to dev (the active integration branch)
git clone <azure-devops-repo-url>
cd StajAdSyncMonitor
git checkout dev
git pull origin dev

# 2. Create the database and load the schema (via SSMS)
#    - Right-click Databases > New Database > name it AdSync
#    - Open database/adsync_schema_script.sql and press F5

# 3. Set up local config files (gitignored, not included in the repo)
copy backend\src\StajAdSyncMonitor.Api\appsettings.Development.example.json backend\src\StajAdSyncMonitor.Api\appsettings.Development.json
copy frontend\.env.development.example frontend\.env.development
# → edit both to match your own SQL instance name and backend port

# 4. Run the backend
cd backend
dotnet restore
dotnet run --project src/StajAdSyncMonitor.Api

# → Scalar UI:  http://localhost:xxxx/scalar/v1  (check your terminal for the actual port)

# 5. Run the frontend (in a separate terminal)
cd frontend
npm install
npm run dev

# → UI:  http://localhost:5173
```

See [docs/SETUP.md](docs/SETUP.md) for the full walkthrough, including common setup issues.

---

## Documentation

| Document | Content |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | Setup from scratch: prerequisites, step-by-step guide, connection string, troubleshooting |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Milestones, current status, work division, architecture decisions (ADRs) |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Coding standards, git flow (`feature/* → dev → main`), commit format, PR rules |
| [PLAN.md](PLAN.md) | Execution plan: how we work, milestone lifecycle, cadence, Definition of Done, retrospectives |

---

## Team

| Role | Person |
|---|---|
| Technical Lead | Özgür Demirtaş (Bimar) |
| Developer (Intern) | Yağmur |
| Developer (Intern) | Can Çolak |

---

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting any changes. It covers coding standards, branch strategy, commit format, and pull request rules — including the current `feature/* → dev → main` flow and why `dev` exists earlier than originally planned.

---

## License

This project is for internal corporate use only. Property of Bimar / Arkas Holding.