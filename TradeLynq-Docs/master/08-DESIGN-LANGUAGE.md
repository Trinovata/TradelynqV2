# 8. Design Language

*The visual and interaction identity of TradeLynq: the tokens, the rules, the reasoning behind them, and the state of implementation. `DESIGN.md` at the repo root is the working source of truth for builders; this chapter explains the system to every reader and records where reality currently deviates. The V2 [Design System spec](../v2/02-DESIGN-SYSTEM.md) extends — does not replace — these foundations.*

---

## 8.1 Aesthetic direction

**Editorial-functional.** Information-forward with a warm, trustworthy feel — a trusted local directory, not a generic SaaS template. Typography and whitespace do the work; decoration is intentional and sparse. Caribbean-rooted without clichés.

**The V2 governing directive (Gregg, 16 July 2026):** *very clean, very minimal, efficient — more professional, more personal, less "AI-developed" feeling. When in doubt, remove.* This tightens, rather than replaces, the v1 direction: fewer components used consistently, ornament cut, performance treated as a design constraint.

## 8.2 Typography

| Role | Face | Usage |
|---|---|---|
| Display / hero | **Satoshi 900** | Page heroes (clamp 40–60px), major headings, wordmark |
| Body / UI | **Satoshi 400/500** | All copy, labels, navigation, buttons |
| **All numerals** | **JetBrains Mono 400/500** + `tabular-nums` | Prices, ratings, credits, stats, invoice amounts, table values |

The mono-for-data choice is a deliberate, documented risk: no competitor in the category does it; it signals precision and keeps money columns aligned. The single-brand-font system (Satoshi) keeps loads fast and the identity unified.

Type scale: `display-2xl` (clamp 40–60px/900) → `display-xl` 48 → `display-lg` 36 → `display-md` 30 → `display-sm` 24 → `text-xl` 20 → base 16 (body minimum) → `text-sm` 14 → `text-xs` 12 (absolute minimum).

## 8.3 Colour

Restraint is the strategy: **one interactive accent**, meaning attached to every colour.

| Token | Hex | Meaning |
|---|---|---|
| `brand-navy` | `#1B2637` | Headings, sidebar surfaces — never button fills |
| `brand-cyan` | `#00BDD6` | **The only interactive accent** — links, primary CTAs, active states |
| `brand-amber` | `#F59F0A` | Warnings, pending badges, and **upgrade-signal CTAs only** |
| `brand-warm-white` | `#F8F7F4` | Page background (deliberately not pure white) |
| White / Slate 50 | `#FFFFFF` / `#F8FAFC` | Cards, modals / inputs, alternate surfaces |
| Slate 200/500/700 | — | Borders / secondary text / body text |
| Emerald | `#10B981` | **Verified & success only** |
| Violet | `#7C3AED` | **Business-domain identity only** (business hero/dashboard header); everywhere else it is an anti-pattern |
| Error / Info | `#EF4444` / `#3B82F6` | Destructive, informational |

Hard rules: never hardcode hex (Tailwind tokens only); cyan text on white fails WCAG at small sizes — darkened variant for text; dark mode **redesigns surfaces rather than inverting** (navy → `#0D1520`, cards → `#1B2637`, text `#E0E0E0` never pure white, cyan desaturated to `#00A8BF`).

## 8.4 Space, shape, elevation

- **8px base unit**; comfortable density on the marketplace, tighter in dashboards. Scale: 2/4/8/16/24/32/48/64.
- **Radius hierarchy** — tags 4px · buttons/inputs 8px · cards/modals 12px · large panels 16px · avatars/pills full. Never the same radius on nested elements (inner = outer − gap).
- Layout: 12-column grid, 24px gutter; breakpoints 375/768/1024/1440; content `max-w-6xl` (single-column reading `max-w-4xl`); 340px desktop sidebar via `--desktop-sidebar-offset`.

## 8.5 Motion

**Intentional only** — every animation communicates a state change or spatial relationship; nothing is decorative. Critical in a market with mixed connection quality.

| Class | Duration | Use |
|---|---|---|
| micro | 50–100ms | Hover colour, focus rings |
| short | 150–250ms | Dropdowns, tooltips |
| medium | 250–400ms | Modals, drawers, page transitions |
| long | 400–700ms | Skeleton → content, complex reveals |

Rules: enter with `ease-out`, exit with `ease-in`, move with `ease-in-out`; animate **only `transform` and `opacity`** (never width/height/top/left); never `transition: all`; always honour `prefers-reduced-motion`. The V2 spec builds the full micro-animation catalogue on these physics ([V2 §02](../v2/02-DESIGN-SYSTEM.md)).

## 8.6 Anti-patterns (never ship)

Purple/violet/indigo gradients · icon-in-coloured-circle decoration · the 3-column icon+title+blurb feature grid · centred headings everywhere · uniform border-radius · blobs, floating circles, wavy dividers · generic hero copy ("Unlock the power of…") · gradient primary buttons. These are the exact signatures of "AI-developed" design the V2 directive exists to eliminate.

## 8.7 Component inventory (current)

- **Primitives (`components/ui/`):** Button (CVA variants), Input, Card, Avatar, Badge, Modal, Select, Tabs, Tooltip, Toast, Spinner, Skeleton, StarRating, Sidebar, HardLink.
- **Shared marketplace:** SearchBar (typeahead), WorkerCard/ProfessionalCard, ReviewCard, EnquiryModal, ReviewModal, LegalAcceptanceModal, SaveButton, ShareButton, PricingCard, AddressAutocomplete, ad components (RotatingAdBanner, AdPlaceholder), BookingSlotPicker.
- **Domain sets:** worker (StorefrontEditor, onboarding steps), business (DashboardTabs, JobsShell, InvoicesShell, KPICards, modals), catalogue (GlidingGallery, CatalogueShell, MasonryGrid, PostModal), chatbot (ChatWidget family), layout (Navbar, NavbarDrawer, MobileNavBar, Footer, SplashScreen).

The worker/business duplication in this inventory is a known consolidation target; V2 defines the single component set.

## 8.8 Governance and state of implementation

Design decisions are **logged with dates and rationale** in `DESIGN.md`'s decisions table (13 entries to date — e.g. amber codified as upgrade-only, violet restricted to the business domain, emerald reserved for verified/success). New rules enter the system by appending to that log, not by tribal knowledge.

A March 2026 remediation audit quantified drift and its fixes (`docs/plans/2026-03-19-design-system-remediation.md`): 48 `transition-all` occurrences, ~30 stray violets, ~40 radius misuses, ~28 `bg-white` inputs, gradient/blob anti-patterns — with exact per-file replacement rules. Partially executed; the remainder folds into the V2 overhaul rather than being chased piecemeal.

**Dark mode** is the largest known gap: a platform audit (June 2026) found most components unstyled for dark; the chosen fix is **semantic tokens** (`bg-card`, `text-foreground`) rather than per-file `dark:` classes — specified in [V2 §02](../v2/02-DESIGN-SYSTEM.md).

---

*Previous: [API Surface](07-API-SURFACE.md) · Next: [Operations](09-OPERATIONS.md) · [Index](00-INDEX.md)*
