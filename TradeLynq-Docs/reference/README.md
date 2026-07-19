# Reference — Read Me First

**What this folder is:** point-in-time deep references exported from the codebase's original documentation — kept for their column-level and request-level depth, **not** as current truth.

| File | Depth it offers |
|---|---|
| `database.md` | Every table, column, type, trigger, RLS policy, migration history (as of March 2026) |
| `api.md` | Request/response detail for the longest-established routes |
| `architecture.md` | Route groups, auth flow, middleware, search pipeline, email, payments (early-2026 shape) |
| `business-rules.md` | Listing/review/connection/invoice rules (⚠ pricing section shows the superseded v3.0 tiers) |
| `features.md` | Page-by-page feature inventory (pre-V2) |
| `operations-handbook.md` | Generated route/tier snapshot (March 2026) |
| `DESIGN.md` | The original v1 design system (superseded by `../v2/02` + `02A` R2 direction) |
| `components.md` | The V1 component inventory (superseded by `../v2/details/components-*.md`) |
| `environment.md` | Environment variable and configuration depth |
| `manual-onboarding-guide.md` | The assisted/manual professional-onboarding operations guide |

**Precedence warning:** wherever these disagree with `../master/` or `../v2/`, the newer suites win — known drift includes old pricing models and pre-consolidation route lists. Use this folder when you need depth the newer docs summarise (exact columns, old request shapes), and verify anything load-bearing against the live code.
