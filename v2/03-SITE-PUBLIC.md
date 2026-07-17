# 3. Public Website — Page-by-Page Specification

*Every public (unauthenticated) surface: the landing page, search, storefronts, catalogue, SEO pages, pricing, marketing pages, the merch store, legal, and the public token pages. These are the first impressions — the pages that decide whether Maria trusts the platform and whether Keron signs up. All composition uses [02 Design System](02-DESIGN-SYSTEM.md) components; motion references (M1–M16) point to its catalogue.*

**Global public rules:** mobile-first (375px is the design origin) · LCP < 2.5s, CLS < 0.1, first-load JS < 200KB on every page in this chapter · every page has `<title>`, meta description, canonical URL, OpenGraph card · Navbar (§3.1) and Footer on all pages · MobileNavBar (bottom bar) on public pages: Browse · For Pros · Sign up (auth-aware) · analytics events named per page.

---

## 3.1 Navigation shell — **Rebuild (lighter)**

**Navbar** (`components/layout/Navbar.tsx`): warm-white bg with hairline bottom border (no shadow); left: logo (vibrant cyan mark, 32px); centre-left links: **Browse** (`/search`), **Catalogue**, **Pricing**, **For Professionals**; right: theme-aware auth zone — signed-out: "Log in" (ghost) + "Sign up" (primary sm); signed-in: NavSearch icon, avatar menu (role-aware home, settings, sign out). Scroll behaviour: none (no shrink/blur effects — static bar, always visible ≤ 64px tall). Mobile: logo + hamburger → **NavbarDrawer** as right sheet (M6): primary links, role links, WhatsApp Support (WhatsAppButton), theme toggle, legal links. Drawer has focus trap and no duplicate links (the March cleanup is the rule: one link per destination, ever).

**Footer:** 4 columns desktop / accordion mobile (M12): Explore (search, catalogue, categories, pricing) · Professionals (for-professionals, account types, register-your-business, merch) · Company (trust, FAQ, support, feedback) · Legal (privacy, terms, EULA, reviews policy). Bottom row: © Trinovata, WhatsApp CTA, socials. No newsletter box (removed — no backing process).

**Acceptance:** keyboard-traversable in order; drawer traps focus and restores on close; active link state = `text-accent-ink`; zero layout shift from auth-zone hydration (reserve width).

## 3.2 Landing page `/` — **Rebuild**

**Purpose:** route two audiences fast — customers to search, professionals to signup — while making trust tangible. Target: a visitor reaches search or a storefront in one interaction.

**Layout (mobile-first order):**
1. **Hero** — `display-2xl` headline, left-aligned on desktop (centred mobile), two lines max: `Find trusted professionals across Trinidad & Tobago.` Sub-line (`text-xl`, muted): `Verified reviews. Real people. Every trade and service.` Below: the **SearchBar** (lg size) with typeahead live on the landing page itself — the hero's only interactive element. Under it, `text-sm` muted quick-links: the 6 most-searched categories as plain text chips (radius 4). **No hero image, no gradient, no rotating city names** (v1's rotator removed — motion without meaning). *Round 2 (D34):* the **signature living background** ("the Field", [02A §2A.4](02A-DESIGN-R2.md)) may sit behind this hero — fading in only after LCP, poster-first, reduced-motion-safe, kill-switchable; the typography-first rule and all budgets stand unchanged, and if the Field and the budgets ever conflict, the Field loses.
2. **Trust strip** — one hairline-bounded row, 3 facts in mono: professionals listed · verified reviews published · areas covered (server-fetched counts; render nothing if counts are embarrassingly low — threshold 25/50/10 — rather than faking).
3. **Category grid** — 12 parent categories, 2×6 mobile / 3×4 tablet / 4×3 desktop cards: lucide icon (24px, `text-muted` — **not** in a coloured circle), category name, mono professional count. Card = flat, M2 hover. Server-rendered from `getCategoryCounts()` (cached 60min).
4. **How it works** — two short columns (Customers: Search → Compare reviews → Chat on WhatsApp · Professionals: Create your storefront → Get verified → Receive enquiries) as numbered text lists. No icon circles, no 3-column feature grid.
5. **Proof** — 3 real approved reviews (featured pool) as ReviewCards, single row scroll-snap on mobile; render only with ≥3 featured reviews, else omit section entirely.
6. **Professional CTA band** — navy band, white `display-lg`: `Your storefront. Your reviews. Your business, online.` + primary CTA "List your business" → `/for-professionals` + `text-sm` line: `From TTD $200/month · 50% off your first 3 months`.
7. **Ad slot** (home zone, labelled) between 4 and 5 — only when a campaign exists.

**States:** counts loading = mono skeleton pulses; zero-supply category cards render but link into search with honest empty state there. **SEO:** LocalBusiness-agnostic WebSite schema + SearchAction; static hero (RSC, revalidate 1h). **Analytics:** `landing_search_focus`, `landing_category_click{slug}`, `landing_pro_cta_click`. **Acceptance:** LCP element = hero heading (font self-hosted, no swap flash); page JS ≤ 90KB (typeahead lazy-loads on focus); everything above the fold at 375×667 = hero + search + first category row.

## 3.3 Search `/search` (+ `/search/[searchInfo]` shareable URLs) — **Refine structure, Rebuild filters**

**Purpose:** the marketplace's core surface. URL params are the single source of state (`q`, `category`, `parent`, `area`, `rating`, `availability`, `sort`).

**Layout desktop (1024+):** left filter rail (260px, sticky): Category (combobox, parents grouped), Area (region-grouped combobox), Minimum rating (radio: Any / 3+ / 4+ / 5), Availability (checkbox set), active-filter chips with per-chip clear + "Clear all". Right: results header (`{n} professionals` mono + context "in {area}" + sort select: Recommended / Highest rated / Most reviewed) and ProfessionalCard grid (3-col), Load-more + auto-load. Ad slot (search zone) after row 2 — labelled, fixed aspect.

**Layout mobile:** SearchBar pinned under navbar; below it a horizontal chip bar: `Filters (n)` chip opening the **filter Sheet** (M6 — the bottom-sheet replaces v1's desktop-biased panel) + active-filter chips inline; results 1-col.

**Typeahead (M15):** 220ms debounce; groups Professionals (avatar, name, category, mini-rating) / Categories (with parent label) / Areas (constants, no DB call); keyboard cycling; recent searches on empty focus; selecting a professional goes straight to the storefront (`suggestion_click` event).

**Ranking (unchanged, restated for builders):** active listings only; subscribed (active/trialling) first → plan `priority_level` → `average_rating` → `review_count`. Sponsored results are *injected*, capped 3 per category+area, always "Sponsored"-tagged.

**States:** loading = 6 card skeletons (M7) · **zero results** = EmptyState: heading `No professionals found for “{q}” yet`, body `Try a nearby area or a broader category — new professionals join weekly.`, actions: clear-filters (secondary) + "Suggested professionals" rail (the <3-results recommendation query) · error = retry state with WhatsApp support link. Guest soft-gate CTA after the last results row (not modal): `Sign up free to contact professionals` — dismissible, once per session.

**SEO:** dynamic title `“{category} in {area} | TradeLynq”`; canonical collapses filter permutations to the category+area pair; ItemList schema on results. **Analytics:** `search{q,filters,result_count}`, `filter_change`, `profile_click{source:'search',position}`. **Acceptance:** every filter reachable and operable by keyboard; URL back/forward restores exact state; p95 result render < 500ms after param change; no CLS when ads/skeletons resolve.

## 3.4 Professional storefront `/workers/[slug]` → `/professionals/[slug]` — **Rebuild (the flagship page)**

**Purpose:** convert trust into contact. This page carries the platform. (Consolidation Phase 1: `/professionals/[slug]` is the canonical public route; business storefronts render the same template with the business variant.)

**Layout desktop:** two columns — content (8 cols) + sticky action rail (4 cols).
**Content column, in order:**
1. **Identity header** — 96px avatar · name (`display-xl`) · category chip + area list · badges row (ID Verified / Insured / TradeLynq Verified / account-type badge) · StarRating with mono value + count (or "New on TradeLynq") · `text-sm` muted `Responds within {median}h` when data ≥5 responses.
2. **About** — bio (70ch measure), years experience + areas served as labelled facts (mono numerals).
3. **Services & prices** — table-like list: service name, description, mono `TTD $X,XXX` (or "from"); offerings link when they exist. No card-per-service grid.
4. **Portfolio** — masonry, M16 blur-up, tap → Lightbox (M5) with swipe; template-driven variant (before/after pairs for relevant categories).
5. **Reviews** — summary row (big mono average + distribution bars) + ReviewCards, "Load more"; sort recent/highest; seeded-review labelling per component spec.
6. **Business hours** — 7-row table, today highlighted, "Open now" chip (emerald) computed in Port of Spain time.
7. **Location** — static map image (lazy) when coordinates exist + service-area tags.

**Action rail (sticky):** card with: contact state — **unrevealed:** blurred phone/WhatsApp rows + lock icon + primary "Reveal contact info" + `text-xs` `2 free reveals — no charge` (or KYC state); **revealed:** WhatsAppButton (primary position, pre-filled message `Hi {name}, I found you on TradeLynq…`), phone (tap-to-call), website/Instagram links; always: secondary "Request a quote" (EnquiryModal), SaveButton, ShareButton. **Mobile:** rail collapses to a **sticky bottom action bar** (56px): [Reveal contact / WhatsApp] primary + [Request quote] secondary; identity header stacks; sections become in-page anchor tabs (About · Services · Portfolio · Reviews) with M14.

**Gates on actions:** signed-out → login with `?next=`; legal-acceptance modal inline; connection gate 402-style KYC prompt as Sheet explaining exactly why with the verify CTA — never a dead-end error. Full flow in [08 §8.1](08-FLOWS.md).

**States:** skeleton mirrors full layout; suspended/inactive listing → 404-equivalent with search redirect suggestion; zero reviews → "New on TradeLynq" treatment; zero portfolio → section omitted (never an empty grid).

**SEO:** LocalBusiness JSON-LD (aggregateRating only when displayable, areaServed, priceRange), OG image auto-generated (avatar + name + rating on brand card), breadcrumbs schema. **Analytics:** `profile_view{source}`, `reveal_click`, `whatsapp_click`, `enquiry_started/submitted`, `share{channel}`, `save_toggle`. **Acceptance:** LCP (identity header) < 2.5s mid-Android; contact data absent from HTML/API payload until server-verified reveal (privacy is server-side, not CSS blur alone — blur is presentation, redaction is the API); sticky bar never overlaps iOS safe area (`viewport-fit=cover` + safe-area padding); all images `aspect-ratio`-reserved.

## 3.5 Business storefront `/businesses/[slug]` — **Refine → converge**

Same template as §3.4 with the business variant: violet **solid** identity band behind the identity header (the only violet on the platform), "Registered Business ✓" badge, employee-range fact, catalogue posts strip (their showcase), team/offerings sections as data allows, booking entry (`/book`) where availability is configured. Everything else — rail, gates, states, SEO — identical. This page's existence as a separate route ends at consolidation Phase 5; the variant styling survives as an account-type treatment.

## 3.6 Catalogue `/catalogue` — **Refine**

Purpose: visual discovery → storefront traffic. Masonry CatalogueGrid (2-col mobile / 3 / 4), category filter chip bar (horizontal scroll), cursor-paginated auto-load. **Logged-out:** real posts only — the v1 Unsplash sample-images gallery is **removed** (fake supply is anti-trust); if post count < 12, render category grid + CTA instead. PostModal: carousel (swipe, M5), caption, professional attribution card (avatar/name/rating → storefront), SaveButton (auth-gated), report action. States: skeleton masonry; empty per filter = EmptyState with category-clear action. Analytics: `catalogue_view`, `post_open{id}`, `post_to_profile{professional}`. Acceptance: images lazy + compressed (≤200KB each rendered size), no CLS, infinite scroll keyboard-accessible ("Load more" button focusable fallback).

## 3.7 SEO landing pages — **Refine**

`/categories/[slug]` (parent category): intro paragraph (unique, hand-written per parent — 12 files of copy, no lorem), child-category chip list, top professionals grid (rating-ordered), FAQ block (3 category-specific questions, FAQPage schema), CTA band. `/professionals/[category]/[area]`: programmatic (~3,600 combinations): H1 `“{Category} in {Area}”`, count line, ProfessionalCard list server-rendered, nearby-areas links, category cross-links; `noindex` when count = 0 (thin-content protection), ISR revalidate 1h. Acceptance: every indexable page has unique title/description; sitemap generated (next-sitemap) split by type; Search Console verified before launch (also a consolidation-plan prerequisite).

## 3.8 Pricing `/pricing` — **Rebuild**

Order: H1 `Simple pricing. No commissions, ever.` + sub `Customers browse free. Professionals subscribe.` → **account-type selector** (three segmented cards: Student Entrepreneur / Small Business / Registered Business — selecting adjusts registration-fee line and promo note per the account-types strategy) → PricingTierCards (5 tiers, §2.5.2 spec: intro price primary, full struck, differences-only lists, Growth raised) → registration fee + intro offer stated plainly in one sentence under the cards → credits explainer strip (what credits do, bundle prices in mono) → comparison table (all features × tiers, sticky first column, mobile horizontal-scroll container) → FAQ (6 pricing questions, M12) → final CTA band. Annual toggle: monthly/annual segmented control, annual shows mono savings line. Analytics: `pricing_view`, `tier_cta_click{tier,period,account_type}`. Acceptance: numbers rendered exclusively from `lib/constants/pricing.ts` (no copy duplication — a price change is a one-file change); table keyboard-scrollable; schema: Product+Offer per tier.

## 3.9 For Professionals `/for-professionals` — **Rebuild per account-types strategy**

Hero: `Turn your reputation into a business.` + sub + primary "Create your storefront". → **"Three ways to list"** — the account-type cards (requirements, registration fee, promo, badge preview, per-type CTA) with the upgrade arrow Student → Small Business → Registered visualised as a simple labelled path (typography + arrows, no infographic art). → Product proof: 3 annotated storefront screenshots (real, current UI) with one-line captions (storefront / enquiries / invoicing). → Earnings-logic strip: how visibility is earned (reviews → ranking) in 3 numbered sentences. → Pricing summary (compact tier strip → link `/pricing`). → Registration-service cross-sell: two cards — "Register your business yourself (free guide)" → guide page · "We do it for you — Business Launch Bundle" → bundle page. → FAQ (7 questions incl. "Do I need a registered company?" No.) → CTA band + WhatsApp fallback (`Not sure which fits? Chat with us`). `/for-tradespeople` 301s here. Analytics: `pro_landing_view`, `account_type_select{type}`, `signup_start{type}`.

## 3.10 Guides, trust, support — **Refine**

- `/for-customers`, `/customer-guide`, `/homeowner-guide` (**merge**: customer-guide canonical, others 301): how to search, what verification means, how reviews work, safety tips — reading layout (`max-w-4xl`), TOC sidebar ≥ 6 sections.
- `/trust`: the verification ladder explained (VerificationLadder read-only), review-moderation promise, content policy summary, dispute path, "report a concern" CTA. No blobs, no gradient (per remediation).
- `/faq`: grouped accordions (M12), deep-linkable anchors, search-filter input.
- `/support`: WhatsApp primary card + feedback form link + legal contact; hours honesty (part-time team — response expectation stated).
- `/feedback`: existing form refined to primitive components; success = M13.

## 3.11 Merch store `/merch` (+`/store` 301s) — **Refine**

Product grid (flat cards: photo on `--card-subtle`, name, mono price); StoreOrderButton modal per pending-work spec (fields by product type — size/colour for apparel, notes for cards, date/location for photography); payment-method explainer (bank transfer / WiPay link / cash on delivery < TTD $500 — billed after confirmation); success state with order reference + WhatsApp follow-up link. Bundles page `/bundles` lists Launch Bundle + branding kits with the same order modal. Acceptance: order POST validates against product catalogue server-side; confirmation email fires (receipt + admin alert); no dark-mode regressions (explicit item from the March punch list).

## 3.12 Legal `/legal/*` — **Keep, polish**

Reading layout, sticky TOC (scrollspy), `text-base`/1.6 line-height, version + effective date at top in mono, print stylesheet. Acceptance: acceptance-modal links open the same content in a scrollable dialog; every doc reachable from footer; EULA exists (the once-404 page is a permanent regression test).

## 3.13 Public token pages — **Refine to document-grade**

`/q/[token]` (quote), `/i/[token]` + `/invoice/[token]` (invoice), `/portal/[token]` (client portal): render via the shared **InvoiceDocument/QuoteDocument** component — tier-branded letterhead, mono money columns, totals block, compliance footer. Quote adds action bar: Accept (primary, ConfirmDialog + M13 success) / Decline with optional reason / "Discuss on WhatsApp". Invoice adds Acknowledge + payment-instructions block + PDF download. Portal lists the client's documents from that professional. **No auth, no navbar** — a minimal document chrome with TradeLynq footer line (tier-dependent). States: expired/invalid token page with WhatsApp contact; already-responded state shows the response with timestamp. Acceptance: tokens single-purpose and unguessable; responses idempotent (double-tap safe); pages render印-perfectly at 375px (customers open these from WhatsApp).

## 3.14 Auth pages `(auth)/*` — **Refine**

Login / signup / forgot / reset: single card (max-w-md) on warm white, logo top, one-column forms, Google OAuth button (secondary variant with G mark) above the email divider (`or`), inline zod errors, password field with show toggle + strength hint on signup. Role selection `/auth/select-role`: two large choice cards (Customer / Professional) with one-line explanations; choosing Professional reveals the three subtype cards (account-types Phase B); grace-period note (`You can change this within 72 hours`). Success routing per `ROLE_HOME`. Acceptance: full flow keyboard-only; `?next=` preserved through OAuth; error copy human (`That email and password don't match` — never raw codes).

---

*Previous: [Design System](02-DESIGN-SYSTEM.md) · Next: [Customer Portal](04-SITE-CUSTOMER.md) · [README](00-README.md)*
