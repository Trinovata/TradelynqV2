# 1. North Star — What V2 Is and the Bar It Must Clear

*The governing chapter of the V2 Build Plan. Every other chapter's specs derive from the principles here. When a spec is ambiguous, resolve it against this chapter. When a reviewer asks "is this done well enough?", this chapter is the rubric.*

---

## 1.1 The directive

Stated by Gregg on 16 July 2026, verbatim in spirit:

> **The V2 front end must be very clean, very minimal, and efficient — more professional, more personal, less "AI-developed" feeling. When in doubt, remove.**

And the ambition set for this plan: build **the best product possible** for both customers and professionals — web, mobile apps, and admin — with consistency and strong logic throughout. Not the easiest product; the best one. Detailed enough that an AI agent, a professional developer, or a student developer can execute any section without further context.

## 1.2 What "minimal" means here (and what it does not)

Minimal is **restraint executed obsessively**, not feature poverty:

- **Fewer elements, each perfect.** One accent colour used precisely beats five used loosely. Eight components used consistently beat thirty used once.
- **Typography and whitespace carry the hierarchy.** If a section needs a coloured box to feel organised, the type scale failed — fix the type, delete the box.
- **Motion only ever explains.** Every animation communicates a state change or spatial relationship. If pausing an animation loses no meaning, delete it.
- **Density where users work, air where users decide.** Dashboards and admin queues are allowed to be dense; marketing and decision points breathe.
- **Performance is design.** A 200ms-faster storefront is a better-designed storefront. Budgets in [§10](10-QUALITY-ENGINEERING.md) are acceptance criteria, not aspirations.
- Minimal does **not** mean: grey, timid, empty, or generic. The brand has a voice (warm white, navy, cyan, mono numerals, big Satoshi display) — V2 turns the volume of everything *else* down so that voice reads clearly.

## 1.3 The anti-slop covenant

The specific signatures of "AI-developed" design, banned everywhere (extending `DESIGN.md`):

1. Purple/violet/indigo gradients (violet lives only on the business-domain hero/header, solid).
2. Icon-in-coloured-circle as decoration; decorative blobs; wavy dividers; floating shapes.
3. The 3-column icon + bold title + two-line blurb feature grid.
4. Centred headings on every section; identical card grids repeated down a page.
5. Uniform border-radius on everything (the 4/8/12/16 hierarchy is law; inner = outer − gap).
6. Gradient primary buttons; glassmorphism; glow shadows.
7. Generic copy: "Unlock the power of…", "Your all-in-one solution", "seamless", "revolutionise". Copy states a specific fact or benefit, or it is cut.
8. Emoji in product UI. Lucide icons only, and only where they carry meaning.
9. Skeleton-less spinners on data surfaces; layout shift of any kind on load.
10. `transition: all`; animating layout properties; motion without `prefers-reduced-motion` guards.

**Review rule:** any PR exhibiting one of these is returned regardless of who or what wrote it.

## 1.4 Experience principles (per audience)

**For customers — confidence at speed.** A first-time visitor should reach a trustworthy professional's contact in under 60 seconds without an account. Every screen answers "why should I trust this person?" with evidence (verified badges, real reviews, real photos) — never with decoration. Mobile is the primary reality: one-handed use, bottom-reachable actions, data-light pages.

**For professionals — a calm operating desk.** The workspace opens on *what needs attention now* (new enquiries, quotes awaiting response, invoices overdue), not vanity stats. Every workflow that earns money (enquiry → quote → job → invoice) completes in the fewest possible taps, with AI drafting the writing. The product must feel like it respects a working person's time — because that is the subscription's justification.

**For admin — queue-driven, evidence-first.** Operations is a cockpit, not a website: queues with counts and SLA timers, every decision one screen with all evidence present, every action audit-stamped and reversible where safety allows. A moderation decision should take two minutes, not fifteen.

**For everyone — one system.** Web, mobile apps, and admin share the same tokens, the same component logic, the same vocabulary, the same state names. A customer who learns "pending → accepted" once understands it everywhere.

## 1.5 The quality bar, measurably

"World-class" is claimable when all of the following hold (each is expanded into acceptance criteria in its owning chapter):

| Dimension | Bar |
|---|---|
| Performance | LCP < 2.5s on mid-range Android over 4G on the five key public pages; INP < 200ms; CLS < 0.1; first-load JS < 200KB on public pages |
| Accessibility | WCAG 2.1 AA across all surfaces: 4.5:1 text contrast, full keyboard paths, focus visible, 44px touch targets, reduced-motion honoured |
| States | Zero data surface ships without designed loading (skeleton), empty (copy + action), and error (recovery) states |
| Consistency | 100% of colour/spacing/radius/type from tokens; zero hardcoded hex; numerals in mono everywhere |
| Dark mode | Complete on every surface via semantic tokens — designed, not inverted |
| Copy | Commonwealth English, Customer/Professional vocabulary, every empty state and error written by hand (no placeholders) |
| Trust | Every trust signal (badge, review, verification) backed by a server-enforced rule — no cosmetic trust |
| Craft | The details users feel but don't name: tabular numbers that align, focus rings that match brand, optimistic UI on saves, no flash of unstyled anything |

## 1.6 How to execute this plan

1. **Read order for builders:** this chapter → [02 Design System](02-DESIGN-SYSTEM.md) → your surface chapter (03–07) → [08 Flows](08-FLOWS.md) for anything crossing surfaces → [11 Roadmap](11-EXECUTION-ROADMAP.md) for sequencing.
2. **Verdicts vocabulary:** every existing surface is marked **Keep** (as is), **Refine** (visual/copy pass on existing structure), **Rebuild** (new structure, same job), **New**, or **Remove**. Verdicts are decisions, not suggestions.
3. **Acceptance criteria are the definition of done.** A checklist item unmet means the task is open. Reviewers review against the spec, not against taste.
4. **The spec is versioned.** Deviations discovered during build are fine — record them in [12 Decisions & Open Questions](12-DECISIONS-AND-OPEN-QUESTIONS.md) and update the spec in the same PR. Silent divergence is the only forbidden move.
5. **Existing strategic plans are incorporated, not overruled:** professional domain consolidation (staged, with its hard prerequisites), account-type strategy, WhatsApp thread schema, design-system remediation. Where this plan sequences them, the [roadmap](11-EXECUTION-ROADMAP.md) is authoritative.

---

*Next: [Design System](02-DESIGN-SYSTEM.md) · [Plan README](00-README.md)*
