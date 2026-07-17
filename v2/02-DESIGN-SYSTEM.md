# 2. Design System — Tokens, Motion, and the V2 Component Contract

*The complete specification of TradeLynq's V2 visual system: semantic tokens (including full dark mode), the type and spacing systems, the motion physics and micro-animation catalogue, and a component-by-component contract (anatomy, variants, states, motion, accessibility). Every surface chapter (03–07) composes exclusively from this chapter. Nothing in the product may invent UI outside it.*

**Verdict on the v1 system: Keep the bones, Refine the delivery.** Satoshi + JetBrains Mono numerals, warm white, navy, single cyan accent, radius hierarchy, intentional motion — all kept. What changes: tokens become semantic (unlocking dark mode), the component inventory is tightened and fully specified, motion gets a concrete catalogue, and the March 2026 remediation findings are resolved structurally rather than file-by-file.

---

## 2.1 Semantic token architecture

**The single most important V2 engineering-design decision.** All colour usage moves from literal utilities (`bg-white`, `text-slate-700`, `dark:` overrides) to semantic tokens defined as CSS custom properties on `:root` and `.dark`, exposed through Tailwind. One definition, both themes, zero per-file dark-mode work.

### 2.1.1 Token set

```css
:root {
  /* Surfaces */
  --background: #F8F7F4;        /* warm white page */
  --card: #FFFFFF;              /* raised surfaces: cards, modals, popovers */
  --card-subtle: #F8FAFC;       /* inset surfaces: inputs, alternate rows, wells */
  --sidebar: #1B2637;           /* navy app sidebar (same in both themes) */

  /* Ink */
  --foreground: #1B2637;        /* headings — navy */
  --body: #334155;              /* body text — slate 700 */
  --muted: #64748B;             /* secondary text, placeholders — slate 500 */
  --border: #E2E8F0;            /* hairlines, dividers — slate 200 */

  /* Accent & meaning */
  --accent: #00BDD6;            /* cyan — THE interactive colour */
  --accent-ink: #007A8A;        /* cyan dark enough for TEXT on light bg (AA) */
  --accent-soft: #E6F9FC;       /* cyan tint for selected/active fills */
  --warning: #F59F0A;           /* amber — warnings, pending, upgrade CTAs only */
  --success: #10B981;           /* emerald — verified/success only */
  --destructive: #EF4444;
  --info: #3B82F6;
  --domain-business: #7C3AED;   /* violet — business hero/header only */

  /* Focus */
  --ring: #00BDD6;
}

.dark {
  --background: #0D1520;        /* redesigned, not inverted */
  --card: #1B2637;
  --card-subtle: #141E2C;
  --sidebar: #0D1520;
  --foreground: #E8EAED;        /* never pure white */
  --body: #C3C9D2;
  --muted: #8B93A1;
  --border: #2A3648;
  --accent: #00A8BF;            /* desaturated ~10% */
  --accent-ink: #4DD4E8;        /* text-on-dark variant (AA on --card) */
  --accent-soft: #0E2B33;
  --warning: #E8960C;  --success: #12B981;
  --destructive: #F26D6D;  --info: #5B9BF8;
  --domain-business: #9D6FF0;
  --ring: #00A8BF;
}
```

Tailwind maps each to a utility (`bg-background`, `bg-card`, `bg-card-subtle`, `text-foreground`, `text-body`, `text-muted`, `border-border`, `bg-accent`, `text-accent-ink`, `ring-ring`, …). **Migration rule:** `bg-white → bg-card` · `bg-[#F8F7F4]/bg-brand-warm-white → bg-background` · `bg-slate-50 (inputs) → bg-card-subtle` · `text-slate-700 → text-body` · `text-slate-500 → text-muted` · `border-slate-200 → border-border` · cyan-as-text → `text-accent-ink` (this also closes the WCAG contrast failure of raw cyan text). A lint grep for literal slate/white/hex classes gates CI after migration.

### 2.1.2 Colour usage laws (unchanged, now enforceable)

1. `--accent` is the **only** interactive colour: primary buttons, links, active states, selected controls, progress.
2. `--warning` fills exactly two jobs: pending/warning badges, and upgrade-signal CTAs. Never a primary action.
3. `--success` marks verified and succeeded — never decorative, never a CTA.
4. `--domain-business` appears solid (no gradients) on the business storefront hero and business dashboard header, nowhere else — and is retired entirely if/when consolidation unifies the domains (decision logged in [§12](12-DECISIONS-AND-OPEN-QUESTIONS.md)).
5. Status colour mapping is global and fixed: pending=amber · active/accepted=cyan · completed/verified/paid=emerald · declined/cancelled/overdue=red · draft/neutral/converted=slate. The same state never changes colour between surfaces.

## 2.2 Typography

Faces unchanged: **Satoshi** (300–900) for everything, **JetBrains Mono** (400/500, `tabular-nums`) for every numeral (prices, ratings, counts, quantities, IDs, table values, stat metrics). Self-host both via `next/font` in V2 (removes Fontshare/Google render-blocking requests and layout shift — a performance-budget item).

| Token | Size / weight | Use |
|---|---|---|
| `display-2xl` | clamp(40px, 6vw, 60px) / 900 / lh 1.05 / tracking −0.02em | Landing hero only |
| `display-xl` | 48 / 900 / 1.1 | Section heroes, storefront name |
| `display-lg` | 36 / 700 / 1.15 | Page titles |
| `display-md` | 30 / 700 / 1.2 | Card/modal headings |
| `display-sm` | 24 / 600 / 1.25 | Section headings |
| `text-xl` | 20 / 500 | Leads, sub-headings |
| `text-lg` | 18 / 400–500 | Large body |
| `text-base` | 16 / 400 / lh 1.6 | Body — the minimum for reading content |
| `text-sm` | 14 / 400 | Labels, secondary, table cells |
| `text-xs` | 12 / 400–500 | Captions, badges, fine print — absolute floor |

Rules: page = exactly one `display-lg`+ element; headings left-aligned by default (centred only on the landing hero and empty states); body max measure 70ch; `text-balance` on headings, `text-pretty` on paragraphs; no ALL-CAPS except `text-xs` badge labels with `tracking-wide`.

## 2.3 Space, layout, shape, elevation

- **Grid:** 12 columns / 24px gutter; content `max-w-6xl`; reading `max-w-4xl`; app shells full-width with 340px sidebar (`--desktop-sidebar-offset`). Breakpoints 375 / 768 / 1024 / 1440.
- **Spacing:** 8px base — 2, 4, 8, 12, 16, 24, 32, 48, 64. Marketplace comfortable (24 between cards), app/admin dense (12–16). Vertical page rhythm: 48 between sections (marketing 64), 24 heading→content, 16 between fields.
- **Radius law:** tag/badge 4 · button/input 8 · card/modal 12 · sheet/large panel 16 · pill/avatar full. Nested = parent − gap; never equal.
- **Elevation (3 levels only):** flat (border only — default for cards) · raised (`shadow-sm` + border — interactive cards on hover, dropdowns) · overlay (`shadow-lg` — modals, sheets, popovers). No decorative shadows; dark mode expresses elevation by surface colour step, not shadow.
- **Iconography:** lucide-react only; 16px inline / 20px UI / 24px feature; `stroke-width` 2 (1.75 at 24px); icon colour inherits text colour; never inside coloured circles.

## 2.4 Motion system

Physics (kept): micro 50–100ms · short 150–250ms · medium 250–400ms · long 400–700ms; enter `ease-out`, exit `ease-in`, move `ease-in-out`; **only `transform` and `opacity`**; named transition properties (never `all`); everything inside `@media (prefers-reduced-motion: no-preference)` — reduced mode swaps movement for opacity-only, duration ≤ 100ms.

### The V2 micro-animation catalogue (the complete set — nothing else ships)

| # | Name | Trigger | Spec |
|---|---|---|---|
| M1 | Press | any button/interactive card `:active` | `scale(0.98)`, 80ms ease-out; back on release |
| M2 | Hover raise | interactive cards | `translateY(-2px)` + shadow flat→raised, 150ms |
| M3 | Focus ring | `:focus-visible` | 2px `--ring` ring + 2px offset, 100ms opacity in |
| M4 | Fade-slide in | dropdowns, popovers, tooltips | `opacity 0→1` + `translateY(4px)→0`, 150ms ease-out; exit 100ms ease-in |
| M5 | Modal | dialog open/close | backdrop opacity 200ms; panel `opacity + scale(0.97→1)` 250ms ease-out; exit 150ms |
| M6 | Sheet | mobile bottom sheet / drawer | `translateY(100%)→0` 300ms ease-out; drag-to-dismiss follows finger, snaps at 30% |
| M7 | Skeleton | data loading | pulse (opacity 0.6↔1, 1.2s loop) in content's exact geometry — zero shift on swap |
| M8 | Count-up | dashboard stat numbers on first view | mono digits roll 400ms ease-out; once per session; reduced-motion: instant |
| M9 | Status morph | badge state change in place | old fades 100ms, new fades in 150ms with 1.05→1 scale |
| M10 | Progress fill | profile strength, credit usage | width via `transform: scaleX`, 400ms ease-in-out |
| M11 | Toast | notification enter/exit | `translateY(8px)+opacity` in 200ms; auto-dismiss progress bar; exit 150ms |
| M12 | Accordion | FAQ, filter groups | grid-rows trick 200ms ease-in-out; chevron rotates 200ms |
| M13 | Check pop | success confirmations (enquiry sent, quote accepted) | emerald check draws in (SVG stroke-dash 300ms) + 1.03 scale settle; the platform's one moment of delight — used *only* at genuine completion moments |
| M14 | Tab slide | tab switches | active indicator slides (transform) 200ms; panels crossfade 150ms |
| M15 | Typeahead reveal | search suggestions | container M4; items stagger 20ms each, max 5 staggered |
| M16 | Image settle | portfolio/gallery loads | blur-up: 8px blur + 1.02 scale → sharp, 300ms; aspect-ratio boxes pre-reserved |

**Deleted from v1:** `glide-up` (22–38s ambient gallery drift), `border-beam`, `shimmer-slide`, `gradient-x`, decorative `spin-slow` — ambient motion contradicts "intentional only". The logged-out catalogue gallery becomes a static masonry with M16 loads and M2 hovers.

## 2.5 Component contract

Inventory is **closed**: 24 primitives + 12 marketplace patterns. Anything new requires a decision entry in [§12](12-DECISIONS-AND-OPEN-QUESTIONS.md). Shared conventions: CVA variants; `disabled` = 50% opacity + `cursor-not-allowed` (never colour-shifted); all controls ≥ 44×44px touch target (visual size may be smaller with padded hit area); every primitive keyboard-complete and labelled.

### 2.5.1 Primitives (components/ui)

**Button** — variants: `primary` (accent fill, white text) · `secondary` (card bg, border, body text) · `ghost` (transparent, hover `--card-subtle`) · `destructive` (red fill) · `upgrade` (amber fill — the only amber button, used only for tier-upgrade CTAs) · `link`. Sizes sm 32 / md 40 / lg 48. Loading state: label → spinner, width locked (no reflow). Icon slots left/right, 16px. Motion M1, M3. One primary per view region.

**Input / Textarea** — `--card-subtle` bg, border, radius 8; focus = border-accent + ring (M3), 150ms border/shadow transition only. Error: red border + 12px message below with icon; message announced via `aria-describedby`. Prefix/suffix slots (TTD $, search icon). Textarea auto-grows 2→8 rows with live character count when a max exists (count turns amber at 90%).

**Select / Combobox** — Radix; trigger mirrors Input; menu = card, overlay elevation, M4; option hover `--card-subtle`, selected `--accent-soft` + check; typeahead filtering ≥ 8 options; groups with labels (areas by region).

**Checkbox / Radio / Switch** — 20px controls, accent checked-fill, 120ms check/thumb transitions; labels clickable; Switch for instant effect, Checkbox for form-submitted consent.

**Badge** — radius 4, `text-xs` 500; variants by fixed status mapping (§2.1.2) plus `verified` (emerald + shield check), `student` (amber outline), `registered` (slate fill). Never interactive.

**Card** — card bg, border, radius 12, padding 24 (16 mobile); interactive cards get M2 + M1 + full-card link with proper focus; header/body/footer slots; flat by default.

**Modal / Dialog** — Radix; max-w-lg (forms) / max-w-2xl (content); M5; focus-trapped; Esc + backdrop close (backdrop-close off for destructive confirms); title `display-md`; footer buttons right-aligned, primary rightmost; mobile < 768: becomes full-width bottom sheet (M6).

**Sheet (bottom)** — mobile filters, action menus; drag handle, rounded-t-16, M6, max-height 85vh with internal scroll.

**Toast** — top-right desktop / above-tab-bar mobile; card + overlay shadow; success/error/info icon + message + optional action; auto-dismiss 5s (errors 8s) with progress bar; M11; `aria-live="polite"`.

**Tooltip** — navy bg (`--foreground` inverted in dark), white text `text-xs`, radius 4, M4, 300ms hover delay; never contains interactive content; never the only path to information.

**Tabs** — underline style: `text-muted` inactive → `text-foreground` active + 2px accent underline (M14); count suffixes in mono ("Pending 4"); mobile: horizontal scroll with edge-fade; URL-synced where content is shareable.

**Skeleton** — M7 blocks mirroring real content geometry (text lines 60–90% widths, avatar circles, card rectangles); every data surface defines its skeleton in its spec.

**EmptyState** — icon (24px, muted) + one-line heading (`display-sm`) + one sentence body + one action; centred; per-surface copy written in the surface specs — no generic "No data".

**Avatar** — sizes 24/32/40/64/96; image → initials on `--accent-soft` fallback; pairs with verification badge overlay at 40+.

**StarRating** — display: amber-filled stars + mono value ("4.8") + mono count ("(23)"); input: 44px hit areas, keyboard arrows, M1 on select.

**Table** — desktop: header `text-xs` uppercase muted, rows 48px, hairline dividers, hover `--card-subtle`, numeric columns right-aligned mono; mobile < 768: rows become cards with labelled pairs (spec'd per surface). Sortable headers show direction arrow; sorting is server-driven where data paginates.

**Pagination / InfiniteScroll** — public lists: "Load more" button + IntersectionObserver auto-load (M7 rows appended); admin tables: numbered pagination with mono counts.

**Breadcrumbs** — `text-sm` muted, chevron separators, current page `text-body`; storefronts and admin detail pages only.

**ProgressBar / Meter** — 4px track (`--border`), accent fill, M10; profile strength adds mono percentage.

**StepIndicator** — onboarding: dots + labels desktop, "Step 2 of 5" + bar mobile; completed = accent check, current = accent ring, future = muted.

**ConfirmDialog** — destructive confirms: Modal variant with warning icon, consequence sentence ("This hides the listing from search immediately."), destructive button labelled with the verb ("Suspend listing", never "OK").

**FileUpload** — drag-drop zone (dashed border, hover accent) + tap-to-browse; client-side compression before upload (browser-image-compression, ≤ 1MB); previews with remove; progress bar per file; camera capture on mobile; errors name the fix ("Use a JPG, PNG, or WEBP under 8MB").

**DatePicker / TimeSlots** — calendar popover (booking, preferred dates): current month, min/max bounds, unavailable dates muted; slot picker renders 44px slot chips, selected = accent fill.

**CommandPalette (admin only)** — ⌘K: jump to queues, search users/professionals by name/email; M5 open; fuzzy match; recent actions section.

**Banner** — full-width contextual notice (listing suspended, trial ending, offline): info/warning/success variants, icon + text + action, radius 8; never stacks more than one — priority order resolved per surface.

### 2.5.2 Marketplace patterns (components/shared)

**ProfessionalCard** — the platform's most important component; one component for both stacks (consolidation Phase 2). Anatomy: 64px avatar + name (`display-sm` 18–20px) + category chip + area · verification badges row · StarRating (hidden until 3 approved reviews — show "New on TradeLynq" chip instead) · from-price in mono if offerings exist · actions: primary "View profile", secondary WhatsApp icon-button (subject to reveal state). Grid: 1 col mobile / 2 tablet / 3 desktop, 24px gaps. Sponsored variant: amber "Sponsored" tag top-right — identical layout otherwise. Skeleton: avatar circle + 3 lines + button block.

**SearchBar + Typeahead** — spec in [03 §3.3](03-SITE-PUBLIC.md); uses Input, M15; groups: Professionals / Categories / Areas; keyboard: arrows cycle, enter selects, esc closes; recent searches (localStorage, max 5) when focused empty.

**ReviewCard** — reviewer first name + last initial (masked by `formatReviewerName`), date, stars, testimonial (4-line clamp + "Read more" expanding in place M12), "Verified job" chip when linked to a completed enquiry, seeded reviews show "Provided at onboarding · verified"; professional's flag action in overflow menu.

**EnquiryModal / QuoteRequestModal** — the conversion moment; full spec in [08 §8.2](08-FLOWS.md). Two fields visible (description with guiding placeholder, preferred date optional) + contact preference segmented control (WhatsApp default); legal gate renders inline (LegalAcceptanceModal) not as a dead end; success = M13 + "what happens next" (response-time expectation + WhatsApp note).

**PricingTierCards** — five tiers; recommended tier (Growth) visually raised (border-accent + "Most popular" tag — the only emphasis); mono prices with intro price shown as primary and full price struck; feature list = differences only ("Everything in Presence, plus…"); upgrade CTAs use `upgrade` variant on in-app surfaces, `primary` on public pricing.

**StatCard** — dashboard metric: `text-xs` muted uppercase label + mono `display-md` value (M8) + optional trend arrow with mono delta; flat card; never coloured backgrounds per-stat (the v1 "rainbow KPI" pattern is removed).

**Timeline** — job logs, CRM history, dispute case notes: vertical hairline + dot per event (status-coloured), `text-sm` body + `text-xs` mono timestamp; append-only feel.

**VerificationLadder** — the trust progression as UI: three steps (ID → Insurance → Fully Verified) with StepIndicator semantics, current-step CTA; appears in professional settings and (read-only compact) on storefronts.

**InvoiceDocument / QuoteDocument** — the shared print/PDF/web document layout: tier-branded letterhead (`getDocumentBranding`), mono money columns, totals block, footer compliance line; identical component renders web token pages, PDF, and email body.

**CatalogueGrid** — masonry (CSS columns), M16 image loads, tap → PostModal (M5) with image carousel + professional attribution + save action.

**AdSlot** — labelled "Sponsored" always; fixed aspect per zone (no CLS); `AdPlaceholder` renders a house ad, never an empty grey box.

**WhatsAppButton** — the canonical WA CTA: WhatsApp glyph + label ("Chat on WhatsApp" full / icon-only compact), secondary-button styling (WhatsApp green reserved for the glyph itself), always `wa.me` via `whatsappLink()` with pre-filled context message.

## 2.6 Dark mode delivery

Semantic tokens (§2.1) make dark mode a *definition*, not a project: theme = `class` strategy on `<html>`, user toggle in settings (System / Light / Dark, default System), persisted per user. Acceptance: every surface chapter's pages render correctly in both themes; charts, badges, skeletons, and document components have explicit dark values; e2e includes a dark-mode smoke pass of the golden paths.

## 2.7 Rollout of this system (sequencing summary — full plan in [§11](11-EXECUTION-ROADMAP.md))

1. Token layer + Tailwind mapping + `next/font` self-hosting (no visual change yet).
2. Primitive migration (Button → Input → Card → Modal → Table …), each PR migrating one primitive and its call sites; remediation-audit fixes (transition-all, radius, violet drift, bg-white inputs) resolve automatically as call sites adopt primitives.
3. Pattern components (ProfessionalCard unification first — it unblocks consolidation Phase 2).
4. Surface-by-surface adoption per chapters 03–07, dark mode verified per surface.
5. CI guards: grep-lint for banned utilities (`transition-all`, literal hex, stray violet), bundle-size check, axe pass.

**Acceptance criteria for the system itself:** token file + Tailwind mapping merged with zero literal-hex remaining in `components/ui` · all 24 primitives implement stated anatomy/states/motion/a11y · Storybook (or a `/dev/kit` route) renders every primitive in both themes for review · motion catalogue constants exported from one module (`lib/motion.ts`) and imported, never re-declared inline.

---

*Previous: [North Star](01-NORTH-STAR.md) · Next: [Public Website](03-SITE-PUBLIC.md) · [README](00-README.md)*
