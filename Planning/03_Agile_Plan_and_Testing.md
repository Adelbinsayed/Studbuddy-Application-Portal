# Agile SDLC Plan & Testing Strategy

## 1. How to Run This as Agile (practically, as a small/solo team)

You likely don't have a 7-person Scrum team — you're vibe-coding this largely
yourself in Antigravity. Agile still applies, just lightweight:

- **Sprint length:** 1 week (short feedback loop, matches AI-assisted dev speed).
- **Sprint ritual, solo version:**
  1. Monday: pick the sprint's stories from the backlog below, write/confirm
     acceptance criteria.
  2. Daily: a 5-minute self-standup note (what shipped yesterday, what's today,
     any blocker) — even solo, this keeps scope honest.
  3. End of sprint: demo to yourself/stakeholders against acceptance criteria,
     run the test suite, retro — what slowed you down, fix the workflow next
     sprint.
- **Definition of Done (DoD)** for every story:
  - Code written with comments on all exported functions/models.
  - Unit test(s) written and passing for the core logic.
  - Manually verified in the browser/Postman.
  - No console errors/warnings.
  - Merged to `main` via PR (even solo — keeps history clean and gives you a
    rollback point).

---

## 2. Requirement Gathering → Backlog Flow

1. **Source of truth:** `01_Requirements.md` (FR/NFR IDs).
2. Each FR becomes one or more **User Stories**, format:
   > As a `<role>`, I want to `<action>`, so that `<value>`.
3. Each story gets **Acceptance Criteria** (Given/When/Then) — this is what
   your test cases are written against later, and also what you paste into
   Antigravity as the spec when vibe-coding that piece, so the AI has a tight
   target instead of vague scope.
4. Stories are sized (T-shirt: S/M/L) and pulled into sprints in dependency
   order (see Epic Roadmap below — you cannot build Applications before Auth
   + University catalog exist, etc.)

---

## 3. Epic Roadmap (build order matters — respect dependencies)

```
Epic 0: Foundations        → Epic 1: Auth & RBAC        → Epic 2: University/Course Catalog
                                                                    │
Epic 3: Student Profile & Search  ◄─────────────────────────────────┘
        │
Epic 4: AI Matching & Visa Prediction (contract-first, mock service ok initially)
        │
Epic 5: Application Pipeline & Routing Engine
        │
Epic 6: University Portal (offers, status changes)
        │
Epic 7: Agent Portal (leads, CRM, commission)
        │
Epic 8: Admin Control Center (routing overrides, catalog CRUD, analytics)
        │
Epic 9: Messaging & Notifications
        │
Epic 10: Add-on Services Marketplace
        │
Epic 11: Polish — glassmorphism UI pass, responsiveness, accessibility
        │
Epic 12: Hardening — security review, load test, launch checklist
```

### Epic 0 — Foundations (Sprint 1)
- Repo scaffolding (client + server), ESLint/Prettier config, folder structure
  from `02_Architecture_and_Schema.md`, CI pipeline skeleton (lint + test on
  push), env config, MongoDB connection, base Tailwind + design tokens setup.
- **DoD check:** `npm run dev` boots both client & server; a health-check
  route returns 200; CI runs green on an empty test.

### Epic 1 — Auth & RBAC (Sprint 1–2)
- Stories: register (student/agent self-serve; university/admin invite-only),
  login, refresh token, logout, password hash, `authMiddleware`,
  `rbacMiddleware`, protected route smoke test per role.
- **Test focus:** wrong-role access is rejected (403), expired token is
  rejected (401), password never returned in any response payload.

### Epic 2 — University/Course Catalog (Sprint 2–3)
- Admin CRUD for University & Course. Public search endpoint with filters +
  pagination + indexes. University detail page (frontend) with glass cards.
- **Test focus:** search filters combine correctly (country + tuition range
  together), pagination doesn't duplicate/skip records.

### Epic 3 — Student Profile & Search UX (Sprint 3–4)
- Student profile builder form (multi-step), guest search vs logged-in
  search (sort-by-match gated behind auth per FR-PUB-03).
- **Test focus:** guest cannot hit match-score endpoint (403), profile
  validation rejects impossible values (GPA > scale, negative funds).

### Epic 4 — AI Matching & Visa Prediction (Sprint 4–5)
- Build as its own service with a clear contract (`01_Requirements.md` §3.8).
  **Start with a deterministic rules-based scorer** (GPA gap, English score
  gap, weighted) — it's explainable, testable, and fast to ship; layer a
  real ML/LLM model in later without changing the API contract.
- **Test focus:** known input → known score (golden test cases), disclaimer
  text always present in visa-prediction response.

### Epic 5 — Application Pipeline & Routing Engine (Sprint 5–6)
- This is the highest-risk logic in the whole app — isolate it.
  `routingService.decideRoute({ submitterRole, university })` → pure
  function, no side effects, fully unit tested against a truth table (see
  §4.2 below) before wiring into the controller.
- Application create/status-update/status-history endpoints. Student &
  Agent submit flows.
- **Test focus:** every combination in the routing truth table; status can
  only move along allowed transitions (no ENROLLED before OFFER_RECEIVED).

### Epic 6 — University Portal (Sprint 6–7)
- Inbox of routed applications, status update, offer letter upload, routing
  settings toggle (with Admin confirmation step).
- **Test focus:** university only sees applications routed to it, never
  another university's data (data isolation test — critical).

### Epic 7 — Agent Portal (Sprint 7–8)
- Student/lead creation, CRM (lead status, follow-ups), submit application
  on behalf of student, commission ledger + claim flow, "AI suggest best
  fit" wrapper around `/ai/recommend`.
- **Test focus:** commission entry auto-created correctly on
  enrollment/offer trigger (whichever business rule you finalize); claim
  cannot exceed approved amount.

### Epic 8 — Admin Control Center (Sprint 8–9)
- Central inbox, forward-to-university / forward-to-student actions,
  routing override UI, commission approval, analytics dashboard, account
  approval queue.
- **Test focus:** forwarding an application updates statusHistory and
  notifies correct party only.

### Epic 9 — Messaging & Notifications (Sprint 9–10)
- Threaded messages scoped to application participants; email job queue;
  per-university notification-trigger config (FR-COM-03).
- **Test focus:** a user not in `participants[]` gets 403 on thread read;
  email job retries on failure and doesn't duplicate-send.

### Epic 10 — Add-on Services Marketplace (Sprint 10)
- Generic `ServiceListing` CRUD (admin) + student-facing browse/request.
- **Test focus:** inactive listings excluded from public browse.

### Epic 11 — UI/UX Polish (Sprint 11)
- Full glassmorphism pass with brand tokens, responsive breakpoints,
  accessibility check (contrast, keyboard nav, focus states).

### Epic 12 — Hardening & Launch (Sprint 12)
- Security review (rate limiting, helmet, dependency audit), load test on
  search endpoint, backup/restore drill on MongoDB, staging → production
  runbook, rollback plan.

---

## 4. Sample User Stories with Acceptance Criteria

*(Use this exact format for every backlog item — copy/paste template at bottom)*

### STORY: Student submits an application
**As a** Student, **I want to** submit an application to a course, **so that**
it reaches the right party per that university's routing rule.

**Acceptance Criteria:**
- Given a logged-in Student with a complete-enough profile,
  When they submit an application to `courseId` under `universityId`,
  Then the system creates an `Application` with `routePath` computed from
  `university.routing.studentSubmissionRoute`.
- Given `studentSubmissionRoute = DIRECT_TO_UNIVERSITY`,
  Then the University account for that university can see the application
  immediately, and Admin also sees it (read-only oversight copy).
- Given `studentSubmissionRoute = VIA_ADMIN`,
  Then only Admin sees it initially; University does not see it until Admin
  forwards it.
- Given the Student's profile is missing required fields (e.g. no English
  test score),
  Then submission is blocked with a 422 and a list of missing fields.

### 4.1 Template to reuse

```
### STORY: <short title>
**As a** <role>, **I want to** <action>, **so that** <value>.

**Acceptance Criteria:**
- Given <context>, When <action>, Then <expected result>.
- Given <edge case>, When <action>, Then <expected result>.

**Out of scope for this story:** <explicit exclusions>
```

### 4.2 Routing Engine Truth Table (write this as your first unit test file)

| Submitter | University.studentSubmissionRoute | University.agentSubmissionRoute | Resulting routePath |
|---|---|---|---|
| Student | DIRECT_TO_UNIVERSITY | (n/a) | DIRECT_TO_UNIVERSITY |
| Student | VIA_ADMIN | (n/a) | VIA_ADMIN |
| Agent | (n/a) | DIRECT_TO_UNIVERSITY | DIRECT_TO_UNIVERSITY |
| Agent | (n/a) | VIA_ADMIN | VIA_ADMIN |
| Student with `routingOverride = VIA_ADMIN` set by Admin | DIRECT_TO_UNIVERSITY | (n/a) | VIA_ADMIN *(override wins)* |

Write this table directly into a Jest `it.each(...)` block — it becomes your
regression safety net for the single most business-critical function in the
app.

---

## 5. Testing Strategy — "test after each unit" made concrete

You asked for a test case after each unit — here's how that maps to tooling
so it's not just a philosophy:

| Level | Tool | What it covers | When it runs |
|---|---|---|---|
| **Unit** | Jest (backend), Vitest + React Testing Library (frontend) | Pure functions/services (routing engine, commission calc, match scorer), individual components in isolation | On every file save locally; required in CI before merge |
| **Integration** | Supertest + mongodb-memory-server | Full route → controller → service → DB round trip, e.g. "POST /applications creates correct routePath and status history" | On every PR |
| **Contract** | Jest, mocked AI service | AI service request/response shape stays stable even if internal model changes | On every PR touching `/ai/*` |
| **E2E** | Playwright | Critical user journeys: guest search → register → build profile → apply → see status; agent creates student → submits → checks commission | Nightly + before each release |
| **Manual/Exploratory** | You, per sprint demo | UI feel, glassmorphism rendering across breakpoints, edge cases automation missed | End of each sprint |

### 5.1 Minimum test cases per new backend unit (checklist to paste into every PR)
1. Happy path returns expected shape/status code.
2. Unauthorized/wrong-role request is rejected.
3. Invalid input is rejected with a clear validation error (not a 500).
4. Empty/edge dataset (e.g., university with zero courses) doesn't crash.
5. If it writes to DB, a re-fetch after the call reflects the change exactly
   once (no duplicate writes).

### 5.2 Example test skeleton (routing engine)

```js
// tests/unit/routingService.test.js
// Verifies the routing truth table (see 03_Agile_Plan_and_Testing.md §4.2)
// This is the single most important test file in the codebase — the routing
// engine decides who sees an application, so a bug here is a business bug.
import { decideRoute } from "../../src/services/routingService";

describe("routingService.decideRoute", () => {
  it.each([
    ["student", "DIRECT_TO_UNIVERSITY", "DIRECT_TO_UNIVERSITY"],
    ["student", "VIA_ADMIN", "VIA_ADMIN"],
    ["agent", "DIRECT_TO_UNIVERSITY", "DIRECT_TO_UNIVERSITY"],
    ["agent", "VIA_ADMIN", "VIA_ADMIN"],
  ])("submitter=%s route=%s -> %s", (submitterRole, configuredRoute, expected) => {
    const university = {
      routing: {
        studentSubmissionRoute: submitterRole === "student" ? configuredRoute : "VIA_ADMIN",
        agentSubmissionRoute: submitterRole === "agent" ? configuredRoute : "VIA_ADMIN",
      },
    };
    expect(decideRoute({ submitterRole, university })).toBe(expected);
  });

  it("respects a student-level routingOverride even if university is DIRECT", () => {
    const university = { routing: { studentSubmissionRoute: "DIRECT_TO_UNIVERSITY" } };
    const student = { routingOverride: "VIA_ADMIN" };
    expect(decideRoute({ submitterRole: "student", university, student })).toBe("VIA_ADMIN");
  });
});
```

---

## 6. Antigravity-Specific Workflow Tips (vibe coding, kept clean)

1. **Feed it one story at a time**, not the whole plan — paste the specific
   User Story + Acceptance Criteria + the relevant schema snippet from
   `02_Architecture_and_Schema.md`. Narrow context = cleaner output.
2. **Always specify the file path and folder convention** in the prompt
   ("put this in `src/services/routingService.js`, follow the pattern in
   `03_Agile_Plan_and_Testing.md` §5.2 for the test file") so the AI doesn't
   invent a new structure each time.
3. **Ask for the test file in the same prompt as the implementation** — that
   enforces your "test after each unit" rule at the generation step, not as
   an afterthought.
4. **Ask explicitly for comments on exported functions/models** every time,
   since default AI output often skips them — bake it into a reusable
   prompt prefix, e.g.:
   > "Add a comment above every exported function/class/schema explaining
   > its purpose and any non-obvious parameter. Follow the folder structure
   > and naming conventions in the project's coding standards doc."
5. **Review diffs before accepting**, especially around the routing engine,
   auth middleware, and commission calculations — anything touching money
   or access control gets a human read, every time, no exceptions.
6. **Commit after every green test suite**, not after every prompt — gives
   you clean rollback points if a later AI-generated change breaks
   something.
