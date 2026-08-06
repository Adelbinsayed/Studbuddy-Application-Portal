# React Native App-Ready Architecture Rules

## Core Principle
The web app is built so that a React Native app can be added later **without rewriting business logic, API calls, types, or validation**. Only the UI layer (components) differs between web and mobile.

---

## Monorepo Structure (target architecture)

```
studybuddy/
├── apps/
│   ├── web/          ← React + Vite (current build)
│   └── mobile/       ← React Native (future)
├── packages/
│   ├── shared-types/    ← TypeScript types & interfaces (shared)
│   ├── shared-api/      ← React Query hooks + axios client (shared)
│   ├── shared-validators/  ← Zod schemas (shared between web, mobile, server)
│   ├── shared-utils/    ← Pure utility functions, constants, formatters (shared)
│   └── shared-config/   ← Feature flags, app constants (shared)
└── server/           ← Express API (unchanged)
```

Even if we start as a flat structure, **write the code as if the packages folder already exists**. When the mobile app is ready, extraction is a folder move, not a rewrite.

---

## Rules for Every File Generated

### 1. Business Logic Must Be Platform-Agnostic
- Pure functions in `services/` and `utils/` MUST NOT import or use:
  - `window`, `document`, `localStorage`, `sessionStorage`
  - `navigator` (except feature-detection that has React Native equivalents)
  - Any browser-only API
- Use **React Query** for all data fetching — it works identically in React Native.
- Use **Zustand** for UI state — it works identically in React Native.
- Use **Zod** for validation — it works identically in React Native.

### 2. Separate Logic from UI Completely
```
❌ BAD — business logic mixed with JSX:
function UniversityCard({ university }) {
  const score = university.gpa >= 3.0 ? 'match' : 'no-match'; // logic in component
  return <div className="...">...</div>;
}

✅ GOOD — logic lives in a pure function, component only renders:
// packages/shared-utils/matching.ts
export function getMatchLabel(studentGpa: number, requiredGpa: number): 'match' | 'no-match' {
  return studentGpa >= requiredGpa ? 'match' : 'no-match';
}

// apps/web/features/universities/UniversityCard.tsx
function UniversityCard({ university }) {
  const label = getMatchLabel(student.gpa, university.minGpa);
  return <div className="...">...</div>;
}
```

### 3. API Hooks Are Shared (React Query)
- Write all React Query hooks in `features/<feature>/api/` with **no JSX, no web-only imports**.
- These hooks will be copy-portable to React Native with zero changes.

```typescript
// features/universities/api/useUniversities.ts
// Works in both React (web) and React Native — no browser APIs used.
export function useUniversities(filters: UniversityFilters) {
  return useQuery({
    queryKey: ['universities', filters],
    queryFn: () => apiClient.get('/universities', { params: filters }),
  });
}
```

### 4. Shared Types — Write Once
- All TypeScript interfaces and types go in a `types/` folder structured for extraction.
- Use the same type names the server uses (match Mongoose schema field names).

```typescript
// types/university.ts — will become packages/shared-types/university.ts
export interface University {
  _id: string;
  name: string;
  country: string;
  city: string;
  tuitionPerYear: number;
  currency: 'BDT' | 'USD' | 'GBP' | 'AUD' | 'MYR';
  routing: {
    studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' | 'VIA_ADMIN';
    agentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' | 'VIA_ADMIN';
  };
}
```

### 5. Shared Zod Validators — Write Once
- Zod schemas in `validators/` are identical for web and mobile.
- The server also imports the same schemas (single source of truth).

### 6. Shared Constants & Formatters — Write Once
```typescript
// utils/formatters.ts — platform-agnostic, no browser APIs
export const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat('en-BD').format(amount)}`;

export const ACADEMIC_LEVELS = ['SSC', 'HSC', 'O-Level', 'A-Level', 'Bachelor', 'Masters', 'Diploma'] as const;

export const ENGLISH_TESTS = ['IELTS', 'TOEFL', 'PTE', 'Duolingo'] as const;

export const DESTINATIONS = ['Malaysia', 'UK', 'USA', 'Australia', 'Canada', 'Europe'] as const;
```

### 7. Auth Token Storage — Abstracted
- NEVER call `localStorage` directly in business logic.
- Create a `tokenStorage` abstraction:

```typescript
// lib/tokenStorage.ts (web version)
export const tokenStorage = {
  getAccessToken: () => localStorage.getItem('accessToken'),
  setAccessToken: (token: string) => localStorage.setItem('accessToken', token),
  removeAccessToken: () => localStorage.removeItem('accessToken'),
};
// React Native version: replace localStorage with SecureStore from expo-secure-store
// Only THIS file changes between web and mobile.
```

### 8. Navigation — Use Abstracted Route Strings
- Define all route paths as constants:
```typescript
// lib/routes.ts
export const ROUTES = {
  HOME: '/',
  UNIVERSITIES: '/universities',
  UNIVERSITY: (id: string) => `/universities/${id}`,
  STUDENT_DASHBOARD: '/dashboard',
  APPLY: (courseId: string) => `/apply/${courseId}`,
} as const;
```
- In React Native, the same `ROUTES` constants map to screen names.

---

## What DOES Differ Between Web and Mobile (UI Layer Only)
| Web (Tailwind + JSX div/span) | React Native (StyleSheet + View/Text) |
|---|---|
| `<div className="flex">` | `<View style={styles.row}>` |
| `<p className="text-sm">` | `<Text style={styles.body}>` |
| `backdrop-blur glassmorphism` | `BlurView` from expo-blur |
| `react-router-dom` | `react-navigation` |
| `localStorage` | `expo-secure-store` |
| `<input type="file">` | `expo-document-picker` |

Everything else — state, API calls, types, validation, business logic — is **identical**.

---

## Summary Checklist (apply to every file)
- [ ] No browser-only APIs in services, hooks, utils, or validators
- [ ] React Query hooks contain no JSX
- [ ] Types use plain TypeScript interfaces (no React-specific types in shared types)
- [ ] Token storage goes through `lib/tokenStorage.ts` abstraction
- [ ] Route paths defined as constants in `lib/routes.ts`
- [ ] Business logic is a pure function — UI component is just a renderer
