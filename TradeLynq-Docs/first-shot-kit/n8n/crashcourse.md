# n8n Crash Course — TradeLynq Edition

*Everything a TradeLynq dev needs to build business automations in n8n in one sitting: the concepts, the house rules, and five starter flows. Pair with the `n8n-builder` agent, which builds these for you to the same standard.*

## 1. What n8n is (60 seconds)

n8n is a visual workflow automation tool: **triggers** (a webhook arrives, a schedule fires) start a **workflow** of **nodes** (HTTP calls, functions, IFs, integrations) that pass **JSON items** left-to-right. Think "programmable glue between systems", self-hostable, with a visual editor and importable/exportable JSON. Hosting: n8n Cloud (~US$20–24/mo, start here) or self-host later.

**Core vocabulary:** Workflow (the canvas) · Node (one step) · Trigger node (starts it) · Execution (one run) · Credentials (stored secrets — API keys live HERE, never in node parameters) · Expressions (`{{ $json.total }}` — reference incoming data) · Error workflow (the catch-all when a run fails).

## 2. The TradeLynq prime directive

**n8n is convenience, never a dependency (decisions register: n8n is optional secondary automation).** If TradeLynq would be *wrong* when n8n is down — billing, gates, moderation, state machines — it does not belong in n8n; it belongs in the app's engines (`docs/v2/details/backend-processes.md`). n8n gets: extra notifications, spreadsheets, digests, ops chores, Enterprise customers' own integrations.

## 3. TradeLynq's event source: Enterprise webhooks

The product emits HMAC-signed webhooks for `job.*` / `invoice.*` events (Enterprise tier). In n8n:

1. **Webhook node** (trigger) — gives you a URL; register it in TradeLynq's integrations page.
2. **Code node** immediately after — verify the signature or stop:

```javascript
// Verify X-TradeLynq-Signature: t=<unix>,v1=<hex hmac-sha256(secret, t + '.' + rawBody)>
const crypto = require('crypto');
const sig = $json.headers['x-tradelynq-signature'];
const [t, v1] = sig.split(',').map(p => p.split('=')[1]);
const secret = $credentials.tradelynqWebhookSecret;           // from n8n credentials!
const expected = crypto.createHmac('sha256', secret)
  .update(`${t}.${JSON.stringify($json.body)}`).digest('hex');
const fresh = Math.abs(Date.now() / 1000 - Number(t)) < 300;  // 5-minute replay window
if (!fresh || v1 !== expected) throw new Error('Invalid signature — dropping');
return $input.all();
```

3. **Dedupe** — retries reuse the same delivery `id`: keep seen ids in workflow static data (or a sheet lookup) and exit early on repeats. Webhook retries must never double-post.

## 4. House rules for every flow (the n8n-builder standard)

Idempotent (dedupe on delivery/entity id) · explicit **error branch** → ops Discord webhook with the payload id (no silent drops) · secrets only in Credentials, exports stripped before committing · **quiet hours** 21:00–08:00 America/Port_of_Spain gate on any non-urgent human-facing message (IF node on `$now`) · message copy follows the house lexicon (Commonwealth English, `TTD $X,XXX`, Customer/Professional) · every shipped flow gets a one-page doc beside its JSON export (trigger, nodes, mapping, failure path, owner).

## 5. Five starter flows (build in this order)

| # | Flow | Trigger | Path |
|---|---|---|---|
| 1 | **Invoice-paid → books + cheer** | webhook `invoice.paid` | verify sig → dedupe → append Google Sheet row (date, number, mono TTD total) → WhatsApp/Discord note to the team |
| 2 | **Ops daily digest** | Schedule 07:30 POS | HTTP GET (bearer) queue counts + failed payments → format one message → Discord |
| 3 | **Overdue invoice nudge drafts** | Schedule daily | fetch overdue list → per item: draft the WhatsApp reminder text → deliver TO THE PROFESSIONAL to send (we never message their customers directly) |
| 4 | **Store-order fulfilment ping** | email-trigger on the admin alert (webhook later) | parse order ref → Discord ping + sheet row |
| 5 | **Job-completed review nudge** | webhook `job.completed` | verify → quiet-hours gate → remind the professional to send their review request (one-tap link) |

Flow 1 is the teaching flow — signature verification, dedupe, a write, a notify, an error branch: every pattern in one canvas. A starter version is beside this file: `starter-invoice-paid.json` (import via n8n → Workflows → Import from File; then set the two credentials and activate).

## 6. Debugging in 30 seconds

Executions list shows every run with per-node input/output JSON — click the red node, read its input, fix the expression. Pin sample data on the trigger while building (Test workflow) so you iterate without waiting for real events. `{{ }}` expressions failing usually means the path is wrong — check the *actual* incoming JSON in the previous node's output tab, don't guess it.
