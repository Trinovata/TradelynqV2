# 6. Admin Console — Operations Cockpit Specification

*The V2 admin thesis: TradeLynq's 18 flat admin pages become a **queue-driven operations cockpit** run by a part-time team. Design targets: any moderation decision in under 2 minutes with all evidence on one screen; every queue's health visible at a glance with SLA timers; every action audited and, where safe, reversible. Density is welcome here — admin is the one surface where "minimal" means minimal friction, not maximal whitespace.*

**Shell:** independent admin layout (navy sidebar, always dark-on-navy regardless of theme): **Queues** (Approvals, Verification, KYC, Youth, Reviews, Disputes, Registration, Orders) each with live mono count chips · **Directory** (Professionals, Customers, Users) · **Commercial** (Subscriptions, Ads) · **Platform** (Activity, Analytics, Audit, Diagnostics). Top bar: global search (⌘K CommandPalette — users/professionals by name, email, phone, slug) + admin identity. All data via service-role client; **every mutation writes `admin_audit_log`** and shows a confirmation Toast with an audit reference.

---

## 6.1 Admin home `/admin` — **Rebuild**

Not stat tiles — a **queue board**. One row per queue: name, pending count (mono, large), oldest-item age (the SLA number, amber > 12h, red > 20h against the 24h promise; per-queue thresholds), sparkline (7-day intake), `Open queue` action. Below: **Today feed** — last 20 audit-log entries (who did what, relative time). Right rail: platform vitals (active professionals, active subscriptions, MRR mono, enquiries today, failed payments count red-if-nonzero, cron last-run stamps). Acceptance: board answers "are we keeping our promises?" in five seconds; every number links to its filtered surface; loads < 1s (counts are indexed aggregates).

## 6.2 The queue pattern (shared by all eight queues)

**Standard layout:** left = item list (filter tabs, sort oldest-first by default — SLA honesty; search within queue); right = **review panel** for the selected item (list persists, no page navigation per item; mobile: full-screen panel). Keyboard: ↑/↓ item cycle, A approve, R reject (with reason focus), Esc back — moderation at typing speed. Every decision: single primary action + reason field where rejecting, immediate M9 status morph, item auto-advances to next. Bulk-select only where decisions are genuinely uniform (never verification/KYC).

## 6.3 Professional approvals `/admin/professionals` — **Rebuild (merges workers + businesses queues — consolidation Phase 3)**

Tabs: Pending (default) / Active / Suspended / All; subtype filter chips (Student / Sole trader / Registered). **Review panel:** storefront preview (the actual public render, framed, scrollable) + facts rail: identity (name, email, phone, subtype, created), category + areas, completeness checklist (photo real? bio ≥ 50? services priced? areas set?), prior audit history. Actions: **Approve & notify** (primary — fires email + WhatsApp) / Request changes (reason → templated WhatsApp+email, item → "changes requested" state) / Suspend / Soft-delete (ConfirmDialog naming consequence). Registered-business items add the document block (§6.5 pattern). Acceptance: approval ≤ 2 minutes including storefront skim; the two legacy pages redirect here; every decision auditable to reason.

## 6.4 Verification queue `/admin/verification` — **Rebuild (merges worker-verification + insurance)**

Tabs: ID / Insurance / Fully-verified candidates. Panel: **side-by-side evidence** — uploaded ID front/back + selfie in a comparison strip (zoomable Lightbox), extracted fields to check (name matches profile? DOB plausible? doc legible?); insurance tab: cert view + provider/policy/expiry fields + expiry validity check. Actions: Verify (per-document) / Reject with canned reasons (blurry, mismatch, expired) + free text. Ladder side-effects automatic (id_verified → fully_verified when criteria complete — server-computed, admin sees the resulting badge preview). Acceptance: signed URLs for documents (never public); rejects always carry a reason the professional sees verbatim; expiring-insurance sweep (≤30d) surfaces as its own filter.

## 6.5 KYC `/admin/kyc` & Youth review `/admin/youth-review` — **Refine to pattern**

KYC panel: two IDs + selfie strip, DOB/address/phone fields, age auto-check flag, prior attempts history. Approve (unlocks connections, marks phone verified — side effects listed *on the button's confirm*) / Reject (canned reasons). **Youth:** student-proof document + age computation + **guardian-consent block** (consent doc, guardian contact, recorded-by) — approval blocked until consent recorded for minors (server rule, UI explains); decisions template WhatsApp notices to applicant (and guardian where applicable). Acceptance: nothing in these queues is bulk-actionable; every artefact view is audit-logged (sensitivity).

## 6.6 Reviews `/admin/reviews` — **Refine**

Tabs: Needs action (pending + flagged, default) / Flagged / Seeded / All. Panel: review text, stars, reviewer identity, target professional (link), linked-enquiry chip (`Verified job` when completed-enquiry-linked — the strongest authenticity signal), the professional's other-reviews context (avg, count), flag reason when flagged. Seeded tab adds `Client contacted?` confirmation checkbox gate before approve. Actions: Approve / Feature / Reject (canned: not-a-real-job, profanity, personal attack, competitor mention + free text). Auto-flag rules surfaced as chips (≤2★, profanity match). Acceptance: approve/reject recalculates cached ratings (trigger) — panel shows before→after rating; features capped sensibly (max 5 per professional).

## 6.7 Disputes `/admin/disputes` — **Rebuild (from thin table to case workflow)**

List: status tabs (Open / Investigating / Resolved / Closed), category chips, age-ordered. **Case panel:** parties block (professional + customer, links, contact) · dispute description · **evidence rail**: linked enquiry/job/invoice/review chips opening inline · **case notes Timeline** (admin-appended, immutable, `/api/admin/case-notes`) · status stepper (open → investigating → resolved/closed) with required note per transition · resolution block (outcome text; on fake-review outcome, one-tap `Reject the review` cross-action). Both parties notified on resolution (templated). Acceptance: no dispute closes without a resolution note; cross-actions audit-linked to the case; median-resolution-time surfaces on the queue board.

## 6.8 Registration assistance `/admin/registration-assistance` — **Refine**

Launch Bundle pipeline: Kanban-like status list (Paid → Details collected → Filed → Certificate received → Account upgraded → Kit shipped) with per-stage timestamps and staleness chips (>7d amber); panel: customer details, filing data checklist, partner-agent reference, document uploads (certificate), `Mark upgraded` action that flips the account to Registered Business (auto-badge). Acceptance: stage changes notify the customer (WhatsApp template); revenue recorded against the bundle SKU.

## 6.9 Orders `/admin/orders` — **Keep, polish**

Merch fulfilment per the March spec: status tabs, search, inline status dropdown (M9), row detail sheet (all fields, customer contact, payment-method note), date/product/qty/mono-TTD columns. Acceptance: status change emails the customer; unfulfilled-order aging visible (amber > 5 days).

## 6.10 Directory: Users `/admin/users`, Professionals, Customers — **Refine**

Search-first table (name/email/phone), role + status filters, mono counts by segment. User panel: identity, role + grace history, account status, legal acceptances (doc versions + dates), activity tail (last 20 events), linked profiles. Actions: role change (ConfirmDialog, admin-promotion double-confirm), suspend/reactivate, **Impersonate** (prominent audit warning: `This session is recorded`, reason required). Acceptance: impersonation banner persists across the impersonated session with one-click return; destructive actions reversible where the data model allows (suspend, not delete).

## 6.11 Commercial: Subscriptions `/admin/subscriptions`, Ads `/admin/ads` — **Refine**

**Subscriptions:** table (professional, tier chip, status Badge, mono price, renewal, failure count red-if>0), grace-schedule position column (day 3/7/10/14), panel: Stripe links, payment history (mono), manual-payment record form (method, reference, amount — the bank-transfer reality), tier override with reason. **Ads:** campaign table (advertiser, type, zone, window, weight, mono impressions/clicks/CTR), create/edit Sheet (creative preview at true placement aspect), package manager; per-category+area sponsored-cap meter (`2 of 3 used — East / Plumbing`). Acceptance: manual payments post to `payments` and reset grace state; campaign toggles take effect without deploy.

## 6.12 Platform: Activity, Analytics, Audit, Diagnostics — **Refine**

**Activity `/admin/activity`:** the `user_activity_log` explorer — event-type multi-select, user search, date range, JSON metadata expander per row, CSV export (the DSAR workhorse until self-serve export ships). **Analytics `/admin/analytics`:** the KPI board from the February audit — Executive (MRR line, active professionals, trials + conversion, MQE bar, response-rate gauge, review density) / Growth (activation funnel: visit→signup→onboarded→listed→first enquiry; search CTR; time-to-first-enquiry histogram; category fill heat list; geography) / Health (churn, failed payments, WhatsApp/email delivery, zero-result searches, queue SLAs). Charts on dataviz tokens; every chart links to its underlying filtered data. **Audit `/admin/audit`:** immutable log with actor/action/target filters — read-only, exportable. **Diagnostics:** health endpoint status, cron last-runs with next-due, env-presence checks (names only), Sentry/PostHog link-outs; red anything stale > schedule.

## 6.13 Admin origin & role system (Round 2 — D37, D38)

**Separate origin.** The console moves to **`admin.tradelynq.tech`** (→ `admin.tradelynq.tt` after the domain migration): host-based routing to the admin app surface, its own session cookie scope, `noindex` + no public links, and an allow-listed CSP. The split is deployment configuration over the same codebase (a second Vercel domain mapping with middleware host checks), not a second repo — one component system, one API layer.

**RBAC — built before hiring.** Two-level model, extensible:

| Capability | **Owner (master admin)** | **Employee admin** |
|---|---|---|
| Queue work (approvals, verification, KYC, youth, reviews, disputes, registration, orders) | ✓ all | ✓ only queues granted to them |
| Directory (users, professionals) view | ✓ | ✓ within grants |
| Directory mutations (role change, suspend) | ✓ | grant-gated; admin-promotion is Owner-only |
| Admin-360 zones 1–4 ([13 §13.4](13-ANALYTICS-AND-INTELLIGENCE.md)) | ✓ | ✓ within grants |
| **Money zone** (payments, subscriptions overrides, manual payments, exports, Money-Map actuals) | ✓ (+ a `finance` grant for Jermaine) | ✗ by default |
| Ads campaign management | ✓ | grant-gated |
| Impersonation | ✓ (reason + banner + audit) | ✗ |
| Pricing/config flags, kill-switches | ✓ only | ✗ |
| Grant/revoke admin roles | ✓ only | ✗ |

Schema: `admin_roles` (user_id, level `owner|employee`, grants JSONB of queue/capability keys, granted_by, timestamps) — checked by a `requireAdminCapability(key)` helper layered on `requireAdmin()`; every grant change is itself audit-logged. UI: an **Admin team** page (Owner-only) listing admins, grants as toggle chips, and each admin's action volume (accountability at a glance). Acceptance: an employee admin literally cannot render or call anything outside their grants (server-enforced, not hidden-nav); creating a new employee admin takes under two minutes; the permission matrix above ships as seeded capability keys so hiring day one is configuration only.

## 6.14 Cross-cutting admin rules

- **Evidence before action:** no approve/reject button renders before its evidence has loaded (prevents blind moderation).
- **Reasons are user-facing:** every rejection reason is written knowing the applicant reads it verbatim — canned options are pre-approved copy.
- **SLA visibility:** queue board thresholds derive from the public promises (24h listing approval, 5-day upgrades, 1-day KYC target) — the UI makes a missed promise loud before a customer feels it.
- **Audit or it didn't happen:** any new admin capability lands with its audit call in the same PR (review checklist item).
- **Admin a11y & speed:** full keyboard operation of queues; tables virtualise past 200 rows; all admin routes noindex and role-guarded at middleware + layout + API (defence in depth, already the pattern).

---

*Previous: [Professional Workspace](05-SITE-PROFESSIONAL.md) · Next: [Mobile Apps](07-MOBILE-APPS.md) · [README](00-README.md)*
