# TradeLynq — Business Rules

Definitive reference for all business logic, pricing, constraints, and domain rules. Every rule documented here is enforced server-side unless stated otherwise.

---

## Pricing Tiers

Defined in `lib/constants/pricing.ts`.

### Current Tiers (v3.0 model)

| Tier | Monthly (TTD) | Annual (TTD) | Invoice Cap | Key Differentiators |
|------|--------------|-------------|-------------|---------------------|
| Presence | $200 | $2,400 | None (no invoicing) | Profile storefront, verified reviews, basic analytics, 1 catalogue post/month |
| Growth | $700 | $8,400 | 30/month | Job tracker, branded invoicing, KPI dashboard, automated review requests, priority placement, unlimited catalogue posts. Annual bonus: free website build (TTD $2,500 value) |
| Pro | $2,100 | $25,200 | Unlimited | WhatsApp AI assistant, AI social media calendar, recurring invoices, custom invoice templates, dedicated account manager, monthly strategy review. Annual bonus: website + AI chatbot + content pack |
| Managed | Quoted per project | — | Unlimited | Invitation-only; fully managed profile. Not user-selectable. |

### Registration Fee

- TTD $200 one-time fee on all tiers at signup
- Tracked as a one-time payment; not recurring

### Introductory Discount

- 50% off the monthly price for the first 3 months on all user-selectable tiers
- Introductory period tracked via the `trial_ends_at` column (name kept for backwards compatibility)
- UI copy must show both the full price and the discounted price

| Tier | Intro rate (3 months) | Then |
|------|-----------------------|------|
| Presence | TTD $100/mo | TTD $200/mo |
| Growth | TTD $350/mo | TTD $700/mo |
| Pro | TTD $1,050/mo | TTD $2,100/mo |

### Organisation Pricing

- TTD $350/month base rate
- TTD $150/month per additional worker profile
- Applied manually by admin; not user-selectable

---

## Listing Status Flow

```
draft → pending_review → active → suspended | deleted
```

| Status | Meaning |
|--------|---------|
| `draft` | Onboarding incomplete; profile not submitted |
| `pending_review` | Submitted, awaiting admin approval (24-hour target) |
| `active` | Visible in search results |
| `suspended` | Hidden from search; caused by payment failure or policy violation |
| `deleted` | Soft-deleted; invisible everywhere. Never hard-delete. |

Transitions:
- `draft` → `pending_review`: triggered when the worker completes onboarding and selects a plan
- `pending_review` → `active`: triggered by admin approval via `/api/admin/workers/[id]/status`
- `active` → `suspended`: triggered by admin or by the billing cron job on payment failure
- `suspended` → `active`: triggered by admin reinstatement
- Any → `deleted`: triggered by admin deletion (soft delete)

Applies to both `worker_profiles` and `business_profiles`.

---

## Review System

Defined in `SKILL.md §8`.

### Submission Rules

- A review may only be submitted after the associated `job_enquiries.status` reaches `'completed'`
- Reviews are linked to a `worker_id` and a `reviewer_name`

### Moderation States

| Status | Meaning |
|--------|---------|
| `pending` | Awaiting admin review |
| `approved` | Displayed in the review pool and counted in the rating |
| `featured` | Displayed prominently; also counted in the rating |
| `rejected` | Stored but not visible anywhere |

Admin moderation is performed at `/admin/reviews`. Actions: Approve, Reject.

### Rating Display Rules

- Rating displayed only when the professional has at least 3 approved reviews
- Rating = weighted average (recent 6 months weighted more heavily)
- Public profile shows overall star rating based on all approved reviews
- Workers cannot remove reviews; they may only flag a review for admin attention

### Seeded Reviews

- During onboarding, workers may enter testimonials they have collected offline
- Seeded reviews are stored with `is_seeded = true` and status `approved`
- Admin must contact the original client to verify before approving a seeded review for public display

---

## Connection Gating

- Each homeowner has 2 free connections (contact reveals)
- After 2 reveals, the homeowner must complete KYC to unlock unlimited connections
- Each "Reveal contact info" action on a professional profile consumes one connection
- Sending a formal enquiry via `EnquiryModal` does not consume a connection
- The gate is enforced server-side in `POST /api/connections`

### KYC States

| Status | Meaning |
|--------|---------|
| `not_required` | Within the 2-free-connection limit |
| `pending` | Homeowner has been prompted but has not yet submitted |
- `submitted` | Package submitted, under admin review |
| `verified` | Identity confirmed; unlimited connections unlocked |
| `rejected` | Package not approved; homeowner must resubmit with clearer documents |

---

## Job Lifecycle (Business Role)

```
enquiry → accepted → in_progress → completed → invoiced
```

| Status | Action |
|--------|--------|
| `enquiry` | Initial state when a job is logged |
| `accepted` | Business confirms they will take the job |
| `in_progress` | Work has started |
| `completed` | Work is finished; invoice can now be raised |
| `invoiced` | An invoice has been created against this job |

- Soft delete: jobs have a `deleted_at` column; deleted jobs are excluded from all queries with `.is('deleted_at', null)`
- Job value is stored as a nullable numeric TTD amount (`job_value`)

---

## Invoice Rules

- Invoices are only available on Growth and Pro tiers
- Presence tier users see an upgrade prompt; the "Create Invoice" button is hidden
- Growth tier monthly cap: 30 invoices per calendar month (active statuses: draft, sent, paid counted toward the cap)
- Pro tier: unlimited invoices

### Invoice Statuses

```
draft → sent → viewed → paid
         ↓
      cancelled
```

| Status | Meaning |
|--------|---------|
| `draft` | Created, not yet sent to client |
| `sent` | Marked as sent by the business |
| `viewed` | Client has opened the invoice |
| `paid` | Payment received |
| `overdue` | Past due date and not paid |
| `cancelled` | Voided |

---

## Subscription Grace Period (Payment Failure)

When a subscription payment fails, the following schedule applies:

| Day | Action |
|-----|--------|
| Day 3 | Retry payment |
| Day 7 | Suspend listing (`listing_status = 'suspended'`) |
| Day 10 | Send notice email |
| Day 14 | Cancel subscription |

This is managed by the billing cron job at `app/api/cron/billing/route.ts`. WiPay cannot do recurring billing; this schedule applies to FAC (Phase 2) recurring payments.

---

## Sponsored Listing Cap

- Maximum 3 sponsored (featured) listings per trade category per service area at any time
- Enforced server-side when activating a sponsored listing
- Sponsored listings appear with an amber "Featured" banner on `WorkerCard`
- Priority listings appear with a cyan "Priority" badge

---

## Role Rules and Grace Period

Four user roles: `homeowner`, `worker`, `business`, `admin`.

- Role is assigned at `/auth/select-role` after signup
- Role is stored in `profiles.role`
- Role change is permitted for 72 hours after initial assignment
- Maximum 2 role changes allowed per user
- Changing to/from `admin` requires admin intervention (no self-service)
- Each role has a separate profile table: `homeowner_profiles`, `worker_profiles`, `business_profiles`
- Route groups are guarded by middleware: `WORKER_ROUTES`, `HOMEOWNER_ROUTES`, `ADMIN_ROUTES`, `BUSINESS_ROUTES`

---

## Currency Formatting

- All TTD amounts displayed as `TTD $X,XXX` — never a bare number, never USD in user-facing copy
- Format helper: `formatTTD(amount: number)` in `lib/constants/pricing.ts` and `lib/utils/format.ts`
- Service prices on profiles: `TTD $${Number(price_ttd).toLocaleString('en-TT')}`
- Internal billing calculations may use USD for payment gateway maths but must never be displayed to users

---

## Trinidad Context

### Service Areas

Areas are grouped by region. The canonical list is in `lib/constants/areas.ts` as `TRINIDAD_AREA_GROUPS`. All service area values stored in the database must come from this list or be resolved against it.

Key regions include: Port of Spain, Woodbrook, St. Clair, Newtown, Belmont, Laventille, Morvant, St. James, Cascade, St. Ann's, Maraval, Diego Martin, Petit Valley, Carenage, Chaguaramas, and areas across Trinidad and Tobago.

### WhatsApp-First Communication

- WhatsApp is the primary contact and support channel in T&T
- Every page with a support need includes a WhatsApp CTA alongside any email option
- Professional contact flow: reveal number → WhatsApp direct link (preferred) or formal enquiry
- Support contact: WhatsApp link built with `whatsappLink()` from `lib/constants/contact.ts`

### Commonwealth English

All UI copy uses T&T / Commonwealth English spellings:

| Use | Not |
|-----|-----|
| colour | color |
| organisation | organization |
| enquiry | inquiry |
| recognise | recognize |
| favour | favor |

### Terminology Rules

| Use | Never use |
|-----|-----------|
| professionals | gig workers, service providers, tradespeople, vendors, contractors |
| homeowners / clients | customers, buyers |
| enquiry | quote request (in copy; the internal field name is `description`) |

### Categories

- Categories are stored in the `categories` table with a `slug`, `name`, `parent_id`, and optional `color`
- Never hardcode trade or category values in migrations without seeding from the `categories` table first
- The `trade_category` column on `worker_profiles` and `job_enquiries` is deprecated — use `category_id` for all new code
- Category templates (gallery style, CTA labels, trust badges) are resolved via `CATEGORY_TO_TEMPLATE` in `lib/constants/templates.ts`

### Payment Infrastructure

| Gateway | Use case | Recurring? |
|---------|----------|-----------|
| WiPay | Phase 1 — one-time payments (registration fee, manual subscription) | No |
| FAC (First Atlantic Commerce) via Republic Bank | Phase 2 — recurring subscription billing | Yes |

WiPay rate: 3.5% + USD $0.25 per transaction. FAC rate: 3–5% + USD $0.25. Standard net on TTD $200 payment: approximately TTD $192.
