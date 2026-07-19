# Component APIs — The 24 Primitives

*Prop-level contracts for every primitive in [02 §2.5.1](../02-DESIGN-SYSTEM.md): TypeScript interface, variant matrix, states, motion bindings (M-IDs), accessibility contract, and the migration delta from today's `components/ui`. Shared rules apply to all and are not repeated per component: colours only via semantic tokens (R2-agnostic) · disabled = 50% opacity + `cursor-not-allowed`, never colour-shifted · touch targets ≥ 44px (padded hit area where visuals are smaller) · focus = M3 ring (`--ring`, 2px + 2px offset) on `:focus-visible` only · every interactive primitive fires M1 press · dark mode via tokens, no component-level `dark:` classes. `cn()` merging and `forwardRef` on every DOM-rendering primitive are assumed.*

Format per component: **Interface → variants/states → a11y → motion → delta** (delta = what changes from current code; "new" = does not exist yet).

## 1. Button
```ts
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive' | 'upgrade' | 'link'  // default 'primary'
  size?: 'sm' | 'md' | 'lg'          // 32 | 40 | 48px height; default 'md'
  loading?: boolean                   // spinner replaces label, WIDTH LOCKED (no reflow)
  iconLeft?: LucideIcon; iconRight?: LucideIcon   // 16px, gap-2
  asChild?: boolean                   // Radix Slot for link-buttons
}
```
Variants: primary = accent fill/white text · secondary = card bg + border + body text · ghost = transparent, hover `--card-subtle` · destructive = `--destructive` fill · **upgrade = amber fill, exclusively tier-upgrade CTAs** · link = accent-ink text, underline on hover. One primary per view region (lint-able convention). A11y: `aria-busy` when loading; icon-only usage forbidden (use IconButton pattern = Button size sm + `aria-label`). Motion: M1, M3. **Delta:** add `upgrade` + `loading` width-lock; migrate amber usages to the variant; kill any gradient styles.

## 2. Input / 3. Textarea
```ts
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string                      // renders message below + red border + aria-describedby
  prefix?: React.ReactNode; suffix?: React.ReactNode   // 'TTD $', search icon, unit
  onClear?: () => void                // shows ✕ suffix when value non-empty
}
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
  maxLength?: number                  // renders live count; count turns --warning at 90%
  autoGrow?: boolean                  // 2→8 rows
}
```
`--card-subtle` bg, `--border`, radius 8; focus = border-accent + M3; transitions limited to `border-color, box-shadow` 150ms. Error message: 12px, `--destructive`, icon, `role=alert` on first render. Phone inputs: callers must set `inputMode="tel"` + `autocomplete` (checklist item, not a prop). **Delta:** current Input already close post-remediation (`bg-slate-50` → token rename); `prefix/suffix/onClear/autoGrow/count` are new.

## 4. Select / Combobox (Radix)
```ts
interface SelectProps<T extends string> {
  options: { value: T; label: string; group?: string; disabled?: boolean }[]
  value: T | null; onChange: (v: T) => void
  placeholder?: string; error?: string
  searchable?: boolean                // auto-true at ≥8 options (typeahead filter)
  clearable?: boolean
}
```
Trigger mirrors Input; menu = card surface, overlay elevation, M4; option hover `--card-subtle`, selected `--accent-soft` + 16px check; groups render labels (areas by region). A11y: full Radix listbox/combobox semantics; group labels `role=group`. **Delta:** searchable/grouped combobox is new (current Select is basic).

## 5. Checkbox / 6. Radio / 7. Switch
20px controls, accent checked-fill, 120ms check/thumb transitions, labels are `<label>`-wrapped (whole-row clickable). `Switch` = instant-effect settings (theme, webhook active, offering published); `Checkbox` = form-submitted consent (legal, confirmations). RadioGroup arrow-key navigable (Radix). **Delta:** Switch is new; Checkbox/Radio migrate to tokens.

## 8. Badge
```ts
interface BadgeProps { status: 'pending'|'active'|'completed'|'declined'|'draft'
                              |'verified'|'student'|'registered'|'sponsored'
                       children: React.ReactNode }
```
Radius 4, `text-xs` 500. The status→colour law is **encoded here once**: pending→warning · active→accent-soft/accent-ink · completed→success · declined→destructive · draft→slate · verified→success+shield-check icon · student→warning outline · registered→foreground fill · sponsored→warning outline text. Never interactive, never focusable. **Delta:** current Badge has ad-hoc colour maps incl. the violet `project_based` (remediation kills it); the closed `status` union replaces free-form colour props — **breaking change, worth it** (the law becomes unbreakable at the type level).

## 9. Card
```ts
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean               // M2 hover-raise + M1 + full-card link focus
  href?: string                       // renders <a> wrapper with proper focus ring
  padding?: 'md' | 'sm'               // 24 | 16px
}
```
Card bg, `--border`, radius 12, flat by default (elevation only on hover when interactive). Header/Body/Footer subcomponents (`Card.Header` etc.) for slot consistency. **Delta:** interactive/href behaviour formalised (current cards hand-roll links).

## 10. Modal / Dialog (Radix)
```ts
interface ModalProps { open: boolean; onOpenChange: (o: boolean) => void
  size?: 'md' | 'lg'                  // max-w-lg | max-w-2xl
  title: string; description?: string // title = display-md; description feeds aria-describedby
  dismissable?: boolean               // false for destructive confirms (no backdrop/Esc close)
  children: React.ReactNode; footer?: React.ReactNode }  // footer right-aligned, primary rightmost
```
M5 open/close; focus-trapped; focus returns to trigger on close. **< 768px: renders as bottom Sheet (M6) automatically** — one component, responsive presentation. **Delta:** the mobile-sheet morph is new and is the single highest-leverage primitive change for mobile-first (D36).

## 11. Sheet (bottom)
```ts
interface SheetProps { open: boolean; onOpenChange: (o: boolean) => void
  height?: 'auto' | 'full'            // auto caps at 85vh with internal scroll
  children: React.ReactNode }
```
Drag handle, rounded-t-16, M6 with drag-follow + 30% dismiss snap; safe-area padded (`viewport-fit=cover`). A11y: `role=dialog`, drag handle also a labelled close button (keyboard path). **Delta:** new.

## 12. Toast
```ts
toast(message: string, opts?: { kind?: 'success'|'error'|'info'; action?: { label: string; onClick: () => void } })
```
Top-right desktop / above-tab-bar mobile; auto-dismiss 5s (errors 8s) with progress bar; M11; max 3 stacked, oldest collapses. `aria-live=polite` region mounted once in the shell. **Delta:** current Toast exists; add action slot, stacking rules, progress bar.

## 13. Tooltip
300ms hover delay, M4, `--foreground` bg / background text (inverted), `text-xs`, radius 4, max-w-60. Never contains interactive content; never the sole carrier of information (a11y law). Touch: suppressed (long-press shows nothing — pair with visible text instead). **Delta:** tokens only.

## 14. Tabs
```ts
interface TabsProps<T extends string> { tabs: { value: T; label: string; count?: number }[]
  value: T; onChange: (v: T) => void; urlSync?: string /* search-param key */ }
```
Underline style: inactive `--muted` → active `--foreground` + 2px accent underline sliding (M14); counts in mono; mobile horizontal-scroll with edge fade. A11y: Radix tabs semantics, arrow-key cycling. **Delta:** urlSync + count + slide indicator are new.

## 15. Skeleton
`<Skeleton className="h-4 w-3/5" />` + composed per-surface skeletons (each data surface exports its own from its module — the geometry-mirror rule). M7 pulse; `aria-hidden`; parent container sets `aria-busy`. **Delta:** exists; enforce geometry-mirroring per surface spec.

## 16. EmptyState
```ts
interface EmptyStateProps { icon: LucideIcon; heading: string; body: string
  action?: { label: string; href?: string; onClick?: () => void } }
```
Centred, icon 24px `--muted`, heading `display-sm`, one-sentence body, single action. Copy always from the surface's copy deck — the component API deliberately forces heading+body+action so generic "No data" cannot ship. **Delta:** new as a primitive (currently hand-rolled per page).

## 17. Avatar
Sizes 24/32/40/64/96; image → initials on `--accent-soft` fallback (two letters, deterministic from name); `verified` overlay prop at ≥40 (shield-check, success colour, bottom-right). `alt` required. **Delta:** verified overlay new.

## 18. StarRating
```ts
interface StarRatingProps { value: number; count?: number; size?: 16|20
  interactive?: boolean; onChange?: (v: 1|2|3|4|5) => void }
```
Display: warning-filled stars + mono value ("4.8") + mono count ("(23)"). Interactive: 44px hit areas, arrow keys adjust, `role=radiogroup`. **Delta:** keyboard support new.

## 19. Table
```ts
interface TableProps<Row> { columns: { key: string; header: string; numeric?: boolean
    sortable?: boolean; render?: (row: Row) => React.ReactNode }[]
  rows: Row[]; onSort?: (key: string, dir: 'asc'|'desc') => void
  mobileCard?: (row: Row) => React.ReactNode }   // < 768 renders card list instead
```
Header `text-xs` uppercase muted; rows 48px, hairline dividers, hover `--card-subtle`; `numeric` columns right-aligned mono. Server-driven sort where paginated. Virtualise > 200 rows (admin). A11y: real `<table>` semantics desktop; `aria-sort` on headers. **Delta:** new as a primitive; replaces per-page table markup.

## 20. Pagination / InfiniteList
Public: `<InfiniteList onLoadMore loading hasMore>` — IntersectionObserver + focusable "Load more" fallback button (keyboard path). Admin: numbered `<Pagination page total onChange>` mono counts. **Delta:** formalises existing `useInfiniteScroll`.

## 21. Breadcrumbs
`{ items: { label, href? }[] }` — `text-sm` muted, chevrons, current unlinked `text-body`; `nav aria-label="Breadcrumb"` + schema.org markup on storefronts. **Delta:** exists informally; add schema.

## 22. ProgressBar / StepIndicator
`<ProgressBar value max label?>` — 4px `--border` track, accent fill via `scaleX` (M10), optional mono percentage; `role=progressbar` + aria-values. `<StepIndicator steps current>` — desktop dots+labels, mobile "Step 2 of 5" + bar; completed = accent check, current = accent ring, future = muted. **Delta:** StepIndicator new (onboarding, KYC, intake all use it).

## 23. ConfirmDialog
```ts
confirm({ title, consequence, verb, kind }: { title: string
  consequence: string               // "This hides the listing from search immediately."
  verb: string                      // the button label IS the verb: "Suspend listing"
  kind?: 'destructive'|'default' }): Promise<boolean>
```
Modal variant, `dismissable=false` for destructive; verb-labelled buttons, never "OK". Promise API so call sites read linearly. **Delta:** new; replaces scattered `window.confirm`-ish flows.

## 24. FileUpload
```ts
interface FileUploadProps { accept: string[]; maxMB: number; multiple?: boolean
  capture?: 'user'|'environment'    // mobile camera preference (selfie vs docs)
  compress?: boolean                 // browser-image-compression ≤1MB before upload
  value: UploadedFile[]; onChange: (files: UploadedFile[]) => void
  slotLabel?: string                 // "Primary ID — national ID, passport or permit"
}
```
Dashed drop zone (hover accent border), tap-to-browse, previews with remove, per-file progress, per-file retry (independent — one failure never loses siblings). Errors name the fix ("Use a JPG, PNG or WEBP under 8MB"). A11y: zone is a labelled button; previews list with remove buttons labelled per file. **Delta:** new as a unified primitive (KYC, verification, portfolio, catalogue, intake all converge on it — currently four bespoke uploaders).

## Also in the closed set (grouped for brevity, same rigour applies)
**DatePicker / TimeSlots** — calendar popover (min/max, unavailable muted) + 44px slot chips; **CommandPalette** (admin ⌘K — fuzzy jump, recent actions); **Banner** — `{ kind: info|warning|success, text, action? }`, one per surface, priority-resolved by the page (never stacks). Deltas: all new.

## Flags

- **Badge's closed status union is a breaking API change** — call sites with custom colours must map to the law or escalate; expect ~40 call-site touches (remediation counts).
- Modal's auto-Sheet-below-768 changes dialog behaviour platform-wide — visual-regression baseline must capture both presentations before migration ([11 Phase 1.5](../11-EXECUTION-ROADMAP.md)).
- FileUpload consolidation retires four bespoke uploaders (onboarding photo, KYC, verification, catalogue) — migration is per-surface, gated on parity of their edge behaviours (camera capture, PDF acceptance for KYC docs).
- Table virtualisation dependency (choose `@tanstack/react-virtual`) is a new package — bundle-budget check applies (admin-only chunk, acceptable).
- Primitive prop names here are normative for the `/dev/kit` gallery and the visual-regression suite — patterns file ([components-patterns.md](components-patterns.md)) composes from these interfaces only.
