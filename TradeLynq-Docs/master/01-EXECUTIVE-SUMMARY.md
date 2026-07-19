# 1. Executive Summary

*TradeLynq is a professional-services marketplace for Trinidad & Tobago, built by Trinovata. Customers find and contact verified local professionals for free; professionals pay a monthly subscription for a digital storefront and a growing suite of operating tools — enquiries, quotes, jobs, invoicing, CRM, and AI assistance. The platform is feature-complete for its core loop, has an eight-person part-time team, and is targeting public launch on 7 September 2026, with beta testing on 22–23 July 2026.*

---

## 1.1 The problem

In Trinidad & Tobago, hiring a professional — a plumber, a nail technician, a photographer, an accountant — still runs on the question *"Who do you know that does…?"* Discovery happens through word of mouth, WhatsApp groups, and Facebook posts. This fails both sides of the market:

- **Customers** cannot compare options, verify identity or insurance, or read trustworthy reviews. A bad referral costs real money and there is no recourse.
- **Professionals** have no affordable way to look professional online. A Facebook page or an Instagram grid is not a storefront: it has no reviews infrastructure, no enquiry pipeline, no invoicing, and no way to convert reputation into ranking.

## 1.2 The product

TradeLynq digitises the referral. It is three surfaces sharing one Supabase backend:

| Surface | What it is | Repository |
|---|---|---|
| **Web platform** | Public marketplace (search, storefronts, catalogue) + authenticated portals for customers and professionals | `Tradelynq` (Next.js 16, Vercel) |
| **Mobile apps** | Two Expo/React Native apps — one for customers, one for business professionals | `Tradelynq-App` (monorepo) |
| **Admin console** | Internal operations: listing approval, verification, KYC, review moderation, disputes, billing oversight, ads | `Tradelynq` under `app/admin/` |

The core loop: a customer searches by category and area → opens a professional's storefront → reveals contact details or submits an enquiry → the professional responds via WhatsApp (the dominant channel in T&T) → work happens → the customer leaves a review → the review, once moderated, improves the professional's ranking → better ranking brings more enquiries. **Visibility is earned through verified reviews, not bought** — sponsorship exists but is a secondary boost, capped at three sponsored listings per category per area.

## 1.3 The business model

Revenue is B2B2C subscription: professionals pay, customers never do.

| Tier | TTD/month | Headline |
|---|---|---|
| Presence | TTD $200 | Storefront, verified reviews, search placement |
| Growth | TTD $700 | + job tracker, branded invoicing, 50 tool credits/month |
| Studio | TTD $1,300 | + client CRM, AI reply drafts, 200 credits/month |
| Pro | TTD $2,100 | + WhatsApp AI assistant, AI content calendar, 500 credits/month |
| Enterprise | TTD $3,500+ | + webhooks, n8n automation, sponsored placement, unlimited credits |

All tiers carry a **TTD $200 one-time registration fee** and an introductory offer of **50% off the first three months**. Secondary revenue streams: tool-credit bundles (TTD $150–$1,000), sponsor ad campaigns, a branded merchandise store, the Business Launch Bundle (a done-for-you company registration service at ~TTD $2,500), and insurance referrals.

Payments run on Stripe (subscription checkout, customer portal, and webhooks are live) with WiPay for one-time local payments and First Atlantic Commerce as the planned local recurring rail.

## 1.4 Where the product stands (July 2026)

**Live:** the full marketplace loop (search with full-text ranking, storefronts, enquiries with accept/decline/complete, moderated reviews), customer KYC gating, professional ID and insurance verification, quotes with public token pages, jobs pipeline, invoicing with PDF and public links, client CRM, tool credits with atomic ledger, enterprise webhooks, a five-step onboarding wizard, an AI chatbot (Lynq), an 18-section admin console, both mobile apps in development against the shared backend, Playwright end-to-end tests, and CI.

**In progress / gaps:** the worker/business split is still two parallel stacks pending the approved consolidation plan; FAC recurring billing is scaffolded but inactive; dark mode is incomplete across most components; several admin views (disputes, insurance) are thinner than their queues need; and the V2 visual overhaul — *very clean, very minimal, less template-feeling* — was kicked off on 16 July 2026 and is specified in [docs/v2/](../v2/00-README.md).

## 1.5 The team and the dates

Trinovata is an eight-person part-time team: Gregg Mannette (CEO/product), Zack Narine and Yash Ramlakhansingh (web), Zyden Warris and Javed Ishmael (mobile), Jordan Hamlett (digital media), Sameer Enightoola (marketing), Jermaine Moore (finance/operations). See [Team & Ways of Working](10-TEAM-AND-WAYS-OF-WORKING.md).

| Date | Milestone |
|---|---|
| 22–23 July 2026 | Beta testing data collection (target: 50 testers) |
| 30 July 2026 | Beta analysis complete |
| **7 September 2026** | **Public launch** |

## 1.6 Why this wins

1. **Trust as the product.** Verified IDs, insurance badges, moderated reviews, and a graded verification ladder — in a market where trust is the entire purchasing decision.
2. **WhatsApp-native.** Every contact point, notification, and support path runs through the channel Trinidadians actually use.
3. **A real operating system for professionals**, not just a listing: enquiries → quotes → jobs → invoices → repeat clients, with AI doing the writing.
4. **Local depth over global breadth.** 60+ T&T-specific categories, 60+ areas across five regions, TTD pricing, Commonwealth English — details global platforms will not localise.
5. **An earned-visibility flywheel.** Reviews drive ranking, ranking drives enquiries, enquiries drive retention and willingness to pay.

## 1.7 The headline risks

Honest and current — expanded in [Market & Business Model](03-MARKET-AND-BUSINESS-MODEL.md#risks):

1. **Recurring billing** — local card rails (FAC) are not yet live; Stripe covers the gap but local payment culture favours local rails and WiPay cannot auto-renew.
2. **Cold-start supply** — the marketplace needs ~50 seeded, complete, reviewed professional profiles before public marketing, or empty categories will destroy first impressions.
3. **Trust velocity** — the model depends on review volume and fast moderation; both are operational muscles the team must build.
4. **Two parallel professional stacks** — engineering drag and UX inconsistency until the consolidation plan executes.
5. **Part-time team, hard launch date** — scope discipline is a survival skill; the [V2 Execution Roadmap](../v2/11-EXECUTION-ROADMAP.md) sequences exactly what must exist by 7 September and what deliberately waits.

---

*Next: [Vision & Strategy](02-VISION-AND-STRATEGY.md) · Return to [Index](00-INDEX.md)*
