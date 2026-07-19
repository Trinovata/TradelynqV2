# 17. Infrastructure Blueprint — The Foundation Nobody Sees

*The backend and shared-infrastructure doctrine: the stack verdict grounded in the actual repository (82 migrations, 22 `lib/` modules, the deploy config — verified 18 July 2026), hosting and data decisions with reasons, the database architecture and its graduation thresholds, the bulletproofing programme for launch, and the define-then-build process that minimises iterations. It closes with co-founder recommendations that would change the product logic — proposals, numbered, awaiting Gregg. Companion depth: [09-BACKEND-PLATFORM](09-BACKEND-PLATFORM.md) (contracts) and [details/backend-processes.md](details/backend-processes.md) (engines).*

---

## 17.1 Philosophy: how eight part-timers out-infrastructure giants

If the competitor is a top-100 tech company, you do not beat them at infrastructure — you make infrastructure a solved, boring problem and beat them where they cannot follow: local depth, trust operations, WhatsApp-native behaviour, and speed of iteration. The doctrine:

1. **Boring technology, aggressively.** One database, one hosting platform, managed services for everything undifferentiated. Every novel component is a tax on a part-time team forever. Innovation budget is spent on the product, never the plumbing.
2. **Reliability is the luxury feature.** In T&T, a marketplace that is *always up and instantly fast on a mid-range phone* already beats most local software and matches the giants where users can feel it. LCP < 2.5s on mobile data is a competitive weapon costing ~TTD $0.
3. **Correctness lives in the database.** RLS forced everywhere, triggers for invariants, `FOR UPDATE` for money — the data defends itself even when application code is wrong. This is how a small team ships fast without breaking things: the floor is unbreakable.
4. **Everything reproducible, nothing artisanal.** Migrations-only schema, env-templated config, one-command local setup, rehearsed rollback. Any capable dev (or AI) can rebuild the system from the repo — the bus-factor answer.
5. **Scale thresholds pre-decided (§17.9), not pre-built.** Building for 100k users before 1k users is how small teams die. Every graduation has a written trigger and a pre-chosen response; none is executed early.

## 17.2 The stack verdict (grounded, not aspirational)

Verified inventory: **82 migrations** (`20250101…` → `20260327…` store orders — the schema story from first enums to token credits, webhooks, Stripe, offerings, subtypes, guardian fields, case notes, GIN indexes), **22 `lib/` modules** (access, actions, admin, ai, analytics, auth, business, chatbot, comm, constants, credits, email, legal, marketplace, payments, pdf, search, supabase, tier, utils, webhooks, whatsapp), 3 production crons in `vercel.json`, Sentry-wrapped `next.config.mjs` with a real CSP.

| Layer | Choice | Verdict & reasoning |
|---|---|---|
| App + API | Next.js 16 on Vercel | **Keep.** One deployable serves marketing, portals, admin, and the canonical API. Serverless absorbs launch spikes with zero capacity planning. |
| Database/Auth/Storage | Supabase (Postgres, RLS, Auth, Storage) | **Keep — the load-bearing choice.** Postgres does marketplace, FTS, credits ledger, and analytics rollups in one system; RLS is the security floor; escape hatch: it's plain Postgres, portable if ever needed. |
| Payments | Stripe (recurring truth) + WiPay (local one-time) + FAC (gated roadmap) | **Keep** the dual-rail: Stripe for machinery, local rails for local behaviour. FAC stays dark behind its gate list (D24). |
| Async | Vercel cron + Postgres-backed queues (outbox, `scheduled_messages`) | **Keep; no queue infra** until §17.9 triggers. The DB *is* the queue at this scale — fewer moving parts, transactional enqueue. |
| Cache/limits | ISR + `unstable_cache` + Upstash Redis | **Keep**, with the fail-closed patch (D23) as a launch gate. |
| Realtime | Pusher present in CSP | **Contain:** one provider for realtime; document where it's used, and prefer polling/refresh where realtime isn't earning its wire (a CSP entry is an obligation — audit it, flag F1 below). |
| Email/AI/Obs | Resend · Anthropic · Sentry + PostHog | **Keep.** All three have delivery logs/graceful degradation designed in ([details/backend-processes.md](details/backend-processes.md) §4). |
| Mobile | Expo apps consuming the web API (bearer) | **Keep**, parity rule enforced (D21) — one business-rules layer, ever. |

**What we deliberately do not adopt** (each rejected for the same reason — operational weight without user-felt benefit at this scale): microservices, Kubernetes/containers, a separate API service, GraphQL, Kafka/queues, multi-region active-active, a second database, self-hosted anything.

## 17.3 Hosting & data decisions (the recommendations, with numbers)

- **Co-locate compute and data in US-East.** Supabase project and Vercel function region pinned together (`iad1` ↔ AWS `us-east-1`). Trinidad→US-East round trip is ~50–70ms — imperceptible next to a single cross-region DB waterfall (3 queries × 70ms extra = a felt delay). **Co-location is the single biggest latency lever we control.** Static assets ride Vercel's CDN edge globally regardless.
- **Why not "closer"?** No cloud region exists in the Caribbean; São Paulo is farther in practice from T&T's northbound routes. US-East also minimises latency to Stripe/Resend/Anthropic APIs (fewer server-side round-trip costs).
- **Data residency:** T&T's DPA 2011 imposes no data-localisation requirement (counsel to confirm — standing item); posture: documented processors (Supabase/AWS, Vercel, Stripe, Resend), disclosed in the privacy policy, KYC artefacts in scoped buckets with signed-URL access and the 90-day archive rule (D25).
- **Backups beyond the vendor:** Supabase PITR (7-day window on Pro) **plus a weekly logical dump** (`pg_dump` via GitHub Actions cron) encrypted to a second provider (Cloudflare R2 or Backblaze B2, ~US$1/mo). This is provider-failure insurance — the difference between "Supabase incident" and "TradeLynq extinction event". **RPO:** ≤ 24h catastrophic / minutes via PITR. **RTO target:** ≤ 4h to a restored environment (rehearsed once before launch — an unrehearsed restore is a rumour).
- **Environments:** production + Vercel previews now; **a real staging** (separate Supabase project, seeded, Stripe test mode) lands in H1 as already gated (consolidation prerequisite). Secrets only in Vercel/Supabase env stores; `.env.example` is the contract; production build asserts the fail-closed set (D23).
- **Domains:** `.tech` V1 → `.tt` with the V2 site (D51); admin on its own origin (D37). All URLs built domain-relative so cutover is config + 301s.

## 17.4 Database architecture (the invisible spine)

**Domain map** (~35 tables today + the 14 V2 additions consolidated below): Identity (profiles + 3 role profiles, subtypes, guardian fields) · Marketplace (categories, connections, enquiries incl. structured case log, offerings, bookings + availability) · Trust (reviews, disputes + case notes, verification fields, KYC) · Operations (jobs + logs, quotes, invoices + recurring, client_contacts) · Billing (plans, subscriptions, payments, credit accounts/ledger/bundles, store orders) · Content/Comms (catalogue, whatsapp_messages, business_knowledge [pgvector], content_library, webhooks + delivery log) · Governance (legal_acceptances, admin_audit_log, user_activity_log, profile views).

**The seven laws** (all already practised; now written as law): ① migrations-only, RLS enabled+forced+policied in the same file, types regenerated and committed together ② invariants in Postgres (triggers for counts/ratings/sync; `FOR UPDATE` for money; partial unique indexes for one-active rules; enums for states) ③ soft delete over hard delete, append-only for history (job_logs, audit, case notes) ④ every FK and filter column indexed; arrays get GIN (service_areas ✅ `20260322`) ⑤ integer TTD everywhere money lives ⑥ `search_vector` maintained by trigger, GIN-indexed (workers ✅, businesses ✅ `20260321`) ⑦ Supavisor transaction-mode pooling for serverless — no long transactions in handlers.

**V2 schema additions — the consolidated migration list** (single source; every item already specified in its owning file): `stripe_events` · `billing_ladder_log` · `pioneer_cohort_counters` · `subscriptions.paid_months` + `crossover_applied_at` · `suspension_reason` · `device_push_tokens` · `notification_preferences` · `notification_deliveries` · `notification_flags` · `scheduled_messages` · `reconciliation_findings` · `cron_heartbeats` · `admin_roles` · `registration_cases` · `profiles.professional_subtype` backfill + `professional_profiles_view` (consolidation Phase-3 read model). Sequence them with the engine that consumes each ([11-EXECUTION-ROADMAP](11-EXECUTION-ROADMAP.md) phases); never land schema ahead of its consumer by more than one phase.

## 17.5 The logic layer (one brain, strong and single)

The ~80 Next API routes are the **only** business-rules layer — web UI, both mobile apps (bearer), n8n, and future partners all pass through it; RLS is the second, independent enforcement underneath. The unbreakable handler shape: rate-limit → auth/role/tier/gate → legal → zod → RLS client → taxonomy response. Idempotency is a design requirement on anything reachable twice (webhooks, crons, tokens, double-taps) with its key stated in the detail packs. Server Actions are UI conveniences that call the same guards — never a second rules path. The api-* detail packs are the executable contract; drift between pack and code is a flagged defect, not a shrug.

## 17.6 Engines & async (the heartbeat)

All specified at implementation grade in [details/backend-processes.md](details/backend-processes.md): billing/grace with the Stripe event→state table and idempotent ladder · Pioneer caps under row locks · the crossover engine (paid-months clock, T-30/T-7 notices, itemised Stripe lines) · the notify dispatcher (single gate, preferences, quiet hours, delivery log, kill-switches) · lifecycle scheduler (enqueue-idempotent, re-validate-before-send, cancellable) · credits (atomic, ledgered) · webhook dispatch (HMAC + replay window + auto-disable) · nightly reconciliation (surfaces, never auto-corrects money) · heartbeats + Discord alerting · push fan-out. **Graduation to real queue infra** (QStash/Inngest) only at §17.9's trigger — the Postgres-backed pattern is transactional, observable, and boring, which is the point.

## 17.7 Performance engineering (the felt layer)

ISR: storefronts 60s + on-demand revalidate on approval/edit · category/SEO 1h · landing 1h; search `s-maxage=30`; dashboards dynamic but **single-RPC aggregates** (the N-query dashboard pattern is banned); images client-compressed → Supabase transforms (WebP/AVIF renditions, portfolio thumbs ≤ 40KB) with `next/image` sized everywhere; fonts self-hosted (D9); budgets as CI gates ([10 §10.4](10-QUALITY-ENGINEERING.md)): LCP < 2.5s mobile / INP < 200ms / CLS < 0.1 / landing JS ≤ 90KB. Real-user vitals reviewed weekly — lab numbers never accepted alone.

## 17.8 Bulletproof at launch (the programme, all gates)

**Security-critical (launch-blocking ●):** ● fail-closed rate limiting on auth/payment/KYC/admin with build-time env assertion · ● Stripe webhook signature + event-ledger idempotency verified by replay test · ● CSP without `unsafe-eval` in production (config already branches on env — verify the prod output) · ● upload hardening (magic-byte sniff, re-encode, EXIF strip) · ● admin defence-in-depth test (middleware + layout + route each independently deny) · secrets hygiene sweep (no tokens in logs/responses; Sentry scrubbing).
**Money-truth:** reconciliation cron live before launch · manual-payment path exercised · grace ladder simulated end-to-end on staging with clock injection.
**Survivability:** heartbeats + one-alert-per-state Discord routing · uptime monitor on `/api/health` + landing · **two rehearsals before 1 Sept:** Vercel rollback and a PITR/dump restore · runbooks current (release-captain owns) · load smoke (k6: search + storefront at 20× expected launch RPS — bottleneck will be DB queries, which §17.7's aggregates pre-empt).
**The morning-of checklist** (release-captain executes, Gregg calls go): health green · crons current · Sentry quiet · golden paths clicked on a real phone · failed-payments zero · supply seeded (180-cap board ready) · rollback handle confirmed.

## 17.9 Scaling thresholds (pre-decided, not pre-built)

| Trigger (measured, not vibes) | Response (pre-chosen) |
|---|---|
| DB CPU sustained > 60% or p95 query > 100ms | Supabase compute tier up (a dial, not a project) — first and cheapest move |
| Search p95 > 500ms at ~5k+ professionals | Materialised search view + tighter tsvector weighting; only if still hurting: dedicated search (Meilisearch) — not before |
| Rollup queries slowing OLTP (analytics weight) | Nightly rollups → read replica for analytics reads; warehouse graduation only if the replica isn't enough |
| Cron sweeps > 5 min or missing windows | QStash/Inngest for the affected job only — not a platform rewrite |
| Image egress cost spike | Cloudflare in front of storage CDN |
| >50k MAU / national-scale moment | Then and only then: the multi-region/read-replica conversation, funded by the revenue that scale implies |

Nothing above happens before its trigger fires. The steward watches the triggers; the responses are already designed, so each is an execution task, not a crisis.

## 17.10 The define-then-build process (less iteration, more building — the doctrine, formalised)

Iterations are purchased at definition time. The pipeline every feature now passes, with **experience-definer** (First Shot kit) as the machine for gate 1:

```
IDEA ──► D-GATE: locked experience definition ──► T-GATE: tracker ──► B-GATE: build ──► V-GATE: verify ──► ship
```

- **D-gate (define):** experience-definer produces the locked definition — journey, every screen to house depth, real copy, states, contracts, edge cases, acceptance criteria, and "what we deliberately did NOT include". Priority order hard-coded: customer convenience → professional convenience → trust → ops simplicity → revenue. *Nothing enters a tracker without a locked definition.* Definitions change only by returning to this gate (recorded), which is precisely what kills mid-build thrash.
- **T-gate (task):** task-master converts the definition to session-sized tasks with model routing and verification commands. If tasking reveals ambiguity, the definition was not done — bounce it back, cheaply, now.
- **B-gate (build):** executors/experts transcribe. A builder with a question is a definition defect — log it as such so the definer's bar rises.
- **V-gate (verify):** qa-gatekeeper against the definition's acceptance criteria; docs move in the same PR.

Measured intent: **≥80% of features ship in one build pass** (rework tracked as a steward metric). The V2 docs corpus already proves the method — the detail files are locked definitions, and building from them is transcription.

## 17.11 Co-founder recommendations — design & business-logic changes (proposals, not decisions)

Invited by Gregg ("suggest design changes; if you can better the business logic, do"). Each is numbered **RP** (recommendation-proposal), states what changes, why (priority order §17.10), effort, and what it touches. None is executed without a D-number.

**RP1 — Guest enquiry with account-claim (the biggest conversion lever I see).** Today Maria must sign up *before* contacting anyone (flow 8.1 gates at reveal/enquiry). Propose: she writes the enquiry first, gives phone/WhatsApp + name, gets a magic-link to *claim* the account afterwards; the connection/KYC gates count identically server-side from first contact. Why: demand-side friction is the marketplace killer; every field before value bleeds customers; the trust model survives untouched because gates are server-enforced per identity, not per session. Effort: M (enquiry flow + claim path + dedupe). Touches: 08 §8.1/8.2, 03 §3.4, api-marketplace. *Risk to manage: spam — keep the 60s dedupe, add phone-OTP on first guest enquiry.*
**RP2 — Response-time as a product surface + auto-rest.** Show "usually responds in ~2h" on storefronts (data exists: `enquiry_viewed_by_pro`); listings ghosting >7 days auto-set to a "resting" state (hidden from search, one-tap wake, WhatsApp nudge). Why: the customer's worst experience is silence; this converts our best professionals' behaviour into visible trust and quietly retires dead supply without admin labour. Effort: S–M. Touches: search ranking inputs, storefront header, a small engine sweep.
**RP3 — Zero-result concierge.** When search returns nothing, offer "Message us on WhatsApp — we'll find you someone" (routes to the team; logged as `search_zero_results` + concierge outcome). Why: at launch density, zero-results *will* happen; a human save converts a dead end into the best story a customer tells, and every concierge request is supply-gap intelligence for the Pioneer per-category board. Effort: S (a CTA + an ops habit). This is a launch-week weapon a big competitor structurally cannot copy.
**RP4 — "Book again" repeat loop.** Completed job → customer's home and the professional's storefront both surface one-tap re-enquiry (pre-filled, skips gates already passed). Why: repeat hiring is where marketplace habit forms; today the repeat path is identical to the first-time path, which wastes earned trust. Effort: S. Touches: 04 §4.1/4.2, storefront CTA state.
**RP5 — Phone-first sign-in for customers (evaluate, don't leap).** T&T identity is a WhatsApp number, not an email. Evaluate Supabase phone-OTP (SMS cost/deliverability via local-capable provider) for the *customer* side only, email remaining for professionals/billing. Why: pairs with RP1 to make the demand side nearly frictionless. Effort: M + per-OTP cost — hence evaluate with beta data first (QC-item, not a build).
**RP6 — Invoice "record payment" honesty + future Connect path.** Keep launch as-is (payments settle off-platform), but add payer-confirmation on the token page ("I've paid this") feeding a two-sided paid state — the behavioural groundwork so that when Stripe Connect facilitation arrives (H2+ option, already architecturally protected by D-era Connect patterns), professionals opt in from a system that already *feels* like payments. Effort: S now, strategic later.

My ordering if Gregg green-lights: **RP3 (before launch — it's cheap and saves launch reputation) → RP2 → RP4 → RP1 (right after beta reads confirm the funnel drop-off) → RP5/RP6 evaluations.**

## Flags

- **F1 — Pusher in the CSP:** `*.pusher.com` is allow-listed but no realtime feature is documented in the corpus; audit `lib/comm`/usages — either document the feature and its fallback, or remove the CSP entry (unused allowances are attack surface and an obligation).
- **F2 — `graph.facebook.com` in connect-src:** presumably WhatsApp/FB tooling; same audit rule as F1.
- The weekly offsite dump (17.3) and the restore rehearsal are **new ops tasks** — add to the launch tracker (release-captain owns).
- §17.11's RPs need D-numbers or rejection at the next decisions pass; RP3 has a launch-window dependency.
