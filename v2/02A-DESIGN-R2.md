# 2A. Design Direction R2 — The Neutral Shift & the Signature Moment

*Gregg's Round-2 direction (16 July 2026): the cyan-forward system feels heavy; V2's visual identity moves toward a **neutral, finer, quietly futuristic** register — deep navy, greys, off-white, lighter typography — crowned by one signature moment: a generative living background that announces TradeLynq as built for the future. This chapter is an **exploration brief with hard guardrails and a decision date**, because Gregg is explicitly "up to playing around with it". It amends [02 Design System](02-DESIGN-SYSTEM.md): the token *architecture*, motion physics, component contract, and dark-mode strategy all stand; the token *values* for colour and type weight are what R2 revisits.*

**Hard decision date: 28 July 2026** (Q21) — so Phase 1 token work proceeds with final values. Until then, Phase 1 builds against the R2-Baseline candidate (§2A.2, Candidate A), which is deliberately close enough to all candidates that switching is a token-value change only.

---

## 2A.1 What is firm vs. what is exploring

**Firm (decided, D29–D34):**
- Violet is retired platform-wide. Registered Businesses differentiate by badge, not colour.
- Cyan is demoted from "the only interactive colour" to a **sparing functional accent** — focus states, key confirmations, small brand punctuations. The logo keeps its cyan.
- The working palette is neutral: deep navy, a disciplined grey ramp, off-white. Colour = meaning only (status colours unchanged: amber/emerald/red keep their fixed jobs).
- Typography moves finer: less ultra-black display weight, more editorial poise.
- Both themes ship at launch, system-following with manual toggle.
- One signature animated moment exists, under §2A.4 guardrails. Everything else stays "motion communicates state".

**Exploring (candidates below, decided 28 July):** the exact interactive-accent treatment, the navy depth, the display type weight/tracking (and whether Satoshi remains the display face), and the signature moment's visual concept.

## 2A.2 Palette candidates

All candidates keep the semantic token *names* from [02 §2.1](02-DESIGN-SYSTEM.md) — only values change. Status colours (amber/emerald/red/info) are constant across candidates, slightly desaturated to sit in a neutral field.

**Candidate A — "Ink & Paper" (R2-Baseline; recommended).** Interactive colour is **navy itself**: primary buttons are deep navy fills, links are navy with underline-on-hover, focus rings cyan (the one cyan retention beyond brand marks). Cyan appears only in the logo, the focus ring, and the M13 success moment.
`--background #F7F7F5` (cooler off-white than v1's warm white) · `--card #FFFFFF` · `--card-subtle #F1F2F0` · `--foreground #10161F` (near-black navy) · `--body #3A424E` · `--muted #6B7480` · `--border #E4E6E4` · `--accent #16202E` (interactive navy) · `--accent-ink #16202E` · cyan `#00BDD6` reserved: `--ring`, logo, M13. Dark: `--background #0B0F14` · `--card #131922` · `--foreground #E9EAEC` · `--accent #D5D9DE` (inverted-ink buttons) · ring cyan desaturated.
*Character: the most minimal and editorial; monochrome confidence; risk: needs perfect typography because colour gives no help.*

**Candidate B — "Slate & Signal".** Neutral greys carry everything; **cyan survives as a thin signal** — never fills, only 1–2px underlines, active-tab indicators, selected-state hairlines, and small text-links. Buttons are navy (primary) / bordered (secondary).
Values as A, plus `--signal #00A8BF` used at ≤2px weights and small type only.
*Character: quietly branded; keeps a memory of v1; risk: discipline required or cyan creeps back.*

**Candidate C — "Deep Field".** Navy-forward: app shells (professional workspace, admin) run dark-navy surfaces *in light mode too* (sidebar already does), public pages stay off-white; creates a two-world feel (calm public marketplace / focused dark workspace).
*Character: most "futuristic instrument" feeling, pairs naturally with the living background; risk: heavier build (two lighting contexts in light mode), and contradicts "when in doubt, remove" unless executed with restraint.*

**Recommendation: A**, with B's thin-signal rule available as a garnish if pure monochrome tests too cold against T&T user expectations. C's workspace mood can be revisited post-launch without rework (it's a token-context change).

## 2A.3 Typography study

Display candidates (body stays Satoshi 400/500; **JetBrains Mono numerals are untouchable** — they are the brand's precision signature):

| Candidate | Display treatment | Character |
|---|---|---|
| T1 (baseline) | Satoshi **700**, tracking −0.01em, sizes unchanged | Same voice, less shout; zero new assets |
| T2 | Satoshi **500** display + generous sizes (+10%), tighter leading | The "fine-line" feel Gregg described; airy, editorial; test mobile legibility at 14–16px secondary sizes |
| T3 | New display face — a refined grotesk with light weights (e.g. General Sans Light/Medium from the same foundry ecosystem, self-hosted) over Satoshi body | The fullest "new + futuristic-minimal"; cost: font pairing risk, another asset |

**Recommendation: T2 first** (no new dependencies, most reversible), promoting hero sizes so lightness reads as intent, not weakness. Type scale token names unchanged; weights/tracking are token edits. Decision alongside palette on 28 July via the variants page (§2A.5).

## 2A.4 The signature moment — "the Field"

**Concept:** on app open (mobile) and the landing hero (web), a slow, generative field — abstract 3D forms suggesting *connection being made*: filaments/nodes drifting and occasionally linking, rendered in the neutral palette (navy depths, grey light, one rare cyan pulse). It should feel like watching something intelligent idle — the visual claim that TradeLynq is built for the future. Never literal (no houses/tools/maps), never busy.

**Production route (Q20 — RESOLVED, D52): hybrid, Jordan-owned.** Jordan (motion graphics) directs and produces the base loop using AI generative video tooling (Kling, Higgsfield, or similar — whatever renders the concept best within a ≈US$30–100 tool budget for the production month): 8–12s seamless loop, graded to the R2 palette, delivered as AV1/HEVC + poster frame in both theme tints. Engineering owns the lazy mount, the real-time parallax/pointer-drift layer, theme tinting, and the guardrail instrumentation below. Two loop treatments (calm-field / rare-pulse) land in the 28 July variants review. The rejected alternatives, for the record: full real-time WebGL (1–2 weeks specialist engineering — not worth it pre-launch) and a static commissioned asset (loses the living quality that is the point).

**Non-negotiable guardrails (these outrank the wow):**
1. **Content never waits.** The hero text/search and the app's first screen render immediately; the Field fades in *behind* content (M-series fade, 400ms) only after LCP. Poster frame first, motion after idle.
2. **Budgets hold** ([10 §10.4](10-QUALITY-ENGINEERING.md)): landing JS ≤ 90KB rule survives — route (b)/(c) assets stream lazily and don't count against JS; route (a) requires an explicit budget exception logged in [12](12-DECISIONS-AND-OPEN-QUESTIONS.md).
3. **`prefers-reduced-motion`:** static poster, full stop. **Data-saver / low battery:** static poster. **Mid-range Android:** must hold 60fps UI scrolling with the Field playing, else it self-disables (frame-time watchdog).
4. **One home only:** landing hero + app-open. It never appears behind working surfaces (dashboards, search results, forms). The splash usage replaces the current SplashScreen animation rather than stacking on it.
5. **Theme-native:** the Field reads correctly in both themes (tinting layer), and its palette comes from tokens, not baked colour.

**Acceptance:** LCP unchanged vs. no-Field baseline (±5%); zero CLS; reduced-motion verified; battery/thermal spot-check on a mid-range Android; the loop seam is invisible; a kill-switch flag disables it without deploy.

## 2A.5 Process to the 28 July decision

1. Build `/dev/direction` (staging-only): the landing hero + storefront header + dashboard snippet rendered in A/B/C × T1/T2/T3 permutations (9 tiles, both themes), plus two Field concept treatments (calm-field / rare-pulse variants) as loops.
2. Gregg reviews async (Discord thread), picks palette + type + Field treatment; taste notes captured.
3. Token values finalised same day; [02](02-DESIGN-SYSTEM.md) §2.1–2.2 values updated in the same PR; `/dev/direction` archived.
4. Logo untouched this round; a wordmark-weight review (matching the finer type) is queued as an H1 brand task, not a launch task.

## 2A.6 What R2 does *not* reopen

Radius hierarchy · spacing scale · elevation rules · motion physics and catalogue M1–M16 (the Field is additive under D34) · component contract and states · anti-slop covenant (which the Field must itself pass: it communicates *brand state*, and it is the sanctioned exception, singular) · mono numerals · status-colour law.

---

*Amends: [02 Design System](02-DESIGN-SYSTEM.md) · Decisions: D29–D34 in [12](12-DECISIONS-AND-OPEN-QUESTIONS.md) · [README](00-README.md)*
