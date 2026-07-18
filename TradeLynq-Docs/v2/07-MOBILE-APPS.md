# 7. Mobile Apps — Customer & Business App Specification

*The two Expo/React Native apps in `Tradelynq-App` (`apps/customer`, `apps/business`, shared code in `packages/shared`). The V2 mobile thesis: the apps are **not ports of the website** — they are the pocket versions of each audience's core loop, with push notifications as their killer capability. Everything else defers to the web. Design tokens, status vocabulary, and business rules are identical to web; this chapter specifies the native deltas.*

**Global mobile rules:** design tokens mirrored in a shared theme module (`packages/shared/theme`) — same hex values, same status→colour law, Satoshi + JetBrains Mono bundled locally · every server mutation goes through the **web API routes with bearer auth** (Supabase JWT), *not* direct supabase-js writes — the parity rule that closes the business-rules bypass ([09 §9.4](09-BACKEND-PLATFORM.md)); direct Supabase reads are permitted only for RLS-safe list queries · offline: reads cached (last-known with staleness chip), writes queued where idempotent, otherwise disabled with honest copy · deep links: `tradelynq://` + universal links for storefronts, enquiries, quotes, invoices — every push lands on the right screen · haptics: light impact on M1-equivalents, success notification on M13 moments · both apps respect system theme (tokens' dark set).

---

## 7.1 Push notifications (the reason the apps exist)

Expo push tokens registered per device at login (`device_push_tokens` table: user, token, platform, app, last_seen). Notification fan-out joins the [comms matrix](09-BACKEND-PLATFORM.md#events): **Business app:** new enquiry (highest value — `🔔 New enquiry from {firstName}: “{first 60 chars}”`)*, quote accepted/declined, invoice viewed/paid, review received, booking reminder, subscription/grace warnings. **Customer app:** enquiry accepted/declined, quote received, booking reminders, invoice received, review-request nudge, KYC decision. Per-event opt-outs in each app's settings (server-stored preferences). Tapping always deep-links to the entity. Acceptance: token lifecycle handled (logout revokes; stale tokens pruned on send failure); notifications never contain sensitive document content; delivery instrumented (send → open funnel).
*\*no emoji in UI copy — the bell glyph here is the OS notification icon slot, not text.*

## 7.2 Customer app

**Tabs:** Home · Browse · Enquiries · Saved · Account.

- **Home:** greeting + needs-attention cards (quote received / review to leave / KYC state — same priority logic as web §4.1) + recent enquiries (3) + recommended rail. Pull-to-refresh.
- **Browse:** native search (debounced typeahead, recent searches), filter sheet (native bottom sheet mirroring web §3.3), ProfessionalCard list; category grid entry state.
- **Professional detail `professional/[slug]`:** the storefront adapted native — identity header, badges, services (mono prices), portfolio (horizontal gallery, pinch-zoom), reviews; sticky bottom action bar: Reveal/WhatsApp (opens WhatsApp app) + Request quote. Reveal/KYC/legal gates render as native sheets with identical copy to web.
- **Enquire flow `enquire/[slug]`:** two-field form (description with mic-friendly multiline, preferred date native picker) + contact preference; success = native M13 + expectation copy.
- **Enquiries:** list with status chips; detail = status timeline + quote panel (accept/decline in-app) + WhatsApp handoff + review flow (star input 44px, testimonial, photo attach from camera).
- **Saved / Account:** saved grid; account = profile, KYC status card (upload flows use native camera/documents), theme, notification prefs, sign out.

**Excluded by design (use the web):** legal-document reading (webview), merch store, full jobs/invoices archive (link out), account deletion.

## 7.3 Business app (the professional's pocket desk)

**Tabs:** Dashboard · Enquiries · Jobs · Clients · Profile. Stack screens: quotes, invoices, subscription, store (Pro Shop), notifications, settings.

- **Dashboard:** action queue first (same server-derived queue as web §5.1 — one source), then 4 StatCards; listing-state banner; pull-to-refresh.
- **Enquiries:** the highest-frequency screen — list with waiting-time chips; detail with Accept/Decline (reason sheet), AI reply draft (tap-to-copy → WhatsApp share sheet), quote-composer entry. Accept from the push notification lock screen via notification actions (iOS/Android action buttons: Accept / View).
- **Quotes & Invoices:** composers optimised for thumbs — line-item rows with numeric keypads (mono), totals live; send shares the token link straight into WhatsApp (the native share sheet is the delivery mechanism of record in T&T); status lists with paid/overdue chips.
- **Jobs:** status-tab list, one-tap stage advance, add-external-job sheet (source picker); job detail timeline.
- **Clients:** CRM list + detail timeline (Studio+; teaser below tier), tap-to-WhatsApp/call.
- **Profile:** storefront preview + section editors (photo/portfolio via camera with compression), share storefront (WhatsApp status), verification ladder status + document capture flows.
- **Pro Shop (store):** existing catalogue → cart (`packages/shared/src/store/cart.ts`) → checkout → confirmation → orders history; **checkout posts authenticated** (bearer) so orders attach to the professional — closing the guest-order TODO; branding picker (tradelynq / sponsor / custom) per the June migration.
- **Subscription / Settings:** plan card + Stripe portal (in-app browser); credits balance + ledger; notification prefs; theme.

## 7.4 Parity matrix (what lives where — the contract)

| Capability | Web | Customer app | Business app |
|---|---|---|---|
| Search & storefronts | ✓ | ✓ | preview own |
| Enquiry submit / respond | ✓ / ✓ | ✓ / — | — / ✓ |
| Quotes compose / respond | ✓ / ✓ | respond | compose |
| Jobs, invoices, CRM | ✓ | view received | ✓ |
| Onboarding (full) | ✓ | — | — (web handoff with continuity link) |
| KYC / ID verification uploads | ✓ | ✓ | ✓ |
| Subscription management | ✓ | — | portal link |
| Admin | ✓ | — | — |
| Push notifications | — | ✓ | ✓ |
| Merch orders | ✓ | — | ✓ (authenticated) |

Rule: a capability appears in an app only when the pocket context adds value (speed, camera, push); everything else hands off to web with session continuity (magic-link handoff, not a login wall).

## 7.5 Quality bar (mobile-specific)

Cold start < 2.5s mid-range Android; 60fps lists (FlashList, image thumbnails pre-sized); all touch targets ≥ 44px; VoiceOver/TalkBack labels on every actionable element; EAS Build profiles (dev/preview/production) with OTA updates for JS-only changes; Sentry RN integrated; e2e smoke via Maestro on the two golden paths (customer: search→enquire; business: push→enquiry→accept). Store presence: listing copy, screenshots (real UI), privacy labels — prepared in [11 §roadmap](11-EXECUTION-ROADMAP.md) for post-launch store submission.

---

*Previous: [Admin Console](06-ADMIN-CONSOLE.md) · Next: [Flows](08-FLOWS.md) · [README](00-README.md)*
