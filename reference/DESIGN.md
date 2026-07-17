# Design System — TradeLynq

## Product Context
- **What this is:** A professional services marketplace connecting clients in Trinidad with verified local professionals across beauty, trades, creative, health, events, education, tech, and more.
- **Who it's for:** Two audiences — professionals (sole traders, registered businesses) who pay for visibility and tools; customers who browse and enquire for free.
- **Space/industry:** Local services marketplace; peers include Bark.com, Thumbtack, TaskRabbit, Fiverr.
- **Project type:** Hybrid — authenticated web app (dashboards, CRM, onboarding) + public marketplace (search, storefronts, marketing).

---

## Aesthetic Direction
- **Direction:** Editorial-functional — information-forward with a warm, trustworthy feel. Typography and whitespace do most of the work; decoration is intentional and sparse.
- **Decoration level:** Intentional — warm background surfaces, subtle card depth, no blobs, no gradient backgrounds, no icon-in-circles.
- **Mood:** Competent and warm. The site should feel like a trusted local directory, not a generic SaaS product. Caribbean-rooted without leaning on clichés.
- **Reference sites:** Thumbtack (information density, search-first), Bark.com (verified professional angle), TaskRabbit (warm palette approach).

---

## Typography

### Fonts
- **Display/Hero:** Satoshi — weight 900. Used for page heroes, major headings, and the wordmark. Strong at large sizes without feeling cold.
- **Body:** Satoshi — weight 400/500. Used for all body copy, UI labels, navigation, buttons. The single-font system keeps load fast and the system unified.
- **Data/Tables:** JetBrains Mono — weight 400/500 with `font-variant-numeric: tabular-nums`. Used for ALL numerical values: prices, ratings, credit counts, stat metrics, invoice amounts, percentages. This is a deliberate risk — no other marketplace in the category uses a mono face for data; it signals precision and keeps columns aligned.
- **Code:** JetBrains Mono — same face as data, naturally.

### Loading
```html
<!-- Satoshi (already in app/layout.tsx) -->
<link rel="preconnect" href="https://api.fontshare.com" />
<link href="https://api.fontshare.com/v2/css?f[]=satoshi@300,301,400,401,500,501,700,701,900,901&display=swap" rel="stylesheet" />

<!-- JetBrains Mono -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

Tailwind config:
```js
fontFamily: {
  body: ['Satoshi', 'sans-serif'],
  mono: ['JetBrains Mono', 'monospace'],
}
```

### Type Scale
| Level | Size | Weight | Use |
|-------|------|--------|-----|
| display-2xl | 60px / clamp(40px, 6vw, 60px) | 900 | Hero heading |
| display-xl | 48px | 900 | Section hero, profile name |
| display-lg | 36px | 700 | Page title |
| display-md | 30px | 700 | Card heading, modal title |
| display-sm | 24px | 600 | Section heading |
| text-xl | 20px | 500 | Sub-heading, lead text |
| text-lg | 18px | 400/500 | Large body |
| text-base | 16px | 400 | Body (minimum for main content) |
| text-sm | 14px | 400 | Secondary, labels |
| text-xs | 12px | 400 | Caption, fine print (minimum) |

---

## Color

### Approach
Restrained — one cyan accent drives all interactive elements. Amber is used sparingly for warnings and badges only. Color is rare and meaningful.

### Palette
| Name | Hex | Role |
|------|-----|------|
| **Navy** | `#1B2637` | Brand primary, headings, sidebar bg |
| **Cyan** | `#00BDD6` | Interactive elements, links, primary CTA, active states |
| **Amber** | `#F59F0A` | Warnings, pending badges, highlight accents |
| **Warm White** | `#F8F7F4` | Page background (replaces pure white — slightly warm) |
| **White** | `#FFFFFF` | Card surfaces, modals, nav bg |
| **Slate 50** | `#F8FAFC` | Alternate card bg, input bg |
| **Slate 200** | `#E2E8F0` | Borders, dividers |
| **Slate 500** | `#64748B` | Secondary text, placeholders |
| **Slate 700** | `#334155` | Body text |
| **Success** | `#10B981` | Verified badges, success states |
| **Warning** | `#F59F0A` | (same as Amber) |
| **Error** | `#EF4444` | Destructive actions, form errors |
| **Info** | `#3B82F6` | Informational alerts |

### Usage Rules
- Never use hex values directly — always use Tailwind tokens.
- `bg-[#F8F7F4]` is the page background (add to Tailwind config as `brand-warm-white`).
- Cyan (`brand-cyan`) is the ONLY colour used on primary buttons and links.
- Amber buttons are permitted **only** for upgrade-signal CTAs (e.g. tier upgrade prompts, business registration prompts). Never for primary product actions.
- Navy is the heading colour and sidebar background. Never use it as a button fill.
- **Business domain violet:** The business subdomain (`/businesses/[slug]`, `/business/profile`) uses violet (`#7C3AED`) as its identity differentiator from the worker domain. Violet is permitted exclusively on business profile hero sections and business dashboard headers. All other violet/purple/indigo usage is an anti-pattern.
- **Emerald** is the success/verified colour. Used for verification badges, success states, and the "ID Verified" tier in trust flows. Do not use emerald for CTAs or decorative purposes.

### Dark Mode Strategy
- Redesign surfaces, do not invert. Navy surfaces shift to `#0D1520`. Cards shift to `#1B2637`.
- Text uses `#E0E0E0` (off-white), never pure `#FFFFFF` in dark mode.
- Cyan accent desaturated 10% in dark mode: `#00A8BF`.

---

## Spacing

- **Base unit:** 8px
- **Density:** Comfortable — marketplace needs breathing room between professional cards; dashboards use tighter spacing.
- **Scale:**

| Token | Value | Use |
|-------|-------|-----|
| 2xs | 2px | Internal gap between icon and label |
| xs | 4px | Inline padding, micro gap |
| sm | 8px | Component internal padding |
| md | 16px | Standard card padding, form field gap |
| lg | 24px | Section internal gap |
| xl | 32px | Component to component gap |
| 2xl | 48px | Section top/bottom padding |
| 3xl | 64px | Major section breaks |

---

## Layout

- **Approach:** Hybrid — grid-disciplined for app screens (dashboard, CRM, settings); editorial-loose for marketing/public pages (search landing, storefronts).
- **Grid:** 12 columns with 24px gutter.
- **Breakpoints:** 375 (mobile) / 768 (tablet) / 1024 (desktop) / 1440 (wide).
- **Max content width:** `max-w-6xl` (1152px) for most pages; `max-w-4xl` for single-column content (legal, onboarding).
- **Sidebar:** 340px desktop sidebar with CSS custom property `--desktop-sidebar-offset` for push layout (see `globals.css`).

### Border Radius Hierarchy
| Level | Value | Use |
|-------|-------|-----|
| sm | 4px | Tags, badges, chips |
| md | 8px | Buttons, inputs, dropdowns |
| lg | 12px | Cards, modals, panels |
| xl | 16px | Large cards, sheet overlays |
| full | 9999px | Avatars, pills, toggle handles |

Rule: never use the same border-radius on nested elements. Inner radius = outer radius − gap.

---

## Motion

- **Approach:** Intentional — every animation communicates state change or spatial relationship. No animation for decoration.
- **Easing:**
  - Entering elements: `ease-out` (fast start, slow settle)
  - Exiting elements: `ease-in` (slow start, fast exit)
  - Moving elements: `ease-in-out`
- **Duration:**
  - micro: 50–100ms (hover colour changes, focus rings)
  - short: 150–250ms (dropdowns open, tooltip appear)
  - medium: 250–400ms (modal open, drawer slide, page transition)
  - long: 400–700ms (skeleton to content, complex reveal)
- **Rules:**
  - Never animate `width`, `height`, `top`, `left` — only `transform` and `opacity`.
  - Never use `transition: all`.
  - Always respect `prefers-reduced-motion`: wrap motion in `@media (prefers-reduced-motion: no-preference)`.

---

## Data Formatting

All numerical values in the UI must use JetBrains Mono with `font-variant-numeric: tabular-nums`. This covers:
- Currency (TTD prices, subscription amounts, invoice totals)
- Ratings and review counts
- Credit balances and ledger amounts
- Dashboard stat metrics
- Table row values

Currency format: `TTD $X,XXX` — always use `formatTTD()` from `lib/utils/format.ts`. Never raw numbers, never USD.

---

## Anti-Patterns (never ship these)

- Purple/violet/indigo gradient backgrounds
- Icon in coloured circle as section decoration
- 3-column feature grid (icon + bold title + 2-line description × 3)
- Centred text on every section heading
- Uniform border-radius on all elements
- Decorative blobs, floating circles, wavy SVG dividers
- Generic hero copy ("Unlock the power of...", "Your all-in-one solution for...")
- Gradient buttons as primary CTA

---

## Tailwind Config Requirements

```js
// tailwind.config.ts
extend: {
  colors: {
    'brand-navy': '#1B2637',
    'brand-cyan': '#00BDD6',
    'brand-amber': '#F59F0A',
    'brand-warm-white': '#F8F7F4',
    'brand-slate': '#334155',
  },
  fontFamily: {
    body: ['Satoshi', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
  fontSize: {
    'display-2xl': ['clamp(40px, 6vw, 60px)', { lineHeight: '1.05', fontWeight: '900' }],
    'display-xl': ['48px', { lineHeight: '1.1', fontWeight: '900' }],
    'display-lg': ['36px', { lineHeight: '1.15', fontWeight: '700' }],
    'display-md': ['30px', { lineHeight: '1.2', fontWeight: '700' }],
    'display-sm': ['24px', { lineHeight: '1.25', fontWeight: '600' }],
  },
  borderRadius: {
    button: '8px',
    card: '12px',
    tag: '4px',
  },
}
```

---

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-03-18 | Satoshi as sole brand font (display + body) | Already loaded; performs well at large sizes; not overused in T&T context |
| 2026-03-18 | JetBrains Mono for all numerical data | Deliberate risk — signals precision; keeps price columns aligned; distinctive in the category |
| 2026-03-18 | Warm white `#F8F7F4` as page background | Deliberate risk — no other T&T services marketplace uses a warm bg; softer than pure white; differentiates |
| 2026-03-18 | Hero heading at 48–60px weight 900 | Deliberate risk — category norm is 24–32px; larger scale creates stronger hierarchy; tested in preview |
| 2026-03-18 | Cyan `#00BDD6` as sole interactive accent | Restrained colour approach; all interactive meaning flows through one colour |
| 2026-03-18 | Navy `#1B2637` for headings and sidebar | Existing brand colour; warm-dark, not cold-dark; pairs well with warm bg |
| 2026-03-18 | Hierarchical border-radius (4/8/12/16/full) | Prevents uniform-bubbly anti-pattern; inner radius must = outer − gap |
| 2026-03-18 | Intentional motion only | Caribbean market on mixed connections; animation must earn its place |
| 2026-03-18 | Comfortable spacing density | Marketplace card grids need breathing room; dashboards can be tighter |
| 2026-03-18 | Initial design system created | Created by /design-consultation after competitive research (Thumbtack, TaskRabbit, Fiverr, Bark) |
| 2026-03-19 | Amber button codified as upgrade-signal only | Product pattern emerged organically; amber draws attention to tier upgrade CTAs without polluting primary product actions |
| 2026-03-19 | Business domain violet permitted on hero sections | Business subdomain needs identity differentiation from worker domain; violet on hero only — all other violet is anti-pattern |
| 2026-03-19 | Emerald codified as success/verified colour | Already used for verification badges and success states; now explicit to prevent conflation with other meanings |
