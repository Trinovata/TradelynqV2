# Documentation Programme — Wrap-Up Tracker

*The complete list of what remains to finish the documentation programme, itemised into blocks each completable in one session. **If a session dies or limits hit, say "continue" — the next session reads this file, takes the topmost ⬜, completes it, ticks it with a date, and stops or continues.** No block depends on chat memory. Execution rules: `docs/v2/details/AUTHORING-BRIEF.md` for authored files; verify-done for everything; sync rule in W8.*

**Gap audit source:** full-session review, 19 July 2026. When all blocks are ✅, the programme is complete and only the [REBUILD-PLAYBOOK](REBUILD-PLAYBOOK.md) remains.

| # | Block | Size | Status |
|---|---|---|---|
| W1 | Folder-guidance READMEs (details/, reference/, kit subfolders) | S | ✅ 19 Jul |
| W2 | `details/components-patterns.md` (detail task 12 — playbook S074 depends on it) | L | ✅ 19 Jul |
| W3 | `details/motion-implementation.md` (detail task 14) | L | ✅ 19 Jul |
| W4 | V1 lexicon verification pass over ALL 15+ detail files (grep sweep + surgical fixes) | M | ✅ 19 Jul — clean (all hits rule-quotations) |
| W5 | V2 consistency pass (pricing/crossover/Pioneer numbers, status law, error codes, motion IDs, event names, capability keys across all details files; specialised file wins) | M | ✅ 19 Jul — one fix (see log) |
| W6 | Harvest Flags from copy-public / copy-professional / copy-admin / copy-mobile into [EXECUTION-ROADMAP §7](EXECUTION-ROADMAP.md) reconciliation ledger (copy-customer already done); D-entries where a flag is a decision | M | ✅ 19 Jul (mobile F1–F8 triaged incl. the two-scheme deep-link correction; other decks use inline (current)/(V2) markers) |
| W7 | Status refresh: EXECUTION-ROADMAP Stage A counts, playbook cross-reference, `details/TASKS.md` rows for 12/14/V1/V2 | S | ✅ 19 Jul |
| W8 | Full sync → `TradeLynq-Docs` (changed docs + re-copy `First Shot Resources` → `first-shot-kit`) + file-count verify | S | ✅ 19 Jul — master folder 93 files |
| W9 | Memory refresh (`project_documentation_suites.md`: kit, playbook, operating manual, blueprint, D56–D58) | S | ✅ 19 Jul |
| W10 | Update PR branches: add all post-PR docs (playbook, blueprint, detail files 6–15, kit) to PR #38 (web `docs/`) and PR #1 (portable folder) — push authorised per the established PR pattern; skip if Gregg prefers fresh PRs | M | ⬜ |

## Block definitions (self-contained)

**W3 — motion-implementation.md.** Per `details/TASKS.md` task 14 definition verbatim: M1–M16 + Field mount — exact CSS (cubic-beziers), the full `lib/motion.ts` TS module, reduced-motion variants, RN Reanimated configs, per-motion usage examples, the Field lifecycle (poster→idle→fade, watchdog, kill-flag, theme tint), and the V1 deletion list (glide-up, border-beam, shimmer-slide, gradient-x, spin-slow) with grep-found locations in the current codebase. Done when: file complete per AUTHORING-BRIEF format with Flags section; TASKS.md row flipped.

**W4 — lexicon pass.** Grep set over `docs/v2/details/*`: banned vocabulary (gig worker|service provider|tradespeople|contractor), American spellings (color|organization|recognize as words in copy), bare `$` amounts without TTD in UI strings, placeholder text (lorem|TODO copy|TBD), emoji in UI copy strings, literal hex/colour names where tokens required, "seamless"/"unlock the power". Fix unambiguous hits surgically (rule-quotations don't count); log real fixes at the bottom of this file. Done when: grep clean or every hit justified.

**W5 — consistency pass.** Cross-check all details files against the canonical facts in AUTHORING-BRIEF (§Canonical facts): 5-tier pricing, crossover ($100 flat / 6 paid months / $150), Pioneer (180 / 3-per-category / 7 Jan 2027 / fee applies), D54 limits (600/1,000), status→colour law, the 12 error codes only, M1–M16 only, event names (analytics-events.md wins), API field names (api-* win), capability keys (admin-permissions.md wins). Fix mismatches per the precedence; escalate genuine conflicts as QC items in `v2/12`. Done when: each fact verified present-and-consistent or fixed; findings logged below.

**W6 — flags harvest.** Read the Flags/verification sections of the four decks (copy-mobile §16 F1–F8 is the model), triage each flag: V2-build-confirmed / copy-adoption / decision-needed (→ D or QC entry) / recorded-no-action — append the triaged list to EXECUTION-ROADMAP §7 in the same format as the copy-customer entries. Done when: §7 covers all five decks.

**W10 — PR refresh.** In the web repo: worktree off `docs/v2-documentation-suite`, copy current `docs/` over, commit "docs: programme completion — playbook, blueprint, detail tier, wrap-up", push. In the parent: on `docs/portable-documentation-folder`, copy current `TradeLynq-Docs/` over, commit, push. Verify both PRs show updated file counts. (Established pattern from the original PR creation; if anything looks off — conflicts, review comments — stop and report instead.)

## Fix log (appended by W4/W5 executors)

- W5 (19 Jul): `AUTHORING-BRIEF.md` canonical error-code list was missing `PAYMENT_REQUIRED` (present in `v2/09 §9.1` and used correctly by `copy-public.md` §error table). Brief amended — the chapter is the specialised source and wins.
- W4 (19 Jul): zero real violations across all 17 detail-folder files; every grep hit was a rule-quotation, a CSS property name (`border-color`), or the no-lorem instruction itself.
- Verification rows V1/V2 in `details/TASKS.md` flipped ✅ accordingly.
