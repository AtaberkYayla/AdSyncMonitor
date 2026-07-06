# Project Roadmap and Work Division

This document is the reference for the project's **vision**, **milestones**, **work division**, and **architecture decisions**.

For contribution guidelines (coding standards, git flow, PR rules), see **[CONTRIBUTING.md](../CONTRIBUTING.md)**.

---

## Table of Contents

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

### M0 — Setup and Scaffolding ✅ COMPLETE

**Goal:** Everyone starts with a running, "hello world"-level scaffold.

**Scope:**
- [x] Monorepo folder scaffold
- [x] SQL Server Express + AdSync database + sample data
- [x] Backend solution + 3 projects (Api, Data, Tests)
- [x] NuGet packages (EF Core, versioning, OpenAPI + Scalar, xUnit, Moq)
- [x] `Program.cs` configuration (DI, versioning, CORS, OpenAPI/Scalar)
- [x] Frontend Vite project + React Query + Axios setup
- [x] Hello world test: backend running + frontend able to ping backend

**Deliverable:** ✅ Backend running via `dotnet run`, frontend running via `npm run dev`. Scalar UI accessible at `/scalar/v1`.

---

### M1 — Backend Read-Only (Status = New) ✅ COMPLETE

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

**Note:** This endpoint was further extended during M2 (Name/SurName filters, a general multi-field search, and additional sort fields). See M2 below and ADR-011/ADR-012.

---

### M2 — Frontend Read-Only (Status = New) 🔄 IN PROGRESS

**Goal:** A table UI where the user can filter and paginate.

**Status as of 2026-07-06:**
- **Filtering & Sorting axis (Yağmur):** ✅ Complete, backend + frontend
- **Display & Pagination axis (Can):** ✅ Built independently, pending review/merge
- **Merge:** 🔄 Both axes pushed to separate branches; team has agreed to merge and resolve conflicts together to reach one final UI (see "Together" in §4)

**Backend scope (extends M1's endpoint):**
- [x] `Name` and `SurName` "contains" filters added to `ADUserQueryParameters` / `ADUserRepository`
- [x] General `Search` parameter added — matches across Name, SurName, City, Office, Company, Department, Title, Manager, DisplayName (**deviation from original plan**, see ADR-011)
- [x] Sort field allowlist extended beyond CreateTime/EmployeeNumber to include Name, SurName, Status, City, Department, Title, Company, Office, Manager (**deviation from original plan**, see ADR-012)
- [x] `Status` sort uses a custom workflow-order rank (New → Completed → Error) instead of alphabetical

**Frontend scope — Filtering & Sorting axis (Yağmur), step by step:**
1. [x] `api/adusers.js` — Axios wrapper for `GET /api/v1/adusers`
2. [x] `DateRangeFilter` component — presets: last 1 day / 1 week / 1 month / 3 months / 6 months / 1 year / all time, plus custom date-only pickers; clicking a preset searches immediately (no need to press Search)
3. [x] `SelectFilter` component — reusable dropdown, used for both ActionType and Sort field
4. [x] `TextFilter` component — reusable text input with optional regex validation (used for Name/SurName with a letters-only pattern; general Search field has no pattern restriction)
5. [x] `FilterBar` component — combines a prominent general Search bar (top) with Name/SurName/ActionType/DateRange/Sort controls (below, separated by a divider)
6. [x] Search applies on button click **or** Enter key (form submit), not on every keystroke, per Özgür Bey's requirement
7. [x] Sort by field + direction controls added (direction label adapts per field: "New → Old" for CreateTime, "A → Z" for text fields, workflow order for Status)
8. [x] Default view: last 1 day, sorted by `CreateTime DESC`
9. [x] `ResultsPreviewTable` — a temporary results table built to visually verify filters during development (formatted dates, colored ActionType badges, "undefined" cleanup). **This overlaps with Can's Display axis work** — see merge note below.

**Frontend scope — Display & Pagination axis (Can):**
- [x] `ADUserTable` component — built independently, not yet reviewed together
- [ ] `useAdUsers` hook (classic pagination via React Query) — status to confirm with Can
- [ ] `useAdUsersInfinite` hook (infinite scroll) — status to confirm with Can
- [ ] `PaginationControls` component — status to confirm with Can
- [ ] `PaginationModeToggle` — status to confirm with Can
- [ ] Dynamic page size (fit to screen, max 30) — status to confirm with Can

**Process note:** Because both developers worked on filtering/display somewhat in parallel, there are now two overlapping table implementations (Yağmur's `ResultsPreviewTable`, Can's `ADUserTable`). The team has agreed **not** to discard either version unilaterally — both branches (`feature/adusers-filtering-frontend`, `feature/adusers-display-frontend`) will be merged together, conflicts resolved jointly, and the final `ADUserTable` will combine the better parts of both (Can's data-fetching/pagination logic + Yağmur's formatting/styling). **Lesson for future milestones:** agree on shared component ownership *before* starting parallel work, not after.

**Deliverable (target):** User can filter (general search, Name, SurName, ActionType, CreateTime range), sort by any of the extended fields, and switch between classic/infinite pagination — all against live `New` records, in one unified table.

---

### M3 — Status Filter Extension (Completed)

> **Provisional breakdown** — not yet started. Steps below are a first draft; will be refined with Özgür Bey when this milestone begins, following the same step-by-step format used for M2.

**Goal:** Support `Status = Completed` records.

**Scope:**
1. Backend: confirm `Status` is already accepted as a query parameter (it exists as a DB column; verify whether `ADUserQueryParameters` needs an explicit `Status` field or whether the hardcoded `Status == "New"` filter in `ADUserRepository` needs to become parameterized)
2. Backend: default to `Status = New` if no status is specified, to preserve current behavior
3. Frontend: add a `Status` option to `SelectFilter` (New / Completed / All)
4. Frontend: wire the Status dropdown into `FilterBar`'s compiled filters
5. Verify: switching to "Completed" or "All" returns the expected records via the existing table

**Deliverable:** User can view Completed or All records if they choose.

---

### M4 — Polish and Tests

> **Provisional breakdown** — not yet started.

**Goal:** Polish the UI and add a safety net of tests.

**Scope:**
1. Frontend: loading state (skeleton or spinner) during API calls
2. Frontend: error state with retry button (for HTTP/network errors — not the `Error` status value)
3. Frontend: empty state when no results are found (already partially covered by `ResultsPreviewTable`'s "No records match" message — revisit once merged with Can's table)
4. Frontend: responsive design pass (mobile/tablet breakpoints)
5. Frontend: accessibility pass (aria-labels, keyboard navigation)
6. Backend: unit tests at the repository level (xUnit + Moq, target ≥70% coverage per original setup)
7. Frontend: smoke tests (optional, only if time permits)

**Deliverable:** Smooth UX, controlled HTTP error handling, tests providing a safety net.

---

### M5 — Azure Deploy

> **Provisional breakdown** — not yet started.

**Goal:** Application runs on Azure.

**Scope:**
1. Backend → Azure App Service
2. Frontend → Azure Static Web Apps (or App Service)
3. Database → Azure SQL Database (optional — instead of local SQL Express in production)
4. Move connection strings to Azure Configuration (App Settings / Key Vault)
5. Enforce HTTPS, configure CORS whitelist for production origin
6. Set up Azure DevOps Pipeline (CI/CD)

**Deliverable:** A test environment URL accessible to the team.

---

### M6 (Conditional) — Error Status Support

**Goal:** Extend status filtering to include `Error` records.

**This milestone is conditional.** It will be implemented near the end of the project **only if**:
- All previous milestones (M0–M5) are complete
- No blocking issues remain
- There is time before the project deadline

If any of these conditions are not met, this milestone is deferred as future work.

**Scope (if activated):**
1. Backend: verify `Status = Error` is supported in the query
2. Frontend: add `Error` option to the Status dropdown (New / Completed / Error / All)
3. Optional: highlight Error rows visually (e.g., red badge)

**Deliverable:** Complete status filter coverage across all three states (New, Completed, Error).

---

## 3. Work Division Model

**Chosen model: B — Vertical (Feature-Based) — Both developers full-stack**

Each developer takes ownership of certain features across both **backend and frontend**. This way, both learn every layer and gain full ownership of their features.

### Why this model?

- **Learning:** In horizontal division one person only sees backend, the other only frontend. During an internship, both gaining full-stack experience is more valuable.
- **Independence:** Each person can deploy their own feature end-to-end.
- **Merge risk:** Since features are logically separated, they touch different files — conflicts are minimized.

### Lesson learned during M2

Despite the vertical split, both developers ended up building overlapping table/display components in parallel, because the boundary between "filtering result preview" and "the real display table" wasn't agreed on upfront. **Going forward:** before starting parallel work on a milestone, explicitly confirm who owns which *component files*, not just which *axis* — this prevents duplicate work discovered only at merge time.

### Shared / Common Areas

The following are not split by feature — both developers will touch or affect these:

- `Program.cs` (together, via PR)
- `ADUser` entity and `AdSyncDbContext`
- `IADUserRepository` interface
- Common DTOs (`PagedResult<T>`, `ADUserDto`)
- Frontend `api/client.js` (Axios instance)
- Global styling (main CSS)

**Rule:** Talk within the team before changing shared files.

---

## 4. Feature Allocation

> **Status:** M0 and M1 are complete. M2 is in progress — Filtering & Sorting axis (Yağmur) is functionally complete; Display & Pagination axis (Can) was built independently and is pending joint review/merge.

### Yağmur — Filtering & Sorting Axis ✅ Complete

**Backend (extends M1 scope):**
1. [x] Added `Name` and `SurName` (`string?`, "contains" match) to `ADUserQueryParameters`
2. [x] Extended `ADUserRepository.GetAsync()` LINQ query with `Contains()` filters for Name/SurName
3. [x] Added a general `Search` parameter matching across 9 fields (Name, SurName, City, Office, Company, Department, Title, Manager, DisplayName)
4. [x] Extended the sort field allowlist (Name, SurName, Status, City, Department, Title, Company, Office, Manager) with a custom workflow-order rule for Status
5. [x] Verified all of the above via Scalar

**Frontend:**
1. [x] `api/adusers.js`
2. [x] `DateRangeFilter` — 7 presets + custom date pickers, immediate search on preset click
3. [x] `SelectFilter` — reusable, used for ActionType and Sort field
4. [x] `TextFilter` — reusable, regex-validated for Name/SurName, unrestricted for general Search
5. [x] `FilterBar` — general search bar (prominent, top) + advanced filters (Name, SurName, ActionType, DateRange, Sort) below a divider
6. [x] Search-on-submit behavior (button click or Enter), no auto-apply per keystroke
7. [x] Default view: last 1 day, sorted `CreateTime DESC`
8. [x] Temporary `ResultsPreviewTable` for testing (to be reconciled with Can's `ADUserTable`, see below)

### Can — Data Display & Pagination Axis 🔄 Built, pending joint review

**Backend:** none needed — pagination logic already complete in M1.

**Frontend:**
1. [x] `ADUserTable` component — built independently
2. [ ] `useAdUsers` hook (classic pagination) — status to confirm
3. [ ] `useAdUsersInfinite` hook (infinite scroll) — status to confirm
4. [ ] `PaginationControls` — status to confirm
5. [ ] `PaginationModeToggle` — status to confirm
6. [ ] Dynamic page size (fit to screen, max 30) — status to confirm
7. [ ] Total result count indicator — status to confirm (currently shown ad-hoc in `ADUsersPage`)

### Together — Merge Plan (current step)

1. [x] Yağmur pushed filtering/sorting work to `feature/adusers-filtering-frontend`
2. [x] Can pushed display/table work to `feature/adusers-display-frontend`
3. [ ] Merge the two branches, resolve conflicts jointly (both present), decide component-by-component which version (or combination) becomes final — priority: keep Can's data-fetching/pagination logic, keep Yağmur's formatting/styling where it overlaps
4. [ ] Assemble the final `pages/ADUsersPage.jsx` combining `FilterBar` + the agreed-upon `ADUserTable`
5. [ ] Confirm default view behavior end-to-end: last 1 day, `CreateTime DESC`, page size fit-to-screen (max 30)
6. [ ] Open one PR from the merged branch into `dev`

**Deliverable (target):** User can filter (general search, Name, SurName, ActionType, CreateTime range), sort by any supported column, and switch between classic/infinite pagination — all against live `New` records, in one unified, reviewed table.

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

### ADR-011: General Multi-Field Search Parameter
In addition to the planned Name/SurName filters, a `Search` query parameter was added that matches (OR logic) across Name, SurName, City, Office, Company, Department, Title, Manager, and DisplayName.
**Reason:** During M2 frontend testing, a single "search everything" field was found more user-friendly than requiring the operator to know which specific field a term belongs to (e.g., searching a city name without knowing it's a "City" filter). This was not in the original M1/M2 scope as defined with Özgür Bey — added based on usability testing during development. **Should be confirmed with Özgür Bey** at the next demo.

### ADR-012: Extended Sortable Fields (beyond CreateTime/EmployeeNumber)
The sort field allowlist was extended to include Name, SurName, Status, City, Department, Title, Company, and Office/Manager. Status sorting uses a custom workflow-order rank (New → Completed → Error) rather than alphabetical order.
**Reason:** Once more columns became visible in the results table, restricting sorting to only two fields felt arbitrary. Extending the allowlist was low-cost (same LINQ pattern, just more `switch` cases) and gives the operator more flexibility. **Not in original M1/M2 scope** — flagged here for visibility, and should be confirmed with Özgür Bey that this extra flexibility is desired (vs. keeping the UI simpler with fewer sort options).

---

## Updating the ADR Log

When a new architecture decision is made (a new library is adopted, a pattern changes, etc.), add a new ADR to the [Architecture Decision Records](#5-architecture-decision-records-adrs) section of this roadmap. **Keep the decision log up to date** — it is the key to project comprehensibility.