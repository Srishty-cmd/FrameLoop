# FrameLoop — Design System

> **STATUS: BRANDING AND UI/UX DESIGN PENDING APPROVAL.**
> The logo, colour palette, typography, brand identity, navbar, sidebar, dashboard layouts and landing page are **not final**. The current interface is a deliberately minimal, neutral **placeholder** used only to test functionality. The approved visual identity and UI designs will be provided before Phase 2. Do not treat anything in the apps' current look as a design decision.

## What exists now (technical scaffolding only)

- **Configurable tokens, placeholder values.** Colours, radius and font stack are CSS variables in `users/src/app/globals.css`, mirrored in `admin/src/index.css` (keep both in sync). Names are stable (`--background`, `--foreground`, `--surface`, `--muted`, `--muted-foreground`, `--border`, `--primary`, `--primary-hover`, `--primary-foreground`, `--accent`, `--accent-soft`, `--destructive`, `--success`, `--warning`, `--ring`, `--radius`). Tailwind utilities (`bg-primary`, `text-muted-foreground`, …) read them through `@theme inline`. Values are neutral greys; **re-skinning means editing these variables only** (and adding fonts when approved).
- **Fonts:** system font stack only (no web fonts loaded). Typography choices pending.
- **Reusable UI primitives** (shadcn-style, copied into each app): `Button`, `Input`, `Label`, `Card`, `Skeleton`, `Alert` in `src/components/ui/`. They use tokens only, no hard-coded colours, so they restyle automatically.
- **Placeholder layout components** (functional, unstyled, easy to replace): `Logo` (plain text), `Navbar`, `Footer`, `DemoBanner`, `DashboardShell` in `users/`; `AdminLayout`, `ProtectedRoute` in `admin/`. Layout components contain navigation logic and auth guards; visual structure can be replaced without touching pages.
- **Not included by decision:** animations, decorative imagery, gradients, final iconography, dark mode.
- `users/components.json` is present so the shadcn CLI can add components later.

## Rules that stay regardless of the final design

These come from the product requirements, not from branding.

- **Accessibility:** keyboard operable, visible focus ring (`:focus-visible` in tokens), labels on all inputs, status never conveyed by colour alone, minimum 44 px tap targets for buttons/inputs, text/background contrast ≥ WCAG AA 4.5:1, honour `prefers-reduced-motion`.
- **Responsive:** works from 360 px width.
- **States:** every data view defines loading, empty, error and success; destructive actions confirm; forms disable submit while pending.
- **Wording:** use "seller-declared" and "extracted from document"; never "certified", "verified power", "genuine" or "UV-safe". A visible disclaimer accompanies prescription data; a demo notice states "no real payments, synthetic data".
- **Formatting:** rupees via `Intl.NumberFormat('en-IN')` (e.g. ₹1,499); money stored as integer paise.
- **Admin separate from customer UI:** different app, visually distinguishable navigation.

## Planned domain components (design pending)

`ListingCard`, `ConditionBadge` (A-D), `MatchBadge` (strong / possible / not suitable, always icon + text), `MatchBreakdown`, `RxForm` (confidence highlighting), `AiSuggestedField`, `PassportCard`, `TrustBadge`, `DisclaimerBanner`, `StatusStepper`, `EmptyState`, `ErrorState`, `AdminTable`. Their visual design will follow the approved identity.

## Handover checklist for the approved design

1. Replace token values in both CSS files (and add approved fonts).
2. Replace `Logo`, `Navbar`, `Footer`, `DashboardShell`, `AdminLayout` and the landing page (`users/src/app/(public)/page.tsx`).
3. Restyle primitives in `src/components/ui/` if the design needs variants.
4. Re-run `npm run lint && npm run typecheck && npm run test && npm run build`, and the Playwright smoke tests.
