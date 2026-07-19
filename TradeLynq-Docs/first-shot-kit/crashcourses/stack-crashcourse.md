# Stack Crash Course — The TradeLynq Codebase in One Sitting

*For a developer joining the team (or an AI session proving it understands the ground). The stack, the load-bearing patterns, and the mistakes that get PRs bounced. Companion to `DEV-START-HERE.md` (setup) and the `first-shot` skill (canon).*

## 1. The shape of the system

**Next.js 16 App Router** (TypeScript strict) on Vercel is the everything-server: public marketplace, customer portal, professional workspace, admin console, and ~80 API routes that are the *only* business-rules layer. **Supabase** is Postgres + Auth + Storage with **RLS enabled and forced on every table** — the database defends itself even if a route is wrong. **Two Expo/React Native apps** (customer, business) consume the same API with bearer tokens. Stripe (recurring billing truth), WiPay (local one-time), Resend (email), Upstash (rate limits), Sentry + PostHog (observability), Tailwind + CVA + Radix (UI).

Route groups: `app/(public)` · `(homeowner)` = Customer portal · `(worker)` + `business/` = the Professional workspace (two stacks converging — build shared things in `components/professional/`) · `admin/` · `api/`. Middleware enforces role namespaces from `lib/routes.ts` — tests import the same file, so routes can't drift.

## 2. The five load-bearing patterns (learn these, the rest follows)

**① The route sequence** — every API handler, in order: rate limit → auth/role/tier/gate helper (`lib/access/api.ts`, returns `{ok}` unions) → legal acceptance where relevant → zod parse → RLS-scoped `createClient()` → `{ data }` or `{ code, error }` from the canonical taxonomy. The admin client (`createAdminClient`) bypasses RLS and is server-only — using it where the user's client belongs is the classic security bug here.

**② Postgres owns the invariants** — triggers keep counts/ratings true; `FOR UPDATE` guards money (credits deduction); partial unique indexes enforce one-active-subscription; enums constrain states; soft deletes everywhere. If a rule must never break, it lives in a migration, not a route. Migrations: `npx supabase migration new`, RLS in the same file, `types/database.ts` regenerated, committed together.

**③ Server Components fetch, URL carries state** — pages fetch in RSCs (no client waterfalls); search/filter state lives in searchParams (shareable, back-button-correct); forms are react-hook-form + zod; `useOptimistic` for instant saves; no global state library, on purpose.

**④ Tokens and states** — styling only through semantic tokens (`bg-card`, `text-muted`, `--accent`); every data surface ships loading (skeleton mirroring real geometry), empty (real copy + action), error (recovery). Money renders `formatTTD()`, numerals in mono `tabular-nums`. The full law: `DESIGN.md` + `docs/v2/02`.

**⑤ Gates are server truth** — the 2-free-reveals→KYC connection gate, tier features (`requireTierFeature` → `TIER_UPGRADE_REQUIRED`), legal acceptance, listing states: all enforced in API + RLS. UI reflects gates; it never *is* the gate.

## 3. Domain vocabulary (10 terms that unlock the codebase)

**Enquiry** (customer→professional job request; the core loop) · **Connection** (a contact reveal; immutable; 2 free then KYC) · **Listing status** (`draft→pending_review→active→suspended`; only active is searchable) · **Verification ladder** (ID → insured → fully verified badges) · **Tier** (Presence→Enterprise; tools gating) vs **account track** (student / sole trader / registered — trust + the crossover pricing) · **Pioneer** (launch cohort, 3 months free, 180 cap) · **Quote/Invoice tokens** (public `/q/[token]`, `/i/[token]` pages customers open from WhatsApp — no login) · **Credits** (metered AI actions, atomic ledger) · **job_logs / audit logs** (append-only history; admin actions always audited).

## 4. What gets PRs bounced (the gatekeeper's shortlist)

Missing any step of the route sequence · admin client where user client belongs · migration without forced RLS · `trade_category` (deprecated — `category_id`) · bare money or USD · "service provider"/"tradespeople"/American spellings in copy · hex colours / `transition: all` / anti-slop patterns · happy-path-only UI (no states) · `any` without justification · claiming done without fresh typecheck/lint output · docs untouched by a behaviour change with no "none needed" statement.

## 5. Where answers live

Setup → `DEV-START-HERE.md` · law → `CLAUDE.md`, `DESIGN.md` · what to build → `docs/v2/` chapter + `docs/v2/details/` (copy decks = every string; api packs = every contract; backend-processes = every engine) · why it's this way → `docs/master/` + the decisions register (D-numbers) · current state → `docs/EXECUTION-ROADMAP.md`. When code and docs disagree: code is truth for what exists, docs for what V2 builds — and flag the gap, never shrug at it.
