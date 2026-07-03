# Execution Plan

This document describes **how we will build the project** — the working style, cadence, and quality gates that guide day-to-day execution.

**Document positioning:**
- **[ROADMAP.md](docs/ROADMAP.md)** — *what* we build (milestones, features, decisions)
- **[CONTRIBUTING.md](CONTRIBUTING.md)** — *how* we code (standards, git flow, PR rules)
- **PLAN.md** — *how* we execute (this document: rhythm, cadence, quality gates)

---

##  Table of Contents

1. [Working Principles](#1-working-principles)
2. [Milestone Lifecycle](#2-milestone-lifecycle)
3. [Team Cadence](#3-team-cadence)
4. [Definition of Done (DoD)](#4-definition-of-done-dod)
5. [Communication and Escalation](#5-communication-and-escalation)
6. [Risk Management](#6-risk-management)
7. [Decision Log Discipline](#7-decision-log-discipline)
8. [Success Criteria](#8-success-criteria)

---

## 1. Working Principles

The following principles guide every decision in the project:

### 1.1 Iterative Delivery
We ship in small, working increments. One working feature is better than three half-finished ones. If a milestone starts feeling too large, we split it.

### 1.2 Controlled Progress
We do not skip ahead. Each step is verified before moving to the next. A step is not "done" because the code compiles — it is done when it works end-to-end and is reviewed.

### 1.3 Small PRs
Prefer 200–400 line PRs. Anything larger becomes hard to review and hides issues. If a feature is too big for one PR, break it up.

### 1.4 Ownership With Collaboration
Each developer owns their feature stack (see ROADMAP § Feature Allocation), but design decisions are discussed together and captured as ADRs.

### 1.5 Documentation Is Not Optional
If a new pattern is introduced, a new library is adopted, or a non-obvious decision is made, it is documented — usually in ROADMAP as an ADR or in CONTRIBUTING as a rule.

### 1.6 Learn Before You Copy
When adopting a new library or pattern, we read the official documentation first — no blind copy from Stack Overflow.

---

## 2. Milestone Lifecycle

Every milestone follows the same 6-step lifecycle:

### Step 1 — Kick-off
Before writing any code, both developers align on:
- What features are in scope for this milestone
- Which feature belongs to whom
- What "done" looks like for this milestone
- Estimated time and any dependencies

Output: a short kick-off note (can be a message in the team chat).

### Step 2 — Feature Split
Following the vertical division model (ROADMAP § Work Division), each developer takes their feature stack. Shared components (entities, DbContext, ADUserDto) are agreed upon jointly before implementation begins.

### Step 3 — Individual Implementation
Each developer works on their feature branch (`feature/<description>`). They:
- Commit frequently with meaningful messages
- Push at least once a day (so the other person can see progress)
- Open a **draft PR** early — this makes work-in-progress visible without asking for review yet

### Step 4 — Integration
When features are ready:
1. Mark the draft PR as ready for review
2. The other developer reviews (see CONTRIBUTING § Review Etiquette)
3. Address feedback and merge to master
4. Verify the combined system still works (backend + frontend integration test)

### Step 5 — Demo
At the end of each milestone, we demo to the Technical Lead:
- Show the working feature end-to-end
- Explain any deviations from the original plan
- Capture feedback for the next milestone

### Step 6 — Retrospective
Brief internal retro (Yağmur & Can):
- What went well?
- What can we improve next milestone?
- Any decisions we should capture as ADRs?

---

## 3. Team Cadence

### 3.1 Daily
- **Brief sync between Yağmur and Can:** async is fine (Teams / Slack / whatever the team uses). What did you do yesterday? What are you doing today? Any blockers?
- **Duration:** 5 minutes max

### 3.2 Weekly
- **Technical Lead check-in:** brief status update to Özgür Demirtaş
- Even if no milestone is complete, a short "here's where we are" prevents surprises

### 3.3 Per Milestone
- **Kick-off** at the start of each milestone
- **Demo** at the end of each milestone
- **Retro** (internal) at the end of each milestone

---

## 4. Definition of Done (DoD)

### 4.1 For a Feature (before opening PR as ready)
- [ ] Code implemented and building cleanly (`dotnet build` / `npm run build`)
- [ ] Tested manually against acceptance criteria
- [ ] Unit tests written where applicable
- [ ] No `TODO` or `FIXME` left unresolved (or, if left, explained in the PR description)
- [ ] Meaningful commit history (no `WIP` or `oops` commits)
- [ ] Self-reviewed the diff before requesting review

### 4.2 For a PR (before merging)
- [ ] Reviewed and approved by the other developer
- [ ] All feedback addressed
- [ ] No merge conflicts with master
- [ ] Manual QA passed (feature works in the running app)

### 4.3 For a Milestone (before demo)
- [ ] All planned features merged to master
- [ ] Backend builds with 0 errors
- [ ] Frontend builds with 0 errors
- [ ] The full user journey works (backend + frontend integrated)
- [ ] No console errors in the browser
- [ ] Milestone-specific documentation updated (if any new pattern was introduced)

### 4.4 For the Project (at Azure deploy)
- [ ] All planned milestones completed
- [ ] Documentation up to date (README, SETUP, ROADMAP, CONTRIBUTING, PLAN)
- [ ] All secrets moved to Azure Configuration
- [ ] HTTPS enforced, CORS configured
- [ ] Technical Lead has approved the deployed version

---

## 5. Communication and Escalation

### 5.1 What to Share Proactively
- **Progress:** at daily / weekly cadence
- **Blockers:** immediately, no waiting
- **Design decisions:** before implementing
- **Breaking changes:** before merging

### 5.2 When to Ask for Help
Do not spend more than **1 hour stuck on a single issue** without asking for help. Options:
1. Ask the other developer
2. Ask the Technical Lead
3. Search official docs
4. Search Stack Overflow

Time-boxing is a discipline — it protects the project from silent delays.

### 5.3 What Gets Escalated to Technical Lead
- Milestone completion (demo)
- Scope changes (feature added/removed)
- Timeline concerns
- Architectural decisions with cost implications (e.g., new paid service)
- Cross-team dependencies

---

## 6. Risk Management

### 6.1 Known Risks and Mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Merge conflicts between developers | Medium | Small PRs, frequent syncs, communicate on shared file changes |
| Learning curve on new tech (.NET 10, React Query, EF Core) | Medium | Buddy review, pair on complex parts, official docs first |
| Local SQL Express performance issues | Low | Sample dataset is small; not a real risk until Azure |
| Network / proxy issues at Bimar (NuGet, npm) | Medium | Report to IT immediately if encountered; keep offline package cache if possible |
| Scope creep (new features requested mid-milestone) | Medium | New ideas go to a backlog list; only current milestone in progress |
| Azure deployment complexity | Medium | Start planning M5 early; ask Technical Lead for Azure DevOps access at M3 |
| Losing local work due to no push | Low | Push at least once a day, even if incomplete (use draft PRs) |

### 6.2 Contingency for the Error Status
The Error status is intentionally left as **conditional scope** — it will be implemented near the end of the project **only if**:
- All planned milestones (M0–M5) are complete
- No blocking issues remain
- There is time before the project deadline

If any of these conditions are not met, Error is deferred as future work.

---

## 7. Decision Log Discipline

Every non-trivial decision is captured as an ADR in [ROADMAP.md](docs/ROADMAP.md#5-architecture-decision-records-adrs).

### When to Write an ADR
- A new library is adopted
- A pattern changes (e.g., moving from Repository to CQRS)
- Two viable options existed and we chose one
- A future maintainer might reasonably ask "why is this done this way?"

### ADR Structure (short form)
```
### ADR-XXX: Short title
Statement of the decision.
**Reason:** Why we made this choice.
```

If more context is needed (alternatives considered, tradeoffs), add a body paragraph. Keep it concise — decision logs are for reference, not essays.

---

## 8. Success Criteria

The project is considered successful if:

1. **All planned milestones (M0–M5) are delivered** at acceptable quality
2. **Technical Lead approves** each milestone at demo time
3. **Both developers gain full-stack experience** (backend + frontend for their feature stack)
4. **The codebase is maintainable** — a new developer can join and become productive using SETUP.md alone
5. **The application is deployed to Azure** and accessible for internal testing
6. **The documentation is complete and accurate** at project handoff

The Error status implementation (§ 6.2) is a **stretch goal**, not a success criterion — the project is considered successful without it if the above six are met.

---

##  Living Document

This plan is not set in stone. If any part of it is not working (e.g., the cadence feels wrong, DoD is too strict), we discuss it and update the plan. Better to change the plan than to silently ignore it.
