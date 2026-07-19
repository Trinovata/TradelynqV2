# 11. Execution Roadmap — Phases, Dates, Owners, Dependencies

*The sequenced plan that turns chapters 01–10 into shipped product, anchored to the real calendar: **beta 22–23 July · beta analysis 30 July · public launch 7 September 2026**. Team capacity is honest: part-time — Zack + Yash (web), Zyden + Javed (mobile), Gregg (product/decisions, remote), with AI-assisted development multiplying throughput. Every phase lists its gate: the checks that must be green before the next phase starts.*

**Scope law for the launch window:** V2's launch slice is *visual/system quality + trust surfaces + operational readiness + **the mobile apps (D36)***. Deep structural work (DB consolidation Phases 4–5, FAC, staff accounts) is explicitly post-launch. When time pressure hits, cut scope by whole phase-items, never by skipping acceptance criteria.

> **Round-2 revision (16 July, evening — D28–D47):** mobile apps moved INTO the launch slice with store submission by **22 August**; design tokens await the **R2 direction decision on 28 July** ([02A](02A-DESIGN-R2.md)); admin gains its separate origin + owner/employee RBAC; the Pioneer Programme replaces the intro offer for the launch cohort; the registration guide page and Pioneer mechanics join Phase 2–3 scope. Team reality check: Zack/Yash/Zyden/Javed are **substantially less available through July–August** — execution leans hard on AI-assisted development with Gregg reviewing; phase items below are sequenced so a single builder-plus-Claude stream can clear them, with team members picking up bounded items as availability allows.

---

## Phase 0 — Beta readiness *(16 → 22 July · ~1 week)*

Goal: 50 testers complete the loop without embarrassment. **No V2 visual work yet** — stability only.

| # | Item | Owner | Ref |
|---|---|---|---|
| 0.1 | Booking-reminder cron live-fire verification (test booking → both reminders) | Web | [10 §10.7](10-QUALITY-ENGINEERING.md) |
| 0.2 | Production env audit: Upstash vars present; fail-closed patch on auth/payment limiters (small, surgical) | Web | [09 §9.6](09-BACKEND-PLATFORM.md) |
| 0.3 | Golden-path state sweep: loading/empty/error present on search, storefront, enquiry, onboarding, dashboards (fix gaps only) | Web ×2 | — |
| 0.4 | Beta instrumentation check: activity events + PostHog funnels firing (activation, discovery, enquiry) | Web | [08 §8.6](08-FLOWS.md) |
| 0.5 | Seed supply for beta categories (profiles complete, 2+ seeded reviews) | Gregg + Ops | [Master §3.7](../master/03-MARKET-AND-BUSINESS-MODEL.md) |
| 0.6 | Beta test script + feedback capture form + Discord triage channel | Gregg/Jordan | — |
| 0.7 | RN apps: beta build via EAS preview for tester subset (business app priority) | Mobile | [07](07-MOBILE-APPS.md) |

**Gate G0:** 12 existing+critical e2e paths green · health/cron dashboards clean · test accounts for every role prepared.

## Phase 1 — Foundation: tokens, primitives, motion *(23 July → 8 August · ~2.5 weeks, overlaps beta)*

The design-system engine room ([02](02-DESIGN-SYSTEM.md)). Web team splits: Zack on tokens/primitives, Yash on patterns; mobile mirrors the theme module.

1.0 **R2 direction sprint (23–28 July):** build `/dev/direction` variants page (palettes A/B/C × type T1/T2/T3 + two Field treatments) → Gregg decides 28 July → final token values locked ([02A §2A.5](02A-DESIGN-R2.md)). Until then 1.1+ builds against R2-Baseline (Candidate A) values. → 1.1 Semantic token layer + Tailwind mapping + `.dark` set + `next/font` self-hosting → 1.2 `lib/motion.ts` catalogue constants → 1.3 primitive migration wave 1 (Button, Input, Card, Badge, Modal/Sheet, Skeleton, EmptyState, Toast) with call-site adoption → 1.4 wave 2 (Table, Tabs, Select/Combobox, FileUpload, ConfirmDialog, remaining) → 1.5 `/dev/kit` gallery both themes + visual-regression baseline → 1.6 CI guards on (banned-utility grep, bundle diff, axe, lexicon lint) → 1.7 ProfessionalCard + ReviewCard + StatCard + document components unified → 1.8 mobile `packages/shared/theme` parity (R2 values) → 1.9 **Signature Field prototype** (route (c) hybrid per Q20): asset generation + lazy mount + guardrail instrumentation, behind a flag.

**Gate G1:** zero literal hex/banned utilities in `components/` · kit renders 24 primitives × 2 themes · visual baseline recorded · beta analysis (30 July) findings triaged into Phases 2–4 backlogs.

## Phase 2 — Public surfaces: the first impressions *(4 → 22 August · ~2.5 weeks, overlaps P1 tail)*

[03](03-SITE-PUBLIC.md) executed in traffic order. Dependencies: G1 primitives.

2.1 Landing rebuild (hero, categories, proof, CTA band) **+ Field integration behind its guardrails** → 2.2 Search refine + mobile filter Sheet + zero-state honesty → 2.3 **Storefront rebuild** (flagship: identity header, action rail/sticky bar, server-side reveal redaction check, review **distribution display (D40)**, SEO/OG) → 2.4 Pricing rebuild (account-type selector incl. **Registered premium line + Pioneer Programme banner**, constants-driven) → 2.5 For-Professionals rebuild (three paths) + guides merge + trust page + **registration DIY guide page live** ([15 §15.1](15-REGISTRATION-SERVICE.md) — paid path waits on Q18) → 2.6 Token pages to document-grade (shared components) → 2.7 Catalogue refine (Unsplash samples removed) → 2.8 SEO pass (sitemaps, JSON-LD, canonicals, Search Console verified — also a consolidation prerequisite) → 2.9 Auth pages refine + subtype selection step → 2.10 **Pioneer mechanics**: cohort flag, enrolment event, 3-month trial billing schedule, month-2.5 card collection sequence ([08 §8.7](08-FLOWS.md)).

**Gate G2:** Lighthouse budgets green on landing/search/storefront/pricing · axe clean · dark mode verified on all Phase-2 pages · funnel analytics live end-to-end.

## Phase 3 — Workspaces: professional, customer, admin essentials *(18 August → 1 September · ~2 weeks, overlaps P2 tail)*

The authenticated redesigns, launch-critical slices only. Web pair + Gregg on copy/decisions.

3.1 Professional shell (sidebar/tabs) + **dashboard action queue** ([05 §5.1](05-SITE-PROFESSIONAL.md)) → 3.2 Onboarding split-screen live preview (the activation differentiator — timeboxed: if at risk by 25 Aug, ship step-splitting + polish, defer live preview to H1; decision pre-made here) → 3.3 Enquiries/quotes/jobs/invoices refined to spec (consolidated components both stacks) → 3.4 Customer home rebuild + enquiry detail + review flow (**incl. negative-review dispute path, D40**) → 3.5 KYC flow refine → 3.6 **Admin queue board + queue pattern** on the four launch-critical queues (approvals-unified, verification-unified, KYC, reviews) **+ admin origin split (`admin.tradelynq.tech`) + owner/employee RBAC ([06 §6.14](06-ADMIN-CONSOLE.md)) + Admin-360 launch slice ([13 §13.9](13-ANALYTICS-AND-INTELLIGENCE.md))** → 3.7 Subscription/credits pages refine → 3.8 Consolidation Phase 1 copy audit (zero user-facing "worker") + `/professionals/[slug]` canonical → 3.9 **Event-dictionary completion sweep** (all §13.3 non-community events firing, staging-verified).

**Phase 3M — Mobile launch track (28 July → 22 August, parallel · Mobile squad + Claude):** 3M.1 theme parity + primitives in `packages/shared` (post-R2 values) → 3M.2 push notifications end-to-end (`device_push_tokens`, fan-out in the notify module, deep links) → 3M.3 bearer-auth API client + business-rules parity ([09 §9.4](09-BACKEND-PLATFORM.md)) → 3M.4 customer app golden path polish (search→storefront→enquire→respond) → 3M.5 business app golden path polish (push→enquiry→accept→quote→invoice) + authenticated Pro Shop → 3M.6 the Field on app-open (shared asset, guardrails) → 3M.7 store assets (listings, screenshots, privacy labels) → **3M.8 submissions 22 August** (Apple + Google), review-buffer to launch; Maestro smokes green. *Fallback pre-decided: if store review jeopardises 7 Sept, web launches on time and apps release the moment approval lands — launch comms written to cover both.*

**Gate G3:** e2e suite (all 12) green · admin can clear each queue ≤ 2min/item in a timed dry run · dark mode + a11y verified on workspaces · no route regressions (route-contract tests).

## Phase 4 — Launch hardening *(1 → 7 September · the final week)*

Feature freeze. 4.1 Full regression (e2e + visual + Maestro smokes) · 4.2 real-card billing verification end-to-end incl. grace-state simulation · 4.3 load smoke (k6: search + storefront at 20× expected launch RPS) · 4.4 alerting live (Sentry rules, cron heartbeats, uptime, Discord routing) + on-call rota for launch week · 4.5 content pass (SEO copy, legal versions, empty-state copy read-through) · 4.6 supply check: 50 seeded professionals across 8 categories with reviews · 4.7 rollback rehearsal (Vercel instant + latest migration down-script) · 4.8 launch comms assets (Jordan/Sameer) staged.

**Gate G-LAUNCH (7 September):** all above green + Gregg go/no-go on the morning checklist.

## Post-launch horizons

**H1 (Sept → Nov): retention & evidence.** Lifecycle messaging engine (`scheduled_messages` + dispatcher) → professional analytics dashboard (upgrade driver) → review-request automation → referral loop page → onboarding live-preview (if deferred) → WhatsApp thread inbox (approved schema plan) → disputes/insurance admin completion → dark-mode long tail → DSAR export + account deletion → **staging environment** (unblocks consolidation) → RN store submissions (push live). Exit metric: MQE trending up, activation > 60%, response rate > 70%.

**H2 (Dec → Mar): consolidation & depth.** Consolidation Phases 3–4–5 in order with their hard prerequisites (staging rehearsal, rollback script, counsel sign-off, GSC 4-week baseline — no shortcuts) → FAC integration behind its gate list → Launch Bundle ops at scale → staff accounts → booking calendar depth → managed advertising pilot.

**H3 (2027+): platform.** Public API (OAuth2) → payment facilitation evaluation (Stripe Connect groundwork pays off) → instant quotes → moderation AI at scale → Caribbean expansion study. Each enters only via a written plan in `docs/plans/`.

## Dependency spine (what blocks what)

```
Tokens (1.1) ─→ Primitives (1.3/1.4) ─→ every surface phase
ProfessionalCard unification (1.7) ─→ storefront (2.3), search (2.2), consolidation copy (3.8)
Search Console verified (2.8) ─→ consolidation Phase 5 (H2)
Staging env (H1) ─→ consolidation Phase 4, FAC rehearsal
Error taxonomy (09 §9.1, lands with 3.3) ─→ RN parity work (H1)
Action-queue API (3.1) ─→ business-app dashboard (H1 store build)
```

## Standing rituals through all phases

Weekly: retro on real-user vitals + funnel numbers (15 min, Discord) · queue-SLA review. Per-PR: docs-touched statement, acceptance-criteria checklist from the owning chapter, decisions appended to [12](12-DECISIONS-AND-OPEN-QUESTIONS.md). Per-phase: gate review is a meeting with the checklist, not a feeling.

---

*Previous: [Quality Engineering](10-QUALITY-ENGINEERING.md) · Next: [Decisions & Open Questions](12-DECISIONS-AND-OPEN-QUESTIONS.md) · [README](00-README.md)*
