# First Shot Resources

**The TradeLynq AI workforce kit.** Agents, skills, workflow templates, n8n automations, crash courses, and a prompt library — distilled from the best of the skill definitions already built and imported across the TradeLynq repos (`tradelynq-*` domain skills, the superpowers process skills, the design-craft set) and hardened with everything learned running the documentation programme. Drop these into any repo's `.claude/` and a developer — or Claude working alone — operates at expert level from the first prompt. That's the name: get it right on the first shot.

*Assembled 18 July 2026. Works with Claude Code (any interface). Model guidance throughout assumes Opus 4.8 as the workhorse, Sonnet where it's sufficient, exactly per the execution policy in `docs/v2/details/TASKS.md`.*

---

## What's inside

| Folder | Contents | Use it for |
|---|---|---|
| `agents/` | 11 agent definitions (`.md` with frontmatter, **model-routed**) | Install into `<repo>/.claude/agents/` — they become invocable subagents with the Task/Agent tool, each an expert with TradeLynq's rules baked in |
| `skills/` | 5 skills (`<name>/SKILL.md`) | Install into `<repo>/.claude/skills/` — **operating-manual (the constitution — read first)**, context loading, plan-then-execute, verification, fleet dispatch |
| `workflows/` | 2 Workflow-tool script templates + guide | Multi-agent orchestration runs (build fleets, review fleets) with the wave/limit contingency built in |
| `n8n/` | Crash course + importable starter flow | Business automation: TradeLynq's Enterprise webhooks → n8n → WhatsApp/email/sheets |
| `crashcourses/` | 2 human-side courses | Onboarding devs onto Claude Code + the stack, fast |
| `prompts/` | The prompt library | Copy-paste prompts for the 15 most common tasks |
| `install.ps1` | Installer | Copies agents+skills into a target repo's `.claude/` |

## Install (per repo)

```powershell
# From this folder:
.\install.ps1 -Target "C:\Users\Gregg\Dev\Tradelynq\Tradelynq"       # web repo
.\install.ps1 -Target "C:\Users\Gregg\Dev\Tradelynq\Tradelynq-App"   # mobile repo
```

Or manually: copy `agents/*` → `<repo>/.claude/agents/`, and each `skills/<name>/` folder → `<repo>/.claude/skills/<name>/`. Restart the Claude session; agents appear as subagent types, skills via `/<name>`.

## The operating model (how the pieces fit)

```
Gregg / a dev states an outcome
        │
   experience-definer ── DEFINE TWICE, BUILD ONCE: locks the experience (journey, screens,
        │                copy, states, contracts) before anything enters a tracker —
        │                consumer experience & convenience are the hard-coded top priority
        │
   project-steward  ──── keeps docs, decisions register, and status true; audits weekly
        │
   task-master      ──── turns the locked definition into a TASKS table (bite-sized,
        │                prioritised, completion-first, sized for one session each)
        │
   task-executor    ──── takes the topmost open task; loads first-shot context;
        │                builds; hands to qa-gatekeeper before claiming done
        │
   experts on call: backend-architect · frontend-craftsman · qa-gatekeeper · docs-librarian
   scale on demand: workflow-architect designs fleets → workflows/ templates run them
   business automation: n8n-builder wires TradeLynq webhooks → real-world actions
   ship & survive:  release-captain owns deploys, go/no-go, rollback, incidents
```

## Model routing (context & cost management — the standing policy)

**Judgement gets Opus 4.8; grounded execution gets Sonnet.** Each agent's frontmatter carries its `model:`; the tracker's per-task model column overrides for individual tasks.

| Opus 4.8 (judgement) | Sonnet (grounded) |
|---|---|
| experience-definer — definition prevents iterations | project-steward — status/audit against trackers |
| task-master — decomposition quality is leverage | task-executor — executes well-specced tasks (tracker column overrides) |
| backend-architect — money, security, invariants | docs-librarian — sync, lexicon, drift |
| frontend-craftsman — taste, the covenant | n8n-builder — pattern-following flows |
| qa-gatekeeper — must out-think the builder | release-captain — checklists + literal speed in incidents |
| workflow-architect — leverage-on-leverage | |

## Quality bar (applies to everything produced with this kit)

0. **The Operating Manual is the constitution** (`skills/operating-manual/`) — the five-question self-test before anything ships, the impostor scan on every draft, every claim labelled verified/recalled/constructed inside its sentence, answer-then-reasoning-then-risk shape. Where it conflicts with anything else in the kit, it wins.
1. **Evidence before claims** — no "done" without fresh command output proving it (`skills/verify-done`).
2. **The canon is law** — pricing from `lib/constants/pricing.ts`, Commonwealth English, `TTD $X,XXX`, Customer/Professional vocabulary, RLS + zod + auth-first, semantic design tokens. Every agent carries the canon; `skills/first-shot` loads the full context.
3. **Completion-first sizing** — a session only takes what it can finish; big work is pre-split (the `docs/v2/details/TASKS.md` policy, generalised).
4. **Documentation moves with the code** — behaviour changes touch docs in the same PR, or state "none needed" (`docs-librarian` enforces).
5. **Usage-limit contingency always on** — fleets run in waves with abort-on-full-wave-failure; every unit of work lands on disk immediately; any session can resume from the trackers alone.

## Source lineage (what was blended)

- `tradelynq`, `tradelynq-backend`, `tradelynq-frontend`, `tradelynq-qa`, `tradelynq-db`, `tradelynq-cofounder`, `tradelynq-analytics` — the domain truth: route-guard sequence, rate-limiter table, Codex-first review prompt, client rules, KPI sources.
- `verification-before-completion`, `writing-plans`, `executing-plans`, `dispatching-parallel-agents`, `subagent-driven-development`, `systematic-debugging`, `test-driven-development`, `kw-task-management`, `document-release` — the process discipline.
- `impeccable`, `taste-skill`, `emil-design-eng`, `ui-ux-pro-max` (App repo) — the design craft rules.
- The documentation programme itself (`docs/v2/` + `details/`) — the deepest source: agents cite chapters and detail files as their specs.
