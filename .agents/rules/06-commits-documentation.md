# Conventional Commit & Documentation Rules

## Commit Message Format

```
<type>(<scope>): <summary>

[optional body — explain WHY, not WHAT]
[optional footer — breaking changes, issue refs]
```

### Types
| Type | When to use |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `test` | Adding or updating tests |
| `refactor` | Code change that is neither a bug fix nor a feature |
| `style` | Formatting, whitespace (no logic change) |
| `docs` | Documentation only |
| `chore` | Build process, config, dependencies |
| `perf` | Performance improvement |
| `security` | Security fix |

### Scope Examples (StudyBuddy-specific)
`auth`, `routing`, `matching`, `applications`, `universities`, `agents`, `commissions`, `messaging`, `admin`, `ui`, `db`, `config`

### Examples
```
feat(applications): add routing engine truth table + unit tests
fix(auth): refresh token not invalidated on logout
security(upload): restrict file types to pdf/jpg/png/docx only
test(matching): add golden test cases for GPA gap scoring
feat(ui): implement GlassCard component with brand tokens
chore(config): add .env.example with all required variable placeholders
```

### Rules
- Summary line: imperative mood, lowercase, max 72 chars, no period at end
- NEVER commit `.env` — always check `git diff --staged` for stray secrets before committing
- Commit after every green test suite — not after every prompt
- Branch per story: `feat/STORY-014-student-apply`, `fix/BUG-021-routing-override`
- `main` is always deployable — no broken builds on main

## Code Documentation Rules

### Every exported function, class, component, and Mongoose schema gets a comment block:
```typescript
/**
 * Computes the AI compatibility match score between a student profile and
 * a specific course's requirements. Pure function — no DB or network calls —
 * so it can be reused by both the live endpoint and offline batch scoring.
 *
 * @param studentProfile - normalized student academic/financial data
 * @param courseRequirements - course.requirements subdocument
 * @returns {{ score: number, breakdown: Array<{criterion:string, met:boolean}> }}
 */
export function computeMatchScore(studentProfile, courseRequirements) { ... }
```

### Inline Comments
- Comment the **WHY**, not the **WHAT** — don't narrate obvious code.
- DO: `// Admin override always wins even if university routing is DIRECT — see FR-RTE-02`
- DON'T: `// Loop through applications` (obvious from the code)

## PR Checklist (enforce before every merge)
- [ ] All tests pass (`npm run test`)
- [ ] No linter errors (`npm run lint`)
- [ ] No `.env` or secrets in diff
- [ ] Comment blocks on all new exported functions/schemas
- [ ] `.env.example` updated if new env vars were added
- [ ] No `console.log` debugging left in production code
