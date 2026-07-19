# TradeLynq Environment Variables Reference

All secrets are injected at runtime via environment variables. Local development uses a `.env.local` file (never committed). Production values are set in the Vercel project dashboard.

**Never read or write `.env` files directly in code or scripts.** Use `process.env.VAR_NAME` only.

---

## Required (app will not start without these)

### `NEXT_PUBLIC_SUPABASE_URL`

| | |
|---|---|
| **Required** | Yes |
| **Exposed to browser** | Yes (`NEXT_PUBLIC_`) |
| **Example** | `https://xxxxxxxxxxxxxxxxxxxx.supabase.co` |
| **Used in** | `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/supabase/admin.ts`, `app/sitemap.ts`, `lib/utils/log-activity.ts` |

The Supabase project URL. Found in the Supabase Dashboard under Project Settings → API.

---

### `NEXT_PUBLIC_SUPABASE_ANON_KEY`

| | |
|---|---|
| **Required** | Yes |
| **Exposed to browser** | Yes (`NEXT_PUBLIC_`) |
| **Example** | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| **Used in** | `lib/supabase/client.ts`, `lib/supabase/server.ts`, `app/sitemap.ts` |

The Supabase anonymous/public key. Safe to expose — enforces RLS. Found in Supabase Dashboard → Project Settings → API.

---

### `SUPABASE_SERVICE_ROLE_KEY`

| | |
|---|---|
| **Required** | Yes |
| **Exposed to browser** | No (server-only) |
| **Example** | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| **Used in** | `lib/supabase/admin.ts`, `lib/utils/log-activity.ts` |

The Supabase service-role key. **Bypasses RLS** — must never be used in client-side code or returned in API responses. Used only in admin API routes and the activity logger.

---

## Email

### `RESEND_API_KEY`

| | |
|---|---|
| **Required** | Yes (email features will silently fail without it) |
| **Exposed to browser** | No |
| **Example** | `re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` |
| **Used in** | `lib/email/send.ts`, `app/api/feedback/route.ts` |

API key for the [Resend](https://resend.com) email service. Used to send transactional emails: enquiry notifications, booking confirmations, feedback receipts.

---

### `FEEDBACK_RECIPIENT_EMAIL`

| | |
|---|---|
| **Required** | Yes (feedback emails will not be delivered without it) |
| **Exposed to browser** | No |
| **Example** | `hello@tradelynq.tech` |
| **Used in** | `app/api/feedback/route.ts` |

The inbox address where feedback form submissions are delivered.

---

### `FEEDBACK_FROM_EMAIL`

| | |
|---|---|
| **Required** | No |
| **Exposed to browser** | No |
| **Example** | `no-reply@tradelynq.tech` |
| **Used in** | `app/api/feedback/route.ts` |

The `From:` address for feedback notification emails. Must be a verified Resend sender domain. Falls back to `FEEDBACK_FALLBACK_FROM_EMAIL` if not set.

---

### `FEEDBACK_FALLBACK_FROM_EMAIL`

| | |
|---|---|
| **Required** | No |
| **Exposed to browser** | No |
| **Example** | `onboarding@resend.dev` |
| **Default** | `onboarding@resend.dev` |
| **Used in** | `app/api/feedback/route.ts` |

Fallback `From:` address used when `FEEDBACK_FROM_EMAIL` is not set. The Resend default sender domain (`resend.dev`) works without domain verification, but is not recommended for production.

---

## AI

### `ANTHROPIC_API_KEY`

| | |
|---|---|
| **Required** | No (chatbot returns a static fallback response when absent) |
| **Exposed to browser** | No |
| **Example** | `sk-ant-api03-...` |
| **Used in** | `app/api/chatbot/route.ts` |

API key for the Anthropic Claude API. Powers the Lynq AI assistant chatbot. When this variable is absent, the chatbot returns the `LYNQ_FALLBACK` static message defined in `lib/chatbot/system-prompt.ts`.

---

## Maps

### `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`

| | |
|---|---|
| **Required** | No (address autocomplete and map preview are disabled when absent) |
| **Exposed to browser** | Yes (`NEXT_PUBLIC_`) |
| **Example** | `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX` |
| **Used in** | `components/shared/AddressAutocomplete.tsx`, `components/shared/MapPreview.tsx` |

Google Maps JavaScript API key. Required for address autocomplete on onboarding forms and map previews on public profiles. The key must have the **Maps JavaScript API** and **Places API** enabled, and should be restricted to the production domain in the Google Cloud Console.

---

## WhatsApp

### `NEXT_PUBLIC_TRADELYNQ_WHATSAPP`

| | |
|---|---|
| **Required** | No |
| **Exposed to browser** | Yes (`NEXT_PUBLIC_`) |
| **Example** | `18687089214` |
| **Default** | `18687089214` |
| **Used in** | `lib/constants/contact.ts` |

The TradeLynq support WhatsApp number (digits only, no `+` prefix). Rendered as a `wa.me` deep-link on support CTAs throughout the app.

---

### `WHATSAPP_PHONE_NUMBER_ID`

| | |
|---|---|
| **Required** | No (WhatsApp notifications silently skip when absent) |
| **Exposed to browser** | No |
| **Example** | `123456789012345` |
| **Used in** | `lib/whatsapp/client.ts` |

The Meta/WhatsApp Business phone number ID used to send outbound messages via the WhatsApp Cloud API. Found in Meta Business Manager → WhatsApp → Phone Numbers.

---

### `WHATSAPP_ACCESS_TOKEN`

| | |
|---|---|
| **Required** | No (WhatsApp notifications silently skip when absent) |
| **Exposed to browser** | No |
| **Example** | `EAAxxxxxxxxxxxxxxxxxxxxxx` |
| **Used in** | `lib/whatsapp/client.ts` |

The permanent system user access token for the WhatsApp Cloud API. Both `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN` must be set for outbound WhatsApp messaging to be active. The `isWhatsAppConfigured()` helper returns `false` when either is absent.

---

## App

### `NEXT_PUBLIC_APP_URL`

| | |
|---|---|
| **Required** | No |
| **Exposed to browser** | Yes (`NEXT_PUBLIC_`) |
| **Example** | `https://tradelynq.tech` |
| **Default** | `https://tradelynq.tech` |
| **Used in** | `app/sitemap.ts`, `app/robots.ts`, `app/api/enquiries/create/route.ts`, `app/api/admin/workers/[id]/status/route.ts`, `lib/whatsapp/messages.ts` |

The canonical public URL of the deployed app. Used to construct absolute URLs in email notifications, WhatsApp messages, sitemaps, and `robots.txt`.

---

### `NEXT_PUBLIC_INSURANCE_REFERRAL_URL`

| | |
|---|---|
| **Required** | No |
| **Exposed to browser** | Yes (`NEXT_PUBLIC_`) |
| **Example** | `https://partner.insuranceco.tt/tradelynq` |
| **Used in** | `app/api/insurance/log-referral-click/route.ts` |

The outbound URL for the insurance partner referral programme shown on worker profiles. When not set, the referral URL defaults to an empty string and the log-click endpoint still records the event.

---

### `CRON_SECRET`

| | |
|---|---|
| **Required** | Yes for cron job authentication |
| **Exposed to browser** | No |
| **Example** | `a-long-random-string-min-32-chars` |
| **Used in** | `app/api/cron/reminders/route.ts` |

A shared secret that protects the cron endpoint from unauthorised calls. Vercel Cron passes this value in the `Authorization: Bearer <CRON_SECRET>` header. Generate with `openssl rand -hex 32`.

---

## Vercel (auto-set in Vercel deployments)

These variables are injected automatically by the Vercel build system and do not need to be set manually.

### `VERCEL`

| | |
|---|---|
| **Required** | Auto-set |
| **Example** | `1` |
| **Used in** | `playwright.config.ts` (CI detection) |

Set to `"1"` by Vercel. Used to distinguish Vercel deployments from local development.

---

### `VERCEL_ENV`

| | |
|---|---|
| **Required** | Auto-set |
| **Example** | `production`, `preview`, `development` |

The Vercel deployment environment. Available for conditional logic in middleware and API routes.

---

### `VERCEL_GIT_COMMIT_SHA`

| | |
|---|---|
| **Required** | Auto-set |
| **Example** | `a71782d...` |
| **Used in** | `app/api/health/route.ts` |

The Git commit SHA of the current Vercel deployment. Surfaced by the `/api/health` endpoint as `"version": "deployed"` when present.

---

## E2E Testing

These variables are used only by the Playwright test suite and are never read by the Next.js application itself. Set them as GitHub Actions secrets for CI or in `.env.local` for local test runs.

### `TEST_WORKER_EMAIL` / `TEST_WORKER_PASSWORD`

| | |
|---|---|
| **Required** | Yes for full e2e suite |
| **Example** | `worker@example.com` / `test-password` |
| **Used in** | `e2e/helpers/auth.ts` |

Credentials for a seeded worker account used in e2e tests.

---

### `TEST_HOMEOWNER_EMAIL` / `TEST_HOMEOWNER_PASSWORD`

| | |
|---|---|
| **Required** | Yes for full e2e suite |
| **Example** | `homeowner@example.com` / `test-password` |
| **Used in** | `e2e/helpers/auth.ts` |

Credentials for a seeded homeowner account used in e2e tests.

---

### `TEST_HOMEOWNER_KYC_EMAIL` / `TEST_HOMEOWNER_KYC_PASSWORD`

| | |
|---|---|
| **Required** | No |
| **Example** | `kyc-homeowner@example.com` / `test-password` |
| **Default** | Falls back to `TEST_HOMEOWNER_EMAIL` / `TEST_HOMEOWNER_PASSWORD` |
| **Used in** | `e2e/helpers/auth.ts` |

Credentials for a homeowner account that has already completed KYC verification. Used for tests that exercise gated flows requiring a verified identity. Falls back to the standard homeowner credentials if not set.

---

### `PLAYWRIGHT_PORT`

| | |
|---|---|
| **Required** | No |
| **Example** | `3001` |
| **Default** | `3000` |
| **Used in** | `playwright.config.ts` |

The local port on which the Next.js dev server is started for Playwright tests. Override if port 3000 is in use.

---

### `PLAYWRIGHT_BASE_URL`

| | |
|---|---|
| **Required** | No (CI uses Vercel preview URL) |
| **Example** | `https://tradelynq-git-my-branch.vercel.app` |
| **Used in** | `playwright.config.ts` |

Overrides the Playwright `baseURL`. When set, Playwright does not start a local dev server (`webServer` is skipped). In CI, this is set to the Vercel preview deployment URL so the e2e suite runs against the deployed build rather than a local server.

---

## Quick Reference: Local `.env.local` Template

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Email (Resend)
RESEND_API_KEY=re_...
FEEDBACK_RECIPIENT_EMAIL=hello@tradelynq.tech
FEEDBACK_FROM_EMAIL=no-reply@tradelynq.tech

# AI (optional — chatbot returns fallback without it)
ANTHROPIC_API_KEY=sk-ant-api03-...

# Maps (optional — address autocomplete disabled without it)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...

# Upstash Redis (optional — rate limiting disabled without it, degrades gracefully)
UPSTASH_REDIS_REST_URL=https://xxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=

# WhatsApp (optional — notifications skip without it)
NEXT_PUBLIC_TRADELYNQ_WHATSAPP=18687089214
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_INSURANCE_REFERRAL_URL=
CRON_SECRET=

# E2E tests (only needed to run Playwright locally)
TEST_WORKER_EMAIL=
TEST_WORKER_PASSWORD=
TEST_HOMEOWNER_EMAIL=
TEST_HOMEOWNER_PASSWORD=
TEST_HOMEOWNER_KYC_EMAIL=
TEST_HOMEOWNER_KYC_PASSWORD=
PLAYWRIGHT_PORT=3000
```
