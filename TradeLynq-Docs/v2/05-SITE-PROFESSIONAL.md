# 5. Professional Workspace — Page-by-Page Specification

*The unified supply-side experience. V2's structural decision: there is **one Professional workspace** — the worker/business split survives only at the database layer until consolidation Phases 4–5; at the experience layer (routes may differ temporarily, components may not) every screen below is specified once and rendered for both stacks with capability flags (`subtype`, `tier`). This chapter implements consolidation Phases 1–2 by specification.*

**Shell:** app layout with 340px navy sidebar (desktop) / bottom tab bar + more-sheet (mobile). Sidebar sections: **Today** (Dashboard) · **Work** (Enquiries, Quotes, Jobs, Bookings, Invoices) · **Clients** (CRM — Studio+ visible, gated-teaser below) · **Storefront** (Profile, Portfolio/Catalogue, Offerings, Reviews) · **Growth** (Analytics, Readiness, Referrals) · **Account** (Subscription, Credits, Integrations, Settings). Items the tier lacks render with a subtle lock glyph → upgrade sheet (amber CTA — the one permitted amber). Sidebar bottom: tier chip + credits balance (mono, live) + WhatsApp support link. Business subtype: header band uses `--domain-business` (its only appearance); everything else identical.

---

## 5.1 Dashboard `/dashboard` — **Rebuild ("the operating desk")**

**Purpose:** answer *what needs me right now?* then *how is the business doing?* — in that order. The v1 stats-first dashboard inverts the priority; V2 fixes it.

**Layout:**
1. **Listing state banner** (only when not `active`): pending review (`Approval usually takes under 24 hours`) / draft (resume-onboarding CTA) / suspended (reason + WhatsAppButton). One Banner max, priority-resolved.
2. **Action queue** — the heart. Card list, priority-ordered, each row = one actionable item with its one-tap action inline: new enquiry (`Reply` → detail with AI-draft affordance) · quote awaiting customer > 48h (`Nudge on WhatsApp`) · accepted job idle > 72h (`Update status`) · invoice overdue (`Send reminder`) · review received (`See review`) · insurance expiring ≤ 30d (`Renew details`). Empty: EmptyState `You're all caught up` + share-storefront action (pre-filled WhatsApp status message with the storefront link). Server-computed, capped 8, "View all" per domain.
3. **Numbers row** — 4 StatCards (M8 count-up, mono): Enquiries this month · Response rate (<48h) · Jobs in progress · Revenue this month (Growth+; Presence shows enquiry-focused set). Trend deltas vs previous month. *No rainbow tiles — flat cards, one accent.*
4. **Profile strength** — ProgressBar (M10) + the single next best action (`Add portfolio photos → 85%`), linking straight to the edit section. Hidden at 100%.
5. **Recent reviews** — last 3 ReviewCards with moderation-status chips; empty → review-request explainer.

**States:** full-page skeleton mirrors sections; brand-new professional (just approved) gets a one-time welcome card: storefront link + share CTA + `Your first enquiry usually follows your first 3 reviews — here's how` (guide link). **Analytics:** `dashboard_view`, `action_queue_click{type}`, `share_storefront{channel}`. **Acceptance:** action queue is server-derived truth (no client-side assembly drift); every queue row's action completes or deep-links in ≤ 2 taps; revenue figures match invoices to the dollar (single KPI source in `lib/utils/kpi.ts`).

## 5.2 Onboarding `/onboarding` — **Rebuild (split-screen live preview)**

**Purpose:** signup → shareable storefront in under 10 minutes, with the storefront made *tangible while typing*. This implements the long-standing live-preview blueprint.

**Structure:** 5 steps, each its own component (the 1,200-line monolith dies), shared state via context + localStorage autosave (`tradelynq_onboarding_v2`), StepIndicator, legal gate on mount. **Desktop:** form left (55%) / **live storefront preview** right (45%, real components at 0.8 scale, updating per keystroke with 300ms debounce; mobile/desktop preview toggle). **Mobile:** preview as peek-sheet (`See your page` pill, M6).

- **Step 1 — Business basics:** name, owner name, category combobox (popular-first, search), service-area multi-select (region-grouped), years experience. Subtype-aware: student shows student-ID FileUpload; registered business shows company-doc upload (Certificate of Incorporation or BIR number + doc).
- **Step 2 — About:** profile photo FileUpload (camera-capture mobile, compression, instant preview in the live storefront — the magic moment), bio textarea 50–500 with count + **`Draft my bio`** AI action (3 options from keywords, Growth-teaser if credits are tier-locked at signup: first draft free for all).
- **Step 3 — Services & prices:** repeatable rows (name, optional mono TTD price, optional description); category-template suggestions as one-tap chips; minimum 1.
- **Step 4 — Proof (optional, skippable):** portfolio uploads (multi, compressed) + seeded reviews entry (name, phone, rating, text) with honesty note `We verify these with your clients before publishing`.
- **Step 5 — Plan & publish:** full storefront preview (100%, both viewports) → account-type-aware price summary (tier cards compact, intro pricing, registration fee line, student promo auto-applied) → legal confirm → **Publish** → Stripe checkout (or WiPay path) → success screen (M13): `Your storefront is ready` + big share-to-WhatsApp action with pre-filled message + `pending review — usually under 24h` note.

**States:** every upload independently retryable; refresh restores from localStorage (dated draft note); abandoning after step 2 triggers the 24h lifecycle nudge ([08 §8.6](08-FLOWS.md)). **Acceptance:** completable one-handed on a 375px phone in <10 min with photos; preview is the *real* storefront component tree (no lookalike drift); zero data loss on any step-back; drop-off analytics per step (`onboarding_step_completed{step,ms}`).

## 5.3 Enquiries `/enquiries` (+ `/[id]`) — **Refine**

**List:** Tabs New (pending) / Active (accepted, in-progress) / Done, mono counts; rows: customer first name, description clamp, source chip (platform/WhatsApp/phone — for manually logged), preferred date mono, waiting-time chip amber past 24h (response SLA made visible). **Detail:** customer block (name, area, contact per preference — revealed by acceptance), full description, preferred date/contact rows; **action bar by state:** pending → Accept (primary) / Decline (ghost → reason Sheet, canned reasons + free text); accepted → `Send quote` (primary → quote composer prefilled) / WhatsAppButton / `Mark completed`; completed → `Request review` (one-tap, sends templated WhatsApp/email ask, disabled-after-once with sent-date). **AI reply drafts** (Studio+, credits): `Draft reply` renders 2 options inline (M4), tap-to-copy or open-in-WhatsApp; credits decremented display live. Structured notes (agreed price mono TTD, timeline, scope) collapsible per existing case-log fields. **Acceptance:** accept/decline idempotent, state machine server-guarded; every action logs to activity; response-rate metric derives from these timestamps.

## 5.4 Quotes `/quotes` (+ composer + `/[id]`) — **Refine (business-stack parity → both)**

List: status Tabs (Draft / Sent / Accepted / Declined / Converted — slate for converted per status law). Composer (from enquiry or standalone): client picker (CRM-backed) or manual fields → line items (description, qty, mono unit, auto totals) → validity date → note → **Preview as customer** (QuoteDocument render) → Send (email + optional WhatsApp share of `/q/[token]` link). Detail: document view + response state + timeline; accepted → `Convert to job` (one tap, carries data). Acceptance: token link works logged-out on 375px; conversion writes both records atomically; documents carry tier letterhead.

## 5.5 Jobs `/jobs` — **Refine**

Pipeline board rendered as **status-tab list** (not kanban — density loses on mobile): Enquiry / Accepted / In progress / Completed / Invoiced tabs, mono counts; rows: customer, service, mono value, source chip, deadline chip when timer set (amber near, red past). Row actions advance the guarded machine one step (`Start job`, `Mark complete`, `Create invoice` prefilled). Add-job Sheet for external work (source required — the analytics gold). Detail Sheet: Timeline of `job_logs` + notes + linked quote/invoice/review chips. Acceptance: illegal transitions impossible in UI *and* API; every change appends a log; completing prompts (not forces) review-request.

## 5.6 Invoices `/invoices` — **Refine**

Status Tabs; Table desktop (number mono, customer, mono total, due date, status Badge, updated) / cards mobile. Compose from job or blank: line items, VAT toggle+rate, due date, notes → preview (InvoiceDocument) → Send (email w/ public link + PDF) or Save draft. Detail: document + status actions (Mark sent/paid, Cancel w/ ConfirmDialog) + reminder history (`Send reminder` respecting cool-down) + `Duplicate`. Growth cap surfaced as progress line (`23 of 30 invoices this month`) with amber at 27+ and upgrade CTA at cap. Recurring (Pro+): schedule list (frequency, next date mono, active Switch) + composer variant. Acceptance: numbering server-side; totals recompute server-side (client math is preview only); paid-state changes fire Enterprise webhooks; PDF = same component as web token page.

## 5.7 Clients (CRM) `/clients` (+ `/[id]`) — **Refine, gate cleanly**

Studio+: searchable contact list (name, area, jobs count mono, lifetime value mono, last activity), auto-synced rows labelled by origin; detail: identity card (tap-to-WhatsApp), tags (chip editor), Timeline (enquiries, quotes, jobs, invoices, notes interleaved), quick actions (`New quote`, `New job`, `Log note`). Below-tier: teaser page — real screenshot, one-paragraph value, upgrade CTA (amber); **never** an empty shell. Acceptance: sync trigger keeps list true without manual entry; timeline paginates; deleting a contact soft-hides (history preserved).

## 5.8 Storefront management — **Refine**

- **Profile `/profile`:** exact public render with an edit rail — every section shows `Edit` pencil → section editor (`/profile/edit/[section]`; existing sectioned PATCH). Header: listing status, `View public page`, `Share` (WhatsApp status pre-fill), storefront QR download (print-for-van; small delight, real utility).
- **Portfolio:** grid manager — upload (compressed), reorder (drag desktop / arrows mobile), delete w/ confirm; plan-limit meter (mono `18/25`).
- **Offerings `/offerings`:** CRUD list mirroring public render; publish Switch per offering.
- **Reviews `/reviews`** *(new consolidated page)*: all reviews with moderation state, flag action, request-review composer (pick completed job → templated ask), review-density nudge (`3 more approved reviews unlock your rating display` when < 3).
- **Availability `/settings/availability`:** weekly hours grid (mobile-friendly steppers), blocked dates DatePicker list; feeds booking + `Open now`.

## 5.9 Growth surfaces — **Refine/Build**

- **Analytics `/analytics`** *(Growth+; Presence sees teaser with real own-numbers preview — profile views only)*: cards + simple line/bar charts (profile views, search appearances, enquiry sources donut, response time trend, review trend). Charts follow dataviz tokens (accent + slate only, mono axes). Time range 30/90/365.
- **Readiness `/readiness`:** launch checklist (photo, bio quality, 3+ services, portfolio ≥ 4, ID verified, first review) with per-item deep links; completion = M13 once.
- **Referrals `/referrals`** *(new page for existing API)*: personal link + WhatsApp share, referred list (name, status, credit state), terms line (`You both get one month free when they activate`).

## 5.10 Account surfaces — **Refine**

- **Subscription `/subscription`:** current-plan card (tier, mono price, renewal date, payment method) + PricingTierCards for change (Stripe portal for payment/cancel) + billing history table (mono) + grace-state banners (past-due day counter honest). Student promo state shows free-months countdown.
- **Credits `/tools/credits`:** balance hero (mono, large) + usage meter vs monthly allowance + ledger table (date, action, mono delta, balance) + bundle cards (buy → checkout/WhatsApp) + `What uses credits?` explainer accordion. Cyan CTAs (the violet drift here is dead per remediation).
- **Integrations `/settings/integrations`** *(Enterprise; teaser below)*: webhook list (URL, events, status dot, last delivery), create Sheet (URL, event multi-select, secret shown once), per-hook `Send test` + delivery log Sheet (status codes mono), auto-disable banner after 5 failures with re-enable.
- **ID verification `/settings/id-verification`:** VerificationLadder + document slots + statuses; insurance section (provider, policy mono, expiry with countdown chip, cert upload).
- **Settings `/settings`:** profile basics, notification preferences (per-event email/WhatsApp toggles — the matrix from [09 §9.6](09-BACKEND-PLATFORM.md)), appearance (theme), role/grace card, sign out.

## 5.11 Consolidation execution notes (Phases 1–2 embodied)

1. Every component this chapter names is built **once** in `components/professional/` (new namespace); `(worker)` and `business/` routes both render them. No new component lands in `components/workers/` or `components/business/`.
2. Copy audit: zero user-facing "worker"; "business" survives only in Registered-Business subtype labels.
3. Route duplicates (`/business/dashboard/jobs` vs `/jobs` etc.) both render the shared screens during transition; internal links point at the worker-group routes; the business group becomes thin re-exports awaiting Phase 5 redirects.
4. Admin sees one professional, [06](06-ADMIN-CONSOLE.md) §6.3 depends on this chapter's unified vocabulary.
5. Phase 4–5 (DB merge, 301s) remain **blocked** on the documented prerequisites (staging, rollback script, counsel, Search Console baseline) — restated so no builder "helpfully" jumps ahead.

---

*Previous: [Customer Portal](04-SITE-CUSTOMER.md) · Next: [Admin Console](06-ADMIN-CONSOLE.md) · [README](00-README.md)*
