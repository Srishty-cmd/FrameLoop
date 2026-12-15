# FrameLoop — Database Design

Supabase PostgreSQL accessed through **Prisma 7** from the Express backend. Schema source of truth: `backend/prisma/schema.prisma`; history in `backend/prisma/migrations/`. UUID primary keys, `created_at/updated_at timestamptz`. Money in integer paise (`price_paise`).

> **Phase 2A status:** `profiles`, `admin_audit_log`, and the minimum read-only marketplace `listings` table are implemented. Everything else below remains planned. Access control is enforced by the Express API, with deny-all RLS as the direct-access perimeter (see section 4).

## 0. Implemented in Phase 1

| Table             | Columns (summary)                                                                                                                                                                                                         | Notes                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `profiles`        | `id uuid PK` (= `auth.users.id`, FK `ON DELETE CASCADE`), `email unique`, `full_name`, `phone?`, `city?`, `state?`, `avatar_path?`, `role user_role default CUSTOMER`, `status account_status default ACTIVE`, timestamps | CHECKs: lowercase email, name length 1-100, Indian mobile format. Indexes on `role`, `status` |
| `admin_audit_log` | `id uuid default gen_random_uuid()`, `actor_id? FK profiles ON DELETE SET NULL`, `action`, `target_type`, `target_id?`, `meta jsonb`, `created_at`                                                                        | Written by the provisioning script; read-only for the future admin UI                         |

Enums: `user_role` (CUSTOMER, ADMIN), `account_status` (ACTIVE, SUSPENDED). Migrations: `20261211000100_init_profiles` (tables, indexes) and `20261211000200_rls_deny_by_default` (RLS, privilege revocation, FK to `auth.users`, CHECK constraints). The FK to `auth.users` is created conditionally so migrations also run on a plain PostgreSQL shadow database.

### Implemented in Phase 2A

Migration `20261215000100_marketplace_listings` adds `listings` and the uppercase category, condition, mode, and status enums. The minimal retrieval model includes seller ownership, multi-mode listing actions, publication state, title/description/brand/model, filterable frame/lens fields, integer-paise price, one image path, and timestamps. It enforces non-empty modes, donation exclusivity, price constraints, indexes published/category/seller queries, enables RLS, and revokes `anon`/`authenticated` access. Only published rows are exposed by the read API; seller identity is not returned.

Migration `20261215000200_product_details` additively extends `listings` with gallery paths, frame material/colour, condition/accessory/delivery disclosures, optional declared original price, and optional per-eye seller-declared lens values plus PD. Numeric ranges are constrained in SQL. The existing table retains deny-all RLS; no prescription document path or patient identity is stored in these public listing fields. The public detail DTO exposes only the seller display name and city from `profiles`.

Naming note: the planned-design sections below use lowercase enum labels for readability; the implemented enums use UPPERCASE labels (`CUSTOMER`, `ADMIN`) and later enums should follow that.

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

## 4. Database access control (Phase 1 design)

### How Prisma, Supabase and RLS interact

- Supabase exposes every `public` table through its auto-generated REST/GraphQL API to the **public `anon` key** and to logged-in users (`authenticated` role). Row Level Security (RLS) is what protects tables on that path.
- FrameLoop's Express API connects with Prisma using the database's **privileged `postgres` role** (the connection string from the Supabase dashboard). That role **bypasses RLS entirely**. RLS policies written for `auth.uid()` would therefore _never run_ for our API queries and would give a false sense of security.
- Design:
  1. **RLS enabled on every table with no policies for `anon`/`authenticated`** (deny-all) and table privileges revoked from those roles. Anyone calling Supabase directly with the anon key or a user JWT gets nothing.
  2. **The Express API is the only authorized path.** Every query is scoped in the service/repository layer using the id from the authenticated session (`req.auth.userId`) and the role from `profiles.role`.
  3. The service-role key and `DATABASE_URL` live only in `backend/.env`.
- For every new table in later phases: (a) `ENABLE ROW LEVEL SECURITY` in its migration, (b) no client-role policies, (c) access only via repositories that filter by owner, (d) a negative test proving user B cannot read or modify user A's rows.

### Per-resource authorization (enforced in the API)

| Resource                          | Guest          | Customer           | Admin                   |
| --------------------------------- | -------------- | ------------------ | ----------------------- |
| profiles                          | –              | own only           | read all (admin module) |
| listings, passports (later)       | published only | published + own    | all                     |
| prescriptions + documents (later) | –              | **own only**       | none by default         |
| orders (later)                    | –              | as buyer or seller | read / override         |
| admin_audit_log                   | –              | –                  | read                    |

State transitions (listing/order status) will be enforced in SQL functions or triggers plus service checks.

## 5. Storage buckets

Defined in `backend/supabase/storage.sql` (run once in the Supabase SQL editor) and mirrored in `backend/src/storage/policy.ts`.

| Bucket           | Visibility  | Types                | Max size | Path                   |
| ---------------- | ----------- | -------------------- | -------- | ---------------------- |
| `product-images` | public read | jpeg, png, webp      | 5 MB     | `{user_id}/{uuid}.ext` |
| `prescriptions`  | **private** | jpeg, png, webp, pdf | 5 MB     | `{user_id}/{uuid}.ext` |
| `avatars`        | public read | jpeg, png, webp      | 2 MB     | `{user_id}/{uuid}.ext` |

No `storage.objects` policies exist for `anon`/`authenticated`: browsers cannot list, upload or delete directly. Uploads go through the API, which validates MIME type, size and **magic bytes**, picks a random object name and writes with the service-role key. Private files are served only through signed URLs (60 s default, 300 s max) created after the API has checked ownership. Only synthetic prescriptions are used in the demo.

## 6. Seed data

2 admins, 6 customers, ~40 listings across all five categories with images, 5 synthetic prescription documents (PNG/PDF clearly watermarked "SYNTHETIC"), sample orders/exchanges/donations in each state.

## 7. Migration plan

Done in Phase 1: `init_profiles`, `rls_deny_by_default`. Planned: `0002_listings`, `0003_prescriptions`, `0004_passports`, `0005_orders`, `0006_exchange_donation`, `0007_social_admin`, `0008_rls_policies`, `0009_functions_triggers`, `0010_storage`. Each migration includes its RLS. RLS tests (pgTAP or Vitest against local DB) verify cross-user denial.
