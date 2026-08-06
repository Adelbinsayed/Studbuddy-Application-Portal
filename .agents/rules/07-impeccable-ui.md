# Impeccable UI / Anti-Generic Design Rules

Derived from the Impeccable skill and cursor.directory principles.
Prevents generic, "AI-looking" UI output.

## The Core Rule
**If it looks like it came from a Bootstrap template or a Tailwind starter kit, it failed.**
Every screen must feel purpose-built for StudyBuddy — not like a generic admin dashboard.

## Visual Hierarchy Rules
- Every page has exactly ONE primary action that visually dominates — never two equal-weight CTAs competing.
- Hero sections: `Plus Jakarta Sans ExtraBold`, minimum 48px, tight line-height (1.1). Do NOT use regular font weight for heroes.
- Contrast is non-negotiable: test `#081E25` text on every background variant. WCAG AA (4.5:1) minimum.
- Status text (match score %, deadlines, commission amounts) gets a slightly higher-opacity backing panel — never the thinnest glass variant.

## Color Anti-Patterns (NEVER do these)
- ❌ `bg-blue-500` or `bg-yellow-400` — use brand tokens only
- ❌ Generic grey cards with blue headings — that's a Bootstrap 3 app, not StudyBuddy
- ❌ Red error states — use `#F16C4F` (coral) with icon + text label, not color alone
- ❌ Plain white headers — use `#FCFDFB` with `var(--shadow-sm)` bottom border

## Typography Anti-Patterns (NEVER do these)
- ❌ System fonts (`font-sans` default) — always Plus Jakarta Sans or Satoshi
- ❌ All-caps body text for emphasis — use `font-semibold` or color instead
- ❌ 14px body copy on desktop — minimum 16px for readability
- ❌ Low-contrast muted text below 4.5:1 ratio — always test against actual background

## Component Anti-Patterns (NEVER do these)
- ❌ Generic spinner for list/detail views — use skeleton screens matching the final layout shape
- ❌ Empty state with just "No data found" — always explain WHY + give a next action
- ❌ Raw error text showing API errors — always human-readable with retry action
- ❌ Disabled buttons hidden on mobile — show them with a tooltip explaining why they're disabled
- ❌ Modal for minor/reversible actions — use toasts. Modals only for consequential/irreversible actions.

## Motion & Micro-Interactions
- University cards: `hover:translateY(-4px)` transition with `duration-200`
- Secondary buttons: `hover:translateY(-1px)` + `shadow-md` on hover
- Form inputs: border color transition to `#2D2D92` on focus with `duration-150`
- Status badge changes: fade-in animation, not instant swap
- Page transitions: slide or fade — never a jarring hard cut between portal sections

## Role-Specific Density Rules
| Role | Surface Type | Glassmorphism |
|---|---|---|
| Student dashboard | Marketing/profile | ✅ Glass cards, gradient backgrounds |
| Agent CRM/lead list | Operational data table | ❌ Solid surface, dense table |
| University inbox | Operational data table | ❌ Solid surface, split-view |
| Admin central inbox | Power-user density | ❌ Solid, maximum filter/column density |
| Admin routing control | Settings | ❌ Solid settings table |
| Public homepage | Marketing/persuade | ✅ Hero glass + gradient |

## Cursor.directory Inspiration Rules
- Think award-winning SaaS, not corporate intranet.
- The first viewport must be worth a screenshot.
- Every empty state is a design opportunity, not a missing feature.
- Every loading state is a design opportunity — skeleton screens, not spinners.
- The UI should reduce anxiety for stressed Bangladeshi students applying abroad — every "what happens next" must be answered visually before the user asks.
