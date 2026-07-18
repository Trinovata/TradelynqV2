# TradeLynq — Master Documentation Folder

**This folder is self-contained and portable.** Zip it, upload it to GitHub, hand it to a developer, or feed it whole to an AI coding assistant — everything needed to understand and build TradeLynq to specification is inside. Nothing here is fluff; every file has a job.

**Start with [`EXECUTION-ROADMAP.md`](EXECUTION-ROADMAP.md)** — the one-document map of the entire programme: what TradeLynq is, every decision made, the staged game plan with dates and gates to the 7 September 2026 launch, and the recipe for executing work increments with AI.

## What's inside

| Folder / file | What it is | Files |
|---|---|---|
| `EXECUTION-ROADMAP.md` | **Read first.** The map + game plan + how to execute increments | 1 |
| `master/` | **The Master Document** — the stakeholder book: business model, market, product catalogue, users & journeys, architecture & data, API surface, design language, operations, team, roadmap, glossary, and the Money Map (every inflow/outflow with its logic) | 14 |
| `v2/` | **The V2 Build Plan** — the execution blueprint: north star & quality bar, design system + R2 direction, page-by-page specs (public site, customer portal, professional workspace, admin console), mobile apps, flow state machines, backend & platform plan, quality gates, phased roadmap, decisions register (D1–D55), analytics doctrine, ads platform, registration service, community-feed concept | 18 |
| `v2/details/` | **The detail layer** — the deepest tier, written for AI builders: complete copy decks (every string on every screen, all five surfaces — done), plus API example packs, admin permission matrix, component APIs, analytics dictionary, motion implementation, and backend process specs (task definitions + live status in `TASKS.md`; authoring rules in `AUTHORING-BRIEF.md`) | 7 (growing to 17) |
| `reference/` | Deep point-in-time references from the codebase: database schema, API details, architecture, business rules, features, operations handbook, and the original DESIGN.md | 7 |

## Ground rules for anyone using this folder

1. **Precedence:** the live codebase beats these documents on *what exists today*; these documents beat the codebase on *what V2 builds*. Inside this folder, `master/` and `v2/` beat `reference/` wherever they disagree (the reference files are older snapshots kept for their depth).
2. **Decisions are numbered** (D1–D55 in `v2/12-DECISIONS-AND-OPEN-QUESTIONS.md`). Challenge them by number; don't silently diverge. New material decisions get appended there.
3. **Language:** Commonwealth English · currency always `TTD $X,XXX` · the people on the platform are **Customers** and **Professionals** — never "gig workers", "service providers", "tradespeople", or "contractors".
4. **Definition of done** for any build task = the acceptance criteria in its owning chapter, plus the quality bar in `v2/01-NORTH-STAR.md`. Reviewers review against the spec, not taste.
5. **For AI-assisted building:** point the AI at this folder, have it read `EXECUTION-ROADMAP.md` → `v2/01` → `v2/02` → the relevant surface chapter → the matching `details/` files, then give it one bounded task from `v2/11-EXECUTION-ROADMAP.md` or `v2/details/TASKS.md` at a time.

*Assembled 17 July 2026 from the TradeLynq documentation programme. The living originals are in the `Tradelynq` repository under `docs/` — if this copy and the repo differ, the repo is current.*
