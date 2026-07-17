# Admin Console — Complete Copy Deck

*Every user-facing and operator-facing string for the V2 admin cockpit ([06](../06-ADMIN-CONSOLE.md)) and the Admin 360 ([13 §13.4](../13-ANALYTICS-AND-INTELLIGENCE.md)). Organised by admin surface: queue-board and SLA copy, per-queue tab labels and empty states, review-panel action labels with their confirmation dialogs and consequence sentences, every canned rejection / request-changes reason (written as respectful, specific sentences the applicant reads verbatim), dispute and registration workflow copy including WhatsApp templates and outcome notifications, impersonation and RBAC copy, orders, ads-review checklist, and diagnostics. This is the source of truth for strings; the chapter is the source of truth for behaviour. Where the current codebase already ships copy, it is quoted and any divergence is flagged in §22.*

---

## 1. Copy law for admin (applies to every string below)

1. **Reasons are user-facing pre-approved copy.** Every canned rejection / request-changes reason is written knowing the applicant reads it verbatim (chapter §6.14). Second person, specific, actionable — say what is wrong *and* how to fix it. Never blame, never jargon, never a bare status word ("Invalid").
2. **Consequence before commit.** Every destructive or irreversible action names its consequence in the confirm dialog. If data is lost or a person is notified, the sentence says so.
3. **Currency** always `TTD $X,XXX` (`formatTTD()`); numerals in `font-mono` tabular-nums.
4. **Language:** "Customer" and "Professional" in anything a user could see; technical roles (`homeowner`, `worker`, `business`, `admin`) only in operator-facing directory chips, marked as technical. Never "gig worker", "service provider", "tradesperson", "contractor", "vendor".
5. **Status → colour law** (semantic tokens, never literal colours): pending = amber · active/accepted/verified-candidate = accent · completed/verified/paid = emerald · declined/cancelled/overdue/breached = red · draft/neutral/converted = slate.
6. **Commonwealth / T&T English:** colour, organisation, enquiry, licence (noun), catalogue, recognise.
7. **Audit toast** follows every mutation: `{Action} · logged {ref}` (§20). Motion: status morph = M9; panel/list transitions = M6.
8. **Error strings** use the taxonomy in [09 §9.1](../09-BACKEND-PLATFORM.md): the operator sees a plain sentence, never a raw code.

---

## 2. Shell & navigation

Independent admin layout, navy sidebar, dark-on-navy regardless of theme. Wordmark: **Trade**·**Lynq** with an `Admin` pill.

| Group | Item label | Route | Count chip |
|---|---|---|---|
| Queues | Approvals | `/admin/professionals` | pending count, mono |
| Queues | Verification | `/admin/verification` | pending count |
| Queues | KYC | `/admin/kyc` | pending count |
| Queues | Youth | `/admin/youth-review` | pending count |
| Queues | Reviews | `/admin/reviews` | needs-action count |
| Queues | Disputes | `/admin/disputes` | open + investigating |
| Queues | Registration | `/admin/registration-assistance` | active cases |
| Queues | Orders | `/admin/orders` | unfulfilled count |
| Directory | Professionals | `/admin/professionals?view=all` | — |
| Directory | Customers | `/admin/customers` | — |
| Directory | Users | `/admin/users` | — |
| Commercial | Subscriptions | `/admin/subscriptions` | past-due count red-if>0 |
| Commercial | Ads | `/admin/ads` | live count |
| Platform | Activity | `/admin/activity` | — |
| Platform | Analytics | `/admin/analytics` | — |
| Platform | Audit | `/admin/audit` | — |
| Platform | Diagnostics | `/admin/diagnostics` | red dot if any check stale |
| — | Admin team | `/admin/team` | Owner-only |

- Count chip empty state: chip hidden at `0` (a `0` chip is noise); board still lists the queue.
- Global search placeholder (⌘K palette): `Search users, professionals — name, email, phone, slug`
- Palette empty state: `No matches. Try an email, phone number, or storefront slug.`
- Palette section headers: `Professionals` · `Customers` · `Users` · `Go to` (routes).
- Sign-out control: `Log out`.

---

## 3. Queue board `/admin` (home)

One row per queue. Board answers "are we keeping our promises?" in five seconds.

**Column headers:** `Queue` · `Pending` · `Oldest` · `7-day intake` · (action).
**Row action:** `Open queue →`

### 3.1 SLA chip copy (the `Oldest` cell)

The chip states the oldest pending item's age against that queue's promise. Threshold law from chapter §6.1: amber past the warn threshold, red past the breach threshold.

| State | Chip text | Colour token |
|---|---|---|
| Empty queue | `Clear` | slate |
| Within SLA | `Oldest {n}h` | slate |
| Approaching breach | `Oldest {n}h · {m}h to SLA` | amber |
| Breached | `Oldest {n}h · over SLA` | red |
| Breached, days | `Oldest {n}d · over SLA` | red |

Tooltip on the chip: `SLA for this queue: {promise}. Warn at {warn}, breach at {breach}.`

### 3.2 Per-queue SLA thresholds (derived from public promises)

| Queue | Public promise | Warn (amber) | Breach (red) |
|---|---|---|---|
| Approvals (listings) | 24h to approval | 12h | 20h |
| Verification | 24h | 12h | 20h |
| KYC | 1-day target | 12h | 24h |
| Youth | manual, 24h target | 12h | 24h |
| Reviews | 24h | 16h | 24h |
| Disputes | first response 24h | 16h | 24h |
| Registration | per-stage, see §12 | stage age 7d | stage age 14d |
| Orders | fulfilment | 3d | 5d |

### 3.3 Today feed & vitals

- Section title: `Today` · subtitle: `Last 20 actions`
- Feed row: `{admin} {verb} {target} · {relative time}` (e.g. `Jermaine approved Kavita's listing · 4m ago`).
- Feed empty: `Nothing logged yet today.`
- Right rail title: `Platform vitals`
- Vitals labels: `Active professionals` · `Active subscriptions` · `MRR` (mono) · `Enquiries today` · `Failed payments` (red-if>0) · `Crons` (last-run stamps).
- Failed-payments zero state: `0 — all clear`.
- Cron stamp: `{job} · ran {relative}` — red if stale past schedule: `{job} · overdue`.

---

## 4. Shared queue pattern (all eight queues)

- **Tab bar** sits above the item list; default tab first. Sort control default: `Oldest first` (SLA honesty). Alternate: `Newest first`.
- Within-queue search placeholder: `Search this queue…`
- Keyboard hint (shown once, dismissible footer): `↑ ↓ move · A approve · R reject · Esc back`
- **Evidence gate:** the primary/secondary action buttons render only after evidence loads. Skeleton caption while loading: `Loading evidence…`
- **After a decision:** item performs M9 status morph, list auto-advances. Inline confirmation: `Done — next item.`
- **Reason field label** (where rejecting): `Reason (the applicant sees this)` · placeholder `Choose a reason or write your own…`
- **Bulk select** where permitted only: `{n} selected` · `Approve selected` · `Clear`. Not offered in Verification, KYC, or Youth (copy note surfaced as a disabled tooltip: `Bulk actions are off for this queue — each case is reviewed individually.`).
- Generic queue empty state (per-queue overrides in each section): `Nothing waiting. This queue is clear.`

---

## 5. Professional approvals `/admin/professionals`

Merges the legacy `workers` + `businesses` queues. *(Current code: two separate pages `/admin/workers` and `/admin/businesses` under a "Marketplace" nav group, plus a status route that already emails on go-live — see §22.)*

### 5.1 Tabs & filters

| Tab | Label | Meaning |
|---|---|---|
| Pending (default) | `Pending` | awaiting first decision |
| Active | `Active` | approved, listing live |
| Suspended | `Suspended` | listing withheld |
| All | `All` | every professional |

Subtype filter chips: `Student` · `Sole trader` · `Registered` (business). *(Technical values: `student_entrepreneur`, `sole_trader`, `registered_business`.)*

### 5.2 Review panel

- Preview frame caption: `Live storefront preview`
- Facts rail headers: `Identity` · `Category & areas` · `Completeness` · `History`
- Identity rows: `Name` · `Email` · `Phone` · `Subtype` · `Created`
- Completeness checklist (each renders a pass/fail dot):
  - `Real profile photo`
  - `Bio — 50+ characters`
  - `Services priced`
  - `Service areas set`
- History empty: `No prior admin actions on this account.`

### 5.3 Action labels

| Action | Button label | Type |
|---|---|---|
| Approve | `Approve & notify` | primary |
| Request changes | `Request changes` | secondary |
| Suspend | `Suspend listing` | secondary (destructive) |
| Soft-delete | `Remove account` | danger |

### 5.4 Confirmation dialogs (with consequence sentence)

**Approve & notify** (no dialog — single-tap, fires notifications):
- Toast: `Approved — {name} is live. Email + WhatsApp sent · logged {ref}`

**Request changes** — dialog:
- Title: `Request changes from {name}?`
- Body: `They'll get an email and a WhatsApp message with the reason below and their listing moves to "Changes requested" until they resubmit.`
- Confirm: `Send request` · Cancel: `Back`

**Suspend listing** — dialog:
- Title: `Suspend {name}'s listing?`
- Body (consequence): `Their storefront comes down immediately and stops appearing in search. Their account and data stay intact — you can reactivate at any time.`
- Confirm: `Suspend listing` · Cancel: `Keep live`

**Remove account (soft-delete)** — dialog:
- Title: `Remove {name}'s account?`
- Body (consequence): `This hides the account and all its listings from the platform. Enquiries, jobs, and invoices are retained for records. This is reversible by an Owner within 30 days, after which it is permanent.`
- Confirm: `Remove account` · Cancel: `Cancel`
- Confirm requires typing the professional's name (double-confirm) — field label: `Type "{name}" to confirm`.

### 5.5 Canned "Request changes" reasons (listings — 8)

Pick-list; each is sent verbatim. Multiple may be combined; free text appends.

1. **Profile photo** — `Please add a real photo of you or your work. Logos, stock images, and blank avatars can't be approved as your main photo.`
2. **Bio too short** — `Your bio needs a bit more detail — at least a couple of sentences on the services you offer and your experience.`
3. **Services not priced** — `Please add indicative prices or a "from" rate to your services so customers know roughly what to expect.`
4. **Service areas missing** — `Please set the areas of Trinidad and Tobago you actually cover so the right customers find you.`
5. **Wrong category** — `Your listing is in the wrong category for the work you do. Please move it to the category that best matches your services.`
6. **Photo quality** — `Some of your photos are blurry, watermarked, or not your own work. Please replace them with clear photos of jobs you've done.`
7. **Contact details in public text** — `Please remove phone numbers, WhatsApp, or email from your bio and photos. Customers reach you through the enquiry button — that's what keeps you protected.`
8. **Services need clarifying** — `A few of the services listed aren't clear enough to approve as written. Please describe them more specifically or remove them.`

### 5.6 Notifications (fired by the actions)

**Approval — email**
- Subject: `You're live on TradeLynq`
- Body: `Hi {name}, your TradeLynq listing has been approved and is now live. Customers in {area} can find you and send enquiries straight away. Log in to see your storefront and get ready for your first enquiry.`

**Approval — WhatsApp**
- `Hi {name}, good news — your TradeLynq listing is approved and live. Customers can find and message you now. Log in to check your storefront: {link}`

**Request changes — email**
- Subject: `A quick change needed on your TradeLynq listing`
- Body: `Hi {name}, we're almost ready to publish your listing — we just need one thing first:\n\n{reasons}\n\nUpdate it in your dashboard and resubmit, and we'll review again within a day. Reply on WhatsApp if you'd like a hand: {wa_link}`

**Request changes — WhatsApp**
- `Hi {name}, your TradeLynq listing needs a small change before it can go live: {reasons_short}. Update it in your dashboard and we'll re-check within a day.`

---

## 6. Verification queue `/admin/verification`

Merges worker-verification + insurance. *(Current code: separate `/admin/worker-verification` and `/admin/insurance` pages; worker-verification uses a single free-text "Rejection reason (optional)" input — no canned reasons yet. See §22.)*

### 6.1 Tabs

| Tab | Label |
|---|---|
| ID (default) | `ID` |
| Insurance | `Insurance` |
| Candidates | `Fully-verified candidates` |
| Expiring | `Expiring ≤30d` (Insurance sub-filter) |

### 6.2 Panel labels

- Evidence strip captions: `ID — front` · `ID — back` · `Selfie with ID` · (insurance) `Certificate`
- Zoom control tooltip: `Open full size`
- Field-check header: `Check against profile`
- Field rows (ID): `Name matches?` · `Date of birth plausible?` · `Document legible?`
- Field rows (insurance): `Provider` · `Policy number` · `Expiry` · `Still valid?`
- Badge preview caption: `Resulting badge` with preview of the ladder outcome, e.g. `ID verified` → `Fully verified`.
- Note under preview: `The verification ladder updates automatically when all criteria are met.`

### 6.3 Actions

| Action | Label |
|---|---|
| Verify a document | `Verify {document}` |
| Reject a document | `Reject` (opens reason) |

- Verify toast: `{document} verified · logged {ref}`
- No confirm dialog on verify (reversible; re-review possible). Reject requires a reason (never silent).

### 6.4 Canned rejection reasons (verification — 6)

Covers ID and insurance; each sent verbatim.

1. **Blurry / unreadable** — `The photo is too blurry or dark to read. Please retake it in good light with the whole document in frame.`
2. **Details don't match** — `The name on this document doesn't match your account name. Please upload a document in the same name, or update your name and resubmit.`
3. **Expired** — `This document has expired. Please upload a current, valid one.`
4. **Selfie doesn't match** — `Your selfie doesn't clearly match the photo on your ID. Please retake it in good light, holding your ID next to your face.`
5. **Document incomplete** — `Part of the document is cut off. Please capture the full front and back with all corners visible.`
6. **Insurance expiring or expired** — `Your insurance certificate has expired or expires within 30 days. Please upload a current certificate valid for at least the next month.`

### 6.5 Verification notification

- WhatsApp (verified): `Hi {name}, your ID has been verified on TradeLynq — your verified badge is now on your profile. It's one of the first things customers look for.`
- WhatsApp (rejected): `Hi {name}, we couldn't verify your document yet: {reason}. Upload a new one in your dashboard and we'll re-check within a day.`
- Signed-URL note (operator-facing, not sent): `Document links are signed and expire — never share them outside admin.`

---

## 7. KYC `/admin/kyc`

Customer connection-gate verification. *(Current code matches closely: verify/reject with a free-text "Rejection reason (optional — sent to user)". V2 adds canned reasons + the side-effect confirm. See §22.)*

### 7.1 Panel labels

- Header: `User details`
- Rows: `Phone` · `Date of birth` · `Address` · `ID type` · `Name on ID`
- Age auto-check flag (when < 18 or DOB implausible): amber pill `Age flag — review DOB`
- Documents header: `Documents` · captions `Primary ID` · `Secondary ID` · `Selfie`
- Attempts: `Prior attempts: {n}` · none → `First submission.`

### 7.2 Actions & confirms

| Action | Label |
|---|---|
| Approve | `Approve KYC` |
| Reject | `Reject` (opens reason) |

**Approve KYC** — dialog (side effects on the confirm, per chapter §6.5):
- Title: `Approve {name}'s KYC?`
- Body (consequence): `This unlocks unlimited customer connections for this account and marks their phone number verified. Both take effect immediately.`
- Confirm: `Approve KYC` · Cancel: `Back`

**Reject** — reason required; label `Confirm rejection`.

### 7.3 Canned rejection reasons (KYC — 6)

1. **ID expired** — `The ID you uploaded has expired. Please upload a current, valid ID.`
2. **Photo unclear** — `The photo is too blurry or dark for us to verify. Please retake it in good light.`
3. **Name mismatch** — `The name on your ID doesn't match your account. Please upload ID in the same name, or update your account name.`
4. **Selfie doesn't match** — `Your selfie doesn't clearly match your ID. Please retake it showing your face next to your ID.`
5. **Second document needed** — `We need a second form of ID to complete your verification. Please upload another accepted document.`
6. **Address not readable** — `We couldn't read the address on your document. Please upload one where your address is clear.`

### 7.4 KYC notifications

- WhatsApp (approved): `Hi {name}, you're verified on TradeLynq — you can now connect with as many professionals as you like. Happy searching.`
- WhatsApp (rejected): `Hi {name}, we couldn't verify your details yet: {reason}. Resubmit in your account and we'll review again within a day.`

---

## 8. Youth review `/admin/youth-review`

Minor / student professionals requiring guardian consent. *(Current code: guardian-consent approve/reject with free-text "Review notes"; footer "All approvals are audited." No canned reasons yet. See §22.)*

### 8.1 Panel labels

- Header chips: consent status (`Pending` amber / `Approved` accent / `Rejected` red / `Not required` slate) + `{listing_status}`.
- Rows: `Email` · `Date of birth` · `Guardian name` · `Guardian phone` · `Consent submitted`
- Age computation line: `Age {n} — minor` (amber) or `Age {n} — adult` (slate).
- Guardian-consent block header: `Guardian consent`
- Guardian block rows: `Consent document` (link `View`) · `Guardian ID` (link `View guardian ID`) · `Recorded by` · `Recorded on`
- Blocked-approval note (server rule, minors): `Approval is blocked until guardian consent is recorded for this minor.`
- Review-notes label: `Review notes (for the record)` · placeholder `Add a note for the record…`
- Prior note callout: `Previous note: {text}`

### 8.2 Actions

| Action | Label |
|---|---|
| Approve consent | `Approve` |
| Reject consent | `Reject` (opens reason) |

- Footer: `{n} case(s) in queue. Every decision here is audited.`
- Empty state: `No youth cases pending review.` / sub: `Minor professionals requiring guardian consent will appear here.`

### 8.3 Canned rejection reasons (youth — 4)

Sent to the applicant, and to the guardian where a contact is on file.

1. **Consent not provided** — `A parent or guardian needs to complete and sign the consent form before we can approve this account. Please have them fill it in and resubmit.`
2. **Guardian ID missing or unclear** — `We need a clear photo of your guardian's valid ID. Please upload one and resubmit.`
3. **Guardian couldn't be reached** — `We weren't able to reach your guardian on the number provided. Please give us a phone number where they can confirm consent.`
4. **Age proof insufficient** — `The document provided doesn't confirm your age or student status. Please upload valid proof and resubmit.`

### 8.4 Youth notifications (WhatsApp — applicant + guardian)

- Approved (applicant): `Hi {name}, your TradeLynq account is approved. Welcome aboard — set up your storefront and you're ready to take enquiries.`
- Approved (guardian): `Hi {guardian_name}, thank you for confirming consent for {name} to use TradeLynq. Their account is now active. Reach us any time on this number.`
- Rejected (applicant): `Hi {name}, we can't approve your account yet: {reason}. Sort that out and resubmit, and we'll take another look.`

---

## 9. Reviews `/admin/reviews`

*(Current code: filters "Needs Action / Pending / Flagged", actions Approve / Feature / Reject with a single optional free-text note — no canned reasons, no seeded-tab gate, no before→after rating. V2 builds those. See §22.)*

### 9.1 Tabs

| Tab | Label |
|---|---|
| Needs action (default) | `Needs action` |
| Flagged | `Flagged` |
| Seeded | `Seeded` |
| All | `All` |

### 9.2 Panel labels

- Review body caption: `Review`
- Rows: `Stars` · `Reviewer` · `Professional` (link) · `Submitted`
- Authenticity chip: `Verified job` (accent) when linked to a completed enquiry; else `Unlinked` (slate).
- Context line: `This professional: {avg}★ over {count} reviews`
- Flag chips (auto-flag rules surfaced): `≤2★` · `Profanity match`
- Seeded gate (Seeded tab only): checkbox `Client contacted and confirmed?` — approve stays disabled until ticked. Helper: `Seeded reviews can only be approved once you've confirmed the client is real.`
- Rating recalculation preview: `Rating: {before}★ → {after}★` (shows on hover of Approve/Reject).

### 9.3 Actions

| Action | Label | Note |
|---|---|---|
| Approve | `Approve` | recalculates cached rating (trigger) |
| Feature | `Feature` | capped 5 per professional |
| Reject | `Reject` | reason required |

**Feature cap reached** — inline block on the button: `This professional already has 5 featured reviews. Unfeature one first.`

**Reject** — dialog:
- Title: `Reject this review?`
- Body (consequence): `The review will not be published and its rating won't count towards {professional}'s average. The reviewer is told why, using the reason below.`
- Confirm: `Reject review` · Cancel: `Back`

### 9.4 Canned rejection reasons (reviews — 6)

Shown to the reviewer.

1. **Not a real job** — `We couldn't match this review to a real completed job with this professional, so we haven't published it. If this was a genuine job, reply and let us know.`
2. **Offensive language** — `This review contains language we can't publish. You're welcome to resubmit honest feedback without it.`
3. **Personal attack** — `This review targets the person rather than the work, or includes abuse. Please keep feedback about the service and we'll be glad to publish it.`
4. **Looks like spam or a competitor** — `This review appears to be promotional or from a competitor rather than a customer, so we haven't published it.`
5. **Off-topic** — `This review isn't about the professional's service, so it hasn't been published.`
6. **Contains private details** — `This review shares someone's personal or confidential information. Please resubmit without those details.`

### 9.5 Approve toast

- `Approved — rating {before}★ → {after}★ · logged {ref}`

---

## 10. Disputes `/admin/disputes`

Rebuilt from a thin table into a case workflow. *(Current code: status buttons open→investigating→resolved→closed with a resolution textarea (min 10 chars); categories billing/service_quality/fake_review/misconduct/other. No case-notes timeline UI (the `case_notes` API exists), no reviewer-contact template, no party notification on resolution. V2 builds all three. See §22.)*

### 10.1 Tabs & chips

| Tab | Label |
|---|---|
| Open (default) | `Open` |
| Investigating | `Investigating` |
| Resolved | `Resolved` |
| Closed | `Closed` |

Category chips: `Billing` · `Service quality` · `Fake review` · `Misconduct` · `Other`.

### 10.2 Case panel labels

- Parties header: `Parties` · rows `Professional` (link) · `Customer` (link) · each with `Message on WhatsApp` and `Email` contact actions.
- Description header: `What happened`
- Evidence rail header: `Evidence` · chips `Enquiry` · `Job` · `Invoice` · `Review` (each opens inline).
- Case notes header: `Case notes` · sub: `Internal, timestamped, permanent.`
- Add-note field: placeholder `Add a case note…` · button `Add note`
- Note row: `{admin} · {relative time}` then the note text.
- Notes empty: `No notes yet. Add the first as you investigate.`

### 10.3 Status stepper (required note per transition)

| Transition | Button | Required note prompt |
|---|---|---|
| open → investigating | `Start investigation` | `Add a note on what you're looking into` |
| investigating → resolved | `Resolve` | `Write the resolution — what was decided and why (min 10 characters)` |
| resolved → closed | `Close` | `Optional closing note` |

- Resolve confirm button: `Confirm resolve` (disabled until note ≥ 10 chars).
- Guard copy (chapter acceptance — no close without resolution): if resolution empty, inline `A dispute can't be resolved without a resolution note.`

### 10.4 Resolution block

- Header: `Resolution`
- Outcome selector label: `Outcome` — options: `Resolved in the professional's favour` · `Resolved in the customer's favour` · `Fake review confirmed — remove it` · `No action needed` · `Withdrawn`
- Fake-review cross-action (appears on that outcome): button `Reject the linked review`
  - Cross-action confirm — Title: `Reject the review tied to this dispute?` · Body (consequence): `The review comes down and stops counting towards the professional's rating. This action is linked to this case in the audit log.` · Confirm: `Reject review`

### 10.5 Reviewer-contact WhatsApp template (negative-review dispute loop)

When a professional disputes a negative review, the admin contacts the reviewer to verify before deciding (R2 dispute loop: stands / removed / revised).

- Template: `Hi {reviewer_name}, this is TradeLynq admin. We're following up on the review you left for {professional_name}. We want to make sure every review reflects a real experience. Could you confirm this was a job you actually had done, and share anything that would help us understand what happened? Your reply stays confidential and helps us keep reviews fair. Thank you.`
- Operator note under the button: `Sent from the TradeLynq admin WhatsApp number. Keep it neutral — you are verifying, not taking sides.`

### 10.6 Outcome notifications (both parties, templated)

**Review stands (dispute not upheld)**
- To professional (WhatsApp): `Hi {name}, we've reviewed your dispute about a recent review. After checking with the customer, we found it reflects a genuine experience, so it will stay published. You're always welcome to respond to it publicly.`
- To customer (WhatsApp): `Hi {name}, thanks for confirming your review of {professional}. It stays published. We appreciate you helping keep TradeLynq reviews trustworthy.`

**Review removed (dispute upheld)**
- To professional: `Hi {name}, we've completed our review of the disputed feedback. We've removed it, and your rating has been updated. Thanks for flagging it.`
- To customer: `Hi {name}, we've taken down your review of {professional} following a check into it. If you believe this was a real job, reply and we'll look again.`

**Review revised**
- To professional: `Hi {name}, the disputed review has been updated after we spoke with the customer. Your rating reflects the change.`
- To customer: `Hi {name}, thanks for updating your review of {professional} — the revised version is now live.`

**General resolution (non-review disputes)**
- To both parties: `Hi {name}, your dispute on TradeLynq ({category}) has been resolved: {outcome_summary}. If you have questions, reply here and we'll help.`

---

## 11. Registration assistance `/admin/registration-assistance`

**Two related but distinct things live here — the chapter's Launch Bundle pipeline (V2 build) and the code's registration-state verifier (exists). See §22 for the gap.**

### 11.1 Launch Bundle pipeline (chapter §6.8 — V2)

Kanban-style stage list; each stage has a timestamp and a staleness chip (`> 7d` amber, `> 14d` red).

| Stage | Label | Notify customer? |
|---|---|---|
| 1 | `Paid` | yes (receipt) |
| 2 | `Details collected` | yes |
| 3 | `Filed` | yes |
| 4 | `Certificate received` | yes |
| 5 | `Account upgraded` | yes (badge live) |
| 6 | `Kit shipped` | yes (tracking) |

- Staleness chip: `In this stage {n}d` (amber ≥7d, red ≥14d).
- Panel headers: `Customer details` · `Filing checklist` · `Partner-agent reference` · `Documents`
- Filing checklist items: `Name & address confirmed` · `Business name cleared` · `ID on file` · `Payment reconciled`
- Certificate upload label: `Upload registration certificate`
- Partner reference row: `Filed with: {agent}` · `Reference: {ref}`
- Action: `Mark upgraded` (flips account to Registered Business, auto-badge).

**Mark upgraded** — dialog:
- Title: `Upgrade {name} to Registered Business?`
- Body (consequence): `This flips the account to Registered Business and adds the "Registered Business" badge to their public profile immediately. The TTD $100/mo Registered rate applies from their next cycle. Make sure the certificate is on file first.`
- Confirm: `Upgrade account` · Cancel: `Back`

- Revenue note (operator-facing): `Bundle revenue is recorded against the Launch Bundle SKU.`
- Empty state: `No Launch Bundle cases in progress.`

### 11.2 Customer stage-change notifications (WhatsApp)

1. **Paid** — `Hi {name}, we've received your Launch Bundle payment — thank you. We're starting your business registration now and will keep you posted at each step.`
2. **Details collected** — `Hi {name}, we have everything we need to file your registration. Next step is submitting it — we'll message you once it's filed.`
3. **Filed** — `Hi {name}, your business registration has been filed. Now we wait for the certificate. We'll let you know the moment it's back.`
4. **Certificate received** — `Hi {name}, great news — your registration certificate is in. We're upgrading your TradeLynq account to Registered Business next.`
5. **Account upgraded** — `Hi {name}, your TradeLynq account is now a Registered Business, with the verified badge live on your profile. Congratulations — you're official.`
6. **Kit shipped** — `Hi {name}, your TradeLynq starter kit is on its way. Tracking: {ref}. Anything you need, just reply here.`

### 11.3 Registration-state verifier (current code — retained)

Verifies self-reported registration. State labels (as shipped): `Not Required` · `Unregistered` · `Pending` · `Registered (Unverified)` · `Verified` · `Unclear`. Actions `Approve` / `Reject`, with pre-composed WhatsApp approval/rejection links.

- Approve WA (as shipped): `Hi {name}, great news — your TradeLynq Registered Business upgrade has been approved. Your "Registered Business ✓" badge is now live on your profile. Welcome to the verified tier.`
- Reject WA (as shipped): `Hi {name}, we've reviewed your TradeLynq Registered Business upgrade request and unfortunately couldn't approve it at this time. Please reply to let us know if you have questions or want to re-apply with updated documents.`

> **V2 copy note:** drop the `✓` glyph from user-facing copy (emoji-in-copy ban); write "Registered Business badge" in prose.

---

## 12. Orders `/admin/orders`

Merch fulfilment. *(Current code matches chapter closely: status tabs, search, inline status dropdown, mono-TTD totals. Branding values in code are `tradelynq | custom`; the June migration widens to `tradelynq | sponsor | custom` — see §22.)*

### 12.1 Status labels & aging

| Value | Label | Colour token |
|---|---|---|
| pending | `Pending` | amber |
| confirmed | `Confirmed` | accent |
| in_progress | `In progress` | slate |
| shipped | `Shipped` | accent |
| completed | `Completed` | emerald |
| cancelled | `Cancelled` | red |

- Aging chip on unfulfilled rows: `{n}d unfulfilled` — amber ≥5d.
- Status filter tabs: `All` · `Pending` · `Confirmed` · `In progress` · `Shipped` · `Completed` · `Cancelled`.
- Search placeholder: `Search name, email, product…`
- Column headers: `Date` · `Customer` · `Product` · `Qty` · `Total` · `Status` · `Notes`
- Branding sub-label: `TL branded` · `Sponsor co-brand` · `Custom brand`
- Payment-method note (row detail): `Payment: {bank transfer | WiPay link | cash on delivery}`
- Empty state: `No orders match your filters.`

### 12.2 Status-change customer email

- Confirmed: subject `Your TradeLynq order is confirmed` — `Hi {name}, we've confirmed your order for {product} (qty {qty}). We'll let you know when it ships.`
- Shipped: subject `Your TradeLynq order has shipped` — `Hi {name}, your {product} is on its way. Any questions, just reply.`
- Completed: subject `Your TradeLynq order is complete` — `Hi {name}, your order is marked complete. Thanks for supporting TradeLynq.`
- Cancelled: subject `Your TradeLynq order was cancelled` — `Hi {name}, we've cancelled your order for {product}. If this wasn't expected, reply and we'll sort it out.`

---

## 13. Directory: Users / Professionals / Customers

*(Current code: `/admin/users` search-first table with role select, suspend/activate, and an admin-promotion `window.confirm`. Impersonation exists only as "Admin preview" (role/tier preview) with no reason field and no recorded-session warning. V2 adds the audit warning + reason. See §22.)*

### 13.1 Table & filters

- Search placeholder: `Search by name, email, or phone…`
- Role filter: `All roles` · `Homeowner` · `Worker` · `Business` · `Admin` *(technical labels — operator-facing only)*.
- Status filter: `All statuses` · `Active` · `Suspended` · `Pending` · `Deleted`.
- Segment chips (mono counts): `Homeowners: {n}` · `Workers: {n}` · `Businesses: {n}` · `Admins: {n}`.
- Columns: `User` · `Role` · `Status` · `Joined` · `Actions`.
- Unconfirmed marker: `(unconfirmed)` after role.
- Empty state: `No users match your filters.` + `Reset filters`.

### 13.2 User panel labels

- Sections: `Identity` · `Role & grace history` · `Account status` · `Legal acceptances` · `Recent activity` · `Linked profiles`
- Legal row: `{doc} v{version} · accepted {date}` · none → `Not yet accepted`.
- Grace row: `{n} of 2 role changes used · window ends {date}` (72h grace).
- Activity tail: `Last 20 events` · empty `No recent activity.`

### 13.3 Actions & confirms

| Action | Label |
|---|---|
| Change role | select inline |
| Suspend | `Suspend` |
| Reactivate | `Activate` |
| Impersonate | `Impersonate` |

**Change role → admin (double-confirm)** — dialog:
- Title: `Make {name} an admin?`
- Body (consequence): `This grants full platform access, including moderation and user data. Only an Owner can grant admin. This is logged.`
- Confirm: `Grant admin` · Cancel: `Cancel`

**Change role away from admin** — dialog:
- Title: `Remove {name}'s admin access?`
- Body (consequence): `They lose all admin access immediately and become a {new_role}. This is logged.`
- Confirm: `Change role` · Cancel: `Cancel`

**Suspend** — dialog:
- Title: `Suspend {name}?`
- Body (consequence): `They can't sign in or use the platform until reactivated. Their data is untouched — this is reversible.`
- Confirm: `Suspend` · Cancel: `Cancel`

### 13.4 Impersonation warning copy (V2)

Impersonation start — dialog (reason required):
- Title: `Impersonate {name}?`
- Warning banner (red): `This session is recorded. Everything you do is logged against your admin account and this user.`
- Body: `Use impersonation only to reproduce a support issue or investigate with cause. You'll see exactly what {name} sees. Return to admin any time.`
- Reason field label: `Reason (required)` · placeholder `e.g. Reproducing enquiry bug from support ticket #{id}`
- Confirm: `Start recorded session` · Cancel: `Cancel`

Persistent impersonation banner (across the session):
- `Recorded session — viewing as {name} ({role})` · action `Return to admin`
- Note: Owner-only capability; employee admins never see the Impersonate action (§16).

> **Current "Admin preview" strings (as shipped, not true impersonation):** header `Admin preview`; role labels `Homeowner` / `Worker` / `Business`; tier chips `Presence — TTD $200/mo` / `Growth — TTD $700/mo` / `Pro — TTD $2,100/mo`; buttons `Preview as {role}` / `Exit preview`. V2 keeps preview-as-role as a distinct feature and adds true recorded impersonation separately.

---

## 14. Subscriptions `/admin/subscriptions`

*(Current code: read-only table (worker / plan / status / period-end) with a "Discount period" filter mapping to `trialling`. No Stripe links, manual-payment form, or tier override yet. V2 adds them. See §22.)*

### 14.1 Table

- Filter tabs: `All` · `Discount period` · `Active` · `Past due` · `Cancelled`.
- Columns: `Professional` · `Tier` · `Status` · `Price` (mono) · `Renewal` · `Failures` (red-if>0) · `Grace day`.
- Grace-day cell: `Day {3|7|10|14}` (dunning schedule position).
- Status badges: `Active` (emerald) · `Past due` (amber) · `Cancelled` (red) · `Discount period` (accent).
- Empty state: `No subscriptions match this filter.`

### 14.2 Panel

- Sections: `Stripe` (links out) · `Payment history` (mono) · `Record manual payment` · `Tier override`
- Manual-payment form labels: `Method` (`Bank transfer` · `WiPay link` · `Cash` · `Cheque`) · `Reference` · `Amount (TTD)` · `Date received` · button `Record payment`.
- Manual-payment helper: `Recording a payment posts to the ledger and clears the professional's grace state.`
- Manual-payment toast: `Payment recorded — grace cleared · logged {ref}`

**Tier override** — dialog (reason required):
- Title: `Change {name} to {tier}?`
- Body (consequence): `This overrides their subscription tier immediately and changes what they can access and what they're billed. A reason is required and this is logged.`
- Reason label: `Reason (required)` · placeholder `e.g. Comped to Studio for beta feedback`
- Confirm: `Apply override` · Cancel: `Cancel`

---

## 15. Ads `/admin/ads`

*(Current code: admin-created campaign manager — types `banner` / `category_sponsor` / `worker_boost`, zones sidebar/search_results/home_feed/category_page, create/edit form, activate/deactivate. There is no advertiser self-submission or review queue yet; the brief's "ads review checklist" is V2 copy for when `ad_submitted`/`ad_review_decided` ([13 §13.3](../13-ANALYTICS-AND-INTELLIGENCE.md)) go live. See §22.)*

### 15.1 Table & summary

- Summary tiles: `Total campaigns` · `Active now` · `Total impressions` (mono) · `Total clicks` (mono, with CTR).
- Columns: `Company` · `Type` · `Zone` · `Status` · `Dates` · `Impressions` · `Clicks` · `CTR` · `Actions`.
- Type labels: `Banner` · `Category sponsor` · `Professional boost`.
- Status: `Active` (emerald) · `Scheduled` (amber) · `Expired` (slate) · `Inactive` (red).
- Row actions: `Edit` · `Activate` / `Deactivate`.
- Empty state: `No ad campaigns yet.` + `Create your first campaign to start monetising.`

### 15.2 Create / edit sheet

- Title: `Create campaign` / `Edit campaign`
- Field labels: `Company name` · `Contact email` · `Ad type` · `Placement zone` · `Creative URL` · `Link URL` · `Amount paid (TTD)` · `Weight (1–100)` · `Start date` · `End date` · `Active`
- Zone options: `Sidebar` · `Search results` · `Home feed` · `Category page`
- Creative preview caption: `Preview at true placement size`
- Save buttons: `Create campaign` / `Update campaign` · `Cancel`.
- Toggle confirm (deactivate live): Title `Pause {company}?` · Body `The ad stops serving immediately. No deploy needed — toggle back on any time.` · Confirm `Pause campaign`.

### 15.3 Sponsored-cap meter

- Meter label: `Sponsored slots — {area} / {category}`
- State: `{used} of 3 used` (accent) → at cap `Full — 3 of 3 used` (amber).
- Over-cap block on create: `This category and area already has 3 sponsors. Free a slot before adding another.`

### 15.4 Ads review checklist (copy — V2, for advertiser-submitted creatives)

Rendered as a checklist the reviewer ticks before `Approve` / `Reject`. Each is a plain check.

1. `Creative loads and fits the placement without distortion`
2. `No misleading claims, fake urgency, or "unbelievable" pricing`
3. `Landing link works and matches the advertiser`
4. `No competitor impersonation or use of another brand's marks`
5. `Nothing adult, political, gambling, or otherwise off-limits`
6. `Text is legible at true size and free of spelling errors`
7. `Targeting (category + area) is within the sponsored cap`

**Ad reject** — reason (sent to advertiser contact): default set —
- `Creative doesn't fit the placement — please resize to the specs and resubmit.`
- `We can't run this claim as written — please revise the copy.`
- `The landing link is broken or doesn't match your business.`
- `This uses another brand's name or marks without permission.`
- `This category is against our ad policy.`

---

## 16. Admin team & RBAC `/admin/team` (Owner-only)

*(V2 build — no `admin_roles` table or capability system exists yet; role is a single `admin` flag. See §22.)*

### 16.1 Page copy

- Title: `Admin team`
- Subtitle: `Who can do what. Grants take effect immediately and every change is logged.`
- Add button: `Add admin`
- Column headers: `Admin` · `Level` · `Grants` · `Actions this week` · `Actions`
- Level labels: `Owner` (master) · `Employee`
- Actions-this-week: mono count — accountability at a glance.
- Empty state (impossible in practice; defensive): `No admins yet.`

### 16.2 Capability keys (seeded — grant toggle chips)

| Key | Toggle label | Owner | Employee default |
|---|---|---|---|
| `queue.approvals` | Approvals | ✓ | grant |
| `queue.verification` | Verification | ✓ | grant |
| `queue.kyc` | KYC | ✓ | grant |
| `queue.youth` | Youth | ✓ | grant |
| `queue.reviews` | Reviews | ✓ | grant |
| `queue.disputes` | Disputes | ✓ | grant |
| `queue.registration` | Registration | ✓ | grant |
| `queue.orders` | Orders | ✓ | grant |
| `directory.view` | View directory | ✓ | within grants |
| `directory.mutate` | Change roles & suspend | ✓ | grant |
| `directory.promote_admin` | Grant admin | ✓ | **Owner only** |
| `money` | Money zone (payments, overrides, exports) | ✓ | **off** (`finance` grant) |
| `ads` | Ads management | ✓ | grant |
| `impersonate` | Impersonation | ✓ | **off** |
| `config` | Pricing, flags, kill-switches | ✓ | **off** |
| `admin.grant` | Grant / revoke admin roles | ✓ | **off** |

- Grant chip states: on = accent filled; off = slate outline; locked (Owner-only) = disabled with tooltip `Owner-only capability.`

### 16.3 Add / grant / revoke flows

**Add admin** — sheet:
- Title: `Add an admin`
- Fields: `User (search by email)` · `Level` (`Employee` default / `Owner`) · grant chips (Employee only).
- Helper: `Employee admins can only see and act on the queues you grant. They can't render or call anything outside their grants.`
- Confirm: `Add admin` · Cancel: `Cancel`
- Toast: `{name} added as {level} · logged {ref}`

**Grant change** — inline, no dialog, immediate:
- Toast: `Grants updated for {name} · logged {ref}`

**Promote to Owner** — dialog (consequence):
- Title: `Make {name} an Owner?`
- Body: `Owners have every capability, including money, impersonation, config, and granting admin. This is the highest level of access. This is logged.`
- Confirm: `Make Owner` · Cancel: `Cancel`

**Revoke admin** — dialog (consequence):
- Title: `Remove {name}'s admin access?`
- Body: `They lose all admin capabilities immediately. Their user account stays active. This is logged.`
- Confirm: `Revoke access` · Cancel: `Cancel`

- Forbidden-capability error (employee hits an ungranted surface): `You don't have access to this. Ask an Owner to grant it.` *(maps to `FORBIDDEN_ROLE`, server-enforced.)*

---

## 17. Platform: Activity, Analytics, Audit

### 17.1 Activity `/admin/activity`

- Title: `Activity log` · sub: `Every recorded event, filterable and exportable.`
- Controls: `Event type` (multi-select) · `User` (search) · `Date range` · `Export CSV`
- Row expander label: `Metadata` (JSON).
- CSV note: `Export is the DSAR workhorse until self-serve export ships.` *(operator-facing.)*
- Empty state: `No events match these filters.`

### 17.2 Analytics `/admin/analytics`

- Title: `Analytics`
- Board tabs: `Executive` · `Growth` · `Health`
- Executive panels: `MRR` · `Active professionals` · `Trials & conversion` · `MQE` · `Response rate` · `Review density`
- Growth panels: `Activation funnel` (visit → signup → onboarded → listed → first enquiry) · `Search CTR` · `Time to first enquiry` · `Category fill` · `Geography`
- Health panels: `Churn` · `Failed payments` · `Notification delivery` · `Zero-result searches` · `Queue SLAs`
- Every chart footer link: `View underlying data →`
- Empty/no-data panel: `Not enough data yet.`

### 17.3 Audit `/admin/audit`

- Title: `Audit log` · sub: `Immutable record of every admin action. Read-only.`
- Filters: `Actor` · `Action` · `Target` · `Date range` · `Export CSV`
- Row: `{actor} {action} {target} · {timestamp}`
- Empty: `No audit entries match these filters.`

---

## 18. Diagnostics `/admin/diagnostics`

*(Current code: "Auth Diagnostics" — a masked session/profile snapshot with a warning card. V2 expands it to full platform health. See §22.)*

### 18.1 V2 labels

- Title: `Diagnostics`
- Sections: `Health checks` · `Crons` · `Environment` · `External services`
- Health-check row: `{endpoint} · {ok|degraded|down}` — green/amber/red.
- Cron row: `{job} · last ran {relative} · next due {relative}` — red if stale past schedule.
- Env-presence row: `{VAR_NAME} · present / missing` — **names only, never values**.
- External link-outs: `Open Sentry ↗` · `Open PostHog ↗`
- Stale banner: `{n} checks are overdue. Something may be down.`

### 18.2 Current "Auth Diagnostics" strings (as shipped)

- Title: `Auth Diagnostics` · sub: `Admin-only snapshot of the current auth session and profile state.`
- Warning card: `Avoid sharing this page publicly. It exposes session metadata and cookie names.`
- Rows (masked): `Authenticated user` · `Auth user id` · `Auth email` · `Session present` · `Session expires at` · `Profile id` · `Profile role` · `Role confirmed` · `App URL` · `Supabase URL` · `User agent` · `x-forwarded-for` · `Cookie names`.

---

## 19. Admin 360 account page ([13 §13.4](../13-ANALYTICS-AND-INTELLIGENCE.md))

Five-zone account view reachable from any directory row or search result.

- Zone titles: `Overview` (1) · `Performance` (2) · `Interactions` (3) · `Relationships` (4) · `Money` (5)
- Header chips: role/subtype/tier · account status · listing status · verification-ladder position · `Pioneer {cohort}` · `Created {date}` · `Last seen {relative}`.
- Performance StatCard labels (professional): `Profile views` · `Search appearances` · `Enquiries received` · `Response rate` · `Median response time` · `Quote acceptance` · `Jobs completed` · `Invoiced (TTD)` · `Reviews {avg}★ ({count})`.
- Performance StatCards (customer): `Enquiries sent` · `Response-received rate` · `Reviews written` · `Reveals used` · `KYC state`.
- Range selector: `30d` · `90d` · `365d`.
- Interactions filter chips: `Discovery` · `Enquiry` · `Commerce` · `Billing` · `Trust` · `Admin`.
- Interactions empty: `No recorded interactions in this range.`
- Relationships label: `Top counterparties` · row `{name} · {count} interactions · last {relative}`.
- Money zone gate (employee without finance grant): `The Money zone is limited to Owners and Finance. Ask an Owner if you need access.`
- Export button (Owner/Finance only): `Export this account (CSV)` · confirm `This exports {name}'s full event history. The export is logged.`
- Every-view audit note (silent): each 360 open logs `admin_action{account_360_viewed}`.

---

## 20. Cross-cutting patterns

### 20.1 Toast / audit reference

- Success: `{Action} · logged {ref}` (ref links to the audit entry).
- Failure (generic): `Couldn't {action}. Nothing was changed — try again.`
- Reversible-action success adds: `Undo` (where the data model allows, within the session).

### 20.2 Confirm-dialog skeleton

- Every destructive/irreversible confirm: **Title** (question) · **Body** (one consequence sentence) · **Confirm** (verb) · **Cancel** (`Cancel` or a "keep" verb).
- Double-confirm (type-to-confirm) reserved for: soft-delete account, grant admin, make Owner.

### 20.3 Error strings by taxonomy code ([09 §9.1](../09-BACKEND-PLATFORM.md))

| Code | Operator-facing string |
|---|---|
| `UNAUTHENTICATED` | `Your session expired. Sign in again.` |
| `FORBIDDEN_ROLE` | `You don't have access to this. Ask an Owner to grant it.` |
| `CONFLICT_STATE` | `This changed since you loaded it. Refresh and try again.` |
| `NOT_FOUND` | `That record no longer exists.` |
| `INVALID_INPUT` | `Check the highlighted fields and try again.` |
| `RATE_LIMITED` | `Too many actions too fast. Wait a moment.` |
| `INTERNAL` | `Something went wrong on our end. Nothing was changed.` |

### 20.4 Loading & empty conventions

- Evidence-gated buttons never render before evidence loads (`Loading evidence…`).
- Every queue and table ships loading, empty, and error states.
- Virtualise tables past 200 rows (a11y/speed rule) — no copy impact, noted for the builder.

---

## 21. Coverage map (surface → section)

| Surface | Section |
|---|---|
| Shell / nav / search | §2 |
| Queue board + SLA chips | §3 |
| Shared queue pattern | §4 |
| Professional approvals | §5 |
| Verification | §6 |
| KYC | §7 |
| Youth | §8 |
| Reviews | §9 |
| Disputes (+ WA templates, outcomes) | §10 |
| Registration assistance | §11 |
| Orders | §12 |
| Directory + impersonation | §13 |
| Subscriptions | §14 |
| Ads (+ review checklist) | §15 |
| Admin team / RBAC | §16 |
| Activity / Analytics / Audit | §17 |
| Diagnostics | §18 |
| Admin 360 | §19 |
| Cross-cutting | §20 |

---

## 22. Build-vs-exists flags (code = truth for what EXISTS; chapter = truth for what V2 BUILDS)

1. **Nav model differs.** Code ships a topic-grouped sidebar (`Overview / Marketplace / Trust / Growth / Insights / Ops`) with routes `/admin/workers`, `/admin/businesses`, `/admin/worker-verification`, `/admin/insurance`, `/admin/orders` (labelled `Store Orders`). V2 (§2) reorganises into `Queues / Directory / Commercial / Platform` with count chips and consolidated routes (`/admin/professionals`, `/admin/verification`). Copy above uses the V2 routes/labels; the builder must add redirects from legacy routes (chapter §6.3 acceptance).
2. **No canned reasons exist yet.** Worker-verification, KYC, and youth-review all use a single free-text reason today. Reviews use an optional free-text note. Every canned reason set in §§5.5, 6.4, 7.3, 8.3, 9.4, 15.4 is V2 copy to be added.
3. **No queue board / SLA timers exist.** `/admin` is not yet a queue board with SLA chips; §3 is a V2 build.
4. **Impersonation ≠ recorded impersonation.** Code's "Admin preview" is a role/tier *preview* cookie (`PREVIEW_COOKIE`, 8h) with no reason field and no recorded-session warning. §13.4 specifies true recorded impersonation with a required reason and persistent banner. Both can coexist; the audit warning copy is new.
5. **Registration assistance is two concepts.** Code = a registration-*state verifier* (`pending_registration → registered_verified/unregistered`) with WhatsApp approval/rejection links. Chapter §6.8 = a **Launch Bundle fulfilment pipeline** (Paid → … → Kit shipped). §11 documents both and flags the ambiguity; product must confirm whether these merge or sit as two tabs on the same route.
6. **Dispute notifications & case-notes UI not wired.** The `case_notes` API exists but there's no timeline UI; the dispute PATCH route sends **no** party notification on resolution, and there is no reviewer-contact WhatsApp template. §§10.2, 10.5, 10.6 are V2 copy for behaviour the chapter requires ("both parties notified on resolution").
7. **RBAC does not exist.** Role is a single `admin` flag; there is no `admin_roles` table or `requireAdminCapability()`. All of §16 is a V2 build; capability keys in §16.2 are proposed seed values consistent with chapter §6.13.
8. **Diagnostics is auth-only.** Current page is a masked session snapshot titled "Auth Diagnostics"; §18.1 (health checks, crons, env-presence, Sentry/PostHog link-outs) is the V2 expansion.
9. **Subscriptions panel is read-only.** No Stripe links, manual-payment form, or tier override exist yet; §14.2 is a V2 build. The code's filter label "Discount period" maps to Stripe `trialling` — retained.
10. **Orders branding enum.** `OrdersClient` types branding as `tradelynq | custom`; the June 2026 migration widens the DB CHECK to `tradelynq | sponsor | custom`. §12.1 uses all three; the client type needs updating for the `sponsor` co-brand label to render.
11. **Ads are admin-created, not advertiser-submitted.** No submission/review queue exists; the "ads review checklist" (§15.4) and reject reasons are V2 copy for when `ad_submitted`/`ad_review_decided` events ([13 §13.3](../13-ANALYTICS-AND-INTELLIGENCE.md)) ship. Ad types in code are `banner | category_sponsor | worker_boost` (labelled `Professional Boost`) — retained.
12. **Emoji-in-copy.** The shipped Registered-Business approval WhatsApp string contains a `✓` glyph ("Registered Business ✓"). V2 copy law bans emoji/glyphs in user-facing copy — §11.3 flags the rewrite to "Registered Business badge".
13. **Reviewer-contact number.** `buildWaApprovalLink` hardcodes a placeholder admin WhatsApp number (`18687841234`) with a `// update as needed` comment. The reviewer-contact template (§10.5) and all WA sends must resolve the real admin number from config, not a literal.

---

*Detail layer · admin console. Chapter: [06-ADMIN-CONSOLE.md](../06-ADMIN-CONSOLE.md) · [13 §13.4](../13-ANALYTICS-AND-INTELLIGENCE.md). Siblings: see `docs/v2/details/`.*
