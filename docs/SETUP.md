# Setup and Configuration Guide

This document is written for a developer new to the project so they can set up and start developing **from scratch**. Every step is explained, and each command's purpose is stated.

---

##  Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Cloning the Repository](#2-cloning-the-repository)
3. [Database Setup](#3-database-setup)
4. [Backend Setup](#4-backend-setup)
5. [Frontend Setup](#5-frontend-setup)
6. [Running the Project](#6-running-the-project)
7. [Running Tests](#7-running-tests)
8. [Environment / Connection String Management](#8-environment--connection-string-management)
9. [Common Issues](#9-common-issues)

---

## 1. Prerequisites

Before setting up the project, make sure the following are installed on your machine:

### 1.1 Operating System
- **Windows 10** or **Windows 11** (Windows is recommended because the project uses SQL Server Express)

### 1.2 Software

| Software | Version | Download Link |
|---|---|---|
| **SQL Server Express** | 2019 or 2022 | [Microsoft SQL Server Downloads](https://www.microsoft.com/sql-server/sql-server-downloads) |
| **SQL Server Management Studio (SSMS)** | 20 or 21 | [SSMS Download](https://learn.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms) |
| **.NET SDK** | 10.0 | [.NET 10 Download](https://dotnet.microsoft.com/download) |
| **Node.js** | 20 LTS or newer | [Node.js Download](https://nodejs.org/) |
| **Git** | Any recent version | [Git for Windows](https://git-scm.com/download/win) |
| **Visual Studio 2022** *(recommended)* | 17.12+ | [Visual Studio Download](https://visualstudio.microsoft.com/) |
| **VS Code** *(alternative)* | Latest | [VS Code Download](https://code.visualstudio.com/) |
| **SourceTree** *(optional)* | Latest | [SourceTree](https://www.sourcetreeapp.com/) |

### 1.3 Verifying Installation

Open PowerShell and run the following commands to verify each tool is installed correctly:

```powershell
# List installed .NET SDK versions
dotnet --list-sdks

# Node.js and npm versions
node --version
npm --version

# Git version
git --version
```

**Expected output (example):**
```
10.0.109 [C:\Program Files\dotnet\sdk]
10.0.301 [C:\Program Files\dotnet\sdk]

v20.11.0
10.2.4

git version 2.44.0.windows.1
```

If `dotnet` is not found, restart PowerShell (newly installed tools require a PATH refresh).

---

## 2. Cloning the Repository

### 2.1 Clone from Azure DevOps

1. Navigate to the project in Azure DevOps: `dev.azure.com/<organization>/<project>/_git/StajAdSyncMonitor`
2. Click the **Clone** button in the top right
3. Copy the HTTPS URL

### 2.2 Clone via Terminal

Clone the repo into a folder of your choice (example: `C:\Users\<username>\`):

```powershell
cd C:\Users\<username>
git clone <azure-devops-url>
cd StajAdSyncMonitor
```

On first clone, **Azure DevOps** will prompt for authentication. You can use a Personal Access Token (PAT) or sign in through the browser.

### 2.3 Configure Git Identity

If this is your first time using Git:

```powershell
git config --global user.name "First Last"
git config --global user.email "user@arkas.com"
```

---

## 3. Database Setup

### 3.1 Verify SQL Server Express Is Running

Press the Windows key, type **"SQL Server Configuration Manager"**, and open it. Under **SQL Server Services**, `SQL Server (SQLEXPRESS)` (or similar) should be in the `Running` state. If not, right-click > Start.

> **Note:** During installation you may have chosen an instance name like `SQLEXPRESS` or `SQLEXPRESS02`. It is important to use this correct name in the backend's `appsettings.json`.

### 3.2 Connect via SSMS

1. Open SSMS
2. In the **Connect to Server** dialog:
   - **Server type:** Database Engine
   - **Server name:** `localhost\SQLEXPRESS` (adjust to your own instance name — e.g., `localhost\SQLEXPRESS02`)
   - **Authentication:** Windows Authentication
3. Click **Connect**

### 3.3 Create the Database

In the left **Object Explorer** pane:

1. Right-click **Databases** > **New Database**
2. **Database name:** `AdSync`
3. Click **OK**

Alternatively, open a query window (`New Query`) and execute (F5):

```sql
CREATE DATABASE AdSync;
```

### 3.4 Load the Schema and Sample Data

1. Go to **File > Open > File** and open `database/adsync_schema_script.sql`
2. In the top dropdown, make sure the active database is **AdSync** (it defaults to `master`)
3. Execute with **F5**

**Expected result:** `Commands completed successfully` at the bottom. The script creates the table and inserts 7 rows of sample data.

### 3.5 Verify

Open a new query window and execute:

```sql
USE AdSync;
SELECT COUNT(*) AS TotalRows FROM dbo.ADUser;
SELECT TOP 5 Id, EmployeeNumber, ActionType, Status, CreateTime
FROM dbo.ADUser
ORDER BY Id;
```

**Expected:** `TotalRows = 7` and 5 rows of sample data (some `Completed`, some `New`).

---

## 4. Backend Setup

The backend is a .NET solution containing 3 projects:

- `StajAdSyncMonitor.Api` — Web API (controllers, DTOs)
- `StajAdSyncMonitor.Data` — EF Core, entities, repositories
- `StajAdSyncMonitor.Tests` — xUnit test project

### 4.1 Restore NuGet Packages

```powershell
cd backend
dotnet restore
```

This command downloads all NuGet packages referenced in the `.csproj` files. The first run may take a while.

### 4.2 Configure the Connection String

Open `backend/src/StajAdSyncMonitor.Api/appsettings.Development.json` and set the following:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=AdSync;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

>  **!!** Change the instance name to match your setup!** If you use `SQLEXPRESS02`, it should be `Server=localhost\\SQLEXPRESS02`.
>
> **Note:** In JSON, use double backslashes `\\` instead of a single `\` (escaping).

### 4.3 Build

```powershell
dotnet build
```

**Expected output:**
```
Build succeeded.
    0 Warning(s)
    0 Error(s)
```

Warnings are usually acceptable, but any errors must be resolved (usually a NuGet compatibility issue).

### 4.4 Install the dotnet-ef Tool (for migrations)

```powershell
dotnet tool install --global dotnet-ef
```

If already installed: `dotnet tool update --global dotnet-ef`

---

## 5. Frontend Setup

### 5.1 Install Dependencies

```powershell
cd frontend
npm install
```

This downloads all dependencies from `package.json` into `node_modules/`. First run takes a few minutes.

### 5.2 Environment File

Create `frontend/.env.development` (overwrite if it exists):

```
VITE_API_BASE_URL=https://localhost:7050/api/v1
```

> **!! The backend port may vary based on `backend/src/StajAdSyncMonitor.Api/Properties/launchSettings.json`. Check your own port.

---

## 6. Running the Project

### 6.1 Backend

**Terminal 1** — from the `backend` folder:

```powershell
cd backend
dotnet run --project src/StajAdSyncMonitor.Api
```

You should see output similar to:

```
Now listening on: https://localhost:7050
Now listening on: http://localhost:5050
Application started. Press Ctrl+C to shut down.
```

**Verify:** Navigate to `https://localhost:7050/scalar/v1` in your browser. The Scalar UI should open and list the available endpoints. The raw OpenAPI JSON is at `https://localhost:7050/openapi/v1.json`.

> If you see an **HTTPS certificate warning**, trust the dev certificate:
> ```powershell
> dotnet dev-certs https --trust
> ```

### 6.2 Frontend

**Terminal 2** — from the `frontend` folder:

```powershell
cd frontend
npm run dev
```

You should see output similar to:

```
  VITE v5.x.x  ready in 342 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Navigate to `http://localhost:5173` — the React app should open.

---

## 7. Running Tests

### 7.1 Backend Tests (xUnit)

```powershell
cd backend
dotnet test
```

Expected output: `Passed: N, Failed: 0`.

### 7.2 Running a Specific Test

```powershell
dotnet test --filter "FullyQualifiedName~ADUserRepositoryTests"
```

### 7.3 Frontend Tests

*(This section will be updated once a frontend test framework is chosen — likely Vitest.)*

---

## 8. Environment / Connection String Management

### 8.1 Development

- Backend: connection string in `appsettings.Development.json`
- Frontend: `VITE_API_BASE_URL` in `.env.development`

**These files should be added to `.gitignore`** (as they may contain sensitive information). The repo-tracked `appsettings.json` should contain only an empty template; the real connection string stays local.

### 8.2 Production (Azure)

When deployed to Azure App Service, the connection string is set:

- **Backend:** Azure Portal > App Service > Configuration > Connection Strings
- **Frontend:** Azure Static Web Apps > Configuration → set `VITE_API_BASE_URL`

**Rule of thumb:** Never commit production credentials to the repo.

### 8.3 appsettings Priority

.NET loads settings in the following order (later ones override earlier ones):

1. `appsettings.json`
2. `appsettings.<Environment>.json` (e.g., `Development`, `Production`)
3. Environment variables
4. Command-line arguments

That means environment variables in Azure will override any value in the file.

---

## 9. Common Issues

### ❌ `dotnet` command not found
**Fix:** Restart PowerShell. If it still doesn't work, verify that .NET SDK is in your PATH (Environment Variables > System > Path should contain `C:\Program Files\dotnet\`).

### ❌ SQL error: `Cannot open database "AdSync"`
**Fix:** You forgot to create the database. See [3.3 Create the Database](#33-create-the-database).

### ❌ SQL error: `A network-related or instance-specific error`
**Fix:** SQL Express may not be running. Start the service via Configuration Manager. Also make sure **TCP/IP protocol** is enabled (Configuration Manager > SQL Native Client > Protocols).

### ❌ HTTPS certificate error (backend)
**Fix:**
```powershell
dotnet dev-certs https --clean
dotnet dev-certs https --trust
```

### ❌ CORS error (frontend calling backend)
**Fix:** In `Program.cs`, ensure the CORS policy allows the frontend origin (default `http://localhost:5173`).

### ❌ `npm install` is very slow or fails
**Fix:**
- Antivirus can slow down `node_modules/` writes; temporarily disable
- Corporate proxy: `npm config set proxy http://proxy.arkas.com:8080`
- Alternatively try `npm ci` for a clean install

### ❌ Port conflict
**Fix:**
- To change the backend port: `backend/src/StajAdSyncMonitor.Api/Properties/launchSettings.json`
- To change the frontend port: `server.port` in `frontend/vite.config.js`

### ❌ Git push error: `Authentication failed`
**Fix:** Create a Personal Access Token (PAT) for Azure DevOps:
1. Azure DevOps > User Settings > Personal Access Tokens
2. **New Token**, scope: `Code (read & write)`
3. Use the token as your password when pushing

### ❌ NuGet package version conflict (e.g., Warning NU1608)
**Fix:** Update packages in the `.csproj` to the latest stable version:
```powershell
dotnet list package --outdated
dotnet add package <PackageName> --version <NewVersion>
```

---

##  Getting Help

If you run into a problem:

1. Check [Common Issues](#9-common-issues) in this document first
2. Ask a teammate (Yağmur / Can)
3. Ask Özgür Demirtaş (Technical Lead)
4. Google / Stack Overflow / official docs
