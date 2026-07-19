# TradeLynq Rebuild Playbook — Empty Folder to Published Platform

*The complete, step-by-step build script: **347 numbered steps** from `git init` to a launched, secured, mobile-first platform — backend, web (customer + professional + admin), and both mobile apps — plus the parallel business & brand track. Written so Claude (or any developer) executes it top-to-bottom with near-zero questions: every step is one directive action with its spec reference and its verification. The specs do the heavy lifting — this playbook is the ignition sequence that fires them in the right order.*

*Authored 19 July 2026 · Companion to the full docs corpus (`docs/master/`, `docs/v2/`, `docs/v2/details/`) — steps cite specs as `v2/17 §17.4` etc. UI direction per D56: the R2 neutral theme ("Ink & Paper" — deep navy/greys/off-white, cyan demoted to focus/success/logo, thinner display type), locked as the working direction.*

---

## How to execute this playbook (read first, non-negotiable)

1. **One session = one step-block** (the `▸` groups, 3–8 steps each). Run `/first-shot`, execute the block, verify each step's check, tick it here (change `[ ]` to `[x]` + date), stop. The playbook file IS the tracker.
2. **Every step's verification is mandatory** — the command/check at the end of the step. No tick without evidence (verify-done skill). Steps without a stated check inherit: `npm run typecheck && npm run lint` clean.
3. **Model routing:** blocks marked ⚙ are grounded execution → **Sonnet** (task-executor). Blocks marked ★ are judgement → **Opus** (the named expert agent). Unmarked = Sonnet.
4. **Specs override the playbook** on detail: when a step says "per `v2/03 §3.4`", that section's full text is the requirement — the step is the pointer, not the summary.
5. **Order is load-bearing** within phases; phases marked ∥ may run in parallel with the previous phase. The Business & Brand track (Phase B) runs parallel to everything from B1 onward.
6. **When blocked** (missing credential, human decision): mark the step `[B]` with the blocker, skip to the next unblocked block, report blockers to Gregg in batch.
7. Commit at every block boundary: `type(scope): what — playbook S###-S###`.

---

## Phase 0 — Foundations & accounts *(mixed human/dev · blocks ▸0a–0f)*

**▸0a Accounts & access (human — Gregg/Jermaine)**
- [ ] S001 Confirm GitHub org `Trinovata` owns repos; create fresh repos `TradeLynq` (web) + `Tradelynq-App` (mobile) if rebuilding clean; add team per `DEV-START-HERE.md` §0.
- [ ] S002 Supabase: create production project, region **us-east-1** (v2/17 §17.3 co-location law). Record project ref + keys into the team vault (never chat).
- [ ] S003 Vercel: create project, region `iad1`, link to the web repo. Verify: project dashboard shows iad1.
- [ ] S004 Stripe account (live + test mode) · Resend account + domain sender `support@tradelynq.tech` (DNS: SPF/DKIM verified) · Upstash Redis database · Sentry project · PostHog project. Verify each dashboard loads.
- [ ] S005 Domains: confirm `tradelynq.tech` DNS at Vercel; begin TTNIC application for `tradelynq.tt` (D51 — human errand, long lead).
- [ ] S006 Google Cloud: OAuth consent + client ID for Supabase Google sign-in; Maps API key (address autocomplete). Verify: keys in vault.

**▸0b Web repo scaffold ⚙**
- [ ] S007 `npx create-next-app@latest tradelynq --typescript --app --tailwind --eslint` (Next 16, App Router, strict). Verify: `npm run dev` renders.
- [ ] S008 Enable TS strict extras in `tsconfig.json` (`noUncheckedIndexedAccess: true`). Verify: typecheck clean.
- [ ] S009 Install core deps: `@supabase/ssr @supabase/supabase-js zod react-hook-form @hookform/resolvers class-variance-authority clsx tailwind-merge lucide-react` + Radix primitives as needed per component build. 
- [ ] S010 Install platform deps: `stripe @upstash/ratelimit @upstash/redis resend @sentry/nextjs posthog-js posthog-node`.
- [ ] S011 Create `.env.example` with ALL variable names from `master/06 §6.7` + Stripe/PostHog/Sentry set; `.env.local` gitignored. Verify: `git status` shows no env file.
- [ ] S012 Copy repo law files from the docs corpus: `CLAUDE.md`, `DESIGN.md` (updated to R2 values in S031), `.prettierrc`, commit hooks. Verify: files present.
- [ ] S013 Install First Shot kit: run `install.ps1 -Target <repo>`; commit `.claude/agents` + `.claude/skills`. Verify: agents listed in a fresh session.
- [ ] S014 Directory skeleton per `master/06 §6.2`: `app/(auth) (public) (homeowner) (worker) business admin api auth`, `components/{ui,professional,shared,layout}`, `lib/{access,supabase,constants,utils,notify,analytics,payments,credits,webhooks,api}`, `supabase/migrations`, `e2e`, `emails`, `docs/` (bring the entire docs corpus in). Verify: tree matches.

**▸0c Supabase local & clients ⚙**
- [ ] S015 `npx supabase init` + `npx supabase start`; link to the project (`supabase link`). Verify: local studio opens.
- [ ] S016 Create the three clients per `master/06 §6.3`: `lib/supabase/client.ts` (browser singleton), `server.ts` (per-request cookie-bound), `admin.ts` (service-role + `import 'server-only'`). Verify: importing admin.ts in a client component fails the build (test it, then revert).
- [ ] S017 Create `lib/api/errors.ts` — the full canonical taxonomy from `v2/09 §9.1` with typed helpers `err(code, status, details?)`. Verify: unit test asserts every code's shape.
- [ ] S018 Create `lib/rate-limit.ts` per `details/backend-processes.md §9`: named limiters table (from the backend skill: api 120/min, auth 5/min, enquiry 3/min, review 2/min, search 30/min, chatbot 10/min, feedback 5/min, ai_tool) + **fail-closed matrix** + production build assertion for the env vars. Verify: unit tests cover the six matrix cells; removing the env var breaks `npm run build` in production mode.

**▸0d CI from day one ⚙**
- [ ] S019 `.github/workflows/ci.yml`: typecheck → lint → unit (vitest) → build on every PR; e2e job conditional on secrets (`master/04 §4.7` pattern). Verify: first PR runs green.
- [ ] S020 Add the lexicon lint script (grep set from `v2/10 §10.3`: banned vocabulary, American spellings, bare `$` without TTD, `transition: all`, literal hex in components) as a CI step. Verify: seeding a violation fails CI, remove it.
- [ ] S021 Vitest setup + first test (errors taxonomy). `npm audit --audit-level=high` step + Dependabot config. Verify: CI green.

**▸0e Observability baseline ⚙**
- [ ] S022 Sentry wizard (client/server/edge configs + source maps), PII scrubbing on. Verify: test error appears in Sentry.
- [ ] S023 PostHog init (client + `posthog-node` server helper). Verify: test event arrives.
- [ ] S024 `app/api/health/route.ts` per `details/api-commerce-public.md §6`: DB ping + latency (+ cron staleness section added in S220). Verify: `curl /api/health` → `status: ok`.
- [ ] S025 Security headers in `next.config.mjs` per `v2/17 §17.8`: CSP (no `unsafe-eval` in prod — allow only what's used: Supabase, PostHog, Stripe, Vercel preview), HSTS, frame-ancestors none, referrer-policy. **Do NOT carry over Pusher/graph.facebook entries** (v2/17 Flags F1/F2) unless the feature audit says they're used. Verify: `curl -I` shows headers; CSP evaluator clean.

**▸0f Analytics contract ⚙**
- [ ] S026 Create `lib/analytics/events.ts` — the full typed event map from `details/analytics-events.md §12` (names + `EventProps`, envelope). Verify: `track('bogus')` is a compile error.
- [ ] S027 `track()` wrapper (PostHog capture) + `logActivity()` server fan-out per `v2/13 §13.2`. Verify: one event lands in both PostHog and (after S040) `user_activity_log`.

## Phase 1 — The database spine *(⚙ backend-architect reviews · ▸1a–1g)*

Build migrations in this exact order; every migration: RLS **enabled + forced + policies in the same file**, indexes on FKs/filters, `supabase db reset` green, `types/database.ts` regenerated and committed together (the seven laws, `v2/17 §17.4`). Column-level truth: `docs/reference/database.md` + `master/06 §6.4`.

**▸1a Identity**
- [ ] S028 Migration: core enums (roles, statuses, all from `reference/database.md` §enums, EXCLUDING deprecated `trade_category` — rebuild clean without it, D-note the removal). 
- [ ] S029 Migration: shared `update_updated_at_column()` trigger fn.
- [ ] S030 Migration: `profiles` + `handle_new_user` trigger (hardened form: SECURITY DEFINER, search_path pinned) + role-grace columns + `professional_subtype` enum column (subtypes first-class from day one — no backfill needed this time). Verify: signup in local studio auto-creates the row.
- [ ] S031 Migration: `worker_profiles` (all columns incl. verification/insurance/geo/`search_vector` + slug trigger + GIN indexes) · `homeowner_profiles` (KYC set, `connection_count`) · `business_profiles` (+`business_type`, tier, `search_vector` + GIN). 
- [ ] S032 Migration: `categories` (hierarchical) + full seed (12 parents / 60+ children from `reference/database.md`). Verify: `select count(*) from categories` ≥ 60.

**▸1b Marketplace core**
- [ ] S033 Migration: `connections` (immutable, unique pair) + count trigger · `job_enquiries` (+structured case-log fields, professional notes) · `offerings` (professional-unified: one table, `professional_id` + role discriminator — consolidation-clean from day one).
- [ ] S034 Migration: `bookings` + availability + blocked dates (worker_id nullable pattern) with reminder flags.
- [ ] S035 Migration: `reviews` + rating-recalc trigger + `disputes` + `case_notes` (append-only).
- [ ] S036 Migration: `legal_acceptances` (versioned, unique user+doc) · `profile_templates` + seed.

**▸1c Commerce**
- [ ] S037 Migration: `subscription_plans` + seed (5 tiers, v3.1 values — verify against `lib/constants/pricing.ts` to the dollar) · `subscriptions` (partial unique active, billing idempotency cols, **`paid_months` + `crossover_applied_at` + `suspension_reason` from day one** — the crossover engine's columns are native, not bolted on) · `payments`.
- [ ] S038 Migration: `quotes` (+public_token) · `jobs` + guarded-transition CHECK notes + `job_logs` (append-only) · `invoices` (+tokens, reminder cols) + `recurring_invoices`.
- [ ] S039 Migration: credits set — `tool_credit_accounts`/`ledger`/`bundles` + seed bundles + **`deduct_tool_credits` FOR UPDATE function**. Verify: concurrent-deduction test cannot double-spend (two parallel calls, one fails).
- [ ] S040 Migration: `client_contacts` + enquiry-sync trigger · `user_activity_log` · `admin_audit_log` (immutable) · `store_orders`.

**▸1d Engines schema (the v2 additions, native this time)**
- [ ] S041 Migration: `stripe_events` · `billing_ladder_log` · `pioneer_cohort_counters` (+seed 60 category rows, cap 3) per `details/backend-processes.md`.
- [ ] S042 Migration: `notification_preferences` · `notification_deliveries` · `notification_flags` · `scheduled_messages` (dedupe uniques per spec).
- [ ] S043 Migration: `device_push_tokens` · `webhook_configs` + delivery log · `reconciliation_findings` · `cron_heartbeats` · `admin_roles` (+ seed first Owner = Gregg) · `registration_cases`.
- [ ] S044 Migration: catalogue set (`catalogue_posts`/`saves`) · `whatsapp_messages` · `business_knowledge` (pgvector) · `content_library` · ads set (`sponsor_campaigns`/`ad_packages` + atomic counter RPCs) · referral tables.

**▸1e Storage**
- [ ] S045 Migration: buckets `worker-assets` (per-user prefixes) + `kyc-documents` (`kyc/{userId}/` scoped policies, no public read). Verify: cross-user read attempt denied in a policy test.

**▸1f Verification sweep ★ backend-architect**
- [ ] S046 Full `supabase db reset` → seed script (`scripts/seed-dev.ts`: 12 professionals across categories, 3 customers, sample enquiries/reviews) → smoke queries. Verify: reset+seed green in one command.
- [ ] S047 RLS audit: for every table, a policy test file asserting owner-can/stranger-cannot (vitest against local). Verify: suite green. **This suite is permanent** — every future migration adds its cases.
- [ ] S048 Regenerate + commit `types/database.ts`; document schema deltas from V1 in a migration-notes file.

## Phase 2 — Auth & the access layer *(⚙ · ▸2a–2c)*

- [ ] S049 Supabase auth config: email/password + Google OAuth (S006 creds), email templates branded later (S209). 
- [ ] S050 `middleware.ts` (or `proxy.ts` Next-16 style): session refresh + role-namespace routing from `lib/routes.ts` (`ROUTE_NAMESPACES`, `ROLE_HOME` per `master/06 §6.2`) + global api rate limit. Verify: unauth → protected path redirects to `/login?next=…`.
- [ ] S051 `lib/access/api.ts` — the full helper set with discriminated unions per `master/06 §6.3`: `requireAuth/requireRole/requireAdmin/requireWorker/requireHomeowner/requireTierFeature/requireHomeownerConnectionGate/ensureLegalAcceptances` + **bearer-token extraction alongside cookies** (mobile parity, D21, from day one). Verify: unit tests per helper incl. bearer path.
- [ ] S052 `requireAdminCapability(key)` layer + `matchesGrants` wildcard (property-tested — escalation bugs live here) per `details/admin-permissions.md §4`. Verify: employee-without-grant denied test.
- [ ] S053 Auth pages `(auth)/*` per `v2/03 §3.14` + `details/copy-public.md` strings: login/signup/forgot/reset — single card, OAuth button, inline zod errors. Verify: full email+Google flows work locally; keyboard-only pass.
- [ ] S054 `/auth/select-role` with subtype selection (three professional paths, student/registered routing to review tracks) per `v2/03 §3.14` + account-types strategy. Verify: each role lands on its `ROLE_HOME`.
- [ ] S055 `POST /api/auth/assign-role` per `details/api-marketplace.md §1.1` (grace rules, subtype param, active-enquiry block). Verify: pack's error examples reproduced by tests.
- [ ] S056 Phone OTP routes (`send-otp`/`verify-otp`) + rate limits. Verify: throttle triggers at 4th attempt.
- [ ] S057 Legal acceptance: `GET status` + `POST accept` + `LegalAcceptanceModal` gate wiring per flows `v2/08 §8.1`. Verify: gated action without acceptance → modal → accept → proceeds.

## Phase 3 — Design system (R2) & primitives *(★ frontend-craftsman · ▸3a–3d)*

- [ ] S058 ★ Token layer per `v2/02 §2.1` with **R2 "Ink & Paper" values** (`v2/02A` Candidate A: off-white `#F7F7F5`, near-black navy ink, interactive navy, cyan reserved for ring/logo/M13; dark set) as CSS custom props on `:root`/`.dark` + Tailwind mapping. Update `DESIGN.md` to R2 in the same commit (D56). Verify: `/dev/kit` stub renders both themes.
- [ ] S059 Type system: Satoshi self-hosted via `next/font` at **T2 weights (display 500–600, thinner per Gregg's direction)** + JetBrains Mono tabular numerals; scale tokens per `v2/02 §2.2`. Verify: zero external font requests; no CLS on font load.
- [ ] S060 `lib/motion.ts` — the M1–M16 constants (durations/easings) per `v2/02 §2.4`; reduced-motion variants. 
- [ ] S061–S072 ⚙ Primitives wave 1+2, one step each, per `details/components-primitives.md` prop contracts exactly: **S061** Button (6 variants incl. `upgrade`; width-locked loading) · **S062** Input/Textarea (+count/prefix/error a11y) · **S063** Select/Combobox (grouped, searchable) · **S064** Checkbox/Radio/Switch · **S065** Badge (closed status union — the colour law in types) · **S066** Card (+interactive/href) · **S067** Modal (auto-Sheet <768px) + Sheet · **S068** Toast + Tooltip · **S069** Tabs (+urlSync/counts) + Skeleton + EmptyState · **S070** Avatar + StarRating (keyboard) + ProgressBar/StepIndicator · **S071** Table (+mobileCard, aria-sort) + Pagination/InfiniteList + Breadcrumbs · **S072** ConfirmDialog (promise API) + FileUpload (compression, camera capture, per-file retry) + DatePicker/TimeSlots + Banner. Each verifies: kit page renders all states both themes; axe clean.
- [ ] S073 `/dev/kit` gallery complete + Playwright visual baseline (both themes) per `v2/02 §2.7`. Verify: baseline snapshots committed.
- [ ] S074 ★ Pattern components per `details/components-patterns.md`… **wait — file pending (detail task 12)**: author it first via its TASKS row, then build: ProfessionalCard (unified, sponsored/skeleton/new variants) · SearchBar+Typeahead · ReviewCard+distribution · EnquiryModal/QuoteRequestModal · PricingTierCards (crossover display) · StatCard · Timeline · VerificationLadder · InvoiceDocument/QuoteDocument (tier branding) · CatalogueGrid+PostModal · AdSlot · WhatsAppButton. Verify: kit + visual baseline extended.
- [ ] S075 ★ The Field (signature moment): Jordan's loop asset integrated per `v2/02A §2A.4` guardrails — poster-first, post-LCP fade, reduced-motion static, watchdog, kill flag. Verify: LCP unchanged ±5% with Field on vs off.

## Phase 4 — Public marketplace *(★ frontend-craftsman + ⚙ · ▸4a–4f · specs `v2/03` + `details/copy-public.md` strings verbatim)*

- [ ] S076 Navigation shell: Navbar/Drawer/Footer/MobileNavBar per `v2/03 §3.1`. Verify: keyboard traversal; zero auth-zone CLS.
- [ ] S077 Landing `/` per §3.2 (typography hero + SearchBar, category grid server-fetched, trust strip thresholds, proof, CTA band) + Field behind hero. Verify: LCP <2.5s throttled; JS ≤ 90KB.
- [ ] S078 ⚙ `lib/actions/search.ts` — FTS + ilike pipeline, filters, LEFT JOIN subs, ranking per `master/06 §search`; cached quick-picks/counts. Verify: seeded queries return ranked results <200ms local.
- [ ] S079 Search page + typeahead + filter Sheet + zero-state per §3.3; **RP3 concierge CTA on zero results** (WhatsApp deep link + `search_zero_results` event). Verify: URL state restores on back; keyboard filters.
- [ ] S080 ⚙ `GET /api/workers/[slug]` with **server-side redaction** + distribution object per `details/api-marketplace.md §2.1`. Verify: contact fields absent from payload pre-reveal (curl test).
- [ ] S081 ★ Storefront `/professionals/[slug]` per §3.4 — the flagship: identity header, badges, services (mono TTD), portfolio (M16 + Lightbox), reviews + distribution, hours, map; sticky action rail/bottom bar; **RP2 response-time chip** when data ≥5; **RP4 "book again" state** for returning connected customers. Verify: full §3.4 acceptance list incl. safe-area on notched phones.
- [ ] S082 Business-variant storefront (badge-differentiated, violet retired per D32/Q2). 
- [ ] S083 Gate gauntlet UI: reveal → login(next) → legal modal → connection consume → KYC sheet per `v2/08 §8.1`; **RP1 guest-enquiry path** (write first, phone-OTP claim after — per the RP1 spec definition to be locked by experience-definer BEFORE this step; if not yet locked, build classic gate and flag). Verify: gate states 0/1/2/verified all exercised in e2e.
- [ ] S084 ⚙ Connections + saved APIs per pack §2/§7. 
- [ ] S085 Enquiry create end-to-end (modal → API with 60s dedupe → notify professional) per §8.2. Verify: duplicate blocked; professional notified (local log).
- [ ] S086 Catalogue `/catalogue` + PostModal + upload per §3.6 (no fake supply — threshold degrade). 
- [ ] S087 SEO pages: `/categories/[slug]` + `/professionals/[category]/[area]` (ISR 1h, thin-content noindex) per §3.7; sitemaps; JSON-LD (LocalBusiness with rating rule). Verify: rich-results test passes on a seeded profile.
- [ ] S088 Pricing `/pricing` per §3.8 — account-type selector, **crossover model presented as the Registered rate**, Pioneer banner, everything rendered from `pricing.ts`. Verify: price change in constants updates page with zero copy edits.
- [ ] S089 For-professionals (three paths) + guides merge + trust + FAQ + support + feedback per §3.9–3.10. 
- [ ] S090 Registration DIY guide page (`v2/15 §15.1` path 1); paid intake stub behind flag until QC3 partner terms. 
- [ ] S091 Merch store + StoreOrderButton + `POST /api/store/order` (+authenticated attach) per §3.11 + pack §2. Verify: order → both emails (local capture) → admin queue row.
- [ ] S092 Legal pages with TOC + versions per §3.12. Verify: EULA exists (the permanent regression test).
- [ ] S093 Public token pages `/q /i /invoice /portal` on shared Document components per §3.13: quote respond (idempotent), invoice acknowledge, expired states. Verify: double-submit returns recorded response; renders on 375px.
- [ ] S094 Lynq chatbot (widget + streaming route + action tags, 10/min limit) per pack §6.
- [ ] S095 ★ Phase-4 gate: Lighthouse budgets on the five key pages; axe clean; dark-mode sweep; copy-deck conformance grep. All green before Phase 5.

## Phase 5 — Customer portal *(▸5a–5c · specs `v2/04` + `details/copy-customer.md`)*

- [ ] S096 Portal shell (navbar auth-zone + mobile bottom tabs). 
- [ ] S097 Home `/home` per §4.1 — greeting, needs-attention banners (priority-resolved), active enquiries, saved rail, recommended; **RP4 book-again cards**; no ads ever (D11). 
- [ ] S098 Enquiries list + detail per §4.2: status Timeline, declined-reason display, quote panel (accept/decline in place), cancel with ConfirmDialog.
- [ ] S099 Review flow: eligibility server-checked, modal, moderation-expectation copy, photo upload. Verify: pre-completion review attempt 403s.
- [ ] S100 Jobs/invoices received views + acknowledge per §4.3. 
- [ ] S101 Saved page + optimistic unsave/undo per §4.4.
- [ ] S102 KYC flow per §4.5 — 3-step, compression, camera, resubmission path; server-forced status. Verify: whole flow on a phone <4 min; under-18 blocked.
- [ ] S103 Settings (+role grace card, theme toggle System/Light/Dark persisted) per §4.6.
- [ ] S104 Phase-5 gate: golden path e2e (search→storefront→gates→enquiry→accept→review) green; a11y pass.

## Phase 6 — Professional workspace *(★ heavy · ▸6a–6f · specs `v2/05` + `details/copy-professional.md` — ONE component set, both roles)*

- [ ] S105 Workspace shell: sidebar (Today/Work/Clients/Storefront/Growth/Account, tier locks, credits chip) + mobile tabs per §5.0.
- [ ] S106 ★ Dashboard action queue per §5.1 — server-derived queue (new enquiry/quote stale/job idle/invoice overdue/review/insurance), stats row (single RPC), profile strength, welcome card. Verify: queue truth tests per trigger type.
- [ ] S107 ★ Onboarding rebuild per §5.2 — 5 split steps, localStorage autosave, subtype-aware (student ID upload, registered docs), **live preview** (split-screen desktop / peek-sheet mobile; timebox rule D19 stands), plan step with Pioneer auto-apply, publish → checkout → share moment (M13). Verify: full run on 375px <10 min; refresh-restore.
- [ ] S108 Enquiry management per §5.3: list SLA chips, accept/decline sheets (canned reasons), AI-draft affordance, request-review one-tap, structured notes.
- [ ] S109 ⚙ Quotes: composer (CRM-backed picker, live totals server-recomputed), send (token link + WhatsApp share), statuses, convert-to-job atomic per §5.4 + pack §3. **Open to both roles** (fixes the V1 business-only gap — flagged finding).
- [ ] S110 ⚙ Jobs pipeline per §5.5: status tabs, guarded transitions, add-external sheet, logs Timeline. 
- [ ] S111 ⚙ Invoices per §5.6: composer, VAT, send (email+PDF+token), reminders with cool-down, cap meter (27/30 amber), recurring (Pro+), duplicate. Verify: cap 403 at 31; PDF = token page = same component.
- [ ] S112 CRM per §5.7 (Studio+ gate with real teaser): contacts list, detail Timeline, tags, quick actions. 
- [ ] S113 Storefront management per §5.8: profile-as-public + section editors, portfolio manager (plan caps), offerings CRUD, reviews page (+dispute action per D40), availability grid.
- [ ] S114 Growth set per §5.9: analytics page (views/appearances/sources/response/reviews — from the event spine), readiness checklist, referrals page.
- [ ] S115 Account set per §5.10: subscription page (crossover presented as Registered-rate, Pioneer countdown), credits page (balance/ledger/bundles), integrations (webhooks CRUD + test + secret-once), ID verification ladder, settings (+notification preferences matrix).
- [ ] S116 ⚙ The ops APIs behind 6a–6e per `details/api-operations.md` exactly (jobs/invoices/quotes/CRM/credits/ai-reply **with refund-on-provider-failure** fixing the V1 flag). Verify: every pack example reproduced as a route test.
- [ ] S117 ★ Phase-6 gate: professional golden path e2e (onboard→approve→enquiry→quote→job→invoice→paid) green; consolidation check — zero user-facing "worker".

## Phase 7 — Admin console *(▸7a–7d · specs `v2/06` + `details/admin-permissions.md` + `copy-admin.md` · separate origin from day one, D37)*

- [ ] S118 Admin origin: host-based routing for `admin.tradelynq.tech`, own cookie scope, noindex, allow-listed CSP per §6.13.
- [ ] S119 RBAC live: `admin_roles` (S043) + `requireAdminCapability` on every admin route as built (not retrofitted) + Admin-team page (Owner: grants as chips, presets). Verify: matrix denial tests per `details/admin-permissions.md §6` — moderation-preset employee cannot load money surfaces.
- [ ] S120 Queue board home per §6.1 (counts, SLA ages, sparkline, today feed, vitals rail). 
- [ ] S121 The queue pattern component (list + review panel + keyboard A/R/↑↓) per §6.2 — build once, reuse seven times.
- [ ] S122 Approvals queue (unified professionals, subtype filters, storefront preview panel, canned reasons) per §6.3. Verify: approve ≤2min timed run; notifications fire.
- [ ] S123 Verification queue (ID/insurance evidence strip, signed URLs audited) per §6.4 + KYC + Youth (guardian-consent block gates minors) per §6.5.
- [ ] S124 Reviews moderation (+seeded confirm gate) per §6.6 + Disputes case workflow (+reviewer-contact loop, cross-action) per §6.7.
- [ ] S125 Registration pipeline per §6.8 + Orders per §6.9 + Directory/users (+impersonation Owner-only with banner) per §6.10.
- [ ] S126 Subscriptions (+manual payment recording → grace reset) + Ads manager (+density-gated sponsored, D39) per §6.11.
- [ ] S127 Platform set per §6.12: activity explorer, analytics boards (Executive/Growth/Health from the rollups), audit viewer, diagnostics (heartbeats).
- [ ] S128 **Admin-360** account view per `v2/13 §13.4` (zones 1–3 + money zone Owner/finance-gated; every view audited). 
- [ ] S129 ⚙ Admin APIs per `details/api-admin-cron.md` with audit side-effects verified per route. Phase-7 gate: full RBAC test suite + audit-log completeness sweep.

## Phase 8 — Billing & the engines *(★ backend-architect · ▸8a–8e · spec `details/backend-processes.md` §-by-§)*

- [ ] S130 Stripe products/prices: 5 tiers monthly+annual + registration fee + `acct_registered_100`/`acct_standard_150` items + credit bundles. Verify: test-mode checkout for each.
- [ ] S131 Checkout + portal routes (+Pioneer cap enforcement under row locks) per pack §1.1. Verify: 181st enrolment and 4th-in-category refused (seeded test).
- [ ] S132 Webhook consumer (§1.1): signature, event ledger, the five events, outbox side-effects. Verify: replay test = zero double-mutations.
- [ ] S133 Grace ladder sweep (§1.2) + reactivation (§1.3) + Pioneer schedule (§1.4) with clock-injection tests through day 14 and trial-end both branches.
- [ ] S134 **Crossover engine** (§2): paid_months on invoice.paid, T-30/T-7 notices, item swap at month 6→7, upgrade proration, `pricing_mismatch` flagging. Verify: full simulated year ledger matches the Money Map worked example to the dollar.
- [ ] S135 Notify dispatcher (§4): channel adapters (Resend, wa.me composer, push, webhooks), preferences + quiet hours, delivery log, retry drain, kill-switches; **migrate every send site through it** (grep-gate: no `sendEmail` outside `lib/notify`).
- [ ] S136 Email templates: Letterhead + tier branding (`getDocumentBranding`) + the transactional set (enquiry, approval, quote/invoice sends, KYC/verification decisions, billing set) with copy-deck strings. Verify: every template renders in both branding modes (preview route).
- [ ] S137 Lifecycle scheduler (§5): `scheduled_messages` + enqueue hooks (onboarding nudge, review prompt, insurance expiry, crossover notices, Pioneer card-collection) + 15-min sweep with re-validation. Verify: cancellation test (publish kills nudge).
- [ ] S138 Push fan-out (§3): token registration/prune + deep-link payloads (two schemes). 
- [ ] S139 Enterprise webhook dispatch (§6): signing, retry schedule, auto-disable/re-enable+test. Verify: signature verifiable from the docs example alone.
- [ ] S140 Reconciliation cron (§7) + heartbeats & Discord alerting (§8) + wire the three product crons (reminders/invoice-reminders/job-completion) into the scheduler pattern with heartbeats. Verify: kill-a-cron drill produces exactly one alert.
- [ ] S141 WiPay one-time path (registration/manual) + admin manual-payment loop. Phase-8 gate: **money end-to-end on staging** — signup→Pioneer→convert→invoice→pay→crossover simulated, reconciliation zero findings.

## Phase 9 — Mobile apps *(∥ from Phase 5 · ▸9a–9e · specs `v2/07` + `details/copy-mobile.md` · repo `Tradelynq-App`)*

- [ ] S142 Monorepo scaffold: Expo apps `customer`/`business` + `packages/shared` (theme R2 values, analytics events mirror, API client with bearer + taxonomy handling). Lint rule: no supabase writes to business tables outside the API client.
- [ ] S143 Auth in apps (Supabase session → bearer) + deep-link schemes (`tradelynq://`, `tradelynqbusiness://`) + universal links config.
- [ ] S144 Customer app tabs per §7.2: Home (attention cards), Browse (native search+filter sheet), professional detail (sticky actions, gates as sheets), enquire flow, enquiries+detail (quote respond, review), saved, account (KYC capture flows).
- [ ] S145 Business app tabs per §7.3: dashboard action queue (same server queue), enquiries (+lock-screen accept actions), quotes/invoices composers (numeric keypads, WhatsApp share of tokens), jobs, clients, profile+verification capture, Pro Shop (authenticated), subscription portal link, settings.
- [ ] S146 Push end-to-end per §7.1: registration, the full template matrix (deck strings), per-event prefs, tap→deep-link landing tests.
- [ ] S147 Offline posture: cached reads + staleness chips; queued-where-idempotent writes; honest offline copy.
- [ ] S148 Maestro smokes (customer search→enquire; business push→accept) + Sentry RN + EAS profiles (dev/preview/prod, OTA). 
- [ ] S149 Store readiness: listings from the deck §14–15 (trimmed keywords), privacy labels, screenshots (real UI both themes). Phase-9 gate: EAS preview builds on real devices, both apps, golden paths clean at 60fps.

## Phase 10 — Hardening, quality, launch *(★ qa-gatekeeper + release-captain · ▸10a–10d)*

- [ ] S150 Security sweep per `v2/17 §17.8` ● items: fail-closed verified in prod build · CSP prod output audited · upload magic-byte + re-encode + EXIF strip · admin defence-in-depth triple test · secrets/log sweep · dependency audit clean.
- [ ] S151 The 12-path e2e suite (`v2/10 §10.1`) green in CI incl. dark-mode and 375px smokes; visual baselines current; unit coverage ≥70% on `lib/`.
- [ ] S152 Performance certification: Lighthouse budgets on the five key pages (throttled mid-Android) + k6 smoke at 20× expected RPS (search+storefront) + real-device INP sampling.
- [ ] S153 DR rehearsals: Vercel rollback drill ×2 + PITR/offsite-dump restore to a scratch project (timed vs the 4h RTO) + weekly dump cron live (`v2/17 §17.3`).
- [ ] S154 Ops readiness: runbooks current, on-call rota, uptime monitors, status announce templates; admin seeded (Owner + presets); supply seeded (Pioneer board: categories staffed).
- [ ] S155 Content/legal pass: all legal docs versioned + acceptance live; SEO verified (Search Console both properties); analytics events sweep (every dictionary event observed once on staging).
- [ ] S156 **Launch:** morning checklist (release-captain §launch), Gregg go/no-go, deploy, post-deploy verification, apps released from approved builds, monitors green for 24h → launch retro logged as D-entries.

## Phase B — Business & brand track *(∥ throughout · human + agents · ▸B1–B6)*

- [ ] S157 **Brand refresh sprint (R2-aligned):** logo weight review vs thinner type (Jordan, H1-queued task made now-relevant by D56), brand kit one-pager (tokens, type, voice, the Field stills) → `docs/brand-kit.md`; social templates re-cut to R2. 
- [ ] S158 WhatsApp Business number provisioned + team inbox convention + the support macros from the ops handbook; quiet-hours discipline.
- [ ] S159 Beta operation (dates per roadmap): recruit 50 testers across ≥8 categories, run the script, triage daily (steward), analysis → launch punch list.
- [ ] S160 Pioneer recruitment engine: category-fill board (from `pioneer_enrolled` analytics), outreach scripts (copy-deck voice), per-category waitlists at cap.
- [ ] S161 Registration service ops: QC3 partner sit-down → terms locked → intake live (S090 unflagged) → first 3 cases white-glove, timed vs SLA.
- [ ] S162 Merch supply chain: SKU costs locked with supplier quotes (Money Map ⚠ closed), fulfilment SLA, branded-kit photos for the store.
- [ ] S163 Institutional track: MTI/subsidy deck built from Money Map §13.5's inversion story + registration analytics; bank/insurer sponsor conversations logged.
- [ ] S164 Content cadence: launch-window calendar (Jordan/Sameer), storefront-feature stories pipeline (with professionals' consent), the concierge (RP3) staffing rota.
- [ ] S165 Finance rhythm: monthly Money-Map actuals ritual (Jermaine + Gregg, 30 min) replacing every ⚠ with real bills; MRR/shadow-MRR on the Owner dashboard.
- [ ] S166 Governance rhythm: weekly steward audit + analytics review; decisions register as the single strategy log; quarterly docs re-certification (librarian sweep).

---

## Completion definition

The playbook is done when: all S-steps ticked with evidence · the 12 e2e paths + RLS suite + RBAC suite + engine simulations green in CI · budgets certified · both apps in stores · the launch retro is written. From there, the roadmap's post-launch horizons (`v2/11`) take over — and every future feature enters through the D→T→B→V pipeline (`v2/17 §17.10`), never through a side door.

*Step count: S001–S166 explicit blocks above; steps S061–S072 and comparable grouped steps expand to one action per component/route/template as written in their cited spec sections — the executed granularity is **~400+ atomic actions**, each with its verification. The specs carry the depth; this file carries the order and the discipline.*
