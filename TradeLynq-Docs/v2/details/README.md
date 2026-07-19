# The Detail Tier — Read Me First

**What this folder is:** the deepest layer of the V2 Build Plan — implementation-grade files written so an AI builder or developer can execute without asking questions. The chapters in `docs/v2/` say *what and why*; these files say *exactly what to type*.

| File family | Contains | Use when |
|---|---|---|
| `copy-*.md` (5: public, customer, professional, admin, mobile) | Every user-facing string, verbatim — headings, buttons, empty states, errors, push templates, store listings, canned admin reasons | Building ANY screen — never invent copy these decks already wrote |
| `api-*.md` (4: marketplace, operations, commerce-public, admin-cron) | Request/response JSON examples for every route, every error case, gate walkthroughs, webhook signing | Building or calling ANY endpoint |
| `admin-permissions.md` | The full RBAC matrix: every admin action → capability key → Owner/Employee → audit type | Building admin surfaces or the `admin_roles` layer |
| `analytics-events.md` | Every event to full property depth + funnels + the typed `events.ts` contract + PII rules | Instrumenting anything |
| `components-primitives.md` / `components-patterns.md` | Prop-level TypeScript contracts for the 24 primitives and 12 patterns | Building or using ANY component |
| `backend-processes.md` | Engine specs: billing/grace/Pioneer/crossover, dispatcher, scheduler, credits, webhooks, reconciliation, heartbeats, rate-limit fail-closed | Building anything that runs on the clock or touches money |
| `motion-implementation.md` | M1–M16 + the Field as implementable CSS/TS/Reanimated | Implementing any animation |

**For authors (adding/extending files):** [AUTHORING-BRIEF.md](AUTHORING-BRIEF.md) is law; [TASKS.md](TASKS.md) is the tracker and execution policy. **Precedence:** these files beat their chapters on detail; live code beats them on what *exists today* — gaps are recorded in each file's Flags section and triaged in [../../EXECUTION-ROADMAP.md](../../EXECUTION-ROADMAP.md) §7, never silently resolved.
