# 8. Flows — End-to-End Specifications with State Machines

*The cross-surface truth: every multi-step flow specified once — actors, preconditions, happy path, every branch and failure, the state machine, the data written, and the notifications fired per transition. Surface chapters (03–07) describe the screens; this chapter describes the logic that connects them. If a screen and a flow disagree, the flow wins.*

**Notation:** states in `code`, transitions as tables, notifications as ✉ email · ⬦ WhatsApp · ⚡ webhook (Enterprise) · 📱 push. Every transition that mutates data also: writes its activity/log row, is idempotent (safe on double-submit), and is server-guarded (the UI never being the only gate).

---

## 8.1 Discovery → Contact (the customer gate gauntlet)

**Actors:** visitor/customer, professional (passive). **Precondition:** professional `listing_status = active`.

```
browse (anon) → storefront → [wants contact]
  ├─ not signed in → login/signup (?next preserved) → return to exact scroll position
  ├─ legal docs outstanding → LegalAcceptanceModal inline → accept (versioned) → continue
  ├─ connections used < 2 OR kyc = verified → REVEAL
  │     └─ POST /api/connections → immutable row → counter trigger → contact rendered
  └─ connections = 2 AND kyc ≠ verified → KYC sheet (why + verify CTA)
        └─ KYC flow (§8.5) … verified → unlimited reveals
```

**Rules:** reveal is per-professional-once (duplicate = no-op, no counter burn); enquiry submission auto-creates the connection on first contact (one gate, not two); contact data is **API-redacted** until the server verifies reveal — never merely blurred. **Failure paths:** professional suspends mid-session → reveal returns 404-equivalent with search suggestion; legal-accept API failure → modal retry, action preserved. **Analytics:** funnel `profile_view → reveal_click → reveal_success | kyc_prompted`.

## 8.2 Enquiry lifecycle

**Machine (`job_enquiries.status`):**

| From | To | By | Side effects |
|---|---|---|---|
| — | `pending` | customer submit | connection ensure · ✉⬦📱 to professional · activity |
| `pending` | `accepted` | professional | ⬦📱 to customer · contact exchange context |
| `pending` | `declined` (+reason) | professional | ⬦📱 to customer with reason + similar-professionals link |
| `accepted` | `in_progress` | professional (or booking creation) | 📱 customer |
| `accepted`/`in_progress` | `completed` (+`completed_at`) | professional | review-request eligibility opens · ⬦ customer review ask (professional-triggered, once) |
| `pending`/`accepted` | `cancelled` | customer | ⬦📱 professional |

**Validation:** description 20–2000; duplicate to same professional within 60s → 409 (UI: `You've just sent this — give {name} a moment to reply`). Listing must be active to receive. **Quote attachment** (§8.3) hangs off `accepted` (or directly off `pending` where the professional quotes to win the job). **Edge cases:** professional suspended with open enquiries → enquiries stay actionable (work continuity) but no new ones; role-switch blocked while enquiries active (existing rule surfaced in copy).

## 8.3 Quote lifecycle

**Machine (`quotes.status`):** `draft → sent → accepted | declined | expired`, plus `converted` (terminal, after job creation).

| Transition | By | Effects |
|---|---|---|
| draft→sent | professional | token minted (single-purpose, unguessable) · ✉ customer (document link) · ⬦ share optional · 📱 customer |
| sent→accepted | customer (in-portal or `/q/[token]`) | ⬦📱 professional · `Convert to job` surfaced |
| sent→declined (+optional reason) | customer | ⬦📱 professional |
| sent→expired | validity date passes (cron) | professional nudged once |
| accepted→converted | professional one-tap | job created `accepted` state, quote data carried, atomic |

**Rules:** token responses idempotent (second tap shows recorded response + timestamp); sent quotes immutable (revise = duplicate as new draft, supersede link); totals recomputed server-side. **Nudge:** sent > 48h without view → professional's action queue offers WhatsApp nudge (manual, not auto-spam).

## 8.4 Job → Invoice → Paid

**Job machine (`jobs.status`)** — guarded exactly as implemented:

| From | To | Notes |
|---|---|---|
| `enquiry` | `accepted` | — |
| `accepted` | `in_progress` / back to `enquiry` | in_progress stamps `completion_deadline` from timer hours |
| `in_progress` | `completed` / back to `accepted` | completion prompts (not forces) review request |
| `completed` | `invoiced` / back to `in_progress` | invoiced is terminal forward |

Every transition appends `job_logs` (event, old, new, actor). Timer expiry (cron `job-completion`) → log + action-queue item, never auto-completes (human confirms reality). External jobs (`source ≠ platform`) follow the same machine — the analytics distinguish acquisition, not treatment.

**Invoice machine (`invoices.status`):** `draft → sent → viewed → paid`, branches `overdue` (due date passed, cron-marked) and `cancelled`.
Sent: number locked, ✉ customer with `/i/[token]` + PDF, ⚡. Viewed: token-page open stamps once. Paid: professional marks (payment happens off-platform today) → ⚡ · CRM timeline entry · revenue KPIs update. Overdue: reminder eligibility (cool-down 3 days, max 3, each logged); customer-side acknowledge action records receipt-of-invoice. Growth cap check at creation (30/month, 403 with upgrade CTA at cap). Recurring (Pro+): scheduler generates `draft`/auto-`sent` per frequency, `invoices_generated` incremented, next date advanced — misfire-safe via idempotency key on (schedule, period).

## 8.5 Customer KYC

**Machine (`homeowner_profiles.kyc_status`):** `not_required → submitted → verified | rejected (→ submitted again)`. (UI never shows "pending" as a distinct concept — submitted *is* pending review.)

Submission: 2 docs + selfie + DOB (≥18 server-checked) + address + phone → status server-forced `submitted` → admin queue. Verify: unlimited connections unlock · `phone_verified = true` · ✉⬦📱. Reject: canned reason verbatim to customer · resubmit path retains safe fields. **Data care:** documents in scoped bucket, admin views via signed URLs (audit-logged), retention policy per [09 §9.8](09-BACKEND-PLATFORM.md).

## 8.6 Professional activation (signup → first enquiry)

The flow the business lives on. Stages, each instrumented:

1. `signup_started` → account + role + **subtype** chosen (student → youth track ⚠ below).
2. Onboarding steps 1–5 (per-step events with duration; abandonment > 24h at step ≥ 2 → ⬦ nudge `Your storefront is 60% ready — finish in 3 minutes`, once).
3. Publish → payment (registration + first month, intro pricing; student: TTD $100 + 6-months-free schedule) → `pending_review` + ✉⬦ confirmation.
4. Admin approval (< 24h SLA) → `active` → ✉⬦📱 `You're live` + share-nudge with storefront link.
5. Verification ladder (any time after): ID docs → `id_verified` badge ⬦ · insurance → Insured badge · +verified phone +3 approved reviews → `fully_verified` (server-computed, ⬦ congratulation — a real milestone, M13 on dashboard once).
6. First enquiry → 📱⬦✉ (the magic moment — notification copy warm: `Your first enquiry is here`).

**Youth track (student subtype):** after step 1, student-proof upload; minor (16–17) additionally requires guardian consent recorded by admin before approval can occur; youth queue is manual-always. **Registered-business track:** company docs at step 1; approval requires document review; badge granted with approval.

## 8.7 Subscription & billing lifecycle

**Machine (`subscriptions.status`):** `trialling (intro) → active → past_due → active | cancelled`, plus `paused` (admin tool).

Stripe is billing truth: webhook events map — checkout completed → active/trialling · payment failed → past_due (grace engine starts) · payment recovered → active · cancellation → cancelled at period end. **Grace engine (cron, idempotent by `last_billing_period_key`):** day 3 retry (Stripe auto/dunning) ⬦✉ · day 7 `listing_status = suspended` (hidden from search) ⬦✉📱 with pay-now link · day 10 final notice ✉⬦ · day 14 cancelled ✉. Recovery any moment → listing reactivates automatically (state, not manual). Manual payments (admin-recorded bank transfer) post to `payments` and reset the engine. Intro end (`trial_ends_at`): T-7 ⬦ heads-up with full price stated plainly, T-0 price change — no silent step-up. Tier change: upgrade immediate + prorated (Stripe), downgrade at period end; feature flags flip exactly at effective time (`requireTierFeature` reads live tier). Cancellation: portal → confirmation states what is kept (storefront data retained 90 days, reviews permanent) — leave-the-door-open copy.

## 8.8 Credits

Allowance: tier monthly amount credited on period start (ledger row `allowance`); bundles purchased → ledger `purchase`. Spend: each AI action calls `deduct_tool_credits` (atomic FOR UPDATE; cost table per action) → ledger `spend` with action reference; insufficient → 402-style response, UI offers bundles (never silent failure). Unlimited tiers bypass with ledger `spend` rows still written (usage truth). Expiry policy for purchased bundles: 12 months (existing `prepaid_credits` convention carried over) — surfaced in the ledger UI.

## 8.9 Account-type upgrades

`student → sole_trader`: request (no new docs) → admin confirm (age/tier promo ends per schedule) → subtype flips, badge changes ⬦.
`sole_trader → registered_business`: request + company docs → admin review (≤ 5 business days SLA, queue-timed) → approve: business profile created, role flips (irreversible — ConfirmDialog states this), badge granted, ⬦✉ · reject: reason + reapply path. One-way always (anti-fraud). Bundle customers skip straight to approved on certificate receipt (§6.8).

## 8.10 Reviews & disputes

**Review:** eligibility = completed enquiry + no existing review for it → submit → `pending` → admin (§6.6) → `approved` (rating trigger recalcs; visible; professional ⬦📱) | `rejected` (reviewer informed with policy reason). **Display (D40):** storefronts show the anonymous star **distribution** (5★…1★ counts) from the first approved review; the headline average appears at 3+ approved (volatility protection); moderation stays light-touch beyond fraud/abuse.

**Negative-review dispute (D40 — the clarity loop):** professional disputes a review (reason required) → review stays visible with no marker (no chilling effect) → team contacts the reviewer within 3 business days for substantiation (⬦ template + call fallback) → outcomes: **stands** (reviewer substantiates — professional informed with the reasoning, dispute closed) · **removed** (reviewer unreachable in 7 days, or account of events doesn't support the rating — review → `rejected`, trigger recalcs, both parties informed) · **revised** (reviewer voluntarily updates — re-enters moderation). One dispute per review; dispute outcomes and reasons are case-noted (immutable) and feed the reviewer-credibility signal internally. Abuse guard: professionals disputing >30% of their negative reviews get an admin conversation, not an automatic privilege.

**General dispute:** open (party, category, description) → `investigating` (admin notes accumulate) → `resolved`/`closed` with outcome text → both parties ⬦✉; fake-review outcome cross-executes review rejection. Every dispute action case-noted (immutable).

## 8.11 Lifecycle messaging matrix (the automation layer)

One table drives all scheduled comms (implemented as cron sweeps + event hooks; every message once-only per trigger instance, per-user channel preferences respected):

| Trigger | Timing | Channel | Message intent |
|---|---|---|---|
| Signup w/o onboarding | +24h | ⬦ | finish your storefront |
| Onboarding abandoned ≥ step 2 | +24h | ⬦ | resume link |
| Listing approved | instant | ⬦✉📱 | you're live + share |
| First enquiry | instant | ⬦📱✉ | respond fast |
| Enquiry unanswered | +24h | 📱⬦ | response-rate nudge |
| Quote sent, unviewed | +48h | professional 📱 | offer WhatsApp nudge |
| Job completed | +48h | ⬦ (customer) | review request (professional-approved template) |
| Invoice overdue | due+1, +4, +7 | ✉ customer / 📱 professional | reminder (cool-down rules §8.4) |
| Intro ending | T-7, T-0 | ⬦✉ | price transition honesty |
| Payment failed | instant + grace days | ⬦✉📱 | fix payment |
| Insurance expiring | T-30/-7/-1 | ⬦ | renew cert |
| No enquiries 14d (active) | day 14 | ⬦ | profile-improvement tip (specific, data-driven) |
| KYC/verification decisions | instant | ⬦✉📱 | outcome + next step |

Acceptance for the matrix: single scheduler module owns it (no scattered sends); every row has a kill-switch flag; per-message analytics (sent → opened/clicked where measurable); global quiet hours 21:00–08:00 Port of Spain for non-transactional ⬦.

---

*Previous: [Mobile Apps](07-MOBILE-APPS.md) · Next: [Backend & Platform](09-BACKEND-PLATFORM.md) · [README](00-README.md)*
