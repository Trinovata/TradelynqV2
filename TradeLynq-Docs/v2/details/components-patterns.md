# Component APIs — The 12 Marketplace Patterns

*Prop-level contracts for the pattern components of [02 §2.5.2](../02-DESIGN-SYSTEM.md) — the composed, domain-aware pieces that pages assemble from. Same conventions as [components-primitives.md](components-primitives.md) (tokens only, states mandatory, M-ID motion, 44px targets, forwardRef, both themes); this file adds each pattern's data contract, its usage contexts (which chapters mount it), and the migration delta from current code. Copy inside patterns comes from the `copy-*.md` decks — props accept strings, decks supply them.*

## 1. ProfessionalCard — the consolidation keystone

One component for both roles, everywhere a professional is listed (search results, rails, saved, admin preview). Replaces `WorkerCard` + `BusinessCard` (delta: both retire; ~15 call sites).

```ts
interface ProfessionalCardData {          // the unified view-model — built by lib/marketplace
  id: string; slug: string
  name: string                            // business_name | company_name
  avatarUrl: string | null
  category: { slug: string; name: string }
  areas: string[]                         // display max 2 + "+n"
  rating: { average: number; count: number } | null   // null until 3+ approved (D40)
  distribution?: Record<'5'|'4'|'3'|'2'|'1', number>  // present from first review
  verification: { idVerified: boolean; insured: boolean; fullyVerified: boolean }
  track: 'student' | 'sole_trader' | 'registered'
  fromPriceTTD?: number                   // lowest offering, mono "from TTD $X"
  responseHint?: string                   // RP2: "Responds in ~2h" (server-computed, ≥5 data points)
  sponsored?: boolean
}
interface ProfessionalCardProps {
  data: ProfessionalCardData
  variant?: 'grid' | 'compact' | 'rail'   // grid default · compact 64px-row (saved, admin) · rail (horizontal scroll)
  position?: number                        // analytics: rank in list
  source: ProfileViewSource               // forwarded to profile_viewed on click
  onWhatsApp?: () => void                  // renders WhatsAppButton icon-slot when reveal state allows
}
```
Anatomy (grid): Avatar 64 (+verified overlay) · name `display-sm` · category chip + areas line · badge row (Badge closed-union: verified/student/registered + "Sponsored" warning-outline top-right when `sponsored`) · StarRating display or "New on TradeLynq" chip · mono from-price · actions: primary "View profile" (full-card `href` per Card interactive contract) + optional WhatsApp icon-button (secondary, stops propagation). States: skeleton (avatar circle + 3 lines + button block — exact geometry); no empty state (lists own it). Motion: M2 hover-raise, M1 press, M16 avatar settle. A11y: one link role for the card, inner button labelled "Chat with {name} on WhatsApp"; rating announced "rated 4.8 from 23 reviews". Sponsored variant is layout-identical (label only — D39 honesty).

## 2. SearchBar + Typeahead

```ts
interface SearchBarProps {
  size?: 'md' | 'lg'                       // lg = landing hero
  initialQuery?: string
  onSubmit: (q: string) => void            // routes to /search?q=
  autoFocus?: boolean
}
// Suggestion payload (from searchCategories/searchWorkers actions + areas constants):
type Suggestion =
  | { kind: 'professional'; id: string; slug: string; name: string; category: string; rating?: number }
  | { kind: 'category'; slug: string; name: string; parent: string }
  | { kind: 'area'; slug: string; name: string; region: string }
  | { kind: 'recent'; query: string }
```
Behaviour contract: 220ms debounce; groups render Professionals → Categories → Areas → Recent (empty-focus only, localStorage `tlq_recent_searches` max 5); M15 stagger (≤5 items); keyboard = arrows cycle across groups, Enter selects, Esc closes, Tab exits; selection fires `suggestion_clicked{kind, position}`; professional selection navigates straight to the storefront. A11y: `role=combobox` + `aria-activedescendant`, group labels, results-count live region. Delta: current SearchBar is close — formalise the Suggestion union, add recent-searches + combobox semantics.

## 3. ReviewCard + DistributionBar

```ts
interface ReviewCardProps {
  review: { reviewerLabel: string          // pre-masked by formatReviewerName — never raw names
           date: string; stars: 1|2|3|4|5; testimonial: string
           verifiedJob: boolean; seeded: boolean }
  flaggable?: boolean; onFlag?: () => void // professional's own storefront view only
}
interface DistributionBarProps {           // D40 — always shown from first approved review
  distribution: Record<'5'|'4'|'3'|'2'|'1', number>
  average: number | null                   // null → "New on TradeLynq" headline instead
}
```
ReviewCard: 4-line clamp + "Read more" expanding in place (M12); chips: "Verified job" (success) when enquiry-linked, "Provided at onboarding · verified" (slate) when seeded; flag action in an overflow menu → dispute flow ([08 §8.10](../08-FLOWS.md)). DistributionBar: five mono-count rows with M10 fill bars + big mono average. A11y: bars are a described list, not five progressbars. Delta: DistributionBar is new; ReviewCard needs clamp/expand + chips.

## 4. EnquiryModal / QuoteRequestModal — the conversion moment

```ts
interface EnquiryModalProps {
  professional: { id: string; name: string; categoryId: string }
  open: boolean; onOpenChange: (o: boolean) => void
  onSubmitted: (enquiryId: string) => void
  gateState: GateState                     // server-provided; the modal RENDERS gates, never decides them
}
type GateState =
  | { kind: 'ready' }
  | { kind: 'auth_required'; nextUrl: string }
  | { kind: 'legal_required'; missing: LegalDoc[] }
  | { kind: 'kyc_required'; verifyUrl: string; connectionCount: number }
  | { kind: 'guest_allowed' }              // RP1 — active only after its locked definition ships
```
Two visible fields (description textarea 20–1,000 w/ guiding placeholder + count; preferred date DatePicker optional) + contact-preference segmented control (WhatsApp default). The **gate-rendering contract**: `auth_required` swaps the footer CTA to sign-in (preserving draft in sessionStorage); `legal_required` renders LegalAcceptanceModal inline (not a dead end); `kyc_required` renders the KYC Sheet with the exact deck copy. Success = M13 check + "what happens next" (response expectation + WhatsApp note) + `enquiry_created`. 60s duplicate → the deck's friendly 409 line inline. Delta: current modal carries the deprecated `trade_category` prop — dies in migration; gate-rendering is currently scattered, centralises here.

## 5. PricingTierCards — crossover-aware

```ts
interface PricingTierCardsProps {
  tiers: Tier[]                            // ALWAYS from lib/constants/pricing.ts — never literals
  accountTrack: 'student' | 'sole_trader' | 'registered'
  billingPeriod: 'monthly' | 'annual'
  pioneerActive: boolean                   // renders the Pioneer banner + "3 months free" pricing line
  context: 'public' | 'workspace'          // workspace uses `upgrade` amber CTAs; public uses primary
  currentTier?: TierName                   // workspace: marks current, disables downgrade-to-current
  onSelect: (tier: TierName) => void
}
```
Rendering laws: mono prices; intro/Pioneer price primary with full price struck; Growth raised (`border-accent` + "Most popular" — the only emphasis); differences-only feature lists ("Everything in X, plus…"); **the account layer rendered as its own line under the cards** — Registered: "+ TTD $100/mo — the Registered rate, locked permanently"; sole trader: "months 1–6 tier only, then + TTD $150/mo" with the register-to-lock link (D49 framing: never "surcharge"). Annual toggle shows mono savings. A price change in `pricing.ts` re-renders everything with zero copy edits (S088 acceptance). Delta: rebuild — current cards predate crossover/Pioneer.

## 6. StatCard

```ts
interface StatCardProps {
  label: string                            // text-xs uppercase muted
  value: number | string                   // mono display-md; numbers M8 count-up (once/session)
  format?: 'ttd' | 'int' | 'percent' | 'raw'
  trend?: { delta: number; direction: 'up' | 'down'; goodIsUp?: boolean }
  hint?: string; href?: string             // whole-card link (admin drill-downs)
}
```
Flat card, never per-stat colour backgrounds (the rainbow-KPI pattern is dead); trend arrow coloured by `goodIsUp` semantics (churn down = success). Skeleton: label line + value block. Delta: replaces inline stat JSX across dashboards + admin (~12 sites).

## 7. Timeline

```ts
interface TimelineProps {
  events: { id: string; kind: string; label: string; detail?: string
            timestamp: string; status?: StatusKey }[]  // StatusKey = the Badge union → dot colour law
  compact?: boolean
  loadMore?: { hasMore: boolean; onLoadMore: () => void }
}
```
Vertical hairline + status-coloured dots; label `text-sm`, mono `text-xs` timestamps; append-only feel (newest first). Mounts: job logs, CRM contact history, enquiry status, dispute case notes, admin audit tails. A11y: ordered list semantics with datetime attributes. Delta: new as shared (job logs render ad hoc today).

## 8. VerificationLadder

```ts
interface VerificationLadderProps {
  state: { idVerified: boolean; insured: boolean; phoneVerified: boolean
           approvedReviews: number; fullyVerified: boolean }
  mode: 'manage' | 'display'               // manage = settings (CTAs per step) · display = storefront compact
}
```
Three steps (ID → Insurance → Fully Verified) on StepIndicator semantics; `fullyVerified` is server-computed — the component never derives it (single source: the ladder engine). Manage mode: each incomplete step carries its deck CTA + FileUpload entry; insurance expiry countdown chip (warning ≤30d). Display mode: badges-only row (feeds ProfessionalCard). Delta: new; consolidates the settings/id-verification page internals + storefront badge row.

## 9. InvoiceDocument / QuoteDocument — one render, three targets

```ts
interface DocumentProps {
  kind: 'invoice' | 'quote'
  data: InvoiceData | QuoteData            // exact shapes: api-operations.md §2/§3
  branding: DocumentBranding               // from getDocumentBranding(tier) — letterhead/accent/white-label
  target: 'web' | 'pdf' | 'email'          // same tree renders all three (S111 acceptance: PDF = token page)
  actions?: React.ReactNode                // token pages inject Accept/Decline/Acknowledge bars
}
```
Layout: tier letterhead → parties block → line-items table (mono money columns, right-aligned) → totals block (subtotal/VAT/total, `formatTTD`) → notes → compliance footer (always, even white-label — D-era rule). Print stylesheet + 375px-perfect (customers open these from WhatsApp). Delta: unify the existing InvoiceEmail/PDF/token-page trees into this single component (three renderers exist today).

## 10. CatalogueGrid + PostModal

```ts
interface CatalogueGridProps {
  posts: CataloguePost[]                   // api-commerce-public.md §5 shape
  onLoadMore: () => void; hasMore: boolean; loading: boolean
  columns?: { base: 2; md: 3; lg: 4 }
}
interface PostModalProps {
  post: CataloguePost; open: boolean; onOpenChange: (o: boolean) => void
  onSave?: () => void                      // auth-gated upstream
  onEnquire: () => void                    // 16-readiness: Enquire on every post
}
```
CSS-columns masonry, M16 blur-up loads, aspect-reserved (zero CLS); PostModal = M5 with swipe carousel, professional attribution card (→ storefront), save (optimistic M9), report action, **Enquire CTA** (the feed-readiness rule from [16 §16.3](../16-COMMUNITY-FEED-CONCEPT.md)). Skeleton masonry; InfiniteList keyboard fallback. Delta: GlidingGallery's ambient drift dies (D6); Enquire-on-post is new.

## 11. AdSlot

```ts
interface AdSlotProps {
  zone: 'home' | 'search' | 'category' | 'storefront_related' | 'pro_workspace'
  context?: { category?: string; area?: string }
}
```
Fixed aspect per zone (v2/14 §14.2 — reserves space always, zero CLS); "Sponsored" label always rendered; impression = 50%-visible-1s IntersectionObserver → `ad_impression` + RPC; click → `ad_click` + tracked redirect; no campaign → house ad (Pioneer/registration/merch rotation), never an empty box; kill-switch flag per zone read at render. Delta: impression counting moves client-side (currently counted at selection); house-ad fallback replaces AdPlaceholder grey boxes.

## 12. WhatsAppButton — the canonical WA CTA

```ts
interface WhatsAppButtonProps {
  phone: string                            // E.164; NEVER rendered before reveal-gate passes upstream
  template: WhatsAppTemplate               // closed union of deck-written context messages
  templateData: Record<string, string>     // {name}, {enquiryRef}… — interpolated, URL-encoded
  variant?: 'primary-position' | 'secondary' | 'icon'
  context: WhatsAppClickContext            // → whatsapp_clicked{context}
}
```
Always `wa.me` via `whatsappLink()`; glyph carries the WhatsApp green, the button itself follows secondary styling (brand discipline); templates come from the copy decks (e.g. `storefront_intro`: "Hi {name}, I found you on TradeLynq…") — free-text message props are **not accepted** (lexicon control at the type level). Quiet-hours note: buttons are user-initiated and exempt; automated sends live in the dispatcher, not here. Delta: centralises ~10 hand-rolled wa.me constructions; the closed template union is new.

## Flags

- ProfessionalCard's unified view-model requires the `lib/marketplace` builder to normalise worker/business rows — a small V2 lib task implied by consolidation Phase 2, not yet in any tracker row (add to playbook S074 scope).
- EnquiryModal's `guest_allowed` gate state ships **disabled** until RP1's locked definition (D57) — the type exists so the modal doesn't need a breaking change later.
- PricingTierCards assumes `pricing.ts` gains the account-layer constants (crossover amounts) — currently they live only in docs; S037/S088 must add them to the constants module (single-source rule).
- DocumentProps unification touches email rendering — verify React Email supports the shared tree's primitives (table layout constraints in email clients; may need a thin email-target adapter, which is allowed as long as copy/structure stay single-sourced).
