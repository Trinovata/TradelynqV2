# Admin Permissions — The Complete Capability Matrix

*Every admin action on the TradeLynq platform, enumerated action by action, with its capability key, default availability to Owner and Employee admins, grantability, and audit vocabulary — plus the `admin_roles` data model, three realistic grant profiles, the `requireAdminCapability` flow, and the UI rules for missing grants. This is the build specification for the RBAC layer decided in D37 and specified at [06 §6.13](../06-ADMIN-CONSOLE.md); [api-admin-cron.md](api-admin-cron.md) must use exactly these keys. Existing admin routes today check only `requireAdmin()` — every row below is therefore also a migration checklist.*

## 1. Capability key taxonomy

Keys are dot-paths: `domain.scope.action`. Wildcards are grant-side only (`queue.*` in a grants array expands at check time; checks always test a concrete key).

```
queue.{approvals|verification|kyc|youth|reviews|disputes|registration|orders}.{view|decide}
directory.{users|professionals|customers}.{view|mutate}
money.{view|manual_payment|subscription_override|refund_request|export}
ads.{view|manage|review}
analytics.{platform.view|account360.view|account360.money|export}
content.{categories.manage|templates.manage|legal.versions}
platform.{diagnostics.view|flags.manage|impersonate}
rbac.{view|grant}
```

## 2. The matrix

Legend: **O** = Owner (always) · **E✓** = Employee default-on · **E–** = Employee default-off, grantable · **E✗** = never grantable (Owner-only). Every mutation writes `admin_audit_log` with the listed `action_type` and emits `admin_action{capability_key}`.

### 2.1 Queues

| Action | Surface | Capability | O | E | audit action_type |
|---|---|---|---|---|---|
| View queue board + counts | /admin | any `queue.*.view` grants the board with only granted queues visible | O | E✓(granted) | — (view) |
| View approvals queue + storefront preview | /admin/professionals | queue.approvals.view | O | E– | — |
| Approve listing (+notify) | 〃 | queue.approvals.decide | O | E– | `listing_approve` |
| Request changes (reason) | 〃 | queue.approvals.decide | O | E– | `listing_request_changes` |
| Suspend listing (policy) | 〃 | queue.approvals.decide | O | E– | `listing_suspend_policy` |
| Soft-delete listing | 〃 | directory.professionals.mutate | O | E– | `listing_soft_delete` |
| View verification docs (signed URLs) | /admin/verification | queue.verification.view | O | E– | `verification_docs_viewed` *(views of ID docs ARE audited)* |
| Verify / reject ID | 〃 | queue.verification.decide | O | E– | `id_verify` / `id_reject` |
| Verify / reject insurance | 〃 | queue.verification.decide | O | E– | `insurance_verify` / `insurance_reject` |
| View KYC package | /admin/kyc | queue.kyc.view | O | E– | `kyc_docs_viewed` |
| Approve / reject KYC | 〃 | queue.kyc.decide | O | E– | `kyc_verify` / `kyc_reject` |
| View youth applications | /admin/youth-review | queue.youth.view | O | E– | `youth_docs_viewed` |
| Record guardian consent | 〃 | queue.youth.decide | O | E– | `guardian_consent_record` |
| Approve / reject youth applicant | 〃 | queue.youth.decide | O | E– | `youth_approve` / `youth_reject` |
| Moderate review (approve/feature/reject) | /admin/reviews | queue.reviews.decide | O | E– | `review_approve` / `review_feature` / `review_reject` |
| Confirm seeded-review client contact | 〃 | queue.reviews.decide | O | E– | `seeded_review_confirm` |
| Open dispute case / add case note | /admin/disputes | queue.disputes.view / .decide | O | E– | `dispute_note_add` |
| Transition dispute status (+required note) | 〃 | queue.disputes.decide | O | E– | `dispute_status_change` |
| Resolve review dispute (stands/removed/revised) | 〃 | queue.disputes.decide **and** queue.reviews.decide for the cross-action | O | E– | `review_dispute_resolve` |
| View registration pipeline | /admin/registration-assistance | queue.registration.view | O | E– | — |
| Advance registration stage (+notify) | 〃 | queue.registration.decide | O | E– | `registration_stage_change` |
| Mark account upgraded (Registered) | 〃 | queue.registration.decide | O | E– | `registration_account_upgrade` |
| View / update merch order status | /admin/orders | queue.orders.view / .decide | O | E✓ | `order_status_change` |

### 2.2 Directory

| Action | Capability | O | E | audit |
|---|---|---|---|---|
| Search/view users, profiles, acceptances, activity tail | directory.users.view | O | E✓ | — |
| Change account status (suspend/reactivate) | directory.users.mutate | O | E– | `account_status_change` |
| Change role (non-admin) | directory.users.mutate | O | E– | `role_change` |
| Promote/demote **admin** role | rbac.grant | O | **E✗** | `admin_role_change` |
| View Admin-360 zones 1–4 | analytics.account360.view | O | E✓(within queue grants) | `account_360_viewed` |
| View Admin-360 money zone | analytics.account360.money | O | E– (finance profile) | `account_360_money_viewed` |

### 2.3 Money

| Action | Capability | O | E | audit |
|---|---|---|---|---|
| View subscriptions/payments tables | money.view | O | E– | — |
| Record manual payment (resets grace) | money.manual_payment | O | E– | `manual_payment_record` |
| Tier/subscription override (+reason) | money.subscription_override | O | E– | `subscription_override` |
| Initiate refund request (Stripe) | money.refund_request | O | **E✗** at launch | `refund_request` |
| Export payments/CSV | money.export | O | **E✗** | `export_run` |

### 2.4 Ads, content, platform

| Action | Capability | O | E | audit |
|---|---|---|---|---|
| View campaigns + metrics | ads.view | O | E– | — |
| Create/edit/toggle campaigns, packages | ads.manage | O | E– | `ad_campaign_change` |
| Review self-serve submissions (H1) | ads.review | O | E– | `ad_review_decide` |
| Platform analytics dashboards | analytics.platform.view | O | E✓ | — |
| Data exports (activity CSV) | analytics.export | O | **E✗** | `export_run` |
| Category CRUD | content.categories.manage | O | E– | `category_change` |
| Onboarding template CRUD | content.templates.manage | O | E– | `template_change` |
| Publish new legal doc version | content.legal.versions | O | **E✗** | `legal_version_publish` |
| Diagnostics view | platform.diagnostics.view | O | E✓ | — |
| Kill-switches / notification & pricing flags | platform.flags.manage | O | **E✗** | `flag_change` |
| **Impersonate user** (reason required, banner, recorded) | platform.impersonate | O | **E✗** | `impersonate_start` / `impersonate_end` |
| View admin team + grants | rbac.view | O | E– | — |
| Grant/revoke capabilities, create employee admins | rbac.grant | O | **E✗** | `rbac_grant_change` |

## 3. Data model

```sql
CREATE TABLE admin_roles (
  user_id     UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  level       TEXT NOT NULL CHECK (level IN ('owner','employee')),
  grants      JSONB NOT NULL DEFAULT '[]',   -- array of capability keys / wildcards
  granted_by  UUID NOT NULL REFERENCES profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- RLS: owner-level admins full access; employees may SELECT their own row only.
-- Every grants change also inserts admin_audit_log (rbac_grant_change) in the same transaction.
```

Rules: `level='owner'` ignores `grants` (implicit `*`); the **first owner is seeded by migration** (Gregg's user id); an owner cannot demote themself if they are the last owner (constraint check in the API); `profiles.role='admin'` remains the coarse gate — `admin_roles` refines it, and an admin-role user **without** an `admin_roles` row has zero capabilities (fail-closed).

### Grant profiles (seedable presets)

| Profile | grants |
|---|---|
| **Moderation hire** | `["queue.approvals.*","queue.reviews.*","queue.orders.*","directory.users.view","analytics.account360.view"]` |
| **Ops generalist** | `["queue.*","directory.users.view","directory.users.mutate","ads.view","analytics.platform.view","analytics.account360.view"]` |
| **Finance (Jermaine)** | `["money.view","money.manual_payment","money.subscription_override","analytics.account360.view","analytics.account360.money","analytics.platform.view","directory.users.view"]` |

## 4. `requireAdminCapability(key)` flow

```ts
async function requireAdminCapability(key: CapabilityKey): Promise<AuthResult> {
  const base = await requireAdmin()                    // session + profiles.role='admin'
  if (!base.ok) return base
  const role = await getAdminRole(base.userId)         // cached per-request
  if (!role) return deny('FORBIDDEN_ROLE')             // admin without admin_roles row = nothing
  if (role.level === 'owner') return ok(base.userId)
  if (!matchesGrants(key, role.grants)) return deny('FORBIDDEN_ROLE')  // wildcard-aware
  return ok(base.userId)
}
```

Every admin API route replaces bare `requireAdmin()` with the concrete key from §2 (the [api-admin-cron.md](api-admin-cron.md) pack lists the mapping route-by-route). Layout-level: the admin shell loads the grant set once and renders only granted navigation — **but the server check is the security boundary; hidden nav is UX, not protection.** Missing-grant API responses use `FORBIDDEN_ROLE` with copy: `You don't have access to this — ask the owner to grant it.`

## 5. Impersonation contract (restated as checks)

Owner-only capability · reason (≥10 chars) required at start · persistent banner in the impersonated session with one-click return · start/end both audited with duration · impersonated actions carry `impersonated_by` in the audit trail · sensitive surfaces (KYC documents) remain **blocked during impersonation** (view them via the admin queues, not as the user).

## 6. Acceptance criteria

1. Every route in `app/api/admin/**` maps to exactly one key from §1 (the §2 matrix is the checklist); grep finds zero bare `requireAdmin()` in admin mutation routes post-migration.
2. An employee with the Moderation preset can clear the approvals queue and **cannot** load `/admin/subscriptions`, the money zone, or exports — verified by integration tests hitting each denied route (expects `FORBIDDEN_ROLE`).
3. Creating a working employee admin = one INSERT with a preset — under two minutes in the Admin-team UI.
4. Every ✗-marked action attempted by an employee produces an audit row? — **no**: denials are *not* audited (noise), they emit `rate_limit_hit`-style sampled telemetry only; *grants changes and all allowed mutations* are audited.
5. Last-owner demotion is impossible (constraint test); seeding migration creates the first owner.
6. Document-view auditing (2.1: `*_docs_viewed`) verified — sensitive-artefact access leaves a trail.

## Flags

- `admin_roles` is new schema (add to [09 §9.2](../09-BACKEND-PLATFORM.md) migration list, alongside backend-processes' 13 objects).
- Current code has no capability layer — every §2 row is a route-migration task; sequence it with the admin-cockpit build ([11 §3.6](../11-EXECUTION-ROADMAP.md)) so queues adopt keys as they adopt the new pattern.
- `refund_request` marked Owner-only at launch deliberately (money-out risk with a part-time team); revisit when a finance hire exists.
- Legal-version publishing gated `E✗` because acceptance re-prompts every user — a business event, not an ops task.
- The `matchesGrants` wildcard semantics (`queue.*` expands to view+decide of all queues) must be property-tested — wildcard bugs are privilege-escalation bugs.
