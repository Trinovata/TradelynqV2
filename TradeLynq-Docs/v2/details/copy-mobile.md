# Mobile Apps — Complete Copy Deck (Customer & Business)

*Every user-facing string for the two Expo/React Native apps (`apps/customer`, `apps/business` in `Tradelynq-App`): tab labels, screen headings, CTAs, empty/loading/error states, offline copy, notification-permission priming, every push template, notification-preferences labels, deep-link fallbacks, handoff-to-web copy, and App Store / Google Play listing copy. This is the writing layer for [07 Mobile Apps](../07-MOBILE-APPS.md) and the mobile side of the [08 §8.11 lifecycle matrix](../08-FLOWS.md). Where a string already ships in code it is marked **(current)**; where V2 introduces it, **(V2)**. Copy is final and paste-ready — no placeholders.*

---

## 1. Conventions this deck obeys

1. **Voice.** Plain, warm, confident, specific. Short sentences. No hype, no "seamless / unlock / all-in-one", no exclamation stacking (one "!" reserved for the single M13 success moment per flow). Address the reader as "you". Commonwealth / T&T English throughout: enquiry, colour, organise, catalogue, favourite, recognise, cancelled.
2. **Names.** "Customer" and "Professional" in all visible copy. Technical roles (`homeowner`, `worker`, `business`) never appear in UI. The product is "TradeLynq"; the business app brands as "TradeLynq Business".
3. **Currency.** Always `TTD $X,XXX` via `formatTTD()` (`packages/shared/src/utils/format.ts`). Never bare numbers, never USD, never a currency symbol alone.
4. **No emoji in any UI copy or push text.** The bell/status glyphs in the source chapters are OS notification-icon slots, not characters. Lucide icons carry meaning; copy carries words.
5. **Colour is never named in copy.** Status is worded; colour is applied by token per the status→colour law (pending = amber · active/accepted = accent · completed/verified/paid = emerald · declined/cancelled/overdue = red · draft/neutral/converted = slate). Copy authors choose the *word*; the component chooses the *token*.
6. **Channel glyph legend** (from [08 §8](../08-FLOWS.md), used in the push tables): ✉ email · ⬦ WhatsApp · 📱 push · ⚡ webhook. This deck owns the **📱 push** column; ✉ and ⬦ templates live in [copy-transactional](copy-transactional.md) / the email deck.
7. **Push length budget.** Rendered `title` + `body` ≤ **178 characters combined** (safe across iOS expanded banners and Android big-text). Titles ≤ 40 chars. Any `{dynamic}` excerpt is server-truncated so the rendered body never exceeds budget; the `…` ellipsis is a single character, not three dots.
8. **Deep-link schemes** differ per app and are load-bearing for every push and universal link:

| App | Custom scheme | Universal-link host | Source |
|---|---|---|---|
| Customer | `tradelynq://` | `https://tradelynq.tech` | `apps/customer/app.json` → `scheme: "tradelynq"` **(current)** |
| Business | `tradelynqbusiness://` | `https://tradelynq.tech` | `apps/business/app.json` → `scheme: "tradelynqbusiness"` **(current)** |

> The two apps do **not** share a scheme. Any push, share link, or fallback that targets the business app must use `tradelynqbusiness://`, and customer-facing links must use `tradelynq://`. See flag F1 — the parent chapter's shorthand "`tradelynq://`" covers the customer app only.

9. **Accessibility.** Every actionable element carries a VoiceOver/TalkBack label (given in the tables as *A11y label*). Labels describe the action, not the icon ("Notifications", not "Bell"). Touch targets ≥ 44px is a layout rule, not copy, but is assumed.
10. **Error taxonomy.** User-facing error copy maps to the [09 §9.1](../09-BACKEND-PLATFORM.md) codes (`UNAUTHENTICATED`, `FORBIDDEN_ROLE`, `TIER_UPGRADE_REQUIRED`, `LEGAL_ACCEPTANCE_REQUIRED`, `KYC_REQUIRED`, `INVALID_INPUT`, `NOT_FOUND`, `CONFLICT_STATE`, `DUPLICATE`, `RATE_LIMITED`, `INSUFFICIENT_CREDITS`, `INTERNAL`). The code is never shown; §6.3 gives the human string per code.

---

## 2. Customer app — tab bar

Five tabs (`apps/customer/app/(tabs)/_layout.tsx`). Labels are single words, 11px Satoshi Medium. **(current)** — retained in V2.

| Tab | Label | Icon (lucide) | A11y label | Notes |
|---|---|---|---|---|
| home | Home | `Home` | Home tab | Greeting + needs-attention + recent |
| browse | Browse | `Search` | Browse professionals tab | Search + categories + filters |
| enquiries | Enquiries | `MessageCircle` | Your enquiries tab | Auth-gated content; tab visible to guests |
| saved | Saved | `Bookmark` | Saved professionals tab | Auth-gated content |
| account | Account | `User` | Account tab | Identity, KYC, settings |

Badge copy on the Enquiries tab (V2): numeric count of enquiries with a new reply, capped display "9+". A11y: "Enquiries tab, {n} updates".

---

## 3. Customer app — screen copy

### 3.1 Home (`(tabs)/home`)

| Slot | Copy | State |
|---|---|---|
| Wordmark | `TradeLynq` (Lynq in accent) | header **(current)** |
| Search entry (tap-through) | `Search professionals, services…` | placeholder **(current)** |
| Greeting (signed in) | `Good morning, {firstName}` / `Good afternoon, {firstName}` / `Good evening, {firstName}` | time-based; drop name if unknown → `Good morning` |
| Greeting (guest) | `Find a professional you can trust` | V2 |
| Needs-attention section title | `Needs your attention` | shown only when ≥1 card; else hidden |
| — quote-received card | `New quote from {professionalName}` · sub `Tap to review and respond` | accent |
| — review-to-leave card | `How was your job with {professionalName}?` · sub `Leave a review` | slate |
| — KYC-required card | `Verify your identity to keep connecting` · sub `Two free contacts used` | amber |
| — KYC-pending card | `Your verification is being reviewed` · sub `We usually reply within a day` | amber |
| Recent enquiries title | `Recent enquiries` | shown when ≥1 |
| Recommended rail title | `Recommended for you` | V2; hidden if empty |
| Featured section title | `Featured professionals` | **(current)** |
| Category chips | `All · Beauty · Trades · Events · Health · Creative · Tech · Education` | **(current)**; sourced from categories in V2 |
| Loading (featured) | skeleton cards, no text | replaces `Loading professionals…` **(current)** — see F5 |
| Pull-to-refresh a11y | `Refreshing your home feed` | — |

### 3.2 Browse & Search (`(tabs)/browse`, `search`)

| Slot | Copy |
|---|---|
| Screen title | `Browse` |
| Search field placeholder | `Search professionals, services…` |
| Search a11y label | `Search` |
| Recent searches header | `Recent` |
| Clear recent (action) | `Clear` · a11y `Clear recent searches` |
| Typeahead empty (query too short) | `Keep typing to search` |
| No results | title `No professionals found` · body `Try a different service, or widen your area.` · action `Clear filters` |
| Category grid entry state | title `What do you need done?` · body `Pick a category to start, or search above.` |
| Filter sheet — title | `Filters` |
| Filter — category | `Category` |
| Filter — area | `Area` (T&T regions) |
| Filter — verified only | `Verified professionals only` |
| Filter — rating | `Rating` (`Any · 4.0+ · 4.5+`) |
| Filter — reset | `Reset` |
| Filter — apply | `Show results` (V2 shows count once known: `Show {n} results`) |
| Filter a11y (apply) | `Apply filters and show results` |
| Loading list | skeleton `ProfessionalCard` rows |
| Error | title `Couldn't load professionals` · action `Try again` |

### 3.3 Professional detail (`professional/[slug]`) + gates

| Slot | Copy |
|---|---|
| Back a11y | `Back` |
| Save toggle a11y | `Save professional` / `Saved` |
| Share a11y | `Share this professional` |
| Verified badge label | `Verified` (ID-verified) · `Insured` · `Fully verified` |
| Services section | `Services` (prices in mono) |
| Portfolio section | `Work` · empty (own preview only) `Add photos of your work on the web dashboard.` |
| Reviews section | `Reviews` |
| Reviews — distribution only (<3 approved) | `{n} approved review{s}` with star distribution; **no headline average** (D40) |
| Reviews — empty | `No reviews yet` · sub `Be the first to work with {firstName}.` |
| Sticky bar — primary | `Request a quote` |
| Sticky bar — contact (pre-reveal) | `Show contact` |
| Sticky bar — contact (revealed) | `WhatsApp {firstName}` (opens WhatsApp app) |
| Sticky bar a11y | `Request a quote from {professionalName}` |

**Native gate sheets** (identical wording to web; render as bottom sheets):

| Gate | Trigger | Title | Body | Primary | Secondary |
|---|---|---|---|---|---|
| Reveal — free contact | Show contact, contacts remain | `Show {firstName}'s contact?` | `This uses 1 of your 2 free contacts. After that, a quick identity check keeps TradeLynq safe.` | `Show contact` | `Not now` |
| Reveal — KYC required (`KYC_REQUIRED`) | Show contact, 2 used | `Verify your identity to continue` | `You've used your two free contacts. Verify once with a photo ID and a selfie to connect with any professional, unlimited.` | `Start verification` | `Not now` |
| Legal acceptance (`LEGAL_ACCEPTANCE_REQUIRED`) | first protected action | `One quick agreement` | `Please accept our Terms and Privacy Policy to continue. They open in a secure browser.` | `Review and accept` | `Cancel` |
| Sign-in required (`UNAUTHENTICATED`) | save / enquire as guest | `Sign in to continue` | `Create a free account to save professionals and track your enquiries.` | `Sign in` | `Create account` |

### 3.4 Enquire flow (`enquire/[slug]`)

| Slot | Copy |
|---|---|
| Screen title | `Request a quote` (or `Send an enquiry` for non-quote kind) |
| Intro line | `Tell {firstName} what you need. They usually reply within a day.` |
| Field — description label | `What do you need done?` |
| Field — description placeholder | `Describe the job — where, when, and any details that help.` |
| Field — description helper | `The more detail, the faster the quote.` |
| Field — preferred date label | `Preferred date` (native date picker) |
| Field — preferred date optional | `Optional` |
| Field — contact preference label | `How should they reach you?` |
| Contact options | `WhatsApp · Phone call · Either` |
| Validation — empty description (`INVALID_INPUT`) | `Add a short description so {firstName} can help.` |
| Validation — too short | `A little more detail helps — aim for one sentence.` |
| Submit button | `Send request` |
| Submit — sending | `Sending…` (button disabled) |
| Rate-limited (`RATE_LIMITED`) | `You're sending these quickly. Give it a moment and try again.` |
| Duplicate (`DUPLICATE`) | `You've already sent this professional a request. Check your enquiries.` |
| Success (M13) | title `Request sent!` · body `{firstName} has been notified and will reply through TradeLynq or WhatsApp. We'll ping you the moment they respond.` · primary `View enquiry` · secondary `Back to browsing` |

### 3.5 Enquiries — list & detail (`(tabs)/enquiries`)

**List** (`(tabs)/enquiries`) **(current)** copy retained:

| Slot | Copy |
|---|---|
| Title | `Enquiries` |
| Guest gate | title `Sign in to see your enquiries` · body `Track every professional you've contacted and their replies in one place.` · action `Sign in` |
| Loading | spinner (V2: skeleton rows) |
| Error | `Couldn't load enquiries` · action `Try again` |
| Empty | title `No enquiries yet` · body `When you contact a professional, your enquiry appears here.` · action `Find a professional` |
| Row meta | `{Enquiry \| Quote request} · {timeAgo}` |
| Status chips | `Awaiting reply` (pending/amber) · `Accepted` (emerald) · `Declined` (slate) · `Completed` (emerald) |

**Detail** (V2 — new screen):

| Slot | Copy |
|---|---|
| Title | `{professionalName}` |
| Status timeline labels | `Sent → Accepted → In progress → Completed` (declined path shows `Declined`) |
| Quote panel — title | `Quote` |
| Quote panel — amount | `{TTD $X,XXX}` (mono) |
| Quote panel — accept | `Accept quote` |
| Quote panel — decline | `Decline` |
| Accept confirm | title `Accept this quote?` · body `{professionalName} will be notified and can start the work.` · primary `Accept` · secondary `Not yet` |
| Decline confirm | title `Decline this quote?` · body `You can still message {firstName} on WhatsApp if you'd like changes.` · primary `Decline` · secondary `Keep it` |
| WhatsApp handoff button | `WhatsApp {firstName}` |
| Declined banner | `{firstName} declined this enquiry.` + reason if present · action `See similar professionals` |
| Review CTA (completed) | title `How was the job?` · body `Your review helps other customers choose with confidence.` · action `Leave a review` |
| Review form — star input a11y | `Rate {n} of 5 stars` |
| Review form — testimonial label | `Tell us about it` · placeholder `What went well? Anything to note?` |
| Review form — photo | `Add a photo` (camera/library) |
| Review submit | `Submit review` |
| Review pending notice | `Thanks — your review is with our team and appears once approved.` |

### 3.6 Saved (`(tabs)/saved`)

| Slot | Copy |
|---|---|
| Title | `Saved` |
| Guest gate | title `Sign in to save professionals` · body `Keep a shortlist of the professionals you're considering.` · action `Sign in` |
| Empty | title `Nothing saved yet` · body `Tap the bookmark on any professional to keep them here.` · action `Browse professionals` |
| Loading | skeleton grid |
| Error | `Couldn't load your saved list` · action `Try again` |
| Remove a11y | `Remove from saved` |

### 3.7 Account (`(tabs)/account`) **(current)** copy retained

| Slot | Copy |
|---|---|
| Header (signed in) | `{displayName}` + email |
| Header (guest) | `Welcome to TradeLynq` · sub `Sign in to save professionals and track enquiries.` · `Sign in` / `Create account` |
| KYC status card — unverified (V2) | `Verify your identity` · sub `Unlock unlimited contacts` |
| KYC status card — submitted | `Verification in review` · sub `We usually reply within a day` |
| KYC status card — verified | `Identity verified` · sub `You can contact any professional` (emerald) |
| KYC status card — rejected | `Verification needs another look` · sub `Tap to see what's needed` (red) |
| Row — Saved professionals | `Saved professionals` |
| Row — My enquiries | `My enquiries` |
| Row — Notifications | `Notifications` |
| Row — Notification settings (V2) | `Notification settings` |
| Row — Theme (V2) | `Appearance` · sub `System · Light · Dark` |
| Row — Help | `Help & support` · sub `Chat with us on WhatsApp` |
| Row — Create account (guest) | `Create an account` |
| Row — Sign out | `Sign out` (red) |
| Footer | `TradeLynq · Trinidad & Tobago` |

### 3.8 Notifications inbox (`notifications`) **(current)**

| Slot | Copy |
|---|---|
| Title | `Notifications` |
| Empty | title `You're all caught up` · body `Replies from professionals and updates on your enquiries will show up here.` |
| Loading (V2) | skeleton list |
| Error (V2) | `Couldn't load notifications` · action `Try again` |
| Mark-all-read (V2) | `Mark all read` |

### 3.9 Credits (`credits`) and Store (customer)

Credits is view-only on the customer app; buying is a WhatsApp handoff.

| Slot | Copy |
|---|---|
| Title | `Credits` |
| Balance label | `Available` |
| Empty ledger | `No credit activity yet.` |
| Buy CTA | `Buy credits on WhatsApp` |
| Store (excluded on customer app) | see §12 handoff H6 — the customer merch store lives on the web |

---

## 4. Business app — tab bar

Five tabs (`apps/business/app/(tabs)/_layout.tsx`), dark slate bar. **(current)** — retained in V2.

| Tab | Label | Icon | A11y label |
|---|---|---|---|
| dashboard | Dashboard | `LayoutDashboard` | Dashboard tab |
| enquiries | Enquiries | `MessageCircle` | Enquiries tab |
| jobs | Jobs | `Briefcase` | Jobs tab |
| clients | Clients | `Users` | Clients tab |
| profile | Profile | `User` | Profile tab |

Enquiries tab badge (V2): count of `pending` enquiries, "9+" cap. A11y `Enquiries tab, {n} waiting`.

---

## 5. Business app — screen copy

### 5.1 Dashboard (`(tabs)/dashboard`) **(current)** base, V2 additions marked

| Slot | Copy |
|---|---|
| Wordmark | `TradeLynq Business` |
| Greeting | `Good morning` / `Good afternoon` / `Good evening` (V2: append `, {firstName}`) |
| Action-queue title (V2, replaces static order) | `Needs your attention` |
| — new-enquiry queue item | `{n} new enquir{y\|ies}` · sub `Respond fast to win the job` |
| — quote-awaiting item | `{n} quote{s} awaiting reply` · sub `Nudge on WhatsApp` |
| — invoice-overdue item | `{n} invoice{s} overdue` · sub `Send a reminder` |
| — empty queue | `You're all caught up. Nice work.` |
| StatCards | `Pending` · `Active jobs` · `This month` (revenue, mono, accent card) |
| Listing-state banner — pending review | `Your listing is under review. We usually approve within a day.` (amber) |
| Listing-state banner — suspended | `Your listing is paused. Update payment to go live again.` · action `Fix payment` (red) |
| Listing-state banner — live | (no banner) |
| Quick actions | `New quote · Enquiries · Invoices · Upgrade` **(current)** |
| Pro Shop card | title `Pro Shop` · sub `Branded uniforms, business cards & photography — from TTD $40` **(current)** |
| Recent enquiries — empty | `No enquiries yet. They'll appear here when customers reach out.` **(current)** |
| Notifications a11y | `Notifications` · Settings a11y `Settings` |

### 5.2 Enquiries — list & detail (`(tabs)/enquiries`)

**List** **(current)**:

| Slot | Copy |
|---|---|
| Title | `Enquiries` |
| Header count chip | `{n} pending` |
| Loading | spinner (V2: skeleton) |
| Error | `Couldn't load enquiries` · action `Try again` |
| Empty | title `No enquiries yet` · body `When customers contact you through TradeLynq, their enquiries land here.` |
| Row meta | `{Enquiry \| Quote request} · {timeAgo}` |
| Waiting-time chip (V2) | `Waiting {timeAgo}` (amber past 4h, red past 24h) |
| Status chips | `Pending` (amber) · `Accepted` (emerald) · `Declined` (slate) · `Completed` (emerald) |
| Quoted line | `Quoted {TTD $X,XXX}` (mono) |

**Detail** (V2):

| Slot | Copy |
|---|---|
| Title | `Enquiry from {firstName}` |
| Customer line | `{firstName} · {area} · {timeAgo}` |
| Preferred date | `Wants it by {date}` (hidden if none) |
| Accept button | `Accept` |
| Decline button | `Decline` |
| Accept success (M13) | `Accepted. {firstName}'s contact is unlocked below.` |
| Decline reason sheet — title | `Why are you declining?` |
| Decline reasons | `Too far · Fully booked · Not my service · Budget too low · Other` |
| Decline reason — other placeholder | `Add a short reason (optional)` |
| Decline confirm | `Send decline` |
| Decline note | `We'll let {firstName} know kindly and suggest similar professionals.` |
| AI reply draft — button | `Draft a reply` (Studio+; teaser below tier) |
| AI reply draft — generating | `Writing a draft…` |
| AI reply draft — result actions | `Copy` · `Share to WhatsApp` · `Regenerate` |
| AI reply draft — copied toast | `Draft copied` |
| AI reply draft — tier teaser | `AI reply drafts are on Studio and up.` · action `See plans` |
| Quote-composer entry | `Send a quote` |
| Contact actions (post-accept) | `WhatsApp {firstName}` · `Call` |

### 5.3 Quotes composer (`quotes`)

| Slot | Copy |
|---|---|
| Title | `New quote` |
| Customer line | `For {firstName}` |
| Line-item — description placeholder | `Item or service` |
| Line-item — qty label | `Qty` |
| Line-item — unit price | `Unit price` (numeric keypad, mono) |
| Add line | `Add line` |
| Remove line a11y | `Remove line` |
| Subtotal | `Subtotal` |
| Total | `Total` (mono, live) |
| Notes label | `Notes for the customer` · placeholder `Anything the customer should know` |
| Validity label | `Valid until` (optional date) |
| Save draft | `Save draft` |
| Send | `Send quote` |
| Send — sharing | opens native share sheet: prefilled `Here's your quote from {businessName}: {quoteLink}` |
| Validation — no lines (`INVALID_INPUT`) | `Add at least one line before sending.` |
| Validation — zero total | `A quote needs a total above TTD $0.` |
| Growth cap note | `Quotes are unlimited on your plan.` (hidden unless capped) |
| Success (M13) | `Quote sent. We've opened WhatsApp so you can share the link.` |
| Empty (list view) | title `No quotes yet` · body `Turn an enquiry into a quote in a few taps.` |

### 5.4 Invoices composer (`invoices`)

| Slot | Copy |
|---|---|
| Title | `New invoice` |
| Line items | as §5.3 (description, qty, unit price, mono totals) |
| Due date | `Due date` |
| Total | `Amount due` (mono) |
| Send | `Send invoice` |
| Send share text | `Here's your invoice from {businessName}: {invoiceLink}` |
| Mark paid | `Mark as paid` |
| Mark paid confirm | title `Mark this invoice paid?` · body `Record the payment you received off-app. This updates your revenue.` · primary `Mark paid` · secondary `Cancel` |
| Status chips | `Draft` (slate) · `Sent` (accent) · `Viewed` (accent) · `Paid` (emerald) · `Overdue` (red) |
| Overdue reminder action | `Send reminder` |
| Reminder cool-down note | `You can send one reminder every 3 days.` |
| Growth cap (30/mo) reached (`TIER_UPGRADE_REQUIRED`) | `You've reached 30 invoices this month. Upgrade for more.` · action `See plans` |
| Recurring (Pro+) toggle | `Repeat this invoice` · sub `Weekly · Fortnightly · Monthly` |
| Empty (list) | title `No invoices yet` · body `Invoice a customer once a job is done.` |
| Loading / error | skeleton · `Couldn't load invoices` / `Try again` |

### 5.5 Jobs (`(tabs)/jobs`)

| Slot | Copy |
|---|---|
| Title | `Jobs` |
| Status tabs | `Active · Scheduled · Completed` |
| Empty (active) | title `No active jobs` · body `Accepted enquiries and quotes become jobs here.` |
| Empty (completed) | `No completed jobs yet.` |
| Stage-advance button | `Mark in progress` → `Mark complete` |
| Complete confirm | title `Mark this job complete?` · body `{firstName} can then leave a review, and you can invoice.` · primary `Mark complete` · secondary `Not yet` |
| Add external job | `Add a job` |
| Add-job source sheet | title `Where did this job come from?` · options `WhatsApp · Referral · Repeat customer · Walk-in · Other` |
| Job detail timeline | `Created → Scheduled → In progress → Completed` |
| Loading / error | skeleton · `Couldn't load jobs` / `Try again` |

### 5.6 Clients / CRM (`(tabs)/clients`)

| Slot | Copy |
|---|---|
| Title | `Clients` |
| Search placeholder | `Search clients` |
| Empty (has CRM) | title `No clients yet` · body `Clients are added automatically when you accept an enquiry.` |
| Tier teaser (below Studio) | title `Keep every client in one place` · body `The client list, history and notes are part of Studio and up.` · action `See plans` |
| Client detail — sections | `Contact · History · Notes` |
| Contact actions | `WhatsApp` · `Call` |
| Add note | `Add a note` · placeholder `Preferences, follow-ups, anything useful` |
| History empty | `No jobs or enquiries recorded yet.` |
| Loading / error | skeleton · `Couldn't load clients` / `Try again` |

### 5.7 Profile (`(tabs)/profile`)

| Slot | Copy |
|---|---|
| Title | `Profile` |
| Storefront-preview header | `This is how customers see you` |
| View public storefront | `View public storefront` |
| Share storefront | `Share storefront` (native share / WhatsApp status) · text `Find me on TradeLynq: {storefrontLink}` |
| Section editors | `Photo · Portfolio · Services · About · Areas` |
| Portfolio add | `Add photos` (camera, auto-compressed) |
| Verification ladder — title | `Verification` |
| — ID step | `Photo ID` — states `Not started · In review · Verified` |
| — Insurance step | `Insurance certificate` — `Not started · In review · Verified · Expiring soon` |
| — Reviews step | `3 approved reviews` (progress `{n}/3`) |
| — Fully verified (M13) | `You're fully verified` · sub `Customers see the top trust badge` (emerald) |
| Document capture | `Take a photo` / `Choose from library` |
| Edit-on-web note | `Some details are edited on the web dashboard.` (where a field defers) |

### 5.8 Pro Shop / Store (`store/*`)

| Screen | Slot | Copy |
|---|---|---|
| index | Title | `Pro Shop` |
| index | Intro | `Branded gear that makes your business look established.` |
| index | Empty | `The shop is being stocked — check back soon.` |
| detail | Add to cart | `Add to cart` |
| detail | Branding picker | `Branding` · options `TradeLynq · Sponsor · Custom` |
| detail | Branding help | `Sponsor branding is co-branded with a partner and subsidised.` |
| cart | Title | `Cart` |
| cart | Empty | title `Your cart is empty` · body `Add gear from the shop to get started.` · action `Back to the shop` |
| cart | Line remove a11y | `Remove item` |
| cart | Subtotal | `Subtotal` (mono) |
| cart | Checkout | `Checkout` |
| checkout | Title | `Checkout` |
| checkout | Auth note (V2, closes guest TODO) | `Your order will be saved to your business account.` |
| checkout | Payment method label | `How will you pay?` |
| checkout | Payment options | `Bank transfer · WiPay link · Cash on delivery` |
| checkout | COD limit note | `Cash on delivery is available under TTD $500.` |
| checkout | Place order | `Place order` |
| confirmation | Title (M13) | `Order placed!` **(current)** |
| confirmation | Subtitle | `A confirmation is on its way to {email}` **(current)** |
| confirmation | Next steps | `Next: our team confirms your order and emails payment instructions. Production starts once payment clears — TradeLynq-branded items in 5–7 working days, custom in 10–14.` **(current)** |
| confirmation | Primary | `Track my orders` **(current)** |
| confirmation | WhatsApp | `Chat with us on WhatsApp` **(current)** |
| confirmation | Tertiary | `Back to the shop` **(current)** |
| orders | Title | `Orders` |
| orders | Empty | title `No orders yet` · body `Your Pro Shop orders and their status appear here.` |
| orders | Status chips | `Pending · Confirmed · In production · Shipped · Delivered` |

### 5.9 Subscription (`subscription`) & Settings (`settings`)

| Slot | Copy |
|---|---|
| Subscription title | `Your plan` |
| Current plan card | `{TierName}` + `{TTD $X,XXX}/month` (mono) |
| Renewal line | `Renews {date}` |
| Intro line (in intro window) | `Intro pricing until {date}, then {TTD $X,XXX}/month.` |
| Manage billing | `Manage billing` (opens Stripe portal in in-app browser) |
| Credits balance | `Tool credits` + `{n} available` (mono) |
| Credits ledger empty | `No credit activity yet.` |
| Buy credits | `Buy credits` |
| Upgrade CTA | `See all plans` |
| Tier grid — feature rows | `Credits · CRM · AI reply drafts · Webhooks` (present = accent tick, absent = slate dash) |
| Settings title | `Settings` **(current)** |
| Edit business profile row | `Edit business profile` · sub `Update details on the web dashboard` **(current)** |
| Notifications row | `Notifications` **(current)** |
| Notification settings row (V2) | `Notification settings` |
| Appearance row (V2) | `Appearance` · sub `System · Light · Dark` |
| Privacy Policy | `Privacy Policy` **(current)** |
| Terms of Service | `Terms of Service` **(current)** |
| Help | `Help & support` · sub `Chat with us on WhatsApp` **(current)** |
| Sign out | `Sign out` **(current)** |
| Version footer | `TradeLynq Business · v{x.y.z}` **(current)** |

### 5.10 Notifications inbox (business, `notifications`) **(current)**

| Slot | Copy |
|---|---|
| Title | `Notifications` |
| Empty | `You're all caught up` · body `New enquiries, quote responses and order updates will appear here.` |
| Loading / error (V2) | skeleton · `Couldn't load notifications` / `Try again` |

---

## 6. Shared state library (loading · empty · error)

Every data surface ships all three states ([01 §1.5](../01-NORTH-STAR.md)). These are the reusable strings; screen-specific overrides are in §3 and §5.

### 6.1 Loading

Skeletons, never bare spinners, on any list or card surface (anti-slop rule 9). The only permitted `ActivityIndicator` is a full-screen first-load or an inline button spinner. Loading copy is silent by default; when a label is needed use `Loading…` (never "Please wait", never a percentage).

### 6.2 Empty (pattern)

Icon (muted) + bold title (what's empty, plainly) + one regular line (why / what to do) + optional single action. Titles are stated as fact, never apology: `No enquiries yet`, `Nothing saved yet`, `No jobs yet`. Bodies point forward. Never "Oops", never "It looks like…".

### 6.3 Error strings by taxonomy code

| Code | User string (title / body / action) |
|---|---|
| `UNAUTHENTICATED` | `Sign in to continue` / `Your session ended. Sign in again to pick up where you left off.` / `Sign in` |
| `FORBIDDEN_ROLE` | `Not available here` / `This action isn't available on this account.` / `Back` |
| `TIER_UPGRADE_REQUIRED` | `On a higher plan` / `This feature is part of {TierName} and up.` / `See plans` |
| `LEGAL_ACCEPTANCE_REQUIRED` | `One quick agreement` / `Accept the latest Terms and Privacy Policy to continue.` / `Review and accept` |
| `KYC_REQUIRED` | `Verify your identity` / `A one-time identity check keeps TradeLynq safe. It takes about two minutes.` / `Start verification` |
| `INVALID_INPUT` | *(inline on the field)* `Check this and try again.` (field-specific strings in §3/§5) |
| `NOT_FOUND` | `Not found` / `This may have been removed or the link has expired.` / `Go back` |
| `CONFLICT_STATE` | `Already updated` / `This changed since you opened it. Pull to refresh for the latest.` / `Refresh` |
| `DUPLICATE` | `Already done` / `Looks like this was already sent.` / `View it` |
| `RATE_LIMITED` | `Slow down a moment` / `You're doing that quickly. Try again in a few seconds.` / `Try again` |
| `INSUFFICIENT_CREDITS` | `Out of credits` / `You've used your tool credits for now. Top up to keep going.` / `Buy credits` |
| `INTERNAL` | `Something went wrong` / `That's on us. Try again, and if it keeps happening, message us on WhatsApp.` / `Try again` |

General list-load failure (generic, when no code): `Couldn't load {thing}` / action `Try again` — matches the shipped pattern in `enquiries/index.tsx`.

---

## 7. Offline-state copy (both apps)

Reads are cached (last-known with a staleness chip); idempotent writes queue; non-idempotent writes are disabled with honest copy ([07 §7](../07-MOBILE-APPS.md) global rules). No offline detection exists in code today — this is a V2 build (flag F4).

| Slot | Copy | Where |
|---|---|---|
| Global offline banner | `You're offline. Showing your last saved view.` | thin bar under the header, both apps |
| Back-online toast | `Back online.` | dismisses after 2s |
| Staleness chip (on a cached list/card) | `Updated {timeAgo}` | corner chip, slate |
| Pull-to-refresh while offline | `Can't refresh while offline.` | replaces spinner |
| Queued write confirmation (customer enquiry) | `Saved. We'll send this the moment you're back online.` | after submit offline |
| Queued write confirmation (business accept) | `Saved. This will sync when you're back online.` | — |
| Queued-items indicator | `{n} waiting to send` | dashboard/enquiries header, slate |
| Disabled non-idempotent action (e.g. payment, mark-paid, checkout) | button disabled + helper `Connect to the internet to do this.` | under the button |
| Offline on a screen with no cache | title `Nothing to show offline` · body `Connect to the internet to load this.` | full-screen |
| Image failed offline | muted placeholder, a11y `Image unavailable offline` | thumbnails |

---

## 8. Notification-permission priming (pre-OS prompt)

A native explainer sheet shown **before** the OS permission dialog, so a decline costs nothing (the OS prompt fires only on `Enable`). Shown once after the first meaningful action, not at cold start. Registers the Expo push token to `device_push_tokens` on grant (V2 — table and registration are new; flags F2, F3).

### 8.1 Customer app priming

| Slot | Copy |
|---|---|
| When shown | after sending a first enquiry (the moment a reply matters) |
| Icon | `Bell` (accent) |
| Title | `Get replies the moment they land` |
| Body | `Turn on notifications so you know right away when a professional accepts your enquiry or sends a quote. No spam — just your replies.` |
| Primary | `Turn on notifications` (→ OS prompt) |
| Secondary | `Maybe later` |
| Post-deny helper (later, in Notification settings) | `Notifications are off. Turn them on to hear back faster.` · action `Open settings` |

### 8.2 Business app priming

| Slot | Copy |
|---|---|
| When shown | on first dashboard load after sign-in (enquiries are time-sensitive money) |
| Icon | `Bell` (accent) |
| Title | `Never miss an enquiry` |
| Body | `The professionals who reply fastest win the most work. Turn on notifications and we'll alert you the second a customer reaches out.` |
| Primary | `Turn on notifications` (→ OS prompt) |
| Secondary | `Not now` |
| Post-deny helper | `Notifications are off — you may miss new enquiries. Turn them on any time.` · action `Open settings` |

---

## 9. Push templates — Business app

Fan-out from the [09 §9.5](../09-BACKEND-PLATFORM.md) `lib/notify/` dispatcher; 📱 column of the [08 §8](../08-FLOWS.md) transition tables and the [07 §7.1](../07-MOBILE-APPS.md) matrix. `{}` = server-substituted; excerpts truncated to keep rendered `title + body ≤ 178`. Deep links use the **`tradelynqbusiness://`** scheme. Every tap opens the entity; unauthenticated taps route through §12 fallbacks. Titles carry no emoji.

| # | Event | Source | Title | Body | Deep link |
|---|---|---|---|---|---|
| B1 | New enquiry | 07 §7.1 · 08 §8.1 | `New enquiry from {firstName}` | `"{first 60 chars of message}" — tap to respond.` | `tradelynqbusiness://enquiries/{id}` |
| B2 | First-ever enquiry (magic moment) | 08 §8.7 | `Your first enquiry is here` | `{firstName} just reached out on TradeLynq. Respond fast to win the job.` | `tradelynqbusiness://enquiries/{id}` |
| B3 | Enquiry cancelled | 08 §8.1 | `Enquiry cancelled` | `{firstName} cancelled their enquiry. No action needed.` | `tradelynqbusiness://enquiries/{id}` |
| B4 | Quote accepted | 07 §7.1 · 08 §8.2 | `Quote accepted` | `{firstName} accepted your {TTD $X,XXX} quote. Convert it to a job to get started.` | `tradelynqbusiness://enquiries/{id}` |
| B5 | Quote declined | 07 §7.1 · 08 §8.2 | `Quote declined` | `{firstName} declined your quote{, reason}. You can follow up on WhatsApp.` | `tradelynqbusiness://enquiries/{id}` |
| B6 | Invoice viewed | 07 §7.1 · 08 §8.3 | `Invoice viewed` | `{firstName} opened invoice {number} for {TTD $X,XXX}.` | `tradelynqbusiness://invoices/{id}` |
| B7 | Invoice marked paid | 07 §7.1 · 08 §8.3 | `Payment recorded` | `Invoice {number} is marked paid — {TTD $X,XXX} added to this month.` | `tradelynqbusiness://invoices/{id}` |
| B8 | Review received | 07 §7.1 · 08 §8.10 | `New review` | `{firstName} left you a {n}-star review. It's live on your storefront.` | `tradelynqbusiness://profile` |
| B9 | Booking reminder | 07 §7.1 | `Job tomorrow` | `Reminder: {jobTitle} with {firstName} at {time}, {date}.` | `tradelynqbusiness://jobs/{id}` |
| B10 | Listing approved (you're live) | 08 §8.7 | `You're live on TradeLynq` | `Your storefront is approved and searchable. Share it to get your first enquiry.` | `tradelynqbusiness://profile` |
| B11 | Fully verified milestone | 08 §8.7 | `You're fully verified` | `Customers now see your top trust badge. It's one of the biggest reasons they choose you.` | `tradelynqbusiness://profile` |
| B12 | Payment failed | 07 §7.1 · 08 §8.7 | `Payment didn't go through` | `We couldn't take your subscription payment. Update it to keep your listing live.` | `tradelynqbusiness://subscription` |
| B13 | Listing suspended (grace day 7) | 08 §8.7 | `Your listing is paused` | `Your listing is hidden until payment is sorted. Fix it now to go live again.` | `tradelynqbusiness://subscription` |
| B14 | Intro pricing ending | 07 §7.1 · 08 §8.7 | `Your intro price is ending` | `From {date} your plan is {TTD $X,XXX}/month. No action needed — just a heads-up.` | `tradelynqbusiness://subscription` |
| B15 | Insurance expiring | 08 §8.11 | `Insurance expiring soon` | `Your certificate expires {date}. Renew to keep your Insured badge.` | `tradelynqbusiness://profile` |
| B16 | KYC / verification decision | 07 §7.1 · 08 §8.8 | `Verification approved` / `Verification needs another look` | `Your {ID \| insurance} check is {approved and your badge is live \| not approved — tap to see what's needed}.` | `tradelynqbusiness://profile` |
| B17 | No enquiries 14 days | 08 §8.11 | `A tip to get found` | `You haven't had an enquiry in two weeks. A few profile tweaks can help — tap for specifics.` | `tradelynqbusiness://profile` |
| B18 | Pro Shop order update | derived (store) | `Order {status}` | `Your Pro Shop order {ref} is now {status}.` | `tradelynqbusiness://store/orders` |

**Lock-screen notification actions** (iOS/Android action buttons on B1/B2 — [07 §7.3](../07-MOBILE-APPS.md)):

| Action button | Label | Result |
|---|---|---|
| Primary | `Accept` | accepts the enquiry via bearer-auth API; success local notification `Accepted — contact unlocked in the app.` |
| Secondary | `View` | opens `tradelynqbusiness://enquiries/{id}` |

If Accept fails offline: local notification `Couldn't accept while offline. Open the app to try again.`

Per-event opt-out honoured before send (§11); transactional events (B12, B13, B16) are **not** suppressible and are exempt from quiet hours.

---

## 10. Push templates — Customer app

Deep links use the **`tradelynq://`** scheme.

| # | Event | Source | Title | Body | Deep link |
|---|---|---|---|---|---|
| C1 | Enquiry accepted | 07 §7.1 · 08 §8.1 | `{firstName} accepted your enquiry` | `You can now message {firstName} directly. Tap to see their contact and next steps.` | `tradelynq://enquiries/{id}` |
| C2 | Enquiry declined | 07 §7.1 · 08 §8.1 | `Update on your enquiry` | `{firstName} can't take this one{, reason}. Tap to see similar professionals.` | `tradelynq://enquiries/{id}` |
| C3 | Quote received | 07 §7.1 · 08 §8.2 | `New quote from {firstName}` | `{firstName} sent a quote for {TTD $X,XXX}. Review it and accept when you're ready.` | `tradelynq://enquiries/{id}` |
| C4 | Job started | 08 §8.1 | `Your job is underway` | `{firstName} marked your job as in progress.` | `tradelynq://enquiries/{id}` |
| C5 | Booking reminder | 07 §7.1 | `Booking tomorrow` | `Reminder: {serviceName} with {firstName} at {time}, {date}.` | `tradelynq://enquiries/{id}` |
| C6 | Invoice received | 07 §7.1 · 08 §8.3 | `Invoice from {firstName}` | `You've received an invoice for {TTD $X,XXX}. Tap to view it.` | `tradelynq://enquiries/{id}` |
| C7 | Review-request nudge | 07 §7.1 · 08 §8.11 | `How was your job?` | `Your review helps other customers choose {firstName} with confidence. It takes a minute.` | `tradelynq://enquiries/{id}` |
| C8 | KYC / verification decision | 07 §7.1 · 08 §8.9 | `Identity verified` / `Verification needs another look` | `{You can now contact any professional, unlimited. \| We need one more thing — tap to see what.}` | `tradelynq://account` |

Customer transactional events C1, C3, C6, C8 are not suppressible; C5, C7 are opt-outable and quiet-hours-bound (21:00–08:00 Port of Spain, [08 §8.11](../08-FLOWS.md)).

---

## 11. Notification-preferences screen

New screen (V2) reached from `Notification settings` in Account (customer) / Settings (business). Writes to `notification_preferences` (per-user, per-event channel flags — [09 §9.2](../09-BACKEND-PLATFORM.md), flag F3). Transactional rows show a locked state, not a toggle.

### 11.1 Shared chrome

| Slot | Copy |
|---|---|
| Title | `Notification settings` |
| Intro | `Choose what we notify you about. You'll always get the essentials.` |
| Channel column headers | `Push · WhatsApp · Email` |
| System-off banner (OS permission denied) | `Push notifications are off in your phone settings.` · action `Open phone settings` |
| Locked-row note | `Essential — always on` |
| Quiet-hours row | `Quiet hours` · sub `We hold non-urgent notifications 9pm–8am.` |
| Save toast | `Saved` |
| Error | `Couldn't save that. Try again.` |

### 11.2 Business app rows

| Group | Row label | Sub | Toggleable |
|---|---|---|---|
| Enquiries | `New enquiries` | `The ones that win you work` | Locked on |
| Enquiries | `Enquiry cancelled` | — | Yes |
| Quotes | `Quote accepted or declined` | — | Yes |
| Invoices | `Invoice viewed` | — | Yes |
| Invoices | `Invoice paid` | — | Yes |
| Jobs | `Booking reminders` | `The day before` | Yes |
| Reviews | `New reviews` | — | Yes |
| Growth | `Tips when it's quiet` | `Profile suggestions after 14 quiet days` | Yes |
| Shop | `Pro Shop order updates` | — | Yes |
| Account | `Payment & verification` | `Billing, KYC and insurance` | Locked on |

### 11.3 Customer app rows

| Group | Row label | Sub | Toggleable |
|---|---|---|---|
| Enquiries | `Enquiry updates` | `Accepted, declined, in progress` | Locked on |
| Quotes | `New quotes` | — | Locked on |
| Bookings | `Booking reminders` | `The day before` | Yes |
| Invoices | `Invoices received` | — | Locked on |
| Reviews | `Review reminders` | `A nudge to review a finished job` | Yes |
| Account | `Verification updates` | `Your KYC decision` | Locked on |

---

## 12. Deep-link failure fallbacks

When a `tradelynq://` / `tradelynqbusiness://` link or universal link can't resolve, the app shows honest recovery copy instead of a blank screen. Order of checks: app installed? → route valid? → signed in? → entity exists & permitted?

| # | Failure | Copy (title / body / action) | Behaviour |
|---|---|---|---|
| DL1 | Universal link, app not installed | *(store)* | OS routes to the web page (`https://tradelynq.tech/...`); web renders with an `Open in app` smart banner |
| DL2 | Link opens app, route unknown (stale build) | `This link needs the latest app` / `Update TradeLynq to open this.` / `Update app` → store; `Go home` | never a crash |
| DL3 | Signed out, link needs auth (`UNAUTHENTICATED`) | `Sign in to open this` / `Sign in and we'll take you straight there.` | store the target, resume after sign-in |
| DL4 | Wrong app for the link (customer link opened business app or vice-versa) | `That link opens in the other app` / `Open it in the TradeLynq {Customer \| Business} app.` / `Get the app` | offer the correct store link |
| DL5 | Entity not found / removed (`NOT_FOUND`) | `This isn't available` / `It may have been removed or the link has expired.` / `Go home` | — |
| DL6 | Entity exists but not permitted (`FORBIDDEN_ROLE`) | `Not available on this account` / `This belongs to a different account.` / `Go home` | — |
| DL7 | Token expired (quote/invoice link) | `This link has expired` / `Ask {firstName} to resend it, or message them on WhatsApp.` / `WhatsApp` | — |
| DL8 | Link resolves but data can't load (offline/`INTERNAL`) | `Couldn't open this right now` / `Check your connection and try again.` / `Try again` | retry to same route |

---

## 13. Handoff-to-web copy (capabilities that defer)

Per the [07 §7.4 parity matrix](../07-MOBILE-APPS.md), capabilities appear in an app only when the pocket context adds value; everything else hands off to web with **session continuity — a magic-link, never a login wall**. Handoff copy is calm and explains *why here*, not *why not*.

| # | Capability | App | Copy (title / body / action) | Continuity |
|---|---|---|---|---|
| H1 | Full onboarding | Business | `Finish setting up on the web` / `Building your storefront is easier on a bigger screen. We'll keep you signed in.` / `Continue on web` | magic-link opens `https://tradelynq.tech/business/onboarding` already authenticated |
| H2 | Subscription / billing management | Business | `Manage billing on the web` / `Opens your secure billing portal in the browser.` / `Open billing portal` | Stripe portal via in-app browser, prefilled |
| H3 | Legal document reading | Both | `Opening in a secure browser` / `Terms and Privacy Policy open in the browser so you always see the latest version.` / `Open` | in-app browser to `/terms`, `/privacy` |
| H4 | Full jobs / invoices archive | Business | `See your full history on the web` / `Your complete records and exports live on the web dashboard.` / `Open dashboard` | continuity link to `/business` |
| H5 | Account deletion | Both | `Delete your account on the web` / `For your security, account deletion is handled on the web with an extra confirmation.` / `Continue on web` | continuity link to account settings |
| H6 | Merch store (customer) | Customer | `Shop TradeLynq gear on the web` / `Our customer store opens in the browser.` / `Open store` | in-app browser to the web store |
| H7 | Admin | Both | *(no entry point)* | admin lives only on `admin.tradelynq.tech`; never linked from either app |
| H8 | Buy tool credits (customer) | Customer | `Top up on WhatsApp` / `Message us to add tool credits to your account.` / `Chat on WhatsApp` | `wa.me` deep link |

Continuity principle string (reused wherever a handoff sheet needs reassurance): `You'll stay signed in — no need to log in again.`

---

## 14. App Store & Google Play — Customer app

Real UI screenshots only ([07 §7.5](../07-MOBILE-APPS.md)); no mock frames, no invented ratings. Character caps: Apple name ≤ 30, subtitle ≤ 30, promotional text ≤ 170, keywords ≤ 100; Google title ≤ 30, short description ≤ 80, full description ≤ 4000.

| Field | Copy | Chars |
|---|---|---|
| App name (Apple) / Title (Google) | `TradeLynq` | 9 |
| Subtitle (Apple) | `Trusted local professionals` | 27 |
| Short description (Google) | `Find and hire verified local professionals across Trinidad & Tobago.` | 68 |
| Promotional text (Apple) | `Browse verified professionals, request quotes, and message on WhatsApp — free, no account needed to start.` | 106 |
| Keywords (Apple, comma-sep) | `trinidad,tobago,professional,services,quote,handyman,beauty,plumber,electrician,hire,local,tradesman,book` | 99 |

**Full description (both stores):**

```
TradeLynq is Trinidad & Tobago's marketplace for finding professionals you can trust — across beauty, trades, events, health, creative, tech, education and more.

Search or browse by category, see real reviews and verified badges, and reach out in seconds. Your first contacts are free, and you can start without an account.

WHAT YOU CAN DO
• Search and browse local professionals by category and area
• See verified-identity and insured badges backed by real checks
• Read genuine, moderated reviews before you decide
• Request a quote in a couple of taps
• Message professionals directly on WhatsApp
• Track every enquiry and quote in one place
• Save professionals to a shortlist for later

BUILT FOR TRINIDAD & TOBAGO
Prices in TTD, WhatsApp-first contact, and professionals near you. No overseas call centres — just local people doing good work.

FREE FOR CUSTOMERS
Browsing, searching and your first contacts are free. A quick one-time identity check keeps the community safe for everyone.

Questions? Message us any time on WhatsApp from inside the app.
```

**Privacy labels (App Store / Play Data Safety):**

| Data type | Collected | Purpose | Linked to you | Used for tracking |
|---|---|---|---|---|
| Name, email | Yes | Account, support | Yes | No |
| Phone number | Yes (if provided) | Connect with professionals | Yes | No |
| Photos (ID, selfie) | Yes (KYC only) | Identity verification | Yes | No |
| Approximate location | Yes (if permitted) | Show nearby professionals | Yes | No |
| Usage & diagnostics | Yes | Crash reporting, product analytics | No | No |

---

## 15. App Store & Google Play — Business app

| Field | Copy | Chars |
|---|---|---|
| App name (Apple) / Title (Google) | `TradeLynq Business` | 18 |
| Subtitle (Apple) | `Your pocket business desk` | 25 |
| Short description (Google) | `Win enquiries, send quotes and invoices, and grow your services business.` | 73 |
| Promotional text (Apple) | `Get notified the second a customer enquires. Reply, quote and invoice from your phone — the professionals who respond fastest win the most work.` | 143 |
| Keywords (Apple, comma-sep) | `business,invoice,quote,enquiry,crm,clients,trinidad,services,professional,jobs,booking,leads,tradesman,shop` | 105 → trim to `business,invoice,quote,enquiry,crm,clients,trinidad,services,professional,jobs,booking,leads,shop` (94) |

**Full description (both stores):**

```
TradeLynq Business is the pocket desk for professionals on TradeLynq — the fastest way to win work and get paid across Trinidad & Tobago.

The moment a customer enquires, you know. Accept it from the notification, send a quote in a few taps, and invoice when the job's done — all from your phone.

WHAT YOU CAN DO
• Get an instant push the second a new enquiry lands
• Accept or decline right from the lock screen
• Build quotes and invoices with live TTD totals
• Share quotes and invoices straight to WhatsApp
• Track jobs from accepted to complete
• Keep every client and their history in one place (Studio and up)
• Draft warm, professional replies with AI (Studio and up)
• Order branded gear from the Pro Shop
• See your storefront the way customers do

WHY IT MATTERS
The professionals who reply fastest win the most work. TradeLynq Business puts every new enquiry in your pocket so you never miss one.

MANAGING YOUR PLAN
Manage your subscription, credits and full records on the web dashboard — we keep you signed in.

Need a hand? Message us on WhatsApp from inside the app.
```

**Privacy labels (App Store / Play Data Safety):**

| Data type | Collected | Purpose | Linked to you | Used for tracking |
|---|---|---|---|---|
| Name, email, business details | Yes | Account, storefront, support | Yes | No |
| Phone number | Yes | Customer contact, support | Yes | No |
| Photos (ID, insurance, portfolio) | Yes | Verification, storefront | Yes | No |
| Customer contacts (enquiries/CRM) | Yes | Deliver the service | Yes | No |
| Payment info | Yes (via Stripe) | Subscription billing | Yes | No |
| Usage & diagnostics | Yes | Crash reporting, product analytics | No | No |

---

## 16. Verification notes & flags

Grounded against `Tradelynq-App` (`apps/customer`, `apps/business`, `packages/shared`) and the web repo at commit-time of writing. Where a string is marked **(current)** it matches shipped code; **(V2)** strings are new and consistent with [07 Mobile Apps](../07-MOBILE-APPS.md).

- **F1 — deep-link scheme mismatch.** [07 §7](../07-MOBILE-APPS.md) says "deep links: `tradelynq://`", but `apps/business/app.json` uses `scheme: "tradelynqbusiness"` while `apps/customer/app.json` uses `tradelynq`. This deck uses the per-app schemes from code (code is current truth). The chapter's shorthand should be read as customer-only; the business app needs its own universal-link association and every business push/link must target `tradelynqbusiness://`.
- **F2 — push registration not implemented.** `expo-notifications` is declared as a plugin in both `app.json` files, but no registration hook (`registerForPushNotificationsAsync`, token capture) exists in `packages/shared` or either app. The priming copy (§8), templates (§9–10), and preferences screen (§11) are for the V2 build ([11 §Phase 3M.2](../11-EXECUTION-ROADMAP.md)).
- **F3 — backing tables are V2 schema additions.** `device_push_tokens` and `notification_preferences` do not exist in the web repo migrations yet; [09 §9.2](../09-BACKEND-PLATFORM.md) lists them as V2 additions. The preferences UI (§11) and token lifecycle depend on them landing first.
- **F4 — no offline handling in code.** No `NetInfo`/connectivity detection or write-queue exists in either app today; §7 specifies the V2 copy for behaviour described in the [07 §7](../07-MOBILE-APPS.md) global rules but not yet built.
- **F5 — placeholder copy in shipped Home.** `apps/customer/app/(tabs)/home/index.tsx` currently renders `Loading professionals…` and a hardcoded `FEATURED_PLACEHOLDER`. V2 replaces this with skeletons + live data (anti-slop rule 9); §3.1 gives the replacement copy.
- **F6 — notification-preferences entry point missing.** Both `settings.tsx` (business) and `account/index.tsx` (customer) link a `Notifications` row to the inbox screen only; there is no `Notification settings` route yet. §11 specifies the new screen; the Account/Settings rows in §3.7 and §5.9 add the entry point.
- **F7 — enquiry detail is a V2 screen.** The customer and business apps ship enquiry **lists** only; the detail screens (status timeline, quote panel, accept/decline, AI draft) referenced by pushes C1/C3/B1 and §3.5/§5.2 are new in V2. Push deep links assume the `/enquiries/{id}` route exists post-build.
- **F8 — Apple keyword field length.** The business keyword string as first drafted is 105 chars (over Apple's 100 cap); §15 gives the trimmed 94-char version to use. Customer keywords are 99 chars (within cap).
- No contradictions found between this deck and the canon, North Star, or 08 §8.11. All currency, status vocabulary, Customer/Professional language, and channel semantics align with [08 Flows](../08-FLOWS.md) and [09 Backend](../09-BACKEND-PLATFORM.md).

---

*Sibling detail files: [copy-customer.md](copy-customer.md), [copy-professional.md](copy-professional.md), [copy-public.md](copy-public.md), [copy-admin.md](copy-admin.md). Parent chapters: [07 Mobile Apps](../07-MOBILE-APPS.md) · [08 Flows §8.11](../08-FLOWS.md) · [09 Backend & Platform](../09-BACKEND-PLATFORM.md).*
