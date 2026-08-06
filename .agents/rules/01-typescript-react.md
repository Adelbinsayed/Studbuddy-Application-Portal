# Matt Pocock TypeScript & React Rules

Derived from Matt Pocock's Total TypeScript skills and best practices.

## TypeScript

- **No `any`** — use `unknown` when the type is truly unknown, then narrow it.
- **No non-null assertions (`!`)** — use optional chaining (`?.`) or explicit guards.
- **No type assertions (`as X`)** unless you can explain why the compiler is wrong. Use Zod parsing or type guards instead.
- **Prefer `type` over `interface`** for object shapes — `interface` only when you explicitly need declaration merging.
- **Infer, don't annotate** — let TypeScript infer return types from implementations; annotate only when needed for documentation or when inference fails.
- **Use `satisfies`** to validate object literals against a type without widening: `const config = { ... } satisfies Config`.
- **Discriminated unions** over optional fields when modeling state: `type State = { status: "loading" } | { status: "success"; data: Data } | { status: "error"; error: string }`.
- **`as const`** for readonly literal tuples and object literals that should not be widened.
- **Generic constraints** — always constrain generics: `<T extends object>` not bare `<T>`.

## React

- **Named exports** for all components — no default-only exports except for page files (Next.js/Vite convention).
- **One component = one responsibility** — if JSX return exceeds ~150 lines, split it.
- **No inline fetch/axios** inside component bodies — data fetching lives in React Query hooks (`features/<feature>/api/`).
- **No `useEffect` for derived state** — compute it during render or use `useMemo`.
- **`useCallback` only when passed as a prop** to a memoized child — don't premature-optimize.
- **Keys must be stable and unique** — never use array index as key for dynamic lists.
- **Error boundaries** around every major feature section — don't let one widget crash the whole page.
- **Controlled vs uncontrolled forms** — use React Hook Form for all forms; never mix controlled and uncontrolled inputs.

## File Naming
- Components: `PascalCase.tsx`
- Hooks: `camelCase.ts` with `use` prefix
- Services/utils: `camelCase.ts`
- Constants: `UPPER_SNAKE_CASE` values in `camelCase.ts` files
