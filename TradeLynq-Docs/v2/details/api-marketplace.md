# API Examples — Marketplace Core

*Request/response packs for the marketplace domain: auth & account, professional profiles, enquiries, bookings, connections, reviews, saved professionals, and legal acceptance — the core-loop API. Field truth from `docs/api.md` (which documents these longest-established routes in depth) cross-checked with [08-FLOWS](../08-FLOWS.md); error shapes show the V2 taxonomy contract (current code predates the `code` field — see the standing flag in [api-operations.md](api-operations.md)). Realistic T&T data throughout.*

## 1. Auth & account

### 1.1 Assign role
```http
POST /api/auth/assign-role     { "role": "worker" }
```
**200** `{ "success": true, "role": "worker", "switched": false }`
Rules encoded server-side: `@tradelynq.tech` emails force-promote to admin · first assignment creates the role's profile stub · 72h grace window, max 2 switches · switching with active pending/accepted enquiries blocked:
**409** `{ "code": "CONFLICT_STATE", "error": "You have active enquiries — finish or cancel them before changing role.", "details": { "active_enquiries": 2 } }`
Grace expired: **409** `{ "code": "CONFLICT_STATE", "error": "Your role choice is locked — contact support to change it.", "details": { "reason": "grace_expired" } }`
*V2 addition (account-types Phase B): body accepts `"subtype": "student_entrepreneur" | "sole_trader" | "registered_business"` for professional roles; student/registered route into their review tracks ([08 §8.6](../08-FLOWS.md)).*

### 1.2 Phone OTP
`POST /api/account/phone/send-otp` `{ "phone_number": "+1 868 355 2214" }` → **200** `{ "sent": true, "expires_in": 600 }` (rate-limited hard: 3/hour).
`POST /api/account/phone/verify-otp` `{ "code": "482913" }` → **200** `{ "verified": true }` → sets `phone_verified`, feeds the verification ladder. Wrong code: **422 `INVALID_INPUT`** `{ details: { attempts_left: 2 } }`.

## 2. Professional profiles

### 2.1 Public storefront payload
```http
GET /api/workers/johns-plumbing-a3f2
```
**200** — profile + subscription plan + approved/featured reviews + `contactRevealed` flag. **The redaction rule (D13):** `contact_phone`, `contact_whatsapp`, `home_address` are **absent from the payload** unless the caller is the owner, an admin, or a customer with an existing connection — server-side redaction at the query, never CSS.
```json
{ "worker": { "business_name": "John's Plumbing", "owner_name": "John Baptiste",
    "category": { "slug": "plumber", "name": "Plumbing" }, "service_areas": ["Arima","Sangre Grande"],
    "average_rating": 4.8, "review_count": 23, "services": [ { "name": "Emergency call-out", "price_ttd": 300 } ],
    "verification": { "id_verified": true, "insured": true, "fully_verified": false },
    "subscription": { "tier": "growth", "active": true } },
  "reviews": [ { "reviewer_name": "Alicia R.", "star_rating": 5, "testimonial": "…", "created_at": "…" } ],
  "distribution": { "5": 18, "4": 4, "3": 1, "2": 0, "1": 0 },
  "contactRevealed": false }
```
*(`distribution` is the D40 addition — counts always present from the first approved review; `average_rating` null until `review_count ≥ 3`.)*
Inactive/suspended slug → **404 `NOT_FOUND`** (indistinguishable from never-existed — no status leakage).

### 2.2 Sectioned profile update
`PATCH /api/workers/profile` — discriminated on `section`: `business` | `about` (bio 20–1000 + photo) | `services` | `portfolio` (plan-capped) | `areas` | `storefront` (tagline, cover, contact, hours, links). Draft listings → **403** `{ "code": "CONFLICT_STATE", "error": "Finish onboarding before editing sections." }`. Portfolio over plan cap → **403 `TIER_UPGRADE_REQUIRED`** `{ details: { feature: "portfolio_photos", cap: 10 } }`.

## 3. The contact gate walkthrough (the platform's signature sequence)

State: customer with `connection_count = 2`, `kyc_status = "not_required"`.

**① Reveal attempt** `POST /api/connections` `{ "worker_id": "…" }` →
**403** `{ "code": "KYC_REQUIRED", "error": "You've used your 2 free contact reveals. A quick identity check unlocks unlimited contact.", "details": { "connection_count": 2, "verify_url": "/settings/verify" } }`

**② KYC submit** `POST /api/homeowner/kyc`
```json
{ "id_document_1_path": "kyc/8c2e…/primary-1752771000.jpg",
  "id_document_2_path": "kyc/8c2e…/secondary-1752771030.jpg",
  "selfie_path": "kyc/8c2e…/selfie-1752771060.jpg",
  "date_of_birth": "1994-03-12", "verified_address": "45 Saddle Road, Maraval",
  "phone_number": "+1 868 355 2214" }
```
**200** `{ "success": true, "status": "submitted" }` — status is **server-forced** to `submitted`; under-18 → **422 `INVALID_INPUT`** `{ "error": "You must be 18 or older to verify." }`; resubmission from `verified` → **409 `CONFLICT_STATE`**.

**③ Post-approval reveal** (same call as ①) → **200**
```json
{ "success": true, "existing": false, "connectionId": "…", "connection_count": 3, "kyc_required": false }
```
Duplicate reveal of the same professional → **200** with `"existing": true` — a no-op that never burns the counter. Gate states summary: counts 0/1 → free reveal · count 2 + unverified → KYC_REQUIRED · verified → unlimited.

## 4. Enquiries

### 4.1 Create
```http
POST /api/enquiries/create
{ "worker_id": "…", "description": "Bathroom tap leaking at the base, needs re-seating or replacement. Ground-floor apartment in Curepe.",
  "preferred_date": "2026-07-21", "contact_preference": "whatsapp" }
```
**201** `{ "enquiry": { "id": "enq_…", "status": "pending", "…": "…" } }`
Gates fire in order: session → legal acceptances (**403 `LEGAL_ACCEPTANCE_REQUIRED`** `{ details: { missing: ["reviews"] } }`) → connection gate (§3) → validation (description 20–**1,000** per D54). Duplicates within 60s → **409 `DUPLICATE`** `{ "error": "You've just sent this — give John a moment to reply." }`. Professional not accepting → **400** `{ "code": "CONFLICT_STATE", "error": "This professional isn't taking new enquiries right now." }`. Side effects: first-contact connection ensured · ✉⬦📱 to the professional · `enquiry_created`.

### 4.2 Professional actions
`POST /api/enquiries/enq_…/accept` → **200** `{ "success": true, "status": "accepted" }` (listing must be active; only the addressee).
`POST /api/enquiries/enq_…/decline` `{ "reason": "Outside my service area this month" }` → **200** — reason surfaces verbatim to the customer with similar-professionals suggestions.
`POST /api/enquiries/enq_…/complete` → **200** — stamps `completed_at`, opens review eligibility.
Wrong current state on any → **409 `CONFLICT_STATE`** with `{ current, attempted }`. Not the addressee → **403 `FORBIDDEN_ROLE`**. Structured notes: `POST /api/enquiries/enq_…/notes` `{ "agreed_price_ttd": 450, "agreed_timeline": "Saturday morning", "scope_note": "Tap replacement, customer supplies fixture" }` → professional-private case log.

## 5. Bookings

`POST /api/bookings/create` `{ "enquiry_id": "enq_…", "homeowner_id": "…", "scheduled_at": "2026-07-21T13:00:00Z", "duration_minutes": 90, "notes": "Ring the bell at the side gate" }` → **201** — optionally advances the enquiry to `in_progress`, ⬦ confirmation to the customer; reminder flags (`reminder_24h_sent`, `reminder_1h_sent`) drive the scheduler ([backend-processes §5](backend-processes.md)). Reschedule/cancel via `PATCH /api/bookings/[id]` `{ "status": "cancelled" }` or new `scheduled_at` (resets reminder flags — verified rule).

## 6. Reviews

```http
POST /api/reviews/submit
{ "worker_id": "…", "job_enquiry_id": "enq_…", "star_rating": 5,
  "testimonial": "John came the same day, fixed the leak in under an hour, and left everything spotless. Fair price too." }
```
**201** `{ "review": { "status": "pending" }, "message": "Thank you for your review!" }`
Rules: linked enquiry must belong to the submitter, target the same professional, and be `completed` (else **400/403**); duplicate per enquiry → **409 `DUPLICATE`**; testimonial 20–**600** (D54). Moderation and the dispute loop are admin-side ([api-admin-cron.md](api-admin-cron.md)); approval fires the rating trigger and the professional's ⬦📱.

## 7. Saved & legal

`POST /api/homeowners/saved-workers` `{ "worker_id": "…" }` → **200** `{ "saved": true, "count": 3 }` (toggle semantics).
`GET /api/legal/status` → `{ "missing_documents": ["privacy","terms"], "accepted": false }`.
`POST /api/legal/accept` `{ "documents": ["privacy","terms","eula","reviews"] }` → **200** with per-doc acceptance + remaining list — versioned upsert, IP/user-agent recorded; safe to re-accept.

## Flags

- `distribution` on the storefront payload and the D54 length limits (1,000 / 600) are **V2 contract**; current code returns no distribution object and enforces 600 on testimonials already (1,000 on descriptions confirmed in code per copy-customer flags).
- Booking reschedule resetting reminder flags is asserted from the chapter; verify the PATCH handler during build (the booking cron wiring itself is a launch-gate item, [11 Phase 0.1](../11-EXECUTION-ROADMAP.md)).
- `assign-role` subtype parameter is the account-types Phase B addition — not in current code.
- OTP attempt-limiting numbers (3/hour, `attempts_left`) are V2 contract; verify against `send-otp` implementation during the taxonomy migration.
