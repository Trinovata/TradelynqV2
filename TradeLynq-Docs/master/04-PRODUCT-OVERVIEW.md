# 4. Product Overview

*A complete catalogue of what TradeLynq does today, organised by surface and by user role, with an honest status label on every feature: **Live** (verified in code), **Partial** (built but incomplete), or **Planned** (roadmap only). This is the chapter for anyone who asks "what does the product actually do?"*

---

## 4.1 The three surfaces

| Surface | Stack | Users |
|---|---|---|
| **Web platform** | Next.js 16 App Router on Vercel; Supabase backend | Everyone — public visitors, customers, professionals, admin |
| **Mobile apps** | Expo/React Native monorepo (`Tradelynq-App`): `apps/customer` + `apps/business` sharing `packages/shared` | Customers; business professionals |
| **Admin console** | `/admin/**` within the web platform, service-role data access | Internal operations team |

One backend serves all three: Supabase (PostgreSQL + RLS + Auth + Storage), with the web platform's API routes as the canonical business-rules layer.

## 4.2 Public marketplace (no account required)

| Feature | Detail | Status |
|---|---|---|
| Landing page | Hero with search entry, rotating city names, category grid with live professional counts, how-it-works, dual CTAs | Live |
| **Search** | Full-text (tsvector over name/bio/category/owner) + fuzzy fallback in one query; typeahead with 220ms debounce (professionals, categories, areas); filters: area (region-grouped), rating, availability; shareable result URLs; subscribed-first ranking | Live |
| Professional storefronts | `/workers/[slug]` — template-driven layout by category, services with TTD prices, portfolio gallery, business hours, verified reviews, map preview, breadcrumbs, social share | Live |
| Business storefronts | `/businesses/[slug]` — company profile, violet domain identity, booking entry | Live (merges with the above under consolidation) |
| Contact gating | Contact details blurred until "Reveal contact info" (consumes a connection); WhatsApp deep link once revealed | Live |
| Catalogue | Pinterest-style gallery of work posts (`GlidingGallery` logged-out, `CatalogueShell` logged-in), category filter, cursor pagination | Live |
| Category & SEO pages | `/categories/[slug]`, `/professionals/[category]/[area]` programmatic landing pages | Live |
| Offerings | Browsable service offerings with detail pages (`/offerings/[id]`) | Live |
| Pricing page | Five-tier comparison with intro discount and registration fee disclosure | Live |
| Marketing pages | `/for-professionals` (with account-type paths), `/for-customers`, guides, `/trust`, FAQ, `/support`, `/bundles` | Live |
| Merch store | Product grid, order modal (size/colour/notes by product type), database-backed orders with confirmation emails | Live |
| Legal | Privacy, Terms, EULA, Reviews policy — each with floating table of contents; versioned acceptance tracking | Live |
| Public token pages | Quote view/respond (`/q/[token]`), invoice view/acknowledge (`/i/[token]`, `/invoice/[token]`), client portal (`/portal/[token]`) — no account needed to receive documents | Live |
| Lynq chatbot | Streaming assistant (Claude Haiku), 20-message sessions, action tags that trigger navigation/search | Live |
| Feedback | Public form → email to team; floating feedback button on public pages | Live |

## 4.3 Customer experience (technical role: `homeowner`)

| Feature | Detail | Status |
|---|---|---|
| Home dashboard | Time-aware greeting (Port of Spain timezone), stats row, recent enquiries, top-rated/near-you professionals, saved list, hiring tips, 30s auto-refresh | Live |
| Enquiries | Submit from any storefront (description, preferred date, contact preference); list and detail views with status tracking (pending → accepted → in progress → completed / declined / cancelled); duplicate-enquiry protection (60s) | Live |
| Connection gate | 2 free contact reveals, then KYC required; enforced server-side | Live |
| KYC verification | Two ID documents + selfie + DOB + address; 18+ check; states not_required → submitted → verified/rejected; admin review | Live |
| Saved professionals | Toggle-save from cards and profiles; saved list page | Live |
| Jobs & invoices views | Customer-side visibility of jobs and invoices issued to them | Live |
| Reviews | Submit after a completed enquiry; 1–5 stars + testimonial; enters moderation queue | Live |
| Settings | Account, role change (72h grace window, max 2 changes), verification | Live |

## 4.4 Professional experience (technical roles: `worker`, `business` — one Professional concept)

The supply side currently runs as two parallel stacks pending consolidation; capabilities below are the union, with the stack noted where they differ.

| Feature | Detail | Status |
|---|---|---|
| **Onboarding** | Five-step wizard (business info → bio/photo → services & TTD pricing with category-driven suggestions → optional seeded reviews → plan selection); localStorage auto-save; legal acceptance gate; submits as `pending_review` | Live |
| Dashboard | Status banners (pending/draft/suspended with WhatsApp support), stats row, recent enquiries, profile-strength meter, recent reviews, quick actions | Live |
| Enquiry management | List + detail; accept / decline (with reason) / mark complete; quote response | Live |
| **Quotes** | Create and send quotes; public token link for the customer to view and respond; convert to job | Live |
| **Jobs pipeline** | Status machine: enquiry → accepted → in progress → completed → invoiced (with guarded transitions and append-only `job_logs` audit trail); job sources (platform, WhatsApp, phone, walk-in, referral); soft delete; completion timers | Live |
| **Invoicing** | Line items, VAT, auto-numbered `INV-YYYY-XXXX`; statuses draft → sent → viewed → paid (+ overdue, cancelled); PDF generation; send via email with public link; recurring schedules (Pro+); tier caps (Growth: 30/month) | Live |
| **Client CRM** | `client_contacts` auto-synced from enquiries by trigger; contact detail with timeline; tags and job history (Studio+) | Live |
| **Tool credits** | Balance, ledger history, bundle purchase; atomic SQL deduction; monthly tier allowances | Live |
| **AI tools** | AI reply drafts for enquiries (credits-metered, Studio+); WhatsApp AI assistant and content calendar (Pro+) | Partial — reply drafts live; assistant/calendar scaffolded |
| Bookings | Create from accepted enquiry; scheduled reminders (24h/1h) via WhatsApp cron | Live (reminder cron wiring listed as a gap — verify before launch) |
| Offerings | Structured service offerings CRUD, publicly browsable | Live |
| Analytics | Profile/enquiry analytics page | Partial — page exists; full event dashboard planned |
| Readiness | Launch-readiness checklist page | Live |
| Profile editing | Sectioned editor (business, about, services, portfolio, areas, storefront) with per-section validation | Live |
| ID & insurance verification | Upload national ID (front/back), selfie, insurance certificate; admin verification; verification ladder not_started → pending_review → id_verified → fully_verified | Live |
| Subscription management | Five-tier display, Stripe checkout + customer portal, upgrade page | Live |
| Integrations | Webhook CRUD with HMAC-SHA256 signing, test delivery, auto-disable after 5 failures (Enterprise) | Live |
| Availability settings | Weekly availability and blocked dates (feeds booking) | Live |
| Catalogue posting | Multi-image posts with captions/tags/location | Live |

## 4.5 Admin console

Eighteen sections under `/admin`, all requiring the `admin` role and using the service-role client with append-only audit logging:

| Section | Purpose | Status |
|---|---|---|
| Dashboard | Queue counts with drill-down links | Live |
| Workers / Businesses | Approval queues, activate/suspend/reinstate/soft-delete, filtered tabs | Live |
| Worker verification | ID + insurance document review and verification | Live |
| KYC | Customer identity package review, approve/reject | Live |
| **Youth review** | Manual review track for student/minor applicants incl. guardian consent | Live |
| **Registration assistance** | Pipeline for Business Launch Bundle / registration-state tracking | Live |
| Reviews | Moderation queue (approve/reject/feature), flagged filter | Live |
| Disputes | Dispute records with case notes | Partial — table + API live; UI thinner than the workflow needs |
| Insurance | Insurance verification oversight | Partial |
| Subscriptions | Subscription records oversight, manual overrides | Live |
| Orders | Merch store fulfilment queue with status updates | Live |
| Ads | Sponsor campaign CRUD, placement zones, weights, package definitions | Live |
| Users | Search, role/status management with confirmation guards | Live |
| Activity | User activity log viewer | Live |
| Analytics | Platform analytics view | Partial |
| Audit | Immutable admin action log | Live |
| Diagnostics | Health checks | Live |
| Impersonation | Support impersonation endpoint (audited) | Live |

## 4.6 Mobile apps (separate repo `Tradelynq-App`)

| App | Structure | Status |
|---|---|---|
| **Customer app** | Tabs: Home, Browse, Enquiries, Saved, Account. Screens: professional detail, enquire flow, search, credits, notifications, store | In development — core flows built |
| **Business app** | Tabs: Dashboard, Enquiries, Jobs, Clients, Profile. Screens: invoices, quotes, subscription, settings, notifications, **Pro Shop** (full merch store with cart/checkout/orders in `packages/shared`) | In development — core flows built |

Known architectural issue (tracked for V2): the apps talk to Supabase directly in places, bypassing the web API's business rules — the parity plan is in [V2 Backend & Platform](../v2/09-BACKEND-PLATFORM.md). Push notifications and offline behaviour are specified in [V2 Mobile Apps](../v2/07-MOBILE-APPS.md).

## 4.7 Cross-cutting systems

| System | Detail | Status |
|---|---|---|
| Auth | Supabase Auth (email/password + Google OAuth); role selection post-signup; middleware session refresh + role-namespace routing from `lib/routes.ts`; 72h role grace period | Live |
| Legal acceptance | Versioned acceptance of privacy/terms/EULA/reviews policy gates enquiries, reveals, onboarding; inline modal on blocked actions | Live |
| Notifications | Resend email (retry ×1, no-op without key) + WhatsApp deep links; document branding by tier (`getDocumentBranding`: Presence/Growth TradeLynq-branded → Enterprise white-label with compliance footer) | Live |
| Webhooks | HMAC-signed dispatch on job/invoice events for Enterprise integrations | Live |
| Rate limiting | Upstash Redis (`lib/rate-limit.ts`) — **fails open when env vars absent**; hardening tracked in V2 | Live with caveat |
| Activity logging | `logActivity()` → `user_activity_log`; Vercel Analytics events; PostHog; Sentry | Live |
| Search analytics | trackSearch / trackProfileClick / trackSuggestionClick / trackEnquiryStarted / trackEnquirySubmitted | Live |
| Phone verification | OTP via `send-otp` / `verify-otp` | Live |
| Cron | Booking reminders (hourly), invoice reminders, job-completion timers — secret-header authenticated | Live (verify scheduler wiring) |
| E2E & CI | 5 Playwright golden-path specs; GitHub Actions: lint + typecheck + build always, e2e when secrets present | Live |

## 4.8 Feature gaps acknowledged (input to V2)

- Dark mode incomplete across the majority of components (semantic-token strategy chosen).
- Worker/business consolidation not yet executed (plan approved).
- FAC recurring billing scaffolded, inactive.
- Dispute resolution and insurance admin UIs thinner than their workflows.
- WhatsApp thread inbox for professionals — planned (schema designed).
- Professional analytics dashboard — logs collected, frontend pending.
- Booking reminder scheduler wiring — verify before launch.

Every gap above has a corresponding specification in the [V2 Build Plan](../v2/00-README.md).

---

*Previous: [Market & Business Model](03-MARKET-AND-BUSINESS-MODEL.md) · Next: [Users & Journeys](05-USERS-AND-JOURNEYS.md) · [Index](00-INDEX.md)*
