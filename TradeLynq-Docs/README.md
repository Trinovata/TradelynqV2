# TradeLynq — Master Folder

**Everything TradeLynq in one portable folder: the documentation, the build script, the AI workforce kit, and the operating doctrine.** Zip it, upload it to GitHub, hand it to a developer, or point an AI assistant at it — this folder is self-contained, every internal link works offline, and nothing here is fluff.

*85 files · Assembled from the TradeLynq documentation programme, July 2026 · The living originals are in the `Tradelynq` repo under `docs/`; if this copy and the repo differ, the repo is current.*

---

## Navigation — where everything lives

```
TradeLynq-Docs\
│
├─ README.md                ← you are here (the navigation front door)
├─ DEV-START-HERE.md        ← hand a NEW DEVELOPER this one file: repos, access, setup, rules
├─ EXECUTION-ROADMAP.md     ← the MAP: what TradeLynq is, every decision, stages & gates to launch
├─ REBUILD-PLAYBOOK.md      ← the BUILD SCRIPT: S-numbered steps, empty repo → launched platform
│                              (its own tracker — sessions tick steps here)
│
├─ master\                  ← THE STAKEHOLDER BOOK (13 chapters + index)
│    00-INDEX … 13-MONEY-MAP     business model, market, product, architecture, operations,
│                                 team, roadmap, glossary, and every dollar in/out with its logic
│
├─ v2\                      ← THE BUILD PLAN (19 chapters) — what to build and exactly how
│    00-README … 17-INFRASTRUCTURE-BLUEPRINT
│    01 north star & quality bar · 02/02A design system + R2 direction · 03–07 page-by-page
│    specs (public/customer/professional/admin/mobile) · 08 flow state machines · 09 backend
│    contracts · 10 quality gates · 11 phased roadmap · 12 DECISIONS REGISTER (D1–D58 + open
│    questions) · 13 analytics doctrine · 14 ads platform · 15 registration service ·
│    16 community concept · 17 infrastructure blueprint & scaling doctrine
│    │
│    └─ details\            ← THE IMPLEMENTATION TIER — for AI builders: verbatim copy decks
│         (every string, all five surfaces), API example packs (every route, every error),
│         admin permission matrix, analytics event dictionary, component APIs, backend engine
│         specs · AUTHORING-BRIEF.md + TASKS.md = how the remaining files get written
│
├─ first-shot-kit\          ← THE AI WORKFORCE KIT — implementable by your team (see below)
│    agents\ (11)  skills\ (6)  workflows\ (2)  n8n\  crashcourses\  prompts\  install.ps1
│
└─ reference\               ← point-in-time deep references from the codebase (schema, API,
                               architecture, business rules, DESIGN.md) — superseded on conflict
                               by master\ and v2\, kept for their column-level depth
```

## Reading paths (pick yours)

| You are… | Read, in order |
|---|---|
| **Anyone, first time** | This page → `EXECUTION-ROADMAP.md` |
| **A new developer** | `DEV-START-HERE.md` → `master/01` → `v2/01` → `v2/02` → your surface chapter → its `details/` files |
| **An investor / stakeholder** | `master/01` → `master/02` → `master/03` → `master/13` (the Money Map) → `master/11` |
| **A designer** | `v2/01` (the anti-slop covenant) → `v2/02` + `v2/02A` (the R2 direction) → `v2/03` |
| **The AI rebuilding the app** | `first-shot-kit/skills/operating-manual` → `REBUILD-PLAYBOOK.md`, execute the next unticked block |
| **Ops / support** | `master/09` → `v2/06` (admin cockpit) → `first-shot-kit/n8n/crashcourse.md` |
| **Deciding anything** | `v2/12-DECISIONS-AND-OPEN-QUESTIONS.md` first — decisions are numbered (D1–D58); challenge by number, never silently diverge |

## The First Shot kit — install it for your team (2 minutes)

The kit turns any Claude Code session into a routed expert workforce: **11 agents** (project-steward, task-master, task-executor, experience-definer, backend-architect, frontend-craftsman, qa-gatekeeper, workflow-architect, n8n-builder, docs-librarian, release-captain — each pre-routed to Opus or Sonnet), **6 skills** (led by the **Operating Manual — the constitution**: the five-question self-test, the impostor scan, verified/recalled/constructed labelling), workflow fleet templates, the n8n automation kit, two crash courses, and a 15-prompt library.

```powershell
cd .\first-shot-kit
.\install.ps1 -Target "C:\path\to\Tradelynq"        # web repo
.\install.ps1 -Target "C:\path\to\Tradelynq-App"    # mobile repo
```

Restart the Claude session in that repo; agents and skills appear automatically. Humans start with `first-shot-kit/crashcourses/claude-code-playbook.md` (20 minutes) and the prompt library.

## Ground rules for anyone using this folder

1. **Precedence:** live code beats these documents on *what exists today*; these documents beat the code on *what V2 builds*. Inside the folder: the Operating Manual wins over everything → then the more specific document wins (`details/` file > `v2/` chapter > `master/` book > `reference/`).
2. **Decisions live in one place** — `v2/12` as D-numbers. New material decisions get appended there in the same change. The open questions there are Gregg's alone.
3. **Language, always:** Commonwealth English · money as `TTD $X,XXX` · the people are **Customers** and **Professionals** — never "gig workers", "service providers", "tradespeople", or "contractors".
4. **Definition of done** = the acceptance criteria in the owning chapter + the quality bar in `v2/01` + the Operating Manual's self-test. Reviewers review against the spec, not taste.
5. **Every feature enters through the pipeline:** define (experience-definer, consumer convenience first) → task (task-master) → build (executors) → verify (qa-gatekeeper). No side doors — that is what keeps iterations near zero.
