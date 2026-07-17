# TradeLynq — Product Features

This document describes all implemented product features grouped by user role.

---

## Public / Unauthenticated

### Landing Page (`/`)

- Animated hero section with a full-text search entry point and rotating Trinidad city names
- Trust bar with social proof statistics
- Category grid showing all active service categories with live professional counts (fetched server-side via `getCategoryCounts()`)
- "How it works" explainer section
- Dual CTAs — one for clients, one for professionals
- Ad placeholder slot (leaderboard) between the category grid and the how-it-works section

### Search (`/search`, `/search/[searchInfo]`)

- Full-text search across professional names, categories, bios, and service areas
- Typeahead autocomplete dropdown (120 ms debounce) surfacing:
  - Matching professionals (name, category, star rating)
  - Matching service categories (with parent category label)
  - Trinidad area/location suggestions (resolved from a constants file — no additional DB call)
- Advanced filter panel: area (grouped by region), minimum star rating (any / 3+ / 4+ / 5), availability
- Results sorted by relevance and rating
- "Suggested professionals" recommendation rail shown when fewer than 3 exact results are returned
- Category grid displayed when no filters are active
- Ad slot injected after the sixth result card
- Soft-gate CTA at the bottom prompting guests to sign up
- Legacy `?trade=` query param supported for backwards compatibility
- Search events tracked to Vercel Analytics via `trackSearch()`

### Professional Profiles (`/workers/[slug]`)

- Loads profile data client-side with retry logic (up to 3 attempts, exponential back-off for 429/5xx)
- Profile header: avatar, business name, owner name, category badge, star rating, bio
- Template-driven layout: gallery variant (grid / before-after / project-cards), CTA label, and trust badge configuration determined by the professional's category
- Services grid with names, TTD prices, and descriptions
- Portfolio photo gallery
- Business hours (Monday–Sunday schedule)
- Verified reviews list
- "Get in touch" sidebar (desktop) and sticky mobile CTA:
  - Contact info gated behind a "Reveal contact info" action (consumes a connection)
  - Once revealed: WhatsApp direct-link button, formal enquiry button, phone, website, Instagram links
  - When not revealed: blurred preview with lock icon
- Map preview when latitude/longitude coordinates are stored
- Enquiry modal accessible directly from the profile (also auto-opens on `?quote=1`)
- Social share button (WhatsApp, Facebook, Twitter/X, LinkedIn, copy link)
- Breadcrumb navigation
- Profile click and enquiry-start events tracked to analytics

### Catalogue (`/catalogue`)

- Masonry grid of professional portfolio posts
- Category filter bar to narrow by service type
- Post modal for expanded view

### Public Business Profiles (`/businesses/[slug]`)

- Company name, description, contact name, employee range, service areas
- Website and Instagram links
- Category badge

### Pricing Page (`/pricing`)

- Three tiers displayed: Presence (TTD $200/mo), Growth (TTD $700/mo), Pro (TTD $2,100/mo)
- Introductory discount shown: 50% off for the first 3 months on all tiers
- Registration fee (TTD $200 one-time) disclosed
- Annual pricing with bonus features listed

### Marketing Pages

| Route | Purpose |
|-------|---------|
| `/for-professionals` | Marketing page for professionals considering listing |
| `/for-customers` | Marketing page explaining the service to clients |
| `/for-tradespeople` | Legacy redirect target for trades-specific marketing |
| `/homeowner-guide` | Hiring guide for clients |
| `/trust` | Trust and safety information |
| `/faq` | Frequently asked questions |
| `/store` | Merch / photography packages store |
| `/feedback` | Feedback submission form |

### Legal Pages (`/legal/`)

Each legal document page renders a full document with a floating table of contents sidebar:

- `/legal/privacy` — Privacy Policy
- `/legal/terms` — Terms of Service
- `/legal/eula` — End User Licence Agreement
- `/legal/reviews` — Published Review Policy

---

## Homeowner Features

### Dashboard (`/home`)

- Time-aware greeting localised to Port of Spain timezone
- Stats row: active enquiries count, saved professionals count, total jobs count
- Enquiries list (most recent 6) with status badges and preferred date
- "Top-rated professionals" panel (or "Top professionals near [area]" when area is set in profile)
- Saved professionals sidebar with avatars, names, and ratings
- Area context card linking to area-filtered search
- Hiring tips component
- Ad placeholder (rectangle)
- Quick links panel
- Auto-refreshes every 30 seconds

### Enquiries (`/home/enquiries`)

- Full list of all submitted enquiries ordered by newest first
- Each row shows: professional's business name, job description, date, preferred date, status badge
- Status values: Pending, Accepted, In Progress, Completed, Cancelled, Declined
- Links to individual enquiry detail pages

### Enquiry Detail (`/home/enquiries/[id]`)

- Full enquiry details including description, preferred date, and contact preference
- Review submission button visible only when status is `completed`

### Connection Gating

- Homeowners receive 2 free contact reveals
- A third reveal attempt triggers the KYC verification flow
- Legal acceptance is checked before each reveal; `LegalAcceptanceModal` is shown inline if acceptance is missing
- Unauthenticated users are redirected to login with a `?next=` return URL

### KYC / Identity Verification (`/settings/verify`)

- Required after 2 connections to unlock unlimited access
- Upload slots: primary ID (national ID, passport, or driver permit), secondary ID (utility bill, bank statement, or second ID), biometric selfie
- Additional fields: date of birth, verified home address, phone number
- Max upload size 8 MB; accepted formats JPG / PNG / WEBP / PDF (selfie must be an image)
- Files stored in the `kyc-documents` Supabase Storage bucket under `kyc/{userId}/{slot}-{timestamp}.{ext}`
- Submission POSTs to `/api/homeowner/kyc`
- Status states: `not_required` → `submitted` → `verified` / `rejected`
- WhatsApp support CTA shown on the pending-state screen

### Settings (`/settings`)

- Account settings page
- Role change page (`/settings/role`) — subject to role grace period (72 hours, max 2 changes)

---

## Worker / Professional Features

### Onboarding (`/onboarding`)

Five-step wizard with localStorage auto-save (key `tradelynq_onboarding_v1`):

1. **Business info** — business name, owner name, category (resolved from `categories` table), service areas, years of experience
2. **Profile bio** — profile photo upload (Supabase Storage bucket `worker-assets`), bio text
3. **Services and pricing** — service list with names, TTD prices, and descriptions; template-driven suggested services shown based on selected category
4. **Reviews (optional)** — up to N seeded reviews entered during onboarding (stored with `is_seeded = true`; admin must verify before approving)
5. **Visibility plan** — choose Presence / Growth / Pro tier

- Legal acceptance check runs on mount; `LegalAcceptanceModal` blocks progress if any documents have not been accepted
- Template ID resolved from category slug via `CATEGORY_TO_TEMPLATE` map
- On completion, a `worker_profiles` row is upserted with `listing_status = 'pending_review'`

### Dashboard (`/dashboard`)

- Listing status badge with status-specific banners:
  - Pending review: notice with "Approval usually takes less than 24 hours"
  - Draft: prompt to complete profile
  - Suspended: WhatsApp support link
- Stats row: total enquiries, average rating, total reviews, portfolio photo count
- Recent enquiries list (last 5) with status badges and dates
- Profile strength progress bar tracking: photo, bio, portfolio, service areas, reviews
- Recent reviews panel with star ratings and moderation status
- Quick actions: view public profile, share on WhatsApp, edit services, account verification
- Auto-refreshes every 30 seconds

### Enquiries (`/enquiries`, `/enquiries/[id]`)

- List of all incoming enquiries from clients
- `EnquiryActions` component on the detail page for accepting or managing the enquiry

### Profile Management (`/profile`, `/profile/edit/[section]`)

- View and edit the professional's public-facing profile
- Sectioned editing: business details, bio, services, portfolio, contact info, business hours
- `StorefrontEditor` component for managing the portfolio/storefront

### Subscription (`/subscription`)

- Displays a "coming soon" notice for online payments
- Provides WhatsApp and email contact links for manual subscription management

### Account Verification (`/account/verification`)

- Professionals can upload national ID (front and back) and insurance certificate for admin verification

---

## Business Features

### Onboarding (`/business/onboarding`)

- Two-step form: company details (name, contact name, employee range, description, service areas, category, website, Instagram) and confirmation
- Creates a `business_profiles` row with `listing_status = 'pending_review'`

### Dashboard Overview (`/business/dashboard`)

- Company name header with profile summary card (description, service areas, website)
- Status banner: pending review notice or "listing is live" confirmation
- `DashboardTabs` navigation (Overview / Jobs / Invoices)
- KPI cards panel (Growth and Pro tiers only)
- Upgrade nudge for Presence tier users directing to `/pricing`
- Quick actions: edit profile, view public page, account verification

### Jobs Pipeline (`/business/dashboard/jobs`)

- Status filter pills: All / Enquiry / Accepted / In Progress / Completed / Invoiced
- Add job via `AddJobModal` (customer name, service description, job value in TTD, notes)
- Inline status transitions via `JobsShell`:
  - Enquiry → Mark Accepted
  - Accepted → Start Job (In Progress)
  - In Progress → Mark Complete
  - Completed → Invoice (links to invoices page with pre-filled fields)
- Soft delete (`deleted_at` column); deleted jobs excluded from all queries

### Invoice Management (`/business/dashboard/invoices`)

- Available on Growth and Pro tiers only; Presence tier sees an upgrade prompt
- Growth tier cap: 30 invoices per calendar month; warning banner shown when the limit is reached
- Create invoice via `CreateInvoiceModal` (linked to a completed job, customer email, line items, due date)
- Invoice statuses: Draft / Sent / Viewed / Paid / Overdue / Cancelled
- Inline status transitions: Mark Sent, Mark Paid, Cancel
- Invoice number rendered in monospace

### KPI Dashboard

Available to Growth and Pro tiers. Metrics computed client-side from the jobs array (via `lib/utils/kpi.ts`):

| KPI | Description |
|-----|-------------|
| This Month Revenue | Sum of `job_value` for jobs created in the current calendar month |
| Jobs This Month | Count of jobs created in the current calendar month |
| Conversion Rate | Completed or invoiced jobs divided by total jobs |
| Avg Job Value | Mean `job_value` across all jobs with a value set |
| Repeat Client Rate | Clients with more than one job divided by unique clients |
| Best Service | Most frequently occurring `service_description` value |

### Public Business Profile (`/businesses/[slug]`)

- Company name, description, contact name, employee range
- Service area tags
- Website and Instagram links
- Category badge

### Business Profile Edit (`/business/profile/edit`)

- Editable form for all business profile fields

---

## Admin Features

All admin routes are at `/admin/**` and require `role = 'admin'`. All queries use the `createAdminClient()` service-role Supabase client.

### Admin Dashboard (`/admin`)

Overview stat cards with drill-down links:

| Stat | Link |
|------|------|
| Pending review (professionals) | `/admin/workers?filter=pending_review` |
| Active workers | `/admin/workers?filter=active` |
| Flagged reviews (rating ≤ 2) | `/admin/reviews` |
| Businesses pending review | `/admin/businesses` |
| Total users | `/admin/users` |
| Verification queue | `/admin/workers?filter=verification` |

### Worker Approval Queue (`/admin/workers`)

`WorkersClient` with filterable tabs:

| Tab | Shows |
|-----|-------|
| All | All worker profiles |
| Pending Review | Awaiting admin activation |
| Active | Live in search results |
| Suspended | Hidden from search |
| Verification | Profiles with unverified uploaded documents |

Actions: Activate, Suspend, Reinstate, Delete (soft). In Verification mode: Verify ID, Verify Insurance (calls `/api/admin/workers/[id]/verify`).

### Review Moderation (`/admin/reviews`)

`ReviewsClient` with filter tabs: Needs Action / Pending / Flagged. Per-review actions: Approve, Reject (calls `/api/admin/reviews/[id]/moderate`).

### Subscription Management (`/admin/subscriptions`)

`SubscriptionsClient` for viewing and managing professional subscription records.

### Business Approval (`/admin/businesses`)

`BusinessesClient` for reviewing and approving or rejecting pending business listings.

### KYC Review (`/admin/kyc`)

`KycReviewList` for reviewing submitted homeowner identity verification packages.

### User Management (`/admin/users`)

`UsersClient` with search (name / email), role filter, and status filter. Actions: change role (with confirmation for admin promotions/demotions), suspend/activate account. Role and status counts shown above the table.

### Audit Log (`/admin/audit`)

Read-only log of platform activity events.

### Ads Management (`/admin/ads`)

`AdCampaignManager` for creating and managing ad slots and campaigns.

### Diagnostics (`/admin/diagnostics`)

Internal health-check and platform diagnostics page.

---

## Cross-cutting Features

### Authentication Flow

1. Sign up via email/password (`/signup`) or Google OAuth
2. `/auth/select-role` — choose homeowner, worker, or business role
3. POST `/api/auth/assign-role` — creates the appropriate profile row and assigns the role
4. Redirect to role-specific onboarding or dashboard
5. Role grace period: 72 hours, maximum 2 role changes

Middleware at `middleware.ts` refreshes the session on every request and enforces role-based route guards for worker, homeowner, admin, and business route groups.

### Legal Acceptance

- Users must accept Privacy Policy, Terms of Service, EULA, and Review Policy before: revealing contact info, submitting an enquiry, or beginning onboarding
- `LegalAcceptanceModal` is shown inline when a blocked action is attempted
- Acceptance is tracked server-side; missing documents are returned as an array in API 403 responses with `code: 'LEGAL_ACCEPTANCE_REQUIRED'`

### Email Notifications

Transactional emails are sent via Resend. Templates live in `lib/email/`.

### WhatsApp CTAs

WhatsApp is the primary support channel for T&T. WhatsApp links appear:
- On every professional profile (direct link to the professional's WhatsApp)
- On the subscription page (manual billing support)
- On the KYC pending-state screen (support link)
- In the Navbar mobile drawer (WhatsApp Support link)
- In the worker dashboard suspended-state banner (support link)
- On every professional card in search results ("Chat" button)

All links are built by `whatsappLink()` from `lib/constants/contact.ts` using the format `https://wa.me/{number}?text={pre-filled message}`.

### Social Share

`ShareButton` on professional profiles supports:
- Native OS share sheet on mobile devices (Web Share API)
- Desktop fallback dropdown: copy link, share on WhatsApp, Facebook, Twitter/X, LinkedIn

### Role Switcher

`RoleSwitcher` component allows users within the grace period to change their role from account settings.

### Floating Feedback Button

`FloatingFeedbackButton` renders on all public pages and links to `/feedback`.

### Search Analytics

All search and profile interaction events are tracked via `@vercel/analytics` `track()` from `lib/analytics/search.ts`:

| Function | When it fires |
|----------|--------------|
| `trackSearch()` | On search form submit and filter change |
| `trackProfileClick()` | When a profile page loads from a search/homepage/category source |
| `trackSuggestionClick()` | On category, worker, or location suggestion selection |
| `trackEnquiryStarted()` | On enquiry modal open |
| `trackEnquirySubmitted()` | On successful enquiry submission |

Server-side activity events are also logged via `logActivity()` in `lib/utils/log-activity.ts`.

### Auto-Refresh

`AutoRefresh` wraps dashboard pages and triggers a Next.js router refresh on a configurable interval (default 30 seconds).

### Rotating Ad Banners

`RotatingAdBanner` cycles through ad content. `AdPlaceholder` renders a labelled placeholder in ad positions that have no active campaign content.
