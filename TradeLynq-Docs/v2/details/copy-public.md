# Detail — Public Website Copy Deck

*The complete, paste-ready copy for every public (unauthenticated) surface in [03 Public Website](../03-SITE-PUBLIC.md): navigation chrome, landing, search, storefronts, catalogue, SEO pages, pricing (with the Pioneer Programme banner and crossover account model), for-professionals, guides/trust/support/FAQ, merch, legal chrome, public token pages, and auth. Every heading, button, empty state, error, toast, tooltip, confirmation dialog, and placeholder is written in its final words. Where code and chapter disagree, the flag section records it. This deck is the single source for public-surface strings; a builder should never need to invent a sentence.*

Read alongside: [02 Design System §2.5](../02-DESIGN-SYSTEM.md) (EmptyState, Banner, Toast, ConfirmDialog anatomy), [09 Backend §9.1](../09-BACKEND-PLATFORM.md) (error taxonomy → copy map in §18), sibling decks `copy-customer.md`, `copy-professional.md`, `copy-auth-token.md` where they exist.

---

## 1. Voice, conventions, and shared microcopy

### 1.1 Voice rules (apply to every string below)

| Rule | Applied form |
|---|---|
| Language | Commonwealth / T&T English: **colour, organisation, enquiry, catalogue, recognise, favourite, licence (noun), personalise**. Never US spellings. |
| People | **Customer** and **Professional** in all user-facing copy. Never "gig worker", "service provider", "tradesperson", "contractor", "vendor", "user". |
| Currency | Always `TTD $X,XXX` via `formatTTD()`. Never bare numerals, never USD in UI. Numerals render in mono (`tabular-nums`). |
| Banned phrases | "seamless", "unlock the power", "your all-in-one solution", "revolutionise", "delve", "in today's fast-paced world", "elevate your". A sentence states a specific fact/benefit or it is cut. |
| Emoji | None in product UI. Meaning is carried by copy and lucide icons only. (The v1 quote page emoji is removed — see §16.) |
| Case | Sentence case for headings and buttons ("Request a quote", not "Request A Quote"). ALL-CAPS only on `text-xs` badge labels with `tracking-wide`. |
| Tone | Plain, confident, specific. Short sentences. No hype adjectives. Address the reader as "you". |

### 1.2 Status → colour law (fixed, cited so copy authors never mismatch)

pending = amber · active/accepted = accent · completed/verified/paid = emerald · declined/cancelled/overdue/expired = red · draft/neutral/converted = slate. The same state keeps the same colour on every surface. Copy never names a colour; it names a **state**, and the component maps it.

### 1.3 Shared microcopy (reused verbatim across pages)

| Key | Copy | Notes |
|---|---|---|
| WhatsApp CTA (full) | `Chat on WhatsApp` | `WhatsAppButton`; glyph + label; `wa.me` via `whatsappLink()`. |
| WhatsApp CTA (support) | `Message us on WhatsApp` | Appears in every error recovery line. |
| WhatsApp default message | `Hi TradeLynq, I need some help.` | `whatsappLink()` default. |
| Email contact | `support@tradelynq.tech` | `TRADELYNQ_EMAIL`; paired with WhatsApp, never alone. |
| Retry (generic) | `Try again` | Secondary button on error states. |
| Load more | `Load more` | Focusable fallback for infinite scroll. |
| Loading (button, submitting) | `{verb}…` e.g. `Sending…`, `Saving…` | Ellipsis is a single `…` glyph, not three dots. |
| Back to home | `Back to TradeLynq` | Token pages and 404s. |
| Copyright line | `© 2026 Trinovata. TradeLynq is a Trinovata product.` | Footer bottom row; year from build. |

---

## 2. Navigation shell — `Navbar`, `Footer`, `NavbarDrawer` (§3.1)

### 2.1 Navbar

| Element | Copy | Notes |
|---|---|---|
| Logo alt text | `TradeLynq` | Cyan mark, 32px; links to `/`. |
| Nav link 1 | `Browse` | → `/search`. Active state `text-accent-ink`. |
| Nav link 2 | `Catalogue` | → `/catalogue`. |
| Nav link 3 | `Pricing` | → `/pricing`. |
| Nav link 4 | `For Professionals` | → `/for-professionals`. |
| Auth zone, signed-out — secondary | `Log in` | ghost variant → `/login`. |
| Auth zone, signed-out — primary | `Sign up` | primary sm → `/signup`. |
| Search icon (signed-in) | aria-label `Search` | NavSearch. |
| Avatar menu, signed-in — item 1 | `{Home label}` | role-aware: Customer → `Home`, Professional → `Workspace`, Business → `Dashboard`, Admin → `Admin`. |
| Avatar menu — item 2 | `Settings` | |
| Avatar menu — item 3 | `Sign out` | destructive-tone text, not red button. |
| Mobile hamburger | aria-label `Open menu` | opens NavbarDrawer (M6). |

### 2.2 NavbarDrawer (mobile right sheet, M6)

| Element | Copy | Notes |
|---|---|---|
| Close button | aria-label `Close menu` | Focus returns to hamburger on close. |
| Section label — primary | `Explore` | |
| Links | `Browse` · `Catalogue` · `Pricing` · `For Professionals` | one link per destination, no duplicates. |
| Section label — account | `Account` | signed-out shows `Log in` / `Sign up`; signed-in shows role home + Settings + Sign out. |
| Support row | `Chat on WhatsApp` | WhatsAppButton. |
| Theme toggle label | `Theme` | System / Light / Dark segmented. |
| Legal row | `Privacy` · `Terms` · `Reviews policy` | `text-xs` muted. |

### 2.3 MobileNavBar (bottom bar, public)

| Element | Copy | Notes |
|---|---|---|
| Tab 1 | `Browse` | icon Search → `/search`. |
| Tab 2 | `For Pros` | icon Briefcase → `/for-professionals`. |
| Tab 3 (signed-out) | `Sign up` | icon UserPlus → `/signup`. |
| Tab 3 (signed-in) | `{Home}` | auth-aware, role home. |

### 2.4 Footer

| Element | Copy | Notes |
|---|---|---|
| Column 1 heading | `Explore` | |
| Column 1 links | `Search professionals` · `Catalogue` · `Categories` · `Pricing` | → `/search`, `/catalogue`, `/categories`, `/pricing`. |
| Column 2 heading | `Professionals` | |
| Column 2 links | `List your business` · `Account types` · `Register your business` · `Merch store` | → `/for-professionals`, `/for-professionals#account-types`, `/for-professionals/register-your-business`, `/merch`. |
| Column 3 heading | `Company` | |
| Column 3 links | `Trust & safety` · `Help centre` · `Contact support` · `Send feedback` | → `/trust`, `/faq`, `/support`, `/feedback`. |
| Column 4 heading | `Legal` | |
| Column 4 links | `Privacy policy` · `Terms of service` · `User agreement` · `Reviews policy` | → `/legal/privacy`, `/legal/terms`, `/legal/eula`, `/legal/reviews`. |
| Bottom — copyright | `© 2026 Trinovata. TradeLynq is a Trinovata product.` | |
| Bottom — WhatsApp | `Chat on WhatsApp` | |
| Bottom — socials | aria-labels `TradeLynq on Instagram`, `TradeLynq on Facebook` | Icon-only. No newsletter box. |

---

## 3. Landing page `/` (§3.2)

### 3.1 Head

| Element | Copy |
|---|---|
| `<title>` | `TradeLynq — Find trusted professionals across Trinidad & Tobago` |
| Meta description | `Search verified professionals for every trade and service in Trinidad & Tobago. Real reviews, real people. Browse free and contact directly on WhatsApp.` |
| OG title | `TradeLynq — Trinidad & Tobago's professional marketplace` |
| OG description | `Verified reviews. Real people. Every trade and service.` |

### 3.2 Hero

| Element | Copy | Notes |
|---|---|---|
| Headline (`display-2xl`) | `Find trusted professionals across Trinidad & Tobago.` | Two lines max; LCP element. |
| Sub-line (`text-xl` muted) | `Verified reviews. Real people. Every trade and service.` | |
| SearchBar placeholder | `Search a service or professional — “plumber in San Fernando”` | typeahead lazy-loads on focus. |
| SearchBar submit (a11y) | aria-label `Search` | |
| Quick-links label | `Popular:` | `text-sm` muted, inline. |
| Quick-link chips | `Plumber` · `Electrician` · `Makeup Artist` · `Photographer` · `AC Technician` · `Caterer` | 6 most-searched child categories; plain text chips (radius 4), link into `/search?q=…`. |

### 3.3 Trust strip

| Element | Copy | Notes |
|---|---|---|
| Fact 1 | `{count} professionals listed` | mono count; render only if ≥ 25. |
| Fact 2 | `{count} verified reviews published` | render only if ≥ 50. |
| Fact 3 | `{count} areas covered` | render only if ≥ 10. |
| Whole strip fallback | *(omit strip entirely)* | Never fake counts below threshold. |

### 3.4 Category grid

| Element | Copy | Notes |
|---|---|---|
| Section heading (`display-sm`) | `Browse by category` | left-aligned. |
| Card — name | `{category name}` | 12 parent categories from `PARENT_CATEGORIES`. |
| Card — count | `{n} professionals` | mono; `0` supply cards still render and link to search. |
| Card icon | lucide per category | 24px `text-muted`, not in a circle. |

Parent category labels (exact): `Home & Property`, `Beauty & Wellness`, `Creative & Media`, `Professional Services`, `Automotive & Transport`, `Health & Fitness`, `Pets`, `Events & Entertainment`, `Food & Catering`, `Childhood & Family Care`, `Education & Tutoring`, `Technology`.

### 3.5 How it works

| Element | Copy | Notes |
|---|---|---|
| Section heading | `How TradeLynq works` | |
| Column A heading | `For customers` | |
| A — step 1 | `Search for the service you need.` | numbered text list. |
| A — step 2 | `Compare real reviews and portfolios.` | |
| A — step 3 | `Chat directly on WhatsApp — free.` | |
| Column B heading | `For professionals` | |
| B — step 1 | `Create your storefront.` | |
| B — step 2 | `Get verified.` | |
| B — step 3 | `Receive enquiries and grow.` | |

### 3.6 Proof (reviews)

| Element | Copy | Notes |
|---|---|---|
| Section heading | `What customers are saying` | Render only with ≥ 3 featured approved reviews; else omit section. |
| ReviewCard | *(dynamic — see ReviewCard, §6.7)* | scroll-snap row on mobile. |

### 3.7 Professional CTA band

| Element | Copy | Notes |
|---|---|---|
| Heading (`display-lg`, on navy band) | `Your storefront. Your reviews. Your business, online.` | |
| Primary CTA | `List your business` | → `/for-professionals`. |
| Support line (`text-sm`) | `From TTD $200/month · 50% off your first 3 months.` | renders from `pricing.ts`; the standing post-Pioneer offer. |

### 3.8 Landing states

| State | Copy | Notes |
|---|---|---|
| Counts loading | *(mono skeleton pulses, M7)* | no visible text; zero layout shift. |
| Ad slot (home zone) | label `Sponsored` | only when a campaign exists; house ad otherwise (never empty grey box). |

---

## 4. Search `/search` and `/search/[searchInfo]` (§3.3)

### 4.1 Head

| Element | Copy | Notes |
|---|---|---|
| `<title>` (no filters) | `Search professionals in Trinidad & Tobago | TradeLynq` | |
| `<title>` (category + area) | `{Category} in {Area} | TradeLynq` | dynamic; canonical collapses filter permutations to category+area. |
| Meta description | `Browse verified {category} professionals in {area}. Compare reviews, portfolios, and prices, then contact directly on TradeLynq.` | |

### 4.2 Filter rail (desktop) / Filter sheet (mobile)

| Element | Copy | Notes |
|---|---|---|
| Rail heading | `Filters` | |
| Category filter label | `Category` | combobox; parents grouped. |
| Category combobox placeholder | `Any category` | |
| Area filter label | `Area` | region-grouped combobox. |
| Area combobox placeholder | `Anywhere in T&T` | areas from `AREAS` constant, no DB call. |
| Rating filter label | `Minimum rating` | radio set. |
| Rating options | `Any` · `3+ stars` · `4+ stars` · `5 stars` | mono numerals. |
| Availability label | `Availability` | checkbox set. |
| Availability options | `Full-time` · `Part-time` · `Project-based` · `By appointment` | from `AVAILABILITY_OPTIONS`. |
| Active-filter chip clear (a11y) | aria-label `Remove {filter} filter` | per-chip clear. |
| Clear all | `Clear all` | resets to base. |
| Mobile filters trigger | `Filters ({n})` | `{n}` = active count in mono; opens Sheet (M6). |
| Sheet apply button | `Show {n} results` | mono count; closes sheet. |
| Sheet reset | `Clear all` | |

### 4.3 Results header

| Element | Copy | Notes |
|---|---|---|
| Count line | `{n} professionals` | mono; append `in {area}` / `for “{q}”` when set. |
| Count line (singular) | `1 professional` | |
| Sort label (a11y) | aria-label `Sort results` | |
| Sort option 1 | `Recommended` | default. |
| Sort option 2 | `Highest rated` | |
| Sort option 3 | `Most reviewed` | |
| Sponsored tag | `Sponsored` | on injected results, top-right, always labelled. |

### 4.4 Typeahead (M15)

| Element | Copy | Notes |
|---|---|---|
| Group heading 1 | `Professionals` | avatar, name, category, mini-rating. |
| Group heading 2 | `Categories` | with parent label. |
| Group heading 3 | `Areas` | from constants. |
| Empty focus heading | `Recent searches` | localStorage, max 5. |
| Recent — clear | `Clear` | clears recent list. |
| No suggestions | `No matches — press Enter to search “{q}”.` | inline within dropdown. |

### 4.5 States

| State | Element | Copy | Notes |
|---|---|---|---|
| Loading | *(6 ProfessionalCard skeletons, M7)* | — | no visible text. |
| Zero results — heading (`display-sm`) | EmptyState | `No professionals found for “{q}” yet` | centred. |
| Zero results — body | EmptyState | `Try a nearby area or a broader category — new professionals join weekly.` | |
| Zero results — primary action | EmptyState | `Clear filters` | secondary button. |
| Zero results — secondary rail | Heading | `Suggested professionals` | the <3-results recommendation query. |
| Error | EmptyState | heading `Something went wrong loading results` · body `Check your connection and try again. Still stuck? Message us on WhatsApp.` · actions `Try again` + `Message us on WhatsApp` | retry + WA link. |
| Guest soft-gate (after last row) | Banner (info) | `Sign up free to contact professionals.` · action `Sign up` | dismissible, once per session; not a modal. |
| Guest soft-gate dismiss | aria-label `Dismiss` | — | |

### 4.6 Toasts

| Trigger | Copy | Notes |
|---|---|---|
| Filter cleared | `Filters cleared.` | info, 5s. |
| Saved a professional (from card) | `Saved to your list.` | success; action `View saved` → `/saved` (auth). |
| Save while signed-out | *(route to login)* | see §18 UNAUTHENTICATED. |

---

## 5. Professional storefront `/professionals/[slug]` (§3.4) — flagship

*Canonical route is `/professionals/[slug]`; `/workers/[slug]` 301s here (see flags — code currently serves `/workers/[slug]`).*

### 5.1 Head

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `{Name} — {Category} in {Area} | TradeLynq` | |
| Meta description | `{Name} is a {category} serving {areas}. See reviews, portfolio, and prices, then contact on WhatsApp — verified on TradeLynq.` | truncate to 155 chars. |
| OG image alt | `{Name}, {category} — {rating} stars on TradeLynq` | auto-generated card. |

### 5.2 Identity header

| Element | Copy | Notes |
|---|---|---|
| Name | `{name}` | `display-xl`. |
| Category + area | `{category} · {area list}` | |
| Badge — ID | `ID Verified` | emerald verified variant. |
| Badge — insurance | `Insured` | emerald. |
| Badge — platform | `TradeLynq Verified` | emerald. |
| Badge — account type | `Student Entrepreneur` / `Verified Professional` / `Registered Business` | amber outline / accent / slate respectively. |
| Rating (has reviews) | `{avg}` `({count})` | mono; average shown at ≥ 3 approved reviews. |
| Rating (no reviews / <3) | `New on TradeLynq` | chip in place of stars. |
| Response time | `Responds within {median}h` | `text-sm` muted; only when ≥ 5 responses recorded. |
| Response tooltip | `Median reply time to enquiries over the last 90 days.` | Tooltip, 300ms delay; never the only path to the info. |

### 5.3 About

| Element | Copy | Notes |
|---|---|---|
| Section heading | `About` | |
| Bio | `{bio}` | 70ch measure; `text-pretty`. |
| Fact — experience | `{n} years experience` | mono; omit if not set. |
| Fact — areas | `Serves {area list}` | |
| Empty bio fallback | *(omit About section)* | never show an empty heading. |

### 5.4 Services & prices

| Element | Copy | Notes |
|---|---|---|
| Section heading | `Services & prices` | |
| Price format | `TTD $X,XXX` | mono; prefix `from` when it is a starting price → `from TTD $X,XXX`. |
| Offering link | `View details` | when an offering page exists. |
| Empty | *(omit section)* | no empty table. |

### 5.5 Portfolio

| Element | Copy | Notes |
|---|---|---|
| Section heading | `Portfolio` | masonry, M16 blur-up. |
| Lightbox (a11y) | aria-label `Portfolio image {i} of {n}` | M5, swipe. |
| Before/after label | `Before` / `After` | template variant only. |
| Empty | *(section omitted)* | never an empty grid. |

### 5.6 Reviews

| Element | Copy | Notes |
|---|---|---|
| Section heading | `Reviews` | |
| Summary — average | `{avg}` | big mono; shown at ≥ 3 approved. |
| Summary — count | `{count} reviews` | mono. |
| Distribution row (a11y) | aria-label `{n} five-star reviews` (etc.) | full 5★…1★ distribution bars shown from the first approved review. |
| Sort control | `Most recent` · `Highest rated` | |
| Load more | `Load more reviews` | |
| No reviews | `No reviews yet — this professional is new on TradeLynq.` | shown with the "New on TradeLynq" identity treatment. |
| Seeded-review label | `Provided at onboarding · verified` | on seeded reviews. |
| Verified-job chip | `Verified job` | emerald; when linked to a completed enquiry. |

### 5.7 Business hours

| Element | Copy | Notes |
|---|---|---|
| Section heading | `Business hours` | |
| Open-now chip | `Open now` | emerald; computed in Port of Spain time. |
| Closed chip | `Closed` | slate. |
| Today marker (a11y) | aria-label `Today` | row highlighted. |
| Closed-day value | `Closed` | in the day row. |

### 5.8 Location

| Element | Copy | Notes |
|---|---|---|
| Section heading | `Location & service areas` | |
| Map alt | `Approximate location of {name}` | static map, lazy; only when coordinates exist. |
| Service-area tags | `{area}` | |
| No coordinates | *(map omitted, tags shown)* | |

### 5.9 Action rail (sticky) — contact states

| Element | Copy | Notes |
|---|---|---|
| Unrevealed — lock heading | `Contact {first name}` | |
| Unrevealed — blurred rows | *(redacted server-side — not in payload)* | blur is presentation; redaction is the API. |
| Unrevealed — primary CTA | `Reveal contact info` | |
| Unrevealed — free-reveal note (`text-xs`) | `2 free reveals — no charge.` | when reveals remain. |
| Unrevealed — last free note | `1 free reveal left.` | |
| Revealed — WhatsApp (primary) | `Chat on WhatsApp` | pre-filled message below. |
| WhatsApp pre-fill message | `Hi {name}, I found you on TradeLynq and I'd like to enquire about your services.` | |
| Revealed — phone | `{formatted number}` | tap-to-call. |
| Revealed — website | `Visit website` | external. |
| Revealed — Instagram | `View Instagram` | external. |
| Always — secondary CTA | `Request a quote` | opens EnquiryModal (see §5.11). |
| Save button | aria-label `Save {name}` | SaveButton; toggles. |
| Share button | `Share` | opens ShareSheet. |
| Mobile bottom bar — primary | `Reveal contact` / `Chat on WhatsApp` | 56px sticky; safe-area padded. |
| Mobile bottom bar — secondary | `Request a quote` | |

### 5.10 Gate states (action-triggered)

| Gate | Copy | Notes |
|---|---|---|
| Signed-out reveal/enquiry | *(route to `/login?next=…`)* | see §18 UNAUTHENTICATED. |
| Legal acceptance (inline modal) | heading `One quick step` · body `To contact professionals, please accept our Terms of Service and Privacy Policy.` · primary `Accept & continue` · links `Terms of Service` / `Privacy Policy` | LegalAcceptanceModal, inline — never a dead end. |
| Connection gate reached (KYC) — Sheet heading | `Verify your identity to keep contacting professionals` | after 2 free contacts. |
| Connection gate — body | `You've used your 2 free contacts. A quick identity check keeps the marketplace safe for everyone and unlocks unlimited contact.` | |
| Connection gate — primary | `Verify my identity` | → KYC flow. |
| Connection gate — secondary | `Maybe later` | dismiss. |
| Connection gate — reassurance (`text-xs`) | `Takes about 2 minutes. Your documents are private and encrypted.` | |

### 5.11 EnquiryModal / QuoteRequestModal (the conversion moment)

| Element | Copy | Notes |
|---|---|---|
| Title (`display-md`) | `Request a quote from {first name}` | |
| Field 1 label | `What do you need?` | |
| Field 1 placeholder | `Describe the job — what, where, and any timing. e.g. “Fix a leaking kitchen tap in Diego Martin, this week.”` | guiding placeholder. |
| Field 1 error | `Add a short description so {first name} can quote accurately.` | INVALID_INPUT. |
| Field 2 label | `Preferred date (optional)` | DatePicker. |
| Field 2 placeholder | `Any date` | |
| Contact preference label | `How should they reply?` | segmented control. |
| Contact preference options | `WhatsApp` · `Phone` · `Email` | WhatsApp default. |
| Submit | `Send enquiry` | width-locked loading → `Sending…`. |
| Cancel | `Cancel` | |
| Success (M13) — heading | `Enquiry sent` | check-pop animation. |
| Success — body | `{first name} usually replies within {median}h. We'll notify you, and you can follow up any time on WhatsApp.` | "what happens next". |
| Success — secondary | `Chat on WhatsApp now` | optional immediate WA. |
| Duplicate enquiry | `You've already sent an enquiry to {first name}. Check WhatsApp or your enquiries for their reply.` | DUPLICATE; see §18. |

### 5.12 Storefront states

| State | Copy | Notes |
|---|---|---|
| Loading | *(skeleton mirrors full layout, M7)* | no visible text. |
| Suspended / inactive listing | heading `This listing isn't available` · body `It may have been removed or is no longer active. Search for another professional near you.` · action `Browse professionals` → `/search` | 404-equivalent. |
| Save toast (on) | `Saved to your list.` | success; action `View saved`. |
| Save toast (off) | `Removed from your list.` | info. |
| Share — copy link toast | `Link copied.` | success. |
| Reveal success toast | `Contact details unlocked.` | success. |

### 5.13 ShareSheet

| Element | Copy | Notes |
|---|---|---|
| Sheet title | `Share {name}` | |
| Option — WhatsApp | `Share on WhatsApp` | |
| Option — Facebook | `Share on Facebook` | |
| Option — X | `Share on X` | |
| Option — LinkedIn | `Share on LinkedIn` | |
| Option — copy | `Copy link` | |

---

## 6. Business storefront `/businesses/[slug]` (§3.5)

*Same template as §5 with the business variant. Only the deltas are listed; everything else reuses §5 copy verbatim.*

| Element | Copy | Notes |
|---|---|---|
| Identity band | *(solid business-domain band behind header)* | the only such treatment on the platform. |
| Badge | `Registered Business` | slate registered variant + verified check icon (icon, not the character). |
| Fact — employees | `{range} employees` | e.g. `2–10 employees`; from `employee_range`. |
| Catalogue strip heading | `From their catalogue` | their showcase posts. |
| Team section heading | `The team` | as data allows. |
| Offerings section heading | `What we offer` | |
| Booking entry CTA | `Book an appointment` | → `/businesses/[slug]/book` where availability is configured. |
| Booking unavailable | *(CTA omitted)* | never a disabled dead button. |

---

## 7. Catalogue `/catalogue` (§3.6)

### 7.1 Head

| Element | Copy |
|---|---|
| `<title>` | `Catalogue — See real work from T&T professionals | TradeLynq` |
| Meta description | `Browse a visual showcase of real projects from verified Trinidad & Tobago professionals. Find inspiration and go straight to the professional behind the work.` |

### 7.2 Page

| Element | Copy | Notes |
|---|---|---|
| Page heading (`display-lg`) | `Catalogue` | |
| Sub-line | `Real work from real professionals across T&T.` | |
| Filter chip — all | `All` | horizontal scroll bar. |
| Filter chips | `{parent category name}` | 12 parents. |
| Load more | `Load more` | cursor-paginated auto-load + focusable fallback. |

### 7.3 PostModal

| Element | Copy | Notes |
|---|---|---|
| Carousel (a11y) | aria-label `Image {i} of {n}` | swipe, M5. |
| Attribution card | `{name} · {category}` | → storefront. |
| Attribution CTA | `View profile` | |
| Save | aria-label `Save post` | auth-gated. |
| Report action | `Report this post` | overflow menu. |
| Report confirm — title | `Report this post?` | ConfirmDialog. |
| Report confirm — body | `Our team will review it against our content policy. Tell us what's wrong (optional).` | |
| Report — reason placeholder | `What's the problem? (optional)` | |
| Report — verb button | `Submit report` | |
| Report success toast | `Thanks — we'll review this post.` | success. |

### 7.4 States

| State | Copy | Notes |
|---|---|---|
| Loading | *(skeleton masonry, M7)* | |
| Empty (low supply <12 posts) | *(render category grid + CTA instead of a thin gallery)* | heading `Discover professionals by category` · CTA `Browse categories` → `/categories`. No fake supply. |
| Empty per filter | EmptyState heading `No posts in {category} yet` · body `Try another category, or browse everything.` · action `Show all posts` | category-clear. |

---

## 8. SEO landing pages (§3.7)

### 8.1 Parent category `/categories/[slug]`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `{Category} in Trinidad & Tobago | TradeLynq` | |
| Meta description | `Find and compare verified {category} professionals across Trinidad & Tobago. Real reviews, portfolios, and prices on TradeLynq.` | |
| H1 | `{Category} professionals in Trinidad & Tobago` | |
| Intro paragraph | *(unique, hand-written per parent — 12 files, no lorem)* | see §8.3 for the 12 intros. |
| Child chips heading | `Browse {category} services` | |
| Top pros heading | `Top-rated {category} professionals` | rating-ordered grid. |
| FAQ heading | `Common questions` | 3 category-specific Q&A, FAQPage schema. |
| CTA band heading | `Are you a {category} professional?` | |
| CTA band button | `List your business` | → `/for-professionals`. |

### 8.2 Programmatic `/professionals/[category]/[area]`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `{Category} in {Area} | TradeLynq` | ~3,600 combinations. |
| Meta description | `Looking for a {category} in {area}? Compare verified professionals with real reviews on TradeLynq.` | |
| H1 | `{Category} in {Area}` | |
| Count line | `{n} professionals in {area}` | mono. |
| Nearby-areas heading | `Nearby areas` | cross-links. |
| Category cross-links heading | `Related services` | |
| Zero-count page | `noindex` + EmptyState heading `No {category} professionals in {area} yet` · body `Be the first — or search a nearby area.` · action `Search nearby` | thin-content protection. |

### 8.3 The 12 parent-category intro paragraphs (hand-written, paste-ready)

| Category | Intro |
|---|---|
| Home & Property | `From a dripping tap to a full renovation, your home deserves people who show up and do it right. Browse verified plumbers, electricians, painters, masons, AC technicians, and more across Trinidad & Tobago — with real reviews so you know what you're getting before you call.` |
| Beauty & Wellness | `Find the hairstylist, nail tech, makeup artist, or barber who fits your look and your schedule. Every professional here is on TradeLynq with real reviews and a portfolio, so you can book with confidence — for the everyday and the big occasions.` |
| Creative & Media | `Photographers, videographers, designers, and content creators who can tell your story. Compare portfolios and reviews from creative professionals across T&T, then reach out directly to the one whose work speaks to you.` |
| Professional Services | `Accountants, attorneys, consultants, and agents you can actually vet before you commit. Browse qualified professional-services providers across Trinidad & Tobago, read genuine client reviews, and make contact on your terms.` |
| Automotive & Transport | `Keep moving with mechanics, auto detailers, tow services, and drivers you can trust. See reviews and service areas for automotive professionals across T&T before you hand over your keys.` |
| Health & Fitness | `Personal trainers, nutritionists, physiotherapists, and coaches to help you feel your best. Find health and fitness professionals across Trinidad & Tobago with real reviews and clear pricing.` |
| Pets | `Your animals are family. Find groomers, sitters, dog walkers, and trainers across T&T who treat them that way — with reviews from other pet owners to back it up.` |
| Events & Entertainment | `Planning something? Event planners, decorators, DJs, MCs, and bartenders to make the day run right. Browse T&T's event professionals, compare portfolios, and lock in the right team early.` |
| Food & Catering | `Caterers, private chefs, and meal-prep services for every table — from a family lime to a full function. Compare menus, reviews, and pricing from food professionals across Trinidad & Tobago.` |
| Childhood & Family Care | `Trusted care for the people who matter most. Find babysitters, nannies, daycare assistants, and elderly caregivers across T&T, with reviews from families who've hired them before.` |
| Education & Tutoring | `Tutors, music teachers, driving instructors, and language coaches to help you or your child get ahead. Browse education professionals across Trinidad & Tobago with real reviews and clear rates.` |
| Technology | `IT support, web and mobile developers, data analysts, and cybersecurity specialists for your business or your home office. Find tech professionals across T&T you can vet before you hire.` |

---

## 9. Pricing `/pricing` (§3.8)

### 9.1 Head

| Element | Copy |
|---|---|
| `<title>` | `Pricing — Simple monthly plans, no commissions | TradeLynq` |
| Meta description | `Customers browse free. Professionals subscribe from TTD $200/month — no commissions, ever. See all five plans, the Pioneer Programme, and the Registered rate on TradeLynq.` |

### 9.2 Header + account-type selector

| Element | Copy | Notes |
|---|---|---|
| H1 | `Simple pricing. No commissions, ever.` | |
| Sub | `Customers browse free. Professionals subscribe.` | |
| Selector heading | `I'm signing up as a…` | three segmented cards. |
| Selector option 1 | `Student Entrepreneur` | adjusts registration-fee line + promo note. |
| Selector option 2 | `Small Business` | the core unregistered/sole-trader track. |
| Selector option 3 | `Registered Business` | |
| Annual toggle | `Monthly` / `Annual` | segmented control. |
| Annual savings line | `2 months free on annual plans.` | *(see flag — code annual = 12× monthly; savings come via annual bonus, not a discounted rate. Confirm before shipping this line.)* |

### 9.3 Pioneer Programme banner (D28/D48)

| Element | Copy | Notes |
|---|---|---|
| Banner variant | `warning` (amber) | Banner component; single, top of tier cards; never stacks. |
| Banner heading | `Pioneer Programme — 3 months free` | |
| Banner body | `The first 180 professionals to join get 3 months on their chosen plan, completely free — full tools, no card charged during the trial. Limited to 3 per category, so your trade launches with real choice. Closes 7 January 2027, or when the 180 places fill.` | |
| Banner note (`text-xs`) | `Registration fee still applies: TTD $200 (TTD $100 for students). We collect a payment method in month 3, and we'll message you before anything is charged.` | honesty; the soft-landing sequence. |
| Banner CTA | `Claim a Pioneer place` | → `/signup?role=worker`. |
| Banner — places-filled state | heading `Pioneer places are full` · body `The founding cohort filled up. New professionals get 50% off their first 3 months — still the best deal around.` · CTA `Get 50% off` | fallback once cap hit. |
| Banner — category-full state | `Your category's 3 Pioneer places are taken — but you can still join with 50% off your first 3 months.` | per child-category cap. |

### 9.4 Pricing tier cards (from `pricing.ts`)

| Element | Copy | Notes |
|---|---|---|
| Tier 1 name | `Presence` | mono price `TTD $200`/mo. |
| Tier 1 tagline | `Get found. Build trust.` | |
| Tier 2 name | `Growth` | mono `TTD $700`/mo; raised card. |
| Tier 2 emphasis tag | `Most popular` | the only card emphasis (border-accent). |
| Tier 2 tagline | `Run your business like a business.` | |
| Tier 3 name | `Studio` | mono `TTD $1,300`/mo. |
| Tier 3 tagline | `Your complete professional toolkit.` | |
| Tier 4 name | `Pro` | mono `TTD $2,100`/mo. |
| Tier 4 tagline | `Your AI-powered business partner.` | |
| Tier 5 name | `Enterprise` | mono `TTD $3,500+`/mo. |
| Tier 5 tagline | `Unlimited scale, built with you.` | |
| Intro price treatment | intro price primary, full price struck | e.g. `TTD $350` with `TTD $700` struck (50% off). |
| Feature list style | `Everything in {lower tier}, plus…` | differences only. |
| CTA (all public tiers) | `Start with {tier}` | primary variant on public pricing. |
| Enterprise CTA | `Talk to us` | → WhatsApp/contact. |

Tier feature deltas (paste-ready, differences-only):

| Tier | Feature lines |
|---|---|
| Presence | `Professional storefront` · `Verified review collection` · `Smart search placement` · `WhatsApp, phone & email contact buttons` · `Basic analytics — views & enquiries` · `1 catalogue post per month` |
| Growth | `Everything in Presence, plus:` · `Job tracker — enquiry to invoice` · `Branded invoices (up to 30/month)` · `KPI dashboard` · `Automated review requests` · `50 tool credits/month` · `Priority search placement` · `Unlimited catalogue posts` |
| Studio | `Everything in Growth, plus:` · `Client CRM` · `200 tool credits/month` · `AI reply drafts` · `Unlimited invoices` · `25 portfolio photos` |
| Pro | `Everything in Studio, plus:` · `WhatsApp AI assistant (replies 24/7)` · `AI social content calendar` · `500 tool credits/month` · `Recurring invoices & reminders` · `Custom invoice templates` · `Dedicated account manager` |
| Enterprise | `Everything in Pro, plus:` · `Unlimited tool credits` · `Webhooks & API access` · `n8n automation` · `Multi-listing capacity` · `Priority support` |

### 9.5 Registration fee + intro offer line

| Element | Copy | Notes |
|---|---|---|
| One-sentence line (default) | `All plans include a one-time TTD $200 registration fee, and your first 3 months are 50% off.` | plain statement under the cards. |
| Student variant | `As a Student Entrepreneur, your registration fee is TTD $100 and you get 6 months of Presence free — just show proof you're 16–26.` | swaps with selector. |
| Registered variant | `Registered Businesses pay a one-time TTD $200 registration fee and unlock the Registered rate below.` | |

### 9.6 Crossover account model (D49) — the Registered rate

| Element | Copy | Notes |
|---|---|---|
| Section heading | `The Registered rate — locked lower, permanently` | never the word "surcharge". |
| Intro | `Your plan price is for the tools. On top of it, your account type sets a small, honest rate that rewards formalising your business.` | |
| Row 1 — Registered | `Registered Business: your plan + TTD $100/month — flat and stable, forever.` | |
| Row 2 — Sole trader | `Sole trader (unregistered): your plan only for your first 6 paid months, then your plan + TTD $150/month.` | |
| Row 3 — Student | `Student Entrepreneur: 6 months of Presence free, then the sole-trader rate when you upgrade.` | |
| Worked example heading | `Example on Growth` | |
| Worked example body | `A sole trader pays TTD $700 for six months, then TTD $850. A Registered Business pays TTD $800 the whole way. From month 7, being registered costs TTD $50/month less — and includes the Registered badge, ads eligibility, and multi-listing.` | |
| Reassurance (`text-xs`) | `Pioneer free months don't count toward your 6 paid months — the rate only starts once you're paying.` | |
| Bridge CTA | `Register your business with us` | → `/for-professionals/register-your-business`. |

### 9.7 Credits explainer strip

| Element | Copy | Notes |
|---|---|---|
| Heading | `Tool credits` | |
| Body | `Credits power AI features like reply drafts and content generation. Your plan includes a monthly allowance, and you can top up any time.` | |
| Bundle 1 | `TTD $150 — 100 credits` | mono. |
| Bundle 2 | `TTD $400 — 300 credits` | mono. |
| Bundle 3 | `TTD $1,000 — 1,000 credits` | mono. |
| Fine print (`text-xs`) | `Credits expire 12 months after purchase.` | |

### 9.8 Comparison table

| Element | Copy | Notes |
|---|---|---|
| Heading | `Compare every plan` | sticky first column; mobile horizontal-scroll container. |
| First-column label | `Features` | |
| Boolean yes | *(check icon, emerald, a11y `Included`)* | |
| Boolean no | *(dash, muted, a11y `Not included`)* | never a red cross. |
| Scroll hint (mobile) | `Scroll to compare →` | `text-xs` muted. |

### 9.9 Pricing FAQ (6 questions — full Q&A)

| Q | A |
|---|---|
| `Do customers pay anything?` | `No. Customers browse, compare, and contact professionals completely free. Professionals pay to be found and to run their business on TradeLynq.` |
| `Are there any commissions on jobs?` | `None. You keep 100% of what you earn. Your monthly plan is the only fee — we never take a cut of your work.` |
| `What's the registration fee for?` | `It's a one-time TTD $200 that covers setting up and verifying your account (TTD $100 for students). It keeps listings genuine and the marketplace trustworthy.` |
| `What is the Registered rate?` | `Registered Businesses pay their plan plus TTD $100/month, flat and permanent. Sole traders pay just the plan for six months, then the plan plus TTD $150/month. Registering keeps your costs lower for good — and adds the badge, ads eligibility, and multi-listing.` |
| `Can I change plans or cancel later?` | `Yes. Upgrade, downgrade, or cancel any time from your workspace. Changes take effect from your next billing date.` |
| `How do I pay?` | `We accept card payment and local options including WiPay. You'll set this up when your plan starts — and during the Pioneer trial, nothing is charged until month 3.` |

### 9.10 Final CTA band

| Element | Copy | Notes |
|---|---|---|
| Heading | `Ready to be found?` | |
| Primary | `List your business` | → `/for-professionals`. |
| Support line | `Not sure which plan fits? Chat with us.` | WhatsApp. |

---

## 10. For Professionals `/for-professionals` (§3.9)

### 10.1 Head

| Element | Copy |
|---|---|
| `<title>` | `For Professionals — Turn your reputation into a business | TradeLynq` |
| Meta description | `Create a verified storefront, collect real reviews, and receive enquiries from customers across Trinidad & Tobago. Three ways to list — from TTD $200/month.` |

### 10.2 Hero

| Element | Copy | Notes |
|---|---|---|
| Headline (`display-xl`) | `Turn your reputation into a business.` | |
| Sub | `Get a verified storefront, collect real reviews, and receive enquiries — all in one place, built for T&T.` | |
| Primary CTA | `Create your storefront` | → `/signup?role=worker`. |

### 10.3 "Three ways to list" — account paths (§10, D29)

| Element | Copy | Notes |
|---|---|---|
| Section id/anchor | `#account-types` | linked from footer. |
| Section heading | `Three ways to list` | |
| Path arrow (typographic) | `Student Entrepreneur → Small Business → Registered Business` | simple labelled path, no infographic art. |

**Card 1 — Student Entrepreneur**

| Element | Copy |
|---|---|
| Title | `Student Entrepreneur` |
| Who | `Students and young adults (16–26) starting their first income stream.` |
| Requirements | `Proof you're 16–26 (student ID or age).` |
| Price line | `TTD $100 registration · 6 months of Presence free.` |
| Badge preview | `Student Entrepreneur` |
| CTA | `Start free` |

**Card 2 — Small Business**

| Element | Copy |
|---|---|
| Title | `Small Business` |
| Who | `Sole traders and informal businesses ready to be found — new or established.` |
| Requirements | `A government-issued ID.` |
| Price line | `TTD $200 registration · plans from TTD $200/month · 50% off your first 3 months.` |
| Badge preview | `Verified Professional` |
| CTA | `Get listed` |

**Card 3 — Registered Business**

| Element | Copy |
|---|---|
| Title | `Registered Business` |
| Who | `Legally registered companies that want the strongest trust signal and more tools.` |
| Requirements | `Company registration documents (or register with us).` |
| Price line | `TTD $200 registration · plan + TTD $100/month Registered rate — locked lower, permanently.` |
| Badge preview | `Registered Business` |
| CTA | `Verify your company` |

### 10.4 Product proof

| Element | Copy | Notes |
|---|---|---|
| Section heading | `Everything you need to run the work` | |
| Screenshot 1 caption | `Your storefront — reviews, portfolio, and prices in one place.` | real current UI. |
| Screenshot 2 caption | `Enquiries — customers reach you directly, and you reply in a tap.` | |
| Screenshot 3 caption | `Invoicing — send branded quotes and invoices without leaving TradeLynq.` | |

### 10.5 Earnings logic strip

| Element | Copy | Notes |
|---|---|---|
| Heading | `How you get found` | |
| Step 1 | `Do great work and collect verified reviews.` | 3 numbered sentences. |
| Step 2 | `Better reviews lift your ranking in search.` | |
| Step 3 | `Higher ranking means more enquiries — and more work.` | |

### 10.6 Pricing summary + registration cross-sell

| Element | Copy | Notes |
|---|---|---|
| Pricing strip heading | `Plans from TTD $200/month` | compact tier strip. |
| Pricing strip link | `See full pricing` | → `/pricing`. |
| Cross-sell card A — title | `Register your business yourself` | |
| Cross-sell card A — body | `A free, step-by-step guide to registering in Trinidad & Tobago — we hide nothing.` | |
| Cross-sell card A — CTA | `Read the free guide` | → `/for-professionals/register-your-business`. |
| Cross-sell card B — title | `We do it for you` | |
| Cross-sell card B — body | `Submit your details once and our partner handles the filings. Your Registered account activates with the first month free.` | |
| Cross-sell card B — CTA | `See the Launch Bundle` | → `/for-professionals/register-your-business`. |

### 10.7 For-Professionals FAQ (7 questions — full Q&A)

| Q | A |
|---|---|
| `Do I need a registered company to join?` | `No. Most professionals start as a Small Business (sole trader) with just a government ID. You can register later — and we can help you do it.` |
| `How much does it cost to start?` | `A one-time TTD $200 registration fee (TTD $100 for students), then a monthly plan from TTD $200. Your first 3 months are 50% off, and Pioneer members get 3 months free.` |
| `How do customers find me?` | `Through search and category pages. The more verified reviews you collect and the better your storefront, the higher you rank.` |
| `Do you take a commission on my jobs?` | `Never. You keep everything you earn. The monthly plan is the only fee.` |
| `How do reviews work?` | `Customers you've worked with leave reviews, and our team approves them before they show. Genuine, verified feedback is what builds your ranking.` |
| `What's the difference between Small Business and Registered Business?` | `A Registered Business is a legally registered company. It gets the Registered badge, ads eligibility, multi-listing, and the lower Registered rate — TTD $100/month on top of your plan, locked in permanently.` |
| `Can I get help setting up?` | `Yes. Message us on WhatsApp any time and we'll walk you through it — setup, verification, or choosing a plan.` |

### 10.8 CTA band + WhatsApp fallback

| Element | Copy | Notes |
|---|---|---|
| Heading | `Start where you are.` | |
| Primary | `Create your storefront` | |
| Fallback line | `Not sure which fits? Chat with us.` | WhatsApp. |

### 10.9 Register-your-business page `/for-professionals/register-your-business`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Register your business in Trinidad & Tobago | TradeLynq` | |
| Meta description | `Two honest paths to a registered business: a free DIY guide, or a done-for-you service through our registration partner. Compare, then choose.` | |
| H1 | `Register your business — the honest way` | |
| Path 1 heading | `Do it yourself (free guide)` | |
| Path 1 body | `Name search, reservation, incorporation or registration, BIR, and NIS — with links, typical government fees, and realistic timelines (3–8 weeks on your own).` | fees marked as estimates. |
| Path 1 CTA | `Open the free guide` | |
| Path 2 heading | `We do it for you` | |
| Path 2 body | `Submit your details once and our registration partner handles the filings. Certificate delivered, Registered account live — first month free. Typically 7–14 business days.` | |
| Path 2 CTA | `Start my registration` | → intake flow. |
| Path 3 heading | `The Launch Bundle` | |
| Path 3 body | `Done-for-you registration, a branding kit (polo, cap, 100 business cards), and a Growth-tier period — the full launch, packaged.` | |
| Path 3 CTA | `See the bundle` | → `/bundles`. |
| Disclaimer (`text-xs`) | `TradeLynq is a facilitation service, not a law firm. Registration status is issued by the Registry, not warranted by TradeLynq.` | standing counsel line. |

---

## 11. Guides, trust, support, FAQ, feedback (§3.10)

### 11.1 Customer guide `/customer-guide` (canonical; `/for-customers`, `/homeowner-guide` 301 here)

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `How TradeLynq works for customers | TradeLynq` | |
| Meta description | `How to search, what our verification badges mean, how reviews work, and how to stay safe when you hire on TradeLynq.` | |
| H1 | `Using TradeLynq as a customer` | reading layout, TOC sidebar ≥ 6 sections. |
| TOC / section 1 | `Searching for a professional` | |
| TOC / section 2 | `Reading reviews` | |
| TOC / section 3 | `What verification means` | |
| TOC / section 4 | `Contacting a professional` | |
| TOC / section 5 | `Requesting a quote` | |
| TOC / section 6 | `Staying safe` | |
| Section 3 body (verification) | `A green badge means we checked something real. ID Verified means we confirmed the professional's identity. Insured means they showed valid coverage. TradeLynq Verified means both. Registered Business means the company is legally registered.` | |
| Section 6 body (safety) | `Meet in a safe, public place for first meetings where possible. Agree the scope and price in writing before work starts. Keep your conversation on WhatsApp so there's a record. Report anything that feels off.` | |
| Safety CTA | `Report a concern` | → `/support`. |

### 11.2 Trust `/trust`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Trust & safety | TradeLynq` | |
| Meta description | `How TradeLynq verifies professionals, moderates reviews, and handles disputes — the promises behind every badge.` | |
| H1 | `Trust is the product` | no blobs, no gradient. |
| Section 1 heading | `The verification ladder` | VerificationLadder read-only. |
| Ladder step 1 | `ID Verified` | body `We confirm the professional is who they say they are.` |
| Ladder step 2 | `Insured` | body `We check that stated insurance is valid and current.` |
| Ladder step 3 | `Fully Verified` | body `Identity and insurance both confirmed.` |
| Section 2 heading | `How we moderate reviews` | |
| Section 2 body | `Every review is checked by our team before it appears. Reviews stay light-touch and genuine — we step in only for fraud or abuse. A professional can dispute a review they believe is unfair; we contact the reviewer for substantiation, and the review either stands or is removed.` | |
| Section 3 heading | `Our content policy, in short` | |
| Section 4 heading | `If something goes wrong` | dispute path. |
| Report CTA | `Report a concern` | → `/support` / WhatsApp. |

### 11.3 FAQ `/faq`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Help centre & FAQ | TradeLynq` | |
| Meta description | `Answers to common questions about using TradeLynq — for customers and professionals. Search, or browse by topic.` | |
| H1 | `Help centre` | grouped accordions (M12), deep-linkable anchors. |
| Search input placeholder | `Search help articles` | filter input. |
| Search — no results | `No answers matched “{q}”. Try different words, or message us on WhatsApp.` | |
| Group 1 heading | `For customers` | |
| Group 2 heading | `For professionals` | |
| Group 3 heading | `Payments & plans` | |
| Group 4 heading | `Trust & safety` | |
| Footer line | `Still need help? Chat on WhatsApp.` | |

**FAQ content — For customers**

| Q | A |
|---|---|
| `Is TradeLynq free for customers?` | `Yes, completely. Search, compare, save, and contact professionals at no cost.` |
| `How do I contact a professional?` | `Open their storefront and tap Reveal contact info, then message them on WhatsApp or call directly. Your first two contacts are free; after that we ask for a quick identity check.` |
| `Why do I have to verify my identity?` | `After two free contacts, a short identity check keeps the marketplace safe and cuts down on spam. It takes about two minutes and your documents stay private.` |
| `What do the badges mean?` | `Green badges mean we verified something real — identity, insurance, or both. Registered Business means the company is legally registered.` |
| `Can I trust the reviews?` | `Yes. Reviews come from real customers and our team approves each one before it shows. Reviews tied to a completed job carry a Verified job label.` |

**FAQ content — For professionals**

| Q | A |
|---|---|
| `How do I join as a professional?` | `Tap List your business, choose your account type, and set up your storefront. You can be live the same day.` |
| `Do you take commission?` | `No. You keep 100% of what you earn. Your monthly plan is the only fee.` |
| `How do I get more enquiries?` | `Complete your storefront, collect verified reviews, and keep your details current. Better reviews lift your search ranking.` |
| `What is the Pioneer Programme?` | `The first 180 professionals to join get three months free — full tools, no charge until month 3. Places are limited to three per category and close on 7 January 2027.` |

**FAQ content — Payments & plans**

| Q | A |
|---|---|
| `What does it cost?` | `A one-time TTD $200 registration fee (TTD $100 for students), then a plan from TTD $200/month. First three months are 50% off.` |
| `What's the Registered rate?` | `Registered Businesses pay their plan plus TTD $100/month, permanently. Sole traders pay the plan alone for six months, then plus TTD $150/month.` |
| `How do I pay?` | `Card payment and local options including WiPay. You set this up when your plan starts.` |
| `Can I cancel?` | `Any time, from your workspace. Your plan runs to the end of the current billing period.` |

**FAQ content — Trust & safety**

| Q | A |
|---|---|
| `How are professionals verified?` | `We confirm identity and, where applicable, insurance. Verified professionals carry a green badge.` |
| `How do I report a problem?` | `Message us on WhatsApp or use Report a concern. We review every report against our policies.` |
| `What happens to a disputed review?` | `We contact the reviewer for substantiation. The review either stands or is removed — we don't quietly delete genuine feedback.` |

### 11.4 Support `/support`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Contact support | TradeLynq` | |
| Meta description | `Get help from the TradeLynq team. WhatsApp is fastest. We're a small team — here's when to expect a reply.` | |
| H1 | `We're here to help` | |
| WhatsApp card heading | `Chat on WhatsApp` | primary card. |
| WhatsApp card body | `The fastest way to reach us. Tap to start a conversation.` | |
| WhatsApp card CTA | `Chat on WhatsApp` | |
| Feedback card heading | `Send feedback` | |
| Feedback card body | `Found a bug or have an idea? Tell us.` | → `/feedback`. |
| Email row | `Email: support@tradelynq.tech` | |
| Hours honesty | `We're a small, part-time team. We usually reply within one business day, and faster on WhatsApp.` | hours honesty. |

### 11.5 Feedback `/feedback`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Send feedback | TradeLynq` | |
| H1 | `Tell us what you think` | |
| Sub | `Bugs, ideas, or anything else — we read every message.` | |
| Field 1 label | `Your name (optional)` | |
| Field 1 placeholder | `Maria Gonzalez` | |
| Field 2 label | `Email (optional)` | |
| Field 2 placeholder | `you@example.com` | so we can reply. |
| Field 3 label | `What's on your mind?` | |
| Field 3 placeholder | `Describe the bug or idea in as much detail as you like.` | |
| Field 3 error | `Add a message so we know how to help.` | INVALID_INPUT. |
| Submit | `Send feedback` | → `Sending…`. |
| Success (M13) | heading `Thanks for the feedback` · body `We've got it. If you left an email, we may follow up.` | |
| Error | `Couldn't send that just now. Try again, or message us on WhatsApp.` | |

---

## 12. Merch store `/merch` and `/bundles` (§3.11)

*`/store` 301s to `/merch`. Merch is demoted out of primary nav; reached via footer and workspace.*

### 12.1 Merch head + grid

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Merch store | TradeLynq` | |
| Meta description | `Branded TradeLynq gear and professional branding kits — polos, caps, business cards, and more. Order and pay locally.` | |
| H1 | `Merch & branding` | |
| Sub | `Look the part. Branded gear and kits for TradeLynq professionals.` | |
| Product card — price | `TTD $X,XXX` | mono; on `--card-subtle`. |
| Empty catalogue | EmptyState heading `Nothing in the store right now` · body `New gear is on the way. Check back soon, or ask us what's coming.` · action `Chat on WhatsApp` | |

### 12.2 StoreOrderButton modal

| Element | Copy | Notes |
|---|---|---|
| Title | `Order {product name}` | |
| Apparel — size label | `Size` | select; size/colour for apparel. |
| Apparel — colour label | `Colour` | |
| Cards — notes label | `What should we print?` | notes for cards. |
| Photography — date label | `Preferred date` | date/location for photography. |
| Photography — location label | `Location` | |
| Quantity label | `Quantity` | mono. |
| Contact — name | `Your name` | placeholder `Maria Gonzalez`. |
| Contact — WhatsApp | `WhatsApp number` | placeholder `868 000 0000`. |
| Payment method label | `How would you like to pay?` | |
| Payment options | `Bank transfer` · `WiPay link` · `Cash on delivery` | cash only under TTD $500. |
| Payment note (`text-xs`) | `You'll be billed after we confirm your order. Cash on delivery is available for orders under TTD $500.` | |
| Submit | `Place order` | → `Placing order…`. |
| Validation error (qty) | `Choose a quantity of at least 1.` | INVALID_INPUT. |
| Success — heading (M13) | `Order received` | |
| Success — body | `Your order reference is {ref}. We'll confirm details and payment on WhatsApp shortly.` | order reference + WA follow-up. |
| Success — CTA | `Follow up on WhatsApp` | |
| Server error | `Couldn't place that order. Try again, or message us on WhatsApp.` | order validated server-side against catalogue. |

### 12.3 Bundles `/bundles`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Launch Bundle & branding kits | TradeLynq` | |
| H1 | `Launch bundles` | |
| Sub | `Everything you need to start, in one package.` | |
| Launch Bundle title | `Business Launch Bundle` | |
| Launch Bundle body | `Done-for-you registration, a branding kit, and a Growth-tier period — the full launch.` | |
| Bundle CTA | `Order this bundle` | same order modal. |

---

## 13. Legal `/legal/*` (§3.12)

| Element | Copy | Notes |
|---|---|---|
| Privacy `<title>` | `Privacy policy | TradeLynq` | |
| Terms `<title>` | `Terms of service | TradeLynq` | |
| EULA `<title>` | `User agreement | TradeLynq` | the once-404 page — permanent regression test. |
| Reviews `<title>` | `Reviews policy | TradeLynq` | |
| Version line (top, mono) | `Version {x.y} · Effective {DD Month YYYY}` | |
| TOC heading | `On this page` | sticky, scrollspy. |
| Back-to-top | `Back to top` | |
| Print note (`text-xs`) | `Last updated {date}. Printable version available from your browser.` | print stylesheet. |
| In-modal variant title | `{Document name}` | acceptance modal opens same content in scrollable dialog. |

---

## 14. Public token pages (§3.13)

*Minimal document chrome, no navbar, no auth. TradeLynq footer line only. Rendered via InvoiceDocument/QuoteDocument. Responses idempotent (double-tap safe).*

### 14.1 Quote `/q/[token]`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Quote from {professional} | TradeLynq` | |
| Document heading | `Quote` | |
| Meta (label) | `Quote #{number}` | mono. |
| Valid-until line | `Valid until {date}` | |
| Totals label | `Total` | mono money column. |
| Action — accept (primary) | `Accept quote` | opens ConfirmDialog. |
| Accept confirm — title | `Accept this quote?` | ConfirmDialog. |
| Accept confirm — consequence | `{professional} will be notified and will send you an invoice for this amount.` | |
| Accept confirm — verb button | `Accept quote` | not "OK". |
| Accept success (M13) | `Quote accepted. {professional} will send your invoice shortly.` | |
| Action — decline | `Decline` | |
| Decline — reason label | `Reason (optional)` | |
| Decline — reason placeholder | `Let them know why (optional)` | |
| Decline — verb button | `Decline quote` | |
| Decline success | `Quote declined. You can still reach {professional} on WhatsApp if things change.` | |
| Action — discuss | `Discuss on WhatsApp` | secondary. |
| Footer line | `Sent via TradeLynq` | tier-dependent branding. |

### 14.2 Invoice `/i/[token]` and `/invoice/[token]`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Invoice from {professional} | TradeLynq` | |
| Document heading | `Invoice` | |
| Meta (label) | `Invoice #{number}` | mono. |
| Due line | `Due {date}` | overdue → red. |
| Totals label | `Amount due` | mono. |
| Action — acknowledge | `Acknowledge invoice` | |
| Acknowledge success (M13) | `Invoice acknowledged. Payment details are below.` | |
| Payment instructions heading | `How to pay` | payment-instructions block. |
| Action — download | `Download PDF` | |
| Footer line | `Sent via TradeLynq` | |

### 14.3 Client portal `/portal/[token]`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Your documents from {professional} | TradeLynq` | |
| Heading | `Your documents` | |
| Sub | `Quotes and invoices from {professional}.` | |
| List item — quote | `Quote #{number} · {status}` | status colour per law. |
| List item — invoice | `Invoice #{number} · {status}` | |
| Empty | EmptyState heading `No documents yet` · body `When {professional} sends you a quote or invoice, it'll appear here.` | |

### 14.4 Token shared states — expired, invalid, already-responded

| State | Copy | Notes |
|---|---|---|
| Not found / invalid (heading) | `This link isn't valid` | replaces v1 emoji page. |
| Not found — body | `It may have expired or been replaced. Contact the professional for an up-to-date link.` | |
| Not found — CTA | `Chat on WhatsApp` | `whatsappLink('Hi, I need a new document link on TradeLynq.')`. |
| Not found — back | `Back to TradeLynq` | |
| Expired (banner, red) | `This quote expired on {date}. Contact {professional} for an updated one.` | shown above an expired quote. |
| Already accepted | Banner (emerald) `You accepted this quote on {date}. {professional} will send your invoice.` | idempotent; actions hidden. |
| Already declined | Banner (slate) `You declined this quote on {date}.` | actions hidden. |
| Already acknowledged (invoice) | Banner (emerald) `You acknowledged this invoice on {date}.` | |
| Double-tap guard toast | `Already recorded — no need to tap again.` | idempotent responses. |
| Response error | `Couldn't record your response. Refresh and try again, or message us on WhatsApp.` | |

---

## 15. Auth pages `(auth)/*` (§3.14)

*Single card (max-w-md) on the page background. Full flow keyboard-only; `?next=` preserved through OAuth. Error copy is human, never raw codes.*

### 15.1 Login `/login`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Log in | TradeLynq` | |
| Heading | `Welcome back` | |
| Sub (default) | `Enter your details to continue.` | |
| Sub (switching) | `Switch accounts and continue.` | `?switch=1`. |
| Next-path note | `You'll continue to your requested page after sign in.` | when `?next=` present. |
| Google button | `Continue with Google` | secondary + G mark; `Redirecting…` when loading. |
| Divider | `or sign in with email` | |
| Email label | `Email address` | placeholder `you@example.com`. |
| Email error | `Enter a valid email address` | zod. |
| Password label | `Password` | |
| Password error | `Password is required` | zod. |
| Forgot link | `Forgot password?` | → `/forgot-password`. |
| Submit | `Sign in` | → `Signing in…`. |
| Saved accounts heading | `Saved accounts` | |
| Saved accounts — forget all | `Forget all` | |
| Saved account — remove (a11y) | aria-label `Forget {email}` | |
| Sign-up prompt | `Don't have an account? Sign up free` | → `/signup`. |
| Error — invalid credentials | `Incorrect email or password. Please check and try again.` | maps `invalid_credentials`. |
| Error — no account | `No account found with that email address. Did you mean to sign up?` | `user_not_found`. |
| Error — rate limited | `Too many attempts. Please wait a few minutes before trying again.` | RATE_LIMITED. |
| Error — banned | `This account has been suspended. Please contact TradeLynq support.` | `user_banned`. |
| Error — generic | `Something went wrong. Please try again or message us on WhatsApp for help.` | fallback; appends WA link. |
| Email-not-confirmed — heading | `Please confirm your email first` | info banner. |
| Email-not-confirmed — body | `We sent a confirmation link to {email}. Check your inbox and spam folder.` | |
| Email-not-confirmed — resend | `Resend confirmation email` | → `Resending…`. |
| Resend confirmed | `Confirmation email resent.` | emerald. |
| Google error | `Google sign-in failed. Please try again.` | |

### 15.2 Signup `/signup`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Sign up | TradeLynq` | |
| Heading | `Create your account` | |
| Sub (customer) | `Join free. Browse, save, and hire in minutes.` | |
| Sub (professional) | `TTD $200 registration fee. Save 50% for your first 3 months.` | when `?role=worker|business`. *(See flag — Pioneer offer supersedes 50% for the launch cohort; align this line with the Pioneer banner.)* |
| Role note | `You're signing up as a {role}. You can change this on the next step.` | |
| Next-path note | `After sign-up, we'll continue to your requested page.` | |
| Google button | `Continue with Google` | |
| Divider | `or sign up with email` | |
| Full name label | `Full name` | placeholder `Maria Gonzalez`. |
| Full name error | `Enter your full name` | zod min 2. |
| Email label | `Email address` | placeholder `you@example.com`. |
| Email error | `Enter a valid email address` | |
| Password label | `Password` | placeholder `Min. 8 characters`. |
| Password error | `Password must be at least 8 characters` | |
| Confirm password label | `Confirm password` | |
| Confirm error | `Passwords do not match` | |
| Legal checkbox | `I have read and agree to the Terms of Service, Privacy Policy, User Agreement (EULA), and Reviews Policy.` | links each doc. |
| Legal error | `You must accept the legal documents to create an account.` | LEGAL_ACCEPTANCE_REQUIRED. |
| Google without legal | `Please accept the legal documents before continuing.` | |
| Submit | `Create account` | → `Creating account…`. |
| Sign-in prompt | `Already have an account? Sign in` | |
| Error — already exists | `An account with this email already exists. Try signing in instead.` | |
| Error — weak password | `Password is too weak. Use at least 8 characters with a mix of letters and numbers.` | |
| Error — rate limited | `Too many sign-up attempts. Please wait a few minutes and try again.` | |
| Error — signups paused | `Sign-ups are temporarily paused. Please try again shortly or contact us on WhatsApp.` | |
| Error — invalid email | `That email address appears to be invalid. Please double-check it.` | |
| Error — generic | `Something went wrong creating your account. Please try again or contact us on WhatsApp.` | appends WA link. |
| Confirmation-sent — heading | `Check your inbox` | |
| Confirmation-sent — body | `We sent a confirmation link to {email}.` | |
| Confirmation-sent — hint | `Click the link in that email to activate your TradeLynq account. If you don't see it, check spam or promotions.` | |
| Confirmation-sent — resend | `Resend confirmation email` | |
| Confirmation-sent — resent | `Confirmation email resent` | |
| Confirmation-sent — go to sign in | `Go to sign in` | |

### 15.3 Forgot password `/forgot-password`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Reset your password | TradeLynq` | |
| Heading | `Reset your password` | |
| Sub | `Enter your email and we'll send you a reset link.` | |
| Email label | `Email address` | placeholder `you@example.com`. |
| Email error | `Enter a valid email address` | |
| Submit | `Send reset link` | → `Sending…`. |
| Success — heading | `Check your email` | |
| Success — body | `We sent a password reset link to your email address.` | |
| Success — help | `Still having trouble? Message us on WhatsApp` | |
| Success — back | `Back to sign in` | |
| Error | `Could not send reset email. Please try again or contact us on WhatsApp.` | |
| Sign-in prompt | `Remembered it? Sign in` | |

### 15.4 Reset password `/reset-password`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Set a new password | TradeLynq` | |
| Processing state | `Processing your reset link…` | while awaiting PASSWORD_RECOVERY. |
| Processing fallback | `If nothing happens, request a new link.` | → `/forgot-password`. |
| Heading | `Set a new password` | |
| Sub | `Use at least 8 characters so your account stays secure.` | |
| New password label | `New password` | placeholder `Min. 8 characters`. |
| New password error | `Password must be at least 8 characters` | |
| Confirm label | `Confirm password` | |
| Confirm error | `Passwords don't match` | |
| Submit | `Update password` | → `Updating…`. |
| Error | `Couldn't update your password. Request a new reset link and try again.` | replace raw `error.message` — see flag. |

### 15.5 Role selection `/auth/select-role`

| Element | Copy | Notes |
|---|---|---|
| `<title>` | `Choose your account type | TradeLynq` | |
| Heading | `How will you use TradeLynq?` | |
| Sub | `You can change this within 72 hours.` | grace-period note. |
| Card 1 — title | `I'm a customer` | |
| Card 1 — body | `Search and hire professionals. Free, forever.` | |
| Card 2 — title | `I'm a professional` | |
| Card 2 — body | `List my services and receive enquiries.` | reveals subtype cards (account-types Phase B). |
| Subtype 1 | `Student Entrepreneur` — `16–26, starting out.` | |
| Subtype 2 | `Small Business` — `Sole trader or informal business.` | |
| Subtype 3 | `Registered Business` — `A legally registered company.` | |
| Continue | `Continue` | routes per `ROLE_HOME`. |
| Change-later note (`text-xs`) | `Not sure? Pick what fits best now — you can change it within 72 hours.` | |

---

## 16. Global 404 / error chrome

| Element | Copy | Notes |
|---|---|---|
| 404 `<title>` | `Page not found | TradeLynq` | |
| 404 heading | `We can't find that page` | no emoji (v1 emoji removed). |
| 404 body | `The link may be broken or the page may have moved. Try searching for what you need.` | |
| 404 primary | `Browse professionals` | → `/search`. |
| 404 secondary | `Back to TradeLynq` | → `/`. |
| 500 heading | `Something went wrong on our end` | |
| 500 body | `We've been notified and we're looking into it. Try again in a moment.` | |
| 500 primary | `Try again` | reload. |
| 500 support | `Still stuck? Message us on WhatsApp.` | |
| Offline banner | `You're offline. Some things may not work until you reconnect.` | Banner info variant. |

---

## 17. Toast catalogue (public surfaces, consolidated)

| Trigger | Copy | Variant | Notes |
|---|---|---|---|
| Save professional (on) | `Saved to your list.` | success | action `View saved`. |
| Save professional (off) | `Removed from your list.` | info | |
| Save while signed-out | *(route to login)* | — | UNAUTHENTICATED. |
| Copy link | `Link copied.` | success | |
| Reveal contact success | `Contact details unlocked.` | success | |
| Enquiry sent | `Enquiry sent.` | success | M13 in modal; toast is the fallback. |
| Filters cleared | `Filters cleared.` | info | |
| Report submitted | `Thanks — we'll review this.` | success | |
| Feedback sent | `Feedback sent. Thank you.` | success | |
| Order placed | `Order received — check WhatsApp for next steps.` | success | |
| Generic network error | `Something went wrong. Try again.` | error | 8s; errors persist longer than success. |
| Rate limited | `Too many requests. Wait a moment and try again.` | error | RATE_LIMITED. |

---

## 18. Error taxonomy → UI copy map (from [09 §9.1](../09-BACKEND-PLATFORM.md))

*One dictionary; the same `code` reads identically on web and both mobile apps. Copy authors map from `code`, never from raw DB/HTTP text.*

| Code | HTTP | UI copy (public) | Recovery action |
|---|---|---|---|
| `UNAUTHENTICATED` | 401 | `Sign in to continue.` | Route to `/login?next={current}`; after login, resume the action. |
| `FORBIDDEN_ROLE` | 403 | `This area is for {required role} accounts.` | Link to the correct home; no dead end. |
| `TIER_UPGRADE_REQUIRED` | 403 | `This feature is on a higher plan.` | `See plans` → `/pricing` (`upgrade` button variant, amber). |
| `LEGAL_ACCEPTANCE_REQUIRED` | 403 | `Please accept our Terms and Privacy Policy to continue.` | Inline LegalAcceptanceModal — `Accept & continue`. |
| `KYC_REQUIRED` | 403 | `Verify your identity to keep contacting professionals.` | Connection-gate Sheet (§5.10) — `Verify my identity`. |
| `INVALID_INPUT` | 422 | *(field-level message — see each form above)* | Focus the first invalid field; message below it with icon. |
| `NOT_FOUND` | 404 | `We can't find that.` | Context back-link (search / home). |
| `CONFLICT_STATE` | 409 | `That's already been done.` e.g. `This quote has already been {state}.` | Show current state; hide the action (idempotent). |
| `DUPLICATE` | 409 | `You've already done this.` e.g. `You've already sent an enquiry to {name}.` | Point to the existing item. |
| `RATE_LIMITED` | 429 | `Too many attempts. Wait a moment and try again.` | Disable action; show retry-after where known. |
| `INSUFFICIENT_CREDITS` | 403 | `You're out of tool credits.` | `Top up credits` (workspace) — not shown on public pages. |
| `PAYMENT_REQUIRED` | 402 | `Payment is needed to continue.` | Route to billing (workspace). |
| `INTERNAL` | 500 | `Something went wrong on our end. Try again in a moment.` | `Try again` + `Message us on WhatsApp`. Never expose raw errors. |

Rules: every 4xx renders an **actionable** message (the response carries what the client needs). No raw DB errors reach the customer. The WhatsApp support link accompanies every `INTERNAL` and every generic failure.

---

## 19. Placeholder inventory (every public input, consolidated)

| Input | Placeholder |
|---|---|
| Landing / nav search | `Search a service or professional — “plumber in San Fernando”` |
| Search category combobox | `Any category` |
| Search area combobox | `Anywhere in T&T` |
| FAQ search | `Search help articles` |
| Enquiry description | `Describe the job — what, where, and any timing. e.g. “Fix a leaking kitchen tap in Diego Martin, this week.”` |
| Enquiry preferred date | `Any date` |
| Report reason | `What's the problem? (optional)` |
| Feedback name | `Maria Gonzalez` |
| Feedback email | `you@example.com` |
| Feedback message | `Describe the bug or idea in as much detail as you like.` |
| Merch order name | `Maria Gonzalez` |
| Merch WhatsApp | `868 000 0000` |
| Quote decline reason | `Let them know why (optional)` |
| Auth email (all) | `you@example.com` |
| Signup full name | `Maria Gonzalez` |
| Signup / reset password | `Min. 8 characters` |
| Confirm password | *(masked; no visible placeholder text — use dots)* |

---

## 20. Coverage note & cross-references

This deck covers every route in [03 Public Website](../03-SITE-PUBLIC.md) §§3.1–3.14. Component anatomy (which slot each string fills) is in [02 Design System §2.5](../02-DESIGN-SYSTEM.md). Conversion-flow copy that spans surfaces (enquiry → quote → job lifecycle) is authored here for the public trigger and continues in [08 Flows](../08-FLOWS.md). Pricing numbers are illustrative in this deck and must render from `lib/constants/pricing.ts` at build (a price change is a one-file change; this deck's numbers follow it). Motion IDs (M5, M6, M7, M12, M13, M15, M16) reference the [§2.4 catalogue](../02-DESIGN-SYSTEM.md).

---

*Detail layer file. Chapter source: [03-SITE-PUBLIC.md](../03-SITE-PUBLIC.md). Canon: `scratchpad/canon.md`.*
