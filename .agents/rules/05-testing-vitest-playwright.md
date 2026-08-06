# Vitest & Playwright Testing Rules

## Philosophy
"Test after each unit" — every new service or component ships with its test file in the same PR.

## Backend — Vitest (or Jest)

### File Location
```
server/src/services/routingService.ts
server/tests/unit/routingService.test.ts    ← same name, different folder

server/src/controllers/applicationController.ts
server/tests/integration/application.test.ts
```

### Minimum Test Cases (checklist per new backend unit)
1. ✅ Happy path returns expected shape and status code
2. ✅ Unauthorized / wrong-role request returns 401 or 403
3. ✅ Invalid input is rejected with 422 (not a 500)
4. ✅ Empty/edge dataset does not crash (university with 0 courses, etc.)
5. ✅ If it writes to DB, a re-fetch after the call reflects the change exactly once (no duplicate writes)

### Pure Service Functions
- Routing engine (`routingService.decideRoute`) is a pure function — test with `it.each()` truth table, no mocking needed.
- Matching engine (`matchingService.computeMatchScore`) is a pure function — use golden test cases: known input → exact expected score + breakdown.
- Visa prediction (`visaService.predictVisa`) — test that `disclaimer` field is always present in output.

### Integration Tests (Supertest + mongodb-memory-server)
```typescript
// tests/integration/application.test.ts
import request from 'supertest';
import { app } from '../../src/app';

describe('POST /api/applications', () => {
  it('creates application with correct routePath for VIA_ADMIN university', async () => {
    // arrange: seed university with VIA_ADMIN, seed student
    // act: POST /api/applications with student JWT
    // assert: response.body.data.routePath === 'VIA_ADMIN'
  });
});
```

## Frontend — Vitest + React Testing Library

### Rules
- Test component BEHAVIOR, not implementation — query by role/label, not by CSS class or test ID.
- `getByRole('button', { name: /apply now/i })` ✅ — `querySelector('.btn-primary')` ❌
- Mock React Query hooks at the module level — don't make real HTTP calls in component tests.
- Test all states: loading skeleton, empty state, error state, success state.

### Key Components to Test
- `StatusTimeline` — correct current step highlighted, correct step labels shown
- `MatchScorePanel` — breakdown list renders met/unmet criteria correctly
- `VisaInsightPanel` — disclaimer text always visible regardless of band
- `ProfileWizard` — step navigation works, incomplete step blocks next

## E2E — Playwright

### Critical Journeys to Cover
1. Guest → Search universities → View profile → Register → Complete profile → See match score → Apply → See status timeline
2. Agent → Log in → Add lead → Submit application for student → Check commission ledger
3. Admin → Log in → See application in central inbox → Forward to university → See status update

### Rules
- Each test is independent — seed its own data, clean up after.
- Use `page.getByRole()` and `page.getByLabel()` — never CSS selectors.
- Screenshots on failure — configure in `playwright.config.ts`.
- Run nightly in CI + before every release tag.

## CI Commands
```bash
npm run test:unit          # Vitest unit tests (services, pure functions)
npm run test:integration   # Supertest integration tests
npm run test:ui            # React Testing Library component tests
npm run test:e2e           # Playwright end-to-end (requires running dev server)
npm run test               # All of the above
```
