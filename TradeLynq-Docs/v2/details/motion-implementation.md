# Motion Implementation — M1–M16 and the Field, Ready to Type

*The motion catalogue of [02 §2.4](../02-DESIGN-SYSTEM.md) at implementation grade: the `lib/motion.ts` module in full, exact CSS per motion (named properties, cubic-beziers), reduced-motion variants, React Native equivalents where a motion exists on mobile, and the Field's mount lifecycle with its guardrails. Plus the V1 deletion list. Physics restated once: enter `ease-out`, exit `ease-in`, move `ease-in-out`; **only `transform` and `opacity` animate**; named transition properties always; everything wrapped for `prefers-reduced-motion`.*

## 1. `lib/motion.ts` — the single source (import, never re-declare)

```ts
// lib/motion.ts — THE motion constants. UI imports from here; inline durations are lint-banned.
export const DUR = {
  micro: 80,    // 50–100ms: hover colour, focus ring
  short: 180,   // 150–250ms: dropdowns, tooltips, badge morphs
  medium: 300,  // 250–400ms: modals, sheets, page-level
  long: 500,    // 400–700ms: skeleton→content, complex reveals
} as const

export const EASE = {
  out: 'cubic-bezier(0.16, 1, 0.3, 1)',      // enter — fast start, long settle
  in: 'cubic-bezier(0.7, 0, 0.84, 0)',       // exit — slow start, fast leave
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',   // move/resize
  spring: 'cubic-bezier(0.34, 1.4, 0.64, 1)',// M13 settle only — the one overshoot
} as const

// Tailwind arbitrary-value helpers (used in the component layer):
export const TW = {
  press: 'active:scale-[0.98] transition-transform duration-[80ms]',
  hoverRaise: 'hover:-translate-y-0.5 hover:shadow-sm transition-[transform,box-shadow] duration-[180ms]',
  fadeSlideIn: 'data-[state=open]:animate-fade-slide-in data-[state=closed]:animate-fade-slide-out',
} as const

export const REDUCED = '@media (prefers-reduced-motion: no-preference)' // wrap ALL keyframed motion
```

Tailwind config registers the keyframes below under these names; every `animate-*` utility is therefore reduced-motion-safe by the global wrapper in `globals.css`:

```css
/* globals.css — the one global motion gate */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```
(Reduced mode = state changes still visible, movement gone — the 02 rule "opacity-only ≤100ms" satisfied globally, with per-motion notes below where behaviour differs.)

## 2. The catalogue, motion by motion

**M1 Press** — every interactive element. CSS: `TW.press`. RN: Reanimated `withTiming(0.98, {duration: 80})` on press-in, spring back `withSpring(1, {damping: 20, stiffness: 300})` + `Haptics.impactAsync(Light)`. Reduced: allowed (transform ≤100ms is sub-perception; the global gate clamps it anyway).

**M2 Hover raise** — interactive cards. CSS: `TW.hoverRaise` (transform + box-shadow only — never margin/top). RN: n/a (no hover; M1 covers touch). Reduced: shadow-only (translate clamped by gate).

**M3 Focus ring** — `:focus-visible` only. CSS: `outline-none ring-2 ring-ring ring-offset-2 transition-shadow duration-[100ms]`. RN: `accessibilityState` + a 2px border on focused inputs. Reduced: instant ring (opacity only).

**M4 Fade-slide in** — dropdowns/popovers/tooltips. Keyframes:
```css
@keyframes fade-slide-in  { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes fade-slide-out { from { opacity: 1 } to { opacity: 0 } }
/* in: DUR.short EASE.out · out: 100ms EASE.in */
```
Radix wiring via `data-[state]` (see `TW.fadeSlideIn`). RN: menu sheets use M6 instead. Reduced: opacity-only (gate handles).

**M5 Modal** — backdrop `opacity 0→1` 200ms; panel `opacity + scale(0.97→1)` `DUR.medium EASE.out`, exit 150ms `EASE.in`. RN: `Modal` with Reanimated `FadeIn.duration(200)` + `withTiming(scale)`. Reduced: fade only.

**M6 Sheet** — `translateY(100%)→0` `DUR.medium EASE.out`; drag-follow = transform tracks gesture 1:1, release <30% springs back (`damping 26, stiffness 260`), ≥30% dismisses at `EASE.in`. RN: `react-native-gesture-handler` pan + the same spring values (shared constant `SHEET_SPRING` in `packages/shared/theme/motion.ts` — mirror of this module). Reduced: fade in place, drag still functional.

**M7 Skeleton** — pulse `opacity 0.6↔1`, 1.2s loop, `EASE.inOut`:
```css
@keyframes skeleton-pulse { 0%,100% { opacity: .6 } 50% { opacity: 1 } }
```
Zero-shift swap law: skeleton and content share exact box geometry (the component contract, not a motion concern). RN: Reanimated `withRepeat(withTiming(...))` or Moti equivalent. Reduced: static at 0.8 opacity — **exception to the gate** (a frozen mid-pulse frame looks broken); implement with the reduce query setting `animation: none; opacity: .8`.

**M8 Count-up** — dashboard stat numerals roll 0→value, `DUR.long EASE.out`, once per session (sessionStorage key `m8:{statId}`). Implementation: rAF interpolation writing `textContent` (layout-safe because mono `tabular-nums` fixes digit width — this is WHY the mono rule exists). RN: same via Reanimated `useDerivedValue` + `runOnJS` text update. Reduced: instant final value, no roll.

**M9 Status morph** — badge/state swaps in place: old `opacity→0` 100ms, new `opacity 0→1 + scale(1.05→1)` `DUR.short EASE.out`; container width transitions `transition-[width] DUR.short` only when unavoidable (prefer fixed-width status columns). Announce via `aria-live=polite` on the wrapper. RN: `LayoutAnimation` or Reanimated `entering/exiting`. Reduced: instant swap, announcement unchanged.

**M10 Progress fill** — width via `transform: scaleX(pct)` with `transform-origin: left`, `DUR.long EASE.inOut` (never `width` — compositor law). Track/fill are separate elements so scaleX doesn't distort radius. RN: Reanimated `withTiming(scaleX)`. Reduced: instant.

**M11 Toast** — enter `translateY(8px)+opacity` `DUR.short EASE.out`; auto-dismiss progress = M10 at dismiss-duration; exit 150ms `EASE.in`; stack reflow uses `transform` FLIP (translate existing toasts, never top/margin). RN: root-mounted toast with same enter/exit. Reduced: fades only; progress bar static with mono countdown text instead.

**M12 Accordion** — the grid-rows trick, `DUR.short EASE.inOut`:
```css
.accordion-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 180ms cubic-bezier(0.65,0,0.35,1) }
.accordion-panel[data-open] { grid-template-rows: 1fr }
.accordion-panel > div { overflow: hidden }
```
Chevron rotates `transform DUR.short`. (Grid-rows transition is the sanctioned exception to transform-only — it's compositor-cheap and the alternative measures heights in JS.) RN: Reanimated height via `measure` or `entering` layout. Reduced: instant open, chevron snaps.

**M13 Check pop** — the platform's one delight; genuine completion moments ONLY (enquiry sent, quote accepted, KYC submitted, publish, fully-verified). SVG stroke draw:
```css
.m13-check { stroke-dasharray: 48; stroke-dashoffset: 48; animation: m13-draw 300ms cubic-bezier(0.16,1,0.3,1) forwards }
@keyframes m13-draw { to { stroke-dashoffset: 0 } }
/* container: scale(0.9→1.03→1) with EASE.spring, 350ms total */
```
Emerald stroke (`--success`), 48px viewBox 24 path `M4 12.5l5 5L20 6.5`. RN: `react-native-svg` + Reanimated `strokeDashoffset` + `Haptics.notificationAsync(Success)`. Reduced: static check fades in 100ms. **Usage is gated by list, not vibes** — adding an M13 site requires a D-entry.

**M14 Tab slide** — active indicator is one absolutely-positioned bar translated between tab rects (FLIP: measure, `transform: translateX/scaleX`, `DUR.short EASE.inOut`); panels crossfade 150ms. RN: same bar under `react-navigation` material tabs config. Reduced: indicator jumps, panels swap.

**M15 Typeahead reveal** — container M4; items stagger `animation-delay: calc(var(--i) * 20ms)`, max 5 staggered (rest appear with the 5th). Reduced: all at once.

**M16 Image settle** — blur-up: render `blur(8px) scale(1.02)` from the LQIP/dominant-colour box, transition to sharp `filter, transform DUR.medium EASE.out` on load; boxes always `aspect-ratio`-reserved (CLS zero). RN: expo-image `placeholder` + `transition={300}`. Reduced: direct swap, box still reserved.

## 3. The Field — mount lifecycle (the one ambient exception, D34)

```
route mounts → poster <img> (aspect-reserved, priority on landing) renders immediately
  → wait for: LCP fired (web-vitals hook) AND requestIdleCallback AND !killFlag AND !reducedMotion
    AND !saveData AND deviceMemory ≥ 4
  → lazy-mount <video muted loop playsinline> (AV1/HEVC sources + poster fallback)
  → crossfade poster→video, 400ms EASE.out
  → watchdog: rAF frame-time sampler over 5s window; if p95 frame > 20ms (dropping under 50fps)
    → pause video, fade back to poster, set sessionStorage 'field:disabled', emit telemetry
  → parallax layer (web only): pointer-driven translate ±6px on the video wrapper,
    lerp at 0.08, transform-only, disabled on touch
  → theme tint: a token-driven overlay (mix-blend multiply, --background at 12%) — one asset serves both themes
```
Kill-switch: `notification_flags`-style DB flag `field_enabled` read at build/ISR — flips without deploy. RN app-open variant: the loop as a prebundled `expo-av` asset behind the splash → crossfade to home; watchdog = dropped-frames API; identical reduced/save-data bail-outs. Acceptance (restates [02A §2A.4](../02A-DESIGN-R2.md)): LCP delta ±5%, CLS 0, seam invisible, battery spot-check clean.

## 4. The V1 deletion list (mechanical removal)

Grep targets, current locations verified July 2026 (tailwind config + call sites):
| Kill | Where it lives | Replacement |
|---|---|---|
| `glide-up` (22–38s gallery drift) | `tailwind.config.ts` keyframes + `components/catalogue/GlidingGallery.tsx` | static masonry + M16 loads (pattern §10) |
| `border-beam` | tailwind keyframes (+ any landing/pricing usage) | delete — no replacement (anti-slop) |
| `shimmer-slide` | tailwind keyframes | M7 skeleton pulse |
| `gradient-x` | tailwind keyframes | delete |
| `spin-slow` (decorative) | tailwind keyframes | delete (functional spinners keep default `animate-spin`) |
| `transition-all` (~48 sites per the remediation audit) | see `docs/plans/2026-03-19-design-system-remediation.md` §3 file list | the named-property replacements in that table — resolved automatically as call sites adopt V2 primitives |

CI guard (from [02 §2.7](../02-DESIGN-SYSTEM.md)): grep-lint bans `transition-all`, the five dead keyframe names, and inline `duration-[` values that bypass `lib/motion.ts` outside the module itself.

## Flags

- `EASE.spring` overshoot is used by M13 only — anywhere else adopting it is a covenant violation; the lint can't catch taste, reviewers must.
- M7's reduced-motion static-frame exception and M12's grid-rows exception are the only two departures from the global gate/transform-only laws — both documented here deliberately so nobody "fixes" them.
- The shared RN mirror (`packages/shared/theme/motion.ts`) must be generated from or tested against this module's values (a drift test comparing constants) — playbook S142 scope.
- Field `deviceMemory` heuristic is unavailable on iOS Safari — fall back to shipping the video and trusting the watchdog there.
