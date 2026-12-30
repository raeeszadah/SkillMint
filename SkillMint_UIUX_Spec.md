# SkillMint — UI/UX Design Specification

**Source Documents:** SkillMint_PRD.md v1.0 · SkillMint_User_Stories.md v1.0 · SkillMint_App_Flow_Spec.md v1.0 · SkillMint_SRS.md v1.0 · Dub Style Reference (structural/component pattern) · SkillMint Logo Color Analysis
**Document Owner:** Product Design & Design Systems Engineering
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

> **How this system was built:** SkillMint borrows Dub's *structural* language — hairline-border cards over shadows, compact 4px-based spacing, pill-shaped tags, Inter as the UI workhorse — because that language suits a dense, data-forward SaaS dashboard. It does **not** borrow Dub's color palette. SkillMint's palette is locked to the brand system extracted from the SkillMint logo analysis: **Deep Navy** (professional/career authority), **Primary Blue** (technology/AI/action), **Mint/Teal** (growth/career improvement), and White (clean SaaS canvas). Every color decision below traces back to this three-color brand system, not to Dub's neutral-plus-blue system. Where the source documents (PRD/User Stories/App Flow/SRS) leave a UI decision unspecified, this document marks it **[REQUIRES CLARIFICATION]** or **[ASSUMPTION]** rather than inventing an unstated product requirement — but it does make the *visual/styling* decisions needed to produce a usable, non-generic system, since that is this document's job.

---

# PART A — FOUNDATIONS

## 1. Design Principles

1. **Evidence over decoration.** SkillMint's core value is cross-validated, evidence-backed career intelligence. Every visual choice should reinforce credibility: hairline borders, restrained color, dense information layout — never glossy or "AI-hype" styling (no gradients-as-backgrounds, no floating 3D orbs, no purple-pink AI clichés).
2. **Navy leads, Blue acts, Mint grows.** The three brand colors carry fixed semantic roles system-wide (Section 3). This discipline is what makes the Salary/Skill Gap/Roadmap/Opportunity modules feel like one coherent product rather than four bolted-together tools — directly serving the PRD's "one Career Intelligence Engine, not a collection of analyzers" principle.
3. **Never overstate certainty.** Per PRD BR-G2/BR-G3, salary and market-data output must read as estimated, not guaranteed or real-time. This is a *visual* requirement as much as a copy requirement — confidence indicators, range displays (not single numbers), and muted framing for estimates are mandatory UI patterns, not optional polish.
4. **Borders define structure, not shadows.** Adopted directly from the Dub reference: a 1px hairline border is SkillMint's primary container-defining mechanism. This keeps a data-dense dashboard legible without visual noise.
5. **Every state is a designed state.** Given how many flows in the App Flow Spec depend on partial/incomplete data (partial profiles, insufficient-data locks, blocked LinkedIn ingestion), empty/locked/error states are first-class citizens, not afterthoughts.
6. **Compact, not cramped.** Dense 4px-based spacing suits a data platform, but every touch target and text size still meets accessibility minimums (Section 18).

## 2. Visual Identity

SkillMint reads as a **professional career-intelligence instrument**, closer to a financial analytics dashboard than a consumer AI chat app. The Deep Navy anchors headings and primary text with a corporate-SaaS weight; Primary Blue signals "the system is doing something" (actions, links, AI-driven states); Mint signals "you are improving" (growth, positive deltas, unlocked recommendations). White space is generous at the page level but content density is high within cards, consistent with a tool used for serious decisions (salary negotiation, career moves) rather than casual browsing.

**Logo/wordmark usage [ASSUMPTION — logo file itself not supplied, so exact lockup is not specified here]:** the wordmark should render "Skill" in Deep Navy and "Mint" in Mint/Teal, consistent with the color-by-color logo analysis provided, on a white or Navy-Light background only — never on Mint or Blue backgrounds (insufficient contrast risk).

## 3. Color System

### 3.1 Brand Palette (Locked — do not introduce colors outside this system)

| Name | Hex | Token | Role |
|---|---|---|---|
| Primary Blue | `#2563EB` | `--color-primary-blue` | Technology/AI/action — primary buttons, links, active nav, in-progress/loading indicators, AI-generated content markers |
| Primary Blue Light | `#DBEAFE` | `--color-primary-blue-light` | Active nav background fill, info badge backgrounds, selected-state tints |
| Mint | `#14B8A6` | `--color-mint` | Growth/success — positive deltas, skill-improvement indicators, unlocked/completed states, success confirmations |
| Mint Light | `#CCFBF1` | `--color-mint-light` | Success badge backgrounds, "processed" status tints, positive-trend chart fills |
| Deep Navy | `#17213C` | `--color-navy` | Headings, primary body text, nav text, data-table text — the professional foundation |
| Navy Light | `#E8ECF5` | `--color-navy-light` | Subtle section backgrounds, sidebar background, muted card fills |
| Background | `#F8FAFC` | `--color-background` | Page canvas background (very light cool gray, not pure white — reduces glare on data-dense screens) |
| White | `#FFFFFF` | `--color-white` | Card/surface background, popover panels, input backgrounds |

### 3.2 Neutral/Text Scale (derived, not brand-decorative — needed for hierarchy)

| Name | Hex | Token | Role |
|---|---|---|---|
| Text Primary | `#17213C` | `--color-text-primary` | Headings, primary body text (= Deep Navy) |
| Text Secondary | `#475569` | `--color-text-secondary` | Secondary/supporting text, helper copy |
| Text Muted | `#94A3B8` | `--color-text-muted` | Placeholder text, disabled labels, timestamps |
| Border Default | `#E2E8F0` | `--color-border-default` | Hairline card/input/divider borders (Dub-style structural border) |
| Border Strong | `#CBD5E1` | `--color-border-strong` | Emphasis borders, focus-adjacent outlines |

### 3.3 Semantic/Status Colors

SkillMint uses its brand palette for status wherever the brand meaning aligns (Mint = success/positive, Blue = informational/active), and introduces exactly two additional status colors only where the brand palette cannot honestly represent the meaning (warning, error). SkillMint *does* let Mint and Blue serve double duty as brand + status, because career growth (Mint) and system action (Blue) are semantically identical to success/info in this product's domain. Error and warning are NOT part of the brand story and get dedicated colors.

| Name | Hex | Token | Role |
|---|---|---|---|
| Success | `#14B8A6` (= Mint) | `--color-success` | Successful ingestion, positive skill-gap closure, completed roadmap items |
| Success Bg | `#CCFBF1` | `--color-success-bg` | Success badge/toast backgrounds |
| Info | `#2563EB` (= Primary Blue) | `--color-info` | Informational states, AI-processing indicators |
| Info Bg | `#DBEAFE` | `--color-info-bg` | Info badge/toast backgrounds |
| Warning | `#D97706` | `--color-warning` | Insufficient-data warnings, low-confidence flags, rate-limit notices |
| Warning Bg | `#FEF3C7` | `--color-warning-bg` | Warning badge/banner backgrounds |
| Error | `#DC2626` | `--color-error` | Failed ingestion, validation errors, blocked/unavailable features (e.g., LinkedIn ingestion pending resolution) |
| Error Bg | `#FEE2E2` | `--color-error-bg` | Error badge/toast/inline-message backgrounds |

### 3.4 Fixed Color-Role Assignments Across Modules (mandatory, not per-designer choice)

Per the design direction's explicit instruction, all Career Intelligence modules share one system rather than inventing their own palettes:

| Module | Primary Accent | Rationale |
|---|---|---|
| Salary Intelligence | Blue (numbers, active state) + Mint (positive gap-closure delta) | Blue = the estimate itself is a system computation; Mint = the "you could gain X" framing |
| Skill Gap Analysis | Navy (list structure) + Blue (priority indicators) + Mint (closed/addressed gaps) | — |
| Career Roadmap | Navy (sequence structure) + Mint (completed steps) + Blue (current/active step) | Mirrors a progress-tracker convention |
| Career Opportunity Intelligence | Blue (match indicators) | Blue = AI-driven matching |
| Optimization Modules (Resume/GitHub/Portfolio/LinkedIn) | Warning amber for flagged gaps + Mint for resolved suggestions | Amber, not error-red, since these are improvement opportunities, not failures |
| Course/Certification Recommendations | Blue (informational cards) + Mint (gap-mapped relevance tag) | — |
| AI Career Mentor | Blue (system/AI turn) + Navy (user turn) | Standard chat convention, brand-consistent |

### 3.5 Accessibility Contrast Notes
- Deep Navy (`#17213C`) on White (`#FFFFFF`): passes WCAG AAA for body text.
- Primary Blue (`#2563EB`) on White: passes AA for large text/UI components; for body-size text links, underline or otherwise distinguish from surrounding text rather than relying on color alone.
- Mint (`#14B8A6`) on White: **does not** reliably pass AA for small text (contrast ratio is borderline) — Mint must be used for icons, badges-with-dark-text, and large/bold text only, never as small-text color on white. Use Mint as a background tint (`Mint Light`) with Navy text for status badges instead.
- White text is only permitted on Deep Navy, Primary Blue, or Error/Warning solid backgrounds — never on Mint solid backgrounds (fails contrast).

---

## 4. Typography System

Following the Dub reference's proven structure (a display face for large moments, Inter as the dense UI workhorse, a mono face for technical/data tokens), adapted to SkillMint's more corporate-professional register:

| Typeface | Role | Token |
|---|---|---|
| **Satoshi** (weight 500) | Display headings only — hero/landing page titles, major section titles. **[ASSUMPTION — retained from Dub reference since no alternative display face was specified for SkillMint; substitute Inter weight 500 with -0.02em tracking, or General Sans, if Satoshi licensing is unavailable]** | `--font-satoshi` |
| **Inter** | Body text, UI labels, navigation, dashboard data, forms, buttons — the workhorse across the entire product | `--font-inter` |
| **Geist Mono** (or IBM Plex Mono / JetBrains Mono substitute) | Technical/data tokens only: GitHub repo names, extracted metadata snippets, confidence-score raw values shown on hover/tooltip | `--font-geist-mono` |

**Why Inter, not a "friendlier" rounded font:** SkillMint is a decision-support tool for salary negotiation and career moves — it should read as precise and trustworthy, matching Deep Navy's professional register, not playful.

## 5. Font Sizes

| Role | Size | Token |
|---|---|---|
| micro | 11px | `--text-micro` |
| caption | 12px | `--text-caption` |
| body-sm | 13px | `--text-body-sm` |
| body | 14px | `--text-body` |
| body-lg | 16px | `--text-body-lg` (canonical body size, dashboard default) |
| body-xl | 18px | `--text-body-xl` |
| subheading | 20px | `--text-subheading` |
| heading-sm | 24px | `--text-heading-sm` |
| heading | 30px | `--text-heading` |
| heading-lg | 36px | `--text-heading-lg` |
| display | 48px | `--text-display` |

## 6. Font Weights

| Weight | Value | Usage |
|---|---|---|
| Regular | 400 | Default body text, table data, helper text |
| Medium | 500 | Emphasis text, button labels, active nav items, Satoshi display headings |
| Semibold | 600 | Important UI labels, card titles, section headers, key metric values (e.g., salary figure) |
| Bold | 700 | Reserved for rare, single-moment emphasis only (e.g., a hero landing-page statistic) — not used in dashboard UI |

## 7. Line Heights

| Context | Line Height |
|---|---|
| Display (48px) | 1.0 |
| Heading-lg (36px) | 1.11 |
| Heading (30px) | 1.38 |
| Heading-sm (24px) | 1.33 |
| Subheading (20px) | 1.4 |
| Body-xl (18px) | 1.56 |
| Body-lg (16px) | 1.5 |
| Body (14px) | 1.43 |
| Caption/micro (11–12px) | 1.5 |

## 8. Spacing System

**Base unit:** 4px. **Density:** compact (adopted from Dub reference — suits a data-dense career-intelligence dashboard).

| Token | Value |
|---|---|
| `--spacing-4` | 4px |
| `--spacing-8` | 8px |
| `--spacing-12` | 12px |
| `--spacing-16` | 16px |
| `--spacing-20` | 20px |
| `--spacing-24` | 24px |
| `--spacing-32` | 32px |
| `--spacing-40` | 40px |
| `--spacing-48` | 48px |
| `--spacing-64` | 64px |
| `--spacing-80` | 80px |
| `--spacing-96` | 96px |

**Card padding:** 16px default, 24px for large feature/hero cards. **Element gap (inline controls):** 8px. **Section gap (page-level):** 64px on desktop, 40px on mobile.

## 9. Grid System

12-column fluid grid at desktop/large-desktop widths; collapses to 4-column at mobile. Gutter: 24px desktop, 16px mobile. Dashboard module cards typically span 4, 6, 8, or 12 columns depending on content density (e.g., Salary Intelligence summary card = 6 columns; full Skill Gap table = 12 columns).

## 10. Container Widths

| Context | Max Width |
|---|---|
| Marketing/Landing page | 1200px |
| Authenticated app (Dashboard and all module screens) | 1440px (wider than Dub's 1200px reference — SkillMint's data tables and side-by-side module cards need more horizontal room) |
| Auth screens (Login/Signup/Reset) | 420px (centered, single-column form) |
| Modal/panel content (Resume Upload, source-submission panels) | 560px |

## 11. Breakpoints

| Name | Range | Token |
|---|---|---|
| Mobile | 0–639px | `--bp-mobile` |
| Tablet | 640–1023px | `--bp-tablet` |
| Desktop | 1024–1439px | `--bp-desktop` |
| Large Desktop | 1440px+ | `--bp-large-desktop` |

## 12. Border Radius

| Element | Value |
|---|---|
| Tags/badges/pills | 9999px |
| Buttons | 8px |
| Inputs | 6px |
| Cards | 12px |
| Large feature cards / modals | 16px |

No radius values outside this vocabulary are permitted (directly adopted discipline from Dub reference).

## 13. Shadows

SkillMint follows Dub's border-first elevation philosophy: **1px borders define containers by default; shadows are reserved for a small number of specific "lift" moments.**

| Name | Value | Token | Usage |
|---|---|---|---|
| subtle | `rgba(23,33,60,0.05) 0px 1px 2px 0px` | `--shadow-subtle` | Primary buttons only |
| ring | `rgba(23,33,60,0.08) 0px 0px 0px 4px` | `--shadow-ring` | Elevated/hero product cards, modal entrance |
| md | `rgba(23,33,60,0.10) 0px 10px 15px -3px, rgba(23,33,60,0.10) 0px 4px 6px -4px` | `--shadow-md` | Dropdowns, popovers, tooltips (things that float above content) |
| focus-ring | `0 0 0 3px rgba(37,99,235,0.35)` | `--shadow-focus` | Keyboard focus indicator on all interactive elements (Blue-tinted, ties focus state to brand) |

Note: shadow colors use a Navy tint (`rgba(23,33,60,...)`) rather than pure black, consistent with the "never pure black" discipline and keeping shadows brand-coherent.

## 14. Borders

- **Default structural border:** 1px solid `--color-border-default` (`#E2E8F0`) — used on all cards, inputs (non-focused), dividers, table row bottom-borders.
- **Emphasis border:** 1px solid `--color-border-strong` (`#CBD5E1`) — used on hover states for outlined buttons, active input borders (non-focus).
- **Input borders specifically use `--color-navy` at 1px on default state** — an intentional deviation, borrowed from the Dub reference's "black border on inputs" signature, adapted to Navy so inputs read as deliberately important without breaking the brand palette.

## 15. Iconography

- **Style:** Outlined, 1.5px stroke weight, 20px/24px sizing, rounded line caps — consistent with a professional-but-approachable register (not sharp/technical, not cartoonish).
- **Color usage:** Icons default to `--color-text-secondary`; interactive/active icons use `--color-primary-blue`; success/growth icons (checkmarks, upward arrows on skill/salary deltas) use `--color-mint`; warning/error icons use their respective status colors.
- **Recommended set:** Lucide icon set (permissively licensed, outline style, matches this stroke spec) — **[ASSUMPTION]**, not specified in source documents, chosen for stylistic fit.
- **The "growth arrow" motif** (per the logo analysis' Mint = growth arrow) should recur specifically wherever the product shows Skill ↑ → Career Value ↑ → Salary Potential ↑ — this is SkillMint's signature icon moment, analogous to Dub's "feature pill" as the system's decorative signature.

## 16. Illustration Style

No decorative illustrations. Following the Dub reference's imagery philosophy ("the product UI IS the visual language"), SkillMint uses **real dashboard mockups and data visualizations** (charts, confidence-score gauges, roadmap timelines) as its only imagery — no stock illustration, no abstract AI-brain/network-node graphics, no isometric people. This reinforces the "evidence over decoration" principle (Section 1).

## 17. Image Guidelines

- Marketing/landing page hero: a real product screenshot (Dashboard or Salary Intelligence module) in a flat panel frame — 16px top-corner radius, flush bottom edge, `--shadow-ring` (matches Dub's "Product Mockup Container" pattern exactly, since this convention transfers well regardless of palette).
- No user-uploaded imagery is displayed in-product except **[REQUIRES CLARIFICATION]** whether GitHub avatar / LinkedIn profile photo is surfaced anywhere — not specified in source PRD/User Stories; if implemented, use a 32px circular avatar per Section "Avatar" component below.
- Logo cloud / social proof imagery: not applicable at MVP (no confirmed customer-logo asset in source documents) — omit rather than fabricate.

## 18. Motion/Animation Guidelines

- **Purposeful only.** Motion communicates state change (loading → success, card expand, module unlock) — never decorative bounce/parallax.
- **Standard durations:** 120ms for micro-interactions (button press, toggle flip), 200ms for card/panel transitions, 300ms for modal/drawer entrance-exit.
- **Standard easing:** `ease-out` for entrances, `ease-in` for exits.
- **Loading states:** skeleton shimmer (Section "Skeleton" component) for content-loading; a distinct pulsing/progress treatment for the UCIE "analyzing" state specifically (per App Flow Spec DASH-02), visually differentiated from per-source ingestion progress bars so users can tell the two states apart at a glance.
- **Reduced motion:** all transitions must respect `prefers-reduced-motion: reduce` — fall back to instant/near-instant (≤50ms) opacity-only transitions, no movement/scale animation, per Section 18 (Accessibility) below.

---

# PART B — COMPONENT SPECIFICATIONS

> Every component below follows the same structure: Purpose, Variants, Sizes, Default/Hover/Focus/Active/Disabled/Loading/Error states, Accessibility, Responsive behavior.

## Navbar

**Purpose:** Primary top-level navigation for both marketing (Guest) and authenticated contexts.
**Variants:** (1) Marketing Navbar — logo, ghost nav links (Product/Pricing/etc. — **[REQUIRES CLARIFICATION]** exact marketing nav items not specified in source PRD), outlined "Log in" + filled "Sign up" button cluster. (2) Authenticated Top Bar — logo, minimal center content (or empty), right-aligned account menu + notification affordance **[REQUIRES CLARIFICATION — no notification requirements confirmed per SRS FR-SYS-005]**.
**Sizes:** Fixed height 64px desktop, 56px mobile.
**Default:** White background, 1px `--color-border-default` bottom border, no shadow (Dub-style flat nav).
**Hover:** Nav links transition text color to `--color-primary-blue`.
**Focus:** Visible `--shadow-focus` ring on any focusable nav element.
**Active:** Current-section nav link (marketing) shown in `--color-primary-blue` with medium weight; authenticated context has no "active nav link" concept at the top bar level (that's the Sidebar's job).
**Disabled:** N/A.
**Loading:** N/A (static chrome).
**Error:** N/A.
**Accessibility:** `<nav>` landmark; skip-to-content link precedes it; all interactive elements keyboard-reachable in visual order.
**Responsive:** Desktop/Large Desktop shows full nav; Tablet collapses secondary marketing links into a "More" menu; Mobile collapses to logo + hamburger menu (marketing) or logo + account icon only (authenticated).

---

## Sidebar

**Purpose:** Primary navigation for the authenticated application — Dashboard, all Career Intelligence and Optimization modules, Settings.
**Variants:** Full sidebar (Desktop/Large Desktop, 240px width — matches Dub reference's "~240px fixed sidebar" convention), Collapsed icon-only sidebar (Tablet, 64px width), Off-canvas drawer sidebar (Mobile, triggered by hamburger).
**Sizes:** 240px (full), 64px (collapsed), full-height drawer overlay (mobile).
**Default:** `--color-navy-light` (`#E8ECF5`) background — a deliberate deviation from Dub's white sidebar, giving SkillMint's authenticated shell a distinct "career workspace" tonal separation from the white content cards floating on it.
**Hover:** Nav item background lightens to `--color-white` at 60% opacity **[ASSUMPTION]**, text unchanged.
**Focus:** `--shadow-focus` ring.
**Active:** Selected nav item uses `--color-primary-blue-light` (`#DBEAFE`) background fill with `--color-primary-blue` text and icon — matches the "soft chromatic fill rather than bold left-border" convention from Dub, adapted to SkillMint's blue.
**Disabled:** Modules gated by insufficient profile data (per FR-DASH-001) show a muted/locked nav item — `--color-text-muted` text, small lock icon, reduced opacity (60%) — still visible (never hidden) so users understand what exists but isn't unlocked yet.
**Loading:** N/A at nav-item level (module content loading is handled within the content area, not the sidebar item itself).
**Error:** N/A.
**Accessibility:** `<nav aria-label="Main">`; current page indicated via `aria-current="page"`; locked items get `aria-disabled="true"` with an accessible description (e.g., "Locked — add more career profile sources to unlock").
**Responsive:** Desktop/Large Desktop = full 240px persistent sidebar. Tablet = 64px icon-only persistent sidebar with tooltips on hover/focus. Mobile = hidden by default, opens as a full-height overlay drawer (see "Drawer" component) triggered from the Navbar hamburger.

---

## Footer

**Purpose:** Marketing-page-only footer (authenticated app screens do not use a footer, consistent with dense dashboard conventions — **[ASSUMPTION]**, standard SaaS pattern, not explicitly specified in source documents).
**Variants:** Single variant — multi-column link footer (Company, Product, Legal — **[REQUIRES CLARIFICATION]** exact footer link content not specified in PRD).
**Default:** `--color-navy` background, white/`--color-navy-light` text — the one place a dark, high-contrast surface is used, giving the marketing page a confident closing anchor.
**Accessibility:** `<footer>` landmark; sufficient contrast for all link text on the dark background (verify white text at 4.5:1 minimum against Navy — passes).
**Responsive:** 4-column desktop, 2-column tablet, single stacked column mobile.

---

## Buttons

**Purpose:** Primary/secondary/tertiary user actions across the entire product.
**Variants:**
- **Primary (Filled):** `--color-primary-blue` background, white text — the single committed action per screen (e.g., "Upload Resume," "Save," "Confirm Deletion" — noting destructive confirm uses Error color instead, see below).
- **Primary Destructive (Filled):** `--color-error` background, white text — reserved exclusively for irreversible actions (Account Deletion confirmation).
- **Secondary (Outlined):** White background, `--color-navy` text, 1px `--color-border-default` border — the workhorse for non-primary actions ("Learn more," "Cancel," "View details").
- **Ghost:** Transparent background, `--color-navy` text, no border — used in nav and low-emphasis inline actions.
- **Icon Button:** Square/circular, icon-only, used for compact actions (close modal, expand card).
**Sizes:** sm (32px height, 12px horizontal padding, 13px text), md (40px height, 16px horizontal padding, 14px text — default), lg (48px height, 20px horizontal padding, 16px text — used for primary marketing CTAs).
**Border Radius:** 8px (all button variants, per Section 12).
**Default:** As described per variant above.
**Hover:** Primary — background darkens ~8% (to a computed darker blue); Secondary/Ghost — background fills with `--color-navy-light` at low opacity.
**Focus:** `--shadow-focus` ring, visible regardless of pointer/keyboard input method for accessibility compliance (not `:focus-visible`-only, since some users benefit from always-visible focus).
**Active (pressed):** Background darkens further (~12–15%), no scale/transform change (avoids layout jitter).
**Disabled:** 40% opacity, `cursor: not-allowed`, no hover/active state changes.
**Loading:** Inline spinner replaces label icon (or precedes label text) matching button's text color; button remains its defined width (no layout shift) via a min-width reservation; label text may be retained alongside spinner or replaced with a loading label — **[ASSUMPTION]** retain label + prepend spinner, for clarity.
**Error:** N/A at the button level (errors surface via Toast/Alert/inline field messages, not by recoloring the button itself, to avoid confusing "button broke" with "action failed").
**Accessibility:** Minimum 40×40px touch target (md size already meets this; sm size must add invisible padding to reach 40×40px hit area on touch devices); all icon-only buttons require `aria-label`.
**Responsive:** Buttons do not change size across breakpoints by default; full-width buttons are used within mobile-width forms/modals only.

---

## Inputs

**Purpose:** Text/numeric entry — email, password, URL fields (GitHub/Portfolio/LinkedIn submission), salary figures.
**Variants:** Text, Password (with show/hide toggle), Number (Salary Intelligence inputs), URL (source submission panels).
**Sizes:** Default 40px height, 12px horizontal padding, 14px text; Large 48px height (used on Auth screens per the 420px centered-form convention).
**Border Radius:** 6px.
**Default:** White background, `--color-navy` 1px border (a deliberate signature borrowed from the Dub reference's "black border on inputs," adapted to Navy — inputs read as important, not merely decorative form chrome), `--color-text-primary` text, `--color-text-muted` placeholder.
**Hover:** Minimal/no visible hover change beyond a subtle cursor affordance — **[ASSUMPTION]**, since inputs are already high-contrast by default.
**Focus:** Border becomes `--color-primary-blue`, plus `--shadow-focus` ring.
**Active (typing):** Same as focus.
**Disabled:** `--color-navy-light` background, `--color-text-muted` text/border, `cursor: not-allowed`.
**Loading:** N/A directly on the input; a loading state is represented via an adjacent inline spinner or the submitting button's loading state (e.g., GitHub URL field disables while submission is processing).
**Error:** Border becomes `--color-error`, with an inline error message below in `--color-error` text at `--text-caption` size, plus an error icon inside the field (right-aligned).
**Accessibility:** Every input has a visible `<label>` (not placeholder-only labeling); error messages are programmatically associated via `aria-describedby`; required fields marked both visually (asterisk) and via `aria-required`.
**Responsive:** Full-width within their container at all breakpoints; container width itself changes (e.g., 420px auth forms, full-width mobile).

---

## Search

**Purpose:** **[REQUIRES CLARIFICATION]** — Per SRS FR-SYS-004, no search functionality is defined anywhere in the source PRD/User Stories/App Flow/SRS documents. This specification is provided as a **ready-to-implement placeholder pattern only**, not a confirmed product requirement — do not build search functionality into SkillMint until product defines where it applies (e.g., searching within a long Skill Gap list, Course Recommendations list).
**If implemented:** White background, `--color-navy` 1px border (matches Input styling), leading search icon in `--color-text-secondary`, 40px height, 6px radius, placeholder "Search..." — clears via trailing "x" icon when populated.

---

## Select

**Purpose:** Single-choice dropdown selection (e.g., target role selection for Skill Gap Analysis, if such a control is needed — **[ASSUMPTION]** exact select use-cases beyond this are not enumerated in source documents but the pattern is a standard SaaS necessity).
**Variants:** Standard select, Searchable/combobox select (for long option lists like "target role").
**Sizes:** Matches Input sizing (40px default height).
**Default:** Matches Input default styling (white bg, Navy border, 6px radius), trailing chevron-down icon in `--color-text-secondary`.
**Hover:** Chevron icon color shifts to `--color-primary-blue`.
**Focus/Open:** Border becomes `--color-primary-blue` + `--shadow-focus`; dropdown panel opens below with `--shadow-md`, white background, 1px `--color-border-default` border, 8px radius, max-height with internal scroll for long lists.
**Active (option selected):** Selected option shown with `--color-primary-blue-light` background + checkmark icon within the open panel.
**Disabled:** Matches Input disabled state.
**Loading:** Options list shows a centered spinner if options are fetched asynchronously.
**Error:** Matches Input error state (red border + inline message).
**Accessibility:** Full keyboard operability (arrow keys navigate options, Enter selects, Escape closes); `role="listbox"`/`role="option"` semantics or native `<select>` where feasible for maximum screen-reader compatibility.
**Responsive:** On mobile, consider a native OS picker sheet instead of a custom dropdown panel for better touch ergonomics — **[ASSUMPTION]**, standard mobile-web practice.

---

## Checkbox

**Purpose:** Multi-select or binary confirmation (e.g., "I understand this action is permanent" on Account Deletion confirmation).
**Sizes:** 18×18px box, 8px gap to label text (14px, `--color-text-primary`).
**Border Radius:** 4px (distinct smaller radius for checkbox specifically, since 6/8/12px would look oversized at this scale — **[ASSUMPTION]**, standard practice).
**Default:** White background, 1.5px `--color-border-strong` border.
**Hover:** Border becomes `--color-primary-blue`.
**Focus:** `--shadow-focus` ring around the box.
**Active/Checked:** `--color-primary-blue` background fill, white checkmark icon.
**Disabled:** `--color-navy-light` background, `--color-text-muted` border/check, `cursor: not-allowed`.
**Loading:** N/A.
**Error:** Border becomes `--color-error` with an adjacent inline error message (e.g., a required confirmation checkbox left unchecked on submit attempt).
**Accessibility:** Native `<input type="checkbox">` semantics preserved (do not build a fully custom non-native control); label is clickable (large hit area, not just the 18px box).
**Responsive:** No size change across breakpoints; ensure 40×40px minimum touch target via padding on mobile even though the visible box stays 18px.

---

## Radio

**Purpose:** Single-choice selection among visible options (e.g., a future "target role vs. general readiness" toggle in Skill Gap Analysis — **[ASSUMPTION]** exact use not enumerated in source documents).
**Sizes:** 18×18px circle, 8px gap to label.
**Border Radius:** 9999px (fully round, standard radio convention).
**States:** Mirrors Checkbox exactly (Default/Hover/Focus/Active/Disabled/Error), substituting a filled inner dot for the checkmark glyph.
**Accessibility:** Native `<input type="radio">` grouped via shared `name`, or full ARIA radiogroup semantics if custom-built.

---

## Toggle

**Purpose:** Binary on/off settings (e.g., a future notification preference toggle, once FR-SYS-005 is resolved — currently **[REQUIRES CLARIFICATION]** whether any toggle-controlled setting exists at MVP).
**Sizes:** 40×22px track, 18px thumb.
**Border Radius:** 9999px track and thumb.
**Default (off):** `--color-border-strong` track, white thumb, thumb positioned left.
**Hover:** Track darkens slightly.
**Focus:** `--shadow-focus` ring around the whole control.
**Active/On:** `--color-primary-blue` track, white thumb, thumb positioned right, 150ms slide transition (respecting reduced-motion).
**Disabled:** 40% opacity on whichever state (on/off) it's locked in.
**Accessibility:** `role="switch"` with `aria-checked`; fully keyboard-operable (Space/Enter toggles).

---

## Cards

**Purpose:** The primary content container across the entire authenticated application — module summaries, source-status cards, roadmap items.
**Variants:**
- **Dashboard Card (default):** White background, 1px `--color-border-default` border, 12px radius, 16px padding — the workhorse, matching Dub's "most frequent component" pattern exactly.
- **Elevated Feature Card:** White background, 16px radius, 16–24px padding, `--shadow-ring` — used sparingly for the single most important card on a screen (e.g., the primary Salary Intelligence summary card at the top of that module).
- **Muted Alt Card:** `--color-navy-light` (`#E8ECF5`) background, 16px radius, no border — used for nested/secondary content within a white card (e.g., a "why this recommendation" explainer box inside a Roadmap card).
- **Locked/Gated Card:** Matches Dashboard Card structurally but at 60% content opacity with a centered lock icon + "Add more sources to unlock" message overlay — used wherever FR-DASH-001's gating applies.
**Sizes:** Content-driven; typical module summary card spans 4–6 grid columns, full-width list/table cards span 12 columns.
**Default:** As per variant.
**Hover:** Only interactive cards (clickable roadmap items, clickable recommendation cards) show a hover state — border shifts to `--color-border-strong`, no shadow added (stays true to border-first philosophy). Purely-informational cards have no hover state.
**Focus:** For interactive/clickable cards, `--shadow-focus` ring.
**Active:** Slight background tint shift to `--color-navy-light` at 30% opacity on press, for interactive cards.
**Disabled:** N/A (use Locked/Gated variant instead, which is a distinct designed state, not a disabled interactive element).
**Loading:** Skeleton variant (see "Skeleton" component) matching the card's exact dimensions.
**Error:** A dedicated Error Card variant — 1px `--color-error` border, `--color-error-bg` tinted top accent strip, error icon + message + retry button — used when a module's RAG-backed generation fails (FR-RAG-001 error conditions).
**Accessibility:** Interactive cards must be reachable via keyboard (Tab) and activatable via Enter/Space, not mouse-only click handlers.
**Responsive:** Cards reflow from a multi-column grid (Desktop/Large Desktop) to a single stacked column (Mobile); Tablet uses a 2-column layout where card content allows.

---

## Tables

**Purpose:** Structured data display — Skill Gap ranked list, GitHub repo signal breakdown, Course/Certification recommendation lists.
**Variants:** Standard data table; Compact table (denser row height for long lists like GitHub repo metadata).
**Sizes:** Row height 48px standard, 40px compact.
**Default:** White background, header row in `--color-navy-light` background with `--color-navy` semibold 13px text, body rows white with 1px `--color-border-default` bottom border per row (matches Dub's "Dashboard Table Row" pattern), 14–16px `--color-text-primary` body text.
**Hover (row):** Row background tints to `--color-navy-light` at 20% opacity, for tables where rows are clickable (e.g., a roadmap item row that expands).
**Focus:** Keyboard-focused row/cell gets `--shadow-focus`.
**Active:** Selected row (if multi-select is ever needed — **[REQUIRES CLARIFICATION]**, not specified in source documents) uses `--color-primary-blue-light` background.
**Disabled:** N/A at row level.
**Loading:** Skeleton rows (shimmer placeholders matching column widths) while data is fetched/generated.
**Error:** A single-row inline error state spanning all columns ("Couldn't load this data — Retry") rather than a broken/empty table render.
**Empty:** Centered empty-state illustration-free message + icon (per Section 1's no-illustration principle) — e.g., "No skill gaps identified yet — add more career sources to improve analysis."
**Accessibility:** Semantic `<table>` markup with proper `<th scope="col">`; sortable columns (if implemented — **[REQUIRES CLARIFICATION]** per FR-SYS-004) must expose sort direction via `aria-sort`.
**Responsive:** Desktop/Large Desktop show full multi-column tables. Tablet may collapse lower-priority columns. Mobile converts each row into a stacked card layout (label: value pairs) rather than a horizontally-scrolling table, for readability.

---

## Modal

**Purpose:** Focused, blocking interactions — Resume Upload, Account Deletion confirmation.
**Sizes:** sm (400px, e.g., confirmation dialogs), md (560px, e.g., source-submission panels), lg (720px, rarely needed — **[ASSUMPTION]** reserved for a possible future detailed-view use case).
**Border Radius:** 16px.
**Default:** White background, `--shadow-ring`, centered overlay on a `rgba(23,33,60,0.4)` scrim (Navy-tinted scrim, not pure black, per the "never pure black" discipline extended to overlays).
**Hover:** N/A at the modal-container level (internal buttons/inputs carry their own hover states).
**Focus:** Focus is trapped within the modal while open (focus-trap pattern); first focusable element receives focus on open; Escape key closes (except for the irreversible Account Deletion confirmation modal, where Escape should still close it without side effects — closing ≠ confirming).
**Active:** N/A.
**Disabled:** N/A.
**Loading:** Internal content area shows its own loading state (e.g., resume-parse progress) without closing/blocking the modal chrome itself.
**Error:** Internal error messaging (e.g., "File too large") renders within the modal without closing it, so the user can immediately correct and retry.
**Accessibility:** `role="dialog"` `aria-modal="true"`, labeled via `aria-labelledby` pointing to the modal title; focus returns to the triggering element on close.
**Responsive:** Desktop/Tablet render as a centered overlay per the sizes above. Mobile renders as a full-screen takeover (not a small centered box) for usability.

---

## Drawer

**Purpose:** Off-canvas panels — the Mobile Sidebar navigation drawer (per Sidebar component's mobile variant), and potentially a "source detail" side panel on desktop (e.g., viewing full GitHub signal breakdown without leaving the Dashboard).
**Sizes:** 320px width (mobile nav drawer), 400px width (desktop detail drawer).
**Default:** White background, `--shadow-md`, slides in from the left (nav drawer) or right (detail drawer) over a Navy-tinted scrim.
**Focus/Accessibility:** Same focus-trap and `aria-modal` treatment as Modal.
**Responsive:** The nav-drawer variant is Mobile-only (Tablet+ uses the persistent collapsed/full Sidebar instead, per the Sidebar component spec).

---

## Dropdown

**Purpose:** Contextual menus (account menu in Navbar, row-level actions in Tables, e.g., "resubmit this source").
**Sizes:** Min-width 180px, auto-height based on content, max 320px width.
**Default:** White background, 1px `--color-border-default` border, 8px radius, `--shadow-md`, 4px vertical offset from trigger.
**Hover (item):** `--color-navy-light` background fill.
**Focus (item):** Same as hover + `--shadow-focus` visible outline (keyboard nav via arrow keys).
**Active (item selected):** Momentary `--color-primary-blue-light` flash before menu closes and action executes.
**Disabled (item):** 40% opacity, `cursor: not-allowed`, not focusable via arrow-key traversal.
**Accessibility:** `role="menu"`/`role="menuitem"`, full keyboard operability (arrow keys, Enter, Escape to close, Tab moves focus out and closes).
**Responsive:** On mobile, consider converting to a bottom action-sheet pattern instead of an anchored dropdown for better thumb reach — **[ASSUMPTION]**, standard mobile practice.

---

## Tooltip

**Purpose:** Supplementary context on hover/focus — e.g., explaining a confidence-score value, or a collapsed-sidebar icon's label.
**Sizes:** Auto-width to content, max 240px, wraps text beyond that.
**Default:** `--color-navy` solid background, white text, 6px radius, 8px vertical/12px horizontal padding, small directional arrow/caret pointing to trigger, `--shadow-md`.
**Trigger:** Appears on hover (200ms delay) or keyboard focus (no delay, for accessibility) of the associated element; disappears on mouse-leave or blur.
**Accessibility:** Associated via `aria-describedby`, not `title` attribute alone (title tooltips are not reliably screen-reader/keyboard accessible); must not be the *only* way to access critical information (supplementary only).
**Responsive:** On touch devices, tooltip triggers on tap-and-hold or is replaced by an always-visible inline info icon + on-tap popover, since hover doesn't exist on touch — **[ASSUMPTION]**, standard mobile adaptation.

---

## Tabs

**Purpose:** Switching between related views within one screen (e.g., a future "Overview / Detailed Breakdown" tab split within a single module — **[ASSUMPTION]**, exact use not enumerated in source documents, but the pattern is a plausible need for dense modules like Skill Gap Analysis).
**Sizes:** Tab height 40px, 16px horizontal padding per tab.
**Default:** Underline-style tabs — transparent background, `--color-text-secondary` text, 2px transparent bottom border.
**Hover:** Text color shifts to `--color-navy`.
**Focus:** `--shadow-focus` ring.
**Active (selected tab):** `--color-primary-blue` text (medium weight), 2px `--color-primary-blue` bottom border.
**Disabled:** `--color-text-muted`, not focusable.
**Accessibility:** `role="tablist"`/`role="tab"`/`role="tabpanel"`, arrow-key navigation between tabs, `aria-selected`.
**Responsive:** Desktop/Tablet show all tabs inline; Mobile allows horizontal scroll if tabs overflow the viewport width, with a subtle fade-edge affordance indicating more content.

---

## Breadcrumb

**Purpose:** **[REQUIRES CLARIFICATION]** — the App Flow Spec's navigation structure (Dashboard as central hub with direct module links) does not describe deep hierarchical navigation that would require breadcrumbs. This pattern is specified here only as a ready-to-implement placeholder should product later introduce nested detail views (e.g., Dashboard > Skill Gap > [Specific Gap Detail]).
**If implemented:** 13px `--color-text-secondary` text, `--color-text-muted` "/" separators, final (current) crumb in `--color-navy` semibold and non-interactive.

---

## Pagination

**Purpose:** **[REQUIRES CLARIFICATION]** — per SRS FR-SYS-004, pagination is not specified anywhere in the source documents. This is a ready-to-implement placeholder pattern only, pending product's decision on which list screens (Skill Gap, Course/Certification Recommendations) actually need it versus a simple scrollable list.
**If implemented:** Numbered page buttons (matches Button ghost/outline sizing at sm), Previous/Next chevron icon buttons, current page shown with `--color-primary-blue-light` background fill.

---

## Toast

**Purpose:** Transient, non-blocking system feedback — "Resume processed successfully," "Couldn't reach this portfolio URL," session-related notices.
**Sizes:** Auto-width, max 400px, min-height 48px.
**Position:** Top-right on Desktop/Tablet, bottom-center on Mobile (thumb-safe zone, avoids covering primary content).
**Variants:** Success (`--color-mint-light` background, `--color-navy` text, Mint checkmark icon), Info (`--color-info-bg`, Blue icon), Warning (`--color-warning-bg`, amber icon), Error (`--color-error-bg`, red icon).
**Default:** 8px radius, 1px border matching its variant's status color at 30% opacity, `--shadow-md`, auto-dismiss after 5 seconds (unless it's an error requiring action, which persists until manually dismissed).
**Accessibility:** `role="status"` (info/success) or `role="alert"` (warning/error) for appropriate screen-reader interruption behavior; must remain on-screen long enough to be read (5s minimum, or persistent for errors) and be dismissible via a close button, not only auto-timeout.
**Responsive:** Stacks vertically (newest on top or bottom, consistently) if multiple toasts fire in sequence; max 3 visible at once with overflow collapsed into a "+N more" indicator — **[ASSUMPTION]**, standard practice for toast queuing.

---

## Alert

**Purpose:** Persistent, in-context messaging (not transient like Toast) — e.g., the "insufficient GitHub evidence" banner within a module, or a blocked-feature notice for LinkedIn ingestion.
**Sizes:** Full-width within its containing card/section.
**Variants:** Same four (Success/Info/Warning/Error) as Toast, same color logic.
**Default:** Tinted background (e.g., `--color-warning-bg`), 1px border matching status color, 8px radius, icon + message + optional action link, left-aligned icon.
**Accessibility:** `role="alert"` for Warning/Error variants (assertive announcement); `role="status"` for Info/Success (polite announcement).
**Responsive:** Icon + text + action stack vertically on narrow mobile widths if horizontal space is insufficient for single-line layout.

---

## Badge

**Purpose:** Compact status/label indicators — source ingestion status ("Processed," "Failed," "Insufficient Evidence"), confidence-level tags, module priority tags (P0/P1/etc. — internal use only, not user-facing).
**Sizes:** sm (20px height, 8px horizontal padding, 11px text), md (24px height, 10px horizontal padding, 12px text — default).
**Border Radius:** 9999px (pill), matching Dub's "Status Badge" pattern exactly — this convention transfers cleanly.
**Variants:** Success (Mint Light bg, Navy text, Mint dot), Info (Blue Light bg, Navy text, Blue dot), Warning (amber bg, Navy text, amber dot), Error (red-tinted bg, Navy text, red dot), Neutral (Navy Light bg, `--color-text-secondary` text, gray dot — used for "Not Started" states).
**Accessibility:** Color is never the sole indicator — each badge includes a text label, not just a colored dot.
**Responsive:** No size change across breakpoints.

---

## Avatar

**Purpose:** User identity representation (account menu, **[REQUIRES CLARIFICATION]** whether GitHub/LinkedIn profile photos are surfaced anywhere in-product per Section 17).
**Sizes:** xs (20px), sm (24px), md (32px, default), lg (48px, e.g., Account Settings header).
**Shape:** Circular (9999px radius).
**Default:** If no image available, a Navy-background circle with white initials (first letter of email/name — **[ASSUMPTION]** exact fallback source not specified, since no "display name" field is confirmed per SRS Entity: User Account).
**Accessibility:** `alt` text describing the user (e.g., "Your account") when an image is present; decorative-only if paired with adjacent visible text.

---

## Skeleton

**Purpose:** Loading placeholder matching the shape of forthcoming content — critical given how many flows depend on async ingestion/UCIE/RAG processing.
**Variants:** Text-line skeleton (varying widths, 14–16px height bars), Card skeleton (matches Dashboard Card dimensions), Table-row skeleton, Avatar skeleton (circular).
**Default:** `--color-navy-light` background with a subtle left-to-right shimmer animation (1.5s loop, `ease-in-out`), 6px radius on text-line skeletons, matching the eventual content's actual radius on card/avatar skeletons.
**Reduced motion:** Shimmer animation is disabled under `prefers-reduced-motion: reduce`; a static muted-gray placeholder is shown instead (per Section 18 Motion Guidelines).
**Accessibility:** `aria-busy="true"` on the containing region; skeleton elements themselves are `aria-hidden="true"` (they carry no meaningful content).

---

## Loading Indicators

**Purpose:** Communicate in-progress system operations at multiple granularities, per the App Flow Spec's explicit requirement (FR-DASH-002) that per-source ingestion and UCIE/RAG "analyzing" states must be visually distinct.
**Variants:**
1. **Inline Spinner** (16–20px, `--color-primary-blue`, used inside buttons and small inline contexts).
2. **Per-Source Progress Bar** (used on the Career Profile Input screen — one independent bar per source, `--color-primary-blue` fill on `--color-navy-light` track, 4px height, 9999px radius).
3. **UCIE/RAG "Analyzing" State** (a distinct, larger treatment — e.g., a pulsing Mint-to-Blue gradient bar or a multi-step progress indicator showing "Normalizing → Cross-validating → Generating insights" — deliberately more prominent than a per-source bar so users understand this is the deeper, cross-cutting operation, not just another file upload).
**Accessibility:** All loading indicators are paired with visually-hidden text for screen readers (e.g., "Analyzing your career profile, please wait") via `aria-live="polite"` regions, not conveyed by animation alone.

---

## Empty States

**Purpose:** Per PRD Section 31 and App Flow Spec Part B/Empty States, every screen/module lacking sufficient data must show a designed empty state, never a blank render.
**Pattern:** Centered content within the card/section bounds: a simple line-icon (not illustration, per Section 16), a `--text-body-lg` semibold headline (`--color-navy`), a `--text-body` supporting sentence (`--color-text-secondary`) explaining what would unlock the content, and — where applicable — a primary button driving the next action (e.g., "Add a source" on the zero-source Dashboard state).
**Variant — Locked (insufficient data, not zero data):** Same pattern but content beneath is still faintly visible at reduced opacity (per Cards > Locked/Gated Card), rather than fully hidden, so users sense what's coming.
**Accessibility:** Empty-state headline is a real heading element (`<h3>` or appropriate level) for screen-reader navigation, not just styled text.

---

## Error States

**Purpose:** Per SRS Section 14 (Error Handling Requirements), every defined error condition needs a specific, actionable, non-generic message.
**Pattern:** Uses the Alert component (in-context) or Error Card variant (module-level failure) — never a raw browser error or blank screen. Always includes: (1) what happened, in plain language, (2) what the user can do about it (retry action, link back, or wait), (3) never exposes raw stack traces/technical error codes to the end user (those go to Sentry per FR-SYS-002, not the UI).
**Global fallback:** The Global Error Boundary screen (SCR-30 per App Flow Spec) uses a full-page variant of this same pattern — centered icon, headline, message, "Retry" + "Back to Dashboard" buttons.

---

## Success States

**Purpose:** Confirm completed actions — source ingestion complete, account deletion complete, password reset complete.
**Pattern:** Toast (transient confirmations) or inline success Badge/Alert (persistent confirmations, e.g., a "Processed ✓" badge remaining on a source card after ingestion). Success states use Mint accents consistently (per Section 3.4), reinforcing the brand's growth/positive association even for purely mechanical confirmations (e.g., "File uploaded").

---

# PART C — ACCESSIBILITY, KEYBOARD, RESPONSIVE

## Accessibility (Consolidated)

- **Target:** WCAG 2.1 AA baseline across all core flows — **[ASSUMPTION]**, carried forward from PRD Section 26's own stated (but unconfirmed) recommendation; this design spec treats it as the working target pending explicit stakeholder sign-off.
- **Color contrast:** All text meets AA minimums (4.5:1 for body text, 3:1 for large text ≥24px or ≥19px bold) against its background — see Section 3.5 for the specific Mint-on-white caveat.
- **Color is never the sole signal:** every status communicated via color (badges, alerts, input errors) is paired with an icon and/or text label.
- **Forms:** every input has a visible label, associated error messaging, and clear required/optional marking.

## Keyboard Navigation

- Full application must be operable without a mouse: Tab/Shift+Tab moves focus in logical visual order; Enter/Space activates buttons and controls; Escape closes modals/dropdowns/drawers; Arrow keys navigate within composite widgets (tabs, dropdown menus, select options).
- A "Skip to main content" link is the first focusable element on every authenticated screen, given the persistent Sidebar's nav-item count.

## Focus Management

- Every interactive element has a visible focus indicator (`--shadow-focus`) — never `outline: none` without a replacement.
- Focus moves to the first meaningful element when a Modal/Drawer opens, and returns to the triggering element when it closes.
- Route changes (e.g., navigating from Dashboard to Salary Intelligence) move focus to the new screen's main heading, so screen-reader users aren't stranded on the old screen's last-focused element.

## Contrast Requirements

See Section 3.5 in full. Summary: Navy-on-white and Blue-on-white pass AA; Mint requires careful application (icons/large text/tinted backgrounds with Navy text only, never small Mint text on white).

## Reduced Motion Behavior

Per `prefers-reduced-motion: reduce`: all transform/scale/parallax animations are disabled; transitions fall back to instant or near-instant (≤50ms) opacity-only changes; the Skeleton shimmer becomes a static placeholder; the UCIE "analyzing" pulsing indicator becomes a static labeled progress state instead of a pulsing animation.

## Touch Targets

Minimum 40×40px hit area for every interactive element on touch devices (Mobile/Tablet), even where the visible control (e.g., an 18px checkbox) is smaller — achieved via invisible padding, not by enlarging the visible control itself and breaking the compact density principle.

---

# PART D — RESPONSIVE BEHAVIOR SUMMARY

| Breakpoint | Sidebar | Grid Columns | Card Layout | Tables |
|---|---|---|---|---|
| Mobile (0–639px) | Off-canvas drawer | 4-column | Single stacked column | Row → stacked card conversion |
| Tablet (640–1023px) | Collapsed icon-only (64px) | 8-column | 2-column where content allows | Full table, lower-priority columns collapsed |
| Desktop (1024–1439px) | Full (240px) | 12-column | 2–3 column module grid | Full table |
| Large Desktop (1440px+) | Full (240px) | 12-column, wider gutters | 3–4 column module grid on Dashboard | Full table, extra breathing room |

---

# PART E — SCREEN SPECIFICATIONS

> Each screen references its ID from SkillMint_App_Flow_Spec.md for full behavioral/navigation detail; this section adds the visual/layout specification on top.

## SCR-01 — Landing Page

**Purpose:** Marketing entry point; convert Guests to Sign Up.
**Layout:** Centered hero (max-width 1200px) — Satoshi 48px headline in `--color-navy`, supporting `--text-body-xl` paragraph in `--color-text-secondary`, primary Blue-filled CTA button ("Get Started") + outlined secondary ("Log in"). Below the hero: a real product-mockup screenshot (Dashboard or Salary Intelligence) in a Product Mockup Container (16px top-corner radius, `--shadow-ring`), per Section 17. Feature-pill row above or beside the mockup, using the module color-role system (Section 3.4) rather than Dub's arbitrary orange/violet/green — e.g., a Blue pill for "AI-Powered Analysis," a Mint pill for "Career Growth Roadmap," a Navy-outlined pill for "Evidence-Based."
**Components:** Marketing Navbar, Elevated Feature Card (mockup container), Pill Feature Tags, Filled Primary Button, Outlined Button.
**Content:** Hero headline + subhead communicating the "unified career intelligence" positioning (not "4 separate tools").
**Actions:** Sign Up, Log In.
**States:** Default only (static marketing content; no loading/error states at this screen).
**Responsive:** Hero text and mockup stack vertically on Mobile/Tablet; feature pills wrap to 2 rows on Mobile.
**Navigation:** → Sign Up (SCR-02), → Log In (SCR-03).
**Accessibility:** `<h1>` for hero headline; mockup image has descriptive `alt` text, not decorative-empty alt (it's informative content, per Section 17).

---

## SCR-02/03 — Sign Up / Log In

**Purpose:** Account creation / authentication (FR-AUTH-001/002).
**Layout:** Centered single-column form, 420px container width, vertically centered on the viewport, SkillMint logo above the form, Satoshi or Inter-semibold 24px form title ("Create your account" / "Welcome back").
**Components:** Input (email, password with show/hide toggle), Primary Filled Button (full-width within the 420px container), Ghost link ("Already have an account? Log in" / "Don't have an account? Sign up"), link to Forgot Password (Log In screen only).
**Content:** Minimal — no marketing copy competing with the form.
**Actions:** Submit, navigate to the other auth screen, Forgot Password.
**States:** Default, field-level Error (invalid email format, weak password — inline per Input component spec), submission Loading (button loading state), generic service-error Alert if Clerk is unavailable.
**Responsive:** Form container remains 420px max but adds horizontal page padding on Mobile so it never touches viewport edges.
**Navigation:** → Career Profile Input (SCR-07, empty) or Dashboard (SCR-14), per FR-AUTH-002 routing logic.
**Accessibility:** Form has a single clear `<h1>`; all fields labeled; error summary announced via `aria-live` region on failed submission.

---

## SCR-04/05 — Forgot Password / Reset Password

**Purpose:** Credential recovery (FR-AUTH-004).
**Layout:** Same 420px centered pattern as Sign Up/Log In.
**Components:** Input (email on SCR-04; new password + confirm on SCR-05), Primary Filled Button, generic confirmation Alert (SCR-04 success state, deliberately non-committal per the no-enumeration security requirement).
**States:** Default, submission Loading, token-invalid/expired Error (SCR-05, with a link back to SCR-04).
**Navigation:** → Log In (SCR-03) on success.

---

## SCR-07/08 — Career Profile Input (Empty / Populated)

**Purpose:** Central hub for the four source-ingestion actions (FR-INGEST-001–004).
**Layout:** Page header ("Build your career profile") + explanatory subhead (more sources = higher confidence, per PRD Section 31). Below: a 2×2 grid (Desktop) / single column (Mobile) of four Source Cards — Resume, GitHub, Portfolio, LinkedIn — each a Dashboard Card variant.
**Source Card content (per source):** Icon (document icon for Resume, GitHub mark for GitHub, globe icon for Portfolio, LinkedIn mark for LinkedIn — **[ASSUMPTION]** using recognizable third-party marks for GitHub/LinkedIn is standard UI practice, not a brand-guideline violation, since these represent input *sources*, not SkillMint's own brand elements), status Badge (Not Started / Processing / Processed / Insufficient Evidence / Failed), primary action button ("Upload" or "Add Link" when not started; "Replace" when processed — **[REQUIRES CLARIFICATION]** exact replace/re-submit UX per unresolved overwrite question).
**LinkedIn Source Card specifically:** Rendered in a visually-distinct "Coming Soon" / blocked treatment (per FR-INGEST-004's blocked status) — Locked/Gated Card variant, Warning-amber badge reading "Temporarily Unavailable," no active submission action, brief explanatory tooltip/text ("We're finalizing a compliant way to connect LinkedIn").
**Components:** Dashboard Card (×4), Badge, Per-Source Progress Bar (during processing), Modal (Resume Upload — SCR-09), inline panels (GitHub/Portfolio — SCR-10/11).
**States:** Empty (zero sources — CTA-forward empty state per Empty States component), Populated (mixed source statuses), per-card Loading, per-card Error.
**Responsive:** 2×2 grid (Desktop/Tablet) → single column (Mobile).
**Navigation:** → Dashboard (SCR-14) once ≥1 source is processed and the user proceeds (exact auto-advance vs. manual — **[REQUIRES CLARIFICATION]** per App Flow Spec PROF-01).
**Accessibility:** Each Source Card's current status is announced to screen readers on change via a polite live region (important given async, unpredictable completion timing).

---

## SCR-13 — UCIE Analyzing State

**Purpose:** Distinct visual state during cross-source processing (FR-UCIE-001, FR-DASH-002).
**Layout:** Overlay or prominent inline panel atop SCR-08/SCR-14 — large centered Loading Indicator (the distinct "Analyzing" variant per Section "Loading Indicators"), multi-step label ("Normalizing your data → Cross-validating sources → Ready").
**Components:** UCIE/RAG Analyzing Indicator, `aria-live` status text.
**States:** In-progress only (transitions automatically to SCR-14 on completion); **[REQUIRES CLARIFICATION]** failure-state visual per FR-UCIE-001's unresolved failure-handling gap.

---

## SCR-14 — Dashboard

**Purpose:** Central hub for all Career Intelligence modules (FR-DASH-001).
**Layout:** Page header with a compact Profile Confidence summary (e.g., "3 of 4 sources connected · Profile confidence: Medium" using a Blue/Mint indicator), followed by a responsive module-card grid (3–4 columns Large Desktop, 2–3 Desktop, 2 Tablet, 1 Mobile) surfacing: Salary Intelligence, Skill Gap Analysis, Career Roadmap, Career Opportunity Intelligence, and (as secondary-priority cards, visually slightly less prominent per their P1/P2 status — smaller card or lower grid position, **[ASSUMPTION]** on exact visual demotion approach) the four Optimization modules, Course/Certification Recommendations, and AI Career Mentor.
**Components:** Sidebar, Dashboard Cards (module summaries — each shows a headline metric/status + "View details" action), Locked/Gated Card variant for any module lacking sufficient data.
**Content:** Each module card surfaces a single, glanceable summary metric (e.g., Salary card shows the estimated range; Skill Gap card shows "5 gaps identified, top priority: X").
**Actions:** Navigate into any unlocked module; navigate to add more sources (SCR-08).
**States:** Fully populated, partially locked (mixed), fully locked/empty (per Empty States).
**Responsive:** Per Part D grid table above.
**Accessibility:** Module cards are landmarks/regions with clear headings for screen-reader module-to-module navigation.

---

## SCR-15 — Salary Intelligence

**Purpose:** Estimated salary range + gap display (FR-SALARY-001).
**Layout:** Elevated Feature Card at top (the module's primary card, per Cards component spec) showing: large `--text-heading-lg` Navy salary range figure, a Blue confidence Badge, and — if a target was set — a Mint-accented "gap to target" delta statement. Below: optional current/target salary Input fields (if not yet set) in a compact form row.
**Content:** Mandatory "estimated / market-based" framing text (small caption below the range, `--color-text-muted`) reinforcing BR-G2/BR-G3 compliance directly in the UI, not just in copy elsewhere.
**States:** Populated (live estimate), Empty/Locked ("add more information to unlock this"), Error (RAG generation failed — Error Card).
**Accessibility:** The salary range is announced with its full context ("Estimated range: ₹X to ₹Y, based on market data — not guaranteed") to avoid a screen-reader user hearing only a bare number.

---

## SCR-16 — Skill Gap Analysis

**Purpose:** Ranked gap list (FR-SKILLGAP-001).
**Layout:** Full-width Table (or card-list on Mobile per Table's responsive conversion) — columns: Skill/Gap name, Priority (Badge), Difficulty (Badge), Learning Time, Estimated Salary Impact (Mint-accented range text).
**States:** Populated, Empty (no target set — general fallback, **[REQUIRES CLARIFICATION]** exact fallback content), Error, Loading (skeleton rows).

---

## SCR-17 — Career Roadmap

**Purpose:** Sequenced action plan (FR-ROADMAP-001).
**Layout:** Vertical timeline/stepper pattern — Navy connecting line, each step a compact Dashboard Card with a numbered/status indicator circle (Mint filled = complete, Blue filled = current, Navy-outlined = upcoming), linking out to Course/Certification recommendations where available.
**States:** Populated, Empty (no gaps identified yet), partial linking (some steps lack a course/cert match — shown plainly without a broken link).

---

## SCR-18 — Career Opportunity Intelligence

**Purpose:** Role/company suggestions (FR-OPP-001).
**Layout:** Card grid of role-suggestion cards, each with role title (Navy semibold), rationale text tied to specific profile evidence (`--color-text-secondary`), and a Blue "match" indicator/badge.
**States:** Populated, reduced-confidence (niche role — shown with a Warning badge "Limited market data" rather than suppressing the suggestion).

---

## SCR-19/20/21/22 — Optimization Modules (Resume/GitHub/Portfolio/LinkedIn)

**Purpose:** Evidence-referenced improvement suggestions (FR-OPT-001–004).
**Layout:** List of suggestion Cards, each referencing the specific signal/gap it addresses (e.g., a small excerpt/label like "README quality: Low" alongside the suggestion text), Warning-amber accent for flagged items, Mint accent + strikethrough-or-checkmark treatment for resolved suggestions.
**LinkedIn variant (SCR-22) specifically:** Entire screen shown in the Locked/Gated pattern, inheriting FR-INGEST-004's blocked status.

---

## SCR-23/24 — Course / Certification Recommendations

**Purpose:** Gap-mapped learning resources (FR-OPT-005/006).
**Layout:** Card grid, each card showing course/cert title, provider, a Mint "Addresses: [gap name]" tag explicitly linking back to the originating gap, and — where available — a community/review-signal indicator.
**States:** Populated, Empty (no gaps to map recommendations to yet).

---

## SCR-25 — AI Career Mentor

**Purpose:** Conversational interface (FR-OPT-007).
**Layout:** Standard chat layout — message bubbles right-aligned in `--color-navy` background/white text for the user's turns, left-aligned in white-with-border for the system/AI's turns (per Section 3.4's Navy/Blue chat-turn convention, using Blue for the AI's small avatar/icon rather than bubble fill, to keep bubble backgrounds legible), input field pinned to the bottom.
**States:** Empty (a brief prompt suggestion set on first open), active conversation, Loading (typing-indicator dots in Blue), Error (off-topic/declined response shown as a plain system message, not an error style, since this isn't a failure).

---

## SCR-26/27 — Account Settings / Account Deletion

**Purpose:** Account management, destructive deletion flow (FR-ACCT-001/002).
**Layout:** SCR-26: simple centered single-column settings list (account info row, "Delete Account" as a distinctly separated, Error-red-text link at the bottom, visually isolated from other settings to avoid accidental activation). SCR-27: a Modal (sm size) with explicit warning copy, a required Checkbox ("I understand this is permanent"), and the Primary Destructive filled-red Confirm button (disabled until the checkbox is checked).
**States:** Default, submitting (Loading), success (redirect + confirmation Toast on Landing Page), partial-failure Error (**[REQUIRES CLARIFICATION]** exact recovery messaging per FR-ACCT-002's unresolved partial-failure case).

---

## SCR-28/29/30/31 — System Screens (Session Expired / Unauthorized / Global Error / 404)

**Purpose:** Cross-cutting system states (FR-SYS-001–003).
**Layout:** Full-page centered pattern — icon (lock for Unauthorized, clock for Session Expired, alert-triangle for Global Error, compass/map for 404), `--text-heading-sm` headline, `--text-body` explanation, primary action button (Log In / Retry / Back to Dashboard as appropriate).
**Components:** Reuses the Error States pattern at full-page scale.
**Accessibility:** Each is a real, distinct route with its own page title (for screen-reader/browser-tab clarity), not a generic overlay indistinguishable from others.

---

# PART F — DESIGN SYSTEM DO'S AND DON'TS (SkillMint-Specific)

## Do
- Use the Navy → Blue → Mint hierarchy consistently: Navy for structure/authority, Blue for action/AI, Mint for growth/success — across every module, not just marketing pages.
- Use 1px borders (`--color-border-default`) as the default container-defining mechanism; reserve shadows for the four specific cases in Section 13.
- Frame every salary/market-data output with visible "estimated" language and a confidence indicator, directly in the UI copy and layout — never a bare number alone.
- Design locked/gated states as a first-class, clearly-differentiated Card variant — never hide unavailable modules entirely, and never render them as if broken.
- Keep the LinkedIn ingestion path visually honest about its blocked status (Section E, SCR-08/SCR-22) rather than presenting a non-functional control as if it works.

## Don't
- Don't introduce colors outside the locked four-color brand system (Navy/Blue/Mint/White) plus the two dedicated status colors (Warning amber, Error red) defined in Section 3.3 — no "just this once" purple or teal-adjacent color for a one-off feature.
- Don't use Mint as small body text on a white background (fails contrast) — use it for icons, large text, or as a tinted background with Navy text instead.
- Don't use decorative illustrations, 3D renders, or generic "AI brain/network" graphics anywhere — real product UI and data visualizations only.
- Don't let any module invent its own color language "because it's a different feature" — the Section 3.4 mapping is mandatory across Salary, Skill Gap, Roadmap, and Opportunity Intelligence.
- Don't build Search, Pagination, or Notification UI beyond the placeholder patterns in this document until product resolves the corresponding **[REQUIRES CLARIFICATION]** items (FR-SYS-004, FR-SYS-005 per the SRS).

---

# PART G — OPEN ITEMS REQUIRING PRODUCT/DESIGN CLARIFICATION

These do not block implementing the design *system* itself (colors, type, spacing, base components are fully specified above), but they do block finalizing certain **screen-level content and interaction details**:

1. Exact marketing nav/footer link content (Section "Navbar"/"Footer").
2. Whether GitHub/LinkedIn profile photos are ever surfaced as Avatars in-product (Section 17, "Avatar").
3. Resume re-upload overwrite-vs-merge UX (affects SCR-08 Source Card "Replace" action design).
4. Whether Search, Pagination, or Sort controls are needed on any list screen (Sections "Search," "Pagination," SCR-16/23/24) — placeholders provided, not to be built until confirmed.
5. Notification/toggle settings scope for Account Settings (SCR-26) and the "Toggle" component's actual use cases.
6. UCIE failure-state visual treatment (SCR-13) — no defined behavior exists to design against yet.
7. Account deletion partial-failure recovery messaging (SCR-27).
8. Formal WCAG AA sign-off (Section 18) — currently an inherited assumption, not a confirmed product requirement.

---

*End of document. This UI/UX Design Specification should be kept in sync with SkillMint_PRD.md, SkillMint_User_Stories.md, SkillMint_App_Flow_Spec.md, and SkillMint_SRS.md — any resolution of a [REQUIRES CLARIFICATION] item in those documents should trigger a corresponding update to the relevant screen/component specification here.*
