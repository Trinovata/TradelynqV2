# API Examples — Commerce & Public Surfaces

*Request/response packs for Stripe billing, the merch store, ads (today's serving + the H1 self-serve contract), public token routes (quote/invoice), catalogue, chatbot, feedback, referrals, and health. Sources: `docs/api.md` for the long-standing routes, [14-ADS-PLATFORM](../14-ADS-PLATFORM.md) §14.3 for the Stage-1 contract (marked **H1 contract** where not yet code), [08-FLOWS](../08-FLOWS.md) §8.3/8.4/8.7, the store-order spec (`docs/plans/2026-03-27-pending-work-plan.md`, implemented), and [backend-processes](backend-processes.md) for the Stripe consumer. Error shapes are the V2 taxonomy contract.*

## 1. Stripe billing

### 1.1 Checkout session
```http
POST /api/payments/stripe/checkout
{ "tier": "growth", "period": "monthly", "account_type": "sole_trader", "pioneer": true }
```
**200** `{ "url": "https://checkout.stripe.com/c/pay/cs_live_…" }` — the session bundles the registration fee (one-time line) + the tier subscription; Pioneer eligibility is checked server-side against **both caps** (180 total, 3 per category) before session creation:
**409** `{ "code": "CONFLICT_STATE", "error": "The Pioneer Programme is full for your category.", "details": { "category": "plumber", "category_used": 3 } }`
Registered accounts add the `acct_registered_100` item at checkout ([backend-processes §2](backend-processes.md)).

### 1.2 Customer portal
`POST /api/payments/stripe/portal` → **200** `{ "url": "https://billing.stripe.com/p/session/…" }` — plan changes, payment methods, cancellation all happen in-portal; our state follows via webhook.

### 1.3 Webhook (consumed events)
`POST /api/payments/stripe/webhook` — signature-verified, event-ledger idempotent. The five consumed events and their state mutations are specified in [backend-processes §1.1](backend-processes.md); everything else ACKs 200 unprocessed. Unsigned/bad signature → **400** (Stripe retries signed only).

## 2. Merch store

### 2.1 Order (public or authenticated)
```http
POST /api/store/order
{ "product_id": "polo-navy", "product_name": "TradeLynq Polo — Navy",
  "product_price_ttd": 180, "branding": "tradelynq", "quantity": 2,
  "full_name": "Jordan Hamlett", "email": "jordan@example.com",
  "phone": "+1 868 761 4402", "size": "L", "color_preference": "Navy",
  "notes": "Second polo in XL if L runs small" }
```
**201** `{ "success": true, "orderId": "ord_8f21…" }`
Server validates `product_id` + price against the catalogue (client price is display only); quantity 1–20. Side effects: customer receipt ✉ (reference, delivery window 5–7/10–14 days, WhatsApp follow-up link) + admin alert ✉ → `/admin/orders` queue. **Authenticated calls (bearer — the RN Pro Shop path) attach `user_id`** so orders join the professional's record (closes the guest-order TODO; V2 contract).
Payment is off-app (bank transfer / WiPay link / cash on delivery < TTD $500) — recorded at confirmation by admin, per [Master §9.5](../../master/09-OPERATIONS.md).

## 3. Ads

### 3.1 Serving (live today)
`GET /api/ads?zone=search&type=banner` → **200** `{ "ad": { "id": "…", "company_name": "Caribbean Hardware Ltd", "creative_url": "…", "link_url": "…", "ad_type": "banner" } }` or `{ "ad": null }` — weighted random within the zone's active window; impression counted atomically on selection. Click: `POST /api/ads` `{ "id": "…" }` → `{ "success": true }`.
*V2 serving deltas ([14 §14.5](../14-ADS-PLATFORM.md)): impression counting moves client-side to the 50%-visible-1s rule (`ad_impression` event + RPC), frequency cap ≤3/session, pacing across the window.*

### 3.2 Self-serve campaigns (**H1 contract** — Registered Businesses only)
`POST /api/ads/campaigns` `{ "zone": "search", "category": "plumber", "area": "east", "package_id": "wk_search", "creative_upload_id": "…", "link_url": "https://…", "start_date": "2026-10-05" }` → **201** `{ "campaign": { "status": "submitted" } }` → admin review queue → `approved|rejected{reason}` → serves on schedule. Non-registered → **403 `FORBIDDEN_ROLE`** `{ "error": "Advertising is available to Registered Business accounts.", "details": { "path": "/for-professionals/register-your-business" } }`. Advertiser analytics: `GET /api/ads/campaigns/[id]/stats` → daily `{ impressions, clicks, ctr }` (their campaigns only).

## 4. Public token routes (no auth — WhatsApp-first document actions)

### 4.1 Quote view & respond
`GET /api/public/quote/qt_tok_…` → **200** — the QuoteDocument payload (professional identity + letterhead tier, line items, mono totals, validity, status).
```http
POST /api/public/quote/qt_tok_…/respond     { "response": "accepted", "note": "Saturday works. See you then." }
```
**200** `{ "success": true, "status": "accepted" }` — idempotent: a second submit returns **200** with the recorded response + `responded_at` (never an error; double-taps from WhatsApp are normal). Expired validity → **409 `CONFLICT_STATE`** `{ "error": "This quote expired on 31 July — message the professional on WhatsApp for a fresh one.", "details": { "expired_at": "…" } }`. Invalid/unknown token → **404 `NOT_FOUND`** (constant-time compare, rate-limited — token routes are the platform's most exposed surface).

### 4.2 Invoice view & acknowledge
`GET /api/public/invoice/inv_tok_…` → InvoiceDocument payload + payment instructions block. First open stamps `viewed_at` (once) → professional's `invoice_viewed` event. `POST …/acknowledge` → **200** `{ "acknowledged": true }` — records receipt, idempotent.

## 5. Catalogue

`GET /api/catalogue?category=plumber&limit=20&cursor=2026-07-15T10:22:00Z` → **200** `{ "posts": [ { "id": "…", "image_urls": ["…"], "caption": "Full bathroom refit — Curepe", "business_profiles": { "company_name": "…", "slug": "…" }, "created_at": "…" } ], "nextCursor": "2026-07-11T08:40:12Z" }` — cursor = the last row's `created_at`; `null` cursor ends the feed. Create requires auth + ownership; delete soft-hides via `is_approved=false` (poster, owner, or admin).

## 6. Chatbot, feedback, referrals, health

**Lynq** `POST /api/chatbot` `{ "messages": [{ "role": "user", "content": "I need a photographer for a christening in Maraval next month" }] }` → streaming text + `{ "actions": ["search"] }` action tags (client navigates); ≤20 messages/session, last 10 forwarded, 10/min rate limit, graceful static fallback without an API key.
**Feedback** `POST /api/feedback` `{ "name": "…", "email": "…", "type": "Bug Report", "rating": 4, "message": "Search filters reset when I go back from a profile." }` → **200** `{ "ok": true }` (5/min/IP).
**Referrals** `POST /api/referrals/record` `{ "code": "JOHN-PLMB" }` at signup → attribution row; `GET /api/workers/referral` → the professional's code + referred list + credit states.
**Health** `GET /api/health` → `{ "status": "ok", "db": "connected", "db_latency_ms": 42 }` (503 degraded variant) — extended in V2 with cron staleness ([backend-processes §8](backend-processes.md)).

## Flags

- §3.2 and the advertiser stats route are the **H1 contract** from chapter 14 — no code exists yet; the serving routes (§3.1) are live code.
- Store-order authenticated attach (`user_id` via bearer) is V2 contract; today's route is guest-only — the RN checkout task ([11 Phase 3M.5](../11-EXECUTION-ROADMAP.md)) lands both sides.
- Checkout body (`tier/period/account_type/pioneer`) reflects the V2 Pioneer/crossover contract; current checkout predates Pioneer — verify the live request shape during Phase 2.10 and migrate.
- Quote-expiry enforcement on the token route needs the `expired` sweep from [08 §8.3](../08-FLOWS.md) — confirm a `valid_until` check exists in the current handler (not verified in code this pass).
