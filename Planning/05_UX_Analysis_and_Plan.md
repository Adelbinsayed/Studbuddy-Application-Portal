# UX Analysis & Plan

## 1. The Core UX Problem to Solve

Five roles share one pipeline, but each role must only ever see what's relevant
to them, and the "routing" logic (Direct vs Via-Admin) is invisible plumbing —
if it leaks into the UI as a confusing status, trust breaks. So the UX mandate is:

1. **Progressive disclosure by role** — nobody sees a control that isn't
   theirs to use.
2. **Status always reads as human-understandable**, regardless of which
   route the application actually took internally (Student never sees
   "VIA_ADMIN" — they see "Under review").
3. **Reduce anxiety** — international applications are high-stakes,
   long-duration (weeks/months), multi-party. The single biggest UX lever
   here isn't visual polish, it's **making "where do things stand right
   now" obvious at every screen**, because that's what a stressed applicant
   or a commission-chasing agent keeps coming back to check.

---

## 2. Personas

### Persona A — Student ("Rafi", prospective applicant)
- **Goal:** Find a university abroad he can realistically get into and afford,
  without visiting 10 different sites.
- **Pain today:** Doesn't know if his GPA/IELTS score is "good enough,"
  doesn't know his visa odds, doesn't trust generic agent promises.
- **Key screens:** Search & filters, University profile, Profile builder,
  Match score + visa insight, Application tracker, Messaging.
- **Emotional state to design for:** Anxious, hopeful, easily overwhelmed by
  paperwork — UI must reduce cognitive load, one decision at a time.

### Persona B — Agent ("Nusrat", consultancy staff)
- **Goal:** Manage 30–100 leads/students at once, submit clean applications
  fast, get paid correctly and on time.
- **Pain today:** Spreadsheets and WhatsApp for lead tracking; no visibility
  into commission status until she manually chases the agency.
- **Key screens:** Lead/CRM dashboard, bulk student list, AI "suggest best
  fit" tool, commission ledger, claim flow.
- **Emotional state to design for:** Time-pressured, transactional — needs
  speed and bulk actions, not delightful micro-interactions.

### Persona C — University staff ("Admissions Officer")
- **Goal:** Process a queue of applications with minimum friction, issue
  offers correctly, not miss deadlines.
- **Pain today:** Emails and PDFs scattered across inboxes.
- **Key screens:** Application inbox (routed only), document review, offer
  letter issuance, routing settings.
- **Emotional state to design for:** Efficiency-first, low tolerance for
  UI friction — this persona will abandon the tool if it's slower than email.

### Persona D — Admin/Super Admin (you / ops team)
- **Goal:** See everything, intervene anywhere, keep the business layer
  (commission, routing, catalog accuracy) correct.
- **Key screens:** Central inbox, routing control center, catalog CRUD,
  commission approvals, analytics.
- **Emotional state to design for:** Needs power-user density — this is the
  one role where information density beats simplicity; don't over-simplify
  the admin UI at the cost of speed.

### Persona E — Guest (pre-auth visitor)
- **Goal:** Window-shop before committing to creating an account.
- **Key screens:** Search, University profile, Country guideline pages.
- **Design mandate:** Every guest screen needs a soft, specific conversion
  nudge (not a generic "Sign up!" banner) — e.g. on a university profile:
  *"Log in to see your match score for this course."*

---

## 3. Information Architecture (per role)

```
PUBLIC (no auth)
├── Home / Search
├── University Profile (search, tuition, requirements, campus map)
├── Country Guidelines
└── Login / Register

STUDENT (auth)
├── Dashboard (status snapshot + recommended universities)
├── Search (now with Match % sort)
├── University Profile (now with Match score + Visa insight)
├── My Profile (academic / English / financial / preferences)
├── My Applications (list → detail → status timeline → messages)
├── Services (insurance / housing / hostel marketplace)
└── Messages

AGENT (auth)
├── Dashboard (lead funnel snapshot)
├── Leads / CRM (list, add, follow-up)
├── My Students (each = mini student profile + apps, agent-managed)
├── Applications (across all their students)
├── AI Suggest (paste/select student → best-fit list)
├── Commissions (ledger, claim)
└── Messages

UNIVERSITY (auth)
├── Application Inbox (routed only, filter/sort by status)
├── Application Detail (docs, offer letter upload, status change)
├── Course Catalog (if self-manage granted) / Change Requests (if not)
├── Routing Settings (toggle, needs Admin confirm)
└── Messages

ADMIN (auth)
├── Central Inbox (ALL applications, filters by route/status/university)
├── University & Course Management (CRUD)
├── Routing Control Center (per-university, per-actor-type flags)
├── Account Approvals (Agent/University)
├── Commission Approvals
├── Content (Country Guidelines, Service Listings)
├── Analytics
└── Audit Log
```

---

## 4. Critical User Journeys

### 4.1 Guest → Applying Student (conversion journey)
Shown in the diagram above. Design implications per step:
- **Guest search**: filters must feel instantly responsive (client-side
  debounce + skeleton loaders, not full-page reloads).
- **Register**: minimize fields at signup (email + password only); push
  profile depth to the next step so signup friction stays low.
- **Complete profile**: multi-step wizard, not one giant form — save
  progress at each step, show a completion % so the student feels momentum.
- **Match and apply**: this is the "aha" moment — the match score and visa
  insight should visually dominate the university profile page once logged
  in, not be a buried tab.
- **Track status**: a single visual timeline component reused everywhere
  (dashboard card, application detail, email) so the mental model is
  consistent.

### 4.2 Agent: Lead → Submitted Application → Paid Commission
```
Add lead → Follow-up log → Convert to student profile → AI "suggest best fit"
→ Submit application (routes per university flag) → Track status →
Offer received → Student accepts → Commission entry appears (PENDING) →
Agent claims → Admin approves → PAID
```
UX implication: the commission ledger entry should appear automatically the
moment its trigger event fires (don't make the agent hunt for it), with a
clear status chip (Pending/Approved/Paid) and a running total at the top of
the ledger — agents will check this screen obsessively, so it needs to load
fast and feel trustworthy (exact numbers, timestamps, no ambiguity).

### 4.3 University: Offer Round-Trip
```
Application appears in Inbox (badge: routed via Admin or Direct — internal
label only, not shown to Uni as jargon) → Officer opens, requests doc if
needed → Reviews → Uploads offer letter (structured fields + PDF) →
Status = OFFER_RECEIVED → flows back through same channel it came from
```
UX implication: offer letter upload should be a **structured form**, not
just a file picker — capture conditional/unconditional, scholarship amount,
accept-by deadline as real fields, because those fields drive the student's
status timeline and reminder emails. A bare PDF upload loses that.

### 4.4 Admin: Routing Oversight
Admin's Central Inbox needs **one filter that matters most**: by status,
with route origin as a secondary visible tag. The routing control center
itself is a settings-table UX (one row per university, two toggle switches),
not buried in each university's edit form — Admin will manage this in bulk,
across many universities, so it deserves its own screen.

---

## 5. Key Screen Specifications

For each: layout regions, primary content, and required states (loading /
empty / error) — these map directly onto Epics 2–9 from the Agile plan.

### 5.1 Search & Discovery (Guest + Student)
- **Layout:** Left filter rail (country, course level, tuition range, intake,
  English test) + result grid of GlassCards.
- **Card content:** University name, country/city, tuition from, 1-line
  standout fact, and — only if logged in — Match % badge, sortable.
- **States:** Skeleton cards while loading; empty state = "No universities
  match these filters" + a one-click "clear filters" action, never a dead end.
- **Mobile:** Filters collapse into a bottom-sheet drawer, not inline.

### 5.2 University Profile
- **Layout:** Hero (name, country, glass hero card over a photo/gradient) →
  tabs: Overview / Courses & Tuition / Living Cost / Requirements / Location
  (map).
- **Logged-in extra:** Match score panel pinned near the top with a
  breakdown (met/unmet criteria as a simple checklist, not a black-box
  number) — transparency here builds trust more than a bare percentage.
- **CTA:** "Apply now" always visible (sticky on mobile), disabled with a
  tooltip if profile is incomplete rather than hidden.

### 5.3 Student Profile Builder
- **Pattern:** Multi-step wizard (Academic → English test → Financials →
  Preferences), each step autosaves.
- **Progress indicator:** persistent completion %, since match accuracy and
  visa prediction both depend on completeness — tell the student *why* each
  field matters ("Universities use this to check eligibility") inline, not
  just collect data silently.

### 5.4 Match Score & Visa Insight
- **Match score:** number + breakdown list (criterion, required, yours, met/
  not-met) — never just a bare percentage with no reasoning.
- **Visa insight:** probability *band* (Low/Medium/High), never a bare
  percentage that reads as a guarantee; risk factors listed as plain-language
  bullets; **disclaimer text always visible, not in fine print** — this is a
  compliance requirement, not just an NFR.

### 5.5 Application Tracker
- **Component:** Horizontal (desktop) / vertical (mobile) status timeline —
  Submitted → Under Review → Docs Requested (conditional branch) → Offer
  Received → Accepted → Visa Stage → Enrolled.
- **Reused everywhere:** dashboard summary card, application detail page,
  and as the visual language in status-change emails, so a student
  recognizes the same shape regardless of where they see it.

### 5.6 Agent CRM / Lead List
- **Layout:** Table view (not cards) — agents manage volume, table density
  wins over visual flourish here. Columns: name, stage, last follow-up,
  next action due, linked application status.
- **Bulk actions:** select multiple leads → bulk follow-up reminder.
- **Empty state:** "No leads yet — add your first lead" with the Add button
  inline, not just in a header.

### 5.7 Commission Ledger
- **Layout:** Summary strip (Total earned / Pending / Paid) above a
  transaction table (student, university, amount, status, date).
- **Status chips:** color-coded, but paired with text label (not color-only,
  for accessibility) — Pending (amber), Approved (blue), Paid (green),
  Rejected (red, with Admin's note visible on hover/tap).

### 5.8 University Application Inbox
- **Layout:** Table/list with filter chips (status), search by student name.
- **Detail panel:** slide-over or split-view (not full page nav) so officers
  can triage quickly without losing their place in the list — this directly
  serves Persona C's "don't slow me down" need.

### 5.9 Admin Central Inbox + Routing Control Center
- **Central Inbox:** highest information density in the whole app — table
  view, heavy filtering (university, status, route, date range), bulk
  forward action.
- **Routing Control Center:** one settings table, one row per university,
  two toggle switches (Student route / Agent route), each toggle opens a
  confirm dialog (per FR-RTE-02, changes are consequential — never a silent
  instant toggle).

### 5.10 Messaging
- **Pattern:** Threaded, scoped per application, familiar chat UI (bubble
  list + composer). Read receipts optional for v1 (nice-to-have, not core).
- **Access control surfaces in UX too:** if a user isn't a participant, the
  thread simply doesn't appear in their list — don't show a locked/greyed
  thread, that just invites confusion about why they can't see it.

---

## 6. Glassmorphism-Specific UX Rules

Glassmorphism is easy to make illegible — these rules keep it usable, not
just pretty:

1. **One consistent background layer per role-shell** (a fixed gradient or
   soft blurred brand-image), not per-card — glass only reads as "glass"
   against a busy-enough background; a plain white page makes every glass
   card look like a grey smudge.
2. **Text contrast is non-negotiable** — always test actual rendered text
   against WCAG AA (4.5:1) on top of the blurred background, not just against
   the flat glass color. Status-critical text (match score, deadlines) gets
   a slightly higher-opacity backing, not the thinnest glass variant.
3. **Don't glass everything** — data tables (Admin inbox, Agent CRM,
   Commission ledger) should be **solid, high-density surfaces**, not
   glass; glassmorphism belongs on marketing/dashboard/profile surfaces
   where it doesn't compete with reading dense data.
4. **Mobile performance** — backdrop-blur is expensive; cap the number of
   simultaneously-blurred elements on screen (e.g., don't blur every card in
   a 20-item grid — blur the container, keep cards as solid or lightly
   tinted).
5. **Dark mode** — glass effects need a distinct dark-mode token set (lower
   opacity white overlays read muddy on dark backgrounds); design both from
   day one rather than retrofitting.

---

## 7. State Design Conventions (apply everywhere)

| State | Rule |
|---|---|
| **Loading** | Skeleton screens matching final layout shape — never a generic spinner for list/detail views (spinners fine for button-level actions only). |
| **Empty** | Always explain *why* it's empty + give a next action (never a bare "No data"). |
| **Error** | Human-readable message + retry action; never show raw API/server error text. |
| **Success/confirmation** | Toast for minor actions (saved, sent); modal confirm only for consequential/irreversible actions (routing change, commission approval, offer letter submission). |
| **Permission-denied** | Should rarely be visible at all — if a user shouldn't see something, hide it, don't show a disabled/greyed version that invites "why can't I do this?" support tickets. |

---

## 8. Accessibility Checklist (WCAG AA baseline)

- Contrast ≥4.5:1 for body text, ≥3:1 for large text/icons — verified against
  actual rendered glass backgrounds, not assumed.
- All interactive elements keyboard-navigable, visible focus states (glass UI
  often hides focus rings by accident — explicitly style them).
- Status conveyed by icon/text + color, never color alone (commission chips,
  application status).
- Form fields: real `<label>`s, inline validation messages tied via
  `aria-describedby`, not placeholder-only labels.
- Timeline/stepper components: accessible as an ordered list with current
  step announced, not purely visual.

---

## 9. Usability Testing Plan (ties into the Agile sprints from `03_Agile_Plan_and_Testing.md`)

| When | What | How |
|---|---|---|
| End of Epic 2 (catalog live) | Guest search flow | 3–5 informal think-aloud sessions with non-users; can they find a university and understand tuition/requirements without help? |
| End of Epic 3–4 (profile + match) | Profile builder + match score comprehension | Do testers understand *why* their score is what it is, without explanation? |
| End of Epic 5 (application pipeline) | Apply flow + status tracker | Time-to-complete an application; does the status timeline reduce "what's happening now" questions? |
| End of Epic 7 (agent portal) | Agent CRM + commission ledger | Test with an actual agent persona if possible — task: add a lead, submit an app, find their commission status, in under N minutes. |
| End of Epic 11 (polish) | Full moderated usability pass, all 4 roles | 5-user-per-role minimum, scripted tasks + SUS (System Usability Scale) survey. |

---

## 10. UX Metrics / Funnel to Track Post-Launch

- **Guest → Registered:** conversion rate off search/profile pages.
- **Registered → Profile complete:** drop-off per wizard step (instrument
  each step, not just start/finish).
- **Profile complete → First application submitted:** time-to-first-apply.
- **Application → Offer:** cycle time (also a business/ops metric, not just UX).
- **Agent activation:** leads added → students converted → applications
  submitted per agent (identifies agents who need onboarding help).
- **Support/message volume per application** — a proxy for confusion; spikes
  here point at a specific screen needing a UX fix, not just "add more help
  text" everywhere.

---

## 11. How This Maps Back to the Build Order

UX work isn't a separate phase — bake it into the same epics from
`03_Agile_Plan_and_Testing.md`:
- Epic 2–3: ship Search, University Profile, Profile Builder with real
  loading/empty/error states from day one (don't defer "polish" — these
  states are core UX, not decoration).
- Epic 4–5: match score + visa insight UI ships with the disclaimer and
  breakdown list from the first version, not added later — this is a trust
  feature, not cosmetic.
- Epic 6–8: role-specific density rules (glass for Student/Agent dashboards,
  solid tables for University/Admin operational screens) applied per-portal
  as each is built, not retrofitted in Epic 11.
- Epic 11 stays focused on: visual consistency pass, brand token
  application, accessibility audit, and the full moderated usability test —
  not first-time UX design.
