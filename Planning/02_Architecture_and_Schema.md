# Architecture, Database Schema & API Design

## 1. Tech Stack Summary

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React (Vite) + Tailwind CSS | Vite over CRA — faster dev loop, better for Antigravity-style iterative building |
| UI Style | Glassmorphism, brand-themed | Design tokens defined once, reused everywhere (see §5) |
| State/Data | React Query (server state) + Zustand or Context (light UI state) | Avoid Redux boilerplate unless the app grows large |
| Backend | Node.js + Express | REST API, modular route/controller/service layering |
| Database | MongoDB (Atlas) + Mongoose | Document model fits varied university/course data well |
| Auth | JWT (access + refresh), bcrypt/argon2 | Role-based middleware |
| File Storage | S3-compatible bucket (AWS S3 / Cloudflare R2) | Documents, offer letters, profile pictures — never store binaries in Mongo |
| Email | Transactional email provider (e.g., SendGrid/Postmark) via a queue | Decouple from request/response cycle |
| AI Service | Separate internal service (Node or Python/FastAPI) exposing `/match-score`, `/visa-prediction`, `/recommend` | Keeps AI model iteration independent of the core API's deploy cycle |
| Background Jobs | BullMQ + Redis | Emails, AI scoring batch jobs, reminders |
| Deployment | Docker containers; separate services for API, AI service, worker | Enables independent scaling |

---

## 2. High-Level Architecture

```
                        ┌─────────────────────┐
                        │   React + Tailwind   │
                        │  (Student/Agent/Uni/ │
                        │   Admin portals –    │
                        │  role-based routing) │
                        └──────────┬───────────┘
                                   │ HTTPS/JSON (JWT)
                        ┌──────────▼───────────┐
                        │   Express API Layer  │
                        │  routes → controllers│
                        │  → services → models │
                        └───┬───────────┬───────┘
                            │           │
                 ┌──────────▼──┐   ┌────▼─────────────┐
                 │  MongoDB     │   │  Redis + BullMQ   │
                 │  (Atlas)     │   │  (jobs: email,    │
                 └──────────────┘   │  AI batch, cron)  │
                                    └────┬──────────────┘
                                         │
                              ┌──────────▼───────────┐
                              │   AI Matching Service  │
                              │  /match-score          │
                              │  /visa-prediction       │
                              │  /recommend             │
                              └────────────────────────┘
```

**Why split the AI service out:** matching/visa-prediction logic will change fast
(you'll tune weights, add data sources) — keeping it as its own service means you
can redeploy/retrain without touching or risking the core transactional API.

---

## 3. Folder Structure (Backend)

```
/server
 ├── src/
 │   ├── config/            # db.js, env.js, s3.js, redis.js
 │   ├── models/            # Mongoose schemas (one file per entity)
 │   ├── routes/             # thin route definitions, grouped by role/module
 │   ├── controllers/        # request/response handling only
 │   ├── services/           # business logic (routing engine, commission calc, etc.)
 │   ├── middlewares/        # auth.js, rbac.js, errorHandler.js, validate.js
 │   ├── validators/         # Joi/Zod schemas per route
 │   ├── jobs/                # BullMQ processors (email, AI batch)
 │   ├── utils/                # logger, apiResponse wrapper, constants
 │   └── app.js
 ├── tests/
 │   ├── unit/                # per-service, mocked DB
 │   └── integration/         # supertest, in-memory Mongo
 └── server.js
```

## 4. Folder Structure (Frontend)

```
/client
 ├── src/
 │   ├── app/                 # routing, providers, layout shells per role
 │   ├── features/            # feature-first folders: universities, applications,
 │   │                         # students, agents, admin, auth, commissions
 │   │   └── universities/
 │   │       ├── api/          # react-query hooks calling backend
 │   │       ├── components/
 │   │       └── UniversitySearchPage.jsx
 │   ├── components/ui/       # shared glassmorphism primitives (GlassCard, GlassButton…)
 │   ├── styles/               # tailwind.config.js tokens, globals.css
 │   ├── hooks/
 │   ├── lib/                  # axios instance, auth helpers
 │   └── main.jsx
 └── tests/
```

**Feature-first, not type-first** — keeps related UI/logic together, much easier
to navigate when vibe-coding with AI assistance since each prompt/edit stays
scoped to one feature folder.

---

## 5. Design System Snapshot (Glassmorphism + Brand)

Define once in `tailwind.config.js` and a `styles/tokens.css`, reuse everywhere:

```css
:root {
  /* Replace with actual brand hex codes */
  --brand-primary: #2F5DFF;
  --brand-secondary: #00C2A8;
  --brand-accent: #FF6B4A;
  --glass-bg: rgba(255, 255, 255, 0.12);
  --glass-border: rgba(255, 255, 255, 0.25);
  --glass-blur: 16px;
}
```

Base reusable component pattern:

```jsx
// components/ui/GlassCard.jsx
// Reusable glassmorphism container used across all role dashboards.
// Keeps blur/opacity/border consistent so design stays uniform without
// re-declaring the same Tailwind classes in every feature.
export default function GlassCard({ children, className = "" }) {
  return (
    <div
      className={`backdrop-blur-md bg-white/10 border border-white/20
                  rounded-2xl shadow-lg shadow-black/10 ${className}`}
    >
      {children}
    </div>
  );
}
```

Rule of thumb: glass panels sit on a gradient or photo background for the
effect to read properly — keep a consistent background layer at the layout
level, not per-page.

---

## 6. Core Database Schema (MongoDB / Mongoose)

Only key fields shown — comments indicate intent, matching your "comment every
major object" requirement.

### 6.1 User (base) — discriminator pattern for roles

```js
// models/User.js
// Base user document. Role-specific fields live in discriminator schemas
// (Student, Agent, UniversityStaff, Admin) so auth/login logic stays unified
// while each role keeps its own shape.
const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["student", "agent", "university", "admin"], required: true },
  status: { type: String, enum: ["pending", "active", "suspended"], default: "pending" },
  createdAt: { type: Date, default: Date.now },
}, { discriminatorKey: "role", timestamps: true });
```

### 6.2 Student (discriminator)

```js
// models/Student.js
// Extends User. Holds everything the AI matching/visa engine reads.
// createdByAgent links back to the Agent if this profile originated
// from an Agent-created lead (null if self-registered).
const studentSchema = new Schema({
  fullName: String,
  nationality: String,
  passportNumber: String,          // consider field-level encryption
  academicHistory: [{
    level: String,                  // "O-Level" | "A-Level" | "Bachelor" ...
    institution: String,
    gpa: Number,
    scale: Number,                  // e.g. 4.0 or 5.0 scale
    graduationYear: Number,
  }],
  englishTest: {
    type: { type: String },         // IELTS | TOEFL | PTE | Duolingo
    score: Number,
    testDate: Date,
  },
  financials: {
    sponsorType: String,            // self | family | scholarship | loan
    proofOfFundsAmount: Number,
    currency: String,
  },
  preferences: {
    countries: [String],
    courses: [String],
    intake: String,
  },
  createdByAgent: { type: Schema.Types.ObjectId, ref: "User", default: null },
  routingOverride: { type: String, enum: ["DEFAULT", "DIRECT_TO_UNIVERSITY", "VIA_ADMIN"], default: "DEFAULT" },
});
```

### 6.3 University

```js
// models/University.js
// A partner institution. Routing flags here are the heart of the
// "direct vs via-admin" business rule (FR-RTE-01).
const universitySchema = new Schema({
  name: { type: String, required: true },
  country: String,
  city: String,
  location: { lat: Number, lng: Number },   // for map display
  description: String,
  livingCostEstimateMonthly: Number,
  currency: String,
  selfManageCatalog: { type: Boolean, default: false }, // can Uni edit its own courses?
  routing: {
    studentSubmissionRoute: { type: String, enum: ["DIRECT_TO_UNIVERSITY", "VIA_ADMIN"], default: "VIA_ADMIN" },
    agentSubmissionRoute: { type: String, enum: ["DIRECT_TO_UNIVERSITY", "VIA_ADMIN"], default: "VIA_ADMIN" },
  },
  contactUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }], // university staff accounts
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
```

### 6.4 Course

```js
// models/Course.js
// Belongs to a University. Kept separate (not embedded) because courses
// are queried/filtered independently at high volume in search.
const courseSchema = new Schema({
  university: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
  name: String,
  level: String,               // Bachelor | Master | PhD | Diploma
  durationMonths: Number,
  tuitionPerYear: Number,
  currency: String,
  intakes: [String],           // ["Fall 2026", "Spring 2027"]
  requirements: {
    minGpa: Number,
    gpaScale: Number,
    englishTest: { type: String },
    minEnglishScore: Number,
    workExperienceRequired: Boolean,
  },
});
courseSchema.index({ university: 1, level: 1 });
courseSchema.index({ tuitionPerYear: 1 });
```

### 6.5 Agent

```js
// models/Agent.js
// Extends User. Commission summary is denormalized here for fast dashboard
// reads; source of truth for individual commission entries is the
// Commission collection (6.8).
const agentSchema = new Schema({
  agencyName: String,
  kycStatus: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
  commissionTierId: { type: Schema.Types.ObjectId, ref: "CommissionTier" },
});
```

### 6.6 Application

```js
// models/Application.js
// Central pipeline object. routePath records how this specific application
// travelled (DIRECT or VIA_ADMIN) so history is preserved even if the
// university's global routing flag changes later.
const applicationSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  submittedByAgent: { type: Schema.Types.ObjectId, ref: "User", default: null },
  university: { type: Schema.Types.ObjectId, ref: "University", required: true },
  course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  intake: String,
  routePath: { type: String, enum: ["DIRECT_TO_UNIVERSITY", "VIA_ADMIN"], required: true },
  status: {
    type: String,
    enum: ["SUBMITTED", "UNDER_REVIEW", "DOCS_REQUESTED", "OFFER_RECEIVED",
           "ACCEPTED", "REJECTED", "VISA_STAGE", "ENROLLED", "WITHDRAWN"],
    default: "SUBMITTED",
  },
  documents: [{ name: String, fileUrl: String, uploadedAt: Date }],
  offerLetter: { fileUrl: String, type: String, scholarshipAmount: Number, deadline: Date },
  statusHistory: [{
    status: String,
    changedBy: { type: Schema.Types.ObjectId, ref: "User" },
    note: String,
    at: { type: Date, default: Date.now },
  }],
  aiMatch: { score: Number, computedAt: Date },     // snapshot at time of apply
}, { timestamps: true });
applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ university: 1, status: 1 });
```

### 6.7 Message / Thread

```js
// models/MessageThread.js
// One thread per application. participants array restricts who can post/read,
// enforced in the service layer, not just the client.
const messageThreadSchema = new Schema({
  application: { type: Schema.Types.ObjectId, ref: "Application", required: true },
  participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
  messages: [{
    sender: { type: Schema.Types.ObjectId, ref: "User" },
    text: String,
    attachmentUrl: String,
    sentAt: { type: Date, default: Date.now },
  }],
});
```

### 6.8 Commission

```js
// models/Commission.js
// One entry per (agent, application). Kept append-only style — status
// transitions are tracked, never overwritten, for audit/dispute purposes.
const commissionSchema = new Schema({
  agent: { type: Schema.Types.ObjectId, ref: "User", required: true },
  application: { type: Schema.Types.ObjectId, ref: "Application", required: true },
  amount: Number,
  currency: String,
  status: { type: String, enum: ["PENDING", "APPROVED", "PAID", "REJECTED"], default: "PENDING" },
  claimedAt: Date,
  paidAt: Date,
  adminNote: String,
}, { timestamps: true });
```

### 6.9 ServiceListing (insurance / housing / etc. — generic, extensible)

```js
// models/ServiceListing.js
// Generic add-on marketplace item, kept generic on purpose (FR extensibility)
// so new service categories don't require schema migrations.
const serviceListingSchema = new Schema({
  category: { type: String, enum: ["INSURANCE", "HOUSING", "HOSTEL", "AIRPORT_PICKUP", "OTHER"] },
  title: String,
  provider: String,
  country: String,
  priceFrom: Number,
  currency: String,
  description: String,
  isActive: { type: Boolean, default: true },
});
```

### 6.10 CountryGuideline

```js
// models/CountryGuideline.js
// Admin-authored (or AI-drafted + admin-approved) guidance content shown
// on public pages per country/university.
const countryGuidelineSchema = new Schema({
  country: String,
  visaProcessSummary: String,
  documentChecklist: [String],
  estimatedProcessingTime: String,
  lastReviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
  publishedAt: Date,
});
```

### 6.11 AuditLog

```js
// models/AuditLog.js
// Cross-cutting audit trail: routing changes, impersonation, status overrides.
const auditLogSchema = new Schema({
  actor: { type: Schema.Types.ObjectId, ref: "User" },
  action: String,             // e.g. "ROUTING_CHANGED", "IMPERSONATE_START"
  targetType: String,         // "University" | "Application" | "User"
  targetId: Schema.Types.ObjectId,
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
  at: { type: Date, default: Date.now },
});
```

---

## 7. Key API Endpoints (REST)

```
# Public
GET   /api/universities?country=&course=&minTuition=&maxTuition=&intake=
GET   /api/universities/:id
GET   /api/guidelines/:country

# Auth
POST  /api/auth/register
POST  /api/auth/login
POST  /api/auth/refresh
POST  /api/auth/logout

# Student
GET   /api/students/me
PUT   /api/students/me/profile
POST  /api/students/me/match/:courseId        -> calls AI service
POST  /api/students/me/visa-prediction/:country -> calls AI service
GET   /api/students/me/applications
POST  /api/applications                        -> create application (routing engine decides routePath)

# Agent
POST  /api/agents/students                      -> create student lead
GET   /api/agents/students
POST  /api/agents/leads/:id/followup
GET   /api/agents/commissions
POST  /api/agents/commissions/:id/claim

# University
GET   /api/university/applications
PATCH /api/university/applications/:id/status
POST  /api/university/applications/:id/offer-letter
PATCH /api/university/settings/routing

# Admin
GET   /api/admin/universities
POST  /api/admin/universities
PATCH /api/admin/universities/:id
PATCH /api/admin/universities/:id/routing
GET   /api/admin/applications
POST  /api/admin/applications/:id/forward-to-university
POST  /api/admin/applications/:id/forward-to-student
GET   /api/admin/commissions
PATCH /api/admin/commissions/:id/approve
GET   /api/admin/analytics/overview

# AI Service (internal, called server-to-server)
POST  /ai/match-score
POST  /ai/visa-prediction
POST  /ai/recommend
```

Every non-public route passes through `authMiddleware` → `rbacMiddleware(role)`
→ controller. The **routing engine** itself lives in
`services/routingService.js`, called from the `POST /api/applications`
controller — this is the one function that decides `routePath` based on
who's submitting (student vs agent) and that university's flags. Keeping it
as one isolated service makes it the single easiest thing to unit test
thoroughly (see testing doc).
