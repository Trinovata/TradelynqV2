# API Examples — Professional Operations

*Request/response example packs for the professional-operations domain: jobs, invoices (+PDF/send/recurring), quotes, CRM, credits, AI tools, offerings, and Enterprise webhooks — the money-adjacent API surface. Every example uses realistic Trinidad & Tobago data (real areas, TTD integer amounts, 868 phone formats). Field names are verified against route code where it exists (noted per section); error responses show the [canonical taxonomy](../09-BACKEND-PLATFORM.md#91-api-contract-standard) — **current code returns bare `{ error }` without `code`; the shapes below are the V2 contract that the taxonomy migration delivers** (flagged in §Flags). Auth: all routes here require a professional session (cookie or `Authorization: Bearer <supabase JWT>` per the mobile-parity rule).*

## 1. Jobs (`/api/jobs`) — verified against code + docs/api.md

### 1.1 Create

```http
POST /api/jobs
```
```json
{
  "customer_name": "Alicia Ramkissoon",
  "customer_phone": "+1 868 355 2214",
  "customer_email": "alicia.r@example.com",
  "customer_address": "12 Eastern Main Road, Arima",
  "service_description": "Replace kitchen sink mixer and check under-counter leak",
  "job_value": 850,
  "source": "whatsapp",
  "is_external": true,
  "notes": "Prefers weekday mornings",
  "enquiry_id": null
}
```
**201**
```json
{ "job": { "id": "1a7f…", "status": "enquiry", "source": "whatsapp", "job_value": 850,
           "completion_timer_hours": 72, "created_at": "2026-07-17T14:03:22Z", "…": "…" } }
```
Side effects: `job_logs` row (`status_change`, null→enquiry) · `job_status_changed` analytics event.

### 1.2 List with filters

```http
GET /api/jobs?status=in_progress&from=2026-07-01&limit=20&offset=0
```
**200** `{ "jobs": [ … ], "total": 4 }` — `limit` 1–100 (default 50).

### 1.3 Status transition (the guarded machine)

```http
PATCH /api/jobs/1a7f…   { "status": "accepted" }
```
**200** — the job with `accepted_at` stamped. Legal moves only: `enquiry→accepted`, `accepted→in_progress|enquiry`, `in_progress→completed|accepted`, `completed→invoiced|in_progress`. Moving to `in_progress` stamps `completion_deadline = now + completion_timer_hours`.

**Illegal transition — 409**
```json
{ "code": "CONFLICT_STATE", "error": "A job in 'enquiry' can't move to 'completed'.",
  "details": { "current": "enquiry", "attempted": "completed", "allowed": ["accepted"] } }
```

### 1.4 Soft delete
`DELETE /api/jobs/1a7f…` → **200** `{ "success": true }` — sets `deleted_at`, appends a `deleted` log; the job vanishes from all lists but history survives.

## 2. Invoices (`/api/invoices`) — verified against code + docs/api.md

### 2.1 Create (draft)

```json
{
  "job_id": "1a7f…",
  "customer_name": "Alicia Ramkissoon",
  "customer_email": "alicia.r@example.com",
  "line_items": [
    { "description": "Kitchen mixer supply & install", "quantity": 1, "unit_price": 650, "amount": 650 },
    { "description": "Leak inspection & seal", "quantity": 1, "unit_price": 200, "amount": 200 }
  ],
  "vat_percent": 0,
  "due_date": "2026-07-31",
  "notes": "Payment by bank transfer or cash on completion."
}
```
**201** — invoice with server-computed `subtotal: 850`, `vat_amount: 0`, `total: 850`, generated `invoice_number: "INV-2026-4821"`, `status: "draft"`, `public_token`. **Client totals are previews only; the server recomputes** (V2 rule).

**Growth monthly cap — 403**
```json
{ "code": "TIER_UPGRADE_REQUIRED", "error": "You've reached Growth's 30 invoices this month.",
  "details": { "feature": "invoice_cap", "used": 30, "cap": 30, "upgrade": "studio" } }
```

### 2.2 Send
```http
POST /api/invoices/9c31…/send
```
**200** `{ "success": true, "sent_at": "…", "public_url": "https://tradelynq.tech/i/inv_tok_…" }` — status → `sent`, email fired with the public link + PDF, ⚡ Enterprise webhook `invoice.sent`. Re-sending an already-sent invoice → **409 `DUPLICATE`** with the original `sent_at`.

### 2.3 PDF
`GET /api/invoices/9c31…/pdf` → **200** `application/pdf` — rendered from the same InvoiceDocument component as the web token page, tier letterhead applied via `getDocumentBranding(tier)`.

### 2.4 Status updates
`PATCH /api/invoices/9c31…` `{ "status": "paid" }` → stamps `paid_at`, emits `invoice_paid`, ⚡ webhook, CRM timeline entry. Cancel requires ConfirmDialog client-side; server accepts `{ "status": "cancelled" }` from any non-paid state.

### 2.5 Recurring (Pro+)
```http
POST /api/invoices/recurring
```
Body = invoice fields + `"frequency": "monthly"`, `"next_send_date": "2026-08-01"`. Below Pro → **403 `TIER_UPGRADE_REQUIRED`** `{ details: { feature: "recurring_invoices", upgrade: "pro" } }`.

## 3. Quotes (`/api/quotes`) — verified against route code 17 Jul

### 3.1 Create (draft)

```json
{
  "job_id": null,
  "customer_name": "Dev Maharaj",
  "customer_email": "dev.m@example.com",
  "customer_phone": "+1 868 682 9917",
  "line_items": [
    { "description": "3-zone AC service (deep clean)", "quantity": 3, "unit_price": 250, "amount": 750 }
  ],
  "subtotal": 750,
  "vat_percent": 0,
  "vat_amount": 0,
  "total": 750,
  "valid_until": "2026-07-31",
  "notes": "Price includes gas top-up if needed."
}
```
**201** `{ "quote": { "id": "qt_…", "status": "draft", "public_token": "…", "…": "…" } }`
*Current code:* `subtotal`/`vat_amount`/`total` are integers, validated client-supplied; **V2 moves totals to server recompute** (same rule as invoices — flagged).

### 3.2 Send
`POST /api/quotes/qt_…/send` → **200** with the customer link `https://tradelynq.tech/q/<public_token>` — status `sent`, email + optional WhatsApp share, `quote_sent` event. Sent quotes are immutable; revising = duplicate-as-new-draft (supersede link, [08 §8.3](../08-FLOWS.md)).

### 3.3 Customer response (professional's view)
`GET /api/quotes/qt_…` after response → `{ "quote": { "status": "accepted", "responded_at": "…", "response_note": null } }` → the `Convert to job` action carries `customer_*`, `line_items`, `total` into `POST /api/jobs` atomically (server route performs both writes in one transaction — V2 contract).

## 4. CRM (`/api/crm/contacts`) — Studio+ (`requireTierFeature('crm')`)

### 4.1 Below tier — the gate every CRM route returns
**403**
```json
{ "code": "TIER_UPGRADE_REQUIRED", "error": "Client CRM is part of Studio and above.",
  "details": { "feature": "crm", "current_tier": "growth", "upgrade": "studio" } }
```

### 4.2 List / search
`GET /api/crm/contacts?q=ramkissoon&limit=25` → **200**
```json
{ "contacts": [ { "id": "ct_…", "name": "Alicia Ramkissoon", "phone": "+1 868 355 2214",
    "email": "alicia.r@example.com", "area": "Arima", "tags": ["repeat","ac"],
    "jobs_count": 3, "lifetime_value": 2600, "last_activity_at": "2026-07-15T…",
    "origin": "enquiry_sync" } ], "total": 1 }
```
Auto-synced rows (`origin: "enquiry_sync"`, trigger-created) are read-only on identity fields; manual contacts fully editable.

### 4.3 Timeline
`GET /api/crm/contacts/ct_…/timeline?limit=50` → **200** `{ "events": [ { "kind": "invoice_paid", "ref_id": "9c31…", "summary": "Invoice INV-2026-4821 paid — TTD $850", "at": "…" }, { "kind": "enquiry", … }, { "kind": "note", "body": "Prefers WhatsApp before 5pm", … } ] }` — interleaved enquiries/quotes/jobs/invoices/notes, newest first, cursor-paginated.

## 5. Credits (`/api/credits/*`, `/api/tools/ai-reply`) — ai-reply verified against code 17 Jul

### 5.1 Balance
`GET /api/credits/balance` → **200**
```json
{ "balance": 137, "monthly_allowance": 200, "allowance_used": 63,
  "tier": "studio", "unlimited": false, "renews_at": "2026-08-01T00:00:00Z" }
```

### 5.2 Spend (AI reply draft — 2 credits, Studio+, rate-limited `ai_tool`)
```http
POST /api/tools/ai-reply
{ "enquiry_text": "Hi, I need my AC units serviced before Divali — 3 units, Chaguanas.", 
  "context": "AC installation and servicing, 8 years, serves Central" }
```
**200** `{ "draft": "Good afternoon, and thanks for reaching out…", "credits_used": 2 }`
Deduction happens **before** the AI call via atomic `deduct_tool_credits` (`requireCredits(userId, 2, 'ai_reply_draft')`); a provider failure after deduction returns a fallback draft — **flagged: V2 should refund the deduction on provider failure** (current code does not).

**Insufficient credits — 403**
```json
{ "code": "INSUFFICIENT_CREDITS", "error": "This needs 2 credits — you have 1.",
  "details": { "required": 2, "balance": 1, "bundles_url": "/tools/credits" } }
```

### 5.3 Bundles & history
`GET /api/credits/bundles` → the three purchasable bundles (`b100` TTD $150 · `b300` $400 · `b1000` $1,000). `GET /api/credits/history?limit=50` → ledger rows `{ kind: "allowance"|"purchase"|"spend", delta, balance_after, action|bundle, at }` — every row mono-rendered client-side.

## 6. Offerings (`/api/workers/offerings`, `/api/business/offerings`) — converging pair

CRUD is identical in shape across both stacks (the consolidation target): `POST` `{ "title": "Gel manicure — full set", "description": "…", "price_ttd": 180, "unit": "per session", "category_id": "…", "is_published": true }` → **201**. `PATCH /…/[id]` partial updates; `DELETE` unpublishes then soft-deletes. **V2 contract:** one `/api/professional/offerings` route serves both roles; the two current routes become aliases until Phase 5 (flagged).

## 7. Enterprise webhooks (`/api/enterprise/webhooks`) — Enterprise tier only

### 7.1 Config CRUD
`POST` `{ "url": "https://ops.maharajac.com/hooks/tradelynq", "events": ["invoice.paid","job.completed"] }` → **201** `{ "webhook": { "id": "wh_…", "url": "…", "events": […], "active": true }, "secret": "whsec_9f2…" }` — **the secret is returned once, at creation, never again.** Below Enterprise → 403 `TIER_UPGRADE_REQUIRED { feature: "webhooks" }`.

### 7.2 Test delivery
`POST /api/enterprise/webhooks/wh_…/test` → sends a signed `test.ping` to the URL, returns `{ "delivered": true, "status_code": 200, "duration_ms": 412 }` (or the failure detail).

### 7.3 The outbound contract (what the customer's endpoint receives)

```http
POST https://ops.maharajac.com/hooks/tradelynq
X-TradeLynq-Event: invoice.paid
X-TradeLynq-Delivery: 018f3c…-…
X-TradeLynq-Signature: t=1752771802,v1=6b1cbb…
Content-Type: application/json
```
```json
{ "id": "evt_018f3c…", "event": "invoice.paid", "created_at": "2026-07-17T17:43:22Z",
  "data": { "invoice_id": "9c31…", "invoice_number": "INV-2026-4821",
             "total": 850, "paid_at": "2026-07-17T17:43:20Z", "job_id": "1a7f…" } }
```

**Signature verification (worked example, Node):**
```ts
const [t, v1] = sigHeader.split(',').map(p => p.split('=')[1])
const expected = crypto.createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex')
const fresh = Math.abs(Date.now()/1000 - Number(t)) < 300   // 5-minute replay window
const valid = fresh && crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expected))
```
Retries: 1m/5m/30m/2h/12h, same `id` every attempt (receivers dedupe on it); 5 consecutive failures auto-disables the config + notifies ([backend-processes §6](backend-processes.md)).

## Flags

- **Taxonomy migration confirmed necessary:** quotes and ai-reply routes (read 17 Jul) return bare `{ error }` / `{ error, details }` with mixed 400s — no `code` field anywhere yet. Every example above shows the V2 contract; the migration is [09 §9.1](../09-BACKEND-PLATFORM.md) + a call-site sweep.
- **Quotes are `requireRole(['business'])` today** — sole traders (worker role) cannot quote. Consolidation Phase 2 must open quotes to both roles (the [05](../05-SITE-PROFESSIONAL.md) workspace assumes it). High-impact gap.
- **Quote totals are client-supplied** in current code (integers, validated but trusted); V2 moves totals to server recompute like invoices.
- **ai-reply deducts before the provider call and does not refund on provider failure** — 2 credits can vanish for a fallback string. V2: refund on non-OK provider response (one ledger `refund` row).
- **ai-reply gates on `requireTierFeature('crm')`** as a proxy for Studio+ — works today because the flags coincide, but a dedicated `ai_tools` feature flag is cleaner; note for the tier-flag shape.
- Offerings route unification is a V2 contract, not current code (two parallel routes exist).
- CRM `lifetime_value`/`jobs_count` field names extrapolated from the chapter + trigger design — verify against `client_contacts` migration columns during build (marked here so nobody assumes).
