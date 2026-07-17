# 7. API Surface

*The complete inventory of TradeLynq's ~80 API route handlers, grouped by domain, with auth guard, purpose, and side effects. Request/response detail for the longest-established routes lives in `docs/api.md`; this chapter is the current full map (July 2026) and supersedes older inventories. Regenerate the machine snapshot any time with `npm run handbook:generate`.*

**Conventions (every route):** auth guard first → zod validation → RLS-scoped query → `NextResponse.json` with `{ data }` or `{ code, error }`. Guards: `requireAuth`, `requireRole([...])`, `requireAdmin/Worker/Homeowner`, `requireHomeownerConnectionGate`, `requireTierFeature`. Side-effect notation: ✉ email · ⬦ WhatsApp · ⚡ webhook dispatch · ¢ credits · ⚑ activity log · ▣ admin audit log.

---

## 7.1 Auth & account

| Route | Method | Guard | Purpose |
|---|---|---|---|
| `/api/auth/assign-role` | POST | auth | Assign/switch role; creates profile stub; 72h grace, max 2 switches; blocks switch with active enquiries; `@tradelynq.tech` → admin |
| `/api/auth/complete-profile` | POST | auth | **Deprecated** → assign-role (returns Deprecation header) |
| `/api/auth/me` | GET | auth | Current user + role context |
| `/api/account/phone` | PATCH | auth | Update phone; resets `phone_verified` |
| `/api/account/phone/send-otp` · `/verify-otp` | POST | auth | Phone OTP verification loop |

## 7.2 Marketplace & discovery

| Route | Method | Guard | Purpose |
|---|---|---|---|
| `/api/workers/[slug]` | GET | optional | Public storefront payload; contact fields redacted unless owner/admin/connected customer |
| `/api/workers/profile` | PATCH | worker | Sectioned profile update (business/about/services/portfolio/areas/storefront) |
| `/api/workers/offerings` (+`/[id]`) | GET/POST/PATCH/DELETE | worker | Offerings CRUD |
| `/api/business/profile` · `/offerings` (+`/[id]`) · `/availability` · `/blocked-dates` | mixed | business | Business-stack equivalents (consolidation target) |
| `/api/catalogue` (+`/[id]`, `/upload`) | GET/POST/DELETE | public read / auth write | Showcase feed, cursor-paginated; soft-delete via `is_approved` |
| `/api/connections` | POST | connection gate | Contact reveal; 2 free then KYC; duplicate = no-op ⚑ |
| `/api/homeowners/saved-workers` | POST | homeowner | Toggle saved professional |

## 7.3 Enquiries, quotes, bookings

| Route | Method | Guard | Purpose |
|---|---|---|---|
| `/api/enquiries/create` | POST | connection gate | New enquiry; 60s duplicate rejection; first-contact connection ✉⬦⚑ |
| `/api/enquiries/[id]` | GET/PATCH | parties | Detail / updates |
| `/api/enquiries/[id]/accept` · `/decline` · `/complete` | POST | worker | Guarded status transitions (decline carries reason) |
| `/api/enquiries/[id]/notes` | POST | worker | Structured case notes (price agreed, timeline, scope) |
| `/api/enquiries/[id]/quote-response` | POST | — (token) | Customer replies to a quote |
| `/api/quotes` (+`/[id]`, `/[id]/send`) | GET/POST/PATCH | professional | Quote CRUD + send (public token link) ✉⬦ |
| `/api/bookings/create` · `/api/bookings/[id]` | POST/PATCH | worker | Booking from accepted enquiry; reschedule/cancel ⬦ |

## 7.4 Jobs, invoices, CRM (professional operations)

| Route | Method | Guard | Purpose |
|---|---|---|---|
| `/api/jobs` (+`/[id]`) | GET/POST/PATCH/DELETE | business/professional | Pipeline CRUD; guarded state machine; `job_logs` append; soft delete ⚡ |
| `/api/invoices` (+`/[id]`) | GET/POST/PATCH | professional | Invoice CRUD; tier caps (Growth 30/month); auto numbering ⚡ |
| `/api/invoices/[id]/pdf` · `/send` | GET/POST | professional | PDF render; send with public link ✉ |
| `/api/invoices/recurring` | GET/POST | Pro+ | Recurring schedules |
| `/api/crm/contacts` (+`/[id]`, `/[id]/timeline`) | GET/POST/PATCH | Studio+ (`requireTierFeature('crm')`) | CRM contacts + interaction timeline |
| `/api/homeowner/jobs` · `/invoices` | GET | homeowner | Customer-side views of jobs/invoices addressed to them |

## 7.5 Public token routes (no account required)

| Route | Purpose |
|---|---|
| `/api/public/quote/[token]` (+`/respond`) | Customer views/accepts/declines a quote |
| `/api/public/invoice/[token]` (+`/acknowledge`) | Customer views/acknowledges an invoice |

These power `/q/[token]`, `/i/[token]`, `/invoice/[token]`, `/portal/[token]` — documents customers can act on straight from WhatsApp, no login.

## 7.6 Reviews & trust

| Route | Method | Guard | Purpose |
|---|---|---|---|
| `/api/reviews/submit` | POST | auth | Review → `pending`; completed-enquiry linkage enforced; duplicate-per-enquiry 409 |
| `/api/homeowner/kyc` | POST | homeowner | KYC package; server-forced `submitted`; 18+ |
| `/api/workers/verification/upload` | POST | worker | ID/insurance document upload |
| `/api/insurance/log-referral-click` | POST | auth | Referral analytics (fire-and-forget) |
| `/api/referrals/record` · `/api/workers/referral` | POST/GET | mixed | Referral attribution |

## 7.7 Billing, credits, payments

| Route | Method | Guard | Purpose |
|---|---|---|---|
| `/api/payments/stripe/checkout` | POST | professional | Stripe Checkout session (subscription + registration) |
| `/api/payments/stripe/portal` | POST | professional | Stripe customer portal session |
| `/api/payments/stripe/webhook` | POST | Stripe signature | Subscription state sync (source of billing truth) |
| `/api/credits/balance` · `/bundles` · `/history` | GET | professional | Credit account, purchasable bundles, ledger ¢ |
| `/api/tools/ai-reply` | POST | Studio+ | AI enquiry reply draft ¢⚑ |

## 7.8 Store & content

| Route | Method | Guard | Purpose |
|---|---|---|---|
| `/api/store/order` | POST | public | Merch order → `store_orders` ✉ (customer receipt + admin alert); serves web and the RN Pro Shop |
| `/api/chatbot` | POST | public (rate-limited 10/min) | Lynq streaming chat; ≤20 messages; action tags |
| `/api/feedback` | POST | public (5/min) | Feedback → team email ✉ |
| `/api/ads` | GET/POST | public | Weighted ad selection + impression RPC / click RPC |
| `/api/notify` | POST | internal | Notification fan-out helper |
| `/api/prelaunch` | POST | public | Pre-launch capture |

## 7.9 Admin (all `requireAdmin`, all mutations ▣)

| Route | Purpose |
|---|---|
| `/api/admin/workers/[id]/status` · `/verify` · `/verify-insurance` · `/guardian-consent` · `/registration-state` | Listing status ✉; ID/insurance verification; youth consent; registration pipeline |
| `/api/admin/businesses/[id]` (+`/status`, `/registration-state`) | Business management & approval ✉ |
| `/api/admin/kyc` | Approve/reject customer KYC (approval also sets phone verified) |
| `/api/admin/reviews/[id]` (+`/moderate`) | Review moderation |
| `/api/admin/disputes` (+`/[id]`) · `/api/admin/case-notes` | Dispute lifecycle + case notes |
| `/api/admin/orders` (+`/[id]`, `/[id]/status`) | Merch fulfilment pipeline |
| `/api/admin/users/[id]` | Role / account-status management |
| `/api/admin/ads` | Campaign CRUD |
| `/api/admin/impersonate` | Audited support impersonation |

## 7.10 Cron & platform

| Route | Auth | Purpose |
|---|---|---|
| `/api/cron/reminders` | `x-cron-secret` header | Booking reminders (24h ±1h and 1h windows) ⬦ — hourly |
| `/api/cron/invoice-reminders` | secret header | Overdue invoice nudges ✉ |
| `/api/cron/job-completion` | secret header | Completion-timer expiry handling |
| `/api/enterprise/webhooks` (+`/[id]`, `/[id]/test`) | Enterprise tier | Webhook config CRUD + signed test delivery ⚡ |
| `/api/health` | none | DB connectivity + latency for uptime monitoring |
| `/api/legal/status` · `/accept` | auth | Outstanding legal docs; versioned acceptance upsert |

## 7.11 Gaps and V2 direction

- **Error taxonomy** is consistent in shape but codes are not yet centrally documented → V2 defines the canonical code list ([Backend & Platform](../v2/09-BACKEND-PLATFORM.md)).
- **Worker/business duplicate pairs** (`workers/offerings` vs `business/offerings`, profile routes) collapse under consolidation.
- **Mobile parity**: RN apps must consume these routes (bearer-token auth) rather than direct Supabase for anything with business rules.
- **Public API** for third parties (search, profiles, bookings via OAuth2) is a Horizon-3 roadmap item, not current surface.

---

*Previous: [Architecture & Data](06-ARCHITECTURE-AND-DATA.md) · Next: [Design Language](08-DESIGN-LANGUAGE.md) · [Index](00-INDEX.md)*
