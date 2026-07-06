# Contributing to StajAdSyncMonitor

Thank you for contributing to this project! This document defines the **coding standards**, **branching strategy**, **commit conventions**, and **pull request rules** used in this repo.

Please read this document before submitting your first change.

---

## Table of Contents

1. [Coding Standards](#1-coding-standards)
2. [Git Flow and Branch Strategy](#2-git-flow-and-branch-strategy)
3. [Commit Message Format](#3-commit-message-format)
4. [Pull Request Rules](#4-pull-request-rules)
5. [Quality Control Checklist](#5-quality-control-checklist)
6. [Review Etiquette](#6-review-etiquette)

---

## 1. Coding Standards

### 1.1 General

- **Code comments:** English
- **Variable and method names:** English, self-documenting
- **User-facing UI text:** English (matches the current frontend; revisit if a Turkish-facing UI requirement emerges)
- **Log messages:** English
- **Git commit messages:** English
- **PR title / description:** English (Turkish clarification may be added)

### 1.2 C# (Backend)

- **PascalCase:** class, method, property, public field
- **camelCase:** local variable, parameter, private field
- **_camelCase:** private field (optional underscore prefix)
- **Interface prefix:** `I` (e.g., `IADUserRepository`)
- **Async methods end with `Async`:** `GetAsync()`, `FindByIdAsync()`
- **Prefer small methods.** If a method exceeds 30–40 lines, consider refactoring
- **`var` usage** is fine when the type is obvious from the right-hand side
- **Use `null` propagation and null-conditional operators** where they improve readability (`user?.Name`)
- **Braces on their own line** (Allman style — .NET default)
- **Entity vs. DTO naming:** entities and their corresponding DTOs share the same domain prefix (e.g., `ADUser` entity → `ADUserDto`, `ADUserQueryParameters`), not a generic name like `User*` — this avoids ambiguity as the domain grows (see ROADMAP.md ADR-004)
- **DTOs/query models currently live in `Data/Models/`, not `Api/DTOs/`** — this was a deliberate deviation from the original plan to keep the dependency direction correct (`Api → Data`, never the reverse); a repository interface that accepts a query DTO needs that DTO to live in `Data`, not `Api`. If you're looking for DTOs and don't see an `Api/DTOs/` folder, check `Data/Models/` instead.

**Example:**

```csharp
public class ADUserRepository : IADUserRepository
{
    private readonly AdSyncDbContext _db;

    public ADUserRepository(AdSyncDbContext db)
    {
        _db = db;
    }

    public async Task<PagedResult<ADUser>> GetAsync(
        ADUserQueryParameters queryParams,
        CancellationToken cancellationToken = default)
    {
        var query = _db.ADUsers.AsNoTracking().AsQueryable();
        // ...
    }
}
```

### 1.3 JavaScript (Frontend)

- **camelCase:** variables, functions
- **PascalCase:** React components
- **UPPER_SNAKE_CASE:** constants
- **Component files use `.jsx`**, utility functions use `.js`
- **Named exports** for utility modules; **default export** for components/pages
- **Prop validation:** via JSDoc
- **Hook names start with `use`**
- **Use arrow functions or function declarations** for components — both appear in the codebase so far; prefer consistency within a single file
- **Destructure props** at the function signature
- **Reusable filter/input components go in `components/filters/`**, results/display components in `components/results/` (or a similarly named folder once the display axis's components land) — keep component folders organized by concern, not by which developer wrote them

**Example:**

```jsx
// components/filters/SelectFilter.jsx

/**
 * @param {Object} props
 * @param {string} props.label
 * @param {string|null} props.value
 * @param {Array<{value: string, label: string}>} props.options
 * @param {(value: string|null) => void} props.onChange
 */
export default function SelectFilter({ label, value, options, onChange }) {
  // ...
}
```

### 1.4 SQL

- **UPPER CASE:** SQL keywords (`SELECT`, `FROM`, `WHERE`)
- **PascalCase:** table and column names (consistent with existing schema)
- **Use aliases in JOINs** — not single letters but meaningful (e.g., `usr` instead of `u`)
- **One clause per line** for readability

**Example:**

```sql
SELECT usr.Id, usr.EmployeeNumber, usr.Status
FROM dbo.ADUser AS usr
WHERE usr.Status = 'New'
  AND usr.CreateTime >= DATEADD(MONTH, -1, GETDATE())
ORDER BY usr.CreateTime DESC;
```

---

## 2. Git Flow and Branch Strategy

> **This section reflects the actual, current flow — it deviates from the original plan in two ways, both explained below.** The original plan was `feature/* → master` directly, with a `dev` integration branch introduced only around M4–M5 (near deployment). In practice:
> 1. The repository was migrated to a new Azure DevOps repo mid-project (access to the original was restricted). History was preserved via a mirror push; the new repo's default branch is named **`main`**, not `master`. Treat `main` as the same role `master` played in the original plan.
> 2. The `dev` branch was introduced **earlier than planned**, right after M1, because the team does not have permission to configure Azure DevOps branch policies (e.g., "require 1 approval before merge") on this repo. Without that enforcement, merging feature work directly into `main` felt too risky — `dev` acts as an integration/testing buffer so `main` stays reliably deployable at all times.

### 2.1 Branch Naming

- `main` — Stable branch. Only updated from `dev`, after both developers have run and tested the integrated result locally. Direct push is avoided by convention (not enforced by tooling).
- `dev` — Integration branch. Feature branches merge here first via PR. This is where in-progress, mutually-tested work lives.
- `feature/<description>` — New feature (e.g., `feature/adusers-filtering-frontend`)
- `fix/<description>` — Bug fix (e.g., `fix/pagination-off-by-one`)
- `chore/<description>` — Configuration, dependency, refactor (e.g., `chore/update-nuget-packages`)
- `docs/<description>` — Docs-only changes (e.g., `docs/update-setup-guide`)
- `refactor/<description>` — Refactoring without behavioral change
- `archive/<description>` — *(as-needed)* preserves a superseded implementation for reference before it's removed from the active branch, so no work is silently lost when two people build overlapping components in parallel

### 2.2 Standard Flow

```bash
# 1. Pull the latest dev (not main — dev is where active work integrates)
git checkout dev
git pull origin dev

# 2. Create a new branch
git checkout -b feature/adusers-filter-builder

# 3. Make your changes, commit
git add .
git commit -m "feat: add filter builder for ADUsers query"

# 4. Push
git push -u origin feature/adusers-filter-builder

# 5. Open a Pull Request in Azure DevOps, target: dev
# 6. Merge into dev after review (see §2.4 on what "review" means here)
# 7. Keep the feature branch - for control and future problem control
```

### 2.3 Keeping Your Branch Up to Date

If your feature branch has been open for a while, regularly pull from `dev`:

```bash
git checkout feature/my-feature
git merge dev
# Resolve conflicts if any, then continue
```

If two feature branches end up with substantial overlap (e.g., two developers independently built a similar component), merge them into each other and resolve conflicts **together, in the same room/call** — don't have one person unilaterally decide which version to discard. See the M2 retrospective note in ROADMAP.md §3 for why this matters.

### 2.4 Branch Policies — Current Reality

- Azure DevOps branch policies (required reviewers, build validation, etc.) **cannot be configured on this repo** due to permission restrictions on the team's accounts.
- In place of tooling enforcement, the team follows a **manual discipline**:
  - PRs into `dev` should have at least one teammate look at the "Files changed" diff and comment or give a verbal/chat thumbs-up before merging, even though Azure DevOps won't block the merge if they don't.
  - PRs into `main` happen only after **both developers** have pulled `dev` locally and confirmed the app runs end-to-end (backend + frontend) — this substitutes for a CI build-validation gate we don't have.
- If Azure DevOps permissions change in the future (e.g., Serkan Bey or Özgür Bey grants branch policy configuration rights), formalize this into required-reviewer + build-validation policies and simplify this section accordingly.

---

## 3. Commit Message Format

We use the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>: <short description in present tense>

[optional body]

[optional footer]
```

### 3.1 Types

| Type | Usage |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `refactor` | Code change that does not affect behavior |
| `chore` | Configuration, dependencies, meta |
| `docs` | Documentation only |
| `test` | Adding or fixing tests |
| `style` | Formatting, whitespace, semicolons (no logic change) |
| `perf` | Performance improvement |
| `build` | Build system or CI changes |

### 3.2 Rules

- Present tense: "add" not "added"
- Lowercase after the colon
- No trailing period
- 72 character limit for the subject line
- Body (optional) wraps at 72 characters and explains the "why", not the "what"

### 3.3 Examples

✅ Good:
```
feat: add pagination to ADUsers endpoint
fix: correct off-by-one error in page calculation
refactor: extract filter logic into separate builder class
chore: update EF Core to 10.0.1
docs: add troubleshooting section to SETUP guide
test: add unit tests for ADUserRepository
```

❌ Avoid:
```
"update"                          ← update what?
"fix stuff"                       ← fix what?
"WIP"                             ← WIP should not reach dev/main
"finally works!!!"                ← unprofessional
"Yağmur commit"                   ← author info is in metadata
```

### 3.4 Commit with Body Example

```
feat: add date range filter to ADUsers query

The filter accepts optional `createTimeFrom` and `createTimeTo` query
parameters and applies them against the CreateTime column. When only
one bound is provided, the other defaults to an open range.

Refs: ROADMAP.md M2
```

---

## 4. Pull Request Rules

### 4.1 Opening a PR

- **Title:** Same format as commit messages (e.g., `feat: add pagination to ADUsers endpoint`)
- **Target branch:** `dev` for feature work; `main` only for integrating a tested `dev` state (see §2.4)
- **Description should cover:**
  - **What** was done (short summary)
  - **Why** it was done (milestone/requirement reference)
  - **How** it was tested (steps or screenshots)
  - Any **breaking changes**
  - Any **deviation from the original ROADMAP.md scope**, if applicable — flag it explicitly so it can be confirmed with Özgür Bey at the next demo (see ROADMAP.md's ADR log for examples of how past deviations were documented)

**PR description template:**

```markdown
## What
Add pagination support to the GET /api/v1/adusers endpoint.

## Why
As specified in M1, the endpoint must return a paged response. Ref: ROADMAP.md M1.

## How to test
1. Run backend
2. Call `GET /api/v1/adusers?page=1&pageSize=5`
3. Confirm response contains `items`, `totalCount`, `page`, `pageSize`

## Breaking changes
None.

## Deviations from ROADMAP
None.

## Screenshots (if applicable)
_None_
```

### 4.2 PR Size

- Small PRs preferred (200–400 lines ideal; 1000+ lines is a red flag)
- Break up large features into multiple PRs
- If a PR ends up bundling more than intended (e.g., it accidentally also brings in another branch's accumulated commits because of how branches were stacked), call this out explicitly in the PR description rather than letting the reviewer discover it

### 4.3 Review

- **At least one teammate should look at the diff before merging** — this is a team norm, not a tool-enforced gate (see §2.4)
- **Self-merging is acceptable for `dev`-bound docs/config changes**, but feature code should get a second pair of eyes when possible
- Merging into `main` should never happen without both developers having confirmed the app runs

### 4.4 Merge Strategy

- Standard merge (not squash) is currently used in practice, since Azure DevOps's default merge button was used for most PRs so far. Squash is still preferred for feature branches with many small/noisy commits — use your judgment, or ask the team before merging a particularly messy history.
- Delete the feature branch after merging (Azure DevOps offers a "Delete source branch" option on the completed PR page)

---

## 5. Quality Control Checklist

Check the following before opening a PR:

### Backend
- [ ] `dotnet build` passes with no errors (a known `Microsoft.OpenApi` advisory warning is expected and can be ignored for now)
- [ ] `dotnet test` succeeds
- [ ] New/changed endpoint tested manually via Scalar UI (`/scalar/v1`)
- [ ] No hardcoded connection strings or secrets (verify `appsettings.Development.json` is not staged — it should be gitignored)
- [ ] Any `TODO` or `FIXME` comments are explained
- [ ] If a new NuGet package was added, rationale noted in ROADMAP.md
- [ ] If a query parameter or sortable field was added that wasn't in the original ROADMAP scope, it's flagged as a deviation (see §4.1)

### Frontend
- [ ] `npm run build` succeeds
- [ ] No console errors or warnings
- [ ] Loading, error, and empty states are implemented (or explicitly deferred to M4 — Polish and Tests)
- [ ] Responsive (at least desktop and tablet) — deferred to M4 if not yet addressed
- [ ] Accessibility (label, alt text, keyboard nav) — deferred to M4 if not yet addressed
- [ ] `.env.development` file is not committed (verify it's gitignored, not just "I didn't add it this time")

### General
- [ ] Commit messages are meaningful
- [ ] PR description written, including any deviations from ROADMAP.md
- [ ] Up-to-date with `dev` (or `main`, if this is a `dev → main` PR)
- [ ] No merge conflicts
- [ ] If this PR overlaps with another developer's in-progress work on the same UI area, that overlap has been discussed before merging (see ROADMAP.md §3, M2 retrospective note)

---

## 6. Review Etiquette

### For Authors

- Break changes into small, reviewable PRs
- Write meaningful PR descriptions
- Respond to feedback constructively
- If you disagree with a comment, explain your reasoning — don't just dismiss it
- Ask for clarification if a comment is unclear

### For Reviewers

- Be timely (aim for a first pass within 1 business day)
- Be kind and constructive; comment on the code, not the author
- Distinguish between "must fix" (blocking) and "nice to have" (suggestion)
- Explain the "why" behind requested changes — helps the author learn
- Approve when the code is reasonable; don't hold up minor style preferences

### Example Review Comments

✅ Good:
> This method is doing two things at once — extracting date filtering into a separate method would make it easier to unit test. What do you think?

✅ Good:
> Nit: prefer `??` over `?:` for null-coalescing here — same result but more idiomatic.

✅ Good (deviation flag):
> This adds a general multi-field search that wasn't in the original M2 scope — looks useful, but let's make sure we mention it to Özgür Bey at the next demo so it's an intentional addition, not a surprise.

❌ Avoid:
> This is wrong.

❌ Avoid:
> Why did you do it this way?

---

## Questions

If any part of this guide is unclear or you disagree with something, raise it in the team chat or the next stand-up. This document is meant to serve the team — not the other way around.