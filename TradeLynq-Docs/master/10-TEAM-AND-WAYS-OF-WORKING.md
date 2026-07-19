# 10. Team & Ways of Working

*Who builds TradeLynq, how the work is organised, the tooling stack, the engineering standards everyone commits to, and the AI-assisted development system that lets a part-time team of eight ship like a larger one. This is the onboarding chapter for new team members.*

---

## 10.1 The team

**Trinovata** is the parent company; **TradeLynq** is the product. Team formed April–June 2026; all members part-time.

| Person | Role | GitHub |
|---|---|---|
| **Gregg Mannette** | CEO — product, strategy | `greggalej-spec` |
| **Zack Narine** | Web development lead | `Vinylyst` |
| **Yash Ramlakhansingh** | Web development | `koyashie07` |
| **Zyden Warris** | Mobile development lead | `zydenwarris` |
| **Javed Ishmael** | Mobile development | `defnotjaved` |
| **Jordan Hamlett** | Digital media coordinator | `notjordd` |
| **Sameer Enightoola** | Strategic marketing | `sameerenightoola` |
| **Jermaine Moore** | Finance / operations | `JermaineMoore` |

**Squads:** Web (Zack lead, Yash) owns the `Tradelynq` repo; Mobile (Zyden lead, Javed) owns `Tradelynq-App`. Both share one Supabase backend and are deliberately not siloed — anyone can cross-contribute. Zack/Yash review web PRs; Zyden/Javed review mobile PRs. Gregg is remote (studies abroad since mid-June); async-first collaboration is the norm.

## 10.2 Tooling

| Need | Tool |
|---|---|
| Communication | **Discord** |
| Code, tasks, reviews | **GitHub Free Organisation + GitHub Projects** |
| Hosting | Vercel (web) · EAS Build (mobile) |
| Email | Microsoft for Startups Founders Hub application (fallback: Zoho Mail) |
| AI development | Claude (individual subscriptions), deeply integrated into the repo (see §10.5) |

## 10.3 Repositories

| Repo | Contents |
|---|---|
| **`Tradelynq`** | Web platform, admin console, API layer, database migrations, email templates, e2e tests, documentation (including this book at `docs/master/` and the build plan at `docs/v2/`) |
| **`Tradelynq-App`** | Expo monorepo: `apps/customer`, `apps/business`, `packages/shared`, marketing assets |

## 10.4 Engineering standards (the non-negotiables)

From `CLAUDE.md`, enforced in review:

1. `npm run typecheck` and `npm run lint` pass with zero errors/warnings; `npm run build` for production-impacting changes.
2. **No migration without RLS** — enable + force + at least one explicit policy.
3. New API routes: zod validation + auth guard **before** any database access.
4. Service-role key never client-side; never read/write `.env` or secrets from tooling.
5. Currency renders as `TTD $X,XXX` via `formatTTD()` — never bare numbers, never USD.
6. Copy says "professionals" (never gig workers / service providers / contractors / tradespeople); user-facing language is Customer/Professional; Commonwealth English (colour, organisation, enquiry).
7. `category_id` only; `trade_category` is deprecated.
8. No hardcoded hex — Tailwind tokens; read `DESIGN.md` before any visual decision.
9. Loading, empty, and error states exist for every new piece of UI.
10. WhatsApp CTAs preserved wherever customers or professionals need support.
11. The standing promo (50% off 3 months, TTD $200 registration) changes only by deliberate decision.

**Definition of done** additionally requires: states designed (not just happy path), analytics events wired where specified, and docs touched when behaviour changes (the "documentation lags build by three months" failure this book fixes must not recur — see §10.6).

## 10.5 The AI-assisted development system

The repo is instrumented so AI agents work like informed teammates rather than context-free code generators:

- **`CLAUDE.md`** — the standing brief: stack, rules, load order, review checklist.
- **Skills** (`.claude/skills/`) — task-scoped context packs: `tradelynq` (baseline), `tradelynq-cofounder` (strategy decisions), `tradelynq-frontend` / `-backend` / `-analytics` / `-qa` (execution specialists). The rule: load the smallest useful context first.
- **Design guard:** `DESIGN.md` must be read before visual work; QA mode flags violations.
- **Update channels:** fast (prompts/skills — minutes), medium (evals/hooks/docs — days), slow (schema/payments/roles — weeks) — with a feedback loop that promotes recurring corrections into skills after eval.
- **Generated references:** `npm run handbook:generate` rebuilds the operations snapshot (routes, tiers, namespaces) from source so documentation of record can be mechanically refreshed.

This system is a genuine asset: it is why a part-time team maintains ~80 pages, ~80 API routes, ~30 tables, two mobile apps, and an admin console at production standards.

## 10.6 Documentation system (and this book's place in it)

| Layer | Location | Cadence |
|---|---|---|
| **The Master Document** (this book) | `docs/master/` | Living — update with every strategic or structural change |
| **V2 Build Plan** | `docs/v2/` | Living through the V2 programme |
| Working references | `docs/*.md` (architecture, database, api, features, business-rules) | Refresh after subsystem changes; generated handbook monthly |
| Plans & decisions | `docs/plans/YYYY-MM-DD-*.md` | One per initiative; archived when superseded |
| Repo rules | `CLAUDE.md`, `DESIGN.md`, `TODOS.md` | Fast channel |

**The ritual that keeps this honest:** every PR that changes behaviour states which documentation it touched (or explicitly "none needed"); the release process includes a docs pass (`document-release` skill exists for exactly this).

## 10.7 Key dates

| Date | Milestone |
|---|---|
| 2 May / 6 June 2026 | First and second team meetings |
| 22 June 2026 | Operations ramp-up |
| **22–23 July 2026** | Beta testing data collection (50 testers target) |
| 30 July 2026 | Beta analysis complete |
| **7 September 2026** | Public launch |

## 10.8 Onboarding checklist (new team member, first week)

1. Read this book in order: chapters 1 → 5 for everyone; 6 → 8 for engineers; 9 for anyone touching operations.
2. Clone the repo(s); `npm install`; copy `.env.example`; run `npm run dev`; click through the golden paths (search → storefront → enquiry; onboarding; admin queues).
3. Read `CLAUDE.md` and `DESIGN.md` end to end — they are short and they are law.
4. Read the [V2 Build Plan README](../v2/00-README.md) to know where the product is heading and pick up a scoped task from the [Execution Roadmap](../v2/11-EXECUTION-ROADMAP.md).
5. First PR: something small with a state (loading/empty/error) — the review will teach the standards faster than any document.

---

*Previous: [Operations](09-OPERATIONS.md) · Next: [Roadmap & Status](11-ROADMAP-AND-STATUS.md) · [Index](00-INDEX.md)*
