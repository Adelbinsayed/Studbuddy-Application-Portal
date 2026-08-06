# Tailwind CSS & Design System Rules

## Design Token Discipline
- ALL color, shadow, radius, and spacing values come from CSS custom properties defined in `globals.css`.
- NEVER redeclare glass effect values (`backdrop-blur`, `bg-white/X`, `border-white/X`) outside `components/ui/`. Every feature composes from `GlassCard`, `GlassButton`, `GlassInput`.
- NEVER use arbitrary Tailwind values (e.g. `w-[347px]`, `text-[#2D2D92]`) — use tokens or extend `tailwind.config.js` properly.
- NEVER use inline `style={}` for anything Tailwind already covers. Reserve inline styles only for computed dynamic values (e.g. a match-score progress bar width percentage).

## StudyBuddy Color Rules
- Primary actions: `bg-[--color-primary]` (`#2D2D92`) — Apply Now, Submit, Save
- Accent/secondary: `bg-[--color-accent]` (`#FCB940`) — highlight CTAs, badges
- Text: always `text-[--color-text-main]` (`#081E25`) on white surfaces
- Success states: `bg-[--color-success]` (`#D7E371`)
- Alert/urgent: `bg-[--color-alert]` (`#F16C4F`)
- NEVER use raw Tailwind color classes (`bg-blue-600`, `text-gray-900`) — always use brand tokens

## Typography Rules
- Headlines: `font-jakarta` (Plus Jakarta Sans) — ExtraBold for heroes, Bold for H1/H2
- Body: `font-satoshi` (Satoshi) — Medium for UI, Regular for copy
- NEVER use system fonts or Tailwind's default `font-sans` for any user-visible text

## Glassmorphism Rules
- Glass ONLY on: hero sections, dashboards, profile cards, marketing surfaces
- Glass NEVER on: data tables (Admin inbox, Agent CRM, Commission ledger) — use solid surfaces there
- Max 2–3 simultaneously blurred elements on screen on mobile
- Glass pattern: `backdrop-blur-md bg-white/15 border border-[--glass-border] rounded-[--radius-lg] shadow-[--shadow-lg]`

## Responsive Rules (Mobile-First, Non-Negotiable)

### Breakpoint Strategy
- Write BASE styles for mobile (`320px+`) first, then layer up:
  - `sm:` \u2014 `640px+` (large phones / small tablets)
  - `md:` \u2014 `768px+` (tablets)
  - `lg:` \u2014 `1024px+` (laptops)
  - `xl:` \u2014 `1280px+` (desktops)

### Layout Patterns Per Screen Type
| Screen | Mobile Layout | Desktop Layout |
|---|---|---|
| University Search | Single column, bottom-sheet filter drawer | Left filter rail + card grid |
| University Profile | Stacked sections, sticky Apply CTA bottom | Tabbed layout, hero + tabs |
| Student Profile Wizard | Full-width step, large touch inputs | Centered max-w-2xl form |
| Application Tracker | Vertical timeline | Horizontal timeline |
| Agent CRM Table | Card view (name + status chip) | Dense data table |
| Commission Ledger | Summary strip + scrollable table | Full table with all columns |
| Admin Inbox | Card list with filter chips | Dense table + bulk actions |
| Navigation | Hamburger \u2192 full-screen slide drawer | Fixed top navbar with mega-menu |

### Touch & Usability
- Minimum touch target: `min-h-[44px] min-w-[44px]` on all buttons and interactive elements
- Form inputs: `h-[48px]` minimum height, large enough to tap without zooming
- No hover-only interactions \u2014 every hover effect must have a tap equivalent
- File upload areas: large drag-and-drop zone on desktop, clear tap-to-upload button on mobile
- Dropdowns: use native `<select>` on mobile or a large enough custom dropdown
- No horizontal overflow: root has `overflow-x-hidden`, no fixed-width elements wider than viewport

### Font Sizes (Never Below These on Mobile)
- Body: `text-sm` (14px) minimum
- Labels: `text-xs` (12px) minimum \u2014 only for captions/badges
- CTAs: `text-base` (16px) minimum on mobile buttons

### Glassmorphism on Mobile
- NEVER blur every card in a grid on mobile \u2014 `backdrop-blur` is GPU-expensive
- Blur the CONTAINER once, keep inner cards as solid or lightly tinted
- Max 2 simultaneously blurred elements visible on a mobile viewport at any time

## Component Organization
- Shared primitives: `src/components/ui/` — `GlassCard`, `GlassButton`, `GlassInput`, `StatusBadge`, `StatusTimeline`, `MatchScorePanel`, `VisaInsightPanel`
- Feature components: `src/features/<feature>/components/` — scoped to that feature
- NEVER copy-paste component patterns — always compose from `ui/` primitives
