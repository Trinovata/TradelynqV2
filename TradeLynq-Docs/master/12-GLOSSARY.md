# 12. Glossary

*Every term with a specific meaning inside TradeLynq. New team members: skim once, then use as a lookup. Terms marked ⚙ are technical/database names that must not appear in user-facing copy.*

---

### Roles & people

- **Customer** — the demand side; browses free, contacts professionals. User-facing term for the ⚙ `homeowner` technical role.
- **Professional** — the supply side; the only permitted user-facing term (never "gig worker", "service provider", "tradesperson", "vendor", "contractor"). Spans the ⚙ `worker` and ⚙ `business` technical roles.
- **Professional subtypes** — the product-planning source of truth: **Student Entrepreneur** (16–26, reduced fees, youth-reviewed), **Sole Trader** (core supply; `worker`), **Registered Business** (incorporated; `business`; document-verified). Upgrades are one-way.
- **Admin** — Trinovata operations; service-role data access, every action audit-logged.
- **Trinovata** — the parent company; TradeLynq is the product.

### Marketplace mechanics

- **Enquiry** — a customer's job request to a professional (Commonwealth spelling always). Status machine: pending → accepted → in_progress → completed | declined | cancelled. Does *not* consume a connection by itself beyond the first contact.
- **Connection** — a customer's unlock of one professional's contact details; immutable ledger row.
- **Connection gate** — 2 free connections per customer, then KYC verification required (server-enforced).
- **KYC** — customer identity verification: two IDs + selfie + DOB + address; 18+; admin-reviewed.
- **Verification ladder** — professional trust progression: `not_started → pending_review → id_verified → fully_verified`; badges: **ID Verified**, **Insured**, **TradeLynq Verified** (gold: ID + insurance + verified phone + 3 approved reviews).
- **Listing status** — ⚙ `draft → pending_review → active → suspended | deleted` (soft). Only `active` appears in search.
- **Seeded review** — a testimonial collected off-platform, entered at onboarding (`is_seeded`), verified with the original client by admin before approval.
- **Review moderation** — every review is `pending` until admin approves/rejects/features it; ratings display only at 3+ approved reviews.
- **Sponsored listing** — paid placement boost; max 3 per category per area; always labelled; never outranks the organic trust ranking principle.
- **Quote / public token** — a priced proposal a customer can view and accept at `/q/[token]` without an account; same pattern for invoices (`/i/[token]`) and the client portal (`/portal/[token]`).
- **Job** — a professional's pipeline record: enquiry → accepted → in_progress → completed → invoiced, with append-only ⚙ `job_logs`.
- **Offering** — a structured, browsable service item published by a professional.
- **Catalogue** — the Pinterest-style feed of professionals' work posts.

### Commercial

- **Tiers (v3.1)** — Presence TTD $200 · Growth TTD $700 · Studio TTD $1,300 · Pro TTD $2,100 · Enterprise TTD $3,500+ (monthly). Source of truth: ⚙ `lib/constants/pricing.ts`.
- **Registration fee** — TTD $200 one-time, all tiers (TTD $100 for Student Entrepreneurs).
- **Pioneer Programme** — the launch-cohort offer (first 200 professionals or until 31 Oct 2026): 3 months entirely free on the chosen tier; registration fee still applies; replaces the intro offer for that cohort. No permanent free tier exists.
- **Crossover model / Registered rate** — the account-pricing structure: Registered Businesses pay tier + TTD $100/month flat forever (the stable "Registered rate"); unregistered sole traders pay the plain tier price for 6 paid months, then tier + TTD $150/month — crossing above the Registered rate so formalisation becomes the cheaper long-run home.
- **Intro offer** — 50% off the first 3 months (tracked via ⚙ `trial_ends_at`); the standing offer after the Pioneer cohort closes.
- **The Field** — the signature generative living background on app-open and the landing hero (the single sanctioned ambient animation; see V2 §2A.4).
- **Tool credits** — the metered currency for AI features; monthly tier allowances (0/50/200/500/unlimited) plus bundles (TTD $150 = 100 · $400 = 300 · $1,000 = 1,000); atomic SQL deduction.
- **Grace schedule** — payment failure handling: day 3 retry, day 7 suspend, day 10 notice, day 14 cancel.
- **Business Launch Bundle** — done-for-you incorporation package (~TTD $2,500): registry + BIR + NIS filing, waived registration, 3 months Growth, branding kit.
- **MQE (Monthly Qualified Enquiries)** — the North Star metric: enquiries with a 20+ character description viewed by the professional within 48 hours.

### Platform & technical

- **RLS** — Row Level Security; enabled *and forced* on every table; the backbone of tenant isolation.
- **Route contract** — ⚙ `lib/routes.ts` (`ROUTE_NAMESPACES`, `ROLE_HOME`); middleware and e2e tests import it so navigation cannot drift.
- **Access helpers** — ⚙ `requireAuth / requireRole / requireTierFeature / requireHomeownerConnectionGate` etc. in `lib/access/api.ts`; discriminated-union returns.
- **Admin client** — the service-role Supabase client (⚙ `lib/supabase/admin.ts`); bypasses RLS; strictly server-only.
- **Lynq** — the AI chatbot (Claude Haiku, streaming, 20-message sessions, action tags).
- **Document branding** — tier-based letterhead system (⚙ `getDocumentBranding`): TradeLynq-branded → co-branded → white-label (Enterprise), compliance footer always.
- **Handbook** — the generated operations snapshot (`npm run handbook:generate`).
- **The Master Document** — this book (`docs/master/`); **V2 Build Plan** — the execution blueprint (`docs/v2/`).

### Language & formatting rules

- **Currency** — always `TTD $X,XXX` via `formatTTD()`; USD never appears in UI.
- **Commonwealth English** — colour, organisation, enquiry, recognise, catalogue, licence (noun).
- **Deprecated** — ⚙ `trade_category` (use `category_id`); ⚙ `/api/auth/complete-profile` (use assign-role); the v3.0 three-tier and Starter/Growth/Pro/Elite pricing models (historical documents only).

---

*Previous: [Roadmap & Status](11-ROADMAP-AND-STATUS.md) · Return to [Index](00-INDEX.md)*
