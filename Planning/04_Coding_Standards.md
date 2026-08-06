# Coding Standards & Clean Codebase Guidelines

Keep this file open (or paste it into Antigravity's project context/system
prompt if it supports one) so every AI-generated file follows the same rules.

## 1. Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Files (React components) | PascalCase | `UniversityCard.jsx` |
| Files (everything else: services, utils, hooks) | camelCase | `routingService.js`, `useAuth.js` |
| Mongoose models | PascalCase singular | `Application.js` exports `Application` |
| Folders | kebab-case or plain lowercase | `services/`, `features/university-search/` |
| Variables/functions | camelCase, verb-first for functions | `calculateCommission()`, `isEligible` |
| Constants/enums | UPPER_SNAKE_CASE | `APPLICATION_STATUS.UNDER_REVIEW` |
| React components | Named export matching filename | `export default function UniversityCard()` |
| API routes | kebab-case, plural nouns | `/api/university-guidelines` |
| Env vars | UPPER_SNAKE_CASE, prefixed by concern | `MONGO_URI`, `JWT_ACCESS_SECRET` |

## 2. Comment Standard (this is a hard rule per your requirement)

Every exported function, class, React component, and Mongoose schema gets a
comment block directly above it stating:
1. **What** it does (one line).
2. **Why** it exists / non-obvious context, if any.
3. Notable **params/returns** if not self-evident from types.

```js
/**
 * Computes the AI compatibility match score between a student profile and
 * a specific course's requirements. Pure function — no DB or network calls —
 * so it can be reused by both the live endpoint and offline batch scoring.
 *
 * @param {Object} studentProfile - normalized student academic/financial data
 * @param {Object} courseRequirements - course.requirements subdocument
 * @returns {{ score: number, breakdown: Array<{criterion:string, met:boolean}> }}
 */
function computeMatchScore(studentProfile, courseRequirements) { ... }
```

Inline comments are for **why**, not **what** — don't narrate obvious code
line by line; explain decisions, trade-offs, and business rules that aren't
visible from the code alone (e.g., "// Admin override always wins, even if
university routing is DIRECT — see FR-RTE-02").

## 3. Layering Rules (backend)

Strict one-way dependency flow — never skip a layer or call backwards:

```
routes  →  controllers  →  services  →  models
```

- **Routes**: only wire up path + middleware + controller. No logic.
- **Controllers**: parse request, call one service function, shape the
  response. No business logic, no direct Mongoose calls.
- **Services**: all business logic lives here (routing engine, commission
  calc, matching wrapper). Pure and testable wherever possible.
- **Models**: schema + schema-level validation/hooks only.

This separation is what makes "test after each unit" realistic — you can
unit-test a service function without spinning up Express or hitting a real DB.

## 4. Error Handling

- Central `errorHandler` middleware — controllers throw/pass errors, never
  build ad-hoc `res.status(500).json(...)` scattered everywhere.
- Custom `ApiError` class with `statusCode` + `message`, thrown from services.
- Never leak stack traces or DB error internals to the client in production.

```js
// utils/ApiError.js
// Standard application error shape. Services throw this instead of raw
// Error() so the centralized error middleware can respond consistently.
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
```

## 5. Validation

- Every route that accepts a body/query gets a schema (Zod or Joi) in
  `validators/`, checked by a `validate(schema)` middleware **before** the
  controller runs. Controllers should never manually check
  `if (!req.body.email)`.

## 6. Frontend Component Rules

- One component = one responsibility. If a component's JSX return exceeds
  ~150 lines, split it.
- Data fetching lives in `features/<feature>/api/` hooks (React Query), never
  inline `fetch`/`axios` calls inside a component body.
- Shared glassmorphism primitives (`GlassCard`, `GlassButton`, `GlassInput`)
  live in `components/ui/` and are the *only* place blur/opacity/border
  values are declared — every feature composes from these, never redeclares
  the glass effect ad hoc.
- No inline style objects for anything Tailwind already covers; use
  `className`. Reserve inline styles for truly dynamic values (e.g. a
  computed match-score progress bar width).

## 7. Git Workflow

- `main` = always deployable.
- Branch per story: `feat/STORY-014-student-apply`,
  `fix/BUG-021-routing-override`.
- Commit message format: `<type>(<scope>): <summary>` e.g.
  `feat(applications): add routing engine truth table + unit tests`.
- PR checklist (small, but enforced): tests pass, no linter errors, comment
  coverage on new exports, no secrets committed.
- `.env.example` committed, real `.env` gitignored — never let an AI
  assistant commit real credentials; double-check diffs for stray keys.

## 8. Linting/Formatting (set up in Epic 0, Sprint 1)

- ESLint (Airbnb or Standard base, adjusted) + Prettier, `husky` +
  `lint-staged` pre-commit hook so nothing unformatted/unlinted ever reaches
  `main` — this matters more than usual here since AI-generated code varies
  in style call-to-call; the pre-commit hook normalizes it automatically.

## 9. Secrets & Config

- All config through `process.env`, loaded once in `config/env.js` with
  validation (throw on boot if a required var is missing) — fail fast rather
  than discovering a missing `JWT_ACCESS_SECRET` in production.

## 10. Quick Prompt Template for Antigravity

Paste this before every generation request to keep output consistent:

```
Follow these project conventions:
- Layering: routes → controllers → services → models, no skipping.
- Add a comment block above every exported function/class/schema (purpose,
  why, non-obvious params).
- Naming: camelCase files for services/utils, PascalCase for components and
  models, UPPER_SNAKE_CASE for constants.
- Validate input via a schema middleware before the controller runs.
- Throw ApiError from services; don't res.status() inside services.
- Include a Jest/Vitest test file alongside any new service or component,
  covering: happy path, unauthorized/invalid input, and one edge case.
- Use existing shared UI primitives (GlassCard, GlassButton, GlassInput)
  instead of redeclaring glassmorphism styles.
```
