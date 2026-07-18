# 4. Customer Portal — Page-by-Page Specification

*The authenticated customer experience (technical role `homeowner`): home, enquiries, jobs & invoices received, saved professionals, settings, KYC. The V2 thesis for this surface: the customer portal is a **task tracker, not a destination** — customers come to check "what's happening with my requests?" and leave. Fewer panels, clearer state, faster answers.*

**Shell:** authenticated layout with the standard Navbar (avatar menu carries portal links); no persistent sidebar for customers (their surface is small — a sidebar would be furniture). Mobile: bottom tab bar (Home · Enquiries · Saved · Account) replacing the public MobileNavBar when signed in as customer.

---

## 4.1 Home `/home` — **Rebuild**

**Purpose:** answer three questions in one glance: *what's moving on my requests? who should I hire next? what needs me?* The v1 dense dashboard (stats row, tips, quick links, area card, two rails, ad slot, 30s auto-refresh) is cut to a task-first page.

**Layout (single column, max-w-4xl):**
1. **Greeting row** — `Good morning, {firstName}` (`display-lg`, Port of Spain time-aware) + `text-sm` muted date. No stats row (counts without action are furniture).
2. **Needs-attention strip** (renders only when non-empty, priority-ordered, max 3 Banners): review awaiting (`Your job with {name} is complete — leave a review` + primary action) · KYC state (`Verify your identity to keep contacting professionals` when 0 free reveals left, or rejected-resubmit) · quote received (`{name} sent you a quote — view and respond`).
3. **Active enquiries** — card list (not table) of open enquiries: professional avatar + name, one-line description truncation, Badge status, `text-xs` mono relative time, chevron → detail. Empty: EmptyState `No active requests` / `Find a professional` → search. Show max 5 + "View all".
4. **Saved professionals** — horizontal scroll-snap row of compact ProfessionalCards (or section omitted when empty).
5. **Recommended** — "Top rated near {area}" rail (3 cards) when area is set; otherwise top-rated platform-wide. One rail, not two.

**Removed from v1:** hiring-tips panel, quick-links panel, area context card, ad placeholder (no ads inside the signed-in portal — decision logged), 30-second auto-refresh (replaced by revalidate-on-focus; polling a mostly-static page wastes mobile data).

**States:** skeletons per section (M7); brand-new customer (nothing anywhere) → single welcoming EmptyState hero: `Find your first professional` + search bar inline + category chips. **Analytics:** `home_view`, `attention_action{type}`, `home_profile_click`. **Acceptance:** page answers "anything new?" without scrolling on 375px (greeting + attention + first enquiry visible); zero data fetched for sections that render empty.

## 4.2 Enquiries `/home/enquiries` (+ detail `/[id]`) — **Refine**

**List:** Tabs (M14): Active (pending/accepted/in progress) · Completed · All, with mono counts. Rows: professional identity, description (2-line clamp), Badge, preferred date (mono), relative updated time; sort newest-updated. Mobile = same cards; desktop may widen to comfortable list (no table — this is conversational data). Empty per tab (`Nothing completed yet — reviews you leave will appear here` etc.).

**Detail `/home/enquiries/[id]`:**
1. Header: professional card (avatar, name, category, → storefront) + status Badge + created/preferred dates (mono).
2. **Status timeline** (Timeline component): submitted → accepted/declined(with reason displayed verbatim) → in progress → completed; each step timestamped; declined shows `Find similar professionals` action (category+area search link).
3. Description block (their own words, full).
4. **Quote panel** — when the professional sent a quote: embedded QuoteDocument summary (line items, mono total) + Accept / Decline / Discuss on WhatsApp (same logic as token page; responds in place, M9 on status).
5. **Action zone by state:** pending → `Cancel request` (ghost, ConfirmDialog); accepted/in-progress → WhatsAppButton (`Chat with {name}`); completed → primary `Leave a review` (ReviewModal: StarRating input + testimonial textarea 20–2000 + `photo` optional upload; success M13 + `Reviews are published after a quick check by our team`); review already submitted → status of that review (pending/approved) displayed honestly.

**States:** loading skeleton mirrors layout; 404/not-yours → friendly redirect to list. **Analytics:** `enquiry_detail_view`, `quote_response{accepted|declined}`, `review_started/submitted`, `enquiry_cancelled`. **Acceptance:** review CTA appears *only* when status = completed and no review exists (server-verified); quote actions idempotent; WhatsApp deep link carries enquiry context text.

## 4.3 Jobs & invoices received `/jobs`, `/invoices` — **Refine, merge presentation**

Both are read-side views of professional-issued records. Single pattern: Tabs by status, Table (desktop) / cards (mobile) with mono money columns, row → detail sheet (invoice: embedded InvoiceDocument + `Download PDF` + acknowledge action mirroring `/i/[token]`; job: status timeline + linked invoice chip). Empty states explain what these are (`When a professional logs a job for you, it appears here`). Acceptance: totals always `TTD $X,XXX` mono; acknowledging updates the professional's view (webhook/event per [09](09-BACKEND-PLATFORM.md)); no edit affordances anywhere (read-side).

## 4.4 Saved `/saved` — **Keep, polish**

ProfessionalCard grid of saved professionals; remove = SaveButton toggle with `useOptimistic` (M9 on heart), undo Toast. Empty: `Save professionals as you browse to compare them later` + search CTA. Acceptance: unsave-then-undo restores order; list paginates past 24.

## 4.5 KYC verification `/settings/verify` — **Refine (highest-stakes form on the customer side)**

**Structure:** intro block states exactly why (`You've used your 2 free contact reveals. A one-time identity check keeps TradeLynq safe for everyone.`) + what's needed + review-time expectation (`usually within 1 business day`). Then a **3-step StepIndicator flow** (single page, sections reveal in order): ① documents — two FileUpload slots (primary ID: national ID/passport/permit · secondary: utility bill/bank statement/second ID) with format guidance and client-side compression; ② selfie — camera-capture-preferred upload with framing tips; ③ details — DOB (18+ validated with human error copy), verified address, phone. Submit → ConfirmDialog summarising what's sent → success screen (M13) with status card.

**Status states rendered on return visits:** submitted (pending card + WhatsApp support link) · verified (emerald card, `Unlimited contact reveals unlocked`) · rejected (reason displayed + resubmit flow re-opened with prior fields kept where safe). **Acceptance:** files land in `kyc-documents/{userId}/…` only; status transitions server-forced (client can never claim verified); every upload restartable after failure without losing the other slots; the entire flow completable on a phone camera in < 4 minutes.

## 4.6 Settings `/settings` (+ `/settings/role`) — **Refine**

Sections as flat cards: Profile (name, phone with OTP verify chip, area combobox, contact preference) · Appearance (theme System/Light/Dark) · Role (grace-period card: days remaining mono, changes-left mono, RoleSwitcher with ConfirmDialog listing consequences; hidden entirely after grace expiry with explainer line) · Legal (accepted docs + versions, links) · Account (sign out; `Delete account` → support-contact flow until DSAR automation ships — states the truth). Acceptance: every change optimistic with Toast + server confirm; role switch blocked with active enquiries (server rule surfaced as human copy).

## 4.7 Cross-cutting customer rules

- **Trust language:** the portal always says why a gate exists (reveals, KYC, legal) in one sentence with the action adjacent — no bare error codes anywhere.
- **WhatsApp continuity:** every accepted-work touchpoint offers the WhatsApp deep link with context pre-filled; the portal is the record, WhatsApp is the conversation.
- **No ads, no upsells** in the customer portal — customers are never monetised, and the surface must feel like it.
- **Dark mode** complete via tokens; **a11y**: the portal is form-heavy — every input labelled, every state change announced (`aria-live` on status morphs), focus returned after modals.

---

*Previous: [Public Website](03-SITE-PUBLIC.md) · Next: [Professional Workspace](05-SITE-PROFESSIONAL.md) · [README](00-README.md)*
