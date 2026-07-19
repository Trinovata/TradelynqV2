# Detail Layer — Task Definitions & Status

*The 15 files of the V2 detail layer, each defined tightly enough to hand to one AI session (or one developer) as a single increment. Read [AUTHORING-BRIEF.md](AUTHORING-BRIEF.md) first, then execute one task. Update the status table when a file lands. Model guidance: **Sonnet is sufficient** for the copy decks and API example packs (grounded, mechanical); use **Opus** for the judgement-heavy files (components, permissions, analytics, motion, backend-processes) and for verification.*

## Status

| # | File | Model | Status |
|---|---|---|---|
| 1 | copy-customer.md | Opus | ✅ Done 17 Jul 2026 (16 flags → [EXECUTION-ROADMAP §7](../../EXECUTION-ROADMAP.md)) |
| 2 | copy-professional.md | Opus | ✅ Done 17 Jul 2026 (recovered from fleet — lexicon-verified) |
| 3 | copy-public.md | Opus | ✅ Done 17 Jul 2026 (recovered from fleet — lexicon-verified) |
| 4 | copy-admin.md | Opus | ✅ Done 17 Jul 2026 (recovered from fleet — lexicon-verified) |
| 5 | copy-mobile.md | Opus | ✅ Done 17 Jul 2026 (own flags §16, F1–F8 incl. deep-link scheme mismatch) |
| 6 | api-marketplace.md | Fable | ✅ Done 17 Jul 2026 (gate walkthrough, D40 distribution + D54 limits as V2 contract; 4 flags) |
| 7 | api-operations.md | Fable | ✅ Done 17 Jul 2026 (code-verified quotes + ai-reply; 7 flags incl. quotes locked to business role, credits not refunded on AI failure) |
| 8 | api-commerce-public.md | Fable | ✅ Done 17 Jul 2026 (Stripe/store/ads/tokens/catalogue; H1 ads contract marked; 4 flags) |
| 9 | api-admin-cron.md | Fable | ✅ Done 17 Jul 2026 (route→capability migration checklist + cron table; 4 flags) |
| 10 | admin-permissions.md | Opus/Fable | ✅ Done 17 Jul 2026 (Fable, complete; matrix + admin_roles schema + presets + acceptance) |
| 11 | components-primitives.md | Opus | ⬜ priority 8 — parts A/B |
| 12 | components-patterns.md | Fable | ✅ Done 19 Jul 2026 (12 patterns, unified ProfessionalCard view-model, gate-rendering contract, crossover pricing display; 4 flags) |
| 13 | analytics-events.md | Opus/Fable | ✅ Done 17 Jul 2026 (Fable, complete; 4 flags — 2 addendum events, q-text exception, logActivity migration map) |
| 14 | motion-implementation.md | Fable | ✅ Done 19 Jul 2026 (lib/motion.ts in full, M1–M16 CSS/RN, Field lifecycle, deletion list; 4 flags) |
| 15 | backend-processes.md | Opus/Fable | ✅ Done 17 Jul 2026 (Fable, complete in one session; 5 flags — new-schema list, cron consolidation, annual-crossover footnote) |
| V1 | Verify: lexicon pass over all files | Fable | ✅ 19 Jul 2026 — clean (log in docs/PROGRAM-WRAP-UP.md) |
| V2 | Verify: consistency pass over all files | Fable | ✅ 19 Jul 2026 — one brief fix (PAYMENT_REQUIRED); canonical facts consistent |

## Execution policy (set 17 July 2026 — Gregg's completion-first directive)

**Priority = business-foundational impact, most-detail-needed first:**
1. **backend-processes.md** — the revenue and communication machinery itself (billing/grace/Pioneer/crossover engines, dispatcher, scheduler, credits, webhooks, reconciliation). Everything else assumes it.
2. **analytics-events.md** — the measurement layer every decision depends on. *Parts:* A = envelope + acquisition/discovery/connection events + funnels; B = commerce/revenue/trust/admin/ads events + TS module + PII classification.
3. **admin-permissions.md** — security + hiring foundation. Single session.
4–7. **API packs** (operations → marketplace → commerce-public → admin-cron) — the build contracts, code-verified.
8–9. **Components** (primitives *Parts:* A = form/input set, B = surface/feedback set; then patterns).
10. **motion-implementation.md**.
Then V1 + V2 verification.

**Completion-first rules:**
- A session takes a file (or a Part) **only if it can finish it in that session**. Parts are sized ≤ ~450 lines so Opus 4.8 or Fable completes one comfortably.
- Multi-part files land Part A as a complete, useful document with clearly-marked `> PART B PENDING` stub headings — every save is shippable.
- Finished work is written to disk immediately and the status table above is updated in the same session. This table is the durable state; no session depends on conversation memory.

**Usage-limit contingency:**
- Fleets blocked → run increments inline, one part per session, top of this table downward.
- Session dies mid-part → the next session redoes that part from scratch (parts are sized to make redo cheap); everything previously saved stands.
- Limits lift → the saved wave-fleet script (`.claude/…/workflows/scripts/tradelynq-detail-layer-*.js` in the session store, or simply re-prompt per task) finishes all remaining files in parallel, waves of 5.
- After any interruption: read [AUTHORING-BRIEF.md](AUTHORING-BRIEF.md) → this table → take the topmost ⬜.

Repo roots: web = this repository; mobile = `Tradelynq-App` (sibling repo). All source-chapter paths below are repo-relative.

---

## Task definitions

### 2. copy-professional.md
**Sources:** `docs/v2/05-SITE-PROFESSIONAL.md` (primary), `docs/v2/08-FLOWS.md` §8.3/8.4/8.6/8.7/8.8.
**Scope:** Complete copy deck for the professional workspace: sidebar/tab labels; dashboard (action-queue row copy for every queue item type with its action verb, listing-state banners, welcome card, all-caught-up state, stat labels); onboarding all 5 steps (every field label + helper + validation message, template-suggestion chips intro, seeded-review honesty note, publish/success/share copy, Pioneer enrolment confirmation); enquiries (accept/decline sheets with ~6 canned decline reasons, AI-draft affordance copy, request-review one-tap copy + the templated WhatsApp/email review ask itself); quotes composer + statuses; jobs pipeline labels + transition confirmations; invoices (cap warnings at 27/30 and at cap, reminder copy, recurring labels); CRM incl. below-tier teaser; storefront management; verification ladder (every step's explainer + ~6 canned rejection reasons); analytics/readiness/referrals pages; subscription (crossover model presented as "the Registered rate" — write the T-30 and T-7 crossover notices and the Pioneer month-2.5 card-collection messages); credits (insufficient-credits sheet); integrations. Real words, tables by screen.

### 3. copy-public.md
**Sources:** `docs/v2/03-SITE-PUBLIC.md` (primary), `docs/v2/02-DESIGN-SYSTEM.md` §2.5 EmptyState/Banner rules; current copy under `app/(public)` and `components/shared` as baseline to improve.
**Scope:** Complete copy deck for every public page in chapter 03: landing, search, storefront, catalogue, category/SEO pages, pricing (incl. Pioneer banner + crossover model lines), for-professionals (three account paths), guides, trust, support, FAQ (write actual Q&As), merch, legal chrome, public token pages (quote/invoice/portal incl. expired/already-responded), auth pages (all validation errors). Per page: title + meta description, every heading, button, empty state (heading + body + action), error with recovery, toast, tooltip, confirmation dialog (title + consequence + verb button), input placeholders. Tables: element | copy | notes.

### 4. copy-admin.md
**Sources:** `docs/v2/06-ADMIN-CONSOLE.md` (primary), `docs/v2/13-ANALYTICS-AND-INTELLIGENCE.md` §13.4.
**Scope:** Admin cockpit copy: queue board + SLA chips; every queue's tabs/empty states; review-panel actions + confirmation dialogs (consequence sentence for every destructive action); ALL canned rejection/request-changes reasons per queue (listings ~8, verification ~6, KYC ~6, youth ~4, reviews ~6 — respectful, specific sentences, user-facing); dispute workflow copy incl. reviewer-contact WhatsApp template + both outcome notifications; registration-assistance stage labels + customer stage-change notifications; impersonation warning; admin-team/RBAC page; orders labels; ads review checklist; diagnostics labels.

### 5. copy-mobile.md
**Sources:** `docs/v2/07-MOBILE-APPS.md` (primary), `docs/v2/08-FLOWS.md` §8.11.
**Scope:** Both RN apps: tab labels; every screen's headings/CTAs/empty/error states; offline copy; notification-permission priming per app; EVERY push notification template (title + body ≤ 178 chars) for every event in 07 §7.1, per app; notification-preferences labels; deep-link failure fallbacks; app-store listing copy (title, subtitle, description, keywords) for both apps; handoff-to-web copy.

### 6. api-marketplace.md
**Sources:** `docs/api.md`, `docs/v2/09-BACKEND-PLATFORM.md` §9.1, route files under `app/api/` for auth, account, workers, enquiries, quotes, bookings, connections, reviews, homeowner(s), legal.
**Scope:** For every route: method+path, guard, complete example request (realistic T&T data: real areas, TTD prices, 868 phones), complete success response JSON, every error case as `{code, error}` + HTTP status (canonical taxonomy; read route code — code is truth). Gate walkthroughs as sequences: connection gate at counts 0/1/2/verified; legal gate; KYC-required.

### 7. api-operations.md
**Sources:** `docs/v2/09-BACKEND-PLATFORM.md`, route files for jobs, invoices, crm, credits, tools, enterprise/webhooks, business, workers/offerings.
**Scope:** Same standard: jobs (every legal transition + a 409 CONFLICT_STATE example, job_logs shape), invoices (create incl. Growth-cap 403, pdf, send, recurring), CRM (+TIER_UPGRADE_REQUIRED example), credits (+INSUFFICIENT_CREDITS via tools/ai-reply), offerings (both stacks, converging), enterprise webhooks (CRUD, test, and the OUTBOUND payload contract: envelope, HMAC-SHA256 header spec with worked signing example, retry/auto-disable).

### 8. api-commerce-public.md
**Sources:** route files for payments/stripe, store, ads, public tokens, catalogue, chatbot, feedback, notify, referrals, insurance, prelaunch, health; `docs/v2/08-FLOWS.md` §8.3/8.4/8.7; `docs/v2/14-ADS-PLATFORM.md` §14.3.
**Scope:** Stripe checkout/portal + consumed webhook events (each event → state mutated); store orders (per-product-type fields + email triggers); ads (GET/click today + the Stage-1 self-serve CRUD contract per chapter 14 — mark existing vs H1 contract); public token routes (view/respond/acknowledge incl. expired + already-responded + idempotent double-submit); catalogue cursor pagination worked example; chatbot (shape, streaming, action tags); feedback; referrals; health.

### 9. api-admin-cron.md
**Sources:** route files under `app/api/admin` and `app/api/cron`; `docs/v2/06-ADMIN-CONSOLE.md`; `docs/v2/09-BACKEND-PLATFORM.md` §9.9.
**Scope:** Every admin route with request/response/error examples AND the audit side-effect (action_type written); the RBAC contract per 06 §6.13: `requireAdminCapability(key)`, the capability-key list, FORBIDDEN examples for out-of-grant employee admins (mark V2 contract vs current code); cron routes with secret-header auth example, idempotency, heartbeat expectations.

### 10. admin-permissions.md
**Sources:** `docs/v2/06-ADMIN-CONSOLE.md` (esp. §6.13), `docs/v2/13-ANALYTICS-AND-INTELLIGENCE.md` §13.4, admin route files.
**Scope:** The complete matrix, action by action: every admin action (walk every 06 surface + every admin route) as rows: action | surface | capability key (design the full taxonomy, e.g. `queue.approvals.decide`, `money.manual_payment`, `rbac.grant`) | Owner | Employee default | grantable? | audit action_type | consequences. Then: grants JSONB shape with three realistic employee profiles (moderation-only, ops generalist, finance), the requireAdminCapability flow, missing-grant UI rules (server-enforced deny + hidden nav), audit expectations per class. This is the build spec for `admin_roles`.

### 11. components-primitives.md
**Sources:** `docs/v2/02-DESIGN-SYSTEM.md` §2.5.1 + §2.1–2.4; `docs/v2/02A-DESIGN-R2.md`; existing `components/ui` for baselines.
**Scope:** For all 24 primitives: TypeScript interface (full props, types, defaults, required), CVA variant×size matrix, every visual state in token terms, motion bindings (M-IDs), complete a11y contract (role, aria, keyboard table, focus, announcements), composition/radius-nesting rules, a TSX usage example, dark-mode deltas. Where current code differs from the 02 spec, document the migration DELTA explicitly.

### 12. components-patterns.md
**Sources:** `docs/v2/02-DESIGN-SYSTEM.md` §2.5.2; `docs/v2/03/04/05` for contexts; existing `components/shared` + `components/business`.
**Scope:** Same standard for the 12 patterns: ProfessionalCard (sponsored/skeleton/new variants + both-stack unification interface — the consolidation keystone, exhaustive), SearchBar+Typeahead (debounce contract, groups, keyboard, recent-searches storage), ReviewCard (+distribution-display companion), EnquiryModal/QuoteRequestModal (gate-rendering contract), PricingTierCards (crossover-model display), StatCard, Timeline, VerificationLadder, InvoiceDocument/QuoteDocument (getDocumentBranding props; web/PDF/email targets), CatalogueGrid+PostModal, AdSlot, WhatsAppButton (message-template prop contract).

### 13. analytics-events.md
**Sources:** `docs/v2/13-ANALYTICS-AND-INTELLIGENCE.md` (expand §13.3 to full depth), `docs/v2/08-FLOWS.md`, `docs/v2/14` + `docs/v2/16` for those event sets.
**Scope:** For EVERY event (incl. ads + reserved community): property table (property | type | required | allowed values | example | notes); exact trigger definition (moment, client/server, code layer); envelope properties; consumers (metric/dashboard/funnel); PII classification per property (sensitive = forbidden, show none exist). Funnels as ordered event lists (activation, discovery→enquiry, upgrade, Pioneer conversion, crossover retention, registration intake) with conversion windows. The TypeScript shape of `lib/analytics/events.ts`. Add `pioneer_enrolled{cohort,category}` and crossover events (`crossover_notice_sent`, `crossover_rate_applied`, `registration_lead_from_crossover`).

### 14. motion-implementation.md
**Sources:** `docs/v2/02-DESIGN-SYSTEM.md` §2.4, `docs/v2/02A-DESIGN-R2.md` §2A.4, `docs/v2/07-MOBILE-APPS.md`.
**Scope:** For M1–M16 + the Field mount: exact CSS (keyframes/transitions, named properties, cubic-bezier values), the `lib/motion.ts` module in full TS (duration/easing tokens + per-motion definitions), reduced-motion variant (exact replacement), RN equivalent (Reanimated configs with values) where applicable, performance notes (compositor-only, will-change rules), usage example per motion. Field integration: mount lifecycle (poster → idle → fade after LCP), frame-time watchdog, kill-switch flag, theme-tint, RN app-open variant. Deletion list (glide-up, border-beam, shimmer-slide, gradient-x, spin-slow) with grep-found locations.

### 15. backend-processes.md
**Sources:** `docs/v2/09-BACKEND-PLATFORM.md`, `docs/v2/08-FLOWS.md` §8.7/8.8/8.11, `app/api/cron` files, `lib/` engines (credits, webhooks, rate-limit, email).
**Scope:** Process-grade specs: (1) billing & grace engine — Stripe event→state table, day-3/7/10/14 sweep pseudocode with idempotency keys, Pioneer schedule + month-2.5 card collection, **crossover engine** (paid-months tracking, month-6→7 transition job, T-30/T-7 notices, proration) — new, spec fully; (2) notification dispatcher (lib/notify) — interface, template resolution, preference+quiet-hours order, delivery log, channel adapters; (3) lifecycle scheduler — scheduled_messages shape, sweep, kill-switches, once-only; (4) credits engine; (5) webhook dispatch (signing, retry/backoff, auto-disable/re-enable); (6) reconciliation cron; (7) heartbeats + alerting contract; (8) rate-limit fail-closed design (route matrix when Redis absent/erroring); (9) push fan-out (token lifecycle, prune-on-failure). Each: purpose, data, algorithm, failure modes, idempotency, observability, acceptance criteria.

### V1/V2. Verification passes
**V1 (lexicon, run after ≥5 files):** check every detail file for banned terms, American spellings, emoji in UI copy, bare currency, placeholders, literal colours; fix unambiguous violations directly; report the rest.
**V2 (consistency, run after all 15):** verify pricing/crossover/Pioneer numbers, status vocabulary + colour law, error codes, motion IDs, event names (analytics-events wins), API field names (api-* win), capability keys (admin-permissions wins) across all files; fix unambiguous mismatches; escalate real conflicts.
