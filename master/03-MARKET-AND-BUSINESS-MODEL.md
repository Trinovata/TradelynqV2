# 3. Market & Business Model

*This chapter covers the Trinidad & Tobago market context, the full revenue model (subscriptions, credits, bundles, ads, merchandise, registration services), unit economics, pricing history, go-to-market approach, and the risk register. Figures marked "verified" come from `lib/constants/pricing.ts` and related code; projections are clearly labelled as such.*

---

## 3.1 Market context: Trinidad & Tobago

- **Population ~1.4 million**, concentrated in the East–West corridor and San Fernando; good urban internet penetration; overwhelmingly **mobile-first**.
- **WhatsApp is the national communication layer.** Business is negotiated, scheduled, and confirmed on WhatsApp. Any platform that fights this loses; TradeLynq embraces it (every contact point carries a WhatsApp CTA, notifications include `wa.me` deep links).
- **Trust is earned, not assumed.** Hiring flows through personal referral because there is no trustworthy public alternative. Verification (ID, insurance, company registration) is a genuine differentiator, not compliance theatre.
- **The professional economy is largely informal.** Most working professionals are unincorporated sole traders. This shapes the account-type ladder (§3.4) and creates the formalisation revenue stream (§3.5).
- **Payment rails are local and imperfect.** WiPay handles one-time card payments (≈3.5% + US$0.25 per transaction, no recurring). First Atlantic Commerce (via Republic Bank) supports recurring but approval takes ~2 months and needs a business bank account. Stripe fills the recurring gap today. A TTD $200 payment nets roughly **TTD $192** after gateway fees.
- **Competitive landscape:** no entrenched local incumbent. The real competitors are *Facebook groups, Instagram, and word of mouth* — free, familiar, and trusted-by-default. International reference models (Thumbtack, Bark, TaskRabbit) validate the category but do not serve T&T. The bar to beat is not another app; it is the status quo of asking a friend.

## 3.2 The two customers

| Side | Who | Job to be done | Pays? |
|---|---|---|---|
| **Demand — Customers** | Homeowners, families, event planners, small businesses | "Find a reliable, reviewed professional near me — fast" | Never (deliberate; see [Vision §2.5](02-VISION-AND-STRATEGY.md)) |
| **Supply — Professionals** | Beauty technicians, trades professionals, creatives, tutors, consultants, registered firms | "Look professional online, get steady enquiries, run my business day in one place" | Monthly subscription + add-ons |

Willingness-to-pay observed in planning research: solo beauty/trades operators TTD $200–400/month; creative freelancers TTD $400–750; credentialed professional services TTD $750–1,500+.

## 3.3 Primary revenue: subscriptions (v3.1, verified)

Five tiers, TTD monthly, defined in `lib/constants/pricing.ts`:

| Tier | Monthly | Annual | Credits/mo | CRM | Webhooks/n8n | Signature features |
|---|---|---|---|---|---|---|
| **Presence** | TTD $200 | TTD $2,400 | 0 | — | — | Storefront, verified reviews, search placement |
| **Growth** | TTD $700 | TTD $8,400 | 50 | — | — | Job tracker, branded invoicing (30/month cap), KPI dashboard |
| **Studio** | TTD $1,300 | TTD $15,600 | 200 | ✓ | — | Client CRM, AI reply drafts |
| **Pro** | TTD $2,100 | TTD $25,200 | 500 | ✓ | — | WhatsApp AI assistant, AI social content calendar, recurring invoices |
| **Enterprise** | TTD $3,500+ | TTD $42,000+ | Unlimited | ✓ | ✓ | Sponsored top placement, webhooks, n8n automation, account management |

- **Registration fee:** TTD $200 one-time, all tiers (TTD $100 for Student Entrepreneurs).
- **The Pioneer Programme (launch cohort — decided 16 July 2026):** early adopters (first 200 professionals or until 31 October 2026) receive **3 months entirely free** on their chosen tier — a true trial, not a discount — with the registration fee still applying and payment details collected softly during month 3. There is deliberately **no permanent free tier**. The Pioneer cohort's economics are modelled in [The Money Map §13.6](13-MONEY-MAP.md).
- **Introductory offer (post-Pioneer standing offer):** 50% off the first 3 months, all self-serve tiers. Tracked via `trial_ends_at`.
- **The crossover account model (decided 16 July 2026, Round 3):** Registered Businesses pay **tier + TTD $100/month — flat and permanent** (the "Registered rate"); unregistered sole traders pay the plain tier price for their first **6 paid months**, then **tier + TTD $150/month** — crossing above the Registered rate. Informality gets progressively costlier; formality is the stable, cheaper long-run home, and the registration service is the bridge. Government/sponsor subsidy, when secured, sharpens the inversion further. Full model, worked examples, and the churn-watch mitigations in [The Money Map §13.5](13-MONEY-MAP.md).
- **Organisation pricing** (manual, admin-applied): TTD $350/month base + TTD $150/month per additional professional profile.
- **Tier gating** is enforced server-side via `requireTierFeature()` (`lib/access/api.ts`) returning `403 TIER_UPGRADE_REQUIRED`, and by feature flags `{ crm, tool_credits, webhooks, n8n }`.

**Payment failure grace schedule** (applies to recurring billing): day 3 retry → day 7 listing suspended → day 10 notice → day 14 subscription cancelled.

### Net revenue per subscription (after ~4% gateway cost, indicative)

| Tier | Gross | Net (approx.) |
|---|---|---|
| Presence | TTD $200 | ~TTD $192 |
| Growth | TTD $700 | ~TTD $672 |
| Studio | TTD $1,300 | ~TTD $1,248 |
| Pro | TTD $2,100 | ~TTD $2,016 |
| Enterprise | TTD $3,500 | ~TTD $3,360 |

**Illustrative MRR scenarios (projections, not forecasts):** 100 professionals at a realistic launch mix (70 Presence / 20 Growth / 7 Studio / 3 Pro) ≈ TTD $43,400 MRR gross; the six-month target of TTD $50,000 MRR requires roughly 110–130 active paid subscriptions at that mix, or fewer with better tier penetration.

## 3.4 The account-type ladder (approved strategy, March 2026)

Account type is a **trust signal**, not just a billing category:

| Type | Technical shape | Registration | Promo | Requirement | Badge |
|---|---|---|---|---|---|
| **Student Entrepreneur** | `worker` + subtype | TTD $100 | 6 months free on Presence | Student ID / proof of age (16–26); manual review; guardian consent for minors | Amber "Student Entrepreneur" |
| **Small Business (sole trader)** | `worker` + subtype | TTD $200 | 50% off 3 months | Government ID + selfie | Cyan "Verified Professional" |
| **Registered Business** | `business` + subtype | TTD $200 | 50% off 3 months | Certificate of Incorporation or BIR registration; admin document review | Slate "Registered Business ✓" |

Upgrades are **one-way** (student → sole trader → registered business) with a 5-business-day review SLA and WhatsApp notification on decision. Minor/student onboarding stays manual-review-first and counsel-reviewed before public scale.

## 3.5 Secondary revenue streams

| Stream | Mechanics | Status |
|---|---|---|
| **Tool-credit bundles** | TTD $150 = 100 credits · TTD $400 = 300 · TTD $1,000 = 1,000. Atomic ledger (`deduct_tool_credits`), purchased via WhatsApp/checkout | Live |
| **Business Launch Bundle** | Done-for-you incorporation: registry filing + BIR + NIS + waived registration + 3 months Growth + branding kit. ~TTD $2,500 price against ~TTD $4,740 stated value; TradeLynq margin ~TTD $700–1,000 per bundle after government (~TTD $500–800) and agent (~TTD $600–900) costs. Free DIY guide at `/for-professionals/register-your-business` builds trust either way | Spec approved; operational partnerships pending |
| **Sponsor campaigns / ads** | Admin-managed campaigns with placement zones (sidebar, header, category, search, home), weighted rotation, atomic impression/click counters, packages in `ad_packages` | Live (admin-managed) |
| **Merchandise store** | Branded polos, caps, business cards, photography packages; database-backed orders (`store_orders`) with email confirmation and admin fulfilment queue; payment by bank transfer, WiPay link, or cash on delivery (< TTD $500) | Live |
| **Insurance referrals** | Referral click tracking to insurance partners from professional profiles | Tracking live; partnership revenue pending |

Strategically, the bundles and merchandise are more than revenue: branded polos and business cards put the TradeLynq mark on real-world job sites, and the Launch Bundle deepens the formalisation moat.

## 3.6 Pricing history (for institutional memory)

| Version | Model |
|---|---|
| v1 | 5 trade categories, flat fee |
| v2 | Expanded categories, 2 tiers |
| v3.0 | Presence / Growth / Pro (TTD $200/$700/$2,100) + separate business-role subscription |
| **v3.1 (current)** | Five tiers — Studio inserted at TTD $1,300, Enterprise (TTD $3,500+) replaces invitation-only "Managed"; credits system introduced |

Two superseded schemes still appear in older documents (Starter/Growth/Pro/Elite in early audits; three-tier v3.0 in `docs/business-rules.md`). **`lib/constants/pricing.ts` is the single source of truth**; treat conflicting documents as historical.

An earlier audit recommendation to add a **free tier** (profile exists but hidden from search until paid) remains an open strategic question — parked, not rejected. See [Decisions & Open Questions](../v2/12-DECISIONS-AND-OPEN-QUESTIONS.md).

## 3.7 Go-to-market

**Supply first, always.** Empty categories kill trust faster than any bug.

1. **Seed 50 professionals** across ~8 priority categories with complete profiles, portfolios, and at least 2 seeded (verified) reviews each — before public marketing. Manual onboarding is documented (`docs/manual-onboarding-guide.md`) and assisted by the team.
2. **Beta (22–23 July):** 50 testers exercise the full loop; instrument everything; the analysis on 30 July feeds the launch punch list.
3. **Launch (7 September):** category-by-category density beats thin national coverage. Marketing (Jordan, Sameer) concentrates on corridors where seeded supply is strongest.
4. **Post-launch loops:** referral programme (professional-to-professional, one month credit each), review-request automation after completed jobs, WhatsApp weekly digests, SEO via 3,600+ programmatic category×area landing pages (`/professionals/[category]/[area]`).

## 3.8 Risk register {#risks}

| # | Risk | Exposure | Mitigation |
|---|---|---|---|
| 1 | **Recurring billing dependency** — WiPay cannot auto-renew; FAC not yet approved | Revenue collection friction; churn by lapse | Stripe live for recurring now; FAC application in pipeline; grace-period schedule automated; manual WhatsApp billing as last resort |
| 2 | **Cold-start supply** | Empty categories at launch destroy demand-side trust | 50-professional seeding programme; category-density launch strategy; Student Entrepreneur track lowers entry barrier |
| 3 | **Trust velocity** — few reviews early | Ranking signal weak; profiles look bare | Seeded reviews (flagged `is_seeded`, admin-verified); review-request automation; rating hidden until 3 approved reviews (prevents single-review volatility) |
| 4 | **Parallel worker/business stacks** | Slower iteration, inconsistent UX, doubled admin surface | Approved consolidation plan with staged phases and hard prerequisites; V2 plan builds on the unified Professional model |
| 5 | **Part-time team vs. hard date** | Scope overrun; burnout; quality slips | Ruthless launch-scope definition in [Execution Roadmap](../v2/11-EXECUTION-ROADMAP.md); AI-assisted development system (see [Team](10-TEAM-AND-WAYS-OF-WORKING.md)) |
| 6 | **Moderation load scales with success** | Review/verification queues back up; 24h approval promise breaks | Admin queue consolidation (V2); AI-assisted moderation flagging (roadmap); measurable queue SLAs on the admin dashboard |
| 7 | **Data protection (T&T DPA 2011)** | KYC documents, IDs, minors' data | Counsel review items tracked in TODOS; retention policies specified in V2 backend plan; storage buckets access-scoped |
| 8 | **Platform dependence on WhatsApp** | Policy/pricing changes at Meta | Per-conversation cost modelling before Business API commitment (open TODO); email always the fallback record |

---

*Previous: [Vision & Strategy](02-VISION-AND-STRATEGY.md) · Next: [Product Overview](04-PRODUCT-OVERVIEW.md) · [Index](00-INDEX.md)*
