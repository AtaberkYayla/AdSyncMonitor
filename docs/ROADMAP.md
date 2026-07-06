# Project Roadmap and Work Division

This document is the reference for the project's **vision**, **milestones**, **work division**, and **architecture decisions**.

For contribution guidelines (coding standards, git flow, PR rules), see **[CONTRIBUTING.md](../CONTRIBUTING.md)**.

---

##  Table of Contents

1. [Vision](#1-vision)
2. [Milestones](#2-milestones)
3. [Work Division Model](#3-work-division-model)
4. [Feature Allocation](#4-feature-allocation)
5. [Architecture Decision Records (ADRs)](#5-architecture-decision-records-adrs)

---

## 1. Vision

**Make the corporate Active Directory user synchronization process transparent, manageable, and observable.**

Currently, records landing in the `ADUser` table (new employee = Insert, departing employee = Delete, updated employee = Modify) must be tracked manually. This project enables operators to:

- View records that are pending (`New`)
- Filter processed (`Completed`) and failed (`Error`) records
- Search by date range
- Comfortably browse large datasets with sorting and pagination

**Long-term goal:** Beyond read-only, operators may take action on records (update status, retry, manual override). This will be finalized with the Technical Lead, Özgür Demirtaş, in later phases.

---

## 2. Milestones

The project progresses **milestone by milestone**. At the end of each milestone, we demo to the Technical Lead (Özgür Demirtaş), gather feedback, then move to the next milestone. Dates are flexible — completion time depends on current load and the learning curve.

###  M0 — Setup and Scaffolding
**Goal:** Everyone starts with a running, "hello world"-level scaffold.

**Scope:**
- [x] Monorepo folder scaffold
- [x] SQL Server Express + AdSync database + sample data
- [x] Backend solution + 3 projects (Api, Data, Tests)
- [x] NuGet packages (EF Core, versioning, OpenAPI + Scalar, xUnit, Moq)
- [x] `Program.cs` configuration (DI, versioning, CORS, OpenAPI/Scalar)
- [x] Frontend Vite project + React Query + Axios setup
- [x] Hello world test: backend running + frontend able to ping backend

**Deliverable:** Backend running via `dotnet run`, frontend running via `npm run dev`. Scalar UI accessible at `/scalar/v1`.

---

###  M1 — Backend Read-Only (Status = New) - COMPLETE

**Goal:** An API endpoint that lists pending AD records with `Status = New` filtered.

**Scope:**
- [x] `ADUser` entity and `AdSyncDbContext`
- [x] Repository pattern (`IADUserRepository`, `ADUserRepository`)
- [x] DTOs (`ADUserDto`, `ADUserQueryParameters`, `PagedResult<T>`)
- [x] `GET /api/v1/adusers` endpoint:
  - [x] Filtering: `CreateTime` range, `ActionType` (I/D/M)
  - [x] Sorting: `CreateTime` (asc/desc), `EmployeeNumber`
  - [x] Pagination: `page`, `pageSize` (backend always returns a paged response)
- [x] Endpoint verified via Scalar UI (Swagger replaced per ADR-010)

**Deliverable:** ✅ Scalar UI confirms `/api/v1/adusers` returns `New` records with working filters, sorting, and pagination.

**Note:** Name/SurName "contains" filters (requested by Özgür Bey after this milestone was scoped) were not part of M1's original backend scope. These are added as part of M2 below.

---

###  M2 — Frontend Read-Only (Status = New)

**Goal:** A table UI where the user can filter and paginate.

**Scope:**
- API client (`api/adusers.js`)
- Custom hooks: `useAdUsers` (classic pagination) + `useAdUsersInfinite` (infinite scroll)
- Main page: `pages/ADUsersPage.jsx`
- `ADUserTable` component (columns: CreateTime, ActionType, EmployeeNumber, Manager, Status, etc.)
- Filter bar components:
  - `DateRangeFilter` — last 1 month, last 3 months, calendar picker
  - `SelectFilter` — dropdown for ActionType (I/D/M)
- `PaginationControls` — classic pagination buttons
- `PaginationModeToggle` — user can switch between classic / infinite scroll
- Total result count indicator (above the table: "N records found")

**Deliverable:** User can change filters, change pages, and switch between two pagination modes.

---

###  M3 — Status Filter Extension (Completed)

**Goal:** Support `Status = Completed` records.

**Scope:**
- Backend: `Status` parameter added to the query (`?status=New` or `?status=Completed`)
- Frontend: Status dropdown in `SelectFilter` (New / Completed / All)
- Default filter: `New` (user can change via dropdown)

**Deliverable:** User can view Completed or All records if they choose.

---

###  M4 — Polish and Tests

**Goal:** Polish the UI and add a safety net of tests.

**Scope:**
- Frontend:
  - Loading state (skeleton or spinner)
  - Error state (with retry button — for HTTP / network errors, not the `Error` status)
  - Empty state (when no results are found)
  - Responsive design (mobile / tablet)
  - Accessibility (aria-label, keyboard nav)
- Backend unit tests (repository level)
- Frontend smoke tests (optional if time permits)

**Deliverable:** Smooth UX, controlled HTTP error handling, tests providing a safety net.

---

###  M5 — Azure Deploy

**Goal:** Application runs on Azure.

**Scope:**
- Backend → Azure App Service
- Frontend → Azure Static Web Apps (or App Service)
- Database → Azure SQL Database (optional — instead of local SQL Express in production)
- Connection strings moved to Azure Configuration
- HTTPS enforcement, CORS whitelist
- Azure DevOps Pipeline (CI/CD)

**Deliverable:** A test environment URL accessible to the team.

---

###  M6 (Conditional) — Error Status Support

**Goal:** Extend status filtering to include `Error` records.

** This milestone is conditional.** It will be implemented near the end of the project **only if**:
- All previous milestones (M0–M5) are complete
- No blocking issues remain
- There is time before the project deadline

If any of these conditions are not met, this milestone is deferred as future work.

**Scope (if activated):**
- Backend: verify `Status = Error` is supported in the query
- Frontend: add `Error` option to the Status dropdown (New / Completed / Error / All)
- Optional: highlight Error rows visually (e.g., red badge)

**Deliverable:** Complete status filter coverage across all three states (New, Completed, Error).

---

## 3. Work Division Model

**Chosen model: B — Vertical (Feature-Based) — Both developers full-stack**

Each developer takes ownership of certain features across both **backend and frontend**. This way, both learn every layer and gain full ownership of their features.

### Why this model?

- **Learning:** In horizontal division one person only sees backend, the other only frontend. During an internship, both gaining full-stack experience is more valuable.
- **Independence:** Each person can deploy their own feature end-to-end.
- **Merge risk:** Since features are logically separated, they touch different files — conflicts are minimized.

### Shared / Common Areas

The following are not split by feature — both developers will touch or affect these:

- `Program.cs` (together, via PR)
- `ADUser` entity and `AdSyncDbContext`
- `IADUserRepository` interface
- Common DTOs (`PagedResult<T>`, `ADUserDto`)
- Frontend `api/client.js` (Axios instance)
- Global styling (Tailwind config, main CSS)

**Rule:** Talk within the team before changing shared files.

---

## 4. Feature Allocation

> **Status:** M0 and M1 are complete. Below is the detailed, step-by-step
> breakdown for **M2 — Frontend Read-Only (Status = New)**.

###  Yağmur — Filtering & Sorting Axis

**Backend (small addition to M1 scope):**
1. Add `Name` and `SurName` (both `string?`, "contains" match) to `ADUserQueryParameters`
2. Extend `ADUserRepository.GetAsync()` LINQ query with `Contains()` filters for Name/SurName
3. Verify via Scalar: `/api/v1/adusers?name=xxx&surname=yyy` returns filtered results

**Frontend — step by step:**
1. Create `api/adusers.js` — Axios wrapper function that calls `GET /api/v1/adusers` with query params (shared file, coordinate with Can before first commit)
2. Build `DateRangeFilter` component:
   - Preset buttons: last 1 day / last 1 week / last 1 month
   - Custom calendar picker (from/to)
3. Build `SelectFilter` component:
   - `ActionType` dropdown (UI shows Insert/Delete/Modify, sends I/D/M to backend)
4. Add `Name` and `SurName` text inputs (plain text fields, "contains" semantics — no dropdown needed)
5. Add a `Search` button that applies all filters at once (per Özgür Bey's requirement — filters should not auto-apply on every keystroke)
6. Implement filter state management (local component state is enough for M2; defer URL query param sync unless time allows)
7. Add clickable sorting on table column headers (`CreateTime`, `EmployeeNumber`) — coordinate with Can since headers live inside his `ADUserTable` component
8. Set default view: last 1 day, sorted by `CreateTime DESC`

###  Can — Data Display & Pagination Axis

**Backend:** none needed — pagination logic already complete in M1.

**Frontend — step by step:**
1. Build `ADUserTable` component:
   - Columns: CreateTime, ActionType, EmployeeNumber, Manager, Status (per Özgür Bey's list)
   - `Id` column hidden (not rendered)
   - ActionType displayed as Insert/Delete/Modify (map from I/D/M)
2. Build `useAdUsers` hook — classic pagination via React Query (`useQuery`, refetch on page change)
3. Build `useAdUsersInfinite` hook — infinite scroll via `useInfiniteQuery` + `IntersectionObserver`
4. Build `PaginationControls` component (prev / next / page number buttons) — used in classic mode
5. Build `PaginationModeToggle` — lets user switch classic ↔ infinite scroll
6. Implement dynamic page size: default = number of rows that fit the screen, max 30 (per Özgür Bey's requirement)
7. Add total result count indicator above the table ("N records found")

###  Together

1. Assemble `pages/ADUsersPage.jsx` — combines filter bar (Yağmur) + table + pagination (Can)
2. Agree on the shape of `api/adusers.js` before either person builds on top of it
3. Confirm default view behavior end-to-end: last 1 day, `CreateTime DESC`, page size fit-to-screen (max 30)

**Deliverable:** User can filter (Name, SurName, ActionType, CreateTime range), sort by column, and switch between classic/infinite pagination — all against live `New` records.
---

## 5. Architecture Decision Records (ADRs)

Short rationale for each decision — so if someone later asks "why is it done this way?", the answer is here.

### ADR-001: Monorepo Approach
Backend and frontend live in one repo (`backend/` and `frontend/` folders).
**Reason:** Enables collecting changes affecting both sides in a single PR, prevents configuration sprawl, and eases synchronous work between two interns.

### ADR-002: 3-Layer Backend (Api / Data / Tests)
3 projects instead of a full Clean Architecture with 5–6 projects.
**Reason:** Clean Architecture would be overengineering at this scale. Api ↔ Data separation is sufficient for testability. A `Services/` layer can be added later if the need arises.

### ADR-003: Repository Pattern
Controllers do not call `DbContext` directly — they go through `IADUserRepository`.
**Reason:** Testability (easy mocking), isolating logic from controllers, and small refactor cost if the data source changes later (e.g., an external API).

### ADR-004: DTO ≠ Entity
Clients receive `ADUserDto`, not the `ADUser` entity.
**Reason:** The database contains literal `"undefined"` strings — we can clean them to `null` for the client, control which fields are exposed, and keep the API contract stable even if the entity shape changes later.

### ADR-005: JavaScript (not TypeScript)
Frontend uses plain JS.
**Reason:** Team preference. Type safety may be added via optional JSDoc annotations in critical spots.

### ADR-006: TanStack Query
Server state managed via TanStack Query.
**Reason:** Caching, refetching, loading/error state, and pagination hooks come out of the box. Manual `useEffect + fetch` becomes messy with multiple filter/sort combinations.

### ADR-007: API Versioning (/api/v1/)
Endpoint URLs carry a version prefix.
**Reason:** A future v2 can be released without breaking backward compatibility. Standard practice for corporate APIs.

### ADR-008: Two Pagination Modes
Classic pagination + infinite scroll — both, user-selectable.
**Reason:** User preference during requirements gathering was unclear; supporting both and leaving the final decision to the user. Backend serves both from the same endpoint (returns `page` + `pageSize`); only the frontend consumption differs.

### ADR-009: Order of Status Support (New → Completed → Error conditional)
Implement `Status = New` first, then `Completed`. `Error` is implemented only near project end if no blocking issues remain and time permits (see M6).
**Reason:** The main use case is tracking `New` records. Iterative delivery — one working feature is better than three half-baked ones. Error handling is a stretch goal, not a core success criterion.

### ADR-010: Built-in OpenAPI + Scalar (instead of Swashbuckle)
API documentation is served via .NET 10's built-in `Microsoft.AspNetCore.OpenApi` package for schema generation, and `Scalar.AspNetCore` for the UI.
**Reason:** Swashbuckle had version conflicts with .NET 10 preview during setup (Microsoft.OpenApi 3.x breaking changes). The built-in OpenAPI package is officially maintained by the .NET team and is the future-proof choice. Scalar is a modern, well-maintained UI alternative to Swagger UI. Endpoints: `/openapi/v1.json` (raw spec) and `/scalar/v1` (UI).

---

##  Updating the ADR Log

When a new architecture decision is made (a new library is adopted, a pattern changes, etc.), add a new ADR to the [Architecture Decision Records](#5-architecture-decision-records-adrs) section of this roadmap. **Keep the decision log up to date** — it is the key to project comprehensibility.
