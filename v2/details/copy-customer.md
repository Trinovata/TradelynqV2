# Copy Deck — Customer Portal

*Every user-facing string in the authenticated customer surface (technical role `homeowner`): home, enquiries list and detail, quote panel, review flow, jobs and invoices received, saved, KYC verification, and settings. This is the verbatim source of truth — a builder types these strings exactly, never inventing copy at the component. Copy is grounded in the current code (`app/(homeowner)/…`, `components/shared/…`, `app/api/homeowner/kyc`, `app/api/reviews/submit`) and reconciled with the V2 rebuild in [../04-SITE-CUSTOMER.md](../04-SITE-CUSTOMER.md) and the flow machines in [../08-FLOWS.md](../08-FLOWS.md); where code and chapter disagree, both are shown and the gap is flagged in §14.*

---

## 1. Conventions for reading this deck

1. **Verbatim rule.** Copy in the "String" column is final. `{tokens}` are runtime substitutions (never shown literally). Never add exclamation marks, emoji, or hype the deck does not contain.
2. **Vocabulary.** Customers are addressed as themselves ("you"); the other party is always **the professional** or **{name}** — never "worker", "vendor", "service provider", "tradesperson", or "contractor". The word "Customer" appears only where the portal labels the user's own role.
3. **Commonwealth / T&T English.** colour, organisation, enquiry, recognise, catalogue, favourite, licence (noun). Dates render `en-TT`.
4. **Numerals in mono.** Every count, money value, date, and relative time renders in JetBrains Mono with tabular-nums. Money is **always** `TTD $X,XXX` via `formatTTD()` — never a bare number, never USD.
5. **Status → colour law** (fixed across the platform; expressed only through semantic tokens, never literal hex):

   | State bucket | Token | Applies to |
   |---|---|---|
   | pending / awaiting | `--status-pending` (amber) | enquiry `pending`, invoice `sent`(=Pending), KYC `submitted` |
   | active / accepted | `--status-active` (accent) | enquiry `accepted`/`in_progress`, quote `accepted` |
   | completed / verified / paid | `--status-success` (emerald) | enquiry `completed`, KYC `verified`, invoice `paid`, job `completed` |
   | declined / cancelled / overdue | `--status-danger` (red) | enquiry `declined`/`cancelled`, invoice `overdue`, KYC `rejected` |
   | draft / neutral / converted | `--status-neutral` (slate) | invoice `draft`, quote `converted`/`expired`, job `invoiced` |

6. **Motion IDs** (M#) reference [../02-DESIGN-SYSTEM.md](../02-DESIGN-SYSTEM.md) §2.4: M7 skeleton, M9 optimistic toggle, M13 success confirm, M14 tab switch.
7. **Error taxonomy** codes reference [../09-BACKEND-PLATFORM.md](../09-BACKEND-PLATFORM.md) §9.1. No raw code is ever shown to a customer; §13 maps each code to a human sentence.
8. **Trust-language law** (chapter §4.7): every gate states *why* it exists in one sentence with the action adjacent. No bare error strings anywhere in this surface.

---

## 2. Home `/home` — greeting and shell

### 2.1 Greeting variants (time-aware, Port of Spain)

The greeting reads the hour in `America/Port_of_Spain` (`toLocaleString` with `timeZone`). Thresholds are verified in `app/(homeowner)/home/page.tsx` (`greeting()`).

| Condition (local hour `h`) | String |
|---|---|
| `h < 12` | `Good morning, {firstName}` |
| `12 ≤ h < 17` | `Good afternoon, {firstName}` |
| `h ≥ 17` | `Good evening, {firstName}` |
| `{firstName}` unresolved | falls back to `there` → e.g. `Good morning, there` |

- Rendered at `display-lg`, weight per display scale. **No emoji** (current code appends `👋` — banned in V2 UI, see §14).
- Sub-line, `text-sm` muted: the current Port of Spain date, e.g. `Wednesday, 16 July 2026` (`en-TT`, `weekday/day/month/year`).
- **No stats row** in V2 (counts without an action are furniture — chapter §4.1). The three-tile "Active enquiries / Saved professionals / Upcoming bookings" block present in current code is removed.

### 2.2 Needs-attention strip — banner copy for every trigger

Renders only when at least one trigger is live; priority-ordered; **maximum 3 banners**. Each banner is one sentence of context + one adjacent action. Order top-to-bottom is the row order below.

| # | Trigger (server-derived) | Banner text | Primary action label | Action target | Token |
|---|---|---|---|---|---|
| 1 | Enquiry `completed`, no review exists for it | `Your job with {name} is complete — leave a review` | `Leave a review` | opens ReviewModal for that enquiry | `--status-success` |
| 2 | `kyc_status ≠ verified` AND free reveals exhausted (`connection_count ≥ 2`) | `Verify your identity to keep contacting professionals` | `Verify now` | `/settings/verify` | `--status-pending` |
| 3 | `kyc_status = rejected` | `Your verification needs another look — a quick re-upload will do it` | `Resume verification` | `/settings/verify` | `--status-danger` |
| 4 | Quote received on an active enquiry (`quotes.status = sent`/`viewed`) | `{name} sent you a quote — view and respond` | `View quote` | that enquiry's detail, quote panel anchored | `--status-active` |

- If more than 3 triggers are live, keep the 3 highest by the order above and drop the rest silently.
- Each banner announces via `aria-live="polite"` when it first mounts.

### 2.3 Free-contact meter (pre-exhaustion state)

Shown only when `kyc_status ≠ verified` **and** `connection_count < 2`. This is guidance, not a gate — distinct from banner #2 above (which fires at exhaustion).

| Condition | Headline | Sub-line | Counter chip |
|---|---|---|---|
| `connection_count = 0` | `You have 2 free contact reveals` | `After that, verify your identity once to keep connecting with professionals.` + inline link `Verify now` → `/settings/verify` | `0/2 used` (mono) |
| `connection_count = 1` | `1 free contact reveal remaining` | same sub-line | `1/2 used` (mono) |

### 2.4 Section headers and empty states

| Section | Header | Non-empty note | Empty state |
|---|---|---|---|
| Active enquiries | `Active requests` | `View all` link when > 5 (→ `/home/enquiries`) | Title `No active requests` · body `When you enquire with a professional, it shows up here.` · action `Find a professional` → `/search` |
| Saved professionals | `Saved` | horizontal scroll-snap row | section omitted entirely when empty (no placeholder) |
| Recommended | `Top rated near {area}` (area set) · `Top-rated professionals` (no area) | `See all` → `/search` | section omitted when there are no eligible professionals |

### 2.5 Brand-new customer hero (nothing anywhere)

When the customer has zero enquiries, zero saved, and no attention items, replace the whole page body with a single welcoming hero:

- Heading: `Find your first professional`
- Body: `Search Trinidad & Tobago's professionals by category or name. Enquiring is free and takes under a minute.`
- Inline search field placeholder: `Try "plumber", "makeup artist", "web designer"…`
- Category chip row heading (optional): `Popular categories`

---

## 3. Enquiries list `/home/enquiries`

### 3.1 Header and tabs

- Page title: `My Enquiries`
- Subtitle when empty: `You haven't sent any enquiries yet.`
- Subtitle when populated: `{total} total · {activeCount} active` (both numbers mono; `·` middot).
- Header action button: `Find a professional` → `/search`.
- **Tabs** (M14, mono counts): `Active ({n})` · `Completed ({n})` · `All ({n})`.
  - Active = statuses `pending`, `accepted`, `in_progress`.
  - Completed = status `completed`.

### 3.2 Row copy

| Element | Source | Format |
|---|---|---|
| Professional name | `worker_profiles.business_name` | `text-sm` semibold, accent |
| Description | `job_enquiries.description` | 2-line clamp |
| Sent date | `created_at` | `en-TT` day/month/year, mono |
| Preferred date (if set) | `preferred_date` | prefixed `Preferred: {day month}`, mono |
| Status badge | see §4.1 labels | dot + label |

### 3.3 Per-tab empty states

| Tab | Title | Body | Action |
|---|---|---|---|
| Active | `Nothing active right now` | `Enquiries you're waiting to hear back on will appear here.` | `Find a professional` → `/search` |
| Completed | `Nothing completed yet` | `Once a job wraps up, it moves here — and you can leave a review.` | (none) |
| All (truly zero) | `No enquiries yet` | `Browse professionals and send an enquiry to get started. It's free and takes less than a minute.` | `Browse professionals` → `/search` |

---

## 4. Enquiry detail `/home/enquiries/[id]`

### 4.1 Status labels and description lines

Every status renders a **label** (badge) plus a **one-line description** shown under the timeline node and in the status meta row. Labels are verified in `STATUS_CONFIG`.

| Status | Label | Description line (customer-facing) | Token |
|---|---|---|---|
| `pending` | `Pending` | `Sent to {name}. Waiting for them to respond.` | pending |
| `accepted` | `Accepted` | `{name} accepted your request — reach out to arrange the details.` | active |
| `in_progress` | `In progress` | `{name} has started work on this.` | active |
| `completed` | `Completed` | `This job is finished. Leave a review to help others.` | success |
| `declined` | `Declined` | `{name} isn't able to take this one on.` | danger |
| `cancelled` | `Cancelled` | `You cancelled this request.` | danger |

- Header title: `Enquiry to {name}`; sub-line `Sent {created date-time}` (`en-TT`, mono).
- "Your message" block heading: `Your message` (renders `description` verbatim, whitespace preserved).
- Meta grid labels: `Category`, `Preferred date`, `Contact preference`, `Status`.

### 4.2 Status timeline (Timeline component)

Nodes appear in machine order; each carries a timestamp (mono). The branch node is either accepted or declined, never both.

| Node | Node title | Timestamp source |
|---|---|---|
| 1 | `Request sent` | `created_at` |
| 2a | `Accepted by {name}` | acceptance transition time |
| 2b | `Declined by {name}` | decline transition time |
| 3 | `Work in progress` | `in_progress` transition time |
| 4 | `Completed` | `completed_at` |

### 4.3 Declined-with-reason presentation

When `status = declined` and `declined_reason` is present:

- Panel heading: `Declined by professional`
- Reason: `declined_reason` shown **verbatim** (never paraphrased, never truncated).
- Follow-on action (chapter §4.2): `Find similar professionals` → search pre-filtered by the enquiry's `category_id` and the customer's area.
- If `declined_reason` is empty: show the panel with body `{name} declined this request without leaving a reason.` and the same follow-on action.

### 4.4 Action zone by state

| State | Control(s) | Label(s) |
|---|---|---|
| `pending` | ghost destructive button → ConfirmDialog | `Cancel request` |
| `accepted` / `in_progress` | primary WhatsApp deep link (context pre-filled) | `Chat with {name}` |
| `completed`, no review | primary | `Leave a review` (opens ReviewModal) |
| `completed`, review exists | status chip (no button) | see §6.4 |
| `declined` / `cancelled` | secondary | `Find similar professionals` |

### 4.5 Cancel confirmation (ConfirmDialog)

Cancel is available on `pending` only (chapter §4.2). *No cancel endpoint exists in current code — this is a V2 build, see §14.*

| Element | String |
|---|---|
| Title | `Cancel this request?` |
| Body | `We'll let {name} know you no longer need help with this. You can't undo a cancellation, but you can always send a fresh enquiry.` |
| Confirm button (destructive) | `Cancel request` |
| Dismiss button | `Keep request` |
| In-flight | `Cancelling…` |
| Success toast (M13) | `Request cancelled.` |
| Failure toast | `We couldn't cancel that just now. Please try again.` |

---

## 5. Quote panel (embedded in enquiry detail)

Copy is drawn from the working public quote portal (`app/(public)/q/[token]/QuotePortalClient.tsx`); V2 embeds the same logic in the enquiry detail so the customer responds in place (chapter §4.2). Response is idempotent — a second tap shows the recorded response and its timestamp.

### 5.1 Panel chrome and quote status labels

| Element | String |
|---|---|
| Panel heading | `Quote` |
| Sub-line | `From {name}` |
| "Prepared for" label | `Prepared for` (value = customer name) |
| "Valid until" label | `Valid until` (value = `valid_until`, `en-TT` long date) |
| Line item row | `{description} × {quantity}` … `{TTD amount}` (money mono, right-aligned) |
| No line items | `No line items` |
| VAT row | `VAT ({vat_percent}%)` … `{TTD vat_amount}` (shown only when > 0) |
| Total row | `Total` … `{TTD total}` (money mono, bold) |

Quote status badge labels (verified in `STATUS_LABEL`):

| `quotes.status` | Label | Token |
|---|---|---|
| `draft` | `Draft` | neutral |
| `sent` | `Pending response` | pending |
| `viewed` | `Viewed` | neutral |
| `accepted` | `Accepted` | active |
| `declined` | `Declined` | danger |
| `expired` | `Expired` | neutral |
| `converted` | `Converted` | neutral |

### 5.2 Actions and confirmations

Three actions when the quote is live (`sent`/`viewed`, not expired): Accept, Decline, Discuss on WhatsApp.

| Action | Idle label | In-flight label |
|---|---|---|
| Accept | `Accept quote` | `Accepting…` |
| Decline | `Decline` | `Declining…` |
| Discuss | `Discuss on WhatsApp` | (opens deep link, no in-flight) |

**Accept confirmation (ConfirmDialog before commit):**

| Element | String |
|---|---|
| Title | `Accept this quote?` |
| Body | `Accepting tells {name} you're happy to go ahead at {TTD total}. They'll turn this into a job and send your invoice.` |
| Confirm | `Accept quote` |
| Dismiss | `Not yet` |

**Decline confirmation:**

| Element | String |
|---|---|
| Title | `Decline this quote?` |
| Body | `We'll let {name} know this quote isn't right for you. You can still message them if you'd like changes.` |
| Confirm (destructive) | `Decline quote` |
| Dismiss | `Keep it open` |
| Optional reason field label | `Reason (optional)` · placeholder `Let {name} know what would work better…` |

### 5.3 Post-response success copy (in-place, M13)

| Resulting status | String | Token |
|---|---|---|
| `accepted` / `converted` | `Quote accepted. {name} will send your invoice shortly.` | success |
| `declined` | `Quote declined. You can still reach {name} on WhatsApp if things change.` | danger |
| `expired` (viewed after lapse) | `This quote has expired. Ask {name} for an updated one.` | neutral |
| already responded (idempotent re-open) | `You {accepted / declined} this quote on {date} at {time}.` | matches status |

---

## 6. Review flow (ReviewModal)

Verified in `components/shared/ReviewModal.tsx`, `app/(homeowner)/home/enquiries/[id]/ReviewButton.tsx`, and `app/api/reviews/submit/route.ts`. Eligibility is server-verified: enquiry must be `completed`, owned by the customer, matched to the professional, and have no existing review (409 on duplicate).

### 6.1 Modal chrome

| Element | String |
|---|---|
| Title (form state) | `Review {name}` |
| Title (success state) | `Review submitted` |
| Close button aria-label | `Close` |
| Rating field label | `Your rating` |
| Rating validation | `Please select a rating` |
| Review field label | `Your review` + hint `(20–600 characters)` |
| Review placeholder | `Describe your experience with {name}…` |
| Character counter | `{n}/600` (mono) |
| Min-length validation | `Please write at least 20 characters` |
| Submit button | `Submit review` · in-flight `Submitting…` |
| Cancel button | `Cancel` |

*Chapter §4.2 specifies a 20–2000 range plus an optional photo upload; code enforces 20–600 with no photo. See §14.*

### 6.2 Moderation expectation line (success state)

| Element | String |
|---|---|
| Success heading | `Thank you for your review` |
| Moderation line (current code) | `Your review is being moderated and will appear on the profile within 1–2 business days.` |
| Moderation line (chapter §4.2 target) | `Reviews are published after a quick check by our team.` |
| Done button | `Done` |

Use the chapter target line in V2; it avoids promising a fixed turnaround. See §14.

### 6.3 Enquiry-detail review prompt (before modal opens)

| State | Heading | Body |
|---|---|---|
| Not yet reviewed | `How did it go?` | `Share your experience to help others find great professionals.` |
| Already reviewed | `Your review` | (see §6.4) |

### 6.4 Already-reviewed states

- Inline chip (enquiry detail): `You've already left a review for this job.` (emerald, star glyph).
- Honest review status (chapter §4.2 — surface the review's own moderation state):

  | `reviews.status` | Chip text | Token |
  |---|---|---|
  | `pending` | `Your review is awaiting approval.` | pending |
  | `approved` | `Your review is live on {name}'s profile.` | success |
  | `rejected` | `Your review wasn't published. Contact us on WhatsApp if you have questions.` | danger |

- Duplicate submit (server 409) is treated as success in the UI: the modal shows the success state rather than an error.

---

## 7. Jobs received `/jobs`

Read-side view of professional-created job records. No edit affordances anywhere.

| Element | String |
|---|---|
| Page title | `My Jobs` |
| Subtitle | `Track all your jobs with professionals on TradeLynq.` |
| Empty title | `No jobs yet` |
| Empty body | `Enquire with a professional to get started. Your jobs will appear here.` |
| Empty action | `Find a professional →` → `/search` |
| Row title fallback | `Job enquiry` (when the job has no title) |
| Row professional fallback | `Professional` |
| Row link | `View profile` → `/businesses/{slug}` |

Job status labels (verified in `JOB_STATUS`):

| `jobs.status` | Label | Token |
|---|---|---|
| `enquiry` | `Enquiry sent` | active |
| `accepted` | `Accepted` | active |
| `in_progress` | `In progress` | pending |
| `completed` | `Completed` | neutral |
| `invoiced` | `Invoiced` | neutral |

---

## 8. Invoices received `/invoices`

Read-side view of professional-issued invoices. Totals always `TTD $X,XXX` mono.

| Element | String |
|---|---|
| Page title | `My Invoices` |
| Subtitle | `All invoices sent to you by professionals on TradeLynq.` |
| Empty title | `No invoices yet` |
| Empty body | `When a professional sends you an invoice via TradeLynq, it will appear here.` |
| Table headers | `Professional` · `Invoice #` · `Amount` (right) · `Status` · `Date` · (blank) |
| Row link | `View` → `/i/{public_token}` |

Invoice status labels (verified in `STATUS_LABELS`):

| `invoices.status` | Customer label | Token |
|---|---|---|
| `draft` | `Draft` | neutral |
| `sent` | `Pending` | pending |
| `viewed` | `Viewed` | neutral |
| `paid` | `Paid` | success |
| `overdue` | `Overdue` | danger |
| `cancelled` | `Cancelled` | neutral |

### 8.1 Invoice detail / acknowledge (mirrors `/i/[token]`)

| Element | String |
|---|---|
| Download control | `Download PDF` |
| Acknowledge action | `I've received this invoice` |
| Acknowledge success toast (M13) | `Thanks — {name} has been notified you received it.` |
| Already acknowledged | `You confirmed receipt on {date}.` |
| Payment note (customer-facing) | `Payment is arranged directly with {name}. TradeLynq doesn't process this payment.` |

Acknowledging fires the professional-side event/webhook (chapter §4.3, flow §8.4). No "pay now" button — payment happens off-platform today.

---

## 9. Saved `/saved`

Verified in `app/(homeowner)/saved/page.tsx`. Grid of `WorkerCard`; unsave via optimistic `SaveButton` toggle (M9 on the heart) with an undo Toast.

| Element | String |
|---|---|
| Page title | `Saved Professionals` |
| Subtitle (populated) | `{n} saved professional{s}` (count mono) |
| Subtitle (empty) | `Professionals you save will appear here.` |
| Empty title | `No saved professionals yet` |
| Empty body | `Browse professionals and tap the save button to keep track of your favourites.` |
| Empty action | `Browse professionals` → `/search` |
| Unsave toast | `Removed from saved.` + action `Undo` |
| Undo restores | original list order (chapter acceptance: unsave-then-undo restores order) |
| Re-save toast | `Saved.` |

List paginates past 24 cards.

---

## 10. KYC verification `/settings/verify`

The highest-stakes form on the customer side. Verified in `app/(homeowner)/settings/verify/page.tsx` and `app/api/homeowner/kyc/route.ts`. Files land in bucket `kyc-documents` under `kyc/{userId}/…`; status is **server-forced** to `submitted` (the client can never claim `verified`). DOB is server-checked ≥ 18.

### 10.1 Intro block

| Element | String |
|---|---|
| Heading | `Verify your identity` |
| Why (chapter §4.5 target) | `You've used your 2 free contact reveals. A one-time identity check keeps TradeLynq safe for everyone.` |
| Why (current code) | `To keep TradeLynq safe, identity verification is required after 2 connections.` |
| What's needed | `You'll need a photo ID, a second document, a quick selfie, and your date of birth, address, and phone number.` |
| Time expectation (chapter §4.5) | `Most checks are done within 1 business day.` |
| Privacy footer | `Your files are restricted to TradeLynq staff for identity review and dispute resolution.` |

### 10.2 Step 1 — documents

Two upload slots. Accepted formats JPG / PNG / WEBP / PDF; max 8 MB per file (`MAX_UPLOAD_MB`). Client-side compression before upload.

| Slot | Label | Guidance line | Accepts |
|---|---|---|---|
| Primary ID | `Primary ID (national ID, passport, or driver's permit)` | `Make sure all four corners are visible and the text is readable.` | image or PDF |
| Secondary document | `Secondary document (utility bill, bank statement, or a second ID)` | `Must show your name — a bill or statement from the last 3 months works well.` | image or PDF |

Upload control microcopy:

| State | String |
|---|---|
| Idle dropzone | `Click to upload` |
| Uploading | `Uploading…` |
| Uploaded chip | `File uploaded` + action `Replace` |
| Wrong type (docs) | `Only JPG, PNG, WEBP, or PDF files are allowed.` |
| Too large | `File is too large. Max upload size is 8MB.` |

### 10.3 Step 2 — selfie

| Element | String |
|---|---|
| Label | `Selfie` |
| Guidance | `Face the camera in good light. Your face should be clear and match your ID.` |
| Framing tip | `No hats or sunglasses, and keep your whole face in frame.` |
| Wrong type | `Selfie must be an image file (JPG, PNG, WEBP).` |
| PDF rejected | `Selfie must be an image file, not a PDF.` |

*Current code labels this "Biometric selfie"; V2 uses plain "Selfie" (chapter §4.5). See §14.*

### 10.4 Step 3 — details

| Field | Label | Placeholder / help | Validation copy |
|---|---|---|---|
| Date of birth | `Date of birth` | date picker | `You must be at least 18 years old to continue.` (server, 422) |
| Address | `Verified home address` | placeholder `Street, area, town/city` | `Please enter your address.` (min 10 chars) |
| Phone | `Phone number` | placeholder `e.g. +1 868 555 1234` | `Enter a valid phone number.` (server, 422) |

### 10.5 Submit + confirm dialog

| Element | String |
|---|---|
| Submit button | `Submit verification` · in-flight `Submitting…` |
| Missing docs guard | `Please upload both documents and your selfie before submitting.` |
| Missing details guard | `Please complete date of birth, address, and phone number.` |
| Confirm dialog title | `Send this for review?` |
| Confirm dialog body | `We'll check your documents and let you know within 1 business day. Make sure your ID and selfie are clear before sending.` |
| Confirm button | `Submit for review` |
| Dismiss | `Review again` |

### 10.6 Status cards (return visits)

| `kyc_status` | Icon token | Heading | Body | Actions |
|---|---|---|---|---|
| `submitted` | pending | `Verification in progress` | `Your documents are under review. This usually takes 1 business day — we'll let you know as soon as it's done.` | `Back to dashboard` + WhatsApp link `Need help? Chat on WhatsApp` |
| `verified` | success | `Identity verified` | `You're all set — you can now contact unlimited professionals.` | `Back to dashboard` |
| `rejected` | danger | (form re-opens) banner: `Your verification needs another look` | reason shown verbatim (see §10.7) + `Please re-upload the document(s) noted above and resubmit.` | resubmit flow with prior safe fields retained |

WhatsApp help deep-link (submitted card) pre-fills: `Hi, I submitted my KYC package and need help with my verification status.`

### 10.7 Canned rejection reasons (admin → customer)

Admins currently type a free-text reason (`app/admin/kyc/KycReviewList.tsx`). V2 provides a **canned-reason library** the admin picks from (still editable). These are the eight templates; each is shown to the customer verbatim above the re-opened form. Each is specific, blame-free, and ends with a clear next step.

| Key | Template |
|---|---|
| `blurry` | `We couldn't read your ID clearly — the photo is blurry or too dark. Please upload a sharper, well-lit picture and resubmit.` |
| `expired` | `The ID you uploaded has expired. Please upload a current, valid document and resubmit.` |
| `name_mismatch` | `The name on your ID doesn't match your account name. Please upload an ID that matches, or update your name in settings, then resubmit.` |
| `selfie_mismatch` | `Your selfie didn't clearly match your ID photo. Please take a new selfie in good light, facing the camera, and resubmit.` |
| `unsupported_type` | `The primary document you uploaded isn't a type we accept. Please use a national ID, passport, or driver's permit and resubmit.` |
| `secondary_invalid` | `Your secondary document doesn't show your name or is older than 3 months. A recent utility bill, bank statement, or second ID works — please resubmit.` |
| `cropped` | `Part of your document was cut off. Please re-photograph it with all four corners visible and resubmit.` |
| `screenshot` | `We can't accept a screenshot or a photo of a screen. Please upload a direct photo or scan of the original document and resubmit.` |

*These reason templates are NEW (defined here). Current code has only a free-text field — see §14.*

---

## 11. Settings `/settings`

Verified in `app/(homeowner)/settings/page.tsx`. V2 restructures into flat cards (chapter §4.6): Profile, Appearance, Role, Legal, Account.

### 11.1 Page + Profile

| Element | String |
|---|---|
| Page title | `Settings` |
| Subtitle | `Manage your account, preferences, and data.` |
| Profile card heading | `Account` · sub `Your basic account details` |
| Field labels | `Name` · `Email` · `Role` · `Member since` |
| Role value mapping | `homeowner` → `Customer` · `worker`/`business` → `Professional` · `admin` → `Admin` |
| Contact-preference label | `Contact preference` (values: `WhatsApp` / `Call` / `Email`) |
| Location card heading | `Location` · sub `Your default area for search results` |
| Location empty | `Not set — search results will show all areas.` |

### 11.2 Appearance (theme)

Theme control moves into settings in V2 (currently only in the Navbar — see §14).

| Element | String |
|---|---|
| Card heading | `Appearance` · sub `Choose how TradeLynq looks` |
| Option labels | `System` · `Light` · `Dark` |
| System helper | `Match my device` |

### 11.3 Account verification chips

| Element | String |
|---|---|
| Card heading | `Account verification` · sub `Email, phone, and identity checks` |
| Email chip | `Email` · value `Verified` / `Pending` |
| Phone chip | `Phone` · value `Verified` / `Pending` |
| ID chip | `ID` · value from `kyc_status` (`Not required` / `Submitted` / `Verified` / `Rejected`) |
| Link | `Open verification` → `/settings/verify` |

### 11.4 Role / account-type (grace-period card)

Verified in `components/shared/RoleSwitcher.tsx` + `app/(homeowner)/settings/role/page.tsx`. Grace period = 72 hours, max 2 changes.

| Element | String |
|---|---|
| Role page title | `Account Type` |
| Role page intro | `Manage your account type. You can switch within 72 hours of signing up.` |
| Card heading | `Switch account type` |
| Current-role line | `You are currently signed up as a {Customer / Professional}.` |
| Grace window chip | `{hours} hours left in your grace period · {n} changes remaining` (both mono) |
| Switch prompt | `Switch to a {Professional / Customer} account?` |
| Switch button | `Switch to {Professional / Customer} account` |
| In-progress success | `Account switched to {target}. Redirecting…` |
| Grace expired | `Your 72-hour grace period has expired. Contact support to change your account type.` |
| Changes exhausted | `You have used all available role changes. Contact support to change your account type.` |
| Support link | `Contact support on WhatsApp` |
| **Active-enquiries block** (server rule, §8.2) | `You have {n} active enquir{y/ies}. Please resolve them before switching roles.` |

After grace expiry the card is hidden entirely except for the explainer line (chapter §4.6). *Current copy uses "client"/"professional"; V2 must use "Customer"/"Professional" — see §14.*

### 11.5 Legal

| Element | String |
|---|---|
| Card heading | `Legal` · sub `Documents you've accepted` |
| Row format | `{Document name} · v{version} · accepted {date}` (version + date mono) |
| Links | `Privacy policy` → `/legal/privacy` · `Terms of service` → `/legal/terms` |

### 11.6 Account — sign out and delete (truth copy)

Account deletion is a support-contact flow until DSAR automation ships; the copy states that truth rather than implying a self-serve button (chapter §4.6).

| Element | String |
|---|---|
| Card heading | `Account` |
| Sign out button | `Sign out` |
| Data rights preamble | `Under the Data Protection Act 2011, you can access, correct, or delete your personal data.` |
| Request export | `Request data export` (WhatsApp deep link) |
| Delete account button | `Request account deletion` |
| Delete truth line | `Account deletion is handled by our team so we can remove your data safely. Message us on WhatsApp and we'll take care of it — usually within a few business days.` |
| Delete WhatsApp prefill | `Hi, I would like to request deletion of my account and all associated data.` |

---

## 12. WhatsApp deep-link prefills (this surface)

Every accepted-work and support touchpoint offers a WhatsApp link with context pre-filled (`whatsappLink()` → `wa.me/{TRADELYNQ_WHATSAPP}`). The portal is the record; WhatsApp is the conversation (chapter §4.7).

| Context | Pre-filled message |
|---|---|
| General support | `Hi, I need help with my TradeLynq account.` |
| KYC status help | `Hi, I submitted my KYC package and need help with my verification status.` |
| Data export | `Hi, I would like to request an export of my personal data.` |
| Account deletion | `Hi, I would like to request deletion of my account and all associated data.` |
| Role-switch help | `Hi, I need help switching my account type on TradeLynq.` |
| Quote question | `Hi, I have a question about a quote from {name} on TradeLynq.` |
| Chat with professional | professional's own WhatsApp with enquiry context (their `contact_whatsapp`) |

---

## 13. Error strings mapped to the taxonomy

No raw code is shown. Every error surfaces as a sentence with a recovery path (chapter §4.7). Codes per [../09-BACKEND-PLATFORM.md](../09-BACKEND-PLATFORM.md) §9.1.

| Code | Customer-facing string | Recovery |
|---|---|---|
| `UNAUTHENTICATED` | `Please sign in to continue.` | redirect to `/login?next=…` |
| `KYC_REQUIRED` | `Verify your identity once to keep contacting professionals.` | `Verify now` → `/settings/verify` |
| `LEGAL_ACCEPTANCE_REQUIRED` | `Please review and accept our updated terms to continue.` | inline LegalAcceptanceModal |
| `NOT_FOUND` (enquiry not yours) | friendly redirect to `/home/enquiries` (no error card) | — |
| `CONFLICT_STATE` (already responded) | `You've already responded to this.` | show recorded state + timestamp |
| `DUPLICATE` (review 409) | treated as success; show `You've already left a review for this job.` | — |
| `RATE_LIMITED` | `You're doing that a bit too fast — give it a moment and try again.` | retry after cool-down |
| `INVALID_INPUT` | field-level message (see §6, §10) | inline field error |
| `INTERNAL` | `Something went wrong on our side. Please try again.` | retry; WhatsApp fallback |
| Duplicate enquiry < 60s (409, §8.2) | `You've just sent this — give {name} a moment to reply.` | — |

---

## 14. Flags — code vs. chapter gaps

1. **Emoji in home greeting.** `app/(homeowner)/home/page.tsx` renders `{firstName} 👋`. Emoji in product UI is banned (North Star §1.3, anti-slop covenant). V2 removes it — this deck's greeting has no emoji.
2. **Home is pre-rebuild.** Current home still has the stats row, `HiringTips`, area context card, quick-links panel, `AdPlaceholder`, and a 30s `AutoRefresh`. Chapter §4.1 removes all of these (no ads in the signed-in portal; auto-refresh → revalidate-on-focus). This deck documents the V2 target; the current banners/panels are superseded.
3. **Testimonial length.** `ReviewModal` + `CONTENT_LIMITS.TESTIMONIAL_MAX` = 600; chapter §4.2 specifies 20–2000. Deck shows both; range is unresolved (recommend confirming the intended max before build).
4. **Review photo upload.** Chapter §4.2 lists an optional photo upload in the review modal; no photo field exists in code. Not yet built.
5. **Moderation line.** Code promises "within 1–2 business days"; chapter §4.2 uses the softer `Reviews are published after a quick check by our team.` V2 should adopt the chapter line (no fixed-time promise).
6. **Enquiry description max.** `ENQUIRY_DESCRIPTION_MAX` = 1000 in code; chapters §4.2 and §8.2 cite 20–2000. Flagged for reconciliation (affects enquiry compose, not owned by this file, but referenced by validation copy).
7. **Cancel request not implemented.** No cancel-enquiry endpoint exists; the `Cancel request` control, its ConfirmDialog, and toasts (§4.5) are a V2 build.
8. **Quote panel not embedded.** Accept/decline works only on the public `/q/[token]` portal today. Embedding it in `/home/enquiries/[id]` (with `Discuss on WhatsApp`) is a V2 build; `app/api/enquiries/[id]/quote-response` already exists to support it.
9. **KYC `pending` legacy status.** The `KycStatus` type and `allowedStatuses` in `app/api/homeowner/kyc/route.ts` include `'pending'`, but flow §8.5 states the machine has no distinct "pending" (submitted *is* pending). Treat `pending` as legacy/equivalent to `not_required` for copy; do not surface it as a separate state.
10. **KYC storage path.** Chapter §4.5 writes `kyc-documents/{userId}/…`; code uploads to `kyc/{userId}/…` inside the `kyc-documents` bucket. Cosmetic path difference — the userId scoping is enforced by `normaliseKycPath`.
11. **KYC rejection reasons are free-text.** Admins type a reason today (placeholder `e.g. ID document is expired…`). The eight canned templates in §10.7 are defined here and are not yet in code.
12. **Selfie label.** Code says "Biometric selfie"; V2 deck uses "Selfie" for plainer, less clinical copy.
13. **Theme control location.** Theme toggle lives in the Navbar/NavbarDrawer, not in settings. Chapter §4.6 places an Appearance card in settings (System/Light/Dark) — a V2 addition.
14. **Role vocabulary.** `RoleSwitcher` and `app/(homeowner)/settings/page.tsx` still say "client" in places; canon requires user-facing "Customer". This deck uses "Customer" throughout; the components need the string swap.
15. **Grace unit.** `RoleSwitcher` shows **hours** remaining; chapter §4.6 says "days remaining mono". Hours is more precise inside a 72h window — deck keeps hours and flags the wording mismatch.
16. **Verification settings link target.** Settings currently links to `/account/verification`; the working KYC page is `/settings/verify`. Deck points at `/settings/verify` (the implemented route).
