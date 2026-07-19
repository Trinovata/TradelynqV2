# Authoring Brief — V2 Detail Layer

*The standing instructions for writing any file in `docs/v2/details/`. This brief is self-contained: an AI session or developer with no other context reads this, then the task definition in [TASKS.md](TASKS.md), and produces a correct file. Follow it exactly.*

## What the detail layer is

The deepest documentation tier of the TradeLynq V2 Build Plan — copy decks, API example packs, permission matrices, component APIs, the analytics dictionary, motion implementation, and backend process specs — written so an AI builder or AI-assisted developer can implement without any conversation. The chapters in `docs/v2/` say *what and why*; the detail layer says *exactly what to type*.

## Required reading (in order, before writing anything)

1. This brief, fully.
2. `docs/v2/01-NORTH-STAR.md` — the quality bar and the anti-slop covenant.
3. Your task's assigned source chapters (listed in [TASKS.md](TASKS.md)).
4. The current code where your task says to verify — code is truth for what EXISTS; the chapters are truth for what V2 BUILDS. Document both sides of any gap you find, in your file's flags section.

## Canonical facts (these override anything older you encounter)

- **Pricing:** 5 tiers — Presence TTD $200 / Growth $700 / Studio $1,300 / Pro $2,100 / Enterprise $3,500+ monthly (`lib/constants/pricing.ts` is source of truth). **Crossover account model:** Registered Business = tier + TTD $100/month flat forever; unregistered sole trader = plain tier for 6 paid months, then tier + TTD $150/month. **Pioneer Programme:** first 180 professionals (max 3 per child category, backstop 7 Jan 2027) get 3 months entirely free; registration fee (TTD $200; students TTD $100) still applies. Credit bundles: TTD $150 = 100 · $400 = 300 · $1,000 = 1,000.
- **Design is in R2 transition** (`docs/v2/02A-DESIGN-R2.md`): neutral navy/grey/off-white core, cyan demoted to sparing accent, violet retired, finer type. Write everything palette-agnostic via **semantic token names** (`--accent`, `--foreground`, `bg-card`, …) — never literal colours or hex.
- **Mobile apps launch with the platform** (7 Sept 2026). **Admin** lives on its own origin (`admin.tradelynq.tech`) with Owner vs Employee-admin RBAC (`docs/v2/06-ADMIN-CONSOLE.md` §6.13).
- **Reviews:** star distribution shown from the first approved review; headline average at 3+ approved; a negative-review dispute loop exists (professional disputes → reviewer contacted → stands/removed/revised).
- **Status→colour law (fixed):** pending = amber · active/accepted = accent · completed/verified/paid = emerald · declined/cancelled/overdue = red · draft/neutral/converted = slate.
- **Error taxonomy** (`docs/v2/09-BACKEND-PLATFORM.md` §9.1) — the only codes: UNAUTHENTICATED, FORBIDDEN_ROLE, TIER_UPGRADE_REQUIRED, LEGAL_ACCEPTANCE_REQUIRED, KYC_REQUIRED, INVALID_INPUT, NOT_FOUND, CONFLICT_STATE, DUPLICATE, RATE_LIMITED, INSUFFICIENT_CREDITS, PAYMENT_REQUIRED, INTERNAL.
- **Motion:** reference catalogue IDs M1–M16 from `docs/v2/02-DESIGN-SYSTEM.md` §2.4 only.
- **Content limits (reconciled 17 July 2026, D54):** testimonial 20–600 chars; enquiry description 20–1,000 chars (the code's limits are canonical; chapters citing 2,000 are superseded).

## Writing standards (non-negotiable)

- Commonwealth English: colour, organisation, enquiry, recognise, catalogue. Currency **always** `TTD $X,XXX`.
- "Customer" and "Professional" in all user-facing copy; technical role names (`homeowner`, `worker`, `business`) only when naming database/permission constructs, marked as technical.
- **Never:** "gig worker", "service provider", "tradespeople", "contractor", "seamless", "unlock the power", emoji in UI copy, placeholder text (lorem / TODO / TBD).
- Every fact grounded in a chapter or the code. Where you specify something new, it must be consistent with the chapters; flag any contradiction rather than silently resolving it.

## Format

- One `#` title; italic 2–4 sentence summary; numbered `##` sections so items are addressable.
- Tables for enumerable specs; fenced code blocks for JSON/TypeScript examples.
- End the file with a `## Flags` section listing every code-vs-chapter gap or uncertainty you found (empty section if none).
- Exhaustive within scope; target 400–900 lines; zero padding.
- Cross-reference chapters with relative links (`../03-SITE-PUBLIC.md`) and sibling detail files by name.

## Hard constraints

- Write **only** your one assigned file under `docs/v2/details/`. Never modify source code, config, migrations, or any other file. Never read `.env*` or secrets.
- If your file already exists from an interrupted run, read it, then completely rewrite it.
- When done, update your row in [TASKS.md](TASKS.md) (status + date) — the one exception to the only-your-file rule.
