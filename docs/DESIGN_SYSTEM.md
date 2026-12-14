# FrameLoop — Design System

> **STATUS: CUSTOMER LANDING AND AUTH DESIGN APPROVED.**
> The Obsidian Monochrome identity now applies to the customer landing page and authentication flow. Customer dashboard, marketplace pages, and the admin application remain outside this approval and must not be redesigned without supplied references.

## Approved customer foundation

- **Tokens.** The customer app uses `#121212` background, `#1A1A1A` secondary background, `#1C1C1C` surface, `#242424` inputs, `#333333` borders, `#A3A3A3` muted text, `#D4D4D4` body text, and white primary controls. Values live in `users/src/app/globals.css` and feed Tailwind utilities through `@theme inline`.
- **Typography:** Manrope for headings and brand communication; Inter for body copy, navigation, controls, and form fields, loaded through `next/font`.
- **Approved routes:** `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, and `/verify-email`.
- **Shared auth composition:** desktop split visual/form layout, one reusable auth card, and a form-first mobile layout.
- **Assets:** local assets live under `users/public/branding` and `users/public/images`; product photography uses optimized WebP and `next/image`.
- **Reusable UI primitives** (shadcn-style, copied into each app): `Button`, `Input`, `Label`, `Card`, `Skeleton`, `Alert` in `src/components/ui/`. They use tokens only, no hard-coded colours, so they restyle automatically.
- **Reusable layout components:** `Logo`, `Navbar`, `LandingHero`, `AuthLayout`, `AuthCard`, form fields, and password visibility controls.
- **Motion:** only short CSS entrance/focus transitions, disabled by `prefers-reduced-motion`.
- `users/components.json` is present so the shadcn CLI can add components later.

## Rules that stay regardless of the final design

These come from the product requirements, not from branding.

- **Accessibility:** keyboard operable, visible focus ring (`:focus-visible` in tokens), labels on all inputs, status never conveyed by colour alone, minimum 44 px tap targets for buttons/inputs, text/background contrast ≥ WCAG AA 4.5:1, honour `prefers-reduced-motion`.
- **Responsive:** works from 360 px width.
- **States:** every data view defines loading, empty, error and success; destructive actions confirm; forms disable submit while pending.
- **Wording:** use "seller-declared" and "extracted from document"; never "certified", "verified power", "genuine" or "UV-safe". A visible disclaimer accompanies prescription data; a demo notice states "no real payments, synthetic data".
- **Formatting:** rupees via `Intl.NumberFormat('en-IN')` (e.g. ₹1,499); money stored as integer paise.
- **Admin separate from customer UI:** different app, visually distinguishable navigation.

## Planned domain components (design still pending)

`ListingCard`, `ConditionBadge` (A-D), `MatchBadge` (strong / possible / not suitable, always icon + text), `MatchBreakdown`, `RxForm` (confidence highlighting), `AiSuggestedField`, `PassportCard`, `TrustBadge`, `DisclaimerBanner`, `StatusStepper`, `EmptyState`, `ErrorState`, `AdminTable`. Their visual design will follow the approved identity.

## Handover checklist for future approved screens

1. Reuse the customer tokens and typography unless a supplied design explicitly extends them.
2. Keep dashboard and domain components modular; do not copy landing/auth markup into later pages.
3. Do not apply customer tokens to `admin/` until an admin design is approved.
4. Re-run `npm run lint && npm run typecheck && npm run test && npm run build`, plus Playwright viewport checks.
