# Backend Processes — Engine-by-Engine Implementation Specs

*Process-grade specifications for every background engine in TradeLynq V2: the money machinery (billing, grace, Pioneer, crossover, reconciliation), the communication machinery (dispatcher, lifecycle scheduler, push fan-out), and the platform machinery (credits, webhooks, heartbeats, rate limiting). Each engine states its purpose, the data it touches, the algorithm in implementable steps, failure modes with recovery, its idempotency guarantee, observability, and acceptance criteria. Sources: [09-BACKEND-PLATFORM](../09-BACKEND-PLATFORM.md), [08-FLOWS](../08-FLOWS.md) §8.7/8.8/8.11, current code under `app/api/cron/` and `lib/` (credits, webhooks, rate-limit, email). Where an engine exists today, the delta to V2 is stated; the crossover engine (§2) and lifecycle scheduler (§5) are new builds.*

**Global conventions for every engine:** runs are idempotent by a stated key · every run writes a heartbeat (§8) · every externally-visible action emits its analytics event ([13 §13.3](../13-ANALYTICS-AND-INTELLIGENCE.md)) · money amounts are integer TTD · timestamps UTC in storage, Port of Spain (`America/Port_of_Spain`) for user-facing schedule decisions · all engine writes go through the service-role client with explicit reasoning logged.

---

## 1. Billing & grace engine

**Purpose:** keep `subscriptions` state true to payment reality (Stripe is billing truth; WiPay/manual feed the same state), and execute the day-3/7/10/14 grace ladder plus the Pioneer trial schedule.

**Data:** `subscriptions` (status, `current_period_*`, `trial_ends_at`, `billing_failure_count`, `last_billing_period_key`, `last_billing_attempt_at`), `payments`, `profiles`/`worker_profiles`/`business_profiles` (`listing_status`), Stripe event ledger table `stripe_events` (new: `id` = Stripe event id, `processed_at`) for idempotency.

### 1.1 Stripe webhook consumer (`/api/payments/stripe/webhook`)

Event → state table (the complete set we consume; everything else is ACKed and ignored):

| Stripe event | State mutation | Side effects |
|---|---|---|
| `checkout.session.completed` | subscription `trialling` (Pioneer/intro) or `active`; period stamps set; `payments` row (registration fee + first charge as applicable) | welcome/lifecycle entries seeded (§5); `subscription_started` event |
| `invoice.paid` | status → `active`; `current_period_end` advanced; `billing_failure_count = 0` | if previously `past_due`/suspended: **reactivate listing** (1.3); `payment_completed` |
| `invoice.payment_failed` | status → `past_due`; `billing_failure_count += 1`; `last_billing_attempt_at = now` | grace ladder entry (1.2 picks it up); `payment_failed{code}` |
| `customer.subscription.updated` | tier change mirror (upgrade immediate, downgrade at period end per D-rules); status mirror | tier-flag flip is read-live via `requireTierFeature` (no cache to bust) |
| `customer.subscription.deleted` | status → `cancelled`, `cancelled_at = now` | listing → `suspended` at period end if not already; `subscription_cancelled{tenure_days}` |

**Algorithm:** ① verify signature (constructEvent with webhook secret; reject 400 on failure — never process unsigned) → ② `INSERT INTO stripe_events(id) ON CONFLICT DO NOTHING`; if conflict, return 200 immediately (already processed) → ③ apply the table row inside one transaction → ④ emit events/side effects (outbox pattern: side-effect rows written in the same transaction, drained by §4/§5) → ⑤ 200.
**Failure modes:** signature fail → 400 + Sentry (possible attack/misconfig) · unknown subscription reference → 200 + Sentry warning (don't retry-loop Stripe) · DB error → 500 so Stripe retries (safe: idempotent).
**Idempotency key:** the Stripe event id. **Acceptance:** replaying any event twice produces zero additional mutations; every consumed type has a test fixture.

### 1.2 Grace-ladder sweep (cron, daily 06:00 UTC)

For each subscription in `past_due`, compute `days = floor(now − first failure of this period)` using `last_billing_attempt_at` anchored at `billing_failure_count = 1`:

```
day 3  → trigger Stripe smart retry (or mark manual-retry-needed for WiPay/manual)
         notify(payment_retry, professional)                    [once: ladder_step ledger]
day 7  → listing_status = 'suspended' (hidden from search)
         notify(payment_suspended, professional, pay-now link)
day 10 → notify(payment_final_notice, professional)
day 14 → subscription status = 'cancelled'; cancelled_at = now
         notify(subscription_cancelled_nonpayment, professional)
```

Ladder steps record to `billing_ladder_log` (new: subscription_id, period_key, step, executed_at; unique on (subscription_id, period_key, step)) — the **idempotency key is (subscription, period, step)**, so re-runs and overlapping crons cannot double-fire. Recovery at any point (invoice.paid) short-circuits: remaining steps for that period are skipped because the status left `past_due`.
**Manual payments:** admin records a payment (`/api/admin` manual path) → `payments` row + status `active` + period advanced + ladder reset — same reactivation path as 1.3.
**Failure modes:** notify failure never blocks the state change (state first, comms second, comms retried by §4) · clock skew guarded by ≥ comparisons (a missed day fires on the next sweep — steps are ordered, never skipped).

### 1.3 Reactivation

Single function `reactivateProfessional(subscriptionId)`: sets subscription `active`, listing `active` **only if** it was suspended *for non-payment* (suspension reason column `suspension_reason` — new enum: `nonpayment | policy | admin`; policy/admin suspensions never auto-lift), clears failure counters, emits `payment_recovered{day}`. Called from webhook consumer and manual-payment path. **Acceptance:** a policy-suspended professional who pays does not resurface in search.

### 1.4 Pioneer trial schedule (D28/D48)

At enrolment (checkout with cohort eligibility — server checks **both caps**: total `< 180` AND per-child-category `< 3`, in one `SELECT … FOR UPDATE` on `pioneer_cohort_counters`): subscription created `trialling`, `trial_ends_at = start + 3 months`, `pioneer = true`, `pioneer_category` stamped; registration fee charged normally. Sweep (daily, same cron as 1.2):

| Trigger | Action |
|---|---|
| `trial_ends_at − 14d` | notify(pioneer_card_collection, link to add payment method) — once |
| `trial_ends_at − 3d` | notify(pioneer_final_reminder) — once |
| `trial_ends_at` reached, payment method present | Stripe subscription activates billing; status `active`; `pioneer_converted` event |
| `trial_ends_at` reached, no payment method | status `past_due`; enter grace ladder at day 0 (full 14-day runway); `pioneer_conversion_pending` |

Cohort closure: enrolment endpoint refuses (`CONFLICT_STATE`, copy: "The Pioneer Programme is full") when caps reached or after 2027-01-07. **Acceptance:** caps enforced under concurrent signups (row-lock test); free months never advance the crossover clock (§2).

## 2. Crossover engine (D49 — NEW)

**Purpose:** implement the account-pricing structure: Registered = tier + TTD $100/mo flat; unregistered sole trader = tier only for the first **6 paid months**, then tier + TTD $150/mo.

**Data:** `subscriptions.paid_months` (new int, default 0), `subscriptions.crossover_applied_at` (new), `account_track` on the professional (student | sole_trader | registered — from `professional_subtype`), `billing_ladder_log` reuse for notice idempotency. Stripe representation: the account adjustment is a **second subscription item** (price `acct_registered_100` or `acct_standard_150`) on the same Stripe subscription — one invoice, itemised transparently.

**Algorithm (runs inside `invoice.paid` handling):**
1. On each successful *monthly* charge: `paid_months += 1` (annual billing: `+= 12`). Pioneer trial months never increment (no invoice = no increment — automatic).
2. Registered accounts: ensure the `$100` item exists from the first paid invoice (added at checkout).
3. Sole traders: when `paid_months` reaches **4**, enqueue `crossover_notice_T30` (≈ two months of notice before month 7's invoice — leads with the Registered-rate option and a one-tap link into the [registration service intake](../15-REGISTRATION-SERVICE.md)); at `paid_months = 5`, `crossover_notice_T7` relative to the month-7 invoice date.
4. When `paid_months` reaches **6**: add the `$150` item effective next invoice (Stripe proration disabled — clean boundary), stamp `crossover_applied_at`, emit `crossover_rate_applied`.
5. Upgrade to Registered at any time: swap `$150` (or nothing) → `$100` item effective immediately with proration credit; emit `registration_lead_from_crossover` when the upgrade originated from a notice link (UTM-style source param carried through intake).

**Failure modes:** Stripe item-add fails → retry queue + Sentry P1 (money-affecting) and the subscription is flagged `pricing_mismatch` for the reconciliation cron (§7) · track changes mid-cycle → next-invoice effect, never mid-invoice surprises. **Idempotency:** item present-check before add; notices keyed (subscription, notice_type). **Observability:** `crossover_notice_sent{type}`, `crossover_rate_applied`, crossover-retention metric feeds ([13 §13.5](../13-ANALYTICS-AND-INTELLIGENCE.md)). **Acceptance:** a sole trader's 7th invoice shows tier + $150 itemised; a Pioneer's clock starts at first *paid* invoice; registering in month 5 means the $150 item never appears; QC1 (six months) is a single constant `CROSSOVER_PAID_MONTHS = 6`.

## 3. Push fan-out (NEW)

**Purpose:** deliver Expo push notifications to both apps per the [07 §7.1](../07-MOBILE-APPS.md) matrix.
**Data:** `device_push_tokens` (new: user_id, token unique, platform, app `customer|business`, created_at, last_seen_at, failed_count).
**Registration:** app calls `POST /api/account/push-token` (bearer) on login/foreground → upsert with `last_seen_at = now`, `failed_count = 0`. Logout calls DELETE. Tokens unseen for 90 days pruned weekly.
**Send path (called only by the dispatcher §4):** resolve user's tokens for the target app → chunk ≤ 100 per Expo API call → send with the per-event deep link (`tradelynq://…` customer, `tradelynqbusiness://…` business — the F1 flag from `copy-mobile.md` is normative: two schemes) → process receipts: `DeviceNotRegistered` → delete token; other errors → `failed_count += 1`, delete at 3.
**Failure modes:** Expo API down → dispatcher retry (§4.3); never blocks the triggering transaction. **Idempotency:** delegated to the dispatcher's delivery log. **Acceptance:** logout revokes delivery within one send cycle; a dead token self-cleans; every push deep-links to the correct entity screen.

## 4. Notification dispatcher (`lib/notify` — consolidation of existing sends)

**Purpose:** the single gate for every outbound communication — email (Resend), WhatsApp (`wa.me` link composition inside messages/UI; Business API later), push (§3), Enterprise webhooks (§6 for signing/delivery) — with preferences, quiet hours, and a delivery log.

**Interface:**
```ts
notify(event: NotifyEvent, entity: {type, id}, recipients: Recipient[], data: Record<string, unknown>): Promise<void>
// NotifyEvent = the closed union from the comms matrix (enquiry_received, listing_approved, quote_sent, …)
// Recipient = { userId, role } — channel resolution happens inside, never at call sites
```

**Resolution order per recipient:** ① template set for (event, channel) exists? ② `notification_preferences` (new table: user_id, event_group, channel, enabled — defaults ON for transactional, per-user rows only for opt-outs) ③ quiet hours: **non-transactional** events queued to 08:00 Port of Spain if now ∈ 21:00–08:00 (transactional = enquiry/payment/security events send always) ④ render template (React Email for ✉ with `getDocumentBranding(tier)` where the event carries documents; string templates for ⬦/push from the copy decks) ⑤ hand to channel adapter ⑥ write `notification_deliveries` (new: event, entity, user, channel, status `queued|sent|failed|bounced`, provider_ref, created/sent timestamps).

**Retry:** failed sends retried 3× with backoff (1m/10m/60m) by a drain cron (every 5 min) reading `notification_deliveries where status='failed' and attempts<3`. Resend bounce webhook marks `bounced` and flags the address on the profile (admin directory chip). **Kill-switches:** `notification_flags` table (event → enabled) checked at step ①, flippable without deploy.
**Failure modes:** template render error → Sentry P2 + skip (never crash the caller) · all callers are fire-and-forget (`void notify(...)`) — the triggering API response never waits.
**Idempotency:** callers pass a `dedupeKey` for once-only semantics (e.g. `enquiry:{id}:received`); unique index on (event, dedupeKey) swallows repeats.
**Acceptance:** grep finds zero `sendEmail`/`wa.me` construction outside `lib/notify` + the UI's WhatsAppButton · every matrix row in [08 §8.11](../08-FLOWS.md) maps to a template triple (✉/⬦/push as applicable) · a user's opt-out is honoured within one send · quiet hours verified with clock-injection tests.

## 5. Lifecycle scheduler (NEW — the automation layer of 08 §8.11)

**Purpose:** time-based messages (onboarding nudges, trial/intro transitions, no-enquiry tips, insurance expiry, review requests) executed reliably, once, and cancellably.
**Data:** `scheduled_messages` (new: id, trigger_type, entity_type, entity_id, user_id, due_at, sent_at, cancelled_at, dedupe unique on (trigger_type, entity_id)).
**Enqueue:** event hooks insert rows (e.g. onboarding step 2 completed without publish → `onboarding_nudge` due +24h; job completed → `review_request_prompt` due +48h; insurance expiry recorded → three rows T-30/T-7/T-1). Enqueue is idempotent by the dedupe key; state changes that invalidate a message **cancel** it (publish cancels the nudge; review submitted cancels the prompt) via `cancelled_at`.
**Sweep (cron every 15 min):** `SELECT … WHERE due_at <= now AND sent_at IS NULL AND cancelled_at IS NULL FOR UPDATE SKIP LOCKED LIMIT 200` → for each: re-validate the condition against live data (the double-check that kills stale sends) → `notify(...)` with dedupeKey = the row id → stamp `sent_at`.
**Failure modes:** notify failure leaves `sent_at` null → retried next sweep (notify's own dedupe prevents double-delivery on partial failure) · condition no longer true → stamp `cancelled_at` with reason.
**Acceptance:** publishing at hour 23 prevents the hour-24 nudge (cancellation test) · no message ever sends twice (unique-key test) · every trigger row in the 08 §8.11 matrix has an enqueue site, a validity re-check, and a kill-switch flag.

## 6. Webhook dispatch (Enterprise — exists; hardening deltas)

**Purpose:** HMAC-signed event delivery to Enterprise customers' endpoints on job/invoice events.
**Contract:** envelope `{ id, event, created_at, data }`; headers `X-TradeLynq-Signature: t=<unix>,v1=<hex hmac-sha256(secret, t + '.' + body)>` (timestamped to block replay; receivers verify within 5 min), `X-TradeLynq-Event`, `X-TradeLynq-Delivery` (uuid).
**Delivery:** POST, 10s timeout; success = 2xx. Retry schedule on failure: 1m, 5m, 30m, 2h, 12h (5 attempts) via delivery-log rows; after 5 consecutive *delivery* failures across events, config auto-disables + `notify(webhook_disabled)`; re-enable is a professional action that sends a test event first.
**Idempotency for receivers:** the `id` is stable across retries (documented in the integration guide). **Failure modes:** endpoint 4xx = counted failure (their bug); DNS/timeout = counted; our render error = Sentry P1, not counted against them. **Acceptance:** signature verifiable from docs alone with the worked example in `api-operations.md`; disable→re-enable→test loop e2e-tested.

## 7. Reconciliation cron (nightly 04:00 UTC)

**Purpose:** revenue truth — recorded `payments`/subscription states must match gateway reality; the crossover engine's Stripe items must match account tracks.
**Algorithm:** ① pull last 48h of Stripe balance transactions + subscription snapshots (paginated) → ② diff against `payments` rows and `subscriptions` (status, period, expected items per track/tier) → ③ WiPay: diff recorded one-time payments against its report endpoint/export where available, else flag manual-review rows older than 72h unconfirmed → ④ every mismatch → `reconciliation_findings` row (kind, entity, expected, found) surfaced red on `/admin/diagnostics` + daily digest to Owner if count > 0. **Never auto-corrects money** — humans resolve findings; the resolver action records to the audit log.
**Idempotency:** findings upsert on (kind, entity, period). **Acceptance:** a manufactured mismatch (test fixture) appears in diagnostics within one run; zero-finding nights write a green heartbeat.

## 8. Cron heartbeats & alerting

**Data:** `cron_heartbeats` (job, last_run_at, last_ok_at, last_duration_ms, last_error). Every engine above ends its run by upserting its row (error runs stamp `last_run_at` + `last_error`, keep `last_ok_at`).
**Watchdog:** `/api/health` extends to include per-job staleness = `now − last_ok_at > 1.5 × schedule`; `/admin/diagnostics` renders the table; a Discord-webhook alerter (called at the end of each watchdog evaluation, itself rate-limited to one alert per job per 6h) posts: stale job, failing job, reconciliation findings > 0, failed payments today > 0, webhook auto-disable events. **Acceptance:** killing any cron for 2× its schedule produces exactly one Discord alert; recovery posts a green follow-up.

## 9. Rate-limit fail-closed patch (D23 — the launch-blocking security fix)

**Behaviour matrix when Upstash is unreachable or unconfigured:**

| Route class | Redis absent (env missing) | Redis erroring at runtime |
|---|---|---|
| Auth (`/api/auth/*`, OTP), payments, KYC submit, admin mutations | **fail closed** — 503 `RATE_LIMITED` (`Please try again in a moment`) | **fail closed** after one 250ms retry |
| Public reads (search, storefronts, catalogue, ads, health) | fail open (availability wins) | fail open + Sentry warning (sampled) |
| Other authenticated mutations | fail open at launch scale, revisit H1 | fail open + warning |

Production build asserts the env vars for the fail-closed class at boot (build-time check in `next.config.mjs` guarded to production): missing → build fails loudly, not silently open. **Acceptance:** unit tests cover all six cells of the matrix; removing the env var breaks the production build; the 503 copy is human.

---

## Flags

- `suspension_reason`, `stripe_events`, `billing_ladder_log`, `paid_months`, `crossover_applied_at`, `pioneer_cohort_counters`, `device_push_tokens`, `notification_preferences`, `notification_deliveries`, `notification_flags`, `scheduled_messages`, `reconciliation_findings`, `cron_heartbeats` are **new schema** — add to [09 §9.2](../09-BACKEND-PLATFORM.md)'s migration list; none exist in current migrations.
- Current code sends email directly from routes (fire-and-forget `sendEmail`) — §4's consolidation is a refactor with call-site migration, not greenfield.
- The existing `/api/cron/reminders` (booking WhatsApp reminders) folds into §5's scheduler as two trigger types (`booking_reminder_24h/1h`) — its standalone route retires after migration.
- Stripe "smart retry" at grace day 3 assumes Stripe dunning is configured to align (Stripe dashboard setting — an ops task, not code); WiPay/manual subscriptions get a notify-only retry step.
- Annual billing's `paid_months += 12` means annual sole traders hit crossover on their *second* invoice — intended (they enjoyed a full cheap year), but worth a pricing-page footnote; flagged for the copy decks.
