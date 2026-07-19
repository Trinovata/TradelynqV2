# TradeLynq — Developer Start Here

**Hand a new developer this one file.** From here they can get access to every repository, pull all the documentation, set up each project locally, and know the rules before their first commit. TradeLynq is a professional-services marketplace for Trinidad & Tobago — a web platform, two mobile apps, and an admin console, all on one Supabase backend.

*Last updated: 18 July 2026. If a link or branch here is stale, the live truth is in the repos below.*

---

## 0. First: get access

All repositories live under the **`Trinovata`** GitHub organisation. Before you can clone anything private, **Gregg must add you to the Trinovata org** (send him your GitHub username). You'll also need to be on the team **Discord** (ask Gregg for the invite) — that's where day-to-day coordination happens.

You need installed: **Git**, **Node.js 20 LTS or newer** (the repos don't pin a version; Node 20/22 LTS is safest — very new releases like 25 can trip up some tooling), **npm**, and — for mobile — the **Expo** toolchain and either **Expo Go** on your phone or an iOS/Android simulator.

---

## 1. The three repositories

| Repo | Clone URL | What it is | Active branch |
|---|---|---|---|
| **Web platform** | `https://github.com/Trinovata/TradeLynq` | Next.js web app: public marketplace, customer & professional portals, admin console, all API routes, database migrations | `prelaunch` (active dev) · `main` (stable) |
| **Mobile apps** | `https://github.com/Trinovata/Tradelynq-App` | Expo / React Native monorepo: `apps/customer`, `apps/business`, `packages/shared` | `fix/expo-sdk-54-build-setup` (current) |
| **Umbrella / docs** | `https://github.com/Trinovata/TradelynqV2` | Top-level repo holding the portable documentation folder (`TradeLynq-Docs/`) | `main` |

Clone them side by side:

```bash
git clone https://github.com/Trinovata/TradeLynq.git
git clone https://github.com/Trinovata/Tradelynq-App.git
# docs umbrella (optional — the docs also live inside the web repo, see §2)
git clone https://github.com/Trinovata/TradelynqV2.git
```

> Note for Gregg: the web repo's `origin` currently points at the personal `greggalej-spec/TradeLynq` URL (it redirects to `Trinovata/TradeLynq`), and there's also a `Trinovata/Tradelynq-Website` remote configured. Devs should use **`Trinovata/TradeLynq`** — that's where the active `prelaunch` branch and the docs PR live. Confirm the Website remote isn't a second canonical copy.

---

## 2. Get the documentation (read this before writing code)

The complete product documentation — the stakeholder book, the full V2 build plan, and the deep per-file implementation specs — is your source of truth for *what to build and how*.

**Where it is:**
- **Inside the web repo** at `docs/` — currently in **[PR #38](https://github.com/Trinovata/TradeLynq/pull/38)** (branch `docs/v2-documentation-suite`). Once merged it's on `main`. To read it now: `git fetch origin && git checkout docs/v2-documentation-suite` then open `docs/`.
- **As a portable folder** `TradeLynq-Docs/` in the umbrella repo — **[PR #1](https://github.com/Trinovata/TradelynqV2/pull/1)** (branch `docs/portable-documentation-folder`). This is the zip-and-go copy; every internal link works offline.

**Read in this order:**
1. `docs/EXECUTION-ROADMAP.md` — the one-page map of everything: what the product is, every decision, the staged plan to the 7 September launch.
2. `docs/master/01-EXECUTIVE-SUMMARY.md` → `docs/master/` — the business and product overview.
3. `docs/v2/01-NORTH-STAR.md` and `docs/v2/02-DESIGN-SYSTEM.md` — the quality bar and the design system every screen uses.
4. Your surface chapter: `03-SITE-PUBLIC` / `04-SITE-CUSTOMER` / `05-SITE-PROFESSIONAL` / `06-ADMIN-CONSOLE` / `07-MOBILE-APPS`.
5. The matching **detail files** in `docs/v2/details/` — verbatim copy decks, API request/response examples, component prop APIs, the analytics event dictionary, admin permissions, and backend process specs. These are written so you (or an AI assistant) can implement without asking questions.

---

## 3. Set up the web platform (`Trinovata/TradeLynq`)

**Stack:** Next.js 16 (App Router, TypeScript strict) · Supabase (PostgreSQL + RLS + Auth + Storage) · Tailwind CSS + CVA · Radix UI · react-hook-form + zod · Resend email · Stripe/WiPay payments · Vercel hosting · Sentry + PostHog.

```bash
cd TradeLynq
git checkout prelaunch          # active development line (or 'main' for stable)
npm install
cp .env.example .env.local      # then fill in real values — see §5
npm run dev                     # http://localhost:3000
```

**Commands you'll use:**
```bash
npm run dev            # local dev server
npm run typecheck      # TypeScript — must pass with zero errors before pushing
npm run lint           # ESLint — must pass with zero warnings before pushing
npm run build          # production build (run before merging anything production-facing)
npm run format         # Prettier
npx supabase db push   # apply database migrations (only when you've written one)
```

---

## 4. Set up the mobile apps (`Trinovata/Tradelynq-App`)

**Stack:** Expo / React Native monorepo (npm workspaces) — a Customer app and a Business app sharing `packages/shared`.

```bash
cd Tradelynq-App
git checkout fix/expo-sdk-54-build-setup   # current working branch — confirm on Discord
npm install                                # installs all workspaces from the root
cp .env.example .env                        # fill in real values — see §5
npm run customer     # start the Customer app (Expo)
npm run business     # start the Business app (Expo)
npm run typecheck    # across all workspaces
npm run lint
```

Scan the Expo QR code with **Expo Go** on your phone, or press `i` / `a` to open an iOS / Android simulator. See the repo's `README.md` and `CONTRIBUTING.md` for any device-specific or EAS build steps.

---

## 5. Environment & secrets (important)

- Every project ships a **`.env.example`** listing the variable **names** you need. The web app's include `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CRON_SECRET`, `NEXT_PUBLIC_APP_URL`, the WiPay/FAC payment keys, and others (plus Stripe / Anthropic / Upstash / Sentry / PostHog keys the code uses — check the file and ask if one's missing).
- **The real values come from Gregg**, shared securely — never posted in Discord/plaintext, never committed.
- `.env`, `.env.local`, and anything with secrets are **git-ignored**. Do not commit them. Do not paste keys into code, issues, or chat.

---

## 6. The rules every dev must know (non-negotiable)

These are enforced in review. The full version is in each repo's **`CLAUDE.md`** and the web repo's **`DESIGN.md`** — read both; they're short.

- **Never commit to `main`/`prelaunch` directly.** Branch, open a PR, get a review.
- **`npm run typecheck` and `npm run lint` must pass** before you push.
- **Language:** Commonwealth / T&T English (colour, organisation, enquiry). Currency is always `TTD $X,XXX` — never bare numbers, never USD in the UI. The people on the platform are **"Customers"** and **"Professionals"** — never "gig workers", "service providers", "tradespeople", or "contractors".
- **Backend:** no database migration without RLS policies; API routes validate input with **zod** and check auth **before** any database access; the Supabase service-role key is **server-only**, never in client code.
- **Frontend:** read `DESIGN.md` before any UI work; no hardcoded hex colours (use tokens); every new piece of UI needs loading, empty, and error states.
- **WhatsApp** is a primary contact/support channel in T&T — preserve it in customer and professional flows.

---

## 7. Who reviews what, and where work is tracked

- **Web PRs** (`Trinovata/TradeLynq`) → reviewed by **Zack Narine** (lead) and **Yash Ramlakhansingh**.
- **Mobile PRs** (`Trinovata/Tradelynq-App`) → reviewed by **Zyden Warris** (lead) and **Javed Ishmael**.
- **Tasks / issues:** GitHub Projects under the Trinovata org. **Comms:** Discord.
- Product/strategy questions → Gregg. Design questions → start with `DESIGN.md` and the `docs/v2/02` design system.

---

## 8. Open documentation PRs (for reviewers)

| PR | Repo | What |
|---|---|---|
| [#38](https://github.com/Trinovata/TradeLynq/pull/38) | Trinovata/TradeLynq | The full docs under `docs/` (source of truth) |
| [#1](https://github.com/Trinovata/TradelynqV2/pull/1) | Trinovata/TradelynqV2 | The portable `TradeLynq-Docs/` folder (distribution copy) |

Merging PR #38 puts the documentation on the web repo's `main`, at which point §2 step 1 just becomes "open `docs/` on `main`."

---

*That's everything needed to get the files and get running. When in doubt, the `docs/EXECUTION-ROADMAP.md` in the web repo is the master index to the rest.*
