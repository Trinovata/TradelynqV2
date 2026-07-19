# 12. Decisions & Open Questions

*The governance chapter. Part A records the founding decisions of this plan (D1–D27). Part B records **Gregg's Round-2 answers (16 July 2026, evening)** and the decisions they produced (D28–D47) — including the calls Gregg explicitly delegated ("you're my co-founder — what you think works best is what I'll go with"). Part C is the remaining open list. Builders: material calls made during implementation get appended here in the same PR.*

---

## Part A — Founding decisions (D1–D27, unchanged unless amended below)

### Documentation & scope
- **D1.** Stakeholder book at `docs/master/`; build plan at `docs/v2/`; `lib/constants/pricing.ts` is pricing truth.
- **D2.** Roadmap anchors to real dates (beta 22–23 July, launch 7 September).
- **D3.** Launch scope law: cut whole items under pressure, never acceptance criteria. *(Amended by D34: mobile apps join the launch slice.)*

### Design system
- **D4.** Dark mode via semantic tokens, both themes first-class. *(Confirmed by Gregg — see D33.)*
- **D5.** Closed component inventory (24 primitives + 12 patterns); additions require an entry here.
- **D6.** Motion catalogue M1–M16; v1 ambient animations deleted. *(Amended by D31: one signature ambient exception, strictly bounded.)*
- **D7.** Raw cyan banned as text colour; `--accent-ink` for text. *(Superseded in spirit by D29 — cyan demoted further.)*
- **D8.** No emoji in product UI; lucide icons only.
- **D9.** Fonts self-hosted via `next/font`.

### Product surfaces
- **D10.** Landing hero typography-first. *(Amended by D31: signature living background may sit behind it under guardrails.)*
- **D11.** Customer portal carries no ads and no upsells.
- **D12.** Customer home is a task tracker; auto-refresh removed.
- **D13.** Contact privacy is server-side redaction; blur is presentation only.
- **D14.** No fake supply anywhere (Unsplash catalogue samples removed).
- **D15.** Pricing page renders only from `pricing.ts`.
- **D16.** Guide pages merged; `/for-tradespeople` 301s.
- **D17.** One professional component set (`components/professional/`); jobs as status tabs.
- **D18.** Admin is a queue cockpit; approval and verification queues merged. *(Extended by D36–D37: separate domain + RBAC.)*
- **D19.** Onboarding live preview timeboxed with pre-made fallback.
- **D20.** Review requests professional-triggered once; quiet hours 21:00–08:00.

### Platform
- **D21.** Mobile writes via web API bearer auth; push via Expo tokens.
- **D22.** Canonical error taxonomy consumed by web + both apps.
- **D23.** Rate limiting fail-closed on sensitive routes (launch gate).
- **D24.** FAC dark until its gate list is green; Stripe carries recurring.
- **D25.** KYC/ID docs auto-archive 90 days post-decision; signed URLs only.
- **D26.** Credit bundles expire at 12 months; unlimited tiers still write ledger rows.
- **D27.** Sentry example pages removed from production; no newsletter box.

## Part B — Round-2 decisions from Gregg's answers (16 July 2026)

### Commercial model
- **D28. No free tier — the Pioneer Programme instead.** Early adopters get a **3-month free trial** (not a discounted one): full access to their chosen tier's tools so they experience the operating value, with complete admin-side analytics visibility on cohort behaviour. Registration fee still applies (the commitment filter and onboarding-cost cover — challengeable, see Q17). Pioneer replaces the 50%-off intro for the launch cohort; the 50%-off-3-months offer becomes the *standing* post-Pioneer offer. Payment method collected during month 3 with the soft-landing sequence (T-14 and T-3 honesty messages). Cohort boundary: **first 200 professionals or 31 October 2026, whichever comes first** (Q16 to confirm the numbers). Economics modelled in [Money Map §13.6](../master/13-MONEY-MAP.md).
- **D29. Account tracks and tiers stay orthogonal — with a Registered premium.** The five tool tiers (Presence→Enterprise) price the *tools*; the three account tracks price the *trust position*: **Student Entrepreneur** (TTD $100 registration, 6 months free Presence — the volume/opportunity track, proof-of-status required) · **Small Business / unregistered** (TTD $200 registration — the core adult track, for both new starters and established informal businesses) · **Registered Business** (TTD $200 registration + **account premium of TTD $100/month at launch** — priced *above* unregistered for now, deliberately: registration signals an earning business, and the premium buys exclusive benefits: the Registered ✓ badge, **ads eligibility** ([14](14-ADS-PLATFORM.md)), multi-listing/offering capacity, and trust-forward search presentation). **Strategic intent on record:** once government subsidy or sponsor support lands, the premium inverts — registered becomes *cheaper* than unregistered to drive formalisation. Subsidy is pursued upside, never a pricing dependency. Full reasoning + numbers in [Money Map §13.5](../master/13-MONEY-MAP.md); exact premium figure is Q17.
- **D30. Registration is a service, not a subscription.** The done-for-you registration pipeline runs through the family-connected registration business as operating partner ([15](15-REGISTRATION-SERVICE.md)): intake mirrors the Companies Registry's actual requirements; completion auto-grants the Registered Business account with the **first month free** (account premium + tier). Bundles (registration + merch + tier time) remain the packaging layer.
- **D31. Merch demoted, not removed.** Out of primary navigation; lives via footer, the professional workspace (branding kit context — where the buying intent actually is), and bundle pages. Checkout flow unchanged.

### Design (Round 2 direction)
- **D32. Palette shifts to a neutral core.** Cyan is demoted from "the only interactive colour" to a *functional accent used sparingly* (focus, key confirmations, brand moments); the working surface becomes **deep navy + greys + cool grey + off-white**. The logo keeps its cyan. This is an *exploration mandate*, not a settled system — governed by the [Design R2 brief](02A-DESIGN-R2.md) with palette candidates and a decision date. Violet is **retired** (Q2 resolved as delegated).
- **D33. Typography refines lighter.** Display drops from ultra-black 900 toward a finer, more editorial presence (candidate: Satoshi 500–700 with tighter tracking, or a considered face change) — studied in the R2 brief, decided by the same date. "Fine-line" feel without sacrificing mobile legibility.
- **D34. The signature living background.** One deliberate wow: an animated, generative/3D background moment on app open and the landing hero — the brand statement that TradeLynq is built for the future. Strictly bounded by the guardrails in [02A §4](02A-DESIGN-R2.md): performance budgets hold, reduced-motion honoured, content never waits on it. This is the **single sanctioned exception** to "motion only communicates state."
- **D35. Dark mode at launch, system-following.** Default follows the OS setting (the "Apple dark mode" behaviour), manual System/Light/Dark toggle available, both themes held to identical contrast and polish standards. (Q4 answered.)

### Platform & launch shape
- **D36. Mobile apps launch with the platform — mobile-first doctrine.** Both apps target availability at public launch; store submission deadline **22 August** (Apple review buffer); mobile-first design review becomes a per-PR gate for web too (375px is the origin of every layout decision). Beta (22–23 July) includes EAS preview builds. (Q5, Q12 answered; roadmap re-sequenced in [11](11-EXECUTION-ROADMAP.md).)
- **D37. Admin moves to its own origin with RBAC.** Admin console at `admin.tradelynq.tech` (→ `.tt` later): **Owner (master admin)** — everything, including finance, pricing, role grants — and **Employee admin** roles with an explicit permission matrix (queue-scoped grants, no finance by default), built *before* hiring so onboarding staff is configuration, not construction. Spec in [06 §6.14](06-ADMIN-CONSOLE.md); schema in [09 §9.2](09-BACKEND-PLATFORM.md).
- **D38. Domain strategy.** Launch on **tradelynq.tech**; pursue **tradelynq.tt** through the TTNIC process in parallel; all links/OG/print assets built domain-relative so the migration is config + 301s, not a rewrite. Admin origin per D37. (Q6 answered.)
- **D39. Sponsored placements gated by density** — live only in categories with ≥10 organic active listings (Q3 resolved as delegated, per original recommendation).
- **D40. Reviews: distribution always, average at threshold, disputes formalised.** Storefronts show the full anonymous star distribution (5★…1★ counts) from the first review; the headline average still appears at 3+ approved reviews (volatility protection); professionals can **dispute negative reviews** — the team contacts the reviewer for substantiation; the review stands or is removed, and the flow is documented in [08 §8.10](08-FLOWS.md). Moderation stays light-touch beyond fraud/abuse (Gregg: "not too managed"). (Q11 answered.)
- **D41. WhatsApp Business API deferred** (delegated): wa.me deep links at launch; decision revisits in H1 with real volume data; when adopted, thread inbox lands Studio+ with conversation costs absorbed into tier margins under fair-use caps. (Q9 resolved.)
- **D42. Grandfathering: clean step-up** with T-7 honesty messaging; revisit only if churn spikes (delegated, Q13 resolved).
- **D43. Community feed is a designed-for future, not a launch feature.** The social layer (feed, follows, community interactions) is an H2 concept with a full concept spec ([16](16-COMMUNITY-FEED-CONCEPT.md)) — but its **analytics rails are built now** (D44) so every interaction type lands on ready instrumentation.
- **D44. The analytics doctrine governs all instrumentation.** New chapter [13](13-ANALYTICS-AND-INTELLIGENCE.md): every interaction on the platform is an analysable event; admin gets a **360° account view** (open any account → performance, interactions, timeline, analytics); dashboards, reading cadences, and processing pipelines are specified — including ad and future-feed analytics. Launch scope = event completeness + admin 360 essentials; full intelligence layer H1.
- **D45. Ads become a platform capability on a staged path:** admin-managed campaigns (launch, existing) → **self-serve submission for Registered Businesses** (H1: submit creative → review → serve through app/web inventory) → managed advertising as a service (H2). Spec in [14](14-ADS-PLATFORM.md), inventory and pricing in the Money Map.
- **D46. Money Map chapter added** ([master 13](../master/13-MONEY-MAP.md)): every inflow and outflow, unit economics, scenario P&L, and cost-benefit analyses for the major bets — numbers anchored to verifiable costs and stated assumptions, never arbitrary.
- **D47. Documentation depth mandate.** The team is thin through July/August; these documents are the workforce multiplier. Standing rule: every chapter deepens progressively — where a detail implies further detail, the further detail gets written. Expansion continues chapter by chapter (see Part C, Q22).

## Part B2 — Round-3 decisions from Gregg's answers (16 July 2026, night)

- **D48. Pioneer cohort finalised (Q16).** **Quantity-capped, category-allocated:** 180 professionals maximum, **at most 3 per child category** (~60 categories × 3 — breadth over depth, so no category launches empty while another hoards the trial), with a backstop close date of **7 January 2027**, whichever comes first. Gregg's range was 100–200 with 2–3 per category; 180/3 sits inside it and makes the per-category rule exact. Money Map §13.6 updated to the 180 cohort.
- **D49. Crossover pricing — the Registered advantage (Q17).** Gregg's structure, made precise: **Registered Business pays tier + TTD $100/month, flat and stable, forever.** **Unregistered (sole trader) pays the plain tier price for their first 6 paid months, then + TTD $150/month** — crossing *above* the Registered rate (Growth example: months 1–6 TTD $700 vs Registered $800; month 7+ TTD $850 vs $800). Informality gets progressively costlier; formality is the stable, cheaper long-run home — and the registration service is the bridge. Rules: Pioneer free months don't advance the crossover clock; the student track is unaffected until conversion to sole trader; copy frames this as the **Registered rate — locked lower, permanently** (never the word "surcharge"); pricing displays TTD always, with round-USD anchoring noted internally (~US$15 / ~US$22 at 6.80). Gregg voiced both 3 and 6 months — **6 chosen** (gentler on the core segment, and Pioneer converts would otherwise hit the higher rate instantly); flagged for confirmation (QC1). Full modelling: [Money Map §13.5](../master/13-MONEY-MAP.md).
- **D50. Registration partner terms set pragmatically (Q18, delegated).** Working defaults until the family sit-down adjusts them: partner professional fee **Track A TTD $200–300 / Track B TTD $600–900**; customer price **Track A TTD $450 + government fees itemised / Track B TTD $950 + government fees itemised**; SLA **10 / 15 business days** per track; **TradeLynq fronts government fees** (recovered in the itemised price — smoother customer experience, small working-capital float); re-filing on partner error at partner's cost, on customer-caused rejection at cost price; non-exclusive but preferred-partner with SLA guarantee. [15 §15.6](15-REGISTRATION-SERVICE.md) updated; the paid pipeline can now open once the partner nods at these numbers.
- **D51. Domain sequencing (Q19).** **tradelynq.tech is the V1 home; tradelynq.tt debuts with the V2 redesign** — if TTNIC completes before the V2 public surfaces ship, V2 launches on .tt with 301s from .tech; if not, V2 ships on .tech and the .tt cutover follows as pure config + redirects (everything is domain-relative by build rule). TTNIC acquisition is a standing to-do on both sides (Gregg + team).
- **D52. The Field production route (Q20).** Hybrid confirmed — and **Jordan (motion graphics) owns asset production**, using AI generative video tooling (Kling, Higgsfield, or similar) directed to the [02A §2A.4](02A-DESIGN-R2.md) concept and graded to brand tokens; engineering owns the lazy mount, parallax/theming layer, and guardrail instrumentation. Budget: tool subscriptions only (≈US$30–100 for the production month) — financially sound by construction. Two loop treatments land in the 28 July variants review (Q21 stands).
- **D53. The deepening program is approved in full (Q22).** All passes, in order: ① per-screen copy decks → ② API request/response examples per route → ③ admin permission matrix per action → ④ component prop-level docs → ⑤ analytics event dictionary to full property level — plus the process/animation/backend depth Gregg named. Purpose stated for the record: these documents will be handed to AI builders and AI-assisted developers, so every chapter must be executable without conversation. Subagent fleets are authorised whenever capacity allows.
- **Q10 closed:** the "partner agent" from the original bundle sketch *is* the family registration business; its terms are D50. Nothing else was hiding there.
- **D54 (17 July).** Content limits reconciled to the code: testimonial 20–600 characters, enquiry description 20–1,000. Chapters citing 2,000 are superseded; `details/AUTHORING-BRIEF.md` carries the canonical numbers. (Surfaced by the first detail-layer verification against live code — the reconciliation ledger lives in [docs/EXECUTION-ROADMAP.md §7](../EXECUTION-ROADMAP.md).)
- **D55 (17 July).** The detail layer executes **incrementally**: task definitions and status in `details/TASKS.md`, standing instructions in `details/AUTHORING-BRIEF.md` (both in-repo so any AI session or developer can run one increment without conversation context). Model policy per Gregg: Opus 4.8 for judgement-heavy files, Sonnet where sufficient. Fleets resume when the spend limit permits; single increments run meanwhile. `docs/EXECUTION-ROADMAP.md` is the consolidated team-facing map of the whole programme.

- **D56 (19 July).** R2 design direction confirmed by Gregg's own description ("more cohesive theme, slight colour liberties, thinner-lined font"): **Candidate A "Ink & Paper" + the T2 thinner display type** is the locked working direction; tokens and DESIGN.md build against it now. The `/dev/direction` variants page still gets built for final visual sign-off, but the default no longer waits on it. Logo keeps cyan; a wordmark-weight review (Jordan) is pulled forward to match the thinner type.
- **D57 (19 July).** Co-founder recommendations dispositioned per Gregg's go-ahead: **RP2 (response-time surface + auto-rest), RP3 (zero-result concierge — pre-launch), RP4 (book again), RP6 (payer confirmation groundwork) ACCEPTED** and woven into the Rebuild Playbook steps; **RP1 (guest enquiry + claim) accepted-for-definition** — experience-definer locks its definition after beta funnel data, before build (playbook S083 carries the conditional); **RP5 (phone-first sign-in) remains an evaluation** with beta data + OTP cost quote.
- **D58 (19 July).** The **Rebuild Playbook** (`docs/REBUILD-PLAYBOOK.md`) is the canonical build order for the full rebuild — S-numbered steps, the playbook file is its own tracker, specs override it on detail, and every future feature enters through the D→T→B→V pipeline. The First Shot kit's model routing (Opus = judgement, Sonnet = grounded) governs execution.

## Part C — Open items (small, all confirm-or-adjust)

**QC1.** Crossover month: **6 paid months** chosen (D49) — say the word if you want 3.
**QC2.** Pioneer numbers: **180 cap / 3 per category / 7 Jan 2027 backstop** (D48) — adjust if you want a different point in your 100–200 range.
**QC3.** Partner sit-down: bless or adjust the D50 defaults with the family business (15 minutes with [15 §15.6](15-REGISTRATION-SERVICE.md) open).
**Q21 (carried).** 28 July design-variants review — confirm you can look that week.
**Q15 (carried).** Subagent capacity follows the monthly spend limit; fleets resume automatically when it lifts (probe results tracked in session).

*Historical: Q1–Q14, Q16–Q20, Q22 all resolved into D28–D53. Q7 absorbed (org pricing manual until H1 data); Q8 confirmed as soft card collection.*

---

*Previous: [Execution Roadmap](11-EXECUTION-ROADMAP.md) · [README](00-README.md)*
