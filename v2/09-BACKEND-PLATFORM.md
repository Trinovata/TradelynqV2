# 9. Backend & Platform — API, Data, Security, and Infrastructure Plan

*What the server side must become to carry the V2 product: the API contract standard, the consolidation-aware data plan, payments, the notification engine, mobile parity, security hardening, performance, and data protection. The current architecture ([Master §6](../master/06-ARCHITECTURE-AND-DATA.md)) is sound; V2 is hardening and unification, not re-platforming.*

---

## 9.1 API contract standard (formalising what's implicit)

Every route keeps the fixed sequence (guard → zod → RLS query → structured response). V2 adds the **canonical error taxonomy** — one exported module (`lib/api/errors.ts`), every response `{ code, error, details? }`:

`UNAUTHENTICATED` 401 · `FORBIDDEN_ROLE` 403 · `TIER_UPGRADE_REQUIRED` 403 · `LEGAL_ACCEPTANCE_REQUIRED` 403 (+missing docs array) · `KYC_REQUIRED` 403 · `INVALID_INPUT` 422 (+zod flatten) · `NOT_FOUND` 404 · `CONFLICT_STATE` 409 (+current state) · `DUPLICATE` 409 · `RATE_LIMITED` 429 (+retry-after) · `INSUFFICIENT_CREDITS` 402-style 403 (+balance, +bundle link) · `PAYMENT_REQUIRED` · `INTERNAL` 500 (opaque).

Rules: UI copy maps from `code` (single dictionary — the same gate reads identically on web and mobile); no raw DB errors outbound; every 4xx is *actionable* (the response carries what the client needs to render the fix). **Acceptance:** grep finds zero ad-hoc error literals in `app/api`; the error dictionary is documented in this repo and consumed by both RN apps.

## 9.2 Consolidation data plan (Phases 3–4 groundwork)

Phase 1–2 are experience-level ([05](05-SITE-PROFESSIONAL.md)). Backend prepares without breaking:

1. **Now (additive):** `profiles.professional_subtype` enum column (`student_entrepreneur | sole_trader | registered_business`) + backfill (`worker→sole_trader`, `business→registered_business`, youth queue entries → student). Unified read model: `professional_profiles_view` (SQL view over both tables normalising shared columns) — admin queues and public directory read the view; writes stay table-specific.
2. **Unify satellite FKs:** `offerings`, `reviews`, `catalogue_posts` gain nullable `professional_id` convergence columns populated by trigger; new code reads the unified column.
3. **Phase 4 (gated on staging + rollback script + counsel + GSC baseline — restated, still blocked):** physical `professional_profiles` table, data copy, old tables as views, RLS re-issued, `types/database.ts` regenerated.
4. **Route 301s (Phase 5)** follow four weeks of Search Console monitoring after canonical tags.

**Other V2 schema additions:** `device_push_tokens` (7.1) · `notification_preferences` (per-user per-event channel flags) · `scheduled_messages` (lifecycle engine state: trigger, entity, due_at, sent_at, kill-switch) · quote/invoice token hardening (hashed tokens, expiry) · GIN index verification on `service_areas` (the outstanding TODO — one migration).

## 9.3 Payments plan

- **Stripe (recurring truth):** webhook signature verified; events idempotent (event-id ledger); subscription state mirrors per [08 §8.7](08-FLOWS.md); Connect-compatible patterns preserved for future marketplace payments.
- **WiPay (one-time local):** registration/manual paths kept; every callback validated against amount + reference; manual-payment admin recording resets grace.
- **FAC (when approved):** hard gate list before production: HMAC signature verification on callback (the audit's #1 critical), sandbox test suite, tokenisation flow (`fac_card_token`), grace-engine integration, refund runbook. Until all green, FAC stays dark — Stripe carries recurring.
- **Reconciliation:** nightly cron compares Stripe/WiPay records ↔ `payments` rows; mismatches → admin diagnostics red row (revenue truth is checked, not assumed).

## 9.4 Mobile parity (closing the bypass)

All RN **writes** route through the web API with `Authorization: Bearer <supabase JWT>`; the access helpers already validate sessions — V2 adds bearer extraction alongside cookies in `requireAuth` (one code path, two transports). Direct supabase-js in the apps is allowed only for RLS-safe reads (lists the API also serves). The store-order guest path gains authenticated attach ([07 §7.3](07-MOBILE-APPS.md)). **Acceptance:** repo lint in `Tradelynq-App` forbids `.insert(`/`.update(`/`.delete(` on business tables outside the API client module; a parity test hits each business rule (connection gate, tier gate, caps) from a bearer session and expects identical codes to web.

## 9.5 Notification engine (one module, all channels)

`lib/notify/` becomes the single dispatcher: `notify(event, entity, recipients)` → resolves templates per channel (✉ React Email, ⬦ wa.me deep-link messages — Business API later, 📱 Expo push, ⚡ webhooks) → respects `notification_preferences` + quiet hours → writes a delivery log (status per channel). The lifecycle matrix ([08 §8.11](08-FLOWS.md)) runs on `scheduled_messages` sweeps through the same dispatcher. Email deliverability: bounce webhook from Resend recorded; repeated bounces flag the address in admin. **Acceptance:** no `sendEmail`/wa-link construction outside the module (grep-gated); every template renders in both document-branding modes where applicable; kill-switch per event type flips without deploy (DB flag).

## 9.6 Security hardening checklist (launch-blocking marked ●)

1. ● **Rate limiting fail-closed** on auth, payments, KYC, admin routes when Redis is unreachable/unconfigured (public reads may fail open); env presence asserted at build for production.
2. ● **CSP without `unsafe-eval`** in production (preview keeps toolbar allowance).
3. ● **Webhook/callback verification everywhere:** Stripe (done — verify), WiPay, FAC (gate), cron secret header (done).
4. ● **Upload hardening:** magic-byte MIME sniff server-side; per-type size caps; image re-encode on ingest (strips payloads + EXIF GPS).
5. Token pages: hashed single-purpose tokens, optional expiry, constant-time compare, rate-limited.
6. Dependency gate in CI (`npm audit --audit-level=high`), Dependabot on.
7. Admin defence-in-depth verified by test: middleware + layout + per-route guard each independently deny.
8. Impersonation: reason required, session banner, full audit trail (verify existing implementation against this bar).
9. Secrets hygiene: `.env` never read by tooling (existing rule), Sentry scrubbing PII fields, log lines free of tokens/documents URLs.

## 9.7 Performance engineering (server side of the budgets)

- **Public pages:** ISR — storefronts revalidate 60s (+on-demand revalidation on profile edit/approval), category/SEO pages 1h, landing 1h; search responses `s-maxage=30`.
- **Queries:** dashboard and admin aggregates via single RPC functions (no N-query pages — the v1 four-sequential-queries dashboard pattern is banned); `Promise.all` for genuinely parallel reads; indexes audited for every new filter (areas GIN, status+created composite on queue tables).
- **Images:** ingest pipeline (client compression → storage → Supabase transform to WebP/AVIF renditions) with `next/image` + explicit sizes everywhere; portfolio thumbs ≤ 40KB.
- **Payload discipline:** API list endpoints paginate (max 100) and select named columns (no `*` on wide tables); storefront API excludes gated fields at the query, not post-filter.
- **Budgets enforced in CI** ([10 §10.4](10-QUALITY-ENGINEERING.md)): bundle analyzer diff, Lighthouse CI on the five key pages.

## 9.8 Data protection & compliance build items

- **Retention:** KYC/ID documents auto-archived 90 days post-decision (signed-URL access only, admin-audited); `user_activity_log` 90-day hot / archive after; `whatsapp_messages` retention pending counsel.
- **DSAR export:** `/api/account/export` (all user rows as JSON, rate-limited, re-auth required) — H1 post-launch.
- **Account deletion:** grace-period flow (30 days) with anonymisation strategy for referential rows (reviews persist anonymised — policy stated in privacy doc) — H1.
- **Consent:** cookie/consent banner only if/when non-essential trackers appear (PostHog config review decides — currently first-party analytics posture documented).
- **Counsel items** (tracked, not blocking build): conversation-notes classification, minor-onboarding review, "Registered Business" badge disclaimer copy.

## 9.9 Infrastructure & environments

- ● **Staging:** separate Supabase project + Vercel environment, seeded fixtures, Stripe test mode — the consolidation prerequisite and the safe home for migration rehearsal. One-command seed script (`scripts/seed-staging`).
- **Cron consolidation:** all schedules in `vercel.json`, each job idempotent, each writes a heartbeat row surfaced in `/admin/diagnostics` (red > 1.5× schedule) with alerting ([10 §10.6](10-QUALITY-ENGINEERING.md)).
- **Backups/rollback:** Supabase PITR verified; deploy rollback = Vercel instant + migration down-scripts required for any destructive migration (review checklist).
- **Handbook regeneration** (`npm run handbook:generate`) wired into the release ritual so the ops snapshot never drifts three months again.

---

*Previous: [Flows](08-FLOWS.md) · Next: [Quality Engineering](10-QUALITY-ENGINEERING.md) · [README](00-README.md)*
