# TradeLynq — Architecture

This document describes the structural decisions that underpin the TradeLynq platform. It covers routing, authentication, middleware, the database access layer, access control, API patterns, server vs. client component strategy, state management, search, email, payment flows, and the AI chatbot.

---

## Route Group Architecture

TradeLynq uses Next.js 14 App Router with six route groups plus two standalone sections. Each route group has its own `layout.tsx` that handles auth validation and role enforcement for every page within that group.

The canonical route namespace definitions and per-role home paths are maintained in `lib/routes.ts`. Both middleware and end-to-end tests import from this single file to prevent drift.

### `app/(auth)/`

Unauthenticated flows. No session required. Logged-in users are redirected away.

| Route | Purpose |
|---|---|
| `/login` | Email/password and Google OAuth sign-in |
| `/signup` | New account registration |
| `/forgot-password` | Password reset request |
| `/reset-password` | Password reset confirmation via email link |

### `app/(public)/`

Publicly accessible pages. No auth required to browse. Some features are gated (contact details require a homeowner account; connecting to a professional counts against the free connection limit).

| Route | Purpose |
|---|---|
| `/` | Marketing landing page |
| `/search` | Full-text professional search with typeahead and filters |
| `/search/[searchInfo]` | Shareable search results URL |
| `/workers/[slug]` | Individual professional profile page |
| `/businesses/[slug]` | Public business listing page |
| `/catalogue` | Browse all professionals by category |
| `/professionals/[category]/[area]` | SEO-optimised category + location landing pages |
| `/pricing` | Subscription tier pricing information |
| `/for-professionals` | Marketing page for professionals |
| `/for-customers` | Marketing page for clients |
| `/homeowner-guide` | Client onboarding guide |
| `/faq` | Frequently asked questions |
| `/trust` | Trust and safety information |
| `/store`, `/merch` | Photography packages and merchandise |
| `/feedback` | Platform feedback form |
| `/legal/privacy` | Privacy Policy |
| `/legal/terms` | Terms of Service |
| `/legal/eula` | End User Licence Agreement |
| `/legal/reviews` | Published review moderation policy |

### `app/(worker)/`

Requires `worker` role. The layout calls `requireRole('worker')` and redirects unauthenticated users to `/login` and users with a different role to their home path. Worker onboarding is accessible even before the role is fully confirmed to handle auth race conditions.

| Route | Purpose |
|---|---|
| `/dashboard` | Professional's main dashboard |
| `/onboarding` | Multi-step profile setup wizard |
| `/profile` | View own listing as it appears publicly |
| `/profile/edit/[section]` | Edit listing details, photos, service areas by section |
| `/enquiries` | Incoming client enquiries list |
| `/enquiries/[id]` | Individual enquiry detail and action (accept, decline, complete) |
| `/subscription` | Subscription status, tier management, billing history |
| `/dashboard/settings/role` | Role change (within grace period) |

### `app/(homeowner)/`

Requires `homeowner` role.

| Route | Purpose |
|---|---|
| `/home` | Client home feed with personalised suggestions |
| `/home/enquiries` | Submitted enquiries and their status |
| `/home/enquiries/[id]` | Enquiry detail, review submission |
| `/settings` | Account settings |
| `/settings/verify` | Identity verification (KYC) |
| `/settings/role` | Role change (within grace period) |

### `app/admin/`

Requires `admin` role. Not a route group — renders its own independent layout. Admin pages use the `createAdminClient()` Supabase client to perform privileged operations that bypass RLS.

| Route | Purpose |
|---|---|
| `/admin` | Dashboard overview |
| `/admin/workers` | Worker listing management (approve, suspend, verify) |
| `/admin/subscriptions` | Subscription oversight and billing override |
| `/admin/reviews` | Review moderation queue |
| `/admin/businesses` | Business account management |
| `/admin/ads` | Ad campaign management |
| `/admin/kyc` | KYC verification review queue |
| `/admin/users` | User account management |
| `/admin/audit` | Platform activity audit log |
| `/admin/diagnostics` | Platform health checks |

### `app/business/`

Requires `business` role. Introduced for company accounts that need a team listing, job management, and invoicing.

| Route | Purpose |
|---|---|
| `/business/dashboard` | Business dashboard overview |
| `/business/dashboard/jobs` | Job management |
| `/business/dashboard/invoices` | Invoice management |
| `/business/onboarding` | Two-step company profile setup |
| `/business/profile` | View own business listing |
| `/business/profile/edit` | Edit business profile |

### `app/auth/`

Not a route group. Handles Supabase auth infrastructure.

| Route | Purpose |
|---|---|
| `/auth/callback` | Exchanges OAuth code for session cookie (GET route handler) |
| `/auth/select-role` | Role selection page after first sign-in |

---

## Authentication Flow

TradeLynq uses Supabase Auth with email/password and Google OAuth.

```
User visits /signup
    ↓
Supabase issues session → auth callback at /auth/callback exchanges code for cookie
    ↓
Middleware checks for role assignment
    ↓
No role? → Redirect to /auth/select-role
    ↓
User selects homeowner | worker | business
    ↓
POST /api/auth/assign-role
    → requireAuth() confirms session
    → zod validates selected role
    → Creates profile row (worker_profiles | homeowner_profiles | business_profiles)
    → Sets role on profiles table
    ↓
Redirect to role home:
  worker    → /onboarding
  business  → /business/onboarding
  homeowner → /home
```

**Grace period:** `lib/access/api.ts` tracks the first role assignment timestamp. Users may change their role up to 2 times within 72 hours of initial selection. After the grace period expires, the role is locked.

**Role source of truth:** The user's role is read from the `profiles` table (`profiles.role`), not from JWT claims alone. This ensures role changes take effect immediately without requiring a token refresh.

**Email verification:** Workers cannot have `listing_status = 'active'` without `email_verified = true`. Phone verification is also required before a worker listing goes live.

---

## Middleware

`middleware.ts` runs on every request before the page or API route handler executes.

### Responsibilities

1. **Session refresh** — calls `supabase.auth.getUser()` to keep the session cookie fresh on every request. This uses the server Supabase client which reads and writes cookies.

2. **Route-based access control** — `ROUTE_NAMESPACES` from `lib/routes.ts` defines the path prefixes that require each role. Middleware reads the user's role from the session and redirects to the correct destination if access is denied:
   - Unauthenticated user visiting a protected route → `/login?next=<original-path>`
   - Authenticated user visiting the wrong role's routes → `ROLE_HOME[user.role]`
   - Authenticated user visiting `/login` or `/signup` → `ROLE_HOME[user.role]`

3. **In-memory rate limiting** — applied to auth and mutation API endpoints to limit abuse. Note: in-memory rate limiting is scoped to a single process. For multi-instance Vercel deployments this must be replaced with a distributed store such as Upstash Redis.

### Route namespace contract

```ts
// lib/routes.ts
export const ROUTE_NAMESPACES = {
  auth:      ['/login', '/signup'],
  worker:    ['/dashboard', '/onboarding', '/profile', '/enquiries', '/subscription'],
  homeowner: ['/home', '/settings'],
  business:  ['/business'],
  admin:     ['/admin'],
}

export const ROLE_HOME = {
  worker:    '/dashboard',
  homeowner: '/home',
  business:  '/business/dashboard',
  admin:     '/admin',
}
```

Both middleware and Playwright end-to-end tests import from `lib/routes.ts` to ensure navigation assertions never drift from the actual route structure.

---

## Database Layer

All data lives in Supabase (PostgreSQL). Row Level Security is enabled on every table — no exceptions.

### Three Supabase clients

| Client | File | Context | When to use |
|---|---|---|---|
| Browser client | `lib/supabase/client.ts` | Client components only | Real-time subscriptions, browser-side reads |
| Server client | `lib/supabase/server.ts` | Server Components, Route Handlers, Server Actions | All standard server-side DB access |
| Admin client | `lib/supabase/admin.ts` | Server-only, privileged (`server-only` import guard) | Bypasses RLS — admin API routes, cron jobs, triggers only |

**Browser client** is a singleton (`createBrowserClient` from `@supabase/ssr`). It holds the anon key and respects RLS policies.

**Server client** is created fresh per request (`createServerClient` from `@supabase/ssr`). It reads and writes the session cookie via Next.js `cookies()`. Cookie write failures from Server Components are silently ignored because middleware handles session refresh.

**Admin client** uses the service-role key (`createClient` from `@supabase/supabase-js`). It has `autoRefreshToken: false` and `persistSession: false` since it is stateless and server-only. The file imports `server-only` to cause a build error if accidentally imported in a client component.

### RLS-always pattern

Every table is created with:

```sql
ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
ALTER TABLE <table_name> FORCE ROW LEVEL SECURITY;
```

followed by at least one explicit policy. No migration may ship without these three elements. The admin client bypasses RLS by design — this is why it is strictly server-only.

### Migrations

All schema changes go through versioned SQL migration files in `supabase/migrations/`. The naming convention is `YYYYMMDDHHMMSS_<description>.sql`. Never modify schema via the Supabase dashboard.

After writing a migration:
1. Run `npx supabase db push`
2. Update `types/database.ts` to reflect the new schema
3. Commit both the migration file and the updated types together

### Database triggers

PostgreSQL triggers are preferred over application-layer logic for:

- Auto-creating `profiles`, `worker_profiles`, `homeowner_profiles`, or `business_profiles` rows when a new user is inserted into `auth.users`
- Updating `updated_at` timestamps
- Computing and caching `average_rating` and `review_count` on `worker_profiles`
- Generating `slug` values from business names
- Syncing `connection_count` on `homeowner_profiles`

### Key tables

| Table | Purpose |
|---|---|
| `profiles` | One row per auth user — stores role, email, display name |
| `worker_profiles` | Professional listing data, linked to `auth.users` via `user_id` |
| `homeowner_profiles` | Client profile data including KYC status and connection count |
| `business_profiles` | Business account data (company name, slug, category, tier) |
| `categories` | All service categories — child + parent structure; never hardcode slugs |
| `job_enquiries` | Client-to-professional enquiry records |
| `connections` | Tracks which homeowners have connected with which professionals |
| `subscriptions` | Worker subscription state, plan, and billing history |
| `subscription_plans` | Plan definitions (Starter, Growth, Pro, Elite) |
| `reviews` | Verified professional testimonials — moderated by admin |
| `activity_logs` | Platform event log (search, clicks, enquiries, etc.) |
| `ads` | Promotional ads managed via admin |
| `invoices` | Business invoices |
| `jobs` | Jobs created by business accounts |

`category_id` is the current FK for category relationships. The `trade_category` column on `worker_profiles` and `job_enquiries` is deprecated — do not read or write it in new code.

---

## Access Control Layer

All access control logic for API routes is centralised in `lib/access/api.ts`. The module is marked `server-only` and exports typed helper functions that return a structured result object rather than throwing, so each route handler can decide how to respond.

### Available helpers

| Helper | What it checks |
|---|---|
| `requireAuth()` | Valid Supabase session exists |
| `requireRole([...roles])` | Session exists and user role is in the allowed list |
| `requireAdmin()` | Session + role === `admin` |
| `requireWorker()` | Session + role === `worker` |
| `requireHomeowner()` | Session + role === `homeowner` |
| `ensureLegalAcceptances(userId)` | User has accepted all current required legal documents |
| `requireHomeownerConnectionGate(workerId)` | Homeowner has free connections remaining, or is KYC-verified |

### Return type pattern

Every helper returns a discriminated union:

```ts
type AuthResult =
  | { ok: true; userId: string }
  | { ok: false; response: NextResponse }
```

Route handlers use the `ok` flag to either continue or return the pre-built error response:

```ts
const access = await requireWorker()
if (!access.ok) return access.response
// access.userId is now available
```

### Contact gating

Homeowners receive 2 free connections to professionals. After that, `requireHomeownerConnectionGate()` returns a `KYC_REQUIRED` error with HTTP 403. The client presents an identity verification prompt. Once verified (admin reviews the submission), further connections are unlimited.

---

## API Route Pattern

Every route handler in `app/api/` follows a fixed sequence to ensure no DB access occurs before authentication and no raw errors leak to clients:

```
1. requireRole([...]) — auth + role check (first line, always)
2. Zod parse of request body or query params
3. Supabase query using the server client
4. Return NextResponse.json(...)
```

Example:

```ts
export async function POST(req: Request) {
  const access = await requireWorker()
  if (!access.ok) return access.response

  const body = await req.json()
  const parsed = createEnquirySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ code: 'INVALID_INPUT', errors: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = createClient()
  const { data, error } = await supabase.from('job_enquiries').insert(parsed.data).select().single()
  if (error) {
    return NextResponse.json({ code: 'DB_ERROR', error: 'Failed to create enquiry.' }, { status: 500 })
  }

  return NextResponse.json({ data })
}
```

All error responses use a `code` field (a machine-readable string) and a `error` field (a human-readable message). Raw Supabase error objects and stack traces are never returned.

---

## Server vs Client Component Strategy

TradeLynq defaults to React Server Components (RSCs) for all data-fetching pages. Client components (`'use client'`) are used only when a page or component requires browser APIs, event handlers, or local state.

| Concern | Approach |
|---|---|
| Initial page data load | Server Component — fetches directly from DB, no waterfall |
| Filterable / searchable UI | Client component drives URL search params; Server Component re-fetches on param change |
| Forms | Client component using react-hook-form + zod |
| Modal, tooltip, dropdown state | Client component with `useState` |
| Optimistic mutations | Client component with `useOptimistic` |
| AI chatbot | Lazy-loaded client component (`next/dynamic` with `ssr: false`) |

Server Components call `getUser()` or `requireRole()` from `lib/auth/get-user.ts` at the top of the component to enforce auth before rendering. Mutations route through Server Actions (`lib/actions/`) or API route handlers — never direct DB writes from Server Components.

---

## State Management

TradeLynq uses no global state library. The approach is:

- **Server Components** supply initial data on first render from the database
- **URL search params** drive all filterable/searchable UI state (query, category, area, rating filter) so results are shareable and bookmarkable
- **react-hook-form** manages form state locally within each form component; zod schemas validate before submission
- **`useOptimistic`** applies immediate UI feedback for mutations (e.g., saving a professional) while the server confirms in the background
- **`useState`** holds transient UI state (modals open, tooltip visible, accordion expanded)

This keeps data flow predictable, avoids hydration mismatches, and means there is no stale client-side cache to invalidate after mutations.

---

## Search Architecture

Search is the core discovery mechanism. It combines PostgreSQL full-text search with a client-side typeahead layer.

### Full query pipeline

1. User types into the search input.
2. A **220ms debounce** prevents excessive requests during fast typing.
3. The debounced value triggers calls to two Server Actions in parallel:
   - `searchCategories(query)` — returns matching service categories for the suggestion dropdown
   - `searchWorkers(query)` — returns matching professional name suggestions for the suggestion dropdown
4. On form submission or suggestion selection, `searchProfessionals(params)` runs the full query.

### `searchProfessionals` query logic

The function builds a PostgREST query with these layers, applied in order:

1. **Base filter:** `listing_status = 'active'`
2. **Text search:** Combined `websearch_to_tsquery` full-text search on the `search_vector` tsvector column (which indexes `business_name`, `bio`, `category name`, `owner_name`) combined with `ILIKE` fallback in a single `OR` filter — no two round-trips
3. **Category filter:** Exact match on `category_id`
4. **Parent category filter:** Resolves child category IDs from parent slug, then filters with `IN`
5. **Area filter:** Resolves the area to its parent region using `lib/constants/areas.ts`, then uses `overlaps` on the `service_areas` array so a professional serving "Arima" appears when filtering by region "East"
6. **Availability filter:** Exact match on `availability` enum
7. **Rating filter:** `gte` on `average_rating`

The subscription join is a LEFT JOIN, not an inner join, so recently-onboarded professionals without a subscription still appear in results. They rank below subscribed professionals in the sort.

### Result ranking

Results are sorted client-side after the query:

1. Subscribed professionals (active or trialling) before unsubscribed
2. Higher `priority_level` from `subscription_plans` (Pro/Elite before Starter)
3. Higher `average_rating`
4. Higher `review_count`

### Caching

`getSearchQuickPicks` and `getCategoryCounts` are wrapped with `unstable_cache`:

- `getSearchQuickPicks`: revalidates every 30 minutes, tags `['search', 'categories', 'profiles']`
- `getCategoryCounts`: revalidates every 60 minutes, tags `['categories', 'profiles']`

Both use `createAdminClient()` to bypass cookie-based dynamic context, making them globally cacheable.

### Search analytics

Two parallel tracking layers:

- **Client-side (Vercel Analytics):** `lib/analytics/search.ts` exports `trackSearch`, `trackProfileClick`, `trackSuggestionClick`, `trackEnquiryStarted`, and `trackEnquirySubmitted`, which call `@vercel/analytics`'s `track()`.
- **Server-side (database):** `searchProfessionals` fires `logActivity('search', ...)` in a fire-and-forget `void` call that writes to the `activity_logs` table.

---

## Email Architecture

Outbound email uses [Resend](https://resend.com) with React Email templates.

### Send wrapper

`lib/email/send.ts` wraps the Resend SDK with:

- A single `sendEmail({ to, subject, react })` function that accepts a rendered React element
- One automatic retry on transient network errors (timeout, ECONNRESET, 5xx responses), with a 2-second delay
- Non-throwing error handling — email failures are logged but never propagate to the user flow
- No-op behaviour when `RESEND_API_KEY` is absent (local dev without email configured)

The sender address is fixed as `TradeLynq <support@tradelynq.tech>`.

### Templates

React Email templates live in the `emails/` directory at the project root. Each template is a typed React component that receives structured props — no string interpolation of untrusted data.

Current templates:
- `EnquiryNotification.tsx` — sent to a professional when a new enquiry arrives
- `ListingApproved.tsx` — sent to a professional when their listing is approved by admin

### Transactional triggers

| Event | Template |
|---|---|
| New enquiry submitted | EnquiryNotification → professional |
| Listing approved by admin | ListingApproved → professional |
| Password reset | Supabase built-in (customised template) |

WhatsApp is the primary support channel in Trinidad & Tobago. All transactional emails include a WhatsApp CTA alongside any email reply link.

---

## Payment Flows

### Phase 1 — WiPay (current)

WiPay handles one-time payments only. It does not support recurring billing.

**Use cases:**
- TTD $200 one-time registration fee at onboarding
- Manual subscription renewal payments

**Integration points:**
- `lib/payments/wipay.ts` — payment initiation helpers
- `app/api/payments/wipay/webhook/route.ts` — receives WiPay webhook callbacks

**Key constraint:** WiPay charges approximately 3.5% + $0.25 USD per transaction. Auto-renewal cannot be built on WiPay — each billing cycle requires a manual payment action from the professional.

### Phase 2 — First Atlantic Commerce / FAC (planned)

FAC via Republic Bank or FCB supports recurring card billing, enabling automatic subscription renewals.

**Integration points:**
- `lib/payments/fac.ts` — FAC API helpers
- `app/api/payments/fac/callback/route.ts` — hardened FAC callback handler

**Key constraint:** FAC approval takes approximately 2 months and requires a business bank account. Rates are 3–5% + $0.25 USD. Phase 2 is not active in production; the integration code is present and tested but gated behind FAC credentials.

### Subscription billing lifecycle

```
Payment received
    ↓
subscriptions row updated (status = 'active', period_end refreshed)
    ↓
[Day 3 after period_end]  → Retry payment
[Day 7 after period_end]  → Suspend listing (hidden from search)
[Day 10 after period_end] → Warning notice to professional
[Day 14 after period_end] → Cancel subscription
```

The `app/api/cron/reminders/route.ts` endpoint handles scheduled billing and reminder logic, authenticated with `CRON_SECRET`.

### Subscription tiers

| Tier | TTD/month | Intro rate (first 3 months) |
|---|---|---|
| Starter | $200 | $100/month |
| Growth | $400 | $200/month |
| Pro | $750 | $375/month |
| Elite | $1,500 | $750/month |

All tiers include a TTD $200 one-time registration fee. The introductory discount is tracked via the `trial_ends_at` column on the `subscriptions` table.

---

## AI Chatbot (Lynq)

Lynq is TradeLynq's AI assistant, available to help clients find professionals and guide professionals through onboarding.

**Model:** `claude-haiku-4-5-20251001` (Anthropic Claude claude-haiku) — chosen for low latency and cost at high request volume.

### Architecture

- The chatbot component is lazy-loaded with `next/dynamic({ ssr: false })` to avoid increasing the initial page bundle or causing server-render mismatches.
- Conversation state is held client-side in component state. Sessions are capped at **20 messages** to control cost.
- The API route at `app/api/chatbot/route.ts` streams the response using the Anthropic SDK's streaming interface.
- Lynq can emit structured action tags in its responses. The client component parses these tags and triggers UI navigation or pre-fills forms (e.g., initiating a search, opening an enquiry form).
- No conversation history is persisted to the database — sessions are ephemeral and reset on page refresh.
