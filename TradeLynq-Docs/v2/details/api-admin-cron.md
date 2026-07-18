# API Examples — Admin & Cron

*Request/response packs for every admin route with its audit side-effect and RBAC capability key, plus the cron endpoints with their auth and idempotency behaviour. The capability keys come from [admin-permissions.md](admin-permissions.md) (that file wins on any key question); audit `action_type` values match its matrix. **RBAC is the V2 contract** — current routes check only `requireAdmin()`; each example lists the key the route adopts during the cockpit migration ([11 Phase 3.6](../11-EXECUTION-ROADMAP.md)). All admin mutations write `admin_audit_log` and emit `admin_action{capability_key}`.*

## 1. Professional approvals & directory

### 1.1 Listing status
```http
POST /api/admin/workers/w_…/status        · capability: queue.approvals.decide
{ "status": "active" }
```
**200** `{ "ok": true }` — audit `listing_approve`; side effects: ✉⬦📱 "You're live" + share nudge, `listing_approved{hours_in_queue}` event, storefront ISR revalidation. Suspend variant `{ "status": "suspended", "reason": "policy" }` sets `suspension_reason` (the D-flag that gates auto-reactivation — [backend-processes §1.3](backend-processes.md)); audit `listing_suspend_policy`.

### 1.2 Verification decisions
`POST /api/admin/workers/w_…/verify` `{ "type": "national_id" }` · `queue.verification.decide` → audit `id_verify`; ladder recompute may grant `fully_verified` automatically (server-computed).
`POST /api/admin/workers/w_…/verify-insurance` `{ "verified": true, "expires_at": "2027-03-31" }` → audit `insurance_verify`.
Reject variant carries `{ "verified": false, "reason_code": "blurry_document" }` — canned key; the customer sees the mapped copy from the admin copy deck.

### 1.3 Youth & registration state
`POST /api/admin/workers/w_…/guardian-consent` `{ "recorded": true, "guardian_name": "…", "guardian_phone": "+1 868 …", "method": "whatsapp_call" }` · `queue.youth.decide` → audit `guardian_consent_record`. Minor approval **blocked server-side** until this row exists.
`POST /api/admin/workers/w_…/registration-state` (and `/api/admin/businesses/b_…/registration-state`) `{ "stage": "certificate_received" }` · `queue.registration.decide` → audit `registration_stage_change` + customer ⬦ stage notification; `{ "stage": "account_upgraded" }` executes the Registered flip + first-month-free grant atomically ([15 §15.4](../15-REGISTRATION-SERVICE.md)).

### 1.4 Users
`PATCH /api/admin/users/u_…` `{ "account_status": "suspended" }` · `directory.users.mutate` → audit `account_status_change`. Role changes to/from **admin** require `rbac.grant` (Owner-only): employee attempt → **403 `FORBIDDEN_ROLE`** `{ "error": "You don't have access to this — ask the owner to grant it." }`.

### 1.5 Impersonation
`POST /api/admin/impersonate` `{ "user_id": "u_…", "reason": "Reproducing reported invoice-send failure (ticket via WhatsApp 17 Jul)" }` · `platform.impersonate` (Owner-only) → **200** with a scoped session; audit `impersonate_start`; banner + `impersonated_by` stamping throughout; `impersonate_end` on exit. Reason < 10 chars → **422 `INVALID_INPUT`**.

## 2. Moderation

### 2.1 Reviews
`POST /api/admin/reviews/r_…/moderate` `{ "status": "approved" }` · `queue.reviews.decide` → audit `review_approve`; trigger recalcs the professional's cached rating; ⬦📱 to the professional. Reject: `{ "status": "rejected", "reason_code": "not_real_job" }`. Seeded reviews additionally require `{ "client_contact_confirmed": true }` — omitting it → **409 `CONFLICT_STATE`** `{ "error": "Confirm the client was contacted before approving a seeded review." }`.

### 2.2 Disputes & case notes
`PATCH /api/admin/disputes/d_…` `{ "status": "investigating" }` · `queue.disputes.decide` — every transition requires `{ "note": "…" }` (**422** without); resolution: `{ "status": "resolved", "resolution": "Reviewer substantiated the account; review stands.", "review_outcome": "stands" }` → both parties notified; `review_outcome: "removed"` cross-executes the review rejection (needs `queue.reviews.decide` too — the API checks both). `POST /api/admin/case-notes` `{ "dispute_id": "d_…", "note": "Called reviewer 16:20 — will send photos of the finished job." }` → immutable, audit `dispute_note_add`.

### 2.3 KYC
`POST /api/admin/kyc` `{ "user_id": "u_…", "action": "verify" }` · `queue.kyc.decide` → **200** `{ "success": true, "status": "verified" }` — also flips `phone_verified` (side effect listed on the button's confirm, per the cockpit spec); audit `kyc_verify`. Reject: `{ "action": "reject", "reason_code": "id_mismatch" }`.

## 3. Commercial

`GET|POST|PATCH /api/admin/ads` · `ads.manage` — campaign CRUD per `docs/api.md` shapes (zones, windows, weights, packages); audit `ad_campaign_change`. H1 adds `POST /api/admin/ads/[id]/review` `{ "outcome": "approved" }` · `ads.review` → audit `ad_review_decide` (**H1 contract**).
`PATCH /api/admin/orders/ord_…/status` `{ "status": "shipped" }` · `queue.orders.decide` → audit `order_status_change` + customer ✉.
Manual payment (money path): `POST /api/admin/payments/manual` `{ "worker_id": "…", "amount_ttd": 700, "method": "manual", "reference": "RBC transfer 4471", "period_key": "2026-08" }` · `money.manual_payment` → `payments` row + grace reset + reactivation ([backend-processes §1.2](backend-processes.md)); audit `manual_payment_record`. *(Route exists per the February audit's admin API list; verify current path name during migration — flagged.)*

## 4. Cron endpoints (secret-header auth, never query params)

All: `x-cron-secret: <CRON_SECRET>` — missing/wrong → **403** `{ "code": "UNAUTHENTICATED", "error": "Forbidden." }`. Every run upserts its `cron_heartbeats` row.

| Route | Schedule | Does | Idempotency |
|---|---|---|---|
| `GET /api/cron/reminders` | hourly | Booking WhatsApp reminders: 24h window (23–25h out, `reminder_24h_sent=false`) + 1h window (55–75min) | per-booking sent flags |
| `GET /api/cron/invoice-reminders` | daily | Overdue invoice nudges within cool-down (3d, max 3) | `reminder_count` + `last_reminder_at` |
| `GET /api/cron/job-completion` | hourly | Completion-timer expiries → job_log + action-queue item (never auto-completes) | `timer_expired` log presence |
| *(V2)* grace/pioneer/crossover sweep | daily 06:00 UTC | [backend-processes §1.2/1.4/2](backend-processes.md) | ladder/notice ledgers |
| *(V2)* lifecycle sweep | 15 min | `scheduled_messages` drain | row `sent_at` + notify dedupe |
| *(V2)* reconciliation | daily 04:00 UTC | gateway↔records diff → findings | findings upsert |

**Response example** (`reminders`): **200** `{ "ok": true, "reminders_24h": 2, "reminders_1h": 0, "checked_at": "2026-07-17T18:00:04Z" }`.

## 5. RBAC denial examples (the contract every admin route adopts)

Employee (Moderation preset) calls `GET /api/admin/subscriptions` → **403 `FORBIDDEN_ROLE`** (needs `money.view`).
Employee calls `POST /api/admin/impersonate` → **403 `FORBIDDEN_ROLE`** (Owner-only, not grantable).
Admin-role user with **no** `admin_roles` row → **403** on everything (fail-closed rule).
Denials are not audited (telemetry-sampled only); grants changes and allowed mutations always are.

## Flags

- **RBAC keys are V2 contract** — every route above currently passes with bare `requireAdmin()`; the §5 denials only exist after the capability migration. The route→key mapping here is the migration checklist (mirrors admin-permissions §2).
- Manual-payment route path needs verification against current code (named from the February audit's API outline; may not exist yet — if absent, it's a Phase 3.6 build item alongside the subscriptions cockpit).
- Seeded-review `client_contact_confirmed` and dispute `review_outcome` cross-action are V2 contract fields formalising what the chapters specify; current moderate/dispute handlers are simpler.
- The three V2 cron rows have no routes yet — they land with their engines (new-schema list in backend-processes §Flags).
