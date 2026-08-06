# Hard Rules — StudyBuddy (Non-Negotiable)

These rules apply to every file, every prompt, every session. They cannot be overridden by any other instruction.

## 1. No Hardcoded Secrets
- NEVER hardcode passwords, API keys, JWT secrets, DB URIs, SMTP credentials, or any secret value in source code.
- ALL secrets live in `.env` only.
- `.env.example` MUST be committed with placeholder values (e.g. `JWT_ACCESS_SECRET=your-secret-here`).
- `.env` is always in `.gitignore` — check before every commit.
- On app boot, validate all required env vars are present. Throw a clear error if any are missing.

## 2. No Coding Before "Proceed"
- Do NOT write, generate, or modify any source code until the user explicitly says **"proceed"**.
- Planning, analysis, artifact creation, and question-asking are allowed at any time.
- Once the user says proceed, execute the approved implementation plan exactly as written.

## 3. No Skipping Layers
- Backend strictly follows: `routes → controllers → services → models`. No skipping.
- Controllers never contain business logic. Services never call `res.status()`.

## 4. No Raw Errors to Client
- Never expose stack traces, Mongoose errors, or DB internals in API responses in production.
- Use `ApiError` class thrown from services, caught by central `errorHandler` middleware.

## 5. Test Every Unit
- Every new service function ships with a corresponding test file.
- Minimum test cases: happy path, unauthorized/invalid input, edge case.

## 6. Mobile-First Responsiveness at Every Step (NON-NEGOTIABLE)
- **Every component, every screen, every layout must be tested for mobile BEFORE it is considered done.**
- Write mobile styles FIRST, then add `sm:`, `md:`, `lg:` overrides for larger screens — never the reverse.
- NEVER ship a screen that only works on desktop. Every Epic, every story, every component is mobile-ready on first commit.
- Minimum breakpoints to verify every time:
  - `320px` — small phones (iPhone SE)
  - `375px` — standard phones (iPhone 14)
  - `768px` — tablets
  - `1280px` — desktop
- Navigation collapses to hamburger + drawer on mobile.
- Filter rails collapse to a bottom-sheet drawer on mobile (not inline sidebar).
- Status timelines switch from horizontal (desktop) to vertical (mobile).
- Data tables become scrollable horizontally or switch to card view on mobile.
- Touch targets minimum `44×44px` — no tiny buttons on mobile.
- Font sizes never below `14px` on mobile for body copy.
- No horizontal overflow — `overflow-x: hidden` on the root, and never use fixed pixel widths that exceed viewport.
- Glassmorphism: cap simultaneously-blurred elements on mobile — blur the container, not every card in a grid.
- Test every form on mobile: input fields, dropdowns, file uploads, and wizards must all be finger-friendly.

