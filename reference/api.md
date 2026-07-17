# TradeLynq API Reference

All routes live under `app/api/`. Every route validates input with zod and checks authentication before touching the database. The Supabase server client (RLS-enforced) is used for user-scoped queries; the admin client (service role) is used only for privileged mutations.

**Auth conventions:**
- `requireAuth()` — any authenticated user
- `requireWorker()` — authenticated user with `role = 'worker'` and an active worker profile
- `requireHomeowner()` — authenticated user with `role = 'homeowner'`
- `requireAdmin()` — authenticated user with `role = 'admin'`
- `requireRole(['business'])` — authenticated user with `role = 'business'`
- `requireHomeownerConnectionGate(worker_id)` — homeowner auth plus connection-count gating

---

## Auth

### `POST /api/auth/assign-role`

Assigns or switches the role for the currently authenticated user. Called by the `/auth/select-role` page after signup (Google OAuth and email).

**Auth:** Any authenticated user (no role required yet).

**Request body:**
```json
{ "role": "homeowner" | "worker" | "business" }
```

**Business rules:**
- `@tradelynq.tech` email addresses are always promoted to `admin` regardless of the submitted role.
- On first assignment, a role-specific profile stub is created (`homeowner_profiles`).
- After initial role confirmation, users have a 72-hour grace period with a maximum of 2 role changes. Switching roles with active pending or accepted enquiries is blocked.
- Gracefully degrades when grace-period DB columns have not yet been migrated.

**Response:**
```json
{ "success": true, "role": "homeowner", "switched": false }
```

**Errors:** `401` unauthenticated, `409` grace period expired or active enquiries block switch, `422` invalid role, `500` server error.

---

### `POST /api/auth/complete-profile`

**Deprecated.** Use `POST /api/auth/assign-role` instead. Retained for backward compatibility. Returns a `Deprecation: true` header and a `Link` header pointing to the successor route.

**Auth:** Any authenticated user.

**Request body:**
```json
{
  "full_name": "string (min 2)",
  "phone_number": "string (optional)",
  "role": "homeowner" | "worker" (optional),
  "area": "string (optional)"
}
```

**Response:** `{ "success": true }`

---

## Workers

### `GET /api/workers/[slug]`

Fetch a single active professional's public profile, including subscription plan and approved or featured reviews.

**Auth:** Optional. Authenticated users may have contact details revealed based on their role and connection status.

**Contact gating:** `contact_phone`, `contact_whatsapp`, and `home_address` are redacted by default. They are revealed to: the worker themselves, admin users, and homeowners who already have a connection to this worker.

**Path param:** `slug` — the worker's URL slug (e.g., `johns-plumbing-a3f2`).

**Response:**
```json
{
  "worker": { "...WorkerProfile fields...", "subscription": { "...Subscription...", "plan": "...SubscriptionPlan..." } },
  "reviews": [{ "id", "reviewer_name", "star_rating", "testimonial", "status", "created_at" }],
  "contactRevealed": true
}
```

**Errors:** `404` worker not found or not active.

---

### `PATCH /api/workers/profile`

Update a section of the authenticated professional's profile. The listing must have progressed past `draft` status (onboarding must be complete).

**Auth:** `requireWorker()`

**Request body** — discriminated union on `section`:

| `section` | Accepted fields |
|-----------|-----------------|
| `business` | `business_name`, `owner_name`, `category_slug`, `service_areas[]`, `years_experience`, `business_address?`, `google_place_id?`, `latitude?`, `longitude?` |
| `about` | `bio` (20–1000 chars), `profile_photo_url?` |
| `services` | `services: [{ name, price_ttd?, description? }]` |
| `portfolio` | `portfolio_urls: string[]` (max per plan limit) |
| `areas` | `service_areas: string[]` |
| `storefront` | `tagline?`, `cover_photo_url?`, `contact_phone?`, `contact_whatsapp?`, `website_url?`, `instagram_handle?`, `business_hours?` |

**Response:** `{ "success": true, "section": "about" }`

**Errors:** `401` unauthenticated, `403` listing still in draft, `404` no worker profile, `422` validation failed.

---

## Enquiries

### `POST /api/enquiries/create`

Submit a new job enquiry from a homeowner to a professional. Creates a connection record on first contact. Sends a WhatsApp notification and an email notification to the professional (both fire-and-forget).

**Auth:** `requireHomeownerConnectionGate(worker_id)` — homeowner must be authenticated and within their free connection limit or have KYC verified.

**Request body:**
```json
{
  "worker_id": "uuid",
  "description": "string (20–2000 chars)",
  "preferred_date": "YYYY-MM-DD (optional)",
  "contact_preference": "whatsapp" | "call" | "email"
}
```

**Idempotency:** Duplicate enquiries to the same professional within 60 seconds are rejected with `409`.

**Response:** `{ "enquiry": { "...JobEnquiry fields..." } }` — HTTP `201`.

**Errors:** `400` worker not accepting enquiries, `404` professional not found, `409` duplicate enquiry, `422` validation failed.

---

### `POST /api/enquiries/[id]/accept`

Accept a pending enquiry. Only the professional who owns the enquiry may call this. The listing must be `active` and the enquiry must be in `pending` status.

**Auth:** `requireWorker()`

**Response:** `{ "success": true, "status": "accepted" }`

**Errors:** `400` bad UUID, `403` listing not active or not your enquiry, `404` enquiry not found, `409` wrong current status.

---

### `POST /api/enquiries/[id]/decline`

Decline a pending enquiry with an optional reason. Only the professional who owns the enquiry may call this.

**Auth:** `requireWorker()`

**Request body (optional):**
```json
{ "reason": "string (max 500)" }
```

**Response:** `{ "success": true, "status": "declined" }`

**Errors:** `400` bad UUID, `403` not your enquiry, `404` enquiry not found, `409` wrong current status.

---

### `POST /api/enquiries/[id]/complete`

Mark an `accepted` or `in_progress` enquiry as completed. Sets `completed_at`. Only the professional who owns the enquiry may call this.

**Auth:** `requireWorker()`

**Response:** `{ "success": true, "status": "completed" }`

**Errors:** `400` bad UUID, `403` not your enquiry, `404` enquiry not found, `409` wrong current status.

---

## Reviews

### `POST /api/reviews/submit`

Submit a review for a professional. All reviews are held at `status = 'pending'` until moderated by an admin.

**Auth:** `requireAuth()` — any authenticated user.

**Request body:**
```json
{
  "worker_id": "uuid",
  "job_enquiry_id": "uuid (optional)",
  "star_rating": 1–5,
  "testimonial": "string (20–2000 chars)"
}
```

**Business rules:**
- If `job_enquiry_id` is provided, the enquiry must belong to the submitting user, reference the same worker, and have `status = 'completed'`.
- Duplicate reviews for the same enquiry are rejected with `409`.

**Response:** `{ "review": { "...Review fields..." }, "message": "Thank you for your review!" }` — HTTP `201`.

**Errors:** `400` enquiry or worker mismatch, `403` not your enquiry, `404` not found, `409` already reviewed, `422` validation failed.

---

## Bookings

### `POST /api/bookings/create`

Convert an accepted enquiry into a confirmed booking. Optionally transitions the linked enquiry to `in_progress`. Sends a WhatsApp confirmation to the client (fire-and-forget).

**Auth:** Authenticated user who has a worker profile.

**Request body:**
```json
{
  "enquiry_id": "uuid (optional)",
  "homeowner_id": "uuid",
  "scheduled_at": "ISO 8601 datetime",
  "duration_minutes": 15–480 (default 60),
  "notes": "string max 500 (optional)"
}
```

**Response:** `{ "booking": { "...Booking fields..." } }` — HTTP `201`.

**Errors:** `400` invalid body, `401` unauthenticated, `403` no worker profile, `422` validation failed.

---

## Jobs (Business)

### `GET /api/jobs`

List all jobs for the authenticated business owner. Supports filtering and pagination.

**Auth:** `requireRole(['business'])`

**Query params:** `status?` (`enquiry` | `accepted` | `in_progress` | `completed` | `invoiced`), `from?` (ISO date), `to?` (ISO date), `limit` (1–100, default 50), `offset` (default 0).

**Response:** `{ "jobs": [...Job], "total": number }`

---

### `POST /api/jobs`

Create a new job record. Writes an initial `status_change` log entry to `job_logs`.

**Auth:** `requireRole(['business'])`

**Request body:**
```json
{
  "customer_name": "string",
  "customer_phone": "string (optional)",
  "customer_email": "email (optional)",
  "customer_address": "string (optional)",
  "service_description": "string",
  "job_value": "number (optional)",
  "source": "platform" | "whatsapp" | "phone" | "walk_in" | "referral" | "other",
  "is_external": false,
  "notes": "string (optional)",
  "enquiry_id": "uuid (optional)"
}
```

**Response:** `{ "job": { "...Job fields..." } }` — HTTP `201`.

---

### `GET /api/jobs/[id]`

Fetch a single job with its full audit log from `job_logs`.

**Auth:** `requireRole(['business'])`

**Response:** `{ "job": { "...Job fields..." }, "logs": [...JobLog] }`

**Errors:** `404` job not found or soft-deleted.

---

### `PATCH /api/jobs/[id]`

Update a job's status, customer fields, job value, or notes. Status changes enforce the state machine and are appended to `job_logs`.

**Auth:** `requireRole(['business'])`

**Valid status transitions:**

| From | To |
|------|----|
| `enquiry` | `accepted` |
| `accepted` | `in_progress`, `enquiry` |
| `in_progress` | `completed`, `accepted` |
| `completed` | `invoiced`, `in_progress` |
| `invoiced` | (terminal) |

Moving to `in_progress` sets a `completion_deadline` based on `completion_timer_hours`.

**Request body:** Any subset of `{ status?, customer_name?, customer_phone?, customer_email?, customer_address?, service_description?, job_value?, notes? }`.

**Response:** `{ "job": { "...Job fields..." } }`

---

### `DELETE /api/jobs/[id]`

Soft-delete a job by setting `deleted_at`. Appends a `deleted` log entry to `job_logs`.

**Auth:** `requireRole(['business'])`

**Response:** `{ "success": true }`

---

## Invoices (Business)

### `GET /api/invoices`

List invoices for the authenticated business with optional filtering and pagination.

**Auth:** `requireRole(['business'])`

**Query params:** `status?` (`draft` | `sent` | `viewed` | `paid` | `overdue` | `cancelled`), `from?`, `to?`, `limit` (1–100, default 50), `offset`.

**Response:** `{ "invoices": [...Invoice], "total": number }`

---

### `POST /api/invoices`

Create a new invoice in `draft` status. Enforces a monthly invoice cap based on the business tier. Invoice number is auto-generated as `INV-{YEAR}-{4-digit random}`.

**Auth:** `requireRole(['business'])`

**Request body:**
```json
{
  "job_id": "uuid (optional)",
  "customer_name": "string",
  "customer_email": "email (optional)",
  "customer_phone": "string (optional)",
  "customer_address": "string (optional)",
  "line_items": [{ "description": "string", "quantity": number, "unit_price": number, "amount": number }],
  "vat_percent": 0–100 (default 0),
  "due_date": "YYYY-MM-DD (optional)",
  "template_id": "string (optional)",
  "notes": "string (optional)"
}
```

**Response:** `{ "invoice": { "...Invoice fields..." } }` — HTTP `201`.

**Errors:** `403` monthly invoice limit reached for this tier.

---

### `GET /api/invoices/[id]`

Fetch a single invoice.

**Auth:** `requireRole(['business'])`

**Response:** `{ "invoice": { "...Invoice fields..." } }`

**Errors:** `404` not found.

---

### `PATCH /api/invoices/[id]`

Update invoice status, notes, or due date. Setting `status` to `sent`, `viewed`, or `paid` automatically stamps the corresponding timestamp field.

**Auth:** `requireRole(['business'])`

**Request body:** Any subset of `{ status?, notes?, due_date? }`.

**Response:** `{ "invoice": { "...Invoice fields..." } }`

---

### `GET /api/invoices/recurring`

List recurring invoice schedules for the business. Restricted to `pro` and `managed` tiers. Pass `?active=false` to include inactive schedules.

**Auth:** `requireRole(['business'])`

**Response:** `{ "recurring_invoices": [...RecurringInvoice] }`

**Errors:** `403` tier not pro or managed.

---

### `POST /api/invoices/recurring`

Create a new recurring invoice schedule. Restricted to `pro` and `managed` tiers.

**Auth:** `requireRole(['business'])`

**Request body:**
```json
{
  "customer_name": "string",
  "customer_email": "email (optional)",
  "customer_phone": "string (optional)",
  "customer_address": "string (optional)",
  "line_items": [...],
  "vat_percent": 0–100,
  "frequency": "weekly" | "fortnightly" | "monthly" | "quarterly" | "annually",
  "next_send_date": "YYYY-MM-DD",
  "notes": "string (optional)",
  "template_id": "string (optional)"
}
```

**Response:** `{ "recurring_invoice": { "...RecurringInvoice fields..." } }` — HTTP `201`.

**Errors:** `403` tier not pro or managed.

---

## Catalogue

### `GET /api/catalogue`

Public feed of approved catalogue posts using cursor-based pagination.

**Auth:** None required.

**Query params:** `category?`, `location?`, `q?` (text search against caption and tags), `business_id?`, `cursor?` (ISO datetime for next-page token), `limit` (1–50, default 20).

**Response:** `{ "posts": [...CataloguePost joined with business_profiles], "nextCursor": "ISO datetime" | null }`

---

### `POST /api/catalogue`

Create a new catalogue post for a business the authenticated user owns.

**Auth:** `requireAuth()`

**Request body:**
```json
{
  "business_id": "uuid",
  "image_urls": ["url", ...] (1–6 URLs),
  "primary_image": "url (optional)",
  "caption": "string max 500 (optional)",
  "category": "string",
  "tags": ["string"] (max 10),
  "location": "string max 200 (optional)"
}
```

**Response:** `{ "post": { "...CataloguePost fields..." } }` — HTTP `201`.

**Errors:** `403` business not found or not owned by this user.

---

### `GET /api/catalogue/[id]`

Fetch a single approved catalogue post.

**Auth:** None required.

**Response:** `{ "post": { "...CataloguePost fields...", "business_profiles": {...} } }`

**Errors:** `404` not found or not approved.

---

### `DELETE /api/catalogue/[id]`

Soft-delete a post by setting `is_approved = false`. Allowed for: the original poster, the business owner, or an admin.

**Auth:** `requireAuth()`

**Response:** `{ "success": true }`

**Errors:** `403` not authorised, `404` not found.

---

## Connections

### `POST /api/connections`

Create a connection between a homeowner and a professional, unlocking contact information. The first 2 connections are free; beyond that, `kyc_status = 'verified'` is required. Duplicate connections are treated as a no-op.

**Auth:** `requireHomeownerConnectionGate(worker_id)`

**Request body:**
```json
{ "worker_id": "uuid" }
```

**Response:**
```json
{
  "success": true,
  "existing": false,
  "connectionId": "uuid",
  "connection_count": 1,
  "kyc_required": false
}
```

---

## Homeowners

### `POST /api/homeowners/saved-workers`

Toggle a professional in the homeowner's saved list. Adds if not present; removes if already saved.

**Auth:** `requireHomeowner()`

**Request body:**
```json
{ "worker_id": "uuid" }
```

**Response:**
```json
{ "saved": true, "saved_worker_ids": ["uuid", "..."], "count": 3 }
```

---

### `POST /api/homeowner/kyc`

Submit KYC identity documents for homeowner verification. Status is forced to `submitted` server-side; the client cannot self-assign `verified`.

**Auth:** `requireHomeowner()`

**Request body:**
```json
{
  "id_document_1_path": "Supabase storage path or full URL",
  "id_document_2_path": "Supabase storage path or full URL",
  "selfie_path": "Supabase storage path or full URL",
  "date_of_birth": "YYYY-MM-DD",
  "verified_address": "string",
  "phone_number": "string"
}
```

**Business rules:** Submitter must be at least 18 years old. Resubmission is only allowed from `not_required`, `pending`, or `rejected` status.

**Response:** `{ "success": true, "status": "submitted" }`

**Errors:** `409` cannot resubmit from current status, `422` under 18 or validation failed.

---

## Legal

### `GET /api/legal/status`

Returns which required legal documents the authenticated user has not yet accepted.

**Auth:** `requireAuth()`

**Response:**
```json
{ "missing_documents": ["privacy", "terms"], "accepted": false }
```

---

### `POST /api/legal/accept`

Record the authenticated user's acceptance of one or more legal documents. Upserts on `(user_id, doc_type)` — re-accepting an already-accepted document is safe.

**Auth:** `requireAuth()`

**Request body:**
```json
{ "documents": ["privacy", "eula", "terms", "reviews"] }
```

**Response:**
```json
{
  "success": true,
  "accepted_documents": ["privacy"],
  "missing_documents": ["eula", "terms"]
}
```

---

## Account

### `PATCH /api/account/phone`

Update the authenticated user's phone number. Sets `phone_verified = false` to require re-verification.

**Auth:** `requireAuth()`

**Request body:**
```json
{ "phone_number": "string" }
```

**Response:** `{ "success": true, "phone_number": "+18681234567", "phone_verified": false }`

---

## Ads

### `GET /api/ads`

Fetch a single active ad campaign for a placement zone using weighted random selection. Atomically increments the impression counter via RPC.

**Auth:** None required.

**Query params:** `zone` (`sidebar` | `header` | `category` | `search` | `home`, default `sidebar`), `type` (`banner` | `category_sponsor` | `worker_boost`, default `banner`).

**Response:**
```json
{ "ad": { "id", "company_name", "creative_url", "link_url", "ad_type" } }
```

Returns `{ "ad": null }` when no active campaigns match.

---

### `POST /api/ads`

Track a click on an ad. Atomically increments the click counter via RPC.

**Auth:** None required.

**Request body:**
```json
{ "id": "uuid (campaign ID)" }
```

**Response:** `{ "success": true }`

---

## Feedback

### `POST /api/feedback`

Submit a feedback report. Sends a formatted HTML email via Resend to the internal feedback address. Rate-limited to 5 requests per minute per IP.

**Auth:** None required.

**Request body:**
```json
{
  "name": "string (max 120)",
  "email": "email",
  "type": "Bug Report" | "Feature Request" | "General Feedback" | "Compliment",
  "rating": 1–5,
  "message": "string (10–5000)"
}
```

**Response:** `{ "ok": true }`

**Errors:** `422` validation failed, `429` rate limited.

---

## Insurance

### `POST /api/insurance/log-referral-click`

Record a click on the insurance referral link from a professional's profile. Fire-and-forget analytics; errors are swallowed so they do not disrupt the user experience.

**Auth:** Any authenticated user.

**Request body:**
```json
{ "worker_id": "uuid" }
```

**Response:** `{ "success": true }`

---

## Chatbot

### `POST /api/chatbot`

Send a message to the LynQ conversational assistant. Backed by the Anthropic API (`claude-haiku-4-5-20251001`). Falls back to a static response if `ANTHROPIC_API_KEY` is absent. Rate-limited to 10 requests per minute per IP. Only the last 10 messages in the conversation are forwarded to control costs.

**Auth:** None required.

**Request body:**
```json
{
  "messages": [
    { "role": "user" | "assistant", "content": "string (max 500)" }
  ]
}
```

(1–20 messages per request.)

**Response:**
```json
{ "message": "string", "actions": ["contact"] }
```

`actions` contains zero or more action tags parsed from the model response (e.g., `contact`, `search`).

**Errors:** `400` invalid body, `429` rate limited.

---

## Admin

All admin routes require `requireAdmin()`. The authenticated user's `role` must equal `admin`.

### `GET /api/admin/ads`

List all sponsor campaigns in reverse-chronological order.

**Response:** `{ "campaigns": [...SponsorCampaign] }`

---

### `POST /api/admin/ads`

Create a new sponsor campaign. Writes an audit log entry.

**Request body:**
```json
{
  "company_name": "string",
  "contact_email": "email",
  "ad_type": "banner" | "category_sponsor" | "worker_boost",
  "placement_zone": "string (optional)",
  "creative_url": "url (optional)",
  "link_url": "url (optional)",
  "amount_paid_ttd": "number (optional)",
  "starts_at": "ISO datetime",
  "ends_at": "ISO datetime",
  "is_active": "boolean (optional)",
  "weight": 1–100 (optional),
  "package_id": "uuid (optional)"
}
```

**Response:** `{ "campaign": { "...SponsorCampaign fields..." } }` — HTTP `201`.

---

### `PATCH /api/admin/ads`

Update an existing sponsor campaign. The `id` field identifies the record. Writes an audit log entry.

**Request body:** `{ "id": "uuid", ...any POST fields }`.

**Response:** `{ "campaign": { "...SponsorCampaign fields..." } }`

---

### `POST /api/admin/workers/[id]/status`

Update a worker's `listing_status`. When set to `active`, sends a "listing approved" email to the worker (fire-and-forget). Writes an audit log entry.

**Request body:**
```json
{ "status": "active" | "suspended" | "deleted" }
```

**Response:** `{ "ok": true }`

---

### `POST /api/admin/workers/[id]/verify`

Mark a worker's national ID or insurance certificate as verified. Writes an audit log entry.

**Request body:**
```json
{ "type": "national_id" | "insurance" }
```

**Response:** `{ "success": true }`

---

### `POST /api/admin/reviews/[id]/moderate`

Approve or reject a pending review. Updates `moderated_at` and `moderated_by`. Writes an audit log entry.

**Request body:**
```json
{ "status": "approved" | "rejected" }
```

**Response:** `{ "ok": true }`

---

### `POST /api/admin/kyc`

Approve or reject a homeowner's KYC submission. On approval, sets `kyc_verified_at`, `kyc_verified_by`, and flips `profiles.phone_verified = true`. Writes an audit log entry.

**Request body:**
```json
{ "user_id": "uuid", "action": "verify" | "reject" }
```

**Response:** `{ "success": true, "status": "verified" | "rejected" }`

---

### `POST /api/admin/businesses/[id]/status`

Update a business listing's `listing_status`. When set to `active`, sends an approval email (fire-and-forget). Writes an audit log entry.

**Request body:**
```json
{ "status": "active" | "suspended" }
```

**Response:** `{ "ok": true }`

---

### `PATCH /api/admin/users/[id]`

Update a user's `role` or `account_status`. At least one field must be provided.

**Request body:**
```json
{
  "role": "homeowner" | "worker" | "admin" | "business" (optional),
  "account_status": "active" | "suspended" | "pending" | "deleted" (optional)
}
```

**Response:** `{ "user": { "id", "email", "full_name", "role", "account_status", "email_verified", "phone_verified", "role_confirmed", "phone_number", "created_at" } }`

---

## Cron

### `GET /api/cron/reminders`

Sends WhatsApp appointment reminders. Checks two windows per run:
- **24h reminder:** confirmed bookings scheduled 23–25 hours from now where `reminder_24h_sent = false`.
- **1h reminder:** confirmed bookings scheduled 55–75 minutes from now where `reminder_1h_sent = false`.

Configured to run hourly via `vercel.json` cron schedule `0 * * * *`.

**Auth:** `x-cron-secret` request header must match the `CRON_SECRET` environment variable. The secret must only ever be passed in a header, never a query parameter.

**Response:**
```json
{ "ok": true, "reminders_24h": 2, "reminders_1h": 0, "checked_at": "ISO datetime" }
```

**Errors:** `403` missing or incorrect secret.

---

## Health

### `GET /api/health`

Platform health check for uptime monitoring. Queries the `categories` table and reports DB connectivity and latency. No authentication required.

**Response (200 — healthy):**
```json
{
  "status": "ok",
  "db": "connected",
  "db_latency_ms": 42,
  "total_ms": 45,
  "timestamp": "ISO datetime",
  "version": "deployed" | "dev"
}
```

**Response (503 — degraded):** Same shape with `"status": "degraded"` and `"db": "error"`.
