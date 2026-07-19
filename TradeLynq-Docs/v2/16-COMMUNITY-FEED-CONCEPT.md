# 16. Community Feed — Concept Specification (H2)

*Gregg's floated direction (D43): a community/social layer — "like a social media for TradeLynq" — where every interaction is analysable. This chapter is a **concept spec, not a launch commitment**: it defines what the feed would be, why it must wait for H2, the go/no-go criteria, and — critically — what gets built **now** (analytics rails, content model hooks) so that when the feed lands, it lands on ready foundations instead of forcing a re-architecture. Scoping a future feature this precisely is how we avoid both premature building and future rework.*

---

## 16.1 What it is (and is not)

**It is:** a professional showcase feed — the catalogue evolved into a living stream. Professionals post work (photos, before/afters, project stories); customers browse, save, follow professionals, and enquire straight from posts. Think *portfolio-first* — closer to a trades-and-services Instagram than a chat forum.

**It is not:** open social. No general status updates, no customer posting (v1), no DMs (WhatsApp remains the conversation layer — a competing in-app chat would fight the platform's core behavioural bet), no algorithmic rabbit holes. The feed exists to generate **enquiries and review-worthy work visibility**, and every design choice is judged against that.

**Why it's strategically attractive:** it deepens the moat (§Master 2.6) — a professional whose audience lives on TradeLynq can't churn to a directory; it creates habitual customer return between hiring moments; it multiplies ad inventory (feed zone, [14 §14.2](14-ADS-PLATFORM.md)); and it generates the richest analytics surface on the platform.

**Why it must wait (H2):** a feed with thin supply is a ghost town that *damages* trust — it needs a critical mass of active posters; moderation load scales super-linearly and the part-time ops team must first prove queue health on the marketplace core; and launch scope (D3/D36) is already full with mobile-at-launch.

## 16.2 Go/no-go criteria (measured, not vibes)

Build begins only when **all** hold for 60 consecutive days post-launch: ≥150 active professionals · ≥40% of active professionals posted to the catalogue at least once in the trailing 30 days (organic posting appetite exists) · median moderation queue SLA green (ops headroom) · customer 30-day return rate ≥20% (an audience worth feeding). Reviewed monthly in the analytics ritual ([13 §13.7](13-ANALYTICS-AND-INTELLIGENCE.md)); the decision is a dated entry in [12](12-DECISIONS-AND-OPEN-QUESTIONS.md).

## 16.3 Concept design (so everyone shares one picture)

- **Feed surface:** mobile-first vertical feed (customer app tab + web `/feed`); cards = post image(s), professional identity chip (name, badge, rating), caption, category/area tags; actions: save, share (WhatsApp-first), **Enquire** (the conversion CTA on every post), follow.
- **Follow model:** customers follow professionals (one-way). Feed ranking: followed-first, then quality-weighted discovery (recency × engagement × professional trust score — *never* pay-to-rank; ads are separate labelled units).
- **Posting:** professionals only (v1), from the existing catalogue composer (multi-image, caption, tags) — the feed is a *view* over an upgraded `catalogue_posts`, not a new content silo. Tier logic: posting free at all tiers (supply is the product); *insights* on posts (reach, saves, enquiries-from-post) are Growth+.
- **Comments:** v1 ships **without** public comments (moderation cost, low enquiry value). "Ask about this work" routes to enquiry/WhatsApp. Comments reconsidered in v2 with reactive moderation + report tooling.
- **Moderation:** pre-approval stays for new posters' first 3 posts, then post-with-audit (trusted-poster model); report flow on every post; content policy extends the existing listing standards.

## 16.4 What we build NOW (the forward investment — small, deliberate)

1. **Analytics rails** ([13 §13.3](13-ANALYTICS-AND-INTELLIGENCE.md)): the reserved event set (`post_created/viewed/engaged`, `follow_toggled`, `comment_created`, `content_reported`) exists in the dictionary and type definitions from day one — zero-cost now, no retrofit later.
2. **Content model headroom:** `catalogue_posts` gains nothing yet, but its V2 touchpoints (composer, grid, PostModal) are built knowing they become feed primitives — no structural decisions that would preclude follows/ranking (e.g. posts keep clean professional attribution and timestamps, saves already counted).
3. **`follows` table sketch** documented (customer_id, professional_id, created_at, unique pair) — *not migrated* until go.
4. **Trust-score groundwork:** the ranking inputs (verification level, review quality, response rate) are all already first-class analytics — the feed ranker becomes a consumer, not a new system.

## 16.5 Risks stated plainly

Ghost-town risk (mitigated by the go-gate) · moderation burn (mitigated by no-comments v1 + trusted-poster model + AI-assist flagging by then) · scope seduction (this chapter is the fence: nothing feed-shaped enters launch scope) · identity drift — TradeLynq must stay "hire with confidence", not "scroll for fun"; the Enquire-on-every-post rule keeps the feed subordinated to the marketplace.

---

*Previous: [Registration Service](15-REGISTRATION-SERVICE.md) · [README](00-README.md)*
