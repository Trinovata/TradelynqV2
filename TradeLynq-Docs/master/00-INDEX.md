# TradeLynq — The Master Document

**The single authoritative book about the TradeLynq platform.**
Maintained at `docs/master/` · Last full revision: **16 July 2026**

TradeLynq is a professional-services marketplace for Trinidad & Tobago, built by Trinovata: customers find and contact verified local professionals for free; professionals subscribe for a digital storefront and the tools to run their business day. This book contains everything — the business, the product, the architecture, the operations, and the plan — in one place, written once for three audiences at the same time: investors and stakeholders, new team members, and working developers.

> **Companion volume:** the [V2 Build Plan](../v2/00-README.md) (`docs/v2/`) — the hyper-detailed execution blueprint for the V2 product across web, mobile, and admin. This book says what TradeLynq *is*; the build plan says exactly what to *build next* and how.

---

## Chapters

| # | Chapter | One line |
|---|---|---|
| 1 | [Executive Summary](01-EXECUTIVE-SUMMARY.md) | The whole story in five minutes: problem, product, model, status, dates, risks |
| 2 | [Vision & Strategy](02-VISION-AND-STRATEGY.md) | Mission, North Star metric, product principles, strategic bets, the moat |
| 3 | [Market & Business Model](03-MARKET-AND-BUSINESS-MODEL.md) | T&T market context, all revenue streams, verified pricing, unit economics, GTM, risk register |
| 4 | [Product Overview](04-PRODUCT-OVERVIEW.md) | Complete feature catalogue across web, mobile, and admin — with honest Live/Partial/Planned labels |
| 5 | [Users & Journeys](05-USERS-AND-JOURNEYS.md) | Five personas and the exact end-to-end journeys, gates and notifications included |
| 6 | [Architecture & Data](06-ARCHITECTURE-AND-DATA.md) | Stack, request lifecycle, access control, full data model, integrations, security posture |
| 7 | [API Surface](07-API-SURFACE.md) | All ~80 API routes by domain with guards and side effects |
| 8 | [Design Language](08-DESIGN-LANGUAGE.md) | Tokens, rules, and reasoning — typography, colour, motion, anti-patterns, governance |
| 9 | [Operations](09-OPERATIONS.md) | Moderation, verification, billing ops, support, fulfilment, compliance, incidents |
| 10 | [Team & Ways of Working](10-TEAM-AND-WAYS-OF-WORKING.md) | The Trinovata team, standards, AI-assisted development system, onboarding checklist |
| 11 | [Roadmap & Status](11-ROADMAP-AND-STATUS.md) | Dated status snapshot and the road to 7 September launch and beyond |
| 12 | [Glossary](12-GLOSSARY.md) | Every term that means something specific here |
| 13 | [The Money Map](13-MONEY-MAP.md) | Every inflow and outflow with its logic: unit economics, scenario P&L, Pioneer/premium/ads/registration models — no arbitrary numbers |

## Reading paths

- **Investor / stakeholder:** 1 → 2 → 3 → 11 (then 4 for product depth).
- **New team member (any role):** 1 → 4 → 5 → 10, then your specialism (6–8 engineering, 9 operations, 3 commercial).
- **Developer, day one:** 1 → 6 → 7 → 8 → 10 §10.8 checklist → [V2 Build Plan](../v2/00-README.md).
- **"What does it do?" in a hurry:** 4 alone.

## Document contract

1. **Code beats book:** if a chapter and the codebase disagree, the code is right and the chapter gets fixed.
2. **Status honesty:** every capability is labelled Live, Partial, or Planned — never blurred.
3. **Dated truth:** chapters state their revision context; [Roadmap & Status](11-ROADMAP-AND-STATUS.md) is refreshed at every milestone.
4. **Supersedes prior scatter:** where older files (`docs/architecture.md`, `docs/business-rules.md`, February's `AUDIT_AND_BLUEPRINT.md`) conflict with this book, this book is current; those remain as deep references.

*Key dates: beta testing 22–23 July 2026 · beta analysis 30 July · public launch 7 September 2026.*
