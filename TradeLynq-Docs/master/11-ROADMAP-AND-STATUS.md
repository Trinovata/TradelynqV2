# 11. Roadmap & Status

*A single, dated picture of where the platform is and where it goes next: what is live, what is partial, what is scheduled, and in what order — anchored to the real calendar (beta 22–23 July, launch 7 September 2026). The task-level execution detail lives in the [V2 Execution Roadmap](../v2/11-EXECUTION-ROADMAP.md); this chapter is the stakeholder view.*

---

## 11.1 Status snapshot (16 July 2026)

### Live and verified
Core marketplace loop (search, storefronts, contact gating, enquiries with accept/decline/complete, moderated reviews) · five-step onboarding with plan selection · Stripe subscription billing (checkout, portal, webhook) · quotes with public token responses · jobs pipeline with audit trail · invoicing (PDF, send, public links, recurring for Pro+) · client CRM with auto-sync · tool credits (atomic ledger, bundles) · enterprise webhooks (HMAC, auto-disable) · KYC and the verification ladder · youth review and registration-assistance pipelines · merch store with order fulfilment · ads system · Lynq chatbot · phone OTP · activity/audit logging · Sentry/PostHog/Vercel analytics · 5 Playwright golden paths + CI · both mobile apps' core flows against the shared backend.

### Partial (built, needs completion)
Dark mode (majority of components unstyled; semantic-token approach chosen) · dispute and insurance admin UIs (thin) · professional analytics page (logs exist, dashboard shallow) · AI assistant & content calendar (Pro tier promises; reply drafts live) · WhatsApp message log (schema live, thread UI planned) · booking reminder cron (verify scheduler wiring) · design-system remediation (partially executed).

### Scaffolded but inactive
FAC recurring billing (code present, gated on approval + signature verification) · RN bearer-token auth for store orders (guest path live).

### Approved plans not yet executed
Professional domain consolidation (5 phases; hard prerequisites include a staging environment and counsel sign-off) · account-type marketing layer (three-path signup, bundle page) · WhatsApp thread inbox · V2 visual overhaul (kicked off 16 July — the [V2 plan](../v2/00-README.md) is its blueprint).

## 11.2 The road to launch (16 July → 7 September)

**Phase L0 — Beta readiness (now → 22 July)**
The only goal: 50 testers can run the full loop without hitting anything embarrassing. Punch list: booking-reminder cron verified; rate limiting env vars present in production (fail-closed on auth/payments); error/empty/loading states on the golden paths; beta instrumentation (activity events + PostHog funnels) confirmed flowing; seeded supply for the categories testers will hit.

**Phase L1 — Beta analysis & fix (22 → 30 July)**
Run the beta; triage findings daily; 30 July analysis picks the launch punch list. Rule: fixes and V2 quick-wins only — no new feature scope enters here.

**Phase L2 — V2 core execution (late July → late August)**
The V2 overhaul's launch-critical slice ([Execution Roadmap](../v2/11-EXECUTION-ROADMAP.md) sequences it precisely): design-token foundation + component tightening → public surfaces (landing, search, storefront — the first impressions) → professional workspace unification at the *experience* level (consolidation Phases 1–2: language, shared components; DB migration explicitly deferred) → customer portal → admin cockpit essentials (unified queues + SLA counts) → performance budget enforcement.

**Phase L3 — Launch hardening (last week of August)**
Freeze features; e2e suite green including new specs from V2 acceptance criteria; load-test search and storefronts; verify billing end-to-end with real cards; alerting wired (payment failures, cron misses); rollback plan documented; content/SEO pass on programmatic pages.

**Launch — 7 September.** Category-density go-to-market as per [§3.7](03-MARKET-AND-BUSINESS-MODEL.md).

## 11.3 Post-launch horizons

**H1 (Sept → Nov 2026) — retention and evidence.** Review-request automation, lifecycle WhatsApp messaging, professional analytics dashboard (the upgrade driver), referral loop, WhatsApp thread inbox (per approved schema plan), disputes/insurance admin completion, dark mode completion, FAC application progress. Success metric: MQE trend and 90-day professional retention.

**H2 (Dec 2026 → Mar 2027) — consolidation and depth.** Professional domain consolidation Phases 3–5 (admin unification → DB migration → route migration, prerequisites permitting), Launch Bundle operations at scale, staff accounts for registered businesses, mobile app store releases with push notifications, managed advertising (Pro), booking calendar depth.

**H3 (2027) — platform.** Public API (OAuth2), possible customer-side payment facilitation (Stripe Connect groundwork already mandated), instant quotes, content-moderation AI at queue scale, Caribbean expansion evaluation. Each item enters only with a written plan in `docs/plans/`.

## 11.4 What we are deliberately not doing before launch

Recorded so scope debates end quickly: FAC integration completion · DB-level worker/business merge (Phases 4–5) · in-platform messaging · customer paid features · multi-language · white-label/multi-tenant · public API. Every one has a horizon slot; none is a launch dependency.

## 11.5 How to read progress from here

- **This chapter** is updated at every milestone (beta, analysis, launch) — treat its date stamp as its validity.
- **Task truth** lives in GitHub Projects; **plan truth** in `docs/plans/` and the [V2 roadmap](../v2/11-EXECUTION-ROADMAP.md); **decision truth** in [V2 Decisions & Open Questions](../v2/12-DECISIONS-AND-OPEN-QUESTIONS.md).
- If this chapter and code disagree, the code is right and this file gets fixed — that is the documentation contract of [§10.6](10-TEAM-AND-WAYS-OF-WORKING.md).

---

*Previous: [Team & Ways of Working](10-TEAM-AND-WAYS-OF-WORKING.md) · Next: [Glossary](12-GLOSSARY.md) · [Index](00-INDEX.md)*
