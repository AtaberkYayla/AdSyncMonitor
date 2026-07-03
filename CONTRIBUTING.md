# Contributing to StajAdSyncMonitor

Thank you for contributing to this project! This document defines the **coding standards**, **branching strategy**, **commit conventions**, and **pull request rules** used in this repo.

Please read this document before submitting your first change.

---

##  Table of Contents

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
- **User-facing UI text:** Turkish
- **Log messages:** English
- **Git commit messages:** English
- **PR title / description:** English (Turkish clarification may be added)

### 1.2 C# (Backend)

- **PascalCase:** class, method, property, public field
- **camelCase:** local variable, parameter, private field
- **_camelCase:** private field (optional underscore prefix)
- **Interface prefix:** `I` (e.g., `IADUserRepository`)
- **Async methods end with `Async`:** `GetAllAsync()`, `FindByIdAsync()`
- **Prefer small methods.** If a method exceeds 30–40 lines, consider refactoring
- **`var` usage** is fine when the type is obvious from the right-hand side
- **Use `null` propagation and null-conditional operators** where they improve readability (`user?.Name`)
- **Braces on their own line** (Allman style — .NET default)

**Example:**
```csharp
public class ADUserRepository : IADUserRepository
{
    private readonly AdSyncDbContext _context;

    public ADUserRepository(AdSyncDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResult<ADUser>> GetPagedAsync(ADUserQueryParameters query)
    {
        // Build the base queryable
        var queryable = _context.ADUsers.AsQueryable();
        // ...
    }
}
```

### 1.3 JavaScript (Frontend)

- **camelCase:** variables, functions
- **PascalCase:** React components
- **UPPER_SNAKE_CASE:** constants
- **Component files use `.jsx`**, utility functions use `.js`
- **Named exports** preferred; default export only for pages/components
- **Prop validation:** via JSDoc
- **Hook names start with `use`**
- **Use arrow functions** for components and callbacks
- **Destructure props** at the function signature

**Example:**
```jsx
// components/ADUserTable/ADUserTable.jsx

/**
 * @param {Object} props
 * @param {Array<Object>} props.users
 * @param {boolean} props.isLoading
 * @param {(id: number) => void} props.onRowClick
 */
export const ADUserTable = ({ users, isLoading, onRowClick }) => {
    if (isLoading) return <TableSkeleton />;
    // ...
};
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

### 2.1 Branch Naming

- `master` — Main branch, must always be deployable. Direct push is **prohibited**.
- `feature/<description>` — New feature (e.g., `feature/adusers-list-endpoint`)
- `fix/<description>` — Bug fix (e.g., `fix/pagination-off-by-one`)
- `chore/<description>` — Configuration, dependency, refactor (e.g., `chore/update-nuget-packages`)
- `docs/<description>` — Docs-only changes (e.g., `docs/update-setup-guide`)
- `refactor/<description>` — Refactoring without behavioral change

### 2.2 Standard Flow

```bash
# 1. Pull the latest master
git checkout master
git pull

# 2. Create a new branch
git checkout -b feature/adusers-filter-builder

# 3. Make your changes, commit
git add .
git commit -m "feat: add filter builder for ADUsers query"

# 4. Push
git push -u origin feature/adusers-filter-builder

# 5. Open a Pull Request in Azure DevOps
# 6. Merge into master after code review
# 7. Delete the feature branch
```

### 2.3 Keeping Master Up to Date

If your feature branch has been open for a while, regularly pull from master:

```bash
git checkout feature/my-feature
git pull origin master --rebase
# Resolve conflicts if any, then continue
```

### 2.4 Protected Branches

- `master` is protected: no direct push, requires PR
- PRs require at least 1 approval before merging
- Failing builds block merging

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
"WIP"                             ← WIP should not reach master
"finally works!!!"                ← unprofessional
"Yağmur commit"                   ← author info is in metadata
```

### 3.4 Commit with Body Example

```
feat: add date range filter to ADUsers query

The filter accepts optional `startDate` and `endDate` query parameters
and applies them against the CreateTime column. When only one bound is
provided, the other defaults to an open range.

Refs: US-142
```

---

## 4. Pull Request Rules

### 4.1 Opening a PR

- **Title:** Same format as commit messages (e.g., `feat: add pagination to ADUsers endpoint`)
- **Description should cover:**
  - **What** was done (short summary)
  - **Why** it was done (issue or requirement reference)
  - **How** it was tested (steps or screenshots)
  - Any **breaking changes**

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

## Screenshots (if applicable)
_None_
```

### 4.2 PR Size

- Small PRs preferred (200–400 lines ideal; 1000+ lines is a red flag)
- Break up large features into multiple PRs

### 4.3 Review

- **At least 1 reviewer approval required** before merging
- **Self-approval is prohibited**
- Reviewer approves if the code makes sense; if not, they "Request changes"

### 4.4 Merge Strategy

- **Squash merge** preferred (all commits of the feature branch become a single commit on master)
- Delete the feature branch after merging

---

## 5. Quality Control Checklist

Check the following before opening a PR:

### Backend
- [ ] `dotnet build` passes with no warnings
- [ ] `dotnet test` succeeds
- [ ] New endpoint tested in Scalar UI
- [ ] No hardcoded connection strings or secrets
- [ ] Any `TODO` or `FIXME` comments are explained
- [ ] If a new NuGet package was added, rationale noted in ROADMAP.md

### Frontend
- [ ] `npm run build` succeeds
- [ ] No console errors or warnings
- [ ] Loading, error, and empty states are implemented
- [ ] Responsive (at least desktop and tablet)
- [ ] Accessibility (label, alt text, keyboard nav)
- [ ] `.env` file is not committed

### General
- [ ] Commit messages are meaningful
- [ ] PR description written
- [ ] Up-to-date with `master`
- [ ] No merge conflicts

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

❌ Avoid:
> This is wrong.

❌ Avoid:
> Why did you do it this way?

---

##  Questions

If any part of this guide is unclear or you disagree with something, raise it in the team chat or the next stand-up. This document is meant to serve the team — not the other way around.
