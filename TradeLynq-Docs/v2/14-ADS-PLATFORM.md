# 14. Ads Platform — Inventory, Self-Serve, and the Managed Path

*Gregg's direction (D45): advertising becomes a real platform capability — ad space across the app and website, Registered Businesses eligible to submit ads through our channels, and TradeLynq eventually running company advertising and branding as a service. This chapter designs that as a staged system that never compromises the trust product: ads are always labelled, capped, and quality-gated, and the customer experience is never pay-to-win. Revenue modelling lives in the [Money Map §13.7](../master/13-MONEY-MAP.md).*

---

## 14.1 Principles (ads inside a trust product)

1. **Labelled, always.** Every paid placement carries "Sponsored" — no native camouflage, ever. Organic ranking stays earned ([Master §2.4](../master/02-VISION-AND-STRATEGY.md)); ads are *adjacent* to results, never secretly *within* the ranking.
2. **Capacity-capped scarcity.** Inventory is deliberately scarce (per-zone slots, per-category caps) — scarcity protects the experience *and* the price.
3. **Quality-gated.** Every creative passes admin review against a published standard before serving. Rejections carry reasons.
4. **Eligibility is a trust privilege.** Self-serve submission is a **Registered Business** benefit (D29) — a concrete, sellable reason to formalise. (External/non-marketplace advertisers remain possible via the admin-managed path.)
5. **No behavioural targeting of customers.** Targeting = category + area + zone context only (§13.8 privacy line).
6. **Customer portal stays ad-free** (D11). Inventory lives on public surfaces and, sparingly, professional-facing surfaces where relevant (e.g. supplier ads to professionals — a distinct, valuable audience).

## 14.2 Inventory map (the sellable surfaces)

| Zone | Surface | Format | Slots | Notes |
|---|---|---|---|---|
| `home` | Landing, between category grid and proof | 970×250 / 375×150 responsive banner | 1 | Highest reach, brand-tier pricing |
| `search` | After result row 2 | Result-width banner (not a fake card) | 1 per page | Category+area contextual — highest intent |
| `category` | Category landing pages | In-flow banner | 1 per page | Category-targeted |
| `sponsored_listing` | Search results top block | Real ProfessionalCard + "Sponsored" tag | ≤3 per category+area (existing cap), density-gated (D39) | Marketplace-native product |
| `storefront_related` | Below reviews on storefronts | Compact banner | 1 | Excluded on the advertiser's competitors? No — excluded on *all* same-category storefronts (never advertise a rival on someone's own page) |
| `pro_workspace` | Professional dashboard rail (B2B: suppliers, insurers, tool vendors) | Compact card | 1 | Clearly separated from product UI; Presence–Studio see it, Pro+ ad-free as a perk |
| `feed` (H2) | Community feed interstitial | Native-labelled card | 1 per 8 items | Activates with [16](16-COMMUNITY-FEED-CONCEPT.md) |

Formats are fixed-aspect (zero CLS), static image or silent loop ≤ 1MB, tokens-compatible (dark-mode variant required or auto-tinted).

## 14.3 The staged rollout (D45)

**Stage 0 — Launch (exists today, hold rule applied):** admin-managed `sponsor_campaigns` with weighted rotation, atomic counters, schedule windows. Sponsored listings live only where category density ≥10 organic (D39); banner zones may run house ads (self-promotion: Pioneer Programme, registration service, merch) — house ads keep slots warm and demonstrate the inventory to future advertisers.

**Stage 1 — H1: Registered self-serve.** New surface in the professional workspace (`/ads`, Registered Businesses only): create campaign → pick zone(s) + category/area targeting + duration package → upload creative (spec-checked client-side) → pay (Stripe/WiPay, prepaid only — no ad credit lines) → enters **admin ad-review queue** ([06](06-ADMIN-CONSOLE.md) pattern: creative preview at true placement, standards checklist, approve/reject with reason) → serves on schedule → advertiser sees live analytics (impressions, clicks, CTR by day — their slice of §13.3's ad events). Pause/cancel with pro-rata rules stated up front.
Data model: `ad_campaigns` gains `advertiser_business_id`, `status` (draft → submitted → approved/rejected → live → completed), `package_id`, `paid_ttd`, creative constraints; `ad_packages` becomes the public rate card.

**Stage 2 — H2: managed advertising & branding service.** TradeLynq (Jordan/Sameer + AI content tooling) runs campaigns *for* businesses — on-platform inventory plus off-platform (FB/IG) management, creative production from the content library, monthly reporting. Sold as Pro/Enterprise add-on or standalone retainers. This is the "company advertising and branding" concept institutionalised — spec'd fully when Stage 1 data proves demand (entry criteria: ≥15 self-serve advertisers or ≥TTD $10,000 cumulative ad revenue).

## 14.4 Creative standards (published on `/trust`-adjacent page)

Legibility at rendered size · no misleading claims/prices · no prohibited services · advertiser identity visible · both-theme rendering · no flashing/autoplaying audio · landing URL working and relevant · same-category storefront exclusion honoured. Review SLA: 2 business days. Two rejections → human WhatsApp assist (service, not gate-keeping).

## 14.5 Serving & measurement

Weighted rotation within zone (existing) + frequency cap (a session sees a given campaign ≤3 times) + pacing (impressions budget spread across the window, not burned day one). Impression = 50% visible ≥1s (IntersectionObserver), counted via the atomic RPC; clicks likewise. Analytics events per §13.3; advertiser dashboard reads their campaign slice; platform dashboard reads sell-through, eCPM by zone, advertiser renewal rate. Fraud posture: IP-hashed impression dedupe, self-click exclusion (advertiser's own account), anomaly flags to admin.

## 14.6 Pricing posture (rate-card logic, numbers in Money Map §13.7)

Flat weekly packages per zone (predictable for SMEs, trivial to reason about): e.g. search zone/category+area week; home zone week; sponsored-listing week (existing concept). Registered-only self-serve keeps the buyer pool trust-verified. Launch-year goal is **proof and habit, not revenue maximisation**: introductory rate card ~50% of target, "Founding advertiser" badge, published openly. Government/NGO/institutional campaigns (D29's subsidy relationships) buy through the same rails at the standard card — one system, no side deals in code.

## 14.7 Acceptance (Stage 1 gate)

Self-serve flow end-to-end on staging (create→pay→review→serve→report) · every placement labelled and fixed-aspect (CLS 0) · caps and density gates enforced server-side · advertiser can't see any data beyond their own campaigns · admin queue clears a submission in ≤3 minutes · kill-switch per zone · rate card public.

---

*Previous: [Analytics & Intelligence](13-ANALYTICS-AND-INTELLIGENCE.md) · Next: [Registration Service](15-REGISTRATION-SERVICE.md) · [README](00-README.md)*
