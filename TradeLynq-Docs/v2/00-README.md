# TradeLynq V2 Build Plan

**The execution blueprint for making TradeLynq a world-class product — web platform, mobile apps, and admin console — under the governing directive: *very clean, very minimal, efficient; less "AI-developed" feeling; when in doubt, remove.***

Authored 16 July 2026 · Lives at `docs/v2/` · Companion to [The Master Document](../master/00-INDEX.md) (`docs/master/`), which describes what TradeLynq *is*; this plan specifies what to *build next*, down to micro-animations, page states, and acceptance criteria.

**Who executes this:** AI coding agents, professional developers, and student developers — each chapter is written to be buildable without further context and reviewable against explicit acceptance criteria.

---

## Chapters

| # | Chapter | Contents |
|---|---|---|
| 1 | [North Star](01-NORTH-STAR.md) | The directive, what "minimal" means, the anti-slop covenant, experience principles, the measurable quality bar, how to execute |
| 2 | [Design System](02-DESIGN-SYSTEM.md) | Semantic tokens + full dark mode, typography, motion physics + the M1–M16 micro-animation catalogue, the closed component contract (24 primitives + 12 patterns) |
| 2A | [Design Direction R2](02A-DESIGN-R2.md) | The neutral shift (navy/grey/off-white, cyan demoted, finer type): palette & type candidates, the signature "living background" spec, decision date 28 July |
| 3 | [Public Website](03-SITE-PUBLIC.md) | Page-by-page: landing, search, storefronts (flagship), catalogue, SEO pages, pricing, marketing, merch, legal, public token pages, auth |
| 4 | [Customer Portal](04-SITE-CUSTOMER.md) | Task-tracker home, enquiries, quotes/invoices received, saved, KYC, settings |
| 5 | [Professional Workspace](05-SITE-PROFESSIONAL.md) | The unified supply-side experience: action-queue dashboard, live-preview onboarding, enquiries→quotes→jobs→invoices, CRM, growth & account surfaces; consolidation Phases 1–2 by spec |
| 6 | [Admin Console](06-ADMIN-CONSOLE.md) | The queue-driven operations cockpit: queue board, the shared queue pattern, all eight queues, directory, commercial, platform |
| 7 | [Mobile Apps](07-MOBILE-APPS.md) | Customer + business apps: push notifications, screen specs, the parity matrix, API-first rule |
| 8 | [Flows](08-FLOWS.md) | End-to-end state machines: contact gauntlet, enquiry, quote, job→invoice, KYC, activation, billing & grace, credits, upgrades, reviews & disputes, the lifecycle-messaging matrix |
| 9 | [Backend & Platform](09-BACKEND-PLATFORM.md) | Error taxonomy, consolidation data plan, payments, notification engine, mobile parity, security hardening, performance engineering, data protection, environments |
| 10 | [Quality Engineering](10-QUALITY-ENGINEERING.md) | Test pyramid, WCAG 2.1 AA verification, copy lint, performance budgets as CI gates, observability & alerting, the release ritual |
| 11 | [Execution Roadmap](11-EXECUTION-ROADMAP.md) | Phases 0–4 to the 7 September launch with gates and owners; post-launch horizons H1–H3; the dependency spine |
| 12 | [Decisions & Open Questions](12-DECISIONS-AND-OPEN-QUESTIONS.md) | Every decision made (D1–D47, challengeable by number), Gregg's Round-2 answers, and the live open questions |
| 13 | [Analytics & Intelligence](13-ANALYTICS-AND-INTELLIGENCE.md) | The data doctrine: event dictionary, admin 360° account view, metrics dictionary, dashboards, decision cadences, privacy lines |
| 14 | [Ads Platform](14-ADS-PLATFORM.md) | Inventory map, Registered-Business self-serve, creative standards, serving rules, the staged path to managed advertising |
| 15 | [Registration Service](15-REGISTRATION-SERVICE.md) | The formalisation pipeline: T&T registry intake, case state machine, partner interface, pricing logic, subsidy strategy |
| 16 | [Community Feed Concept](16-COMMUNITY-FEED-CONCEPT.md) | The H2 social layer: concept design, go/no-go criteria, and what gets built now so it lands on ready rails |
| 17 | [Infrastructure Blueprint](17-INFRASTRUCTURE-BLUEPRINT.md) | The foundation doctrine: stack verdict, hosting/data decisions, database laws + graduation thresholds, launch bulletproofing, the define-then-build process, and co-founder recommendations RP1–RP6 |

## How to use this plan

1. **Builders** read [01](01-NORTH-STAR.md) → [02](02-DESIGN-SYSTEM.md) → their surface chapter → [08](08-FLOWS.md) for cross-surface logic. Take tasks from [11](11-EXECUTION-ROADMAP.md); a task is done when its chapter's acceptance criteria are checked.
2. **Reviewers** review against the spec, not taste; the [anti-slop covenant](01-NORTH-STAR.md) and acceptance checklists are the rubric.
3. **Verdicts** on existing surfaces — Keep / Refine / Rebuild / New / Remove — are decisions, not suggestions.
4. **Deviation protocol:** discovering a better call mid-build is welcome — record it in [12 Part A](12-DECISIONS-AND-OPEN-QUESTIONS.md) and update the owning chapter *in the same PR*. Silent divergence is the only forbidden move.
5. **Gregg** works [12 Part B](12-DECISIONS-AND-OPEN-QUESTIONS.md) top to bottom — each question is self-contained with options and a recommendation.

## Fixed coordinates

Beta 22–23 July 2026 · beta analysis 30 July · **public launch 7 September 2026, mobile apps included (D36)** · pricing v3.1 (five tiers, `lib/constants/pricing.ts`) + Pioneer Programme (3 months free, launch cohort — D28) + Registered premium (D29) · roles in transition (Customer/Professional language; subtypes `student_entrepreneur` / `sole_trader` / `registered_business`) · design in R2 transition (neutral core, decision 28 July — [02A](02A-DESIGN-R2.md)) · admin on its own origin with owner/employee RBAC (D37) · Commonwealth English · `TTD $X,XXX` · WhatsApp-first · no code was changed by this plan — it is documentation for the work ahead.
