# 10. Quality Engineering — Testing, Accessibility, Performance, Observability

*How V2's quality bar becomes enforceable machinery rather than intention: the test pyramid, the accessibility standard, the performance budgets as CI gates, observability and alerting, and the release ritual. Every acceptance criterion elsewhere in this plan ultimately lands here as a check something runs automatically.*

---

## 10.1 Test strategy (the pyramid, concretely)

**Unit (Vitest — new):** target `lib/` first (highest logic density): pricing/intro math, `formatTTD`, KPI computations, access-helper decisions, error-taxonomy mapping, credit-cost table, state-machine guards (pure functions extracted for testability), lifecycle-matrix scheduling logic. Coverage goal: 70% on `lib/` (not repo-wide vanity).

**Integration (route tests):** each API domain gets guard tests (every route × wrong-role/unauthenticated/tier-locked → exact error code) + state-machine tests (illegal transitions 409) + gate tests (connection gate at 0/1/2/verified; legal gate; caps) — run against a seeded test database.

**E2E (Playwright — extend the 5 golden paths to 12):** ① search → storefront → reveal gauntlet → enquiry ② professional onboarding → publish → (stubbed) checkout ③ admin approval → listing live ④ enquiry accept → quote → token-page accept → job → invoice → token-page view ⑤ review submit → moderate → rating updates ⑥ KYC submit → approve ⑦ subscription upgrade + tier-gate flip ⑧ credits spend → insufficient path ⑨ merch order → admin fulfil ⑩ dispute open → resolve ⑪ dark-mode smoke of ①③④ ⑫ mobile-viewport (375px) smoke of ①④. Specs import `lib/routes.ts` (existing convention).

**Mobile:** Maestro smoke — customer (search→enquire), business (push-open→accept enquiry) per release build.

**Visual regression:** Playwright screenshots of the 24 primitives (`/dev/kit`) + 6 key pages, both themes, diffed in CI — the anti-slop covenant's mechanical enforcement.

## 10.2 Accessibility standard (WCAG 2.1 AA, verified not asserted)

- **Automated:** axe-core in Playwright on every e2e page visit — zero serious/critical violations gate.
- **Manual per surface before its phase closes:** keyboard-only walkthrough (all actions reachable, focus visible, no traps, logical order); screen-reader pass (VoiceOver/TalkBack) of the golden paths; zoom 200% usable.
- **Systemic rules already in the design system, restated as checks:** contrast ≥ 4.5:1 (accent-ink not raw cyan for text); touch targets ≥ 44px; `prefers-reduced-motion` variant for every catalogue motion; forms labelled + `aria-describedby` errors; status morphs announced (`aria-live=polite`); skip-to-content in both shells; icon-only buttons labelled.
- **Ownership:** each surface chapter's acceptance list includes its a11y items; the audit skill report (P0–P3) runs once per phase.

## 10.3 Copy & localisation quality

Automated lexicon lint (CI grep set): banned terms (gig worker, service provider, tradespeople, contractor, inquiry, color/organization/recognize in UI strings, "seamless", "unlock the power") · currency regex (no bare `$` without TTD in UI strings) · placeholder detection (`lorem`, `TODO copy`). Human rule: every EmptyState/error string in a PR is reviewed as copy, not filler.

## 10.4 Performance budgets as CI gates

| Gate | Budget | Tool |
|---|---|---|
| First-load JS (public pages) | ≤ 200KB (landing ≤ 90KB) | next-bundle-analyzer diff on PR — fails on +10% |
| LCP / INP / CLS | 2.5s / 200ms / 0.1 on landing, search, storefront, pricing, token page | Lighthouse CI (throttled mid-Android profile), PR comment + fail under threshold −20% regressions |
| Image weight | storefront page total ≤ 1MB first viewport | Lighthouse budget file |
| API latency | p95 < 500ms search, < 300ms dashboards (RPC aggregates) | Sentry performance + a k6 smoke on staging before launch |
| Fonts | self-hosted, zero CLS from swap | Lighthouse font-display audit |

Real-user truth: Vercel Speed Insights + Sentry web vitals reviewed weekly (the retro input), segmented mobile/desktop — lab numbers never accepted alone.

## 10.5 CI/CD pipeline (target shape)

PR: lint → typecheck → unit → route tests → build → bundle-diff → axe/e2e (Playwright, staged DB) → visual diff → lexicon lint → `npm audit`. Main: deploy staging → e2e against staging → manual promote to production (Vercel) → post-deploy canary (§10.6). Release ritual additions: migration down-script present for destructive changes · handbook regen · docs-touched statement in PR template · CHANGELOG entry.

## 10.6 Observability & alerting (from dashboards to pages-someone)

- **Sentry:** release-tagged; alert rules: error-rate spike (>5× baseline 10min), any payment-route error, cron function exception. Route to Discord webhook (the team's channel) — part-time team, so alerts must be few and real.
- **Cron heartbeats:** every job writes last-run; diagnostics red + Discord alert when > 1.5× schedule missed.
- **Business alarms:** failed-payment count > 0 daily digest; queue SLA breach (oldest item > threshold) hourly during business hours; webhook auto-disable events.
- **Uptime:** external monitor on `/api/health` + landing (1min), alert on 2 consecutive fails.
- **SLOs (measured, published on admin analytics):** search availability 99.5% p95<500ms · storefronts 99% LCP<2.5s · payment webhooks 99.9% · notification delivery ≥95%.

## 10.7 Quality debt register (known, scheduled)

Design-remediation leftovers auto-resolve via primitive migration ([02 §2.7](02-DESIGN-SYSTEM.md)) — verified by the banned-utility grep · dark-mode completion verified per surface phase · `EnquiryModal` deprecated `trade_category` prop cleanup (TODOS) rides the ProfessionalCard unification PR · `service_areas` GIN index migration before the professionals index page ships · booking-reminder cron wiring verified in the launch-hardening phase with a live-fire test booking.

---

*Previous: [Backend & Platform](09-BACKEND-PLATFORM.md) · Next: [Execution Roadmap](11-EXECUTION-ROADMAP.md) · [README](00-README.md)*
