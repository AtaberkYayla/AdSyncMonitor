# Setup and Configuration Guide

This document is written for a developer new to the project so they can set up and start developing **from scratch**. Every step is explained, and each command's purpose is stated.

---

## Table of Contents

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