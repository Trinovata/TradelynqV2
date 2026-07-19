# Team Brief — What This Folder Is and What Happened

*From Gregg, July 2026. Last you heard, I said I'd document the changes from TradeLynq V1 into what we'd build from the ground up as V2. This folder is that work, finished — and it went considerably further than documentation. Read this page, then the [README](README.md) navigation, then your reading path. Everything you need is inside; nothing external is required.*

---

## The short version

Over an intensive three-day working session with Claude (16–19 July), TradeLynq went from "a decent V1 with scattered docs" to **a fully specified V2 with a complete execution system**: a stakeholder book, a build plan detailed down to individual strings and animations, a step-by-step rebuild script, an AI workforce kit for the team, and a decisions register where every product call is numbered and challengeable. **96 files. No code was changed** — this is the blueprint layer, deliberately, so we build once instead of iterating forever.

## The major events, in order

**1. The two documentation suites (the original promise).** First, the **Master Document** (`master/`, 13 chapters) — the book of TradeLynq: business model, market, product, architecture, operations, team, and a **Money Map** with every inflow/outflow and its logic. Second, the **V2 Build Plan** (`v2/`, 19 chapters) — page-by-page specifications for the public site, customer portal, professional workspace, admin console, and both mobile apps, plus flow state machines, backend contracts, quality gates, and a phased roadmap. All of it grounded in the actual V1 code (every migration, route, and component verified), with every V1-vs-V2 verdict marked Keep / Refine / Rebuild / New / Remove.

**2. Big product decisions got made (D1–D58 in `v2/12`).** The headlines: the **Pioneer Programme** — our first 180 professionals (max 3 per category, so every category launches staffed) get 3 months entirely free; no permanent free tier. **Crossover pricing** — Registered Businesses pay tier + TTD $100/month flat forever; unregistered pays plain tier for 6 months, then + TTD $150 — so formalising becomes the cheaper long-run home, and our registration service is the bridge. **Design direction R2** — a cleaner, more neutral theme (deep navy ink, greys, off-white; cyan pulled back to accents; thinner type) replacing the cyan-heavy V1 look. **Mobile apps launch with the platform.** Admin moves to its own domain with owner/employee role permissions built before we hire. Reviews will show full star distributions with a fair dispute process. If you disagree with any decision — challenge it **by its D-number**; that's what the register is for.

**3. The detail tier (`v2/details/`, 17 files) — the part that makes AI-speed building possible.** Every user-facing string on every screen, written (all five surfaces, including every push notification and both app-store listings). Every API route with example requests, responses, and error cases. The complete admin permission matrix. The analytics event dictionary to full property depth. Component contracts down to TypeScript props. Every backend engine (billing, grace periods, Pioneer caps, the crossover machinery, notifications) specified to pseudocode. Building from these is transcription, not interpretation.

**4. The Rebuild Playbook (`REBUILD-PLAYBOOK.md`).** The step-by-step script from empty repo to launched platform — S-numbered steps, each with its spec reference and its verification command, covering backend, web, both apps, security hardening, launch, **and the parallel business/brand track** (beta ops, Pioneer recruitment, registration service, merch, the subsidy pursuit). The playbook file is its own tracker: sessions tick steps, and anyone can resume from the file alone.

**5. The First Shot kit (`first-shot-kit/`) — the AI workforce, for all of us.** Eleven specialist agents (planner, executor, backend, frontend, QA gate, docs, deploys, and a "define the experience before we build it" agent), each pre-routed to the right model tier, plus skills, fleet templates, an n8n automation starter, two crash courses for humans, and a 15-prompt library. Install it into a repo with one script (`first-shot-kit/install.ps1`) and your Claude sessions get the same expert setup I've been using. It's governed by an **Operating Manual** — a genuinely strict discipline document: no "done" without fresh evidence, every claim labelled as verified/recalled/guessed, a five-question self-test before anything ships.

**6. Infrastructure doctrine (`v2/17`).** Where data lives and why (US-East co-location for speed from Trinidad), backup and disaster-recovery targets, scaling thresholds with pre-decided responses, and the launch bulletproofing checklist — the "boring on purpose" foundation that lets a small team run like a big one.

## What this means for you

- **Devs (Zack, Yash, Zyden, Javed):** start at `DEV-START-HERE.md`, then your surface chapter in `v2/`, then its `details/` files. When you build, the strings, contracts, and acceptance criteria already exist — please use them rather than improvising, and flag gaps rather than silently diverging. Install the kit; the 20-minute playbook (`first-shot-kit/crashcourses/claude-code-playbook.md`) shows how we work with it.
- **Jordan:** the R2 design direction (`v2/02A`) needs your eyes — palette/type variants + the "Field" motion asset (there's a spec, and AI video tools are the approved production route). Logo weight review is queued to match the thinner type.
- **Sameer & Jordan:** the Pioneer Programme, launch content calendar, and category-fill recruitment are specified in the playbook's business track (S157–S166) and `master/03`.
- **Jermaine:** `master/13` (the Money Map) is yours to pressure-test — every number carries its logic, and the monthly actuals ritual is defined.
- **Everyone:** decisions live in `v2/12`. The open questions there (QC items) are the ones still waiting on humans.

## Timeline we're holding

Beta 22–23 July · design sign-off 28 July · mobile store submission 22 August · **public launch 7 September**. The roadmap (`EXECUTION-ROADMAP.md`) shows the gates between here and there.

*Questions → Discord, or challenge a D-number in writing. — Gregg*
