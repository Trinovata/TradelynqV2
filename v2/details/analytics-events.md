# Analytics Events — The Full-Property Dictionary

*Every analytics event on the TradeLynq platform expanded to implementation depth: properties with types and examples, the exact trigger moment and code layer, consumers, and PII classification. Plus the funnel definitions with conversion windows and the TypeScript shape of `lib/analytics/events.ts`. This file is the contract: UI and API code emit only events defined here, with exactly these properties; [13-ANALYTICS-AND-INTELLIGENCE](../13-ANALYTICS-AND-INTELLIGENCE.md) is the doctrine, this is the dictionary. On any conflict about an event, this file wins.*

## 1. Conventions & envelope

- **Naming:** `domain_object_action`, snake_case, past tense for completed facts.
- **Emission layers:** `client` events go through the typed `track()` wrapper (web: `lib/analytics/`, apps: `packages/shared/analytics`); `server` events are emitted inside API routes/engines via `logActivity()` and are the only source for money/moderation/state-machine truth. An event marked **server** must never be trusted from a client.
- **Envelope (auto-attached to every event):** `platform` (`web|app_customer|app_business|admin`), `session_id` (uuid), `user_id` (uuid|null), `anonymous_id` (device uuid, pre-auth), `role` (`customer|professional|admin|null`), `subtype` (`student|sole_trader|registered|null`), `tier` (professional events), `ts` (ISO-8601 UTC). Identity stitches anonymous→user on login.
- **PII classes:** `none` (safe aggregate) · `pseudo` (ids linkable internally) · **`sensitive` — forbidden; no property in this dictionary may carry names, phone numbers, emails, addresses, document URLs, or free-text user content.** Description *lengths* are fine; description *text* is not.
- **Property table columns:** property | type | req | example | notes. Envelope properties are not repeated per event.

## 2. Acquisition & activation

**`visit_landed`** — client, first page-view of a session.
| property | type | req | example | notes |
|---|---|---|---|---|
| source | enum | ✓ | `organic` | `organic|direct|social|referral|ad|share` (derived from referrer/UTM) |
| utm_source / utm_medium / utm_campaign | string|null | — | `instagram` | raw UTMs, lowercase |
| landing_path | string | ✓ | `/professionals/plumber/arima` | path only, no query |
Consumers: acquisition dashboard, SEO attribution. PII: none.

**`signup_started`** — client, auth form submitted (before confirmation).
| method | enum | ✓ | `google` | `google|email` |
Consumers: activation funnel step 2. PII: none.

**`signup_completed`** — server, in `assign-role` success.
| method | enum | ✓ | `email` | |
| role | enum | ✓ | `professional` | user-facing role selected |
| subtype | enum|null | ✓ for professionals | `sole_trader` | `student|sole_trader|registered` |
Consumers: funnel, cohort builder. PII: pseudo (user_id in envelope).

**`onboarding_step_completed`** — client, on step advance.
| step | int 1–5 | ✓ | `3` | |
| ms_on_step | int | ✓ | `84200` | |
Consumers: step drop-off analysis, A/B live-preview experiment. PII: none.

**`onboarding_abandoned`** — server, derived by the lifecycle scheduler when a nudge enqueues (no client "abandon" signal is trustworthy).
| last_step | int | ✓ | `2` | |
| hours_since_start | int | ✓ | `24` | |

**`onboarding_completed`** — server, profile upserted `pending_review`.
| total_ms | int | ✓ | `489000` | localStorage start→publish |
| photos_added | int | ✓ | `4` | |
| seeded_reviews | int | ✓ | `2` | |

**`listing_submitted` / `listing_approved`** — server (submission; admin decision).
| hours_in_queue | int | ✓ (approved only) | `9` | SLA truth for the 24h promise |
Consumers: queue SLA board, activation funnel. PII: pseudo.

**`pioneer_enrolled`** — server, checkout success with cohort eligibility.
| cohort | int | ✓ | `1` | reserved for future cohorts; launch = 1 |
| category | string | ✓ | `plumber` | child-category slug — drives the 3-per-category fill board |
| position | int | ✓ | `117` | overall cohort position (1–180) |
Consumers: Pioneer fill dashboard, conversion cohort. PII: pseudo.

## 3. Discovery

**`search_performed`** — client, on submit or filter change (debounced — one event per settled query).
| q_len | int | ✓ | `9` | length only, never the query text for PII caution? — **exception:** `q` itself is carried, lowercase, truncated 60 chars; queries are product content, not personal data | 
| q | string | ✓ | `electrician` | see note above |
| category / parent / area | string|null | — | `arima` | slugs |
| rating_min | int|null | — | `4` | |
| availability | string[] | — | `["full_time"]` | |
| result_count | int | ✓ | `7` | |
| sort | enum | ✓ | `recommended` | |
Consumers: search health (zero-result rate uses this), category demand map. PII: none.

**`search_zero_results`** — client, result_count = 0 (companion event for the health board).
Same properties minus result_count. Consumers: supply-gap prioritisation.

**`suggestion_clicked`** — client, typeahead selection.
| kind | enum | ✓ | `professional` | `professional|category|area|recent` |
| position | int | ✓ | `2` | 1-based within its group |

**`category_viewed`** — client, category/SEO landing render.
| slug | string | ✓ | `beauty-hair` | |
| kind | enum | ✓ | `parent` | `parent|category_area` |

**`profile_viewed`** — client, storefront render settled.
| professional_id | uuid | ✓ | | pseudo |
| source | enum | ✓ | `search` | `search|landing|category|catalogue|share|direct|saved|recommendation|ad` |
| position | int|null | — | `3` | when from a ranked list |
Consumers: search→profile CTR, per-professional analytics page. PII: pseudo.

**`catalogue_post_viewed`** — client, PostModal open. `post_id` uuid, `source` enum (`feed|profile`).

**`share_clicked`** — client. `entity` enum (`profile|post|storefront_own`), `entity_id` uuid, `channel` enum (`whatsapp|facebook|x|linkedin|copy|native`).

**`save_toggled`** — client (optimistic, reconciled). `professional_id` uuid, `on` bool.

## 4. Connection & conversation

**`reveal_clicked`** — client, the gate moment. `professional_id` uuid.
**`reveal_completed`** — server, connection row created.
| professional_id | uuid | ✓ | | |
| connection_number | int | ✓ | `2` | 1,2,3… — the gate ladder position |
| kyc_state | enum | ✓ | `not_required` | at time of reveal |
**`kyc_prompted`** — server, gate returns KYC_REQUIRED.
**`kyc_submitted`** — server. `resubmission` bool.
**`kyc_decided`** — server (admin action). `outcome` enum (`verified|rejected`), `hours_in_queue` int, `reason_code` enum|null (canned-reason key, e.g. `blurry_document` — the key, never the free text).
**`enquiry_created`** — server, POST success.
| enquiry_id / professional_id | uuid | ✓ | | |
| category | string | ✓ | `plumber` | |
| contact_pref | enum | ✓ | `whatsapp` | |
| description_len | int | ✓ | `142` | qualifies MQE at ≥20 |
| source | enum | ✓ | `storefront` | `storefront|post|app` |
**`enquiry_viewed_by_pro`** — server, first professional open. **The MQE qualifier.**
| enquiry_id | uuid | ✓ | | |
| ms_since_created | int | ✓ | `5400000` | <48h qualifies |
**`enquiry_status_changed`** — server, every machine transition.
| enquiry_id | uuid | ✓ | | |
| from / to | enum | ✓ | `pending`→`accepted` | machine states only |
| by | enum | ✓ | `professional` | `customer|professional|system` |
| reason_code | string|null | — | `too_far` | canned decline key only |
**`whatsapp_clicked`** — client. `context` enum (`storefront|enquiry|quote|invoice|support|share_nudge`), `counterparty_id` uuid|null.

## 5. Commerce (professional operations) — all server

**`quote_sent`** `{quote_id, enquiry_id|null, total int TTD, item_count int}` · **`quote_viewed`** `{quote_id, ms_since_sent}` (token-page first open) · **`quote_responded`** `{quote_id, outcome: accepted|declined, ms_since_sent, reason_code|null}` · **`job_status_changed`** `{job_id, from, to, source: platform|whatsapp|phone|walk_in|referral|other, value int|null}` · **`invoice_sent`** `{invoice_id, job_id|null, total, item_count, vat bool}` · **`invoice_viewed`** `{invoice_id, ms_since_sent}` · **`invoice_paid`** `{invoice_id, total, ms_since_sent, reminder_count}` · **`crm_contact_viewed`** `{contact_id}` (client) · **`ai_tool_used`** `{tool: ai_reply|bio_draft|content, credits int, balance_after int}` · **`credits_purchased`** `{bundle: b100|b300|b1000, ttd int}`.
Consumers: revenue KPIs (single source with `lib/utils/kpi.ts`), quote win rate, credits margin board. PII: pseudo.

## 6. Revenue & lifecycle — all server, emitted by the engines ([backend-processes](backend-processes.md))

**`checkout_started`** `{tier, account_type, pioneer bool}` · **`subscription_started`** `{tier, entry: pioneer|intro|standard, payment: stripe|wipay|manual}` · **`subscription_tier_changed`** `{from, to, direction: up|down}` · **`payment_failed`** `{method, code, failure_count}` · **`payment_recovered`** `{day int}` (grace-ladder day) · **`subscription_cancelled`** `{tier, tenure_days, reason: nonpayment|voluntary|admin}` · **`pioneer_converted`** `{category, months_to_convert: 3}` · **`crossover_notice_sent`** `{type: T30|T7, paid_months}` · **`crossover_rate_applied`** `{tier}` · **`registration_lead_from_crossover`** `{notice_type}` · **`lifecycle_message_sent`** `{trigger, channel}` · **`lifecycle_message_clicked`** `{trigger, channel}` (link-wrapped where measurable).
Consumers: MRR + shadow-MRR, Pioneer conversion, **crossover retention** (the D49 churn watch), lifecycle performance. PII: pseudo.

## 7. Reviews & trust — all server

**`review_submitted`** `{review_id, professional_id, stars 1–5, linked_job bool, has_photo bool}` · **`review_moderated`** `{review_id, outcome: approved|featured|rejected, hours_in_queue, seeded bool}` · **`review_disputed`** `{review_id, stars}` · **`dispute_resolved`** `{dispute_id, kind: review|general, outcome: stands|removed|revised|resolved|closed, days int}` · **`verification_step_completed`** `{step: id|insurance|phone|fully_verified}`.
Consumers: review density, moderation SLA, dispute aging. PII: pseudo.

## 8. Ads (rails live now; volume from D45 stages)

**`ad_impression`** — client, 50%-visible-1s rule. `{campaign_id, zone, category|null, area|null}` · **`ad_click`** `{campaign_id, zone}` · **`ad_submitted`** — server, Stage 1. `{campaign_id, advertiser_business_id, zone, package_id}` · **`ad_review_decided`** — server. `{campaign_id, outcome: approved|rejected, reason_code|null}`.
Consumers: sell-through, eCPM by zone, advertiser renewal. PII: pseudo. *Targeting note restated: zone/category/area only — never user-level.*

## 9. Community (reserved — do not emit before the [16](../16-COMMUNITY-FEED-CONCEPT.md) go-gate)

**`post_created`** `{post_id, image_count, tags_count}` · **`post_viewed`** `{post_id, ms_visible, source: feed|profile}` · **`post_engaged`** `{post_id, kind: save|share|enquire}` · **`follow_toggled`** `{professional_id, on}` · **`comment_created`** `{post_id}` (v2 only) · **`content_reported`** `{entity, entity_id, reason_code}`.
Defined now so `lib/analytics/events.ts` types exist and the feed lands on ready rails.

## 10. Admin & system — all server

**`admin_action`** `{action_type (audit-log vocabulary), target_table, target_id, queue|null, ms_in_queue|null, capability_key}` — one event per audited mutation; `account_360_viewed` and `export_run` are action_types here.
**`cron_run`** `{job, ok bool, duration_ms, items_processed}` · **`notification_delivered`** `{event, channel, ok bool, provider_code|null}` · **`webhook_delivery`** `{config_id, event, attempt, ok, status_code|null}` · **`rate_limit_hit`** `{route_class, closed bool}` (sampled 1:10).

## 11. Funnels (ordered event lists + windows)

| Funnel | Steps | Window / rules |
|---|---|---|
| **Activation** | visit_landed → signup_completed(role=professional) → onboarding_completed → listing_approved → first enquiry_created targeting them → first subscription_started | 30d visit→signup; 14d signup→approved (the activation-rate metric); first-enquiry unbounded, reported as TTFE median |
| **Discovery→enquiry** | search_performed → profile_viewed(source=search) → reveal_completed OR enquiry_created | same session for CTR; 7d for enquiry attribution (last-touch) |
| **Upgrade** | dashboard tier-gate exposure (ai_tool_used denial or TIER_UPGRADE_REQUIRED render → tracked as `upgrade_prompt_shown{feature}` — *addendum event, client*) → checkout_started → subscription_tier_changed(up) | 14d |
| **Pioneer conversion** | pioneer_enrolled → (T-14/T-3 lifecycle_message_sent) → pioneer_converted OR subscription_cancelled | cohort-fixed; report weekly during months 3–4 |
| **Crossover retention** | crossover_notice_sent(T30) → [registration_lead_from_crossover → subtype change] OR crossover_rate_applied → survives 2 further invoice.paid | the D49 tripwire: survival −5pts vs baseline churn ⇒ pricing review |
| **Registration intake** | guide/page view (`category_viewed{kind:reg_guide}` — *addendum*) → intake started → paid → registration case completed → account upgraded | 60d; per-track |

## 12. `lib/analytics/events.ts` (the typed contract — mirrored in `packages/shared/analytics/events.ts`)

```ts
// Single source of event names + property types. UI imports ONLY from here.
export const EVENTS = {
  visit_landed: 'visit_landed',
  signup_started: 'signup_started',
  // … every name in this file, exactly once …
  rate_limit_hit: 'rate_limit_hit',
} as const
export type EventName = keyof typeof EVENTS

export interface EventProps {
  visit_landed: { source: TrafficSource; utm_source?: string; utm_medium?: string;
                  utm_campaign?: string; landing_path: string }
  search_performed: { q: string; category?: string; parent?: string; area?: string;
                      rating_min?: number; availability?: Availability[];
                      result_count: number; sort: SearchSort }
  enquiry_created: { enquiry_id: string; professional_id: string; category: string;
                     contact_pref: ContactPref; description_len: number; source: EnquirySource }
  pioneer_enrolled: { cohort: number; category: string; position: number }
  crossover_rate_applied: { tier: TierName }
  // … one entry per event; compile error on drift …
}

export function track<E extends EventName>(event: E, props: EventProps[E]): void
// web impl: PostHog capture + (server) logActivity fan-out; RN impl: PostHog RN + API relay
```

Server emissions use the same names/types through `logActivity(event, entityType, entityId, props)` — the wrapper validates against `EventProps` at compile time. **Adding an event = one PR touching this module + this file.**

## 13. PII audit summary

Every property above is `none` or `pseudo`. Free text appears nowhere except `search_performed.q` (product content, 60-char cap, no personal-data entry point) and canned `reason_code` *keys*. Document URLs, phone numbers, names, emails, addresses, review text, enquiry text: **absent by design** — verifiers reject any PR adding them. DSAR export includes the user's own event rows; retention 90d hot / archive per doctrine §13.8.

## Flags

- Two **addendum events** introduced here for funnel completeness (chapter 13 implied them): `upgrade_prompt_shown{feature}` (client) and a `reg_guide` kind on `category_viewed` — added to keep the upgrade and registration funnels measurable; fold into 13 §13.3 at next chapter revision.
- `search_performed.q` carries query text (60-char cap) — a deliberate exception to the no-free-text rule, documented in §3 and §13; if counsel objects, drop to `q_len` only (one-line change in the wrapper).
- The existing `lib/analytics/search.ts` (trackSearch/trackProfileClick/…) migrates into this module's names (`search_performed`, `profile_viewed`, `suggestion_clicked`, `enquiry_created` client mirror) — call-site rename pass required.
- `logActivity` currently writes ad-hoc event strings; a migration map (old→new names) is needed for dashboard continuity, or accept a clean break at V2 launch (recommended: clean break, old data queryable under old names).
