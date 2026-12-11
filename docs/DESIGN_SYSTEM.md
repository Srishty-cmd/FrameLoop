# FrameLoop — Design System

Principles: **trustworthy, clear, sustainable.** Calm and editorial, not flashy. Mobile-first (India: majority mobile). Honest about AI limits.

## Foundations

- **Stack:** Tailwind CSS tokens via CSS variables (shadcn theme), `lucide-react` icons.
- **Colour (proposed, adjust at Phase 1 approval):**
  | Token                                                     | Light                | Use                      |
  | --------------------------------------------------------- | -------------------- | ------------------------ |
  | `--primary`                                               | Deep teal `#0F5E5C`  | Primary actions, links   |
  | `--accent`                                                | Warm amber `#E8A33D` | Highlights, "eco" badges |
  | `--background`                                            | `#FAFAF7`            | Page                     |
  | `--foreground`                                            | `#17211F`            | Text                     |
  | `--muted`                                                 | `#EEF1EE`            | Surfaces                 |
  | `--destructive`                                           | `#B3261E`            | Errors                   |
  | `--success`                                               | `#1E7B4B`            | Strong match, delivered  |
  | `--warning`                                               | `#B26A00`            | Close match, caution     |
  | Dark mode: P2. All text/background pairs ≥ WCAG AA 4.5:1. |
- **Typography:** Inter (UI) + a display face for headings (e.g. Fraunces) via `next/font`. Scale: 12/14/16/18/20/24/30/36. Body 16 px, line-height 1.5.
- **Spacing:** 4-pt grid. **Radius:** 8 px default, 12 px cards, full for pills. **Shadows:** one subtle card shadow, one overlay.
- **Breakpoints:** Tailwind defaults; design at 360, 768, 1280.
- **Motion:** 150–200 ms ease-out; respect `prefers-reduced-motion`.

## Components (shadcn base)

Button, Input, Textarea, Select, Checkbox, RadioGroup, Switch, Label, Form, Dialog, Sheet (mobile filters), DropdownMenu, Tabs, Table, Badge, Card, Avatar, Skeleton, Toast (sonner), Tooltip, Pagination, Breadcrumb, Alert.

### Domain components

| Component                  | Notes                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| `ListingCard`              | Image, title, brand, price (₹), condition badge, mode badge, wishlist heart, match chip         |
| `ConditionBadge`           | A–D with tooltip legend                                                                         |
| `MatchBadge`               | Strong (green) / Possible (amber) / Not suitable (red) — always icon + text, never colour alone |
| `MatchBreakdown`           | Per-field table with Δ values and plain-language reasons                                        |
| `RxForm`                   | Right/left grid, confidence highlighting (<0.8 amber outline + "check this")                    |
| `AiSuggestedField`         | Wraps input with "AI suggested" tag until user edits                                            |
| `PassportCard`             | Code, QR, timeline, trust badges                                                                |
| `TrustBadge`               | `Admin reviewed`, `Seller-declared`, `Document extracted (not certified)`                       |
| `DisclaimerBanner`         | Medical/AI limits; persistent where Rx data shown                                               |
| `DemoBanner`               | "Demo — simulated payments, synthetic data" site-wide                                           |
| `StatusStepper`            | Order/exchange/donation progress                                                                |
| `EmptyState`, `ErrorState` | Illustration-free, with next-action button                                                      |
| `AdminTable`               | Sortable, filterable, row actions with confirm dialog                                           |

## Layouts

- **Public layout:** top nav (logo, search, Browse, Donate, Sell, account), footer (safety, how it works).
- **Dashboard layout:** sidebar (desktop) / bottom tabs or sheet (mobile) — Overview, Prescriptions, Matches, Listings, Orders, Exchanges, Donations, Wishlist, Messages, Profile.
- **Admin layout:** visually distinct (dark sidebar, "Admin" label), separate nav; never mixed with customer nav.

## Content & tone

Plain English, short sentences. Rupee formatting `₹1,499` (Indian grouping via `Intl.NumberFormat('en-IN')`). Use "seller-declared" and "extracted from document" — never "certified", "verified power", "genuine" or "UV-safe" unless admin-verified for non-medical facts (e.g. photos reviewed).

## Accessibility

Keyboard operable, visible focus ring, labels on all inputs, `aria-live` for toasts/extraction progress, alt text on images, status never by colour alone, min tap target 44 px, form errors inline and summarised.

## States

Every data view defines: loading (skeleton), empty, error, success. Every destructive action has confirm dialog. Forms: inline validation on blur, disabled submit while pending.

## Imagery

User photos, `next/image` with fixed aspect (4:3 cards, 1:1 thumbs), blur placeholder, max 6 per listing. Logo: simple wordmark "FrameLoop" with loop-glasses glyph (SVG, to design in Phase 1).
