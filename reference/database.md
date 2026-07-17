# TradeLynq Database Reference

## Overview

TradeLynq uses PostgreSQL hosted on Supabase. Key architectural rules:

- **RLS always on:** Every table has `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY`.
- **Migrations only:** All schema changes go through `supabase/migrations/`. Never use the Supabase dashboard to alter production schema.
- **Triggers over app logic:** `updated_at` timestamps, slug generation, and worker rating aggregation are handled by PostgreSQL triggers.
- **Soft deletes:** Worker profiles, subscriptions, reviews, and jobs are never hard-deleted. Status columns or `deleted_at` timestamps are used instead.
- **Enums for constrained values:** Role, status, category, and type columns use PostgreSQL enums, not raw strings.
- **Indexes on FK and search columns:** Every foreign key and high-cardinality filter column is indexed.

---

## Enum Types

```sql
user_role           -- 'homeowner' | 'worker' | 'admin' | 'business'
account_status      -- 'active' | 'suspended' | 'pending' | 'deleted'
listing_status      -- 'draft' | 'pending_review' | 'active' | 'suspended' | 'deleted'
trade_category      -- 'plumber' | 'electrician' | 'painter' | 'carpenter' | 'landscaper'  [DEPRECATED]
subscription_status -- 'trialling' | 'active' | 'past_due' | 'cancelled' | 'paused'
payment_status      -- 'pending' | 'successful' | 'failed' | 'refunded'
payment_method      -- 'fac' | 'credit' | 'manual'
enquiry_status      -- 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'declined'
review_status       -- 'pending' | 'approved' | 'featured' | 'rejected'
ad_type             -- 'banner' | 'category_sponsor' | 'worker_boost'
billing_period      -- 'monthly' | 'quarterly' | 'annual'
contact_preference  -- 'whatsapp' | 'call' | 'email'
verification_status -- 'not_started' | 'pending_review' | 'id_verified' | 'fully_verified' | 'rejected'
availability_type   -- 'full_time' | 'part_time' | 'project_based' | 'by_appointment'
homeowner_kyc_status -- 'not_required' | 'pending' | 'submitted' | 'verified' | 'rejected'

-- v3.0 enums (business accounts, jobs, invoices)
business_tier              -- 'presence' | 'growth' | 'pro' | 'managed'
business_subscription_status -- 'trialling' | 'active' | 'past_due' | 'cancelled' | 'paused'
job_status                 -- 'enquiry' | 'accepted' | 'in_progress' | 'completed' | 'invoiced'
job_source                 -- 'platform' | 'whatsapp' | 'phone' | 'walk_in' | 'referral' | 'other'
job_log_event              -- 'status_change' | 'note_added' | 'review_requested' | 'review_received'
                           --   | 'invoice_created' | 'invoice_sent' | 'timer_started' | 'timer_expired'
                           --   | 'customer_updated' | 'value_updated' | 'deleted' | 'restored'
job_log_actor              -- 'business_owner' | 'system' | 'timer'
invoice_status             -- 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled'
invoice_frequency          -- 'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'annually'
catalogue_poster_type      -- 'business' | 'customer'
whatsapp_direction         -- 'inbound' | 'outbound'
content_type               -- 'social_post' | 'caption' | 'bio' | 'service_description' | 'email' | 'ad_copy' | 'other'
```

> `trade_category` is deprecated. Use `category_id` (FK to `categories`) for all new code.

---

## Shared Trigger Function

All tables use a shared `BEFORE UPDATE` trigger to maintain `updated_at`:

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## Tables

### `profiles`

Central user record. Created automatically on auth signup via the `handle_new_user` trigger. Links to `auth.users`.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | References `auth.users(id) ON DELETE CASCADE` |
| `email` | `TEXT` NOT NULL | |
| `full_name` | `TEXT` | |
| `phone_number` | `TEXT` | |
| `role` | `user_role` NOT NULL | Default `'homeowner'` |
| `role_confirmed` | `BOOLEAN` NOT NULL | Set to `true` after `/auth/select-role` |
| `account_status` | `account_status` NOT NULL | Default `'active'` |
| `email_verified` | `BOOLEAN` NOT NULL | Default `false` |
| `phone_verified` | `BOOLEAN` NOT NULL | Default `false` |
| `avatar_url` | `TEXT` | |
| `role_selected_at` | `TIMESTAMPTZ` | When the user first confirmed a role |
| `role_change_count` | `INTEGER` NOT NULL | Default `0`; max 2 within 72h grace period |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | Maintained by trigger |

**RLS policies:**
- `profiles_select_own` — user can read their own row.
- `profiles_update_own` — user can update their own row.
- `profiles_select_admin` — admin can read all rows.

**Key trigger:** `on_auth_user_created` → `handle_new_user()` inserts a `profiles` row on every `auth.users` insert, reading `full_name` and `role` from `raw_user_meta_data`.

---

### `categories`

Dynamic category table. Replaces the deprecated `trade_category` enum for all new code.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `slug` | `TEXT` UNIQUE NOT NULL | e.g., `plumber`, `beauty-hair` |
| `name` | `TEXT` NOT NULL | Display name |
| `parent_slug` | `TEXT` | For subcategories; NULL = top-level |
| `icon` | `TEXT` | Lucide icon name |
| `color` | `TEXT` | Tailwind token (not hex) |
| `display_order` | `INTEGER` NOT NULL | Default `0` |
| `is_active` | `BOOLEAN` NOT NULL | Default `true` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS:** Public SELECT allowed. Mutations restricted to admin (service role).

---

### `worker_profiles`

Professional listing. One per worker user.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `user_id` | `UUID` NOT NULL | FK → `profiles(id) ON DELETE CASCADE` |
| `slug` | `TEXT` UNIQUE | Auto-generated `{kebab-name}-{4hex}` |
| `business_name` | `TEXT` NOT NULL | |
| `owner_name` | `TEXT` NOT NULL | |
| `trade_category` | `trade_category` | **Deprecated** — use `category_id` |
| `secondary_trades` | `trade_category[]` | **Deprecated** |
| `category_id` | `UUID` | FK → `categories(id)` |
| `secondary_category_ids` | `UUID[]` | Default `{}` |
| `availability` | `availability_type` | |
| `tagline` | `TEXT` | |
| `contact_phone` | `TEXT` | Gated — not always returned by API |
| `contact_whatsapp` | `TEXT` | Gated — not always returned by API |
| `cover_photo_url` | `TEXT` | |
| `services` | `JSONB` | Array of `{ name, price_ttd?, description? }` |
| `business_hours` | `JSONB` | |
| `service_areas` | `TEXT[]` NOT NULL | Default `{}` |
| `years_experience` | `INTEGER` | |
| `bio` | `TEXT` | |
| `profile_photo_url` | `TEXT` | |
| `portfolio_urls` | `TEXT[]` | Default `{}` |
| `website_url` | `TEXT` | |
| `instagram_handle` | `TEXT` | |
| `listing_status` | `listing_status` NOT NULL | Default `'draft'` |
| `average_rating` | `NUMERIC(3,2)` | Maintained by trigger |
| `review_count` | `INTEGER` | Maintained by trigger |
| `is_organisation` | `BOOLEAN` NOT NULL | Default `false` |
| `onboarding_step` | `INTEGER` NOT NULL | Default `1` |
| `national_id_url` | `TEXT` | |
| `national_id_back_url` | `TEXT` | |
| `national_id_verified` | `BOOLEAN` NOT NULL | Default `false` |
| `national_id_verified_at` | `TIMESTAMPTZ` | |
| `national_id_verified_by` | `UUID` | FK → `profiles(id)` |
| `selfie_url` | `TEXT` | |
| `date_of_birth` | `DATE` | |
| `home_address` | `TEXT` | Gated — not always returned by API |
| `certifications` | `JSONB` | |
| `tenure_started` | `DATE` | |
| `verification_status` | `verification_status` | Default `'not_started'` |
| `has_insurance` | `BOOLEAN` NOT NULL | Default `false` |
| `insurance_type` | `TEXT` | |
| `insurance_provider` | `TEXT` | |
| `insurance_policy_number` | `TEXT` | |
| `insurance_expires_at` | `TIMESTAMPTZ` | |
| `insurance_cert_url` | `TEXT` | |
| `insurance_verified_at` | `TIMESTAMPTZ` | |
| `insurance_verified_by` | `UUID` | FK → `profiles(id)` |
| `template_id` | `UUID` | FK → `profile_templates(id)` |
| `business_address` | `TEXT` | |
| `google_place_id` | `TEXT` | |
| `latitude` | `NUMERIC` | |
| `longitude` | `NUMERIC` | |
| `search_vector` | `TSVECTOR` | Full-text search index |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**Indexes:** `user_id`, `trade_category`, `listing_status`, `slug`, `service_areas` (GIN), `search_vector` (GIN).

**RLS policies:**
- `worker_profiles_select_active_public` — anyone can read active listings.
- `worker_profiles_select_own` — worker can read their own listing.
- `worker_profiles_update_own` — worker can update their own listing.
- `worker_profiles_insert_own` — worker can create their own listing.
- `worker_profiles_admin_all` — admin has full access.

**Key triggers:**
- `generate_worker_slug_on_insert` — generates `{kebab-business-name}-{4hex}` slug before insert.
- `update_worker_profiles_updated_at` — maintains `updated_at`.

---

### `homeowner_profiles`

Client profile. One per homeowner user.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `user_id` | `UUID` NOT NULL | FK → `profiles(id) ON DELETE CASCADE` |
| `area` | `TEXT` | |
| `contact_preference` | `contact_preference` | Default `'whatsapp'` |
| `saved_worker_ids` | `UUID[]` | Default `{}` |
| `kyc_status` | `homeowner_kyc_status` | Default `'not_required'` |
| `connection_count` | `INTEGER` NOT NULL | Default `0`; synced by trigger |
| `id_document_1_url` | `TEXT` | Storage path |
| `id_document_2_url` | `TEXT` | Storage path |
| `selfie_url` | `TEXT` | Storage path |
| `date_of_birth` | `DATE` | |
| `verified_address` | `TEXT` | |
| `kyc_submitted_at` | `TIMESTAMPTZ` | |
| `kyc_verified_at` | `TIMESTAMPTZ` | |
| `kyc_verified_by` | `UUID` | FK → `profiles(id)` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS policies:** `select_own`, `update_own`, `insert_own` — all scoped to `user_id = auth.uid()`.

---

### `business_profiles`

Business account profile. One per business user.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `user_id` | `UUID` NOT NULL | FK → `profiles(id) ON DELETE CASCADE` |
| `slug` | `TEXT` UNIQUE | Auto-generated |
| `company_name` | `TEXT` NOT NULL | |
| `contact_name` | `TEXT` NOT NULL | |
| `category_id` | `UUID` | FK → `categories(id)` |
| `service_areas` | `TEXT[]` | Default `{}` |
| `description` | `TEXT` | |
| `profile_photo_url` | `TEXT` | |
| `website_url` | `TEXT` | |
| `instagram_handle` | `TEXT` | |
| `employee_range` | `TEXT` | `'1-5'` \| `'6-20'` \| `'21-50'` \| `'50+'` |
| `listing_status` | `listing_status` | Default `'draft'` |
| `tier` | `business_tier` | Default `'presence'` |
| `subscription_status` | `business_subscription_status` | Default `'trialling'` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS policies:** Owner can select/update/insert their own row. Admin has full access. Public can select active listings.

---

### `subscription_plans`

Seeded lookup table. Not modified at runtime.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `name` | `TEXT` UNIQUE NOT NULL | `standard`, `priority`, `sponsored`, `organisation` |
| `price_ttd` | `INTEGER` NOT NULL | Monthly price in TTD cents or whole TTD |
| `billing_period` | `billing_period` | Default `'monthly'` |
| `priority_level` | `INTEGER` NOT NULL | Search ranking weight |
| `max_portfolio_photos` | `INTEGER` NOT NULL | |
| `is_sponsored_eligible` | `BOOLEAN` NOT NULL | |
| `features` | `JSONB` NOT NULL | Array of feature strings |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS:** Public SELECT allowed. No public mutations.

---

### `subscriptions`

One active subscription per worker (enforced by partial unique index).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id) ON DELETE CASCADE` |
| `plan_id` | `UUID` NOT NULL | FK → `subscription_plans(id)` |
| `status` | `subscription_status` NOT NULL | Default `'trialling'` |
| `trial_ends_at` | `TIMESTAMPTZ` | Also used to track 3-month intro period end |
| `current_period_start` | `TIMESTAMPTZ` NOT NULL | |
| `current_period_end` | `TIMESTAMPTZ` NOT NULL | |
| `payment_method` | `payment_method` | |
| `fac_card_token` | `TEXT` | FAC recurring card token |
| `cancelled_at` | `TIMESTAMPTZ` | |
| `last_billing_period_key` | `TEXT` | Idempotency key for billing |
| `billing_failure_count` | `INTEGER` NOT NULL | Default `0` |
| `last_billing_attempt_at` | `TIMESTAMPTZ` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**Unique constraint:** Partial unique index on `worker_id` where `status IN ('active', 'trialling', 'past_due')` — only one active subscription per worker.

**RLS policies:** Worker can read their own subscription. Admin has full access.

---

### `payments`

Payment history record.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `subscription_id` | `UUID` | FK → `subscriptions(id)` |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id)` |
| `amount_ttd` | `INTEGER` NOT NULL | |
| `payment_method` | `payment_method` NOT NULL | |
| `status` | `payment_status` NOT NULL | Default `'pending'` |
| `transaction_reference` | `TEXT` | |
| `invoice_number` | `TEXT` UNIQUE | |
| `payment_date` | `TIMESTAMPTZ` | |
| `notes` | `TEXT` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS policies:** Worker can read their own payments. Admin has full access.

---

### `prepaid_credits`

Prepaid balance for workers. Credits expire after 12 months.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id) ON DELETE CASCADE` |
| `amount_ttd` | `INTEGER` NOT NULL | Original purchase amount |
| `remaining_ttd` | `INTEGER` NOT NULL | Available balance |
| `payment_reference` | `TEXT` | |
| `purchased_at` | `TIMESTAMPTZ` NOT NULL | Default `NOW()` |
| `expires_at` | `TIMESTAMPTZ` NOT NULL | Default `NOW() + 12 months` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS policies:** Worker can read their own credits. Admin has full access.

---

### `job_enquiries`

Enquiry from a homeowner to a professional.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `homeowner_id` | `UUID` NOT NULL | FK → `profiles(id)` |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id)` |
| `trade_category` | `trade_category` | **Deprecated** — use `category_id` |
| `category_id` | `UUID` | FK → `categories(id)` |
| `status` | `enquiry_status` NOT NULL | Default `'pending'` |
| `description` | `TEXT` NOT NULL | |
| `preferred_date` | `DATE` | |
| `contact_preference` | `contact_preference` NOT NULL | Default `'whatsapp'` |
| `declined_reason` | `TEXT` | |
| `completed_at` | `TIMESTAMPTZ` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS policies:**
- Homeowner can select/insert their own enquiries.
- Worker can select enquiries addressed to them.
- Both parties can update via `job_enquiries_update_parties`.
- Admin has full access.

---

### `reviews`

Professional review submitted by a homeowner.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id) ON DELETE CASCADE` |
| `homeowner_id` | `UUID` | FK → `profiles(id)` |
| `job_enquiry_id` | `UUID` | FK → `job_enquiries(id)` |
| `reviewer_name` | `TEXT` NOT NULL | |
| `reviewer_phone` | `TEXT` | |
| `star_rating` | `INTEGER` NOT NULL | `CHECK (star_rating BETWEEN 1 AND 5)` |
| `testimonial` | `TEXT` NOT NULL | |
| `status` | `review_status` NOT NULL | Default `'pending'` |
| `is_seeded` | `BOOLEAN` NOT NULL | Default `false` |
| `photo_url` | `TEXT` | |
| `moderated_at` | `TIMESTAMPTZ` | |
| `moderated_by` | `UUID` | FK → `profiles(id)` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS policies:**
- Public can select `approved` and `featured` reviews.
- Worker can select reviews on their own profile.
- Homeowner can insert reviews.
- Admin has full access.

**Key trigger:** `update_worker_rating_on_review_change` fires `AFTER INSERT OR UPDATE OF status OR DELETE`. The `update_worker_rating()` function recalculates `average_rating` and `review_count` on `worker_profiles` whenever a review's status changes.

---

### `bookings`

Confirmed appointment created by a professional from an accepted enquiry.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `enquiry_id` | `UUID` | FK → `job_enquiries(id)` |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id)` |
| `homeowner_id` | `UUID` NOT NULL | FK → `profiles(id)` |
| `scheduled_at` | `TIMESTAMPTZ` NOT NULL | |
| `duration_minutes` | `INTEGER` NOT NULL | Default `60` |
| `status` | `booking_status` NOT NULL | `'confirmed' \| 'completed' \| 'cancelled' \| 'no_show'`; default `'confirmed'` |
| `notes` | `TEXT` | |
| `reminder_24h_sent` | `BOOLEAN` NOT NULL | Default `false` |
| `reminder_1h_sent` | `BOOLEAN` NOT NULL | Default `false` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `connections`

Records when a homeowner unlocks a professional's contact details. Immutable once created.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `homeowner_id` | `UUID` NOT NULL | FK → `profiles(id)` |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id)` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

**Constraints:** Unique on `(homeowner_id, worker_id)`.

**Key trigger:** `connection_count_trigger` — after each insert/delete on `connections`, syncs `homeowner_profiles.connection_count` for the affected homeowner.

**RLS:** Immutable (`Update: never`). Homeowner can read and insert their own connections.

---

### `legal_acceptances`

Records user acceptance of versioned legal documents.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `user_id` | `UUID` NOT NULL | FK → `profiles(id)` |
| `doc_type` | `TEXT` NOT NULL | `'privacy' \| 'eula' \| 'terms' \| 'reviews'` |
| `doc_version` | `TEXT` NOT NULL | Semver string, e.g., `'1.0'` |
| `accepted_at` | `TIMESTAMPTZ` NOT NULL | |
| `ip_address` | `TEXT` | |
| `user_agent` | `TEXT` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**Constraints:** Unique on `(user_id, doc_type)` — upsert replaces the record when a new version is accepted.

---

### `sponsor_campaigns`

Ad campaigns managed by admin.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `company_name` | `TEXT` NOT NULL | |
| `contact_email` | `TEXT` NOT NULL | |
| `ad_type` | `ad_type` NOT NULL | |
| `placement_zone` | `TEXT` | `sidebar`, `header`, `category`, `search`, `home` |
| `creative_url` | `TEXT` | Image or video URL |
| `link_url` | `TEXT` | Click destination |
| `amount_paid_ttd` | `INTEGER` | |
| `starts_at` | `TIMESTAMPTZ` NOT NULL | |
| `ends_at` | `TIMESTAMPTZ` NOT NULL | |
| `is_active` | `BOOLEAN` NOT NULL | Default `true` |
| `package_id` | `UUID` | FK → `ad_packages(id)` |
| `impressions` | `INTEGER` NOT NULL | Default `0`; updated via RPC |
| `clicks` | `INTEGER` NOT NULL | Default `0`; updated via RPC |
| `weight` | `INTEGER` NOT NULL | Default `1`; used for weighted random selection |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

**RLS policies:**
- Public can SELECT campaigns that are active and within `starts_at`/`ends_at` window.
- Admin has full access.

**DB functions:**
- `increment_campaign_impressions(campaign_id UUID)` — atomic counter increment.
- `increment_campaign_clicks(campaign_id UUID)` — atomic counter increment.

---

### `ad_packages`

Reusable ad package definitions for pricing.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `name` | `TEXT` NOT NULL | |
| `ad_type` | `ad_type` NOT NULL | |
| `duration_days` | `INTEGER` NOT NULL | |
| `price_ttd` | `INTEGER` NOT NULL | |
| `placement_zones` | `TEXT[]` | |
| `max_impressions` | `INTEGER` | NULL = unlimited |
| `is_active` | `BOOLEAN` NOT NULL | Default `true` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `admin_audit_log`

Immutable append-only log of admin actions.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `admin_id` | `UUID` NOT NULL | FK → `profiles(id)` |
| `action_type` | `TEXT` NOT NULL | e.g., `set_worker_status_active`, `approve_review` |
| `target_table` | `TEXT` NOT NULL | |
| `target_id` | `UUID` | |
| `notes` | `TEXT` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | No `updated_at` — immutable |

**RLS:** Admin-only SELECT and INSERT. No UPDATE or DELETE permitted.

---

### `insurance_referrals`

Analytics record for insurance referral link clicks from worker profiles. Immutable.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id)` |
| `referral_url` | `TEXT` NOT NULL | |
| `clicked_at` | `TIMESTAMPTZ` NOT NULL | |
| `ip_hash` | `TEXT` | SHA-256 hash of client IP |
| `user_agent` | `TEXT` | |

---

### `profile_templates`

Onboarding profile templates keyed by category.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `TEXT` PK | Slug-style key |
| `label` | `TEXT` NOT NULL | |
| `icon` | `TEXT` NOT NULL | |
| `color` | `TEXT` NOT NULL | Tailwind token |
| Various preset fields | `JSONB` / `TEXT[]` | Bio, services, portfolio suggestions |

---

### `user_activity_log`

General activity log for search, enquiry, profile click, and booking events.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `user_id` | `UUID` | FK → `profiles(id)` |
| `event_type` | `TEXT` NOT NULL | e.g., `search`, `enquiry_created`, `booking_created` |
| `entity_type` | `TEXT` | |
| `entity_id` | `UUID` | |
| `metadata` | `JSONB` | |
| `ip_address` | `TEXT` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `jobs`

Job records for the business CRM feature (v3.0).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `business_id` | `UUID` NOT NULL | FK → `business_profiles(id)` |
| `source` | `job_source` NOT NULL | Default `'platform'` |
| `customer_name` | `TEXT` NOT NULL | |
| `customer_phone` | `TEXT` | |
| `customer_email` | `TEXT` | |
| `customer_address` | `TEXT` | |
| `service_description` | `TEXT` NOT NULL | |
| `job_value` | `NUMERIC` | |
| `status` | `job_status` NOT NULL | Default `'enquiry'` |
| `accepted_at` | `TIMESTAMPTZ` | |
| `in_progress_at` | `TIMESTAMPTZ` | |
| `completed_at` | `TIMESTAMPTZ` | |
| `invoiced_at` | `TIMESTAMPTZ` | |
| `completion_timer_hours` | `INTEGER` NOT NULL | Default `72` |
| `completion_deadline` | `TIMESTAMPTZ` | Set when status moves to `in_progress` |
| `invoice_id` | `UUID` | FK → `invoices(id)` |
| `enquiry_id` | `UUID` | FK → `job_enquiries(id)` |
| `review_requested` | `BOOLEAN` NOT NULL | Default `false` |
| `review_requested_at` | `TIMESTAMPTZ` | |
| `review_id` | `UUID` | FK → `reviews(id)` |
| `is_external` | `BOOLEAN` NOT NULL | Default `false` |
| `notes` | `TEXT` | |
| `deleted_at` | `TIMESTAMPTZ` | NULL = not deleted (soft-delete pattern) |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `job_logs`

Append-only audit trail for job state changes. Never updated, only inserted.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `job_id` | `UUID` NOT NULL | FK → `jobs(id)` |
| `event_type` | `job_log_event` NOT NULL | |
| `old_value` | `TEXT` | |
| `new_value` | `TEXT` | |
| `performed_by` | `job_log_actor` NOT NULL | Default `'business_owner'` |
| `note` | `TEXT` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `invoices`

Invoice issued by a business to a customer.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `business_id` | `UUID` NOT NULL | FK → `business_profiles(id)` |
| `job_id` | `UUID` | FK → `jobs(id)` |
| `invoice_number` | `TEXT` UNIQUE NOT NULL | Auto-generated `INV-{YEAR}-{4-digit}` |
| `customer_name` | `TEXT` NOT NULL | |
| `customer_email` | `TEXT` | |
| `customer_phone` | `TEXT` | |
| `customer_address` | `TEXT` | |
| `line_items` | `JSONB` NOT NULL | `[{ description, quantity, unit_price, amount }]` |
| `subtotal` | `NUMERIC` NOT NULL | |
| `vat_percent` | `NUMERIC` NOT NULL | Default `0` |
| `vat_amount` | `NUMERIC` NOT NULL | |
| `total` | `NUMERIC` NOT NULL | |
| `due_date` | `DATE` | |
| `sent_at` | `TIMESTAMPTZ` | |
| `viewed_at` | `TIMESTAMPTZ` | |
| `paid_at` | `TIMESTAMPTZ` | |
| `template_id` | `UUID` | |
| `notes` | `TEXT` | |
| `status` | `invoice_status` NOT NULL | Default `'draft'` |
| `pdf_url` | `TEXT` | |
| `reminder_count` | `INTEGER` NOT NULL | Default `0` |
| `last_reminder_at` | `TIMESTAMPTZ` | Added in migration `20260308000001` |
| `generated_by` | `TEXT` NOT NULL | `'manual'` or `'recurring'` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `recurring_invoices`

Recurring invoice schedule (Pro and Managed tiers only).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `business_id` | `UUID` NOT NULL | FK → `business_profiles(id)` |
| `customer_name` | `TEXT` NOT NULL | |
| `customer_email` | `TEXT` | |
| `customer_phone` | `TEXT` | |
| `customer_address` | `TEXT` | |
| `line_items` | `JSONB` NOT NULL | |
| `subtotal` | `NUMERIC` NOT NULL | |
| `vat_percent` | `NUMERIC` NOT NULL | |
| `total` | `NUMERIC` NOT NULL | |
| `notes` | `TEXT` | |
| `template_id` | `UUID` | |
| `frequency` | `invoice_frequency` NOT NULL | Default `'monthly'` |
| `next_send_date` | `DATE` NOT NULL | |
| `last_sent_at` | `TIMESTAMPTZ` | |
| `is_active` | `BOOLEAN` NOT NULL | Default `true` |
| `invoices_generated` | `INTEGER` NOT NULL | Default `0` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `catalogue_posts`

Business showcase posts (work photos, before/after, project highlights).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `business_id` | `UUID` NOT NULL | FK → `business_profiles(id)` |
| `posted_by` | `UUID` NOT NULL | FK → `profiles(id)` |
| `poster_type` | `catalogue_poster_type` NOT NULL | Default `'business'` |
| `image_urls` | `TEXT[]` NOT NULL | |
| `primary_image` | `TEXT` | |
| `caption` | `TEXT` | |
| `category` | `TEXT` | |
| `tags` | `TEXT[]` | Default `{}` |
| `location` | `TEXT` | |
| `is_approved` | `BOOLEAN` NOT NULL | Default `true` |
| `is_featured` | `BOOLEAN` NOT NULL | Default `false` |
| `view_count` | `INTEGER` NOT NULL | Default `0` |
| `save_count` | `INTEGER` NOT NULL | Default `0` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `catalogue_saves`

Homeowner saves of catalogue posts. Immutable.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `user_id` | `UUID` NOT NULL | FK → `profiles(id)` |
| `post_id` | `UUID` NOT NULL | FK → `catalogue_posts(id)` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `whatsapp_messages`

Inbound and outbound WhatsApp messages stored for business context. Immutable.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `business_id` | `UUID` NOT NULL | FK → `business_profiles(id)` |
| `from_number` | `TEXT` NOT NULL | |
| `to_number` | `TEXT` | |
| `message` | `TEXT` NOT NULL | |
| `direction` | `whatsapp_direction` NOT NULL | |
| `media_url` | `TEXT` | |
| `metadata` | `JSONB` NOT NULL | Default `{}` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `business_knowledge`

Knowledge base entries for the AI assistant per business (vector-embedded).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `business_id` | `UUID` NOT NULL | FK → `business_profiles(id)` |
| `content` | `TEXT` NOT NULL | |
| `embedding` | `VECTOR` | pgvector embedding |
| `source` | `TEXT` | |
| `metadata` | `JSONB` Not NULL | Default `{}` |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `content_library`

AI-generated or manually created content items for a business.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `business_id` | `UUID` NOT NULL | FK → `business_profiles(id)` |
| `content_type` | `content_type` NOT NULL | |
| `title` | `TEXT` | |
| `body` | `TEXT` NOT NULL | |
| `metadata` | `JSONB` NOT NULL | Default `{}` |
| `is_published` | `BOOLEAN` NOT NULL | Default `false` |
| `published_at` | `TIMESTAMPTZ` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

### `disputes`

Dispute record between a worker and a client.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `UUID` PK | |
| `worker_id` | `UUID` NOT NULL | FK → `worker_profiles(id)` |
| `client_id` | `UUID` NOT NULL | FK → `profiles(id)` |
| `category` | `dispute_category` NOT NULL | `'billing' \| 'service_quality' \| 'fake_review' \| 'misconduct' \| 'other'`; default `'other'` |
| `description` | `TEXT` NOT NULL | |
| `status` | `dispute_status` NOT NULL | `'open' \| 'investigating' \| 'resolved' \| 'closed'`; default `'open'` |
| `resolution` | `TEXT` | |
| `resolved_by` | `UUID` | FK → `profiles(id)` |
| `resolved_at` | `TIMESTAMPTZ` | |
| `created_at` | `TIMESTAMPTZ` NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` NOT NULL | |

---

## Key Relationships

```
auth.users ──────────────────────────────────── profiles (1:1, auto-created by trigger)
profiles ────────────────────────────────────── worker_profiles (1:1)
profiles ────────────────────────────────────── homeowner_profiles (1:1)
profiles ────────────────────────────────────── business_profiles (1:1)
categories ──────────────────────────────────── worker_profiles.category_id (M:1)
categories ──────────────────────────────────── business_profiles.category_id (M:1)
categories ──────────────────────────────────── job_enquiries.category_id (M:1)
worker_profiles ─────────────────────────────── subscriptions (1:many, only 1 active)
subscription_plans ──────────────────────────── subscriptions.plan_id (M:1)
worker_profiles ─────────────────────────────── job_enquiries.worker_id (1:many)
profiles ────────────────────────────────────── job_enquiries.homeowner_id (1:many)
job_enquiries ───────────────────────────────── reviews.job_enquiry_id (1:1)
worker_profiles ─────────────────────────────── reviews.worker_id (1:many)
homeowner_profiles.saved_worker_ids ─────────── worker_profiles (array FK, denormalised)
connections ─────────────────────────────────── (homeowner_id, worker_id) unique pair
business_profiles ───────────────────────────── jobs (1:many)
jobs ────────────────────────────────────────── job_logs (1:many, append-only)
jobs ────────────────────────────────────────── invoices.job_id (1:1)
business_profiles ───────────────────────────── invoices (1:many)
business_profiles ───────────────────────────── recurring_invoices (1:many)
business_profiles ───────────────────────────── catalogue_posts (1:many)
```

---

## RLS Policy Patterns

| Pattern | Description |
|---------|-------------|
| `SELECT USING (id = auth.uid())` | User reads their own row |
| `SELECT USING (user_id = auth.uid())` | User reads their own profile |
| `SELECT USING (listing_status = 'active')` | Public can see active listings only |
| `SELECT USING (status IN ('approved', 'featured'))` | Public sees moderated content only |
| `FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))` | Admin bypass |
| Worker-scoped subquery | `worker_id IN (SELECT id FROM worker_profiles WHERE user_id = auth.uid())` |

Admins use the service-role client (`lib/supabase/admin.ts`) which bypasses RLS. The service-role key is never exposed to client-side code.

---

## Important Triggers

| Trigger | Table | Fires | Purpose |
|---------|-------|-------|---------|
| `on_auth_user_created` | `auth.users` | AFTER INSERT | Creates `profiles` row via `handle_new_user()` |
| `generate_worker_slug_on_insert` | `worker_profiles` | BEFORE INSERT | Auto-generates `{kebab-name}-{4hex}` slug |
| `update_worker_rating_on_review_change` | `reviews` | AFTER INSERT/UPDATE/DELETE | Recalculates `average_rating` and `review_count` on `worker_profiles` |
| `update_*_updated_at` | All tables | BEFORE UPDATE | Maintains `updated_at` via shared function |
| `connection_count_trigger` | `connections` | AFTER INSERT/DELETE | Syncs `homeowner_profiles.connection_count` |

---

## Storage Buckets

| Bucket | Contents |
|--------|----------|
| `worker-assets` | Worker portfolio images, profile photos, ID documents, insurance certs. Also used for business logos. |
| `kyc-documents` | Homeowner KYC identity documents (scoped to `kyc/{user_id}/` prefix). |

---

## Migration History Summary

| Migration | Description |
|-----------|-------------|
| `20250101000001` | Create core enums |
| `20250101000002` | Create shared `update_updated_at_column` trigger function |
| `20250101000003` | Create `profiles` table, `handle_new_user` trigger |
| `20250101000004` | Create `worker_profiles` and `homeowner_profiles` |
| `20250101000005` | Create `subscription_plans` and `subscriptions` (seed plans) |
| `20250101000006` | Create `job_enquiries` |
| `20250101000007` | Create `reviews`, `update_worker_rating` trigger |
| `20250101000008` | Create `admin_audit_log`, `sponsor_campaigns` |
| `20250101000009` | Create Supabase storage buckets |
| `20250215000001` | Add `categories` table (replaces hardcoded trade_category enum) |
| `20250215000002` | Add `category_id`, `secondary_category_ids` to `worker_profiles` |
| `20250215000003` | Add `category_id` to `job_enquiries` |
| `20250215000004` | Add storefront fields (`tagline`, `cover_photo_url`, `services`, `business_hours`, etc.) |
| `20250215000005` | Update subscription plan pricing and features |
| `20250215000006` | Create `bookings` table |
| `20250224000001` | Create `user_activity_log` table |
| `20260224000001` | Add insurance fields to `worker_profiles` |
| `20260224000002` | Add verification fields (`verification_status`, national ID columns) |
| `20260225000001` | Harden `handle_new_user` trigger |
| `20260225000002` | Add `role_confirmed` column to `profiles` |
| `20260225000003–5` | Fix profiles insert policy and RLS infinite recursion |
| `20260225000006–7` | Seed additional categories (food, education, automotive, pets, family) |
| `20260226000001` | Add `profile_templates` table |
| `20260226000002` | Seed profile templates |
| `20260226000003` | Add location fields to `worker_profiles` (`business_address`, `google_place_id`, `latitude`, `longitude`) |
| `20260226000004` | Add homeowner KYC fields |
| `20260226000005` | Create `connections` table |
| `20260226000006` | Add `ad_packages` table |
| `20260226000007` | Add role grace period columns (`role_selected_at`, `role_change_count`) |
| `20260227000001` | Add atomic counters (impressions, clicks) to `sponsor_campaigns` |
| `20260227000002` | Create `legal_acceptances` table |
| `20260227000003` | Add `business` to `user_role` enum; create `business_profiles` table |
| `20260228000001` | Add connection count trigger |
| `20260228000002` | Add full-text search indexes (`search_vector` GIN on `worker_profiles`) |
| `20260302000001` | Harden `handle_new_user` trigger (security definer hardening) |
| `20260302000002` | Relax `worker-assets` bucket upload constraints |
| `20260307000001` | Add `tier` column to `business_profiles` |
| `20260307000002` | Create `jobs` table |
| `20260307000003` | Create `job_logs` table |
| `20260307000004` | Create `invoices` table |
| `20260307000005` | Create `recurring_invoices` table |
| `20260307000006` | Create `catalogue_posts` and `catalogue_saves` tables |
| `20260307000007` | Create `whatsapp_messages` table |
| `20260307000008` | Create `business_knowledge` table |
| `20260307000009` | Create `content_library` table |
| `20260308000001` | Add `last_reminder_at` to `invoices` |
| `20260308000002` | Add `review_received` event type to `job_logs` |
