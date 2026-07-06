
# Introduction 
TODO: Give a short introduction of your project. Let this section explain the objectives or the motivation behind this project. 

# Getting Started
TODO: Guide users through getting your code up and running on their own system. In this section you can talk about:
1.	Installation process
2.	Software dependencies
3.	Latest releases
4.	API references

# Build and Test
TODO: Describe and show how to build your code and run the tests. 

# Contribute
TODO: Explain how other users and developers can contribute to make your code better. 

If you want to learn more about creating good readme files then refer the following [guidelines](https://docs.microsoft.com/en-us/azure/devops/repos/git/create-a-readme?view=azure-devops). You can also seek inspiration from the below readme files:
- [ASP.NET Core](https://github.com/aspnet/Home)
- [Visual Studio Code](https://github.com/Microsoft/vscode)
- [Chakra Core](https://github.com/Microsoft/ChakraCore)

# StajAdSyncMonitor

An enterprise web application for monitoring and managing Active Directory (AD) user synchronization records. Developed as an internship project at **Bimar / Arkas Holding**.

---

##  Project Purpose

Track and manage AD user synchronization records (`ADUser` table) through a centralized interface. Each record represents a personnel change captured from Active Directory:

- **Insert (I)** — a new employee joined
- **Delete (D)** — an employee left
- **Modify (M)** — an existing employee's information changed

Every record has a **status** (`New`, `Completed`, `Error`) representing where it stands in the sync pipeline.

**In short:** a monitoring panel that lets operators easily manage the personnel join/leave/change queue.

---

##  Tech Stack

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
| Library | React | 18 |
| Build Tool | Vite | 5 |
| Language | JavaScript (with optional JSDoc type hints) | ES2022+ |
| Server State | TanStack Query (React Query) | 5.x |
| HTTP Client | Axios | Latest |

### DevOps & Infrastructure
| Purpose | Service |
|---|---|
| Source Control | Azure DevOps (Git) |
| Backend Deploy | Azure App Service *(planned)* |
| Frontend Deploy | Azure Static Web Apps *(planned)* |
| Database | Azure SQL Database *(planned)* |

---

##  Folder Structure

```
StajAdSyncMonitor/
│
├── backend/                              .NET solution
│   ├── StajAdSyncMonitor.sln             (or .slnx)
│   ├── src/
│   │   ├── StajAdSyncMonitor.Api/        Web API layer (controllers, DTOs, Program.cs)
│   │   └── StajAdSyncMonitor.Data/       Data layer (entity, DbContext, repository)
│   └── tests/
│       └── StajAdSyncMonitor.Tests/      xUnit test project
│
├── frontend/                             React + Vite project
│   ├── src/
│   │   ├── api/                          API client, endpoint functions
│   │   ├── components/                   Reusable UI components
│   │   ├── hooks/                        Custom React hooks (React Query wrappers)
│   │   ├── pages/                        Page components
│   │   ├── types/                        JSDoc type definitions
│   │   └── utils/                        Helper functions
│   ├── package.json
│   └── vite.config.js
│
├── database/                             SQL scripts
│   └── adsync_schema_script.sql          Table schema + sample data
│
├── docs/                                 Project documentation
│   ├── SETUP.md                          Detailed setup guide
│   └── ROADMAP.md                        Roadmap and work division
│
├── .gitignore
├── CONTRIBUTING.md                       Contribution guidelines
├── PLAN.md                               Execution plan (working style, cadence, DoD)
└── README.md                             This file
```

**Layer principle:** Dependency flows in one direction: `Api → Data` (Api knows Data; Data knows nothing). This lets the Data layer be tested independently and enables future extensions with different UI layers.

---

##  Quick Start

> For a step-by-step setup, see: **[docs/SETUP.md](docs/SETUP.md)**

Prerequisites (must be installed beforehand): **SQL Server Express**, **.NET 10 SDK**, **Node.js 20+**, **Git**, **SSMS**.

```powershell
# 1. Clone the repo
git clone <azure-devops-repo-url>
cd StajAdSyncMonitor

# 2. Create the database and load the schema (via SSMS)
#    - Right-click Databases > New Database > name it AdSync
#    - Open database/adsync_schema_script.sql and press F5

# 3. Run the backend
cd backend
dotnet restore
dotnet run --project src/StajAdSyncMonitor.Api

# → Scalar UI:  https://localhost:xxxx/scalar/v1

# 4. Run the frontend (in a separate terminal)
cd frontend
npm install
npm run dev

# → UI:  http://localhost:5173
```

---

##  Documentation

| Document | Content |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | Setup from scratch: prerequisites, step-by-step guide, connection string, troubleshooting |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Milestones, work division, architecture decisions |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Coding standards, git flow, commit format, PR rules |
| [PLAN.md](PLAN.md) | Execution plan: how we work, milestone lifecycle, cadence, Definition of Done |

---

##  Team

| Role | Person |
|---|---|
| Technical Lead | Özgür Demirtaş (Bimar) |
| Developer (Intern) | Yağmur |
| Developer (Intern) | Can Çolak |

---

##  Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting any changes. It covers coding standards, branch strategy, commit format, and pull request rules.

---

##  License

This project is for internal corporate use only. Property of Bimar / Arkas Holding.

