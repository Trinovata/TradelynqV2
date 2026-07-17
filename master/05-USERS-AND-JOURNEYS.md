# 5. Users & Journeys

*Who uses TradeLynq and exactly what happens when they do. Five personas grounded in the account-type strategy, followed by the end-to-end journeys as they exist in the product today — including the gates, notifications, and state changes at each step. The V2 plan refines these journeys; this chapter records the current truth.*

---

## 5.1 Personas

### Maria — the customer
Mid-30s, Maraval, works full-time, needs a plumber this week and a photographer for her daughter's christening next month. Lives on WhatsApp. Will not create an account just to browse; will create one the moment she wants to contact someone worth contacting. Trusts a stranger only if she can see reviews from real people and some proof of identity.

### Keron — the sole trader (core supply persona)
Early 30s, electrician in Arima, seven years' experience, all work from word of mouth and a WhatsApp status. No website, no company registration. Can afford TTD $200–400/month *if* it visibly brings work. Suspicious of tech that wastes his time; convinced by a storefront he can share ("this is my page") and by enquiries arriving in WhatsApp.

### Amara — the student entrepreneur
19, does nails and lashes after class in Chaguanas. Instagram-native, price-sensitive, no formal anything. The TTD $100 registration and six free months on Presence are the difference between joining and staying on Instagram. She is the future pipeline: today's student is next year's sole trader and, eventually, a registered business.

### Devon — the registered business
Runs an incorporated AC installation firm in San Fernando, four staff. Needs invoicing that looks professional, a jobs pipeline his team can follow, quotes customers can accept from their phone, and a "Registered Business ✓" badge that separates him from informal competitors. Evaluates the platform in ROI terms; Studio/Pro pricing is fine if the tools replace his spreadsheet-and-WhatsApp chaos.

### The operator — Trinovata admin
Wears every hat: approves listings within the promised 24 hours, reviews KYC and ID documents, moderates reviews, verifies company registrations, handles disputes over WhatsApp, fulfils merch orders, and records manual payments. Success = short queues, defensible decisions (audit-logged), and tools that make each review a 2-minute job rather than a 15-minute investigation.

## 5.2 Journey: customer discovers and contacts a professional

1. **Land** — Maria arrives at `/` or a shared link. No account needed. She searches "electrician" — typeahead (220ms debounce) suggests professionals, categories, and areas.
2. **Browse** — results ranked subscribed-first, then priority level, rating, review count. She filters to her region. Each card shows rating (only if 3+ approved reviews), verification badges, and a WhatsApp chat button.
3. **Inspect** — Keron's storefront: services with TTD prices, portfolio, hours, reviews, "ID Verified" badge. Contact details are **blurred** behind "Reveal contact info".
4. **Gate 1: account** — revealing requires sign-in; she signs up (Google OAuth), picks "Customer" at `/auth/select-role` (72h grace to change, max 2 changes).
5. **Gate 2: legal** — first contact action triggers the legal-acceptance modal (privacy, terms, EULA, reviews policy — versioned, recorded with IP/user-agent).
6. **Reveal / enquire** — a reveal consumes one of her **2 free connections** and creates an immutable `connections` row; alternatively she submits an enquiry (description 20–2000 chars, preferred date, contact preference — WhatsApp default). An enquiry auto-creates the connection on first contact. Duplicate enquiries within 60 seconds are rejected.
7. **Notify** — Keron gets a WhatsApp message and an email (fire-and-forget, retried once) about the new enquiry.
8. **Gate 3: KYC (third connection)** — the third reveal returns `403 KYC_REQUIRED` → she submits two ID documents + selfie + DOB + address at `/settings/verify` (18+ enforced) → admin reviews → verified unlocks unlimited connections.
9. **After the job** — enquiry marked completed → Maria can submit a 1–5 star review + testimonial → held `pending` until admin moderation → on approval a trigger recalculates Keron's cached rating.

**Failure paths handled:** professional not accepting enquiries (400), listing suspended mid-conversation, KYC rejection with resubmission, declined enquiry with reason surfaced to Maria.

## 5.3 Journey: professional onboards to a live listing

1. **Signup** → role "Professional" → subtype selection (student / sole trader / registered business) shapes requirements and pricing.
2. **Five-step wizard** (auto-saved to localStorage, legal gate on mount):
   ① business info (name, category from `categories`, service areas, experience) → ② bio + profile photo (Supabase `worker-assets`) → ③ services with TTD prices (category-driven suggestions) → ④ optional seeded reviews (`is_seeded = true`, admin must verify with the original client before approval) → ⑤ plan selection.
3. **Submission** — profile upserted as `pending_review`; slug auto-generated (`{kebab-name}-{4hex}`).
4. **Payment** — registration fee + first month via Stripe checkout (WiPay for one-time local path).
5. **Admin approval** — target under 24 hours; approval flips listing to `active`, sends "listing approved" email + WhatsApp; the professional appears in search.
6. **Verification ladder (post-launch of listing)** — upload national ID front/back + selfie → admin verifies → `id_verified`; add insurance certificate → `Insured` badge; ID + insurance + verified phone + 3 approved reviews → `fully_verified` (gold "TradeLynq Verified").
7. **First-value moment** — shareable storefront link pushed to WhatsApp status; dashboard shows profile-strength meter driving completion.

**Student variant:** student ID upload, manual youth review (guardian consent for minors), TTD $100 fee, 6 months free Presence.
**Registered-business variant:** company documents (Certificate of Incorporation or BIR number) → admin registration review → business storefront + "Registered Business ✓".

## 5.4 Journey: enquiry to paid invoice (professional operating loop)

1. **Enquiry arrives** (platform, or logged manually from WhatsApp/phone/walk-in with `source` tracking).
2. **Respond** — accept / decline-with-reason; optionally draft the reply with AI (credits-metered, Studio+).
3. **Quote** — build a quote with line items; send → customer receives a public token link (`/q/[token]`), views and accepts/declines without needing an account; response updates the quote state and notifies the professional.
4. **Job** — accepted work becomes a job: enquiry → accepted → in_progress (completion timer set) → completed. Every transition appends to `job_logs`; guarded transitions prevent illegal jumps.
5. **Invoice** — from a completed job: line items, VAT, auto number `INV-YYYY-XXXX`; send → email with public invoice link (`/i/[token]`); statuses tracked through viewed → paid; overdue reminders via cron; recurring schedules for repeat clients (Pro+).
6. **CRM** — the customer is auto-synced into `client_contacts` (trigger) with a growing timeline; tags and history power repeat business (Studio+).
7. **Review request** — after completion, request a review; the approved review strengthens ranking, closing the flywheel.

## 5.5 Journey: admin keeps the platform trustworthy

Daily queue sweep, in priority order:

1. **Listing approvals** (`/admin/workers`, `/admin/businesses`) — 24h promise; approve → automatic notifications.
2. **Verification** (`/admin/worker-verification`) — ID/selfie match, insurance validity → badge grants, audit-logged.
3. **KYC** (`/admin/kyc`) — customer identity packages; approval also marks phone verified.
4. **Youth review** (`/admin/youth-review`) — student proofs, guardian consent; manual-first by policy.
5. **Registration assistance** (`/admin/registration-assistance`) — Launch Bundle pipeline states.
6. **Reviews** (`/admin/reviews`) — approve/reject/feature; flagged (≤2 stars) surfaced first.
7. **Disputes, orders, subscriptions, users, ads** — as they arise; impersonation (audited) for support.

Every admin mutation writes to the immutable `admin_audit_log`. The V2 [Admin Console spec](../v2/06-ADMIN-CONSOLE.md) redesigns this from a set of pages into a queue-driven operations cockpit with SLA timers.

## 5.6 Journey friction map (V2 targets)

| Friction today | Where | V2 answer |
|---|---|---|
| Onboarding is a long single-page wizard without live feedback | Professional onboarding | Split-screen live storefront preview; per-step components ([V2 §05](../v2/05-SITE-PROFESSIONAL.md)) |
| Two different professional experiences | worker vs business stacks | Unified Professional workspace ([consolidation](../v2/05-SITE-PROFESSIONAL.md)) |
| Customer home is information-dense but action-light | `/home` | Task-centred redesign ([V2 §04](../v2/04-SITE-CUSTOMER.md)) |
| Mobile filters desktop-biased | `/search` | Bottom-sheet filter pattern ([V2 §03](../v2/03-SITE-PUBLIC.md)) |
| Admin work spread across 18 flat pages | `/admin` | Queue-first cockpit with counts and SLAs ([V2 §06](../v2/06-ADMIN-CONSOLE.md)) |

---

*Previous: [Product Overview](04-PRODUCT-OVERVIEW.md) · Next: [Architecture & Data](06-ARCHITECTURE-AND-DATA.md) · [Index](00-INDEX.md)*
