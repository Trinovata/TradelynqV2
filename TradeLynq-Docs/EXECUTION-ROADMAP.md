# TradeLynq — Execution Roadmap & Documentation Guide

**The one document to read first.** Everything about where TradeLynq is, where it's going, what documentation exists, what remains, and exactly how to execute the next increment — condensed from the full documentation programme of 16–17 July 2026. Upload this file, point people here, and nobody needs to guess which of the 50+ files matters to them.

*Maintained at `docs/EXECUTION-ROADMAP.md` · Last revision: 17 July 2026 · Owner: Gregg Mannette*

---

## 1. What TradeLynq is, in four sentences

TradeLynq (built by Trinovata) is a professional-services marketplace for Trinidad & Tobago: customers find and contact verified local professionals for free; professionals subscribe (five tiers, TTD $200–$3,500/month) for a digital storefront and the tools to run their business — enquiries, quotes, jobs, invoicing, CRM, AI assistance. Trust is the product: verified IDs, moderated reviews, and earned (never bought) search ranking. Revenue compounds across five streams — subscriptions, the crossover account model, advertising, the company-registration service, and merchandise — each feeding the others. **Public launch: 7 September 2026, web and both mobile apps together; beta 22–23 July.**

## 2. The documentation system (what exists, where, for whom)

| Layer | Location | What it is | Read it if you… |
|---|---|---|---|
| **The Master Document** | `docs/master/` (13 chapters + index) | The stakeholder book: business model, product, architecture, data, APIs, design, operations, team, roadmap, glossary, **Money Map** | …are an investor, new team member, or need the authoritative "what is this?" |
| **V2 Build Plan** | `docs/v2/` (17 chapters) | The execution blueprint: north star, design system (+R2 direction), page-by-page specs for public/customer/professional/admin/mobile, flow state machines, backend plan, quality gates, phased roadmap, decisions register, analytics doctrine, ads platform, registration service, community-feed concept | …are building anything, or deciding what gets built |
| **Detail layer** | `docs/v2/details/` (15 files, in progress) | The deepest tier: verbatim copy decks, API request/response examples, admin permission matrix, component prop APIs, full analytics dictionary, motion implementation, backend process specs | …are implementing (human or AI) and want exactly what to type |
| **Rebuild Playbook** | `docs/REBUILD-PLAYBOOK.md` | The S-numbered build script: empty repo → launched platform (dev + business tracks); its own tracker | …are executing the full rebuild |
| This file | `docs/EXECUTION-ROADMAP.md` | The map of all of it + the plan | …are anyone, first |

**Reading paths:** Developer day one → this file → `master/01` → `v2/01` → `v2/02` → your surface chapter → `details/`. Investor → `master/01–03, 11, 13`. Designer → `v2/01, 02, 02A, 03`. Ops → `master/09` → `v2/06`.

**Governing rules:** code beats documentation (fix the doc, not reality) · every capability labelled Live/Partial/Planned · all decisions live numbered in `v2/12-DECISIONS-AND-OPEN-QUESTIONS.md` (D1–D54) and material new ones are appended there in the same PR · Commonwealth English, `TTD $X,XXX`, "Customer"/"Professional" vocabulary, everywhere, always.

## 3. The decisions that shape everything (highlights of D1–D54)

- **Pioneer Programme (D28/D48):** first **180 professionals** (max **3 per child category** — breadth is the strategy), **3 months entirely free**, registration fee still applies (TTD $200; students $100), backstop 7 Jan 2027. No permanent free tier, ever.
- **Crossover pricing (D49):** Registered Business = tier + **TTD $100/mo flat forever** ("the Registered rate"). Unregistered = plain tier for 6 paid months, then tier + **TTD $150/mo** — informality gets costlier, formality is the stable cheaper home, and the registration service is the bridge. Government subsidy, when it lands, sharpens the inversion — it is pursued upside, never a dependency.
- **Design R2 (D29–D34):** neutral core (deep navy / greys / off-white), cyan demoted to sparing accent (logo keeps it), violet retired, finer typography, dark mode at launch (system-following + toggle) — candidates built, **Gregg decides 28 July**. One sanctioned wow: **"the Field"**, a generative living background on app-open and the landing hero (Jordan produces via AI video tools; strict performance guardrails).
- **Mobile-first, apps at launch (D36):** store submission 22 August; 375px is the design origin for everything.
- **Admin (D37):** own origin (`admin.tradelynq.tech`), Owner vs Employee-admin RBAC built before hiring; **Admin 360** — open any account, see performance, every interaction, and money on one screen.
- **Domains (D38/D51):** `.tech` is V1's home; **`tradelynq.tt` debuts with the V2 site** (TTNIC acquisition is a live to-do).
- **Trust mechanics (D39/D40):** sponsored placements only in categories with ≥10 organic listings; review star **distributions shown from the first review**, headline average at 3+; negative-review dispute loop (reviewer contacted → stands/removed/revised).
- **Money (D46):** every number lives in `master/13-MONEY-MAP.md` with its logic — infrastructure floor ≈ TTD $1,500/month, target TTD $50k MRR ≈ 105–110 paying professionals.

## 4. The game plan — stages, milestones, benchmarks

### Stage A — Detail layer ✅ **COMPLETE (19 July 2026)**
All **15 files authored** (five copy decks, four API packs, admin permissions, analytics dictionary, both component files, motion implementation, backend processes) + both verification passes run (lexicon: clean; consistency: one taxonomy-list fix) + flags triaged into §7. Tracker: [`docs/v2/details/TASKS.md`](v2/details/TASKS.md); folder guide: [`details/README.md`](v2/details/README.md). The tier now fully backs the [REBUILD-PLAYBOOK](REBUILD-PLAYBOOK.md) (S074's dependency cleared).

### Stage B — Beta *(22–30 July · the whole team)*
Beta data collection 22–23 July (50 testers, EAS preview builds included) → triage daily → analysis complete 30 July → findings become the launch punch list. **Benchmark:** every golden path exercised by real testers; punch list written; nothing new enters scope except fixes.

### Stage C — Design R2 decision *(23–28 July · Gregg + Zack)*
`/dev/direction` variants page (3 palettes × 3 type studies × 2 Field treatments) → **Gregg picks 28 July** → tokens locked same day. **Benchmark:** final token values merged; `v2/02` values updated; Field asset production starts (Jordan).

### Stage D — Build to launch *(23 July → 7 September · phases G1–G4 in [`v2/11-EXECUTION-ROADMAP.md`](v2/11-EXECUTION-ROADMAP.md))*

| Gate | Date | What must be true |
|---|---|---|
| **G1** Foundation | ~8 Aug | Tokens + 24 primitives migrated, both themes; CI guards on; mobile theme parity |
| **G2** Public surfaces | ~22 Aug | Landing/search/storefront/pricing rebuilt to spec; Lighthouse budgets green; SEO pass done |
| **3M** Mobile track | **22 Aug** | **Store submissions in** (Apple + Google); push end-to-end; golden paths polished |
| **G3** Workspaces | ~1 Sep | Professional dashboard action queue, customer portal, admin cockpit essentials + RBAC + Admin-360 slice; Pioneer mechanics live |
| **G4** Hardening | 1–7 Sep | Full regression, real-card billing test, load smoke, alerting live, 50 seeded professionals, rollback rehearsed |
| **LAUNCH** | **7 Sep** | Gregg's go/no-go on the morning checklist |

### Stage E — Post-launch horizons *(pointers, already specified)*
**H1 (Sep–Nov):** lifecycle messaging engine, professional analytics dashboards, ads self-serve for Registered Businesses, WhatsApp thread inbox decision, staging environment, DSAR/deletion, dark-mode long tail. **H2 (Dec–Mar):** worker/business consolidation phases 3–5, FAC local billing, registration service at scale, community-feed go/no-go. Details: `v2/11` + chapters 13–16.

## 5. How to execute an increment with AI (the recipe)

1. Open a fresh Claude session in the `Tradelynq` repo (Opus 4.8 or Sonnet per the TASKS model column — Sonnet is fine for copy decks and API packs; Opus for judgement-heavy files).
2. Prompt: *"Read `docs/v2/details/AUTHORING-BRIEF.md` fully, then execute task N from `docs/v2/details/TASKS.md`. Write only your assigned file, then update your status row in TASKS.md."*
3. Review the produced file's `## Flags` section — every code-vs-spec gap the author found. Move real decisions into `v2/12`; fix doc drift on the spot.
4. After five files: run verification pass V1. After all fifteen: run V2. Both are defined at the bottom of TASKS.md.
5. The same recipe pattern applies later to *build* increments: each `v2/11` phase item + its chapter's acceptance criteria is a self-contained AI task. The documentation was written for exactly this.

## 6. Open items needing humans (short list)

| Who | Item | By |
|---|---|---|
| Gregg | Review design variants + pick palette/type/Field (Q21) | **28 July** |
| Gregg | Confirm crossover month = 6 (QC1) and Pioneer 180/3-per-category (QC2) — defaults stand if unconfirmed | this week |
| Gregg + family business | Bless the registration-service working terms (QC3 — table in `v2/15` §15.6: Track A TTD $450, Track B TTD $950 + fees, 10/15-day SLAs) | before paid pipeline opens |
| Gregg | TTNIC application for tradelynq.tt (D51) | before V2 cutover |
| Gregg | Claude spend limit — raise/reset unblocks subagent fleets for Stage A + build phases | when possible |
| Team | Beta testers confirmed + test script run | 22 July |

## 7. Reconciliation log (code vs spec — from the first detail file, triaged)

The `copy-customer.md` author verified every string against the live code and flagged 16 gaps. The decisions:

- **D54 (decided 17 Jul):** content limits follow the **code**: testimonial 20–600 chars, enquiry description 20–1,000. Chapters citing 2,000 are superseded; the brief now carries the canonical numbers.
- **V2 build items confirmed** (specs stand, code catches up): customer cancel-request action; quote accept/decline embedded in enquiry detail (API exists); review photo upload; Appearance card in settings; role-grace copy in days; verification links point at `/settings/verify`.
- **Copy adoptions:** the softer moderation line ("published after a quick check by our team"); "Selfie" over "Biometric selfie"; "Customer" replaces residual "client"; the home-greeting emoji is removed (anti-slop covenant).
- **Recorded, no action:** KYC legacy `pending` status treated as `not_required` in copy; storage path phrasing corrected (`kyc/{userId}/…` inside the `kyc-documents` bucket); the 8 canned KYC rejection reasons in the deck are new standard copy for admins.

**From `copy-mobile.md` §16 (F1–F8, triaged 19 Jul):**
- **Build-blocking correction adopted:** the two apps use different deep-link schemes (`tradelynq` customer, `tradelynqbusiness` business — from each `app.json`); chapter 07's single-scheme shorthand is superseded; every business push/link targets `tradelynqbusiness://` (F1 — now normative in `details/motion-implementation.md` and the push spec).
- **V2 builds confirmed:** push registration not yet implemented (F2); `device_push_tokens`/`notification_preferences` are new schema (F3); no offline handling exists yet (F4); enquiry *detail* screens are new (lists only today, F7); notification-settings screen is new (F6).
- **Fix on sight:** shipped customer Home renders placeholder copy + a hardcoded featured card (F5) — replaced by the deck's §3.1 copy in the rebuild.
- **Self-corrected in the deck:** Apple keyword field over the 100-char cap; trimmed version provided (F8).

**From `copy-public.md` / `copy-professional.md` / `copy-admin.md`:** these decks carry their code-vs-spec findings **inline** as `(current)` / `(V2)` markers on individual strings rather than a flags section (their structured returns were lost to the spend-limit failure; the files survived complete). Treat every `(V2)`-marked string as a build item and every `(current)` as verified-against-code — no separate harvest needed; the markers travel with the copy.

Future detail files append their triaged flags here — this section is the living ledger of spec-vs-reality until V2 ships.

---

*Companion indexes: [Master Document](master/00-INDEX.md) · [V2 Build Plan](v2/00-README.md) · [Detail tasks](v2/details/TASKS.md) · [Decisions register](v2/12-DECISIONS-AND-OPEN-QUESTIONS.md)*
