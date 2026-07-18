# 2. Vision & Strategy

*This chapter states what TradeLynq is trying to become, the principles that govern product decisions, the strategic bets already made (with their rationale), and the moat the platform is building. It is the chapter to read before making any roadmap or scope decision.*

---

## 2.1 Mission

**Make hiring a professional in Trinidad & Tobago as trustworthy as a personal recommendation — and give every professional, from a student doing nails after class to a registered contracting firm, a storefront and operating tools that make them look and run like a real business.**

## 2.2 Vision (3–5 years)

TradeLynq becomes the default answer to "who do you know that does…?" across T&T, and the operating system on which its professionals run their businesses:

- **For customers:** the first place you look, because every listing is verified, reviewed, and reachable on WhatsApp in one tap.
- **For professionals:** the platform that runs your business day — enquiries in, quotes out, jobs tracked, invoices paid, repeat clients remembered, and an AI assistant doing the writing — so the subscription pays for itself in saved hours before counting new clients.
- **For the country:** a formalisation engine. The Student Entrepreneur → Small Business → Registered Business ladder, plus the Business Launch Bundle, actively moves informal workers into the formal economy — a story that matters to banks, ministries, and partners.

Geographic expansion (wider Caribbean) is a deliberate *later*: the near-term strategy is depth in T&T, not breadth.

## 2.3 North Star metric

**Monthly Qualified Enquiries (MQE)** — enquiries with a real description (20+ characters) that the professional views within 48 hours.

MQE was chosen (February 2026 audit) because it measures both sides at once: demand health (customers find someone worth contacting) and supply health (professionals are active and responsive). It sits upstream of revenue — professionals pay because enquiries arrive — and downstream of everything else the team builds.

Supporting metrics and six-month targets:

| Metric | Target |
|---|---|
| Time to first enquiry (median, from professional signup) | < 14 days |
| Enquiry response rate (viewed < 48h) | > 70% |
| Review density (approved reviews per active professional) | > 3.0 |
| Professional activation rate (signup → listed) | > 60% |
| Monthly recurring revenue | TTD $50,000 |
| Customer return rate (2+ enquiries in 90 days) | > 25% |
| Search-to-profile click rate | > 15% |

## 2.4 Product principles

These govern every build and design decision. When principles conflict, the earlier one wins.

1. **Trust before growth.** Never ship a feature that makes the platform easier to game before shipping the control that prevents it. Reviews are moderated before display. Verification is admin-reviewed. Sponsored placement is capped and labelled.
2. **The professional's success is the product.** Features are judged by whether a professional earns more or works less. A beautiful dashboard that doesn't produce enquiries is decoration.
3. **WhatsApp is the nervous system.** Every notification, CTA, and support path offers WhatsApp first. Email is the record; WhatsApp is the conversation.
4. **Earned visibility.** Ranking rewards verified reviews and responsiveness. Payment buys tools and secondary boosts, never the top of organic results.
5. **Very clean, very minimal, efficient** *(the V2 directive, 16 July 2026)*. More professional, more personal, less "AI-developed" feeling. Typography and whitespace do the work; when in doubt, remove. Performance budgets are design constraints.
6. **Local to the bone.** TTD $X,XXX always. Commonwealth English always. T&T areas, T&T categories, T&T payment rails. "Professionals", never "gig workers" or "service providers".
7. **One professional, many shapes.** Student entrepreneurs, sole traders, and registered businesses are subtypes of one Professional concept — not separate products. The consolidation plan exists to make the code match this principle.
8. **Server-enforced everything.** Every business rule (gates, caps, tiers, moderation) is enforced in API routes and RLS, never only in the UI.

## 2.5 Strategic bets already made

| Bet | Decision | Rationale |
|---|---|---|
| **Subscription over commission** | Professionals pay flat monthly tiers; TradeLynq takes no cut of jobs | Commission requires payment interception, which fights WhatsApp-native behaviour; subscriptions are predictable revenue and honest incentives |
| **Moderated trust over open platform** | Admin approves listings, reviews, verifications before display | Slower, human-cost heavy — but trust is the product; one fake-review scandal at launch would be fatal |
| **Three professional subtypes** | `student_entrepreneur`, `sole_trader`, `registered_business` with one-way upgrade ladder | Catches talent early (students), serves the informal majority (sole traders), and monetises formalisation (registered businesses + Launch Bundle) |
| **Free customer tier, forever-exceptional** | No paid customer features planned | Demand-side friction kills marketplaces; customers monetise indirectly by making supply valuable |
| **Stripe now, FAC when approved** | Stripe Connect-compatible patterns for platform payments; FAC for local recurring later | Ship revenue collection now; keep the local rail on the roadmap because local cards and TTD settlement matter |
| **AI as a tool inside tiers, not a separate product** | Credits system meters AI usage (replies, bios, content); higher tiers include more | AI is an upgrade driver and a retention feature, priced by consumption without surprise bills |
| **Web-first, apps-fast-follow** | Web platform is canonical; RN apps consume the same backend | One team, one backend, one set of business rules; apps add push and native feel where mobile usage concentrates |

## 2.6 The moat, honestly assessed

No single feature here is unbuildable by a competitor. The moat is compound:

1. **Review corpus + verification history** — accumulated, moderated, T&T-specific trust data that a new entrant starts at zero on.
2. **Supply lock-in through tools** — a professional whose quotes, invoices, client history, and reviews live in TradeLynq has real switching costs (this is why the CRM and invoicing matter strategically, not just as features).
3. **Local operational muscle** — WhatsApp support, manual onboarding, admin verification workflows, registry filing partnerships. Global players will not build this for a market of 1.4 million people; local copycats can copy the UI but not the operations.
4. **The formalisation ladder** — relationships with students, then their businesses, then their registered companies, compounding over years.

## 2.7 What TradeLynq deliberately is not

- **Not a lead-generation auction** (Bark/Thumbtack model of selling the same lead five times). Enquiries are free to receive and belong to the professional.
- **Not a booking-first platform.** Booking exists, but T&T service work is negotiated on WhatsApp; the platform accelerates the conversation rather than forcing a calendar paradigm.
- **Not a payments intermediary between customer and professional** (today). Job payments settle directly; the platform bills professionals only. Marketplace payment facilitation is a future option (Stripe Connect patterns are mandated now precisely to keep it open).
- **Not a global product with a T&T skin.** The localisation is the product.

## 2.8 Strategy horizon map

| Horizon | Focus | Representative work |
|---|---|---|
| **Now → 7 Sept 2026 (launch)** | Trust, polish, supply | V2 visual overhaul, seeded supply (50 professionals), verification queues operational, billing live end-to-end, beta feedback loop |
| **Launch → +6 months** | Retention & consolidation | Professional domain consolidation (Phases 2–3), WhatsApp thread inbox, analytics dashboards, review-request automation, referral loop |
| **+6 → +18 months** | Depth & formalisation | FAC recurring, Launch Bundle at scale, staff accounts, public API, managed advertising, possible customer app expansion |

The full sequenced plan with acceptance criteria lives in the [V2 Execution Roadmap](../v2/11-EXECUTION-ROADMAP.md).

---

*Previous: [Executive Summary](01-EXECUTIVE-SUMMARY.md) · Next: [Market & Business Model](03-MARKET-AND-BUSINESS-MODEL.md) · [Index](00-INDEX.md)*
