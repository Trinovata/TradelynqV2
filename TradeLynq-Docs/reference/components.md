# TradeLynq — Component Library

Complete reference for every component in the TradeLynq design system. Components are organised by directory. Last updated March 2026.

---

## UI Primitives — `components/ui/`

These are the lowest-level design-system building blocks. All are built with Radix UI primitives and styled with Tailwind CSS + CVA.

### Button

File: `components/ui/Button.tsx`

Built with CVA (`class-variance-authority`) and supports `asChild` via Radix `Slot` for polymorphic rendering.

**Variants:**

| Variant | Description |
|---------|-------------|
| `default` / `primary` | Solid brand-cyan background, white text. Primary call-to-action. |
| `secondary` | Light cyan background with a cyan border. Secondary actions. |
| `outline` | White background, slate border. Tertiary or neutral actions. |
| `ghost` | No background, slate text; slate background on hover. Subtle inline actions. |
| `link` | Cyan text with underline on hover. Text-link style. |
| `destructive` / `danger` | Red background. Irreversible or destructive actions. |
| `amber` | Brand-amber background, slate text. Promotional or highlighted actions. |
| `shimmer` | Brand-cyan with an animated shimmer overlay. Hero CTAs. |
| `amber-outline` | Transparent with amber border and text. Soft amber emphasis. |

**Sizes:**

| Size | Height | Use case |
|------|--------|----------|
| `sm` | 32px | Compact contexts, table rows, filter pills |
| `default` / `md` | 40px | Standard body-level buttons |
| `lg` | 48px | Hero sections, prominent CTAs |
| `icon` | 40×40px | Icon-only buttons |

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `variant` | `ButtonVariant` | Visual style (see above) |
| `size` | `'sm' \| 'md' \| 'lg' \| 'icon'` | Button size |
| `loading` | `boolean` | Shows a spinning indicator; disables the button |
| `asChild` | `boolean` | Renders as a child element (e.g. `<Link>`) via Radix Slot |
| `type` | `'button' \| 'submit' \| 'reset'` | Defaults to `'button'` to prevent accidental form submission |

When `loading` is `true`, a `<span>` spinner is prepended to the children and the button is visually disabled.

---

### Input

File: `components/ui/Input.tsx`

Styled text input with optional `label`, `error`, and `hint` slots.

- Focus ring uses `brand-cyan`.
- Error state applies a red border and renders the error message below the field.
- Forwards all native `<input>` props via `forwardRef`.

---

### Textarea

File: `components/ui/Textarea.tsx`

Multiline input with optional `label`, `error`, `maxLength` counter, and `hint` slots. Shares the same focus and error styling as `Input`.

---

### Select

File: `components/ui/Select.tsx`

Styled native `<select>` element with `label`, `error`, and `options` array prop (`{ value, label }`). Forwards all native `<select>` props.

---

### Avatar

File: `components/ui/Avatar.tsx`

Circular profile image with text fallback.

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `src` | `string \| null` | Image URL |
| `alt` | `string` | Alt text |
| `fallback` | `string` | Text to derive initials from when no image is available |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | Avatar dimensions |
| `priority` | `boolean` | Passed to `next/image` — use for above-the-fold avatars |

Falls back to a brand-cyan circle with the first initial of `fallback`.

---

### Badge

File: `components/ui/Badge.tsx`

Small inline label, typically used for category names, listing tier, and status indicators.

**Variants:** `default`, `sponsored`, `priority`, `standard`. A `categoryColor` prop accepts a hex colour string from the `categories` table to apply a dynamic background.

---

### Card

File: `components/ui/card.tsx`

Radix-based card primitives re-exported with TradeLynq styling: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.

---

### Tabs

File: `components/ui/tabs.tsx`

Radix `Tabs` primitives with brand-cyan active indicator. Exports: `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`.

---

### Sheet

File: `components/ui/sheet.tsx`

Radix `Dialog` configured as a slide-in sheet. Used for mobile navigation and the social share panel. Exports: `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetClose`.

---

### Separator

File: `components/ui/separator.tsx`

Radix `Separator` with `horizontal` (default) and `vertical` orientations.

---

### Command

File: `components/ui/command.tsx`

Radix `cmdk` command palette primitives. Used for type-ahead search within admin interfaces.

---

### Tooltip

File: `components/ui/tooltip.tsx`

Radix `Tooltip` primitives. Exports: `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`.

---

### Skeleton

File: `components/ui/skeleton.tsx`

Pulse-animated placeholder element for loading states. Props: `className`. Used within `WorkerCardSkeleton` and other loading fallbacks.

---

### Spinner

File: `components/ui/Spinner.tsx`

Standalone rotating spinner. Used as a standalone loading indicator in page-level loading states. Also embedded in the `Button` component when `loading` is `true`.

---

### StarRating

File: `components/ui/StarRating.tsx`

Two exports:

- **`StarRatingDisplay`** — read-only star display. Props: `rating` (number, 0–5), `size` (`'sm' \| 'md' \| 'lg'`). Renders filled, half, and empty star icons.
- **`StarRating`** — interactive rating picker. Props: `value`, `onChange`, `disabled`. Used in `ReviewModal`.

---

### Modal

File: `components/ui/Modal.tsx`

Radix `Dialog` wrapper with standard header, title, description, and content layout. Props: `open`, `onOpenChange`, `title`, `description`, `children`. Used as the base for `EnquiryModal`, `ReviewModal`, and other feature dialogs.

---

### Toast

File: `components/ui/Toast.tsx`

Toast notification system. Exports a `useToast()` hook that returns a `toast()` function.

`toast()` signature:

```ts
toast({
  variant: 'success' | 'error' | 'info' | 'warning',
  title: string,
  description?: string,
})
```

Toasts are rendered by a `Toaster` provider that must be mounted in the root layout.

---

### HardLink

File: `components/ui/HardLink.tsx`

A thin wrapper around `<a>` (not Next.js `<Link>`) for cases where a full-page navigation is required. Useful for cross-origin links and links that must bypass the Next.js client router.

---

## Magic UI — `components/ui/magicui/`

Animated and visual-effect components layered on top of the base design system.

### MagicCard

File: `components/ui/magicui/magic-card.tsx`

Card wrapper that renders a radial gradient glow following the user's cursor. Used as the outer container for `WorkerCard`. Props: `className`, `children`, `gradientColor` (defaults to a brand-cyan tint).

### ShimmerButton

File: `components/ui/magicui/shimmer-button.tsx`

Button with an animated shimmer sweep across its surface. Used for primary hero CTAs on marketing pages.

### AnimatedGradientText

File: `components/ui/magicui/animated-gradient-text.tsx`

Inline text with a continuously cycling gradient colour animation. Used for badge/pill labels on the landing page.

### NumberTicker

File: `components/ui/magicui/number-ticker.tsx`

Animates a number counting up from 0 to a target value when it enters the viewport. Props: `value` (number), `duration`, `delay`. Used in stat sections on marketing pages.

### Particles

File: `components/ui/magicui/particles.tsx`

Canvas-based floating particle effect. Props: `quantity`, `color`, `className`. Used on the auth pages via `AuthParticles`.

### BorderBeam

File: `components/ui/magicui/border-beam.tsx`

Animated rotating beam effect along the border of a container. Props: `size`, `duration`, `colorFrom`, `colorTo`. Used on featured cards and hero sections.

### DotPattern

File: `components/ui/magicui/dot-pattern.tsx`

SVG-based background dot grid. Props: `width`, `height`, `cx`, `cy`, `cr`, `className`. Used as a background texture on section blocks.

### TextReveal

File: `components/ui/magicui/text-reveal.tsx`

Text that reveals word-by-word as the user scrolls. Implemented with `framer-motion` scroll-linked opacity. Props: `text`, `className`.

### AnimatedSection

File: `components/ui/magicui/animated-section.tsx`

Scroll-triggered entrance animation wrapper. Wraps any block content with `framer-motion` fade-in-up on intersection. Props: `children`, `delay`, `className`.

---

## Shared Components — `components/shared/`

Cross-cutting components used across multiple pages and roles.

### SearchBar

File: `components/shared/SearchBar.tsx`

The primary search input used on the landing page, search results page, and as a compact variant in the navigation.

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `defaultQuery` | `string` | `''` | Pre-filled search query |
| `defaultArea` | `string` | `''` | Pre-selected area filter |
| `defaultAvailability` | `string` | `''` | Pre-selected availability filter |
| `defaultRating` | `string` | `''` | Pre-selected minimum rating |
| `quickPickCategories` | `CategorySuggestion[]` | `[]` | Shown when input has fewer than 2 chars |
| `quickPickWorkers` | `WorkerSuggestion[]` | `[]` | Shown when input has fewer than 2 chars |
| `autoSearchOnFilterChange` | `boolean` | `false` | When `true`, filter changes immediately trigger navigation |
| `size` | `'default' \| 'compact'` | `'default'` | Visual density |

**Behaviour:**

- Uses a `useReducer` for state management (`SearchState` / `SearchAction`).
- Location suggestions resolve synchronously from `TRINIDAD_AREA_GROUPS` constants — no DB call.
- Category and worker suggestions are debounced (120ms) and fetched via `searchCategories()` and `searchWorkers()` server actions.
- Stale requests are discarded using a `suggestionRequestSeq` ref.
- Dropdown sections: Professionals, Services, Areas.
- Full keyboard navigation: ArrowUp, ArrowDown, Enter (select), Escape (close).
- ARIA roles: `combobox` on the input, `listbox` on the dropdown, `option` on each item, `aria-activedescendant` tracks keyboard selection.
- Fires `trackSearch()` on submit and `trackSuggestionClick()` on suggestion selection.

---

### WorkerCard

File: `components/shared/WorkerCard.tsx`

Summary card for a professional, used in search results, the homepage feed, and recommendation sections. Memoised with `React.memo` to prevent re-renders in long lists.

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `worker` | `WorkerSearchResult` | Full worker record including rating, review count, service areas |
| `staggerClass` | `string` | Optional CSS class for staggered entrance animation |
| `source` | `'search' \| 'homepage' \| 'category' \| 'recommendation'` | Appended to the profile link as `?src=` for analytics |
| `position` | `number` | Position in the list, appended as `?pos=` for analytics |
| `priority` | `boolean` | Passed to `next/image` for the avatar — use for above-the-fold cards |

**Displayed information:**

- Avatar with identity-verified shield badge (`ShieldCheck`) when `verification_status` is `id_verified` or `fully_verified`.
- Business name, owner name, category badge (with dynamic `categoryColor`), tier badge (Featured / Priority).
- Tagline (preferred) or truncated bio snippet.
- Trust signals row: years of experience, availability label, first 2 service areas (+N more).
- Star rating — shown with numerical value if ≥ 3 approved reviews; shown without numeric if 1–2 reviews; "New on TradeLynq" if no reviews.
- Featured testimonial snippet (truncated to 120 chars) in a subtle quote block.
- CTAs: "Ask for quote" (links to profile with `?quote=1`), WhatsApp Chat button (shown only when `contact_whatsapp` is present), "View profile" chevron link.
- Recommendation banner ("Recommended" with `Sparkles` icon) when `worker.is_recommendation` is true.
- Featured banner (amber gradient) when `plan_name === 'sponsored'`.

Also exports **`WorkerCardSkeleton`** — a pulse-animated skeleton matching the card dimensions. Used in loading fallbacks.

---

### ReviewCard

File: `components/shared/ReviewCard.tsx`

Displays a single approved or featured review.

**Props:** `review: Review`

Displays: reviewer avatar (image or initial fallback), anonymised reviewer name via `formatReviewerName()`, formatted date (T&T locale), star rating via `StarRatingDisplay`, testimonial text. A "Featured" badge is shown when `review.status === 'featured'`.

---

### EnquiryModal

File: `components/shared/EnquiryModal.tsx`

Quote request form shown as a `Modal` overlay. Handles the full enquiry submission flow including authentication redirects and legal acceptance interception.

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Controls modal visibility |
| `onOpenChange` | `(open: boolean) => void` | Open/close handler |
| `worker` | `Pick<WorkerProfile, 'id' \| 'business_name' \| 'trade_category'>` | Target professional |

**Form fields:** job description (min 20, max 500 chars), preferred date (optional date picker), contact preference (WhatsApp / call / email). Validated with `react-hook-form` + zod.

**Submission flow:**

1. `POST /api/enquiries/create` with `worker_id` and form data.
2. On `401` → redirect to `/login?next=` with the current URL including `?quote=1`.
3. On `403 LEGAL_ACCEPTANCE_REQUIRED` → pause submission, open `LegalAcceptanceModal`, re-attempt after acceptance.
4. On `403 KYC_REQUIRED` → toast + redirect to `/settings/verify`.
5. On success → success confirmation screen + `trackEnquirySubmitted()` analytics event.

---

### ReviewModal

File: `components/shared/ReviewModal.tsx`

Review submission form for homeowners after a job is completed.

**Props:** `enquiryId: string`, `workerId: string`, `isOpen: boolean`, `onClose: () => void`

Contains an interactive `StarRating` picker and a testimonial textarea. Submits to `/api/reviews/create`. On success, shows a confirmation message and calls `onClose`.

---

### FileUpload

File: `components/shared/FileUpload.tsx`

Drag-and-drop file upload input for documents and images.

**Props:** `onUpload(file: File): void`, `accept: string` (MIME type filter), `maxSize: number` (bytes), `label?: string`, `hint?: string`

Validates file type against `accept` and file size against `maxSize` before calling `onUpload`. Shows a preview thumbnail for image uploads. Used for profile photo upload, portfolio photos, and KYC document upload.

---

### AddressAutocomplete

File: `components/shared/AddressAutocomplete.tsx`

Google Maps Places API autocomplete for T&T addresses and area names.

**Props:** `value: string`, `onChange(value: string): void`, `placeholder?: string`, `className?: string`

Restricts suggestions to Trinidad and Tobago. Used in worker onboarding Step 1 for service area selection and in profile editing.

---

### StepIndicator

File: `components/shared/StepIndicator.tsx`

Horizontal multi-step progress indicator for multi-page forms.

**Props:** `steps: string[]` (step labels), `current: number` (0-indexed active step)

Renders numbered circles connected by lines. Completed steps show a filled circle, the current step uses brand-cyan, and future steps are grey.

---

### ShareButton

File: `components/shared/ShareButton.tsx`

Social sharing trigger for worker profiles.

**Props:** `url: string`, `title: string`, `className?: string`

Opens a share sheet (Sheet on mobile, popover on desktop) with buttons for:

- WhatsApp — `https://wa.me/?text={encoded url}`
- Facebook — `https://www.facebook.com/sharer/sharer.php?u={url}`
- Twitter / X — `https://twitter.com/intent/tweet?url={url}&text={title}`
- LinkedIn — `https://www.linkedin.com/sharing/share-offsite/?url={url}`
- Copy link — uses `navigator.clipboard.writeText()` with a "Copied!" confirmation toast.

---

### LegalAcceptanceModal

File: `components/shared/LegalAcceptanceModal.tsx`

Intercept modal that presents outstanding legal documents for acceptance before a protected action proceeds.

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Controls modal visibility |
| `onOpenChange` | `(open: boolean) => void` | Open/close handler |
| `missingDocuments` | `LegalDocumentType[]` | List of doc types the user has not yet accepted |
| `actionLabel` | `string` | CTA button label (e.g. "Accept and request quote") |
| `onAccepted` | `() => Promise<void>` | Async callback to run after acceptance is recorded |

Renders a summary of each missing document with links to full legal pages. On acceptance, calls `POST /api/legal/accept` then invokes `onAccepted`.

---

### EmptyState

File: `components/shared/EmptyState.tsx`

Placeholder shown when a list or search returns no results.

**Props:** `title: string`, `description: string`, `action?: { label: string; href: string }`

Renders a centred illustration, heading, body text, and an optional CTA button.

---

### ConfirmDialog

File: `components/shared/ConfirmDialog.tsx`

Confirmation modal for destructive or irreversible actions.

**Props:** `title: string`, `description: string`, `onConfirm: () => void | Promise<void>`, `onCancel: () => void`, `confirmLabel?: string`, `cancelLabel?: string`, `variant?: 'destructive' \| 'default'`

Uses `Modal` internally. The confirm button uses the `destructive` variant when `variant === 'destructive'`.

---

### RoleSwitcher

File: `components/shared/RoleSwitcher.tsx`

Settings-page component allowing users to change their role within the grace period.

Displays the current role, remaining time in the grace window, and a form to select a new role. Enforces the 72-hour and 2-change lifetime limits via the API.

---

### SaveButton

File: `components/shared/SaveButton.tsx`

Heart/bookmark toggle for saving and unsaving worker profiles.

**Props:** `workerId: string`, `initialSaved: boolean`

Calls `POST /api/workers/save` or `DELETE /api/workers/save` on toggle. Shows an optimistic UI update immediately.

---

## Worker Onboarding Components — `components/worker/onboarding/`

Five-step onboarding form components used in `/onboarding`.

### StepBusiness

File: `components/worker/onboarding/StepBusiness.tsx`

Step 1: Business name, owner name, category (loaded from `categories` table via dropdown), service areas (multi-select using `AddressAutocomplete`). All fields validated with zod.

### StepAbout

File: `components/worker/onboarding/StepAbout.tsx`

Step 2: Bio textarea, years of experience, availability select, profile photo upload via `FileUpload`. Photo is uploaded to the `worker-assets` Supabase Storage bucket.

### StepServices

File: `components/worker/onboarding/StepServices.tsx`

Step 3: Dynamic list of service items. Each item has a service name and optional price. Add/remove rows via `useFieldArray` (react-hook-form).

### StepReviews

File: `components/worker/onboarding/StepReviews.tsx`

Step 4: Seeded review collection. Each entry has reviewer name, star rating, and testimonial text. Saved with `is_seeded = true`; requires admin verification before going live.

### StepPlan

File: `components/worker/onboarding/StepPlan.tsx`

Step 5: Tier selection (Presence / Growth / Pro). Each tier renders in a clickable card showing the full monthly price, the introductory price (50% off for 3 months via `introPrice()`), highlights list, and annual bonus if applicable. Styled with `TIER_RING` and `TIER_BADGE` colour maps.

**Props:** `saved?: TierName`, `onSubmit: (plan: TierName) => void`, `onBack: () => void`, `submitting: boolean`

---

## Business Components — `components/business/`

### DashboardTabs

File: `components/business/DashboardTabs.tsx`

URL-based tab navigation bar for the business dashboard. Tabs: Overview (`/business/dashboard`), Jobs (`/business/dashboard/jobs`), Invoices (`/business/dashboard/invoices`).

Uses `usePathname()` to determine the active tab. Exact matching for the Overview tab; prefix matching for Jobs and Invoices. Active tab shows a brand-cyan bottom border.

---

### JobsShell

File: `components/business/JobsShell.tsx`

Full jobs management interface rendered in the Jobs tab.

- Status filter pills — clicking a pill filters the job list client-side.
- Job table with columns: customer name, service description, source, job value, status, created date, actions.
- Status transition buttons render based on valid transitions for each job's current state.
- Optimistic UI update on status change — the row updates immediately; a background `PATCH` confirms the change.
- "Add Job" button triggers `AddJobModal`.

---

### AddJobModal

File: `components/business/AddJobModal.tsx`

Radix `Dialog` for creating a new job record.

**Props:** `open: boolean`, `onClose: () => void`, `onJobCreated: (job: Job) => void`, `businessId: string`

**Form fields (validated with zod):** customer name (required), customer phone, customer email, customer address, service description (required), job value (TTD), source (platform / WhatsApp / phone / walk-in / referral / other), notes.

On success, calls `onJobCreated(job)` so the parent (`JobsShell`) can prepend the new job optimistically.

---

### InvoicesShell

File: `components/business/InvoicesShell.tsx`

Full invoice management interface rendered in the Invoices tab.

- Presence-tier users see a tier-gate message with an upgrade prompt; the invoice table is not rendered.
- Growth-tier users see a monthly cap banner showing remaining invoices (`30 - used this month`).
- Invoice table with columns: invoice number, linked job, total (TTD), VAT, status, due date, actions.
- Status transition buttons: mark as sent, mark as paid, mark as cancelled.
- "Create Invoice" button triggers `CreateInvoiceModal`.

---

### CreateInvoiceModal

File: `components/business/CreateInvoiceModal.tsx`

Modal for creating a new invoice.

- **Linked job selector** — dropdown of the business's jobs (optional).
- **Line items** — `useFieldArray` allows adding and removing rows. Each row: description, quantity, unit price. Row subtotals are computed live.
- **VAT preset** — radio buttons: 0% or 12.5%. VAT amount and grand total update reactively.
- **Due date** — date picker.
- Invoice number is generated server-side on creation.

---

### KPICards

File: `components/business/KPICards.tsx`

Renders a 2×3 grid of KPI metric cards for the Overview tab.

**Props:** `jobs: JobLike[]` (array of job records with `status`, `job_value`, `customer_name`, `service_description`, `created_at`)

Six metrics computed from `lib/utils/kpi.ts`:

| Card | Metric | Utility |
|------|--------|---------|
| This Month Revenue | Sum of `job_value` for jobs created this calendar month | `getMonthlyRevenue()` |
| Jobs This Month | Count of jobs created this calendar month | `getThisMonthJobs()` |
| Conversion Rate | `completed + invoiced` / `total jobs` | `getConversionRate()` |
| Avg Job Value | Mean `job_value` across all completed jobs | `getAverageJobValue()` |
| Repeat Client Rate | Clients with more than one job / total unique clients | `getRepeatClientRate()` |
| Best Service | Most frequently occurring `service_description` | `getBestService()` |

All monetary values are formatted with `formatTTD()`.

---

## Catalogue Components — `components/catalogue/`

### CatalogueShell

File: `components/catalogue/CatalogueShell.tsx`

Page-level shell for `/catalogue`. Manages category filter state, fetches the first page of posts on mount, and orchestrates infinite scroll. Renders `CategoryFilterBar` and `MasonryGrid`.

### MasonryGrid

File: `components/catalogue/MasonryGrid.tsx`

Responsive CSS columns masonry layout. Column count: 1 (mobile) → 2 (sm) → 3 (lg) → 4 (xl). Renders `CatalogueCard` for each post.

### CatalogueCard

File: `components/catalogue/CatalogueCard.tsx`

Single post card in the catalogue. Displays: post image (full-bleed), caption (truncated), category badge, view count. Click opens `PostModal`.

### CategoryFilterBar

File: `components/catalogue/CategoryFilterBar.tsx`

Horizontal scrollable row of pill buttons — one per category plus an "All" option. The active pill is highlighted with brand-cyan. Selection updates the parent shell's category filter state.

### PostModal

File: `components/catalogue/PostModal.tsx`

Lightbox for a single catalogue post. Displays the full-resolution image, caption, category, poster's business name (linked to their profile), and view count. Implemented as a Radix Dialog.

---

## Chatbot Components — `components/chatbot/`

### ChatbotLoader

File: `components/chatbot/ChatbotLoader.tsx`

Dynamic import wrapper that lazy-loads `ChatbotWidget` using Next.js `dynamic()` with `{ ssr: false }`. Prevents chatbot JS from being included in the server-rendered HTML. Mounted in the root layout outside dashboard route groups.

### ChatbotWidget

File: `components/chatbot/ChatbotWidget.tsx`

Top-level chatbot controller. Manages `isOpen` state and renders the floating trigger button and `ChatWindow` conditionally.

Hidden on: `/dashboard`, `/admin`, `/business/dashboard`, `/home`, `/onboarding` (matched via `usePathname()` prefix check).

Floating trigger: 48×48px circle anchored `fixed bottom-4 right-4 z-50`, displaying the brand "T" lettermark. Toggles `isOpen` on click.

### ChatWindow

File: `components/chatbot/ChatWindow.tsx`

The chat panel rendered when the widget is open. Fixed-size: 360px wide × 520px tall. Contains `MessageList` and `ChatInput`. Receives `onClose` prop to dismiss the panel.

### MessageList

File: `components/chatbot/MessageList.tsx`

Scrollable message thread inside `ChatWindow`. Maps over the session message array and renders `MessageBubble` for each message. Auto-scrolls to the bottom on new messages via a `useEffect` + `ref`.

### MessageBubble

File: `components/chatbot/MessageBubble.tsx`

A single chat message. Renders with different alignment and background for `user` vs `assistant` roles. Assistant messages may contain **action buttons** — structured tags in the response payload that render as inline `<button>` or `<Link>` elements, navigating the user to a relevant page.

### ChatInput

File: `components/chatbot/ChatInput.tsx`

Text input and send button at the bottom of `ChatWindow`. Disabled when the 20-message session limit has been reached (shows a "Session limit reached" message). Submits on Enter key or button click.

---

## Admin Components

These components live in `app/admin/` alongside their page files.

### AdminNav

File: `app/admin/AdminNav.tsx`

Sidebar navigation for all admin routes. Links: Dashboard, Workers, Businesses, Reviews, Subscriptions, KYC, Ads, Users, Audit, Diagnostics. Highlights the active link via `usePathname()`. Includes a logout button.

### UsersClient

File: `components/admin/UsersClient.tsx`

Interactive user management table. Props: `initialUsers: UserRow[]`.

- Client-side search by name or email.
- Filter dropdowns for role (`all | homeowner | worker | business | admin`) and status (`all | active | suspended | pending | deleted`).
- Inline role selector and status selector per row — changes call `PATCH /api/admin/users/[id]` immediately.
- Loading indicator (`updatingId` state) on the row being mutated.
- Links to associated worker profile (`/workers/[slug]`) and business profile (`/businesses/[slug]`) if present.

### WorkersClient

File: `app/admin/workers/WorkersClient.tsx`

Worker listing management table. Filter by listing status. Actions: activate, suspend, verify identity (marks `id_verified`). Links to public worker profile.

### BusinessesClient

File: `app/admin/businesses/BusinessesClient.tsx`

Business listing management table. Actions: approve (moves to `active`), suspend.

### ReviewsClient

File: `app/admin/reviews/ReviewsClient.tsx`

Review moderation queue. Tabs for Pending and All reviews. Per-review actions: approve, feature, reject. Low-rated reviews (≤ 2 stars) shown with a warning indicator.

### SubscriptionsClient

File: `app/admin/subscriptions/SubscriptionsClient.tsx`

Subscription management table. Columns: worker name, tier, status, trial end date, created date. Read-only (admin billing overrides not yet built in UI).

### KycReviewList

File: `app/admin/kyc/KycReviewList.tsx`

KYC submission queue. Each row shows: homeowner name, email, submission date, uploaded ID document thumbnail, selfie thumbnail. Actions: approve (marks account as KYC-verified), reject.

---

## Layout Components — `components/layout/`

### Navbar

File: `components/layout/Navbar.tsx`

Site-wide top navigation bar. Role-aware: link sets change based on the authenticated user's role.

- `getNavLinks()` returns the appropriate navigation links per role (homeowner / worker / business / admin / unauthenticated).
- `ProfileDropdown` shows the user's name, role label, a "My Dashboard" link (role-appropriate path via `getUserHomePath()`), and a logout option.
- Mobile menu: collapsible sheet triggered by a hamburger icon.

### Footer

File: `components/layout/Footer.tsx`

Site-wide footer. Contains: logo, tagline, navigation links (About, Pricing, For Professionals, For Customers, Legal), social links, WhatsApp support link, and copyright notice.

### WorkerProfileHeader

File: `components/layout/WorkerProfileHeader.tsx`

Header section for the worker profile page at `/workers/[slug]`. Displays: cover photo (or gradient fallback), large avatar with verified badge, business name, owner name, category badge, star rating, review count, service areas, and availability. Contains the "Ask for quote" and WhatsApp CTA buttons.

---

## Supporting Shared Components

These additional `components/shared/` components are referenced across the codebase but are not part of the primary user flows.

| Component | File | Purpose |
|-----------|------|---------|
| `AdPlaceholder` | `shared/AdPlaceholder.tsx` | Placeholder for ad slots managed by the admin ads system |
| `AutoRefresh` | `shared/AutoRefresh.tsx` | Calls `router.refresh()` on a timer; used on dashboard pages to stay current |
| `Breadcrumbs` | `shared/Breadcrumbs.tsx` | Page breadcrumb trail. Props: `items: { label, href }[]` |
| `DashboardCard` | `shared/DashboardCard.tsx` | Stat card used on homeowner and worker dashboards |
| `FloatingFeedbackButton` | `shared/FloatingFeedbackButton.tsx` | Fixed feedback widget for collecting in-app user feedback |
| `HiringTips` | `shared/HiringTips.tsx` | Tips panel shown on the search results page |
| `LegalTableOfContents` | `shared/LegalTableOfContents.tsx` | Sticky sidebar TOC generated from legal document headings |
| `MapPreview` | `shared/MapPreview.tsx` | Static Google Maps embed for displaying a service area |
| `PageHeader` | `shared/PageHeader.tsx` | Standard page-level heading block. Props: `title`, `description`, `action?` |
| `PricingCard` | `shared/PricingCard.tsx` | Single tier card for the pricing page. Reads from `TIERS` in `lib/constants/pricing.ts` |
| `RotatingAdBanner` | `shared/RotatingAdBanner.tsx` | Auto-rotating banner for sponsored ad slots |
| `RotatingCity` | `shared/RotatingCity.tsx` | Animated text that cycles through T&T city names on the landing page hero |
| `StickyMobileCTA` | `shared/StickyMobileCTA.tsx` | Fixed bottom CTA bar on worker profile pages on mobile |
