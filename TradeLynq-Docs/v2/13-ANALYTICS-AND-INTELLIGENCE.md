# 13. Analytics & Intelligence — The Data Doctrine

*Gregg's mandate (D44): analytics on everything — every interaction between every person, on every surface, readable from the admin side down to a single account. This chapter is the doctrine: what gets captured, how it's structured, where it flows, who reads it in what shape and on what cadence, how it becomes decisions, and the privacy lines it never crosses. It is written so the same rails serve today's marketplace, the H1 ads platform ([14](14-ADS-PLATFORM.md)), and the H2 community feed ([16](16-COMMUNITY-FEED-CONCEPT.md)) without re-instrumentation.*

---

## 13.1 Doctrine (five laws)

1. **Every interaction is an event.** If two parties or a party and the platform touch, an event lands in the stream — named from the dictionary (§13.3), never ad hoc.
2. **One spine, many readers.** `user_activity_log` (Postgres) is the spine of record; PostHog is the product-analytics reader; Vercel/Sentry read performance and errors. Dashboards derive; they never own data.
3. **Counted once, defined once.** Every metric has exactly one definition in the metrics dictionary (§13.5). "Active professional" means one thing everywhere, forever, or the change is versioned.
4. **Analytics are for action.** Every dashboard panel is owned by a decision cadence (§13.7). A number nobody acts on gets removed — minimalism applies to data surfaces too.
5. **Measured ≠ surveilled.** Aggregate freely, inspect individually only with cause, never expose one user's behaviour to another beyond what the product already shows (§13.8).

## 13.2 Architecture

```
clients (web · customer app · business app · admin)
   │  track() wrapper — one module per platform (lib/analytics/, packages/shared/analytics)
   ▼
API routes / server actions ──► logActivity() ──► user_activity_log  (spine: append-only, JSONB metadata)
   │                                                     │
   ├──► PostHog (product events, funnels, retention)     ├──► nightly rollups → analytics_daily_* tables
   ├──► Vercel Analytics (web vitals)                    ├──► admin dashboards (RPC aggregates, live-ish)
   └──► Sentry (errors, perf traces)                     └──► CSV/API export (owner-gated)
```

- **Client rule:** UI code never calls PostHog/logActivity directly — only the typed `track(event, props)` wrapper, which validates against the dictionary types at compile time and fans out. Server-truth events (payments, moderation, state machines) are logged **server-side only** (clients lie; servers don't).
- **Rollups:** a nightly cron materialises `analytics_daily_accounts`, `analytics_daily_platform`, `analytics_daily_categories` (counts, sums, medians per day) so the admin 360 and dashboards read indexed aggregates, not raw scans. Raw spine partitioned monthly; hot 90 days, archived after (D25-adjacent retention).
- **Identity:** events carry `user_id` (when authed), `anonymous_id` (device), `session_id`; identity-stitch on login. Role + subtype + tier snapshotted onto professional events (so cohorts survive later tier changes).

## 13.3 Event dictionary (launch superset — the contract)

Naming: `domain_object_action`, snake_case, past tense for completed facts. Properties listed are required; all events auto-carry `{platform, session_id, role, ts}`.

**Acquisition & activation:** `visit_landed{source,utm}` · `signup_started{method}` · `signup_completed{method,role,subtype}` · `onboarding_step_completed{step,ms}` · `onboarding_abandoned{last_step}` · `onboarding_completed{total_ms}` · `listing_submitted` · `listing_approved{hours_in_queue}` · `pioneer_enrolled{cohort}`.
**Discovery:** `search_performed{q,category,area,filters,result_count}` · `search_zero_results{q,filters}` · `suggestion_clicked{type,position}` · `category_viewed{slug}` · `profile_viewed{professional_id,source,position}` · `catalogue_post_viewed{id}` · `share_clicked{entity,channel}` · `save_toggled{professional_id,on}`.
**Connection & conversation:** `reveal_clicked` · `reveal_completed{connection_number}` · `kyc_prompted` · `kyc_submitted` · `kyc_decided{outcome}` · `enquiry_created{category,contact_pref,description_len}` · `enquiry_viewed_by_pro{ms_since_created}` ← *the MQE qualifier* · `enquiry_status_changed{from,to,reason?}` · `whatsapp_clicked{context}`.
**Commerce (professional ops):** `quote_sent{total,items}` · `quote_viewed{ms_since_sent}` · `quote_responded{outcome}` · `job_status_changed{from,to,source}` · `invoice_sent{total}` · `invoice_viewed` · `invoice_paid{ms_since_sent,total}` · `crm_contact_viewed` · `ai_tool_used{tool,credits}` · `credits_purchased{bundle,ttd}`.
**Revenue & lifecycle:** `checkout_started{tier,account_type}` · `subscription_started{tier,intro|pioneer}` · `subscription_tier_changed{from,to}` · `payment_failed{method,code}` · `payment_recovered{day}` · `subscription_cancelled{tenure_days,tier}` · `lifecycle_message_sent{trigger,channel}` · `lifecycle_message_clicked{trigger}`.
**Reviews & trust:** `review_submitted{stars,linked_job}` · `review_moderated{outcome,hours_in_queue}` · `review_disputed{stars}` · `dispute_resolved{outcome,days}` · `verification_step_completed{step}`.
**Ads (ready now, used at D45 stages):** `ad_impression{campaign,zone}` · `ad_click{campaign,zone}` · `ad_submitted{advertiser}` · `ad_review_decided{outcome}`.
**Community (reserved, H2 — see [16 §16.5](16-COMMUNITY-FEED-CONCEPT.md)):** `post_created` · `post_viewed{ms_visible}` · `post_engaged{kind}` · `follow_toggled` · `comment_created` · `content_reported{reason}`.
**Admin/system:** `admin_action{action_type,target,queue,ms_in_queue}` · `cron_run{job,ok,ms}` · `notification_delivered{channel,ok}`.

**Governance:** the dictionary lives as typed constants (`lib/analytics/events.ts` + mirrored in `packages/shared`); adding an event = PR touching that file + this chapter (Q22 pass ⑤ expands every event to full property tables).

## 13.4 The Admin 360 — open any account, see everything

The concrete build behind "if I check one person's account I automatically see their performance and every interaction." Lives at `admin.tradelynq.tech` → account page, one screen, five zones:

1. **Header:** identity, role/subtype/tier chips, account + listing status, verification ladder position, Pioneer cohort tag, created date, last seen (mono).
2. **Performance strip** (professional accounts): 8 StatCards over selectable range (30/90/365d) — profile views · search appearances · enquiries received · response rate & median response time · quote acceptance % · jobs completed · invoiced TTD (mono) · review average + count. Customer accounts: enquiries sent, response-received rate, reviews written, reveals used/KYC state.
3. **Interaction ledger:** the unified Timeline — every event from §13.3 touching this account, newest first, filter chips by domain (discovery/enquiry/commerce/billing/trust/admin), each row expandable to full metadata JSON. This is the "every interaction with individuals" view — searchable, exportable (owner-gated).
4. **Relationships:** who this account interacts with — top counterparties (customers ↔ professionals) with counts and last activity; each links to *their* 360. (Aggregate counts; message *content* is never here — §13.8.)
5. **Money:** payments, subscription history, credits ledger, grace-schedule position, ads spend (when live) — mono columns, reconciliation-linked.

Access: Employee admins see zones 1–4 within their queue grants; **zone 5 and exports are Owner/Finance-role only** ([06 §6.14](06-ADMIN-CONSOLE.md)). Every 360 view is itself audit-logged (`admin_action{account_360_viewed}`).

## 13.5 Metrics dictionary (headline set — one definition each)

**MQE** (North Star): enquiries with description ≥ 20 chars AND `enquiry_viewed_by_pro` within 48h, monthly. · **Activation rate:** signup→`listing_approved` within 14 days. · **TTFE:** median days signup→first `enquiry_created` targeting them. · **Response rate:** enquiries viewed <48h ÷ received. · **Quote win rate:** accepted ÷ responded. · **Review density:** approved reviews ÷ active professionals. · **Active professional:** active listing AND (session OR enquiry-view) in trailing 30d. · **MRR:** sum of active subscription monthly TTD (Pioneer cohort counted at TTD $0 with shadow-MRR tracked separately — honesty in both directions). · **Churn:** cancelled ÷ (active at period start), monthly, excluding Pioneer non-conversions which get their own **Pioneer conversion rate** (trial→paid). · **Net revenue:** gross − gateway fees (per-method rates in [Money Map §13.3](../master/13-MONEY-MAP.md)). · **Search health:** zero-result rate; search→profile CTR. · **Queue SLA:** oldest-item hours per queue vs promise. · **Ad metrics:** impressions, CTR, advertiser renewal rate (from D45 stage 1). Full dictionary grows in place; definitions change only with a dated entry.

## 13.6 Dashboards (who reads what)

- **Owner (Gregg) — weekly:** North-star page: MQE trend, activation funnel (visit→signup→onboarded→approved→first enquiry→first payment), MRR + shadow-MRR + Pioneer conversion, churn, category fill heat, cash position feed from Money Map actuals.
- **Ops (admin console, daily):** queue SLAs, failed payments, notification delivery, zero-result searches, moderation throughput, dispute aging.
- **Growth (Jordan/Sameer, weekly):** acquisition sources/UTM, landing→signup conversion, SEO page traffic→enquiry attribution, share/referral loops, lifecycle message performance, ad inventory sell-through (H1).
- **Professionals (their own analytics page, Growth+):** their slice only — views, appearances, enquiry sources, response time, review trend ([05 §5.9](05-SITE-PROFESSIONAL.md)). *The upgrade driver: Presence sees profile views only + teaser.*
- **Engineering (continuous):** web vitals, error rates, API p95s, cron health ([10 §10.6](10-QUALITY-ENGINEERING.md)).

## 13.7 From numbers to decisions (the processing ritual)

Weekly 30-minute analytics review (Discord, async-friendly): ① North-star page read against targets ([Master §2.3](../master/02-VISION-AND-STRATEGY.md)) → ② every red metric gets one hypothesis + one owner + one experiment or fix → ③ decisions land in [12](12-DECISIONS-AND-OPEN-QUESTIONS.md) or GitHub issues — a number never just gets "noted". Monthly: cohort read (activation/retention by signup week, Pioneer cohort separately), category-level supply/demand balance → seeding priorities. The February audit's A/B backlog (live preview, review-request automation, share-CTA, etc.) executes through this ritual, one experiment at a time (part-time team = max 2 concurrent).

## 13.8 Privacy lines (the doctrine's conscience)

Aggregate analytics are unrestricted internally; **individual-level inspection requires cause** (support ticket, dispute, fraud signal) and is itself logged. WhatsApp *content* is never analytics (only click events); enquiry descriptions appear in the 360 as product data, not in exports by default. No cross-user exposure beyond product surfaces (a professional never sees *who* viewed them, only counts). T&T DPA posture: activity log retention 90d hot/archive; DSAR export includes the user's own event history; the tracking wrapper honours a future consent flag (D-ready, off until counsel requires it). Ads targeting (H1+) uses only category/area/context — never behavioural profiles of individual customers.

## 13.9 Launch scope vs H1 (honest slicing)

**Launch:** event dictionary implemented (all §13.3 non-community events firing) · nightly rollups · Admin 360 zones 1–3 + 5-lite (payments list) · ops dashboard essentials (queue SLAs, failed payments) · professional analytics page (existing, data-verified) · weekly ritual running on PostHog + rollups. **H1:** full Owner north-star page, Growth attribution views, relationships zone, exports, cohort tooling, experiment framework formalised. **H2:** ads + feed analytics activate on the already-laid rails; warehouse graduation (BigQuery/ClickHouse) only if rollups strain — not before.

**Acceptance (launch):** every dictionary event verified firing with correct properties in a staging E2E sweep · 360 loads <1s on a seeded 10k-event account · zero UI code imports PostHog directly (lint) · metric parity check: MQE computed from spine = MQE shown in PostHog ±2%.

---

*Previous: [Decisions](12-DECISIONS-AND-OPEN-QUESTIONS.md) · Next: [Ads Platform](14-ADS-PLATFORM.md) · [README](00-README.md)*
