# Study-Abroad Gateway Platform — Requirements Document

**Version:** 1.0
**Methodology context:** Feeds directly into the Agile backlog in `03_Agile_Plan.md`
**Reference competitors:** upGrad GSP, ApplyBoard, StudyLink, Edvoy

---

## 1. Vision Statement

A single platform where a student can discover the right university abroad, check
real compatibility (AI-matched), apply, get an offer letter, and arrange the
things around the application (visa, housing, insurance) — while Agents and
Universities work the same pipeline from their own portals, and the Admin
(you) sits in the middle as the routing/mediation layer with full override
control.

---

## 2. Actors / Roles

| Role | Who | Core Need |
|---|---|---|
| **Guest** (no auth) | Anonymous visitor | Search universities & see requirements only |
| **Student** | End applicant | Search, match, apply, track, communicate |
| **Agent** | Recruiting partner/consultancy | Manage multiple students, submit apps, earn commission |
| **University** | Partner institution | Receive/process applications, issue offers, manage course data (if permitted) |
| **Admin (Super Admin)** | You / internal ops team | Master control — routing, university/course CRUD, moderation, commission approval |

A fifth *implicit* actor: **System/AI Engine** — matching + visa prediction service, treated as an internal microservice, not a login role.

---

## 3. Functional Requirements (FR)

Grouped by module. Each FR gets an ID so it can be traced into user stories in
the Agile plan (e.g., FR-STU-01 → STORY-014).

### 3.1 Public / Guest Module
- **FR-PUB-01**: Guest can search/filter universities by country, course, tuition range, intake.
- **FR-PUB-02**: Guest can view a university profile: courses, tuition, entry requirements, campus location (map), living cost estimate.
- **FR-PUB-03**: Guest cannot see AI match score, cannot apply, cannot save favorites — CTA to register/login.
- **FR-PUB-04**: Guest can view country/university guideline pages (visa process, document checklist) published by Admin.

### 3.2 Student Module
- **FR-STU-01**: Student can register/login (email+password, optionally Google OAuth later).
- **FR-STU-02**: Student can build a profile: academic history (O/A-level, bachelor's, GPA/CGPA), English test scores (IELTS/TOEFL/PTE/Duolingo), work experience, financial capacity, preferred countries/courses, passport/nationality.
- **FR-STU-03**: System runs **AI Compatibility Match** against a university/course and returns a match score + reasoning (e.g., GPA gap, English score gap).
- **FR-STU-04**: System runs **AI Visa Success Prediction** using nationality, financial proof strength, academic gap years, chosen country's historical approval pattern, sponsor status, etc. Output = probability band (not a hard guarantee) + risk factors list.
- **FR-STU-05**: Student can shortlist/save universities, and sort search results by "Best Match %".
- **FR-STU-06**: Student can submit an application (choose university + course + intake, upload documents).
- **FR-STU-07**: Application routes according to that specific university's routing flag (see §3.6): **Direct-to-University** or **Via-Admin**.
- **FR-STU-08**: Student can track application status (Submitted → Under Review → Offer Received → Accepted/Rejected → Visa Stage → Enrolled).
- **FR-STU-09**: Student receives offer letters, conditional offer letters, and rejection notices in-app + email.
- **FR-STU-10**: Student can browse and request add-on services: insurance, housing/hostel, airport pickup (marketplace-style listing, Admin curated).
- **FR-STU-11**: Student can message Admin/University (threaded per application) and receive automated + manual email notifications.
- **FR-STU-12**: If a Student was created by an Agent, the account is linked read/write to that Agent (Agent can view/manage on their behalf, unless Student "claims" full independent ownership).

### 3.3 Agent Module
- **FR-AGT-01**: Agent registers, goes through Admin approval/KYC before activation.
- **FR-AGT-02**: Agent can create student profiles on behalf of leads (minimal info first, complete later).
- **FR-AGT-03**: Agent can log leads, set follow-up reminders/tasks, log call/communication notes (mini CRM).
- **FR-AGT-04**: Agent can request "Best University/Country Suggestion" from the AI engine for a given student profile (same matching engine as FR-STU-03, agent-facing wrapper).
- **FR-AGT-05**: Agent can submit applications for their students; routes per university's Agent-routing flag (Direct-to-University / Via-Admin) — this flag can differ from the Student-self routing flag.
- **FR-AGT-06**: Agent has a dashboard of all their students + application statuses.
- **FR-AGT-07**: Agent can view **commission ledger**: per-student, per-university commission rate, accrued amount, status (Pending → Approved → Paid).
- **FR-AGT-08**: Agent can submit a **commission claim/payout request**; Admin approves/rejects with note.
- **FR-AGT-09**: Agent can message Admin and, where permitted, University, per application thread.

### 3.4 University Module
- **FR-UNI-01**: University account created/invited by Admin (not self-signup, to control quality).
- **FR-UNI-02**: University can manage its own course catalog & tuition (if Admin grants "self-manage" permission) OR request changes for Admin to publish (if not granted).
- **FR-UNI-03**: University sees only applications routed to it (either because global flag = Direct, or Admin manually forwarded it).
- **FR-UNI-04**: University can change application status, request additional documents, and issue offer letters (upload PDF + structured fields: conditional/unconditional, scholarship, deadline to accept).
- **FR-UNI-05**: University offer/rejection flows back through the same channel it came from (Admin-mediated apps go back to Admin first; Direct apps go straight to Student/Agent, still copied to Admin for records).
- **FR-UNI-06**: University has a settings panel to toggle **routing mode** independently for: (a) Student-submitted applications, (b) Agent-submitted applications → each can be `DIRECT` or `VIA_ADMIN`.

### 3.5 Admin (Super Admin) Module
- **FR-ADM-01**: Full CRUD on Universities, Courses, Tuition, Intakes, Country guideline pages.
- **FR-ADM-02**: Approve/reject Agent and University account registrations.
- **FR-ADM-03**: Set/override routing flags per university, per actor-type (Student/Agent), globally or with University's own consent flow.
- **FR-ADM-04**: Central inbox — every application, regardless of routing, is visible to Admin (Admin always has visibility even in Direct mode, for audit/oversight — configurable if you want true blind-direct later, default = Admin sees all).
- **FR-ADM-05**: Manually forward an application to a University (for the Via-Admin flow) and forward University's response back to Student/Agent.
- **FR-ADM-06**: Manage add-on service providers (insurance/housing partners), curate listings.
- **FR-ADM-07**: Manage commission rules per university/agent tier; approve/reject/pay commission claims.
- **FR-ADM-08**: Manage email templates for each notification type, and control which events trigger emails to Student / Agent / University.
- **FR-ADM-09**: View system-wide analytics: applications by country/university/status, agent performance, conversion funnel.
- **FR-ADM-10**: Impersonate / view-as (read-only) any account for support purposes, fully audit-logged.
- **FR-ADM-11**: Moderate/edit AI-generated guideline & match content before it's published if "human-in-the-loop" mode is on.

### 3.6 Routing Engine (cross-cutting, important — core differentiator)
- **FR-RTE-01**: Routing config is stored **per University**, with two independent switches:
  - `studentSubmissionRoute`: `DIRECT_TO_UNIVERSITY | VIA_ADMIN`
  - `agentSubmissionRoute`: `DIRECT_TO_UNIVERSITY | VIA_ADMIN`
- **FR-RTE-02**: Only Admin can change these switches (University may "request" a change, Admin confirms) — this stops universities silently opting out of your mediation.
- **FR-RTE-03**: All state transitions are logged (who changed status, when, from where) — needed for commission disputes later.

### 3.7 Communication / Notification Module
- **FR-COM-01**: Per-application threaded messaging between the relevant parties only (Student↔Admin, Agent↔Admin, University↔Admin, or direct pairs if routing = DIRECT).
- **FR-COM-02**: Email notifications for: application submitted, status changed, offer received, document requested, commission approved/paid, account approved.
- **FR-COM-03**: Admin can configure, per University, which events trigger emails to Student, to Agent, and to the Student's own sub-students (i.e., an Agent's students get relevant notifications individually, plus the Agent gets a roll-up).

### 3.8 AI Module (contract-level, not implementation)
- **FR-AI-01**: `POST /match-score` — input: student profile + course requirements → output: score 0–100, matched/unmatched criteria breakdown.
- **FR-AI-02**: `POST /visa-prediction` — input: student profile + destination country + course level → output: probability band (Low/Medium/High) + top contributing risk factors. **Must be labeled as an estimate, not a guarantee**, in both API contract and UI (compliance/legal reason).
- **FR-AI-03**: `POST /recommend` — input: student profile only → output: ranked list of best-fit countries/universities (used by Agent's "suggest best fit" feature).

---

## 4. Non-Functional Requirements (NFR)

| Category | Requirement |
|---|---|
| **Performance** | University search must return results in <500ms for catalog up to ~10k courses (use MongoDB indexes on country/course/tuition, pagination, no full collection scans). |
| **Scalability** | Stateless Node/Express API behind a load balancer; MongoDB Atlas with replica set; horizontal scaling for API layer; AI matching offloaded to a separate service/queue so it never blocks the request thread. |
| **Availability** | Target 99.5% uptime post-launch. Health-check endpoints for uptime monitoring. |
| **Security** | JWT-based auth with short-lived access token + refresh token; RBAC middleware on every route; bcrypt/argon2 password hashing; input validation & sanitization (NoSQL-injection prevention); rate limiting on auth & search endpoints; file upload virus/type scanning; HTTPS everywhere; helmet.js headers. |
| **Data Privacy** | Student academic/financial/passport data is sensitive PII — encrypt sensitive fields at rest where feasible, strict RBAC on who can view what, data retention policy, GDPR-style "right to be forgotten" for EU-bound applicants if relevant. |
| **Auditability** | Every status change, routing change, and admin impersonation action is logged with actor, timestamp, before/after state. |
| **Usability** | Mobile-first responsive UI (students apply from phones a lot); glassmorphism should never reduce text contrast below WCAG AA. |
| **Maintainability** | Clean modular codebase, one responsibility per file, consistent naming, commented public functions/models (see `04_Coding_Standards.md`); >80% path coverage on core business logic via automated tests. |
| **Internationalization** | Currency formatting per country, timezone-aware deadlines; architecture should not block future multi-language support even if not built at launch. |
| **Compliance** | AI outputs (visa prediction) must carry disclaimers; no content that guarantees visa outcomes — legal risk if platform is seen as making promises. |
| **Extensibility** | New "add-on service" types (insurance, housing, forex, SIM cards, flights) should be addable as a generic `ServiceListing` model, not hardcoded per type. |

---

## 5. Out of Scope (v1)

To keep the first shippable version realistic:
- Native mobile apps (responsive web only for v1).
- Payment gateway for tuition itself (only for optional add-on service booking, if included at all in v1).
- Multi-language UI.
- Deep LMS/document e-signature integrations (start with upload + manual review).

Document this explicitly so scope doesn't creep during Sprint planning.
