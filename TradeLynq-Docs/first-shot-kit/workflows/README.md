# Workflow Templates

Runnable scripts for Claude Code's **Workflow tool** — multi-agent orchestration with the house patterns built in: waves of ≤5, abort-on-full-wave-failure, artefact-first agents, disk-based trackers, verify stages. Read `skills/fleet-dispatch/SKILL.md` for the discipline; these are its executable forms.

## How to run one

In a Claude Code session (Workflow tool available), either paste the script into a `Workflow` call's `script` input, or save it and invoke with `{scriptPath: "<absolute path>"}`. Runs execute in the background; results arrive as a task notification. **Before launching:** the tracker (TASKS-format) and brief file the script points at must exist on disk — agents read those, not your chat.

| Template | Shape | Use for |
|---|---|---|
| `build-fleet.js` | tracker-driven authors in waves → verify stage | Producing N specced artefacts (detail files, migrations-from-spec, test suites, copy decks) |
| `review-fleet.js` | dimension reviewers → adversarial verification of each finding | Reviewing a diff/PR/branch across independent lenses without plausible-but-wrong noise |

## Adapting a template (the only three things you normally edit)

1. **The `TRACKER` / `BRIEF` paths** — point at your task table and authoring brief.
2. **The `TASKS` array / `DIMENSIONS` array** — the units of work (keep each ≤ one-session scope, model column honoured via `model: 'opus'` or omit for inherit; `'sonnet'` for mechanical units).
3. **The verify prompts** — what the gate checks for this particular run.

Never remove: the wave loop, the abort-on-zero check, the `.filter(Boolean)` on results, the instruction that agents write their file BEFORE composing their return. Those are the scars — see `skills/fleet-dispatch` §recovery for why.

## Cost + capacity notes

State the order of magnitude before launching (units × model tier). If a whole wave fails with a spend-limit error, the script aborts by design — the same tracker then executes inline, one part per session, with zero rework. Completed rows are never re-run: agents are instructed to skip (or rewrite-from-read) files that already exist and pass validation.
