# 13. The Money Map

*Every way money enters and leaves TradeLynq, with the logic behind each number. Gregg's standing instruction: no arbitrary figures — every price and cost is either **verified** (in code or a published rate), an **estimate ⚠** (stated assumption, verify before relying), or a **model** (a scenario with explicit inputs you can change). Exchange assumption throughout: **US$1 ≈ TTD $6.80 ⚠**. This chapter feeds the weekly owner dashboard ([V2 §13.6](../v2/13-ANALYTICS-AND-INTELLIGENCE.md)) and every pricing decision in [V2 §12](../v2/12-DECISIONS-AND-OPEN-QUESTIONS.md).*

---

## 13.1 Inflows — the complete list

| # | Stream | Mechanics | Status |
|---|---|---|---|
| I1 | **Subscriptions** | 5 tiers × monthly/annual (verified: `pricing.ts` — TTD $200/700/1,300/2,100/3,500) | Live |
| I2 | **Registration fees** | TTD $200 one-time (TTD $100 student) | Live |
| I3 | **Registered-account premium** | +TTD $100/mo at launch (model — D29, sensitivity §13.5) | Planned (launch) |
| I4 | **Tool-credit bundles** | TTD $150/100cr · $400/300 · $1,000/1,000 (verified) | Live |
| I5 | **Advertising** | Zone packages, Registered self-serve H1, managed service H2 ([V2 §14](../v2/14-ADS-PLATFORM.md)) | Stage 0 live |
| I6 | **Registration service** | Done-for-you filing margin + Launch Bundle ([V2 §15](../v2/15-REGISTRATION-SERVICE.md)) | Spec'd |
| I7 | **Merchandise** | Branded goods, cost-plus (per-SKU margins to be locked with supplier quotes ⚠) | Live (orders) |
| I8 | **Insurance referrals** | Click-tracking live; revenue share requires a signed partner agreement ⚠ | Tracking only |
| I9 | **Subsidies/sponsorships** | Government/institutional support for formalisation (upside only — never modelled as base revenue, per D29) | Pursuit |

**Deliberately absent:** customer fees (never — D11-adjacent principle) · commissions on jobs (strategic bet, Master §2.5) · data sales (never).

## 13.2 Outflows — the complete list

**Per-transaction (variable):**
| Cost | Rate | Basis |
|---|---|---|
| WiPay | 3.5% + US$0.25 | verified (docs) |
| Stripe | ~2.9% + US$0.30, + ~1–2% international/currency where applicable ⚠ | published ⚠ verify T&T settlement path |
| FAC (future) | 3–5% + US$0.25 ⚠ | documented estimate |
| AI tool usage | Claude Haiku-class per-call cost; at current usage patterns ≈ TTD $0.05–0.30 per credited action ⚠ — credits pricing (I4) carries >10× headroom | model |
| WhatsApp Business API (future) | US$0.005–0.08 per conversation ⚠ | Meta published range; the Q9/D41 deferral |

**Fixed monthly (run-rate) ⚠ all to verify against actual bills:**
| Line | Est. USD/mo | Est. TTD/mo |
|---|---|---|
| Supabase Pro | 25 | ~170 |
| Vercel Pro (2 seats) | 40 | ~272 |
| Resend (growth tier) | 20 | ~136 |
| Expo EAS (production) | 99 | ~673 |
| Upstash, PostHog, Sentry (current tiers) | 0–30 | 0–204 |
| Domains (.tech now; .tt acquisition one-time ⚠) + email | ~5 | ~34 |
| Apple Developer (99/yr) + Google Play (25 once) | ~9 amortised | ~61 |
| **Infra subtotal** | **~200–230** | **~TTD 1,360–1,560** |

**Operational:** partner fees per registration case (Q18) · merch COGS + delivery · ad-creative production (Stage 2) · WhatsApp support time (team, unpaid → future hire trigger: sustained >2h/day) · **people** (currently sweat equity — the largest unbooked cost; first-hire triggers belong in H1 planning) · marketing spend (budget decision, not derived here).

**Headline:** the platform's fixed cost floor is roughly **TTD $1,500/month ⚠** — about **8 Presence subscriptions**. Break-even on infrastructure is trivially low; every decision above that line is about growth speed, not survival.

## 13.3 Unit economics (verified rates)

Net-of-gateway on monthly billing (Stripe assumption ~4% blended ⚠): Presence $200→~$192 · Growth $700→~$672 · Studio $1,300→~$1,248 · Pro $2,100→~$2,016 · Enterprise $3,500→~$3,360. Credits: a TTD $150 bundle carries ⚠ ~TTD $10–30 of AI cost at current action pricing → 80–93% gross margin; tier allowances are retention features whose cost ceiling is capped by the allowance itself. Registration fee ≈ pure margin after gateway (~TTD $192) against real onboarding labour (manual review time — the reason D28 keeps it).

## 13.4 Scenario P&L (model — inputs you can move)

Mix assumption (launch-realistic): 70% Presence / 18% Growth / 7% Studio / 4% Pro / 1% Enterprise → **blended ≈ TTD $478 gross / ~$459 net per paying professional/month**.

| Paying professionals | Net MRR (TTD) | − Fixed floor | Indicative surplus/mo |
|---|---|---|---|
| 25 | ~11,475 | ~1,500 | ~9,975 |
| 50 | ~22,950 | ~1,500 | ~21,450 |
| 100 | ~45,900 | ~1,500 | ~44,400 |
| 200 | ~91,800 | ~1,500 | ~90,300 |

The TTD $50,000 MRR target (Master §2.3) ≈ **105–110 paying professionals** at this mix. Surplus funds, in priority order: first paid support/ops hire → marketing → mobile polish. (People costs enter here, not in the floor.)

## 13.5 The crossover model — account pricing that rewards formalisation (D49)

Gregg's Round-3 structure, made exact. Two account rates sit on top of any tier:

| Account track | Months 1–6 (paid) | Month 7+ | Character |
|---|---|---|---|
| **Registered Business** | tier + **TTD $100/mo** | tier + **TTD $100/mo** | Flat, stable, permanent — "the Registered rate, locked lower" |
| **Sole trader (unregistered)** | tier only | tier + **TTD $150/mo** | Cheap runway, then informality carries a growing cost |
| Student | own track (6 months free Presence) | converts to sole trader rules on upgrade | — |

Worked example on Growth (TTD $700 tier): unregistered pays $700 for six months, then **$850**; registered pays **$800 throughout**. From month 7 the registered professional is **TTD $50/month cheaper** *and* holds the badge, ads eligibility ([V2 §14](../v2/14-ADS-PLATFORM.md)), and multi-listing capacity. USD anchoring (internal only, ~6.80): the two adjustments ≈ US$15 and US$22.

**Why this shape works:**
1. **New professionals are protected** — the first six paid months are the cheapest possible entry (and Pioneer free months don't advance the clock), so the crossover never bites someone still finding their feet.
2. **The incentive compounds exactly when it should** — by month 7 a professional still on the platform is earning from it; TTD $50/month + benefits is a real, recurring reason to register, and the [registration service](../v2/15-REGISTRATION-SERVICE.md) (Track A ≈ TTD $450 + fees) pays for itself in savings and stability inside a year, before counting the trust uplift.
3. **The subsidy story sharpens** — a government/sponsor subsidy now has *two* visible numbers to attack (the $100 premium and the registration cost), and the inversion narrative ("register and pay less, forever") is already true without subsidy from month 7.
4. **Revenue floors rise with tenure** — at 100 paying professionals (60 past month 6, ~25% registered ⚠ assumptions), the account layer adds ≈ **TTD $9,250/month** over the §13.4 base: 45 unregistered-mature × $150 + 25 registered × $100.

**Churn watch (the honest risk):** the month-7 step is the model's stress point. Mitigations are mandatory, not optional: T-30/T-7 messaging that leads with the *registered rate* option (not the increase), one-tap entry into the registration service from the notice, and the metric **crossover retention** (survival through month 7, split by track) added to the dictionary — if it drops >5pts below baseline churn, pricing review triggers automatically. Crossover month is QC1 (6 chosen over Gregg's also-voiced 3; 3 would collide with Pioneer conversion timing).

## 13.6 Pioneer Programme (D28/D48) — cost-benefit

**Final shape (D48): 180 professionals maximum, at most 3 per child category, backstop close 7 January 2027 — whichever comes first.** The per-category allocation is the strategic heart: ~60 categories × up to 3 means no category launches empty while another hoards the trial — breadth of supply is what makes search credible on day one. Cost of 3 free months = forgone intro revenue; the true baseline is not "they'd have paid" but "would they have joined at all?" CBA at the 180 cohort ⚠ assumptions: 55% trial→paid conversion, 6-month post-conversion retention 80%:

- Forgone (vs everyone paying intro): ≤ TTD ~129,000 across cohort — *theoretical ceiling, not cash out*.
- Cash cost: infra ≈ unchanged; AI credits usage during trial ≈ TTD 3–5k total ⚠; registration fees still collected (~TTD $34k gross across a full cohort — real cash in during the free period).
- Yield: 180 pioneers → ~99 paying at conversion → **~TTD $45k net MRR at month 4, before the crossover layer (§13.5) and standing-offer signups** — the six-month TTD $50k target within reach at conversion.
- Kill-switches: the quantity cap + per-category cap (both enforced server-side) + registration fee retained + card-collection at month 2.5 with T-14/T-3 honesty ([V2 §8.7](../v2/08-FLOWS.md)).

**Verdict: the trial is the launch strategy, cheap at the price — provided the caps hold and conversion is instrumented from day one** (`pioneer_enrolled{cohort,category}`, Pioneer conversion rate in the metrics dictionary; per-category fill visible on the admin analytics board).

## 13.7 Advertising revenue (model — proof year)

Sellable inventory at launch scale (§V2 14.2): home + search + category zones + sponsored listings across ~10 dense categories. Introductory rate card ⚠ (founding-advertiser, ~50% of target card): search zone TTD $300/wk per category+area · home TTD $500/wk · sponsored listing TTD $250/wk · pro-workspace B2B card TTD $400/wk. At modest H1 sell-through (25% of ~20 weekly slots): **~TTD $7–9k/month** — meaningful, deliberately secondary. The real H1 goal: ≥15 self-serve advertisers and renewal >50%, proving Stage 2. Managed-service economics (retainers) modelled only at Stage 2 entry.

## 13.8 Registration service (D50 working terms)

Working economics per D50 (defaults until the family sit-down adjusts — QC3): **Track A (business-name registration): customer price TTD $450 + government fees itemised**, partner fee TTD $200–300 → TradeLynq margin ~TTD $150–250/case. **Track B (incorporation): TTD $950 + government fees itemised**, partner fee TTD $600–900 → margin ~TTD $50–350/case (tighten with volume tiers). TradeLynq fronts government fees (small working-capital float, materially better customer experience). First-month-free grant costs ~TTD $300–659 net (tier + premium dependent) — an acquisition cost aimed at the highest-LTV segment, recouped inside two months of the registered account layer (§13.5). Bundle (registration + branding kit + Growth period) stays ~TTD $2,500 shape pending real cost lock. **The crossover model changes this stream's job:** every unregistered professional approaching month 7 is a warm registration lead with a standing TTD $50/month reason — the service's demand generation is now built into pricing itself. Volume honesty: at 5 cases/month this is a *strategic* stream; at 20+/month it's both strategic and P&L-relevant.

## 13.9 Where streams reinforce each other (the web, mapped)

Registration service → Registered accounts → premium MRR (I3) + ads buyers (I5) + merch/branding customers (I7) · Pioneer trial → review corpus → search trust → customer demand → MQE → subscription retention (I1) · Credits (I4) ↔ AI features → time saved → churn resistance · Subsidy pursuit (I9) rides the registration analytics ([V2 §15.5](../v2/15-REGISTRATION-SERVICE.md)) · Merch on real professionals = street-level advertising for I1 acquisition. **Rule for new initiatives:** state which existing streams it feeds — a stream that feeds nothing else must justify itself alone.

## 13.10 Keeping this honest

Monthly: actual bills replace every ⚠ (owner + Jermaine, 30 minutes); the reconciliation cron ([V2 §9.3](../v2/09-BACKEND-PLATFORM.md)) keeps recorded revenue = gateway truth; this chapter's tables update in the same sitting. Any pricing change lands in `pricing.ts`, here, and in [V2 §12](../v2/12-DECISIONS-AND-OPEN-QUESTIONS.md) — one PR, three touchpoints, no drift.

---

*Previous: [Glossary](12-GLOSSARY.md) · Return to [Index](00-INDEX.md)*
