# FrameLoop — Project Scope

AI-powered circular eyewear marketplace for India. Final-year CS portfolio project, solo developer, ~21-day MVP.

## Problem

Eyewear is expensive, frequently outgrown or outdated (prescription changes, style changes), and usually discarded. There is no trusted Indian channel for reselling, exchanging or donating it, and buyers can't easily judge whether a pre-owned prescription pair suits them.

## Objectives

1. Buy, sell, exchange and donate pre-owned eyewear.
2. AI-assisted prescription document extraction (with mandatory human confirmation).
3. Deterministic, explainable prescription matching.
4. AI-assisted listing generation (seller reviews before publishing).
5. Digital Eyewear Passport per item.
6. One unified customer dashboard.
7. Separate, role-protected admin panel.
8. Secure, responsive, publicly deployed.

## Categories

Prescription spectacles · Prescription sunglasses · Non-prescription sunglasses · Optical frames (no lenses) · Fashion eyewear.

## Roles

| Role     | Capability                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------- |
| Guest    | Browse, search, view listings and passports, view donation listings                                                 |
| Customer | Everything a guest can, plus buy, sell, exchange, donate, claim donations, manage prescriptions, wishlist, messages |
| Admin    | Moderation, user management, passport verification, reports, platform stats. Separate admin application (`admin/`)  |

One customer account performs all buyer/seller/exchange/donor activity. No separate seller accounts or dashboards.

## In scope (MVP)

- Auth (email + password, Google optional), profile, addresses
- Listings CRUD with image upload, draft/pending/published lifecycle
- Search, filter, sort
- Prescription upload → AI extraction → user confirmation → stored structured record
- Prescription-to-listing matching with per-field explanation
- AI listing assistant (title, description, category, condition, tags from photos + seller input)
- Eyewear Passport (public page + QR)
- Cart/checkout with **simulated** payment, orders, order status
- Exchange offers (item-for-item, optional top-up note)
- Donations (list as donation, claim request, admin-approved handover)
- Wishlist, in-app listing messages (simple)
- Admin: moderation queue, users, reports, orders overview, audit log
- Tests (Vitest unit, Playwright e2e on critical flows), CI, public deployment

## Out of scope

- Real payments, payouts, KYC, shipping-carrier integration
- Native/mobile apps, microservices, multiple seller dashboards
- Real-time chat infrastructure, recommendation ML, auctions
- Real customer prescriptions (synthetic only), multi-language UI, multi-currency
- Physical inspection or lab verification

## Safety boundaries (non-negotiable)

AI **may**: extract fields from a prescription document, flag unreadable/inconsistent values, draft listing text.

AI **must not**: certify physical lens power, medical suitability, UV protection, or brand authenticity. These are shown only as **seller-declared** claims with a visible disclaimer. Matching output is informational, not medical advice. UI states: "Consult a licensed optometrist before using any prescription eyewear."

Demo data: synthetic prescription documents only; simulated transactions only; a persistent "Demo — no real payments" banner.

## Success criteria

- A reviewer can complete the full loop on the deployed site in <10 minutes: sign up → upload synthetic prescription → see matches with explanations → buy (simulated) → seller lists with AI assist → passport page → admin moderates.
- Role isolation proven by tests (API authorization + deny-all RLS perimeter).
- README with architecture diagram, screenshots, setup, and demo credentials.

## Delivery structure

One Git repository, three applications: `backend/` (Express API and future AI engine), `users/` (customer marketplace and dashboard), `admin/` (admin panel). No separate seller/buyer/donor/exchange apps.

## Assumptions

- Currency INR; India-only addresses (PIN code validation).
- Free tiers: Supabase, Vercel, one LLM provider.
- Single developer, ~4–5 productive hours/day.
