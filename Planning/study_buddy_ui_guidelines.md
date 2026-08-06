# Study Buddy — Website UI & Design System Specification

This document provides comprehensive design and UI specifications for building the **Study Buddy** digital experience and website user interface, derived directly from the official **Study Buddy Brand Guidelines**.

---

## 1. Brand Essence & Overview

**Study Buddy** is dedicated to empowering students who dream of studying abroad by providing guidance, resources, and mentorship to make international education accessible, transparent, and seamless.

* **Primary Voice:** Modern, approachable, confident, and forward-thinking.
* **Supportive Tone:** Legible, balanced, refined, and reassuring.

---

## 2. Color System & Design Tokens

### 2.1 Core Palette
The foundational palette ensures high brand recognition across all touchpoints.

| Swatch | Color Name | HEX | RGB | CMYK | Usage / Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| <div style="background:#2D2D92; width:28px; height:28px; border-radius:4px; border:1px solid #ccc;"></div> | **International Klein Blue** | `#2D2D92` | `45, 45, 146` | `100, 99, 3, 0` | Primary brand color, primary buttons, major headers, structural UI elements. |
| <div style="background:#FCB940; width:28px; height:28px; border-radius:4px; border:1px solid #ccc;"></div> | **Xanthous (Gold/Yellow)** | `#FCB940` | `252, 185, 64` | `0, 29, 81, 0` | Accent color, secondary buttons, highlights, badges, callouts, CTA accents. |
| <div style="background:#FCFDFB; width:28px; height:28px; border-radius:4px; border:1px solid #ccc;"></div> | **White / Soft Pure** | `#FCFDFB` | `252, 253, 251` | `1, 0, 1, 0` | Primary canvas background, card containers, white button fills, dark mode text. |

---

### 2.2 Extended Palette
Complementary tones that add vibrancy, depth, contrast, and visual hierarchy.

| Swatch | Color Name | HEX | RGB | CMYK | Usage / Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| <div style="background:#081E25; width:28px; height:28px; border-radius:4px; border:1px solid #ccc;"></div> | **Dark Slate Navy** | `#081E25` | `8, 30, 37` | `88, 69, 60, 72` | Primary typography color, dark mode backgrounds, high-contrast footers. |
| <div style="background:#D7E371; width:28px; height:28px; border-radius:4px; border:1px solid #ccc;"></div> | **Lime Green / Pear** | `#D7E371` | `215, 227, 113` | `18, 0, 71, 0` | Success indicators, secondary badge fills, feature tags, positive state callouts. |
| <div style="background:#F16C4F; width:28px; height:28px; border-radius:4px; border:1px solid #ccc;"></div> | **Coral / Tangerine** | `#F16C4F` | `241, 108, 79` | `0, 70, 73, 0` | Urgent CTAs, alert notifications, discount/scholarship banners, offer badges. |

---

### 2.3 Functional & Neutral UI Tokens
```css
:root {
  /* Core Brand Tokens */
  --color-primary: #2D2D92;        /* International Klein Blue */
  --color-primary-hover: #222275;  
  --color-accent: #FCB940;         /* Xanthous */
  --color-accent-hover: #e09f29;
  --color-surface: #FCFDFB;        /* Brand Off-White */
  
  /* Extended Tokens */
  --color-text-main: #081E25;      /* Dark Slate Navy */
  --color-text-muted: #536368;
  --color-success: #D7E371;       /* Lime / Success */
  --color-warning-alert: #F16C4F;  /* Coral / Alert */
  
  /* Neutral Grays */
  --color-bg-subtle: #F4F6F8;
  --color-border: #E2E8F0;
  --color-border-focused: #2D2D92;

  /* Elevation Shadows */
  --shadow-sm: 0 2px 4px rgba(8, 30, 37, 0.05);
  --shadow-md: 0 4px 12px rgba(8, 30, 37, 0.08);
  --shadow-lg: 0 12px 24px rgba(8, 30, 37, 0.12);

  /* Radius Tokens */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-pill: 9999px;
}
```

---

## 3. Typography Architecture

The typographic system utilizes a paired combination: **Plus Jakarta Sans** (Lead Voice) for strong headlines, and **Satoshi** (Supportive Voice) for clean, comfortable reading.

```
Font Pair Overview:
├── Plus Jakarta Sans (Primary / Display) ── ExtraBold, Bold, SemiBold, Medium
└── Satoshi (Secondary / Body) ──────────── Black, Bold, Medium, Regular
```

### 3.1 Typographic Hierarchy Scale

| Level | Font Family | Weight | Desktop Size / Line-Height | Mobile Size | Purpose / Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Jumbo Headline** | Plus Jakarta Sans | ExtraBold (800) | `48px` to `56px` / `1.1` | `36px` / `1.15` | Hero banner titles, major promotional headers |
| **Main Headline (H1)**| Plus Jakarta Sans | Bold (700) | `36px` to `40px` / `1.2` | `28px` / `1.2` | Landing page main section headers |
| **Section Title (H2)**| Plus Jakarta Sans | Bold (700) | `28px` to `32px` / `1.25` | `24px` / `1.3` | In-page content section headings |
| **Sub Headline (H3)** | Satoshi | Bold (700) | `20px` to `24px` / `1.35` | `18px` / `1.35` | Card titles, feature headers, modal titles |
| **Body Large** | Satoshi | Medium (500) | `18px` / `1.5` | `16px` / `1.5` | Hero subtitles, lead paragraphs |
| **Body Regular** | Satoshi | Regular (400) | `16px` / `1.6` | `15px` / `1.55` | Standard article copy, description text |
| **Body Small** | Satoshi | Medium (500) | `14px` / `1.5` | `13px` / `1.5` | Form labels, card descriptions, table text |
| **Caption / Tag** | Plus Jakarta Sans | SemiBold (600) | `12px` / `1.4` | `12px` / `1.4` | Badges, tags, copyright, fine print |

---

## 4. UI Components Specification

### 4.1 Button Types & Variants

Buttons establish primary visual hierarchy across user flows (e.g., booking consultations, submitting applications).

#### 1. Primary CTA Button (Solid Blue)
* **Background:** `#2D2D92`
* **Text Color:** `#FCFDFB`
* **Font:** `Plus Jakarta Sans`, SemiBold (600)
* **Border-Radius:** `var(--radius-md)` (10px) or Pill `9999px`
* **Hover State:** Background `#222275`, box-shadow `var(--shadow-md)`
* **Usage:** Main actions like "Apply Now", "Book Free Consultation", "Submit Application".

#### 2. Secondary Button (Xanthous Accent)
* **Background:** `#FCB940`
* **Text Color:** `#081E25`
* **Font:** `Plus Jakarta Sans`, Bold (700)
* **Border-Radius:** `var(--radius-md)` (10px)
* **Hover State:** Background `#e09f29`, transform `translateY(-1px)`
* **Usage:** High-attention secondary prompts like "Scholarship Calculator", "View University List".

#### 3. Tertiary / Outline Button
* **Background:** Transparent
* **Border:** `2px solid #2D2D92`
* **Text Color:** `#2D2D92`
* **Font:** `Plus Jakarta Sans`, SemiBold (600)
* **Hover State:** Background `#2D2D92` (10% opacity), border color `#222275`
* **Usage:** Secondary pathways, "Learn More", "Download Brochure", "Cancel".

#### 4. Ghost / Text Button
* **Background:** Transparent
* **Text Color:** `#2D2D92` (or `#081E25`)
* **Font:** `Satoshi`, Medium (500) with arrow icon `→`
* **Hover State:** Text decoration underline, color opacity shift
* **Usage:** Inline text links, navigation overflow, table action items.

#### 5. Urgent / Special Event Button (Coral)
* **Background:** `#F16C4F`
* **Text Color:** `#FCFDFB`
* **Font:** `Plus Jakarta Sans`, Bold (700)
* **Usage:** Time-sensitive offers, limited intakes (e.g., "Hurry Up — Apply Now!").

---

### 4.2 Navigation & Menu Types

#### 1. Primary Desktop Navigation Header
* **Container Style:** Fixed top navbar with `#FCFDFB` background, subtle bottom border `#E2E8F0`, and `var(--shadow-sm)`.
* **Brand Area:** Left-aligned **Study Buddy** primary horizontal logo mark.
* **Menu Items:**
  * **Links:** `Satoshi Medium (16px)`, Color `#081E25`. Active state highlighted in `#2D2D92` with an active bottom dot indicator.
  * **Dropdown Menus (Mega-Menu Support):**
    * *Destinations:* Study in Malaysia, Study in UK, Study in Australia, Study in Canada.
    * *Services:* University Selection, Visa Guidance, Credit Transfer, Scholarship Assistance.
    * *Events:* Education Expos, University Representative Seminars.
* **Right CTA Area:** Contact Phone Link (`+88 01332 564 490`) + Primary CTA Button ("Apply Now").

#### 2. Mobile Responsive Navigation
* **Trigger:** Hamburger icon on `#FCFDFB` header.
* **Drawer Navigation:** Full-screen or 85% width slide-out panel (`#081E25` dark background or clean white `#FCFDFB`).
* **Structure:** Accordion-based navigation links, quick call button, social links at footer.

#### 3. Footer Navigation Architecture
* **Background:** `#081E25` (Dark Slate Navy)
* **Text Color:** Body `#FCFDFB`, Muted text `#A0AEC0`
* **Columns Structure:**
  1. **Brand Summary:** Study Buddy Logo (White variant), mission statement, phone (`+88 01675 516 856`), email (`info@studybuddy.com`).
  2. **Top Destinations:** Malaysia, UK, USA, Australia, Europe.
  3. **Student Resources:** Credit Transfer Calculator, Visa Guidelines, Scholarship Search.
  4. **Office Locations:** Dhaka Office, Chattogram Office.

---

### 4.3 Form Controls & Input UI

* **Input Containers:** Height `48px`, border `1.5px solid #E2E8F0`, border-radius `8px`, background `#FCFDFB`.
* **Focus State:** Border color `#2D2D92`, outline `3px solid rgba(45, 45, 146, 0.15)`.
* **Label Formatting:** `Satoshi Medium (14px)`, text color `#081E25`.
* **Select Dropdowns & Filters:** Custom styled rounded dropdowns with search input for University/Country selection.

---

### 4.4 Badge, Tag, and Feature Highlights

As seen in Study Buddy promotional banners:
* **Feature Badges (Capsule / Pill Style):**
  * **Style 1 (Xanthous Fill):** `#FCB940` bg, `#081E25` text ("Study Gap Acceptable", "Guaranteed Credit Transfer").
  * **Style 2 (Lime Success):** `#D7E371` bg, `#081E25` text ("Up to 50% Scholarship", "100% Visa Success").
  * **Style 3 (Intake Alert):** `#2D2D92` bg, `#FCFDFB` text ("JANUARY INTAKE").

---

## 5. Website Section Structure Guidelines

To maintain brand consistency across all pages, follow this structural template:

1. **Hero Section:** High-contrast header with headline in `Plus Jakarta Sans ExtraBold`, key highlighted pills, background image featuring student life, and dual CTAs ("Book Counseling" & "Explore Universities").
2. **Key Metric Callouts:** Grid of 4 stats (e.g., 100% Visa Guidance, 50%+ Scholarships, Partner Universities) styled in cards with `#FCFDFB` background and `#2D2D92` icons.
3. **Featured Destinations / Universities:** Card grid with subtle hover transitions (`translateY(-4px)`), featuring country flags and quick eligibility badges.
4. **Upcoming Expos / Events Section:** Light background (`#F4F6F8`), structured table/card list displaying date, guest representative details (e.g., "Meet UniKL Representative"), and location.
5. **Footer CTA Banner:** Full-width `#2D2D92` container with `#FCB940` accent text encouraging immediate contact.

---

## 6. Accessibility & Implementation Checklist

- [x] **Color Contrast:** Contrast between `#081E25` text on `#FCFDFB` background meets WCAG AAA standards. Primary blue `#2D2D92` on `#FCFDFB` meets WCAG AA standards for readable body/heading text.
- [x] **Focus Ring:** Explicit focus state implemented for keyboard navigation using standard `--color-border-focused`.
- [x] **Font Loading:** Self-host or load **Plus Jakarta Sans** and **Satoshi** via webfont loaders with `font-display: swap`.
