# OWASP Security-First Coding Rules

Based on OWASP Top 10 — apply to every backend file generated.

## A01 — Broken Access Control
- EVERY non-public route passes through `authMiddleware` then `rbacMiddleware(role)` — no exceptions.
- Never trust client-supplied user IDs — always derive the acting user from `req.user` (the verified JWT payload), never from `req.body.userId`.
- University staff can only see applications routed to their university. Always filter by `university: req.user.universityId`.
- Agents can only see their own students. Always filter by `createdByAgent: req.user._id`.
- Admin impersonation is read-only and fully audit-logged (`AuditLog` collection, `IMPERSONATE_START/END` actions).

## A02 — Cryptographic Failures
- Passwords hashed with `bcrypt` (minimum 12 rounds) — never store plaintext or MD5/SHA1.
- JWT secrets loaded from `.env` — never hardcoded. Access token TTL: 15 minutes. Refresh token TTL: 7 days.
- Sensitive student fields (passport number) should use field-level encryption where feasible.
- HTTPS enforced in production (handled at infrastructure level, but `helmet` enforces HSTS headers).

## A03 — Injection
- NEVER concatenate user input into MongoDB queries — always use Mongoose schema typing and sanitized query objects.
- Use `express-mongo-sanitize` middleware to strip `$` and `.` from user input before it reaches Mongoose.
- Validate all inputs with Zod schema middleware BEFORE the controller runs — controllers never manually check `req.body` fields.

## A04 — Insecure Design
- Routing engine decisions are pure functions in `routingService.js` — no side effects, fully unit tested.
- Commission calculations are immutable append-only records — never overwrite a commission entry.
- AI visa prediction output MUST include a disclaimer text field — it is a compliance requirement.

## A05 — Security Misconfiguration
- Use `helmet()` middleware on every Express app — sets secure HTTP headers.
- CORS configured to specific allowed origins only — never `origin: '*'` in production.
- Error responses NEVER include stack traces in production (`NODE_ENV === 'production'`).
- Remove all `console.log` debugging before any shared build — use a proper logger (`pino` or `winston`).

## A06 — Vulnerable & Outdated Components
- Run `npm audit` before every deployment.
- No packages with HIGH or CRITICAL severity vulnerabilities shipped.

## A07 — Identification & Authentication Failures
- Rate limit authentication endpoints: max 10 attempts per 15 minutes per IP (`express-rate-limit`).
- Logout invalidates the refresh token server-side (token blocklist or short TTL strategy).
- Never return the password hash in ANY API response — use `.select('-passwordHash')` on all User queries.

## A08 — Software & Data Integrity Failures
- File uploads: validate MIME type AND file extension. Reject executables.
- Use `multer` with `fileFilter` — only allow: PDF, JPG, PNG, DOCX for documents.
- File size limit: 10MB per upload.

## A09 — Security Logging & Monitoring
- Log every: auth failure, RBAC rejection, routing change, admin impersonation, commission approval.
- Logs include: actor ID, timestamp, action, target entity ID, before/after state.
- Store in `AuditLog` collection — never delete audit logs.

## A10 — Server-Side Request Forgery (SSRF)
- Never make HTTP requests to URLs supplied by the user.
- AI service calls are server-to-server only on internal network — never expose the AI service URL to the client.
