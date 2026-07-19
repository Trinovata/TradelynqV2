# Prompt Library — Copy-Paste Prompts for the 15 Most Common Tasks

*Paste, fill the ⟨brackets⟩, send. Every prompt already carries the house guardrails (context load, evidence, tracker durability) so quality doesn't depend on remembering them. Pair with `crashcourses/claude-code-playbook.md` for the routing logic.*

## Working the trackers

**1 — Run the next increment**
> Load first-shot context. Then act as task-executor on `⟨docs/v2/details/TASKS.md⟩`: take the topmost open task, confirm you can finish it this session (if not, split via task-master instead), build it to its acceptance criteria, verify with fresh command output, flip the tracker row with date + flags, and stop after one task.

**2 — Break something big down**
> Load first-shot context. Act as task-master: turn ⟨outcome⟩ into a TASKS tracker in the house format — completion-first sizing, foundational-first priority, model column, dependencies, Done-when with verification commands, and the usage-limit contingency block. Save to `docs/plans/⟨date-name⟩.md` and show me the status table.

**3 — Where are we?**
> Act as project-steward: give me Now / Next / Blocked / Drift / Dates-check against the trackers and git reality. Verify at least two claimed-done items against their artefacts while you're in there.

## Building

**4 — Build a page/section from spec**
> Load first-shot context. Act as frontend-craftsman. Build ⟨§X.Y⟩ of `⟨docs/v2/03-SITE-PUBLIC.md⟩` exactly: components from the primitive contracts, every string from `⟨details/copy-*.md⟩`, all states, both themes, 375px-first, motion only from the catalogue. Touch only ⟨paths⟩. Done = the section's acceptance criteria + typecheck/lint clean + screenshots both themes at 375 and 1280. Then hand your diff to qa-gatekeeper.

**5 — Add an endpoint**
> Load first-shot context. Act as backend-architect. Implement `⟨METHOD /api/...⟩` per `⟨details/api-*.md §N⟩`: full route sequence (rate limit → ⟨guard⟩ → zod → RLS client), taxonomy error codes with the exact shapes in the pack, idempotency ⟨key⟩, guard tests for wrong-role/unauth/gate cases. Done = tests green + typecheck/lint clean + the api pack updated if the contract moved.

**6 — Write a migration**
> Load first-shot context. Act as backend-architect. Migration for ⟨change⟩: RLS enabled+forced+policies in the same file, indexes on new FK/filter columns, down-script if destructive, `types/database.ts` regenerated. Apply on a scratch/staging DB and show the output before calling it done.

**7 — Implement an engine piece**
> Load first-shot context. Act as backend-architect. Implement `⟨§N⟩` of `docs/v2/details/backend-processes.md` exactly as specified — algorithm, idempotency key, failure modes, heartbeat, analytics events. Deviations become Flags, not silent choices. Done = the section's acceptance criteria with test evidence.

## Quality

**8 — Pre-commit gate**
> Act as qa-gatekeeper on my uncommitted diff: contextual review against the reject list (severity-tagged, file:line, verified against the actual code), then the mechanical gate fresh — typecheck, lint, build if production-facing. Verdict PASS / PASS WITH NOTES / FAIL with the evidence quoted.

**9 — Review a PR**
> Act as qa-gatekeeper on PR ⟨#⟩ (`gh pr diff ⟨#⟩`): same protocol, plus check the docs-touched contract and tracker rows. FAIL on any BLOCKER/HIGH regardless of the deadline.

**10 — Hunt a bug properly**
> Load first-shot context. Bug: ⟨symptom, repro⟩. Systematic-debugging rules: reproduce first, trace to root cause with evidence, no fix until the cause is proven, then the minimal fix + a regression test that fails before and passes after. Show both runs.

## Documentation & ops

**11 — Sync docs after a change**
> Act as docs-librarian on ⟨diff/PR/description⟩: map every behaviour change to its owning docs (chapters, detail files, glossary, CLAUDE/DESIGN, handbook regen), update them, sync TradeLynq-Docs, and report files touched or "none needed" with why.

**12 — Weekly audit**
> Act as project-steward, audit loop: verify tracker ✅s against artefacts, PR/CI staleness, docs-vs-commit drift, unregistered decisions. Output verified / drifted / missing with one assigned action each, and execute the unambiguous fixes now.

## Scale & automation

**13 — Design a fleet**
> Act as workflow-architect: design the orchestration for ⟨work⟩ using the fleet-dispatch rules — harness choice justified, brief + tracker on disk, waves ≤5 with abort, verify stage, cost order-of-magnitude, and the limit-contingency story. Produce the script from `workflows/build-fleet.js` (or the tracker pair if incremental fits better).

**14 — Build an n8n automation**
> Act as n8n-builder: build the ⟨flow⟩ per the crash-course standards — signature verification, dedupe, quiet-hours gate if it messages humans, explicit error branch, secrets in credentials, copy from the decks. Deliver the importable JSON + the one-page flow doc, and state plainly what breaks (nothing product-critical) if n8n is down.

**15 — Resume after a dead session / limit hit**
> Load first-shot context. Read `⟨tracker⟩` and the last entries of `docs/EXECUTION-ROADMAP.md`. Tell me exactly where things stand from disk alone (no chat assumptions), then continue as task-executor from the topmost open item.
