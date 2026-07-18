# 9. Operations

*How TradeLynq actually runs day to day: moderation and verification workflows, billing operations, support, the merch and registration pipelines, legal/compliance posture, and incident handling. The operating counterpart to the product chapters — this is what the team does, with what tools, under what promises.*

---

## 9.1 The operating promises

Public or internal commitments that shape every workflow:

| Promise | Standard |
|---|---|
| Listing approval | Under **24 hours** from submission |
| Account-type upgrade review | **5 business days**, WhatsApp notification on decision |
| Review moderation | Before display, always; flagged (≤2★) prioritised |
| KYC review | Human review of every package; approval also verifies phone |
| Support channel | **WhatsApp first**, email as record |
| Billing grace | Day 3 retry → day 7 suspend → day 10 notice → day 14 cancel |

## 9.2 Moderation & verification workflows

### Listing approval (`/admin/workers`, `/admin/businesses`)
Queue of `pending_review` profiles → admin checks completeness, real photo, accurate categories → Activate (email + WhatsApp fired automatically) or leave with notes. Suspend/reinstate/soft-delete from the same surface. Every action lands in `admin_audit_log`.

### Identity & insurance verification (`/admin/worker-verification`)
Professionals upload national ID (front/back), selfie, and optionally an insurance certificate. Admin compares selfie↔ID, checks expiry, then verifies via API — advancing the ladder: `not_started → pending_review → id_verified → fully_verified` (ID + insurance + verified phone + 3 approved reviews earns the gold badge). Insurance expiry warnings surface on the professional dashboard.

### Customer KYC (`/admin/kyc`)
Triggered by the third contact reveal. Two IDs + selfie + DOB + address, 18+ enforced at submission. Approve (unlocks unlimited connections, marks phone verified) or reject (customer may resubmit with clearer documents).

### Youth review (`/admin/youth-review`)
Student Entrepreneur applicants: proof of age/student status, **guardian consent for minors** (recorded via dedicated API). Policy: manual-review-first, counsel-reviewed before any public scaling of minor onboarding.

### Review moderation (`/admin/reviews`)
All reviews arrive `pending`. Approve / reject / feature. Seeded reviews (`is_seeded`) require contacting the original client before approval. Ratings display publicly only at 3+ approved reviews; a trigger keeps cached ratings true.

### Disputes (`/admin/disputes`)
Categories: billing, service quality, fake review, misconduct, other. Lifecycle open → investigating → resolved/closed with resolution notes and per-case admin notes. Current UI is functional but thin — the V2 [Admin Console](../v2/06-ADMIN-CONSOLE.md) turns it into a proper case workflow.

## 9.3 Billing operations

- **Stripe (live):** checkout for registration + subscription; customer portal for self-service; webhook as the source of subscription truth.
- **WiPay:** one-time payments where local cards/preferences demand it; every renewal on WiPay is a manual action by design (no recurring support).
- **Manual path:** admin can record manual payments (bank transfer / cash) against subscriptions — essential for the market segment that pays this way.
- **Grace automation:** the day 3/7/10/14 schedule runs off cron; suspension hides the listing from search (state, not deletion).
- **Credits:** bundle purchases and monthly tier allowances post to the ledger; deduction is atomic in SQL, so races cannot double-spend.
- **FAC (planned):** the local recurring rail; blocked on approval (~2 months) and on callback signature verification. Until then Stripe carries recurring.

## 9.4 Support model

- **Tier 1 — self-service:** guides (`/customer-guide`, `/homeowner-guide`, FAQ, `/support`), status explanations on dashboards, password reset.
- **Tier 2 — WhatsApp (primary):** `whatsappLink()` CTAs on every relevant surface (suspended banners, KYC pending, subscription page, navbar drawer, storefront cards). Support diagnoses with admin tools; impersonation is available and **audited**.
- **Tier 3 — admin intervention:** payment disputes, fraud investigation, account deletion requests; each has a documented path and lands in the audit log.
- **Lynq chatbot** deflects common questions and can navigate users (action tags) — 20-message sessions, ephemeral.

## 9.5 Commercial operations

### Merch store fulfilment
Order placed (web or RN Pro Shop) → `store_orders` row + customer receipt email (reference ID, delivery window 5–7 or 10–14 days, WhatsApp follow-up link) + admin alert email → `/admin/orders` queue drives statuses pending → confirmed → in progress → shipped → completed. Payment recorded off-app (bank transfer, WiPay link, cash on delivery under TTD $500) and billed after confirmation.

### Business Launch Bundle (registration assistance)
Customer pays (~TTD $2,500) → intake of director/business details → partner agent files (Companies Registry, BIR, NIS; 7–14 business days) → certificate delivered digitally → **auto-approval as Registered Business** → branding kit ordered. Pipeline states tracked at `/admin/registration-assistance` via `registration-state` APIs. Free DIY alternative published at `/for-professionals/register-your-business`.

### Ads
Admin-managed sponsor campaigns: placement zones, schedule windows, weighted rotation, atomic impression/click counting; **maximum 3 sponsored listings per category per area** (enforced) and sponsored placement always labelled.

## 9.6 Communications map

| Event | Email | WhatsApp | In-app | Webhook |
|---|---|---|---|---|
| New enquiry | ✓ professional | ✓ professional | dashboard list | — |
| Listing approved | ✓ | ✓ | status banner | — |
| Quote sent / responded | ✓ customer link | ✓ | quote status | — |
| Invoice sent / overdue | ✓ (+public link, PDF) | follow-up | status | ✓ (Enterprise) |
| Booking reminders | — | ✓ 24h & 1h | — | — |
| Job status changes | — | — | pipeline | ✓ (Enterprise) |
| KYC / verification decisions | ✓ | ✓ | status page | — |
| Store order | ✓ receipt + admin alert | follow-up link | — | — |

Document branding follows tier (`lib/branding/documents.ts`): Presence/Growth fully TradeLynq-branded → Studio/Pro co-branded with accent → Enterprise white-label; a compliance footer appears always. Shared letterhead component: `emails/components/Letterhead.tsx`.

## 9.7 Legal & compliance posture

- **Versioned consent:** privacy, terms, EULA, review policy — acceptance recorded per version with IP/user-agent; gates enquiries, reveals, onboarding.
- **T&T Data Protection Act 2011:** KYC/ID documents in scoped buckets; open counsel items tracked in `TODOS.md` (structured conversation notes as personal data; retention/deletion policy). Retention specification is part of [V2 Backend & Platform](../v2/09-BACKEND-PLATFORM.md).
- **Minors:** manual-first youth review with guardian consent; counsel review precedes scale.
- **PCI:** card data never touches TradeLynq servers (hosted checkout — Stripe/WiPay/FAC pages).
- **Badge language:** "Registered Business ✓" copy must not imply TradeLynq warrants legal standing — disclaimer requirement recorded in the account-types strategy.
- **DSAR/deletion:** data export and account-deletion flows are specified V2 items (not yet built) — the compliance debt is known and scheduled.

## 9.8 Observability & incident handling

- **Instrumentation:** Sentry (client/server/edge), PostHog, Vercel Analytics, `user_activity_log`, `/api/health` (DB connectivity + latency) for uptime monitors.
- **Severity ladder:** P0 revenue/safety (<1h response) · P1 major feature (<4h) · P2 partial (<24h) · P3 cosmetic (<1 week).
- **Runbook seeds** (payment failure spike, auth outage, WhatsApp delivery failure) exist in the February audit; V2 formalises them per subsystem ([Quality Engineering](../v2/10-QUALITY-ENGINEERING.md)).
- **Cron health:** reminder/invoice/job-completion crons authenticate by secret header; failures must alert (alerting is a V2 quality item, not yet wired).

## 9.9 Operational capacity honestly stated

All of the above is run by a **part-time team of eight** with no dedicated support staff. The design consequences: queues must be consolidated (one cockpit, not 18 pages), every review task must take minutes not tens of minutes, automation (AI-assisted moderation flags, lifecycle messaging) is a necessity rather than a luxury, and SLAs must be visible on the admin dashboard so misses are seen before customers feel them. These requirements drive the V2 admin redesign directly.

---

*Previous: [Design Language](08-DESIGN-LANGUAGE.md) · Next: [Team & Ways of Working](10-TEAM-AND-WAYS-OF-WORKING.md) · [Index](00-INDEX.md)*
