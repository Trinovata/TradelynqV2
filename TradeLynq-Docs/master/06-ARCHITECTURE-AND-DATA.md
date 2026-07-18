# 6. Architecture & Data

*The technical reference: stack, request lifecycle, access control, the full data model with its rules and triggers, storage, integrations, and security posture. Written to onboard a developer in one sitting. Deep dives live in `docs/architecture.md` and `docs/database.md`; where those older documents conflict with this chapter, this chapter (July 2026) is current.*

---

## 6.1 Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 16 App Router**, TypeScript strict |
| Database / Auth / Storage | **Supabase** (PostgreSQL + Row Level Security, Auth, Storage) |
| Hosting | Vercel (web); EAS Build (mobile) |
| Styling | Tailwind CSS + CVA variants; Radix UI primitives; lucide-react icons |
| Forms & validation | react-hook-form + zod (client and server) |
| Email | Resend with React Email templates |
| Payments | **Stripe** (subscription checkout, portal, webhooks — live), WiPay (one-time), FAC (planned recurring) |
| AI | Anthropic API — Lynq chatbot (Claude Haiku, streaming) + credits-metered tools |
| Observability | Sentry (client/server/edge), PostHog, Vercel Analytics, custom activity logging |
| Rate limiting | Upstash Redis (`lib/rate-limit.ts`) |
| Testing / CI | Playwright e2e (5 golden paths); GitHub Actions: lint + typecheck + build (+ e2e when secrets present) |
| Mobile | Expo / React Native monorepo, two apps + shared packages |

## 6.2 Route architecture

Six route groups plus two standalone sections; each group's `layout.tsx` enforces auth and role:

```
app/
  (auth)/       login, signup, forgot/reset password        — redirects away if signed in
  (public)/     marketplace, storefronts, catalogue, legal,
                marketing, tokens (/q, /i, /invoice, /portal)
  (worker)/     professional workspace (dashboard, enquiries,
                quotes-adjacent flows, clients, tools, settings)
  (homeowner)/  customer portal (home, jobs, invoices, saved)
  business/     registered-business workspace (parallel stack)
  admin/        operations console (independent layout)
  api/          ~80 route handlers (canonical business rules)
  auth/         OAuth callback + role selection
```

The **route contract** lives in `lib/routes.ts` (`ROUTE_NAMESPACES`, `ROLE_HOME`); middleware and Playwright tests import from it so navigation rules cannot drift. Middleware refreshes the Supabase session on every request and redirects by role namespace.

## 6.3 Request lifecycle & data access

Three Supabase clients with strict contexts:

| Client | File | Context | RLS |
|---|---|---|---|
| Browser | `lib/supabase/client.ts` | Client components (anon key, singleton) | Enforced |
| Server | `lib/supabase/server.ts` | RSC, route handlers, server actions (per-request, cookie-bound) | Enforced |
| Admin | `lib/supabase/admin.ts` | Server-only (`server-only` guard), admin routes/cron | **Bypasses** — by design, never client-side |

**Every API route follows the same sequence** — auth guard first, zod second, DB third, structured response last:

```ts
const access = await requireWorker()          // 1. auth + role (lib/access/api.ts)
if (!access.ok) return access.response
const parsed = schema.safeParse(await req.json())  // 2. zod
// 3. RLS-scoped query  → 4. NextResponse.json({ data } | { code, error })
```

Access-control helpers return a discriminated union (`{ ok: true, userId } | { ok: false, response }`): `requireAuth`, `requireRole([...])`, `requireAdmin/Worker/Homeowner`, `ensureLegalAcceptances`, `requireHomeownerConnectionGate` (the 2-free-then-KYC gate), and `requireTierFeature` (returns `403 TIER_UPGRADE_REQUIRED`). Error responses always carry a machine-readable `code` and human `error`; raw DB errors never leak.

**Rendering strategy:** Server Components fetch initial data; URL search params carry filterable state (shareable searches); react-hook-form owns form state; `useOptimistic` for instant feedback; no global state library. The chatbot lazy-loads with `ssr: false`.

## 6.4 Data model

~30 tables. RLS is enabled **and forced** on every table; no migration ships without policies. Full column-level detail in `docs/database.md`; the map:

### Identity & profiles
- **`profiles`** — one row per auth user (trigger-created on signup): role (`homeowner|worker|business|admin`), account status, email/phone verification flags, role grace-period tracking (`role_selected_at`, `role_change_count` — 72h, max 2).
- **`worker_profiles`** — the professional listing: identity, category (`category_id` current; `trade_category` deprecated), services JSONB, areas TEXT[], portfolio, business hours, geo fields, `search_vector` (GIN), cached `average_rating`/`review_count`, listing status (`draft → pending_review → active → suspended|deleted`), verification columns (ID, selfie, insurance set), template reference.
- **`homeowner_profiles`** — area, contact preference, saved professionals, KYC state machine + document paths, `connection_count` (trigger-synced).
- **`business_profiles`** — company identity, slug, employee range, `business_type` (service_provider | catalogue_business | hybrid), tier, listing status.

### Marketplace
- **`categories`** — hierarchical (12 parents, 60+ children), slug/name/icon/colour tokens, admin-managed; the only source of category truth.
- **`connections`** — immutable (homeowner, worker) pairs; unique; the contact-gate ledger.
- **`job_enquiries`** — the demand event: description, preferred date, contact preference, status machine (pending → accepted → in_progress → completed | declined | cancelled), decline reason.
- **`offerings`** — structured service offerings (professional-scoped; part of consolidation surface).
- **`bookings`** — scheduled appointments with reminder flags (24h/1h).

### Reviews & trust
- **`reviews`** — 1–5 stars + testimonial, status (pending → approved | featured | rejected), `is_seeded`, moderation stamps; trigger recalculates the professional's cached rating on any status change. Rating displays only at 3+ approved reviews.
- **`disputes`** — category (billing / service_quality / fake_review / misconduct / other), status (open → investigating → resolved/closed), resolution notes; admin case notes via API.

### Business operations (professional tooling)
- **`jobs`** — CRM pipeline with guarded status machine, source attribution, customer fields, value (TTD), completion timers/deadline, soft delete, links to enquiry/invoice/review.
- **`job_logs`** — append-only audit of every job event (status changes, notes, timers, invoice events).
- **`quotes`** — line items, public response token, state (incl. converted); quote-to-job conversion.
- **`invoices`** — line items JSONB, VAT, totals, auto number, status (draft → sent → viewed → paid | overdue | cancelled), timestamps, PDF URL, reminder tracking, public token.
- **`recurring_invoices`** — schedule (weekly → annually), next send date, generation counter (Pro+).
- **`client_contacts`** — CRM contacts auto-synced from enquiries via trigger; timeline API.

### Billing & credits
- **`subscription_plans`** (seeded), **`subscriptions`** — one active per professional (partial unique index), `trial_ends_at` doubles as intro-period tracker, billing idempotency key, failure counters; **`payments`** — TTD amounts, method (Stripe/WiPay/manual), status, references.
- **`tool_credit_accounts`**, **`tool_credit_ledger`**, **`tool_credit_bundles`** — atomic deduction via `deduct_tool_credits` (SELECT … FOR UPDATE), full ledger, purchasable bundles.
- **`store_orders`** — merch orders with status pipeline (pending → confirmed → in progress → shipped → completed | cancelled).

### Content, ads, comms
- **`catalogue_posts`** / **`catalogue_saves`** — showcase feed with counters.
- **`sponsor_campaigns`** / **`ad_packages`** — placement zones, weighted rotation, atomic impression/click RPCs, schedule windows.
- **`whatsapp_messages`** — immutable in/outbound log (thread UI planned); **`business_knowledge`** — pgvector embeddings for the per-business AI assistant; **`content_library`** — AI/manual content items.
- **`webhook_configs`** + delivery log — Enterprise HMAC-signed dispatch, auto-disable after 5 failures.

### Compliance & telemetry
- **`legal_acceptances`** — versioned per-document acceptance with IP/user-agent (unique per user+doc).
- **`admin_audit_log`** — immutable admin actions; **`user_activity_log`** — event stream (search, views, enquiries…); **`insurance_referrals`** — referral click records.
- **`profile_templates`** — category-keyed onboarding presets.

### Database functions & triggers (behaviour that lives in Postgres)

| Mechanism | Purpose |
|---|---|
| `handle_new_user` (on `auth.users` insert) | Creates the `profiles` row from signup metadata |
| Slug generation (before insert) | `{kebab-business-name}-{4hex}` for professionals/businesses |
| `update_worker_rating` (reviews status change) | Recomputes cached `average_rating` + `review_count` |
| `connection_count` sync | Keeps the customer's gate counter true |
| CRM sync trigger | Enquiry → `client_contacts` upsert |
| `deduct_tool_credits` | Atomic, race-safe credit spend (FOR UPDATE) |
| `increment_campaign_impressions/clicks` | Atomic ad counters |
| `update_updated_at_column` | Shared `updated_at` maintenance everywhere |

### Storage buckets

| Bucket | Contents | Isolation |
|---|---|---|
| `worker-assets` | Profile/cover/portfolio images, professional ID docs, insurance certs, business logos | Per-user folder prefixes |
| `kyc-documents` | Customer KYC packages | `kyc/{userId}/…`, tightly scoped |

## 6.5 Integrations

| Integration | Role | Notes |
|---|---|---|
| **Stripe** | Recurring subscriptions: checkout, customer portal, webhook state sync | Connect-compatible patterns mandated (keeps marketplace payments open) |
| **WiPay** | One-time TTD payments (registration, manual renewals) | ≈3.5% + US$0.25; no recurring |
| **FAC** | Planned local recurring rail | Code scaffolded (`lib/payments/fac.ts`), gated on credentials; callback signature verification is a hard prerequisite |
| **Resend** | Transactional email | Retry ×1 on transient errors; non-throwing; no-op without key; sender `TradeLynq <support@tradelynq.tech>` |
| **WhatsApp** | Notifications + support via `wa.me` deep links (`whatsappLink()` helper); Business API on roadmap | Per-conversation cost modelling is an open TODO before Meta application |
| **Anthropic** | Lynq chatbot (streaming, 20-message cap, action tags) + AI tools metered by credits | Fallback static response without key |
| **Google Maps** | Address autocomplete, storefront map preview | Geo columns on professional profiles |
| **Sentry / PostHog / Vercel Analytics** | Errors, product analytics, web vitals | Client, server, and edge configs present |

## 6.6 Security posture

**Strong today:** RLS forced everywhere with explicit policies; service-role key strictly server-only; auth-before-DB in every route; zod on every input; httpOnly cookie sessions; parameterised queries throughout; immutable audit logs; cron endpoints authenticated by secret header (never query param); PostgREST filter sanitisation (`lib/utils/sanitise-filter.ts`) after an injection finding; soft deletes over hard deletes.

**Known hardening list (tracked in [V2 Backend & Platform](../v2/09-BACKEND-PLATFORM.md)):**
1. Rate limiting **fails open** when Upstash env vars are absent — fail-closed required for auth/payment routes.
2. FAC callback signature verification must exist before FAC goes live.
3. CSP still permits `unsafe-eval` (Vercel toolbar) — remove in production.
4. Mobile apps' direct-Supabase paths bypass API business rules — parity decision required.
5. File-upload MIME sniffing (magic bytes) beyond extension checks.
6. Dependency auditing in CI (npm audit level=high) and secret-scanning hygiene.

## 6.7 Domains & environments

- **Domain strategy (decided 16 July 2026):** launch on **tradelynq.tech**; **tradelynq.tt** is pursued through the TTNIC registration process in parallel, with all links, OpenGraph assets, and printed material built domain-relative so the eventual cutover is configuration plus 301 redirects. The **admin console runs on its own origin** — `admin.tradelynq.tech` (later `admin.tradelynq.tt`) — with host-based routing, its own cookie scope, and the owner/employee admin role system (see [V2 §6.13](../v2/06-ADMIN-CONSOLE.md)).
- **Vercel** hosts production and preview deployments; `vercel.json` defines cron schedules.
- **Env surface** documented in `.env.example` (Supabase keys, Resend, Anthropic, Stripe, WiPay/FAC, Upstash, CRON_SECRET, Sentry, PostHog). Agents and tooling never read `.env.local`.
- **No staging environment yet** — provisioning one (separate Supabase project + Vercel env) is a hard prerequisite for the consolidation plan's schema phases and is scheduled in the [Execution Roadmap](../v2/11-EXECUTION-ROADMAP.md).
- Migrations via `npx supabase migration new` / `db push`; `types/database.ts` regenerated and committed with every schema change.

---

*Previous: [Users & Journeys](05-USERS-AND-JOURNEYS.md) · Next: [API Surface](07-API-SURFACE.md) · [Index](00-INDEX.md)*
