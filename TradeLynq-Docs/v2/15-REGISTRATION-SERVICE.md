# 15. Registration Service — The Formalisation Pipeline

*Gregg's direction (D30): streamline company registration through the family-connected registration business as operating partner — a customer submits their details once through a proper intake, the partner files with the authorities, and on completion the customer's Registered Business account activates with the first month free. This chapter specifies the intake (mirroring the actual Trinidad & Tobago requirements), the pipeline states, the partner interface, the pricing/margin logic, the subsidy strategy (pursued, never depended on), and the legal lines. It supersedes the March bundle sketch where they differ.*

> **Verification note:** the requirement lists in §15.2 reflect the standard T&T process (Companies Registry / Ministry of Legal Affairs, BIR, NIBTT) as commonly documented. **Before the intake form ships, every field and fee must be verified against the partner's current checklist and the Registry's current fee schedule** (Q18) — statutory details change, and the intake must never collect the wrong thing. Items marked ⚠ are the most drift-prone.

---

## 15.1 The three paths (product surface)

Presented on `/for-professionals/register-your-business` as one honest page:

1. **DIY (free guide).** Step-by-step: name search → reservation → incorporation/registration → BIR → NIS, with links, typical government fees ⚠, and realistic timelines (3–8 weeks self-managed). Publishing this *builds* trust in the paid path (we hide nothing).
2. **Done-for-you (the service).** "Submit your details once — we handle the filings." Intake (§15.3) → partner files → certificate delivered → Registered account live, first month free. Target 7–14 business days ⚠ (partner-confirmed SLA).
3. **The Launch Bundle.** Done-for-you + branding kit (polo, cap, 100 business cards) + a Growth-tier period — the packaged flagship (pricing in §15.6 / Money Map §13.8).

## 15.2 What registration actually requires (intake source of truth)

**Track A — Business-name registration (sole trader/partnership registering a trading name):** the lighter, likely most popular option.
- Proposed business name (+2 alternates for the name search) ⚠ name-search & reservation fees
- Nature of business (maps from our `categories` — pre-filled from their profile)
- Business address · owner's full legal name, address, nationality, occupation
- Owner ID (national ID/passport/DP — we already hold verified copies for ID-verified professionals: **reuse, don't re-collect**, with consent checkbox)
- Commencement date · signature (wet or e-sign per partner's process ⚠)

**Track B — Incorporation (limited liability company):**
- Everything in A, plus: ≥1 director (full details per person: name, address, occupation, nationality, ID) · company secretary details ⚠ · registered office address · share structure (classes, quantity — default template: single class, 100 shares, offered as "standard setup" with plain-English explanation) · articles of incorporation (partner's standard template) · declaration/attorney attestation where required ⚠ (partner handles)

**Both tracks, post-registration:** **BIR number** application (taxpayer registration — needs the certificate + owner details) · **NIBTT (NIS) employer registration** where they'll employ staff · optional VAT registration guidance (threshold-based ⚠ — informational only, we don't file VAT).

**Intake design rule:** every field carries a plain-English "why we ask" line; fields we can pre-fill from the TradeLynq profile are pre-filled and confirm-only; document uploads reuse the verified-ID vault with explicit consent. Target completion: **under 12 minutes on a phone**.

## 15.3 The intake flow (product spec)

Entry: professional workspace (`Upgrade to Registered` CTA), the public page, or admin referral. Steps (StepIndicator, autosaved):
① **Track chooser** — plain-language comparison (name registration vs incorporation: liability, cost, timeline; "not sure?" → WhatsApp consult link).
② **Business identity** — names (3 candidates with live availability *hints* — advisory only; partner runs the authoritative search), nature of business, addresses.
③ **People** — owner/directors repeater; ID reuse consent; secretary (Track B).
④ **Structure** (Track B only) — standard-setup default with "customise" escape hatch that routes to a partner consult rather than DIY complexity.
⑤ **Review & sign** — full summary, service agreement + POA/authorisation per partner requirement ⚠, e-sign.
⑥ **Payment** — service fee (Stripe/WiPay), receipt, expectations screen: stages, SLA, WhatsApp updates promise.

Data lands in `registration_cases` (new table: track, status, intake JSONB, partner_ref, fee lines, timestamps) — **not** in profile tables; PII minimised, encrypted at rest posture, retention: case archived 12 months post-completion, filings retained per legal requirement ⚠.

## 15.4 Pipeline states & the partner interface

```
paid → intake_complete → name_search → name_reserved → filed →
  certificate_received → bir_pending → bir_complete → nis_complete? →
  account_upgraded → kit_ordered? → closed
(branches: name_rejected → back to intake names · info_requested → customer notified · refunded)
```

Admin surface: the existing `/admin/registration-assistance` queue upgraded to this state machine — per-stage timestamps, staleness chips (>5 business days amber ⚠ vs SLA), per-case Timeline with partner notes, document attachments (certificate upload triggers the account-upgrade action). **Partner interface v1 is deliberately human:** a shared case view (read-only link or weekly export) + WhatsApp thread + admin data entry — no partner portal until volume >10 cases/month justifies one (build-when-proven, logged as an H2 candidate). Customer-facing: a case-status card in their workspace (stage, last update, expected next step) + WhatsApp notifications on every stage change — the anxiety-killer for a 2-week bureaucratic wait.

**Completion side effects (automatic):** account track → Registered Business (badge granted) · first month free applied (account premium + tier) · `registration_completed` analytics event · congratulation moment (M13 — earned) · review-us-later lifecycle entry.

## 15.5 Subsidy & institutional strategy (upside, never dependency)

Approach (per D29 and the June MTI groundwork): present the pipeline to the Ministry of Trade & Industry / relevant agencies as a **formalisation engine** — measurable registrations of previously-informal earners, with our analytics providing the receipts (registrations/month, sectors, regions — aggregate only). Asks, in preference order: per-registration subsidy to the customer · sponsored cohorts (e.g. "first 100 youth registrations") · co-marketing. Sponsor variant: banks/insurers underwrite registration costs for customer-acquisition access (their offer placed at certificate-delivery — the exact moment a new company needs an account/coverage; served through the [ads rails](14-ADS-PLATFORM.md), labelled). **Pricing never assumes any of this lands** — subsidies, when they land, *lower the customer price*, not our modelled floor.

## 15.6 Pricing & margin (logic here, live numbers in [Money Map §13.8](../master/13-MONEY-MAP.md))

Cost stack per case: government fees ⚠ (pass-through, itemised to the customer — transparency is the trust play) + partner professional fee + our handling (intake, updates, upgrade — thin marginal cost). **Working terms set (D50 — defaults until the family sit-down adjusts, QC3):**

| Term | Track A (business name) | Track B (incorporation) |
|---|---|---|
| Customer price | **TTD $450** + government fees itemised | **TTD $950** + government fees itemised |
| Partner professional fee | TTD $200–300 | TTD $600–900 |
| SLA (filing → certificate) | 10 business days | 15 business days |
| Government fees fronted by | TradeLynq (recovered in itemised price) | TradeLynq |
| Re-filing on partner error | Partner's cost | Partner's cost |
| Re-filing on customer-caused rejection | At cost price | At cost price |
| Exclusivity | Non-exclusive, preferred-partner with SLA guarantee | same |
| Volume tiers | Revisit fees at 10+ cases/month | same |

Price positioning: meaningfully cheaper in *time* and comparable-or-better in *money* vs DIY-with-lawyer. The March bundle sketch (~TTD $2,500 against ~TTD $4,740 stated value) remains the packaging shape. **Demand note:** under the crossover pricing model ([Money Map §13.5](../master/13-MONEY-MAP.md)), every unregistered professional approaching month 7 gains a standing TTD $50/month reason to buy this service — the T-30 crossover notice links directly into this intake.

## 15.7 Legal lines

Service agreement + limited authorisation drafted/blessed by counsel ⚠ · we are a facilitation service, **not** a law firm — no legal-advice language anywhere; structure customisation routes to the partner/attorney · "Registered Business ✓" badge copy states registration status is customer-documented/registry-issued, not TradeLynq-warranted (standing counsel item) · refund policy published (full refund pre-filing minus name-search costs; post-filing pro-rata) · case PII handling per §15.3 retention.

## 15.8 Acceptance

Intake completable on a phone <12 min with autosave surviving refresh · every ⚠ item partner-verified before the paid path opens (the free guide can ship immediately) · state machine drives customer notifications on every transition · certificate upload → account upgrade → first-month-free applies without manual pricing edits · Money Map numbers and the public page never disagree (single constants source) · analytics: funnel from guide-view → intake-start → paid → completed, per track.

---

*Previous: [Ads Platform](14-ADS-PLATFORM.md) · Next: [Community Feed Concept](16-COMMUNITY-FEED-CONCEPT.md) · [README](00-README.md)*
