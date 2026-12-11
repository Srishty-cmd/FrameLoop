# FrameLoop — Database Design

Supabase PostgreSQL. All tables in `public`, RLS **enabled on every table**. UUID primary keys (`gen_random_uuid()`), `created_at/updated_at timestamptz`. Money in integer paise (`price_paise`).

## 1. Enums

`user_role` (customer, admin) · `account_status` (active, suspended) · `eyewear_category` (rx_spectacles, rx_sunglasses, sunglasses, optical_frame, fashion) · `condition_grade` (A, B, C, D) · `listing_mode` (sale, exchange, donation) · `listing_status` (draft, pending_review, published, reserved, closed, rejected, removed) · `rx_status` (uploaded, extracted, confirmed, failed) · `order_status` (placed, confirmed, shipped, delivered, cancelled) · `exchange_status` (offered, accepted, declined, completed, cancelled) · `claim_status` (requested, approved, rejected, completed) · `lens_type` (single_vision, bifocal, progressive, none)

## 2. Entity relationships

```
auth.users 1─1 profiles 1─* addresses
profiles 1─* prescriptions 1─* prescription_eyes (OD/OS)   [or JSON; see note]
profiles 1─* listings(seller) 1─* listing_images
listings 1─0..1 listing_lens_data
listings 1─1 passports 1─* passport_events
profiles 1─* orders(buyer) 1─* order_items *─1 listings
listings 1─* exchange_offers(target) ; exchange_offers *─1 listings(offered)
listings(donation) 1─* donation_claims *─1 profiles
profiles *─* listings via wishlist_items
listings 1─* message_threads 1─* messages
listings 1─* reports
profiles 1─* notifications ; admin_audit_log ; ai_runs ; rate_limits
```

## 3. Tables

### profiles

`id uuid PK → auth.users`, `full_name`, `phone`, `city`, `state`, `role user_role default 'customer'`, `status account_status default 'active'`, `avatar_url`, timestamps.
Trigger: insert on `auth.users` creates profile. Users cannot update `role`/`status` (column-level via policy `WITH CHECK` + trigger guard).

### addresses

`id`, `user_id → profiles`, `label`, `line1`, `line2`, `city`, `state`, `pincode (6 digits check)`, `is_default`.

### prescriptions

`id`, `user_id`, `label`, `status rx_status`, `document_path` (private storage), `document_mime`, `exam_date`, `valid_until`, `pd_total numeric(4,1)`, `pd_right`, `pd_left`, `extraction jsonb` (AI draft incl. per-field confidence), `source` (ai|manual|user_edited), `confirmed_at`, `ai_run_id`.
Eye data (normalised, constrained):

### prescription_eyes

`prescription_id`, `eye ('right'|'left')`, `sph numeric(4,2)`, `cyl numeric(4,2)`, `axis smallint`, `add_power numeric(3,2)`; PK (prescription_id, eye); CHECKs: sph −20…20, cyl −8…8, axis 0–180 and `(cyl=0 or axis is not null)`, add 0.75–4.00 or null.

### listings

`id`, `seller_id`, `category`, `mode`, `status`, `title`, `description`, `brand`, `model`, `frame_shape`, `frame_material`, `colour`, `lens_width_mm`, `bridge_mm`, `temple_mm`, `condition condition_grade`, `condition_notes`, `price_paise` (0 for donation), `original_price_paise`, `city`, `state`, `tags text[]`, `ai_assisted bool`, `search tsvector (generated)`, `reject_reason`, `published_at`, `reviewed_by`, `reviewed_at`.
Indexes: `(status, published_at desc)`, GIN(search), `(seller_id)`, `(category, status)`.

### listing_images

`id`, `listing_id`, `path`, `position`, `alt`.

### listing_lens_data (seller-declared; only rx categories)

`listing_id PK`, `lens_type`, `coating text`, `pd_total`, `right_sph/cyl/axis/add`, `left_sph/cyl/axis/add`, `source` ('seller_declared'|'document_extracted'), `source_prescription_id nullable`. Same CHECKs as eyes.
Note: columns (not rows) here to make matching queries simple; prescription eyes are rows because they are edited as a unit.

### passports

`id`, `code text unique` (8-char base32), `listing_id unique`, `owner_count int`, `admin_verified bool`, `verified_by`, `verified_at`.

### passport_events

`id`, `passport_id`, `type` (listed, approved, sold, exchanged, donated, condition_updated, admin_verified, flagged), `actor_id`, `data jsonb`, `created_at`. Append-only (no UPDATE/DELETE policy).

### orders / order_items

orders: `id`, `buyer_id`, `seller_id`, `status`, `total_paise`, `ship_to jsonb` (address snapshot), `payment_ref` (fake), `tracking_note`, timestamps.
order_items: `id`, `order_id`, `listing_id`, `price_paise` (snapshot), `title_snapshot`.
Unique partial index: one active order per listing.

### exchange_offers

`id`, `target_listing_id`, `offered_listing_id`, `offerer_id`, `owner_id`, `status`, `note`, `topup_note`. CHECK target ≠ offered, different owners.

### donation_claims

`id`, `listing_id`, `claimant_id`, `reason`, `status`, `decided_by`. Unique (listing_id, claimant_id).

### wishlist_items

`user_id`, `listing_id`, PK both.

### message_threads / messages

threads: `id`, `listing_id`, `buyer_id`, `seller_id`, unique (listing, buyer). messages: `id`, `thread_id`, `sender_id`, `body (≤1000)`, `created_at`.

### reports

`id`, `listing_id`, `reporter_id`, `reason enum`, `note`, `status` (open, resolved, dismissed), `resolved_by`.

### notifications

`id`, `user_id`, `type`, `title`, `link`, `read_at`.

### admin_audit_log

`id`, `admin_id`, `action`, `target_type`, `target_id`, `meta jsonb`, `created_at`. Insert via service layer only; admin-read.

### ai_runs

`id`, `user_id`, `task`, `provider`, `model`, `prompt_version`, `status` (ok, schema_error, timeout, error), `latency_ms`, `tokens_in`, `tokens_out`. **No prompt/response content.**

### rate_limits

`user_id`, `bucket` (e.g. `ai:rx_extract`), `day date`, `count`; PK (user_id, bucket, day).

## 4. RLS policy summary

Helper SQL functions (`security definer`, stable): `is_admin()`, `is_active()`.

| Table                                 | Select                                                                   | Insert                   | Update                                                               | Delete           |
| ------------------------------------- | ------------------------------------------------------------------------ | ------------------------ | -------------------------------------------------------------------- | ---------------- |
| profiles                              | self; admin; public-safe columns via view `public_profiles` (name, city) | trigger                  | self (not role/status); admin                                        | –                |
| addresses                             | owner                                                                    | owner                    | owner                                                                | owner            |
| prescriptions, prescription_eyes      | **owner only**                                                           | owner                    | owner (not once confirmed → create new version)                      | owner            |
| listings                              | `status='published'` (anyone); owner all; admin all                      | owner (active)           | owner while draft/rejected/published(non-price edits limited); admin | owner draft only |
| listing_images, lens_data             | follow parent listing visibility                                         | owner of parent          | owner of parent                                                      | owner of parent  |
| passports, events                     | public if listing published                                              | service only             | service only                                                         | –                |
| orders, order_items                   | buyer, seller, admin                                                     | via `place_order()` only | seller (ship), buyer (receive) through functions                     | –                |
| exchange_offers                       | both parties, admin                                                      | offerer                  | owner (accept/decline), offerer (cancel)                             | –                |
| donation_claims                       | claimant, listing owner, admin                                           | claimant                 | admin                                                                | –                |
| wishlist, notifications               | owner                                                                    | owner/system             | owner                                                                | owner            |
| messages                              | thread participants                                                      | participants             | –                                                                    | –                |
| reports                               | reporter, admin                                                          | any active user          | admin                                                                | –                |
| admin_audit_log, ai_runs, rate_limits | admin / none                                                             | service                  | –                                                                    | –                |

State transitions (listing status, order status) enforced in SQL functions or triggers, not only in app code.

## 5. Storage buckets

| Bucket           | Visibility  | Path                                | Policy                                       |
| ---------------- | ----------- | ----------------------------------- | -------------------------------------------- |
| `listing-images` | public read | `{user_id}/{listing_id}/{uuid}.ext` | write/delete only in own `{user_id}/` prefix |
| `prescriptions`  | **private** | `{user_id}/{uuid}.ext`              | owner read/write; access via signed URL only |

## 6. Seed data

2 admins, 6 customers, ~40 listings across all five categories with images, 5 synthetic prescription documents (PNG/PDF clearly watermarked "SYNTHETIC"), sample orders/exchanges/donations in each state.

## 7. Migration plan

`0001_enums_profiles`, `0002_listings`, `0003_prescriptions`, `0004_passports`, `0005_orders`, `0006_exchange_donation`, `0007_social_admin`, `0008_rls_policies`, `0009_functions_triggers`, `0010_storage`. Each migration includes its RLS. RLS tests (pgTAP or Vitest against local DB) verify cross-user denial.
