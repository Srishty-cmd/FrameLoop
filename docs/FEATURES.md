> **Design status:** customer landing, authentication, shared customer navigation, and marketplace routes use the approved Obsidian Monochrome design. Dashboard content and admin design remain pending.

# FrameLoop — Features, Pages and Workflows

Priority: **P0** = MVP must, **P1** = should (if time), **P2** = stretch.

## 1. Page inventory

### Phase 2A authenticated customer navigation

`/dashboard`, `/marketplace`, `/sell`, `/exchange`, `/donate`, `/wishlist`, `/orders`, `/ai-studio`, `/messages`, and `/settings` share the customer layout. `/marketplace` and `/marketplace/[id]` are implemented; the remaining new module routes are explicitly labelled pending except the pre-existing dashboard/profile pages. `/prescription-match` is navigation-only and makes no fabricated match or medical-suitability claim.

The Phase 2A marketplace supports debounced search, URL-synchronized categories and filters, server sorting/pagination, total counts, listing details, responsive cards, and loading/empty/error states. Wishlist persistence, listing creation, transactions, messaging, and prescription matching remain assigned to later phases; their controls are disabled or pending.

### Phase 2B product details

`/marketplace/[id]` now provides a responsive image gallery, declared price comparison, category-specific specifications, public seller display name/city, disclosures, allowed transaction modes, sharing, and seller-declared lens information when the category is powered. `/marketplace/[id]/prescription` provides the complete declared values and safety notice without exposing a private prescription document. Browse-state return links are carried from product cards. Wishlist/report persistence and transaction actions remain explicitly pending.

### Public (Guest)

| Route                                   | Purpose                                        | Pri |
| --------------------------------------- | ---------------------------------------------- | --- |
| `/`                                     | Landing, featured listings, how it works       | P0  |
| `/browse`                               | Search, filter, sort listings                  | P0  |
| `/listings/[id]`                        | Listing detail, passport summary, match widget | P0  |
| `/passport/[code]`                      | Public Eyewear Passport                        | P0  |
| `/donate`                               | Donation listings + how donation works         | P1  |
| `/how-it-works`, `/safety`              | Explainer, AI limits and disclaimers           | P0  |
| `/login`, `/signup`, `/forgot-password` | Auth                                           | P0  |

### Customer (`/dashboard/*`, auth required)

| Route                                           | Purpose                                      | Pri |
| ----------------------------------------------- | -------------------------------------------- | --- |
| `/dashboard`                                    | Overview: activity, matches, pending actions | P0  |
| `/dashboard/prescriptions` (+`/new`, `/[id]`)   | Upload, review extraction, manage            | P0  |
| `/dashboard/matches`                            | Matches for saved prescription               | P0  |
| `/dashboard/listings` (+`/new`, `/[id]/edit`)   | Seller area                                  | P0  |
| `/dashboard/orders` (`purchases`, `sales` tabs) | Orders                                       | P0  |
| `/dashboard/exchanges`                          | Offers sent/received                         | P1  |
| `/dashboard/donations`                          | Donated items, claims                        | P1  |
| `/dashboard/wishlist`                           | Saved listings                               | P1  |
| `/dashboard/messages`                           | Per-listing threads                          | P1  |
| `/dashboard/profile`                            | Profile, addresses                           | P0  |
| `/cart`, `/checkout`, `/orders/[id]`            | Purchase flow (simulated payment)            | P0  |

### Admin (separate app `admin/` on port 3001; paths below are relative to that app, shown with the historical `/admin` prefix; admin role only, API under `/api/v1/admin/*`)

| Route              | Purpose                                    | Pri |
| ------------------ | ------------------------------------------ | --- |
| `/admin`           | Stats overview                             | P0  |
| `/admin/listings`  | Moderation queue (approve/reject/takedown) | P0  |
| `/admin/users`     | View, suspend                              | P0  |
| `/admin/passports` | Verify/flag passports                      | P1  |
| `/admin/donations` | Approve claims                             | P1  |
| `/admin/orders`    | Overview, status override                  | P1  |
| `/admin/reports`   | User reports of listings                   | P1  |
| `/admin/audit`     | Audit log                                  | P1  |

Utility: `404`, `403`, error boundary, loading skeletons.

## 2. Feature requirements

### F1 Auth & profile (P0)

> Phase 1 note: authentication is mediated by the Express API (httpOnly cookies); `profiles` rows are created by the API on registration/first login (not a DB trigger); admins are provisioned by CLI only.

- Supabase Auth email/password; email verification on; Google OAuth P1.
- Password recovery, reset, and verification resend are mediated by the Express API; tokens are never stored in browser storage.
- `profiles` row auto-created by trigger; role default `customer`.
- Admin promoted by DB seed/SQL only — never via UI.
- **Done when:** guest hitting `/dashboard` redirects to login; customer calling `/api/v1/admin/*` gets 403, and the admin app only accepts admin sign-ins (Phase 1: implemented).

### F2 Listings (P0)

- Fields: category, title, brand, model, frame material/shape/colour/size (lens width–bridge–temple), condition grade (A/B/C/D), price (INR), original price (optional), mode (`sale` | `exchange` | `donation`), city/state, 1–6 images (≤5 MB, jpeg/png/webp).
- Prescription fields (only for prescription categories): per-eye sph/cyl/axis/add, PD, lens type, lens coating; **seller-declared** badge.
- Lifecycle: `draft → pending_review → published → reserved → closed` (closed = sold, exchanged or donated, recorded as a passport event); `rejected`, `removed`.
- Auto-publish vs. moderation: all listings go to `pending_review` (admin approves). Seeded demo data pre-approved.
- **Done when:** seller creates, edits, submits; admin approves; listing appears in browse; sold listing leaves browse.

### F3 Search & filter (P0)

- Text search (Postgres FTS on title/brand/model), filters: category, mode, price range, brand, condition, frame shape, city, "prescription-compatible with my Rx" (P0).
- Sort: newest, price asc/desc, best match (when Rx selected).
- Server-side pagination.

### F4 Prescription extraction (P0)

- Upload PDF/JPG/PNG (≤5 MB) to **private** bucket.
- Server calls AI provider → returns structured JSON validated by Zod.
- Each field has `confidence` (0–1); fields <0.8 highlighted.
- User **must review and confirm** before the record becomes usable. Edits tracked (`source: ai|user_edited`).
- Fields: patient name (optional), date, per-eye sph/cyl/axis/add, PD (single/dual), prescriber (optional), validity.
- Validation rules (deterministic, post-AI): sph −20…+20 step 0.25; cyl −8…+8 step 0.25; axis 0–180 integer required iff cyl≠0; add 0.75–4.00; PD 20–40 per eye / 50–80 total.
- Fallback to manual entry form when extraction fails or AI disabled.
- **Done when:** synthetic Rx image → editable form prefilled → confirm → saved; invalid values blocked.

### F5 Deterministic matching (P0)

Pure TypeScript function, no AI, fully unit-tested. Input: confirmed Rx + listing's declared lens data. Output: `{ score 0–100, verdict, perField[], reasons[] }`.

| Check                       | Rule                                                                       |
| --------------------------- | -------------------------------------------------------------------------- |
| Sphere (per eye)            |                                                                            | Δ   | ≤0.25 exact · ≤0.50 close · >0.50 mismatch |
| Cylinder                    | same thresholds                                                            |
| Axis                        | Only if cyl≠0 on both; Δ ≤10° ok, ≤20° close, else mismatch (circular 180) |
| Add (progressives/bifocals) |                                                                            | Δ   | ≤0.25 ok                                   |
| PD                          |                                                                            | Δ   | ≤2 mm ok, ≤4 close                         |
| Lens type                   | single vision/bifocal/progressive must equal                               |
| Frame size                  | Optional comparison to user's saved frame size                             |

Verdicts: `Strong match` (≥85 and no mismatch), `Possible match` (60–84), `Not suitable` (any hard mismatch: lens type, sphere/cyl >0.50). Weights fixed in a config constant. Every verdict lists human-readable reasons ("Right sphere −2.00 vs −2.25: close, Δ0.25"). Always shows disclaimer.

- Non-prescription listings: matching only compares frame size/shape if user set preferences; otherwise "N/A".
- Frame-only listings (no lenses): shown as "Lens replacement required" — never matched on power.

### F6 AI listing assistant (P0)

- Seller uploads photos + optional notes → AI suggests: title, description, category, brand guess, colour, shape, material, condition grade with rationale, tags.
- All suggestions are **editable drafts**, labelled "AI suggested". Brand shown as "seller-declared"; AI never asserts authenticity or UV protection.
- Output Zod-validated; prompt injection hardened (photos/notes treated as data).
- Rate limited per user.

### F7 Eyewear Passport (P0)

Public page per listing/item at `/passport/[code]` with QR:

- Identity: short code, category, brand/model (seller-declared)
- Ownership history count (anonymised: "Owner 2 of 3")
- Condition grade + photos timeline
- Lens data (seller-declared) + "Prescription source: seller-declared / document-extracted"
- Events: listed, sold, exchanged, donated, verified by admin
- Trust badges: `Admin reviewed`, `Document extracted (not certified)`
- Clear "Not verified" notices for UV and authenticity.
- Created at first publish; appended on each transfer.

### F8 Orders (simulated) (P0)

- Cart (single-seller per order for simplicity), address, mock payment screen ("Pay ₹X — simulated"), order states: `placed → confirmed → shipped → delivered`, `cancelled`.
- Seller marks shipped (enter tracking text); buyer marks received.
- No real money movement. Stock decremented atomically (DB function).

### F9 Exchange (P1)

- Buyer offers one of own published items for a listing flagged `exchange`; optional top-up note (no payment).
- Seller accepts/declines; on accept both listings → `reserved`; both confirm completion → passports updated.

### F10 Donation (P1)

- Donor lists with mode `donation` (price 0). Claimants submit a request with short reason. Admin approves one claimant; donor ships/hands over; completion updates passport.
- Admin-moderated to prevent abuse (limit 3 active claims per user).

### F11 Wishlist & messages (P1)

- Heart toggle; simple threaded messages per listing (polling or refresh-on-send, no websockets). Basic profanity/contact-info warning optional (P2).

### F12 Admin panel (P0/P1)

- Moderation queue with reason on reject; takedown; user suspend; audit log of admin actions; stats cards (users, listings by status, orders, extraction success rate).

### F13 Reports (P1)

- "Report listing" form (reason enum + note) → admin queue.

## 3. Key user workflows

**W1 Find a match.** Sign up → upload synthetic Rx → AI extracts → review/edit/confirm → open Matches → results ranked with reason breakdown → open listing → add to cart.

**W2 Sell.** Dashboard → New listing → upload photos → "AI suggest" → edit → add declared lens data → submit → `pending_review` → admin approves → published + passport created → order arrives → mark shipped.

**W3 Buy.** Browse → listing → cart → address → simulated pay → order confirmed → seller ships → buyer confirms delivery → passport transfer event.

**W4 Exchange.** Listing (exchange mode) → "Offer exchange" → choose own item → seller accepts → both ship (simulated) → both confirm → passports updated.

**W5 Donate.** Create donation listing → admin approves → claimant requests → admin picks claimant → donor marks handed over → claimant confirms.

**W6 Moderate.** Admin → queue → inspect → approve/reject with reason → audit log entry; user notified in dashboard.

## 4. Notifications (P1)

In-app notification list only (table + bell). Email via Supabase Auth only; no custom email in MVP.

## 5. Acceptance summary

See `ROADMAP.md` for per-phase acceptance criteria.
