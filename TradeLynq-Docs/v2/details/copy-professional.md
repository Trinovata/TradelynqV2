# Detail — Professional Workspace Copy Deck

*Every user-facing string in the Professional workspace, screen by screen: sidebar and tab labels, the dashboard action queue (each queue type with its action verb), onboarding's five steps (labels, helpers, validation), enquiries with canned decline reasons and the review-ask templates, quotes, jobs, invoices, CRM, storefront management, the verification ladder, growth surfaces, subscription (the crossover "Registered rate", its T-30/T-7 notices, and the Pioneer card-collection sequence), credits, and integrations. This is the copy layer for [05 Professional Workspace](../05-SITE-PROFESSIONAL.md); the logic it renders lives in [08 Flows](../08-FLOWS.md). Where code today and the V2 chapter disagree, both are documented and the gap is flagged.*

## 1. How to use this deck

1. **Scope.** This file is copy only — exact words, per screen, with the affordance they attach to. Layout, component choice, and state machines are in [05](../05-SITE-PROFESSIONAL.md) and [08](../08-FLOWS.md). The customer-side counterpart is `copy-customer.md`; shared public strings are in `copy-public.md`.
2. **Vocabulary law.** User-facing copy says **Customer** and **Professional**. Technical role names (`worker`, `business`, `homeowner`, `admin`) appear only in this deck's notes, never in a string a user reads. Never: "gig worker", "service provider", "tradesperson", "contractor", "vendor", "seamless", "unlock the power".
3. **Currency law.** Always `TTD $X,XXX` via `formatTTD()`. Numerals render in mono (JetBrains Mono, tabular-nums). Never a bare number for money, never USD in UI.
4. **Language.** Commonwealth / T&T English: colour, organisation, enquiry, catalogue, recognise, licence (noun) / license (verb), favour, cancelled.
5. **Status → colour law** (fixed; cited per table): pending = amber · active/accepted = accent · completed/verified/paid = emerald · declined/cancelled/overdue = red · draft/neutral/converted = slate. Amber is permitted only on warnings, waiting-time, and upgrade CTAs.
6. **Error-code copy.** Every failure string below maps to a code from [09 §9.1](../09-BACKEND-PLATFORM.md): `UNAUTHENTICATED`, `FORBIDDEN_ROLE`, `TIER_UPGRADE_REQUIRED`, `LEGAL_ACCEPTANCE_REQUIRED`, `KYC_REQUIRED`, `INVALID_INPUT`, `NOT_FOUND`, `CONFLICT_STATE`, `DUPLICATE`, `RATE_LIMITED`, `INSUFFICIENT_CREDITS`, `INTERNAL`.
7. **Motion refs.** M-IDs are the catalogue in [02 §2.4](../02-DESIGN-SYSTEM.md): M4 inline options reveal, M6 peek-sheet, M8 count-up, M10 progress bar, M13 success/milestone.
8. **Placeholders.** `{name}`, `{first_name}`, `{tier}`, `{price}`, `{date}`, `{n}`, `{service}` are runtime substitutions — never shipped literally. Curly-brace tokens never leak into UI.

## 2. Shell — sidebar, tabs, chrome

**Desktop 340px sidebar / mobile bottom tab bar + more-sheet.** Section headers are labels, not links.

| Group header | Item label | Route | Icon (lucide) | Notes |
|---|---|---|---|---|
| Today | Dashboard | `/dashboard` | `layout-dashboard` | Bottom-tab primary |
| Work | Enquiries | `/enquiries` | `inbox` | Bottom-tab; shows unread count |
| Work | Quotes | `/quotes` | `file-text` | |
| Work | Jobs | `/jobs` | `briefcase` | Bottom-tab |
| Work | Bookings | `/bookings` | `calendar` | |
| Work | Invoices | `/invoices` | `receipt` | |
| Clients | Clients | `/clients` | `users` | Studio+; below-tier renders lock glyph → teaser (§9) |
| Storefront | Profile | `/profile` | `store` | |
| Storefront | Portfolio | `/portfolio` | `image` | |
| Storefront | Offerings | `/offerings` | `list` | |
| Storefront | Reviews | `/reviews` | `star` | |
| Growth | Analytics | `/analytics` | `bar-chart-3` | Growth+; Presence sees own-numbers teaser |
| Growth | Readiness | `/readiness` | `check-circle` | |
| Growth | Referrals | `/referrals` | `gift` | |
| Account | Subscription | `/subscription` | `credit-card` | |
| Account | Credits | `/tools/credits` | `zap` | |
| Account | Integrations | `/settings/integrations` | `plug` | Enterprise; below-tier teaser |
| Account | Settings | `/settings` | `settings` | |

**Mobile "More" sheet trigger:** `More`. **Bottom tab labels** (4 max): `Home` · `Enquiries` · `Jobs` · `More`. (Bottom-tab labels are shorter than sidebar labels by design; both name the same route.)

**Sidebar footer:**
- Tier chip: `{Tier}` (e.g. `Growth`) — slate chip; on Pioneer accounts append a second chip `Pioneer` (accent).
- Credits balance: `{n} credits` (mono, live-updating). Unlimited tiers: `Unlimited credits`.
- Support link: `Chat with support` → opens WhatsApp (wa.me deep link). Sub-label: `We usually reply within the hour.`

**Locked item (tier lacks feature):** row shows a small `lock` glyph; tap opens the upgrade sheet (the one sanctioned amber CTA):
- Title: `{Feature} is on {Tier} and up`
- Body: `Upgrade to {Tier} to use {feature}. Your storefront, enquiries and history stay exactly as they are.`
- Primary (amber): `See plans`
- Secondary (ghost): `Not now`

**Business subtype only:** the header band uses `--domain-business`; the workspace label reads `{Company name}` in place of the personal name. No other string changes between subtypes.

## 3. Dashboard `/dashboard`

### 3.1 Listing-state banner (one at a time, priority-resolved)

| State (`listing_status`) | Banner colour | Copy | Action |
|---|---|---|---|
| `pending_review` | amber | **Your storefront is with our team.** Approval usually takes under 24 hours. We'll message you on WhatsApp the moment you're live. | (none) |
| `draft` | slate | **You're almost there.** Finish your storefront to go live — it takes about 3 minutes. | `Resume setup` → `/onboarding` |
| `suspended` (payment) | red | **Your storefront is paused.** We couldn't process your last payment, so you're hidden from search. Update your payment to go back live. | `Fix payment` → `/subscription` · `Chat with support` |
| `suspended` (admin) | red | **Your storefront is paused.** {reason}. Message support and we'll sort it out with you. | `Chat with support` |
| `active` | — | (no banner) | — |

### 3.2 One-time welcome card (first load after approval, M13)

- Eyebrow: `You're live`
- Heading: `Your storefront is ready to share.`
- Body: `Customers can now find and contact you. The fastest way to your first enquiry is to share your page and gather a few reviews.`
- Primary (accent): `Share on WhatsApp` (pre-fills the status message in §3.6)
- Secondary (ghost): `View my storefront` → `/profile`
- Footer line: `Your first enquiry usually follows your first 3 reviews — here's how.` → guide link.
- Dismiss: `Got it` (card never returns once dismissed).

### 3.3 Action queue — row copy by type (each with its one action verb)

Heading: `Needs you now`. Server-computed, priority-ordered, capped at 8, `View all` per domain. Each row states the fact, then a single inline action.

| Queue type | Row copy | Action verb (button) | Deep link |
|---|---|---|---|
| New enquiry | **New enquiry from {first_name}** · {service clamp} · {relative_time} | `Reply` | `/enquiries/{id}` (AI-draft affordance inside) |
| Enquiry unanswered > 24h | **{first_name} is still waiting** · sent {relative_time} · answer within 48h to protect your response rate | `Reply` | `/enquiries/{id}` |
| Quote awaiting customer > 48h | **{first_name} hasn't opened your quote** · sent {relative_time} · {mono TTD total} | `Nudge on WhatsApp` | opens wa.me with §5.5 nudge text |
| Accepted job idle > 72h | **{service} for {first_name} hasn't moved** · accepted {relative_time} | `Update status` | `/jobs/{id}` |
| Job completed, no review asked | **{service} for {first_name} is done** · ask for a review while it's fresh | `Request review` | one-tap ask (§5.6) |
| Invoice overdue | **Invoice {number} is overdue** · {first_name} · {mono TTD total} · due {date} | `Send reminder` | `/invoices/{id}` (respects cool-down) |
| Review received | **{first_name} left you a {rating}★ review** | `See review` | `/reviews` |
| Insurance expiring ≤ 30d | **Your insurance expires in {n} days** · keep your Insured badge | `Renew details` | `/settings/id-verification` |
| Verification incomplete (post-approval nudge) | **Add your ID to earn the Verified badge** · verified professionals get more enquiries | `Verify now` | `/settings/id-verification` |

**Row microcopy rules:** relative time reads `2 hours ago`, `yesterday`, `3 days ago`. Waiting-time chips past 24h are amber. Money is mono TTD. One verb per row; no secondary buttons in the queue.

### 3.4 All-caught-up (empty queue)

- Illustration slot: none (whitespace, per anti-slop rule 2).
- Heading: `You're all caught up.`
- Body: `No enquiries, quotes or invoices need you right now. Good time to share your storefront and bring in more work.`
- Primary (accent): `Share on WhatsApp`
- Secondary (ghost): `View my storefront`

### 3.5 Numbers row — stat-card labels

Four StatCards, M8 count-up, mono values, trend delta vs previous month. Growth+ sees the revenue set; Presence sees the enquiry-focused set.

| Card | Label | Sub-label | Trend format | Availability |
|---|---|---|---|---|
| 1 | `Enquiries this month` | `vs last month` | `+{n}` / `−{n}` / `No change` | All |
| 2 | `Response rate` | `replied within 48h` | `{pct}%` with `↑`/`↓` | All |
| 3 | `Jobs in progress` | `active right now` | `{n}` | Growth+ |
| 4 (Growth+) | `Revenue this month` | `paid invoices` | mono `TTD $X,XXX` | Growth+ |
| 4 (Presence) | `Profile views` | `last 30 days` | `+{n}` / `−{n}` | Presence |

Delta colour: up = emerald, down = red, flat = slate. Never a rainbow of tiles — flat cards, one accent. Zero-state per card: `—` with sub-label `No data yet`.

### 3.6 Profile strength + recent reviews

**Profile strength** (ProgressBar M10; hidden at 100%):
- Label: `Profile strength`
- Value: `{pct}%` (mono)
- Next best action, one only, links to the exact editor: `Add portfolio photos → 85%` · `Write your bio → 70%` · `Add your first service → 60%` · `Verify your ID → 90%`.

**Recent reviews** (last 3 ReviewCards with moderation chips):
- Section heading: `Recent reviews`
- Moderation chips: `Live` (emerald) · `In review` (amber) · `Not approved` (red).
- Empty: heading `No reviews yet.` · body `Ask a happy customer for a review — it's the single biggest thing that brings in enquiries.` · action (accent) `Request a review` → `/reviews`.

**Share-storefront pre-filled WhatsApp status (used by every "Share on WhatsApp" here):**
> `I'm on TradeLynq! Book me or see my work, reviews and prices here: {storefront_url}`

**Analytics events (reference):** `dashboard_view`, `action_queue_click{type}`, `share_storefront{channel}`.

## 4. Onboarding `/onboarding` — five steps

Shared: StepIndicator reads `Step {n} of 5`. Legal gate on mount (see §4.0). Autosave note (top-right, after first edit): `Saved` → fades; on restore: `We saved your progress from {date}.` Back button: `Back`. Forward button label is per-step (below). Live-preview toggle (desktop): `Desktop` / `Mobile`. Mobile peek-sheet pill (M6): `See your page`.

### 4.0 Legal gate (modal on mount)

- Heading: `Before you start`
- Body: `To set up a storefront you'll need to accept our Terms of Service, Professional Agreement and Privacy Policy.`
- Checkbox: `I've read and accept the Terms, Professional Agreement and Privacy Policy.`
- Primary (accent, disabled until checked): `Agree and continue`
- Links open each doc in a sheet. Error (`LEGAL_ACCEPTANCE_REQUIRED`): `Please accept the terms to continue.`

### 4.1 Step 1 — Business basics

Forward button: `Continue`.

| Field | Label | Helper | Validation message |
|---|---|---|---|
| Business/trading name | `Business name` | `What customers will see. Use your trading name if you have one.` | Required: `Add the name customers will know you by.` · Max 80: `Keep this under 80 characters.` |
| Owner name | `Your name` | `The person behind the business. Shown as the contact.` | Required: `Add your name.` |
| Category | `What do you do?` | `Pick the closest match — you can add more services later.` | Required: `Choose a category so customers can find you.` |
| Service areas | `Where do you work?` | `Select every area you'll travel to.` | Required (≥1): `Choose at least one area.` |
| Years experience | `Years of experience` | `Optional. Builds trust with new customers.` | Numeric, 0–70: `Enter a number between 0 and 70.` |

**Subtype-aware add-ons (Step 1):**
- Student track — upload: `Student ID or proof of enrolment` · helper `We verify students by hand before your page goes live. This keeps the student rate honest.` · note `Under 18? We'll also need a parent or guardian to confirm consent before approval.`
- Registered Business track — upload: `Certificate of Incorporation (or your BIR number)` · helper `We check this against the Companies Registry before granting your Registered badge.` · field `BIR number` (optional if certificate uploaded).

Combobox empty search: `No categories match "{query}". Try a broader word.`

### 4.2 Step 2 — About

Forward button: `Continue`.

| Field | Label | Helper | Validation |
|---|---|---|---|
| Profile photo | `Profile photo` | `A clear photo of you or your logo. This is the first thing customers see.` | Type: `Use a JPG, PNG or WebP.` · Size: `Photos must be under 10 MB.` · Upload fail: `That didn't upload. Check your connection and try again.` |
| Bio | `Tell customers about your work` | `50–500 characters. What you do, who you help, why you're good at it.` | Min 50: `Add a little more — at least 50 characters.` · Max 500: `Keep it under 500 characters.` |

- Character counter: `{n}/500` (mono); turns amber at 480, red at 500.
- **AI bio action** button (accent): `Draft my bio`. Helper under button: `We'll write three options from a few keywords. First draft is free.`
  - Keyword prompt sheet: heading `A few words about your work` · placeholder-as-label field `Keywords` helper `e.g. plumber, 10 years, Chaguanas, emergency callouts` · button `Generate 3 options`.
  - Result affordance (M4, three cards): each card `Use this` (accent) / `Regenerate` (ghost). Footer: `You can edit any option after choosing.`
  - Below-tier / out of credits after the free first draft: `Your free draft is used. More drafts cost {n} credits each on Studio and up.` → `See plans`.

### 4.3 Step 3 — Services & prices

Forward button: `Continue`. Minimum one service.

- Section intro: `Add what you offer. Prices are optional — you can quote per job instead.`
- **Template-suggestion chips intro:** `Popular in {category} — tap to add:` followed by one-tap chips seeded from the category template (e.g. Beauty: `Wash & Set`, `Box Braids`, `Full Colour`; Trades: `General Plumbing Repair`, `Electrical Installation`, `Painting (per room)`). Tapping a chip pre-fills a row with the suggested name and price range.

| Row field | Label | Helper | Validation |
|---|---|---|---|
| Service name | `Service` | — | Required per row: `Name this service.` · Max 60: `Keep the name under 60 characters.` |
| Price | `Price (optional)` | `Leave blank to quote per job.` | Mono TTD; numeric ≥ 0: `Enter a price, or leave it blank.` |
| Description | `Details (optional)` | `What's included, how long it takes.` | Max 200: `Keep details under 200 characters.` |

- Add-row button: `Add another service`.
- Remove-row: `Remove` (with inline undo toast `Service removed.` `Undo`).
- Zero-services block on Continue: `Add at least one service to continue.`

### 4.4 Step 4 — Proof (optional, skippable)

Forward button: `Continue`. Skip link: `Skip for now`.

- Portfolio uploads label: `Show your work` · helper `Add up to {limit} photos of finished jobs. You can reorder these later.` · per-file retry copy: `{filename} didn't upload — retry` (`Retry`).
- **Seeded reviews entry** heading: `Add reviews from past customers`
  - Helper: `Worked with someone before TradeLynq? Add them here and we'll invite them to confirm their review.`
  - Fields per row: `Customer name` · `WhatsApp or phone` · `Rating` (1–5 stars) · `What they'd say` (max 300).
  - **Honesty note (fixed):** `We verify these with your customers before publishing. Only confirmed reviews appear on your page.`
  - Validation: phone format `Enter a valid phone number.` · rating required `Choose a star rating.`

### 4.5 Step 5 — Plan & publish

- Section heading: `Choose your plan and go live`
- Full preview toggle: `Preview my storefront` (100%, both viewports).

**Price summary (account-type aware).** Tier cards compact; the price line reflects the crossover model and any promo. Copy per account type:

| Account type | Price-summary copy |
|---|---|
| Pioneer cohort (any subtype) | **3 months free.** You've got full {Tier} access at no charge for 3 months. A one-time registration fee of `TTD $200` applies today. We'll ask for a payment method before your free months end — no charge until then. |
| Student (Pioneer or standard) | **Student rate.** Registration is `TTD $100` (half price). Your first 6 months of Presence are free. |
| Sole trader (standard, post-Pioneer) | `{Tier}` at `TTD ${price}/month`. One-time registration fee `TTD $200`. Your rate holds for your first 6 months. |
| Registered Business | `{Tier}` at `TTD ${price}` + `TTD $100/month` Registered rate — locked lower, permanently. One-time registration fee `TTD $200`. |

- Registration-fee line (always shown): `Registration fee (one-time): TTD $200` (students: `TTD $100`).
- Legal confirm checkbox: `I confirm the details above are accurate and accept the plan terms.`
- Publish button (accent): `Publish my storefront`.
- Payment step handoff: `Continue to payment` → Stripe checkout (or WiPay path label `Pay with WiPay`).

**Pioneer enrolment confirmation** (shown before payment when a Pioneer slot is claimed):
- Heading: `You're in the Pioneer Programme.`
- Body: `You're Pioneer #{n} of 180 — one of the first professionals on TradeLynq. That means 3 months of {Tier} completely free. The one-time registration fee still applies today.`
- Fine print: `Pioneer slots are limited to 3 per category and close on 7 January 2027. Your free months don't start your regular billing — we'll always tell you before anything changes.`

**Success screen (M13):**
- Heading: `Your storefront is ready.`
- Body: `You're set up. Your page is now with our team for a quick review — usually under 24 hours. We'll WhatsApp you the moment you're live.`
- Primary (accent, large): `Share on WhatsApp` (pre-fills: `I just launched my TradeLynq storefront! See my work, reviews and prices: {storefront_url}`)
- Secondary (ghost): `Go to my dashboard`
- Footer: `Pending review — usually under 24 hours.`

**Abandonment (server-side, not on screen):** if abandoned after step 2 for 24h → WhatsApp nudge (per [08 §8.6](../08-FLOWS.md)): `Your storefront is 60% ready — finish in 3 minutes: {resume_url}`.

## 5. Enquiries `/enquiries` (+ `/[id]`)

### 5.1 List

- Tabs: `New` (pending) · `Active` (accepted / in progress) · `Done`. Mono counts in each tab.
- Row: `{first_name}` · description clamp · source chip · `{preferred_date}` (mono).
- Source chips: `Platform` (slate) · `WhatsApp` (slate) · `Phone` (slate) — only shown on manually logged enquiries.
- Waiting-time chip: `{n}h waiting` — amber past 24h.
- Empty per tab: New → `No new enquiries.` `Share your storefront to bring in more work.` · Active → `Nothing in progress.` · Done → `No completed enquiries yet.`

### 5.2 Detail — action bar by state

| State | Buttons (in order) |
|---|---|
| `pending` | `Accept` (accent, primary) · `Decline` (ghost → reason sheet, §5.3) |
| `accepted` | `Send quote` (accent) · `Message on WhatsApp` (ghost) · `Mark completed` (ghost) |
| `in_progress` | `Message on WhatsApp` · `Mark completed` (accent) |
| `completed` | `Request review` (accent, one-tap; disabled-after-once, §5.6) |
| `declined` | (read-only) chip `Declined` (red) + reason line |

- Contact-reveal note on acceptance: `Contact details are now shared. {first_name} can reach you, and you can reach them.`
- Structured case-log (collapsible): section header `Job notes`; fields `Agreed price` (mono TTD), `Timeline`, `Scope`; save toast `Notes saved.`

### 5.3 Accept / decline sheets

**Accept confirmation (inline, optimistic):** toast `Enquiry accepted. {first_name} has been notified.` No blocking dialog — accept is one tap.

**Decline sheet:**
- Heading: `Decline this enquiry?`
- Body: `We'll let {first_name} know politely and suggest other professionals. Choose a reason — it helps us and stays private to you.`
- **Canned reasons (radio; ~6 + free text):**
  1. `I'm fully booked for those dates`
  2. `This is outside my service area`
  3. `This isn't something I offer`
  4. `The budget doesn't fit this job`
  5. `I can't take on new work right now`
  6. `I need more detail before I can help`
  7. `Something else` → reveals free-text `Add a reason (optional)` (max 500).
- Primary (red): `Decline enquiry`
- Secondary (ghost): `Keep it`
- Post-decline toast: `Enquiry declined. {first_name} has been notified.`
- Customer-facing decline message (reference, sent ⬦/📱): `Thanks for your enquiry. {Professional} isn't able to take this one on — here are other professionals who can help: {search_url}`

### 5.4 AI reply drafts (Studio+, credits)

- Affordance button (in detail, accent-outline): `Draft reply` · sub-label `Costs 2 credits`.
- Loading: `Writing two options…` (skeleton, M4).
- Result: two option cards; per card `Copy` and `Open in WhatsApp`.
- Live credit line under results: `{n} credits left this cycle.`
- Below Studio: button locked → `AI reply drafts are on Studio and up.` → `See plans`.
- Out of credits (`INSUFFICIENT_CREDITS`, 402): opens the credits sheet (§14.2).
- Generation failure (`INTERNAL`): `Couldn't write a draft right now. Try again in a moment.`

### 5.5 Quote-nudge (from dashboard queue / quote detail)

WhatsApp pre-fill (manual, never auto-sent):
> `Hi {first_name}, just checking you got the quote I sent for {service} — happy to answer any questions. You can view it here: {quote_url}`

### 5.6 Request review — one-tap + the templated ask

- Button: `Request review` (accent). After sending: disabled, relabelled `Review requested {date}`.
- Confirmation toast: `Review request sent to {first_name}.`
- Re-tap guard (`CONFLICT_STATE`): `You already asked {first_name} for a review on {date}.`

**Templated WhatsApp review ask (professional-approved, sent once):**
> `Hi {first_name}, it was a pleasure working with you on {service}. If you have a moment, a short review would mean a lot — it helps other customers find me. You can leave one here: {review_url}. Thank you! — {Professional}`

**Templated email review ask:**
- Subject: `How did {Professional} do?`
- Preheader: `Leave a quick review of your {service}.`
- Body: `Hi {first_name}, thanks for choosing {Professional} for {service}. Would you take a minute to share how it went? Your review helps other customers in Trinidad and Tobago find trusted professionals.`
- Button: `Leave a review`
- Footer: `You're receiving this because you recently completed a job with {Professional} on TradeLynq.`

> Note: code today (`app/api/cron/job-completion/route.ts`) ships the email subject `How did {businessName} do? Leave a quick review`. V2 splits subject and preheader and switches to Professional-name vocabulary — see Flags.

## 6. Quotes `/quotes` (+ composer + `/[id]`)

### 6.1 List and statuses

- Tabs: `Draft` · `Sent` · `Accepted` · `Declined` · `Converted`.
- Status badge colours: Draft = slate · Sent = accent · Accepted = emerald · Declined = red · Expired = red · Converted = slate.
- Row: `{first_name}` · `{mono TTD total}` · `{status}` · `{updated relative_time}`.
- Empty: `No quotes yet.` `Turn an enquiry into a quote in a couple of taps.`

### 6.2 Composer

- Title (new): `New quote`.
- Client picker label: `Customer` · CRM-backed placeholder `Search your contacts or add new` · manual fields fallback `Customer name`, `WhatsApp or email`.
- Line items: column headers `Description` · `Qty` · `Unit price` (mono TTD) · `Total` (mono, auto). Add-line: `Add line item`. Remove: `Remove`.
- Auto totals: `Subtotal` · `Total` (mono TTD). Helper: `Totals are confirmed on our side when you send.`
- Validity date: `Valid until` · helper `After this date the quote expires automatically.`
- Note field: `Note to customer (optional)` · max 500.
- Preview button: `Preview as customer` (renders QuoteDocument).
- Send button (accent): `Send quote`. WhatsApp share option: `Also share on WhatsApp`.
- Validation: no line items `Add at least one line item.` · zero total `A quote can't be TTD $0 — add a price.` · missing customer `Choose or add a customer.`
- Send success (M13-lite): `Quote sent to {first_name}.`

### 6.3 Detail

- Response states: `Awaiting response` (accent) · `Accepted {date}` (emerald) · `Declined {date}` (red) · `Expired {date}` (red).
- Accepted → primary button `Convert to job`. Confirm toast: `Job created from this quote.`
- Revise (sent quotes are immutable): `Revise` → `We'll copy this into a new draft. The customer keeps the original link until you send the new one.` · button `Create revised draft`.
- Token-page (customer, logged-out) idempotent re-response note (reference): `You already accepted this quote on {date}.`

## 7. Jobs `/jobs`

### 7.1 Pipeline tabs and rows

- Tabs (status-tab list, not kanban): `Enquiry` · `Accepted` · `In progress` · `Completed` · `Invoiced`. Mono counts.
- Row: `{first_name}` · `{service}` · `{mono TTD value}` · source chip.
- Deadline chip (when timer set): `Due {date}` — amber when near, red when past. Past-due label: `Overdue`.
- Empty per tab: e.g. In progress → `No jobs in progress.` · Completed → `No completed jobs yet.`

### 7.2 Row actions + transition confirmations

Each action advances the guarded machine one step ([08 §8.4](../08-FLOWS.md)).

| From → To | Button | Confirmation / toast |
|---|---|---|
| accepted → in_progress | `Start job` | Toast: `Job started. We'll track it from here.` If a timer is set: `Started. Due {date}.` |
| in_progress → completed | `Mark complete` | ConfirmDialog: `Mark this job complete? We'll offer to ask {first_name} for a review.` · confirm `Mark complete` · toast `Job completed.` then review prompt (not forced): `Ask {first_name} for a review?` `Request review` / `Not now` |
| completed → invoiced | `Create invoice` | Opens invoice composer prefilled; toast on send `Invoice {number} sent.` |
| any → back one step | `Move back` | ConfirmDialog: `Move this job back to {state}? The timeline keeps a record.` |

- Add external job Sheet: title `Add a job`; source field (required) `Where did this job come from?` options `Word of mouth` · `Instagram` · `WhatsApp` · `Repeat customer` · `Walk-in` · `Other`. Validation: `Tell us where this job came from — it sharpens your analytics.`
- Illegal transition guard (`CONFLICT_STATE`): `That step isn't available from here. Refresh to see the latest status.`

### 7.3 Detail sheet

- Timeline heading: `Job history`. Entries read `{event} · {actor} · {relative_time}` (e.g. `Started · you · yesterday`).
- Linked chips: `Quote {number}` · `Invoice {number}` · `Review` — tap to open.
- Notes: `Add a note` · saved toast `Note added.`

## 8. Invoices `/invoices`

### 8.1 List and compose

- Tabs: `All` · `Draft` · `Sent` · `Paid` · `Overdue`.
- Table headers (desktop): `Number` (mono) · `Customer` · `Total` (mono TTD) · `Due` · `Status` · `Updated`. Cards on mobile.
- Status badges: Draft = slate · Sent = accent · Viewed = accent · Paid = emerald · Overdue = red · Cancelled = red.
- Compose title: `New invoice`. Fields: line items (as §6.2), `Add VAT` toggle + `VAT rate (%)`, `Due date`, `Notes (optional)`.
- Preview: `Preview invoice` (InvoiceDocument). Send: `Send invoice` · Save: `Save as draft`.
- Send success: `Invoice {number} sent to {first_name}.`

### 8.2 Growth cap warnings (30/month)

Cap is enforced server-side for Growth (`maxInvoicesPerMonth: 30`).

| Situation | Copy | Placement |
|---|---|---|
| Under cap | `{n} of 30 invoices this month` (mono) | Progress line above the table |
| At 27–29 (amber) | `{n} of 30 invoices this month — you're close to your limit.` `See plans` | Amber progress line + inline CTA |
| At cap (30) — creation blocked (`TIER_UPGRADE_REQUIRED`, 403) | **You've reached 30 invoices this month.** Upgrade to Studio for unlimited invoicing — your existing invoices aren't affected. | Blocking sheet on `New invoice` |
| At-cap sheet buttons | Primary (amber) `Upgrade to Studio` · ghost `Wait until next month` | — |

> Code today returns `Invoice limit reached (30/month). Upgrade your tier for more.` V2 replaces this with the customer-safe copy above — see Flags.

### 8.3 Detail — status actions and reminders

- Buttons: `Mark as sent` · `Mark as paid` (accent) · `Send reminder` · `Duplicate` · `Cancel` (ghost, red on confirm).
- Mark paid confirm: `Mark invoice {number} as paid? This updates your revenue figures.` · toast `Invoice {number} marked paid.`
- Cancel ConfirmDialog: `Cancel invoice {number}? The customer will see it's no longer due. This can't be undone.` · confirm `Cancel invoice`.
- **Reminder cool-down** (max 3, 3 days apart):
  - Available: `Send reminder` · sub `{first_name} was last reminded {date}.`
  - Within cool-down (`RATE_LIMITED`): `You reminded {first_name} on {date}. You can send another reminder on {date}.`
  - At max: `You've sent the maximum 3 reminders for this invoice.`
- Reminder history line: `Reminder {n} of 3 sent {date}.`

**Overdue reminder message (reference, ✉ customer):**
- Subject: `A reminder about invoice {number}`
- Body: `Hi {first_name}, this is a friendly reminder that invoice {number} for {service} — {mono TTD total} — was due on {date}. You can view it here: {invoice_url}. Thank you.`

### 8.4 Recurring (Pro+)

- Section heading: `Recurring invoices`.
- Row: `{customer}` · `{frequency}` · `Next: {date}` (mono) · active `Switch`.
- Frequency labels: `Weekly` · `Fortnightly` · `Monthly` · `Quarterly`.
- Switch toggle labels: on `Active` (emerald) · off `Paused` (slate).
- Composer variant title: `New recurring invoice`. Field `Repeat every` + `Starting {date}` + `Send automatically` toggle (`Send automatically` / `Save as draft each time`).
- Below Pro (locked): `Recurring invoices are on Pro and up.` → `See plans`.

## 9. Clients (CRM) `/clients` (+ `/[id]`)

### 9.1 Studio+ list and detail

- Search placeholder: `Search contacts by name or area`.
- Columns: `Name` · `Area` · `Jobs` (mono) · `Lifetime value` (mono TTD) · `Last activity`.
- Origin labels on auto-synced rows: `From enquiry` · `From quote` · `Added by you`.
- Empty (tier present, no contacts yet): `No contacts yet.` `Contacts are added automatically when customers enquire.`
- Detail identity card: tap-to-WhatsApp button `Message on WhatsApp`. Tags: `Add tag` (chip editor) · placeholder `e.g. repeat, VIP, slow payer`.
- Timeline heading: `Everything with {first_name}`. Interleaves enquiries, quotes, jobs, invoices, notes.
- Quick actions: `New quote` · `New job` · `Log note`.
- Delete: `Remove contact` → ConfirmDialog `Remove {name}? Their job and invoice history stays on your account.` (soft-hide).

### 9.2 Below-tier teaser (never an empty shell)

- Heading: `Keep every customer in one place.`
- Body: `Clients is your CRM — contacts, tags, job history and lifetime value, updated automatically as customers enquire. It's on Studio and up.`
- Visual: a real (non-interactive) screenshot of the contact list.
- Primary (amber): `Upgrade to Studio`
- Secondary (ghost): `See all plans`

## 10. Storefront management

### 10.1 Profile `/profile`

- Header: listing-status chip · `View public page` · `Share` (WhatsApp status pre-fill) · `Download QR` (sub: `Print it for your van or shopfront.`).
- Each section edit affordance: `Edit` (pencil) → section editor `/profile/edit/{section}`.
- Section editor save: `Save changes` · toast `Profile updated.` · discard `Discard`.
- Optimistic-save note on slow network: `Saving…` → `Saved`.

### 10.2 Portfolio `/portfolio`

- Heading: `Portfolio`.
- Upload button: `Add photos`. Limit meter (mono): `{n}/{limit}` (e.g. `18/25`); at limit `You've reached your photo limit for {Tier}.` → `See plans`.
- Reorder hint: desktop `Drag to reorder` · mobile arrow buttons `Move up` / `Move down`.
- Delete: `Delete` → ConfirmDialog `Delete this photo? This can't be undone.`
- Empty: `No photos yet.` `Add photos of finished work — they're the fastest way to win trust.`

### 10.3 Offerings `/offerings`

- Heading: `Offerings`.
- Add: `Add an offering`. Per row: `Publish` Switch (on `Published` emerald / off `Hidden` slate).
- Edit/delete: `Edit` · `Delete` (ConfirmDialog `Delete this offering?`).
- Empty: `No offerings yet.` `List what you offer so customers know exactly what they can book.`

### 10.4 Reviews `/reviews`

- Heading: `Reviews`.
- Moderation chips: `Live` (emerald) · `In review` (amber) · `Not approved` (red).
- Flag action: `Flag this review` → sheet (dispute, reason required): heading `Tell us what's wrong` · field `What's inaccurate about this review?` (required, max 500) · note `The review stays visible while we look into it. We'll contact the customer within 3 business days.` · button (accent) `Submit for review`. Post: `Thanks — we're on it. We'll message you with the outcome.`
- One-dispute guard (`CONFLICT_STATE`): `You've already disputed this review. We'll follow up with the outcome.`
- Request-review composer: `Ask for a review` → `Pick a completed job` (list) → templated ask (§5.6). Empty jobs: `Complete a job first, then you can ask for a review.`
- **Review-density nudge** (< 3 approved): `{n} more approved reviews unlock your rating display.` (When 0: `Your first 3 approved reviews turn on your star rating.`)

### 10.5 Availability `/settings/availability`

- Heading: `Availability`.
- Weekly grid: day rows with `Open` / `Closed` toggle and steppers `From` / `To`.
- Blocked dates: `Add a blocked date` (DatePicker) · list rows `{date} — unavailable` with `Remove`.
- Feeds line: `This sets your bookable hours and your "Open now" status.`
- Save: `Save availability` · toast `Availability updated.`

## 11. Verification ladder `/settings/id-verification`

VerificationLadder rungs with explainers. Code statuses today: `pending_review` → `id_verified`; insurance tracked by `insurance_verified_at`; rejection sets `rejected` with a free-text reason.

### 11.1 Ladder rungs and explainers

| Rung | Label | Explainer | State copy |
|---|---|---|---|
| 1 | `ID verified` | `Upload a government ID and a selfie. We confirm it's really you — this earns your Verified badge and more enquiries.` | Not started: `Start ID verification`. Submitted: `In review — usually under 24 hours.` Verified: `Verified {date}` (emerald). Rejected: see §11.3. |
| 2 | `Insured` | `Add your insurance certificate so customers know you're covered. Optional, but it stands out.` | Not added: `Add insurance`. Verified: `Insured until {date}`. Expiring: `Expires in {n} days` (amber). |
| 3 | `Phone verified` | `Confirm your phone number so customers can reach you directly.` | `Verify phone` / `Verified` (emerald). |
| 4 | `Fully verified` | `ID + insurance + verified phone + 3 approved reviews. The top trust signal on TradeLynq.` | Auto-computed; on completion: milestone (M13) `You're fully verified.` |

### 11.2 Document slots (ID)

- `ID front` (required) · helper `A clear photo of the front. All four corners visible.`
- `ID back` (optional) · helper `Only if your ID has a back.`
- `Selfie` (required) · helper `A photo of your face, in good light, holding your ID.`
- Upload validation (from code): type `Use JPG, PNG, WebP, HEIC or PDF.` · size `Each file must be under 10 MB.` · mismatch `That file doesn't look like the format it claims. Try another photo.` · fail `Upload failed. Check your connection and try again.`
- Submit: `Submit for verification` · post-submit: `Submitted. We'll message you when it's reviewed.`

### 11.3 Insurance section

- Fields: `Insurance provider` · `Policy number` (mono) · `Expiry date` (countdown chip) · `Upload certificate`.
- Countdown chip: `Expires in {n} days` (amber ≤ 30, red ≤ 7).
- Save: `Save insurance details.`

### 11.4 Rejection — canned reasons (~6 + free text)

Shown to the professional when verification is rejected (⬦✉📱, resubmit path retains safe fields):

- Banner (red): `We couldn't verify your ID. Here's why — fix it and resubmit.`
- **Canned reasons:**
  1. `The photo is too blurry to read`
  2. `The document is cropped — we need all four corners`
  3. `The name doesn't match your profile name`
  4. `This document type isn't one we accept`
  5. `The selfie doesn't clearly match the ID`
  6. `The document has expired`
  7. `Something else` → free text (admin-entered).
- Resubmit CTA: `Upload again`.

> Code today stores a free-text rejection `reason` only; V2 introduces the canned set above (admin picks one, optional free text). See Flags.

## 12. Growth surfaces

### 12.1 Analytics `/analytics` (Growth+; Presence teaser)

- Time range control: `30 days` · `90 days` · `365 days`.
- Card labels: `Profile views` · `Search appearances` · `Enquiry sources` (donut) · `Response time` (trend) · `Review trend`.
- Enquiry-source legend: `Search` · `Category` · `Direct link` · `Shared`.
- Empty (new account): `Not enough data yet.` `Check back after your first week live.`
- Presence teaser: `See where your enquiries come from.` `Full analytics — search appearances, response time, review trends — are on Growth and up.` (Presence still sees its real profile-views number above the teaser.) → `Upgrade to Growth`.

### 12.2 Readiness `/readiness`

- Heading: `Launch readiness`.
- Checklist items (each with deep link + `Done`/`To do` chip):
  - `Add a profile photo` → `/profile/edit/photo`
  - `Write a bio of at least 50 characters` → `/profile/edit/bio`
  - `List at least 3 services` → `/offerings`
  - `Add 4 or more portfolio photos` → `/portfolio`
  - `Verify your ID` → `/settings/id-verification`
  - `Get your first review` → `/reviews`
- Completion (M13, once): `You're fully set up. Nice work.`

### 12.3 Referrals `/referrals`

- Heading: `Refer a professional`.
- Personal link label: `Your referral link` (mono) · `Copy link` · `Share on WhatsApp`.
- Referred list columns: `Name` · `Status` · `Credit`.
- Status labels: `Invited` (slate) · `Signed up` (accent) · `Active` (emerald).
- Terms line: `You both get one month free when they activate.`
- Empty: `No referrals yet.` `Share your link with another professional — you both benefit.`

## 13. Subscription `/subscription`

### 13.1 Current plan and billing

- Current-plan card: `{Tier}` · `TTD ${price}/month` (mono) · `Renews {date}` · `Paid with {method}`.
- Change plan: `Change plan` → PricingTierCards. Payment/cancel: `Manage payment` / `Cancel plan` (Stripe portal).
- Billing history table: `Date` · `Description` · `Amount` (mono TTD) · `Status`.
- Cancellation confirm copy (leave-the-door-open): `Cancel your plan? Your storefront data stays for 90 days and your reviews are kept permanently. You can come back any time.` · confirm `Cancel plan` · stay `Keep my plan`.

### 13.2 The Registered rate (crossover model)

The account premium is presented as **the Registered rate — locked lower, permanently**. Never the word "surcharge".

**Registered Business card:**
- Line: `Registered rate: {Tier} + TTD $100/month` (mono).
- Sub: `Locked lower, permanently. Your Registered badge, ads eligibility and multi-listing come with it.`

**Sole trader (unregistered) card:**
- During first 6 paid months: `You're on the {Tier} rate: TTD ${price}/month for your first 6 months.`
- Explainer: `Registering your business locks in the lower long-run rate — {Tier} + TTD $100/month — and unlocks your Registered badge.` → `Get registered` → [15 Registration Service](../15-REGISTRATION-SERVICE.md).

### 13.3 Crossover notices (T-30, T-7)

Sent as the sole trader approaches the end of the 6-paid-month window (Pioneer free months do **not** advance this clock).

**T-30 (⬦✉ + in-app banner, amber):**
- Heading: `Your rate changes in 30 days.`
- Body: `You've been on the {Tier} rate for almost 6 months. From {date}, unregistered accounts move to {Tier} + TTD $150/month. Register your business to lock the Registered rate — {Tier} + TTD $100/month — permanently, and it stays lower for good.`
- Primary: `Get registered`
- Secondary: `See the difference`

**T-7 (⬦✉ + banner, amber):**
- Heading: `7 days left at your current rate.`
- Body: `On {date}, your {Tier} plan becomes TTD ${new_price}/month (TTD ${base} + TTD $150). Registered businesses stay at TTD ${registered_price}/month, locked. There's still time to register.`
- Primary: `Get registered`
- Secondary: `Remind me later`

> Worked Growth example baked into copy: months 1–6 = `TTD $700`; month 7+ unregistered = `TTD $850`; Registered = `TTD $800` locked. Internal USD anchor (~US$15 / ~US$22 at 6.80) is never shown in UI.

### 13.4 Pioneer card-collection (month 2.5 sequence)

Pioneers get 3 months free; a payment method is collected during month 3 with a soft landing (no charge until the free period ends).

**T-14 (⬦✉ + in-app card):**
- Heading: `Your free Pioneer months end on {date}.`
- Body: `Add a payment method now so nothing interrupts your storefront. You won't be charged until {date} — this just keeps you live.`
- Primary (accent): `Add payment method`
- Secondary (ghost): `Remind me later`

**T-3 (⬦✉ + in-app card, amber):**
- Heading: `3 days of free Pioneer access left.`
- Body: `Add a card by {date} to keep your storefront live and your enquiries coming. Your first payment is {date} at TTD ${price}/month.`
- Primary (accent): `Add payment method`

**On card added:** toast `Payment method saved. You're set — no charge until {date}.`

### 13.5 Grace-state banners (past-due)

Honest day-counter, per [08 §8.7](../08-FLOWS.md):

| Day | Banner (amber → red) | Copy |
|---|---|---|
| 3 | amber | `We couldn't take this month's payment. We'll try again — or you can pay now.` `Pay now` |
| 7 | red | `Your storefront is now paused and hidden from search. Pay now to go back live immediately.` `Pay now` |
| 10 | red | `Final notice: your plan will be cancelled in 4 days. Pay now to keep everything.` `Pay now` |
| 14 | red | `Your plan has been cancelled. Your data is kept for 90 days — reactivate any time.` `Reactivate` |

Recovery toast (any point): `Payment received. Your storefront is live again.`

### 13.6 Intro / standing offer note

Post-Pioneer standing offer: `New professionals: 50% off your first 3 months.` (This is the standing offer that replaces Pioneer once the cohort closes; it is not shown to Pioneer accounts.)

> Contradiction to resolve at build: `lib/constants/pricing.ts` still encodes the intro offer as the primary path (`INTRO_DISCOUNT_PERCENT = 50`, `INTRO_DISCOUNT_MONTHS = 3`) and has **no** Pioneer, account-premium, or crossover fields. V2 makes Pioneer (3 months free) the launch-cohort path and the crossover the pricing spine. See Flags.

## 14. Credits `/tools/credits`

### 14.1 Page copy

- Balance hero (mono, large): `{n}` with label `credits available`. Unlimited: `Unlimited` with sub `Your {Tier} plan includes unlimited AI credits.`
- Usage meter: `{used} of {allowance} used this cycle` (mono) · resets `Resets {date}`.
- Ledger table: `Date` · `Action` · `Change` (mono `+{n}` / `−{n}`) · `Balance` (mono).
- Ledger action labels: `Monthly allowance` · `Bundle purchase` · `AI reply draft` · `Invoice draft` · `WhatsApp query` · `Social content` · `Bulk broadcast`.
- Bundle cards (buy → checkout / WhatsApp): `100 credits — TTD $150` · `300 credits — TTD $400` · `1,000 credits — TTD $1,000`. Button `Buy` · sub `Bundle credits never expire for 12 months.`
- **"What uses credits?" accordion:**
  - `AI reply draft — 2 credits`
  - `Invoice draft — 1 credit`
  - `WhatsApp AI query — 5 credits`
  - `Social content — 3 credits`
  - `Bulk broadcast — 1 credit per 10 recipients`
  - Footer: `Workflow actions — quotes, jobs, invoices — are always free.`

### 14.2 Insufficient-credits sheet (`INSUFFICIENT_CREDITS`, 402)

Triggered when an AI action can't be paid for:
- Heading: `You're out of credits for this cycle.`
- Body: `You have {n} credits left and this needs {required}. Top up with a bundle, or wait until your allowance resets on {date}.`
- Primary (accent): `Buy credits`
- Secondary (ghost): `Maybe later`
- Bundle chips inline: `100 · TTD $150` · `300 · TTD $400` · `1,000 · TTD $1,000`.
- Never a silent failure — this sheet always appears when a deduction is refused.

### 14.3 Below-tier (Presence, 0 allowance)

- `AI tools run on credits, included from Growth and up.` `See plans`.

## 15. Integrations `/settings/integrations` (Enterprise; teaser below)

### 15.1 Enterprise view

- Heading: `Webhooks`.
- Webhook list columns: `URL` · `Events` · `Status` (dot: emerald live / red disabled) · `Last delivery`.
- Create Sheet: title `Add a webhook`. Fields: `Endpoint URL` (helper `We'll POST signed events here.`) · `Events` (multi-select: `Invoice paid` · `Job completed` · `Quote accepted` · `Enquiry received`) · `Signing secret` shown once with copy `Copy your signing secret now — we won't show it again.`
- Per-hook actions: `Send test` · `View delivery log`. Test toast: `Test event sent.`
- Delivery log Sheet: rows `{event} · {status_code} (mono) · {timestamp}`.
- Auto-disable banner (after 5 failures, red): `This webhook was turned off after 5 failed deliveries. Fix the endpoint and re-enable it.` · `Re-enable`.
- Validation: bad URL `Enter a valid HTTPS URL.` · no events `Choose at least one event.`

### 15.2 Below-Enterprise teaser

- Heading: `Connect TradeLynq to your systems.`
- Body: `Webhooks push signed events — invoice paid, job completed — to your own tools in real time. They're part of Enterprise.`
- Primary (amber): `See Enterprise`

## 16. Cross-cutting patterns

### 16.1 Toasts (standard verbs)

Success toasts are terse and past-tense: `Saved.` `Sent.` `Updated.` `Removed.` `Copied.` `Done.` Each with an `Undo` where reversible (5s). Never stack more than one; never a toast for a navigation.

### 16.2 Generic error strings by code

| Code | User string |
|---|---|
| `UNAUTHENTICATED` | `Please sign in again to continue.` |
| `FORBIDDEN_ROLE` | `This area is for professionals.` |
| `TIER_UPGRADE_REQUIRED` | `That's on a higher plan.` `See plans` |
| `LEGAL_ACCEPTANCE_REQUIRED` | `Please accept the latest terms to continue.` |
| `KYC_REQUIRED` | `We need to verify your identity first.` |
| `INVALID_INPUT` | `Something's not right in the form — check the highlighted fields.` |
| `NOT_FOUND` | `We couldn't find that.` |
| `CONFLICT_STATE` | `That's already been done, or the status changed. Refresh to see the latest.` |
| `DUPLICATE` | `That already exists.` |
| `RATE_LIMITED` | `You're going a bit fast. Try again in a moment.` |
| `INSUFFICIENT_CREDITS` | `You're out of credits for this cycle.` (opens §14.2) |
| `INTERNAL` | `Something went wrong on our end. Try again, and message support if it keeps happening.` |

### 16.3 Loading and empty defaults

Every data surface ships a skeleton (never a spinner) and a written empty state with one action. Default empty for an un-named list: `Nothing here yet.` with the most relevant action. No layout shift on load.

---

*Renders: [05 Professional Workspace](../05-SITE-PROFESSIONAL.md) · Logic: [08 Flows](../08-FLOWS.md) · Pricing decisions: [12 §D28–D31, D48–D50](../12-DECISIONS-AND-OPEN-QUESTIONS.md) · Registration: [15](../15-REGISTRATION-SERVICE.md) · Sibling: `copy-customer.md`, `copy-public.md`.*
