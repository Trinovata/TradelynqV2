# Claude Code Playbook — How the TradeLynq Team Ships With AI

*The 20-minute course for any teammate (dev or not) on working with Claude Code plus the First Shot kit. This is the human side of the operating model — the agents do the labour; you do the judgement.*

## 1. The mental model

Claude Code is a colleague with perfect recall of the docs, zero memory between sessions, and no taste guarantees. The kit fixes each: **skills** load context (`first-shot`), **agents** carry expertise + the house rules, **trackers** carry state between sessions, and **qa-gatekeeper** enforces taste and truth. Your job: state outcomes clearly, pick the right entry point, and judge results — never accept "done" without the evidence attached.

## 2. Session ritual (every time)

1. Open the session **in the repo you're changing** (agents/skills are per-repo).
2. First message: `/first-shot` (or "load first-shot context"), then your ask.
3. One outcome per session. Big thing? Ask for **task-master** to split it first; execute one task per session after.
4. Before accepting anything: the reply must contain fresh verification output (typecheck/lint/tests/screenshots). No evidence → say "run verify-done".
5. End: confirm the tracker row flipped and docs were touched (or "none needed" stated).

## 3. Which entry point (the routing card)

| You want… | Say / use |
|---|---|
| Status, what's next, is anything drifting | **project-steward** |
| A big thing broken into executable tasks | **task-master** |
| The next task done | **task-executor** ("run the next task from <tracker>") |
| An endpoint, migration, engine, payment logic | **backend-architect** |
| A page, component, polish, mobile screen | **frontend-craftsman** |
| A review before commit/PR/merge | **qa-gatekeeper** |
| Docs written or synced after a change | **docs-librarian** |
| Work fanned out / automated | **workflow-architect** (→ n8n jobs go to **n8n-builder**) |

Model picker: **Opus 4.8** is the default workhorse. **Sonnet** for mechanical/grounded work (the tracker's model column says which). Escalate to the strongest model only for genuinely hard judgement calls.

## 4. Prompting that works here (the five habits)

1. **Point at the spec, don't paraphrase it.** "Build §3.4 of docs/v2/03-SITE-PUBLIC.md" beats three paragraphs of your own description — the chapter is better than your summary.
2. **State the definition of done.** "Done = acceptance criteria in the chapter + typecheck/lint clean + both themes screenshotted."
3. **Constrain the blast radius.** "Touch only components/professional/ and its stories. No drive-by refactors."
4. **Demand evidence, not confidence.** Add "verify per verify-done before claiming completion" to anything that matters.
5. **Make it durable.** "Update the tracker row and note any flags" — so the next session (or the next person) needs zero chat history.

## 5. When usage limits hit (they will)

Everything is designed for it: work lands on disk immediately, trackers are the state, parts are sized so redoing one is cheap. If a fleet dies → run the same tracker inline, one part per session. If your session dies mid-part → next session redoes that part. Never try to "recover" a dead chat; recover from the tracker. (Full discipline: `skills/fleet-dispatch`.)

## 6. What stays human (do not delegate these)

Merging PRs · anything touching real money or pricing sign-off · counsel/legal items · the open questions in the decisions register (Q/QC numbers — those are Gregg's) · taste calls the R2 process reserves for Gregg · sending anything to customers. Claude drafts; humans pull the trigger on the irreversible.

## 7. Red flags that mean stop and re-read this playbook

The session is redesigning while building (plan first — `plan-then-execute`) · "should work" anywhere near a completion claim · a second task starting before the first is verified · copy being invented that a copy deck already wrote · an agent editing files outside its stated scope.
