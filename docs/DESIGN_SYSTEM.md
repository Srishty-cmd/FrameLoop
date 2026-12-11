# FrameLoop — Design System

Principles: **trustworthy, clear, sustainable.** Calm and editorial, not flashy. Mobile-first (India: majority mobile). Honest about AI limits.

## Foundations

- **Stack:** Tailwind CSS 4 tokens via CSS variables (shadcn "new-york" style components, hand-copied; `components.json` is present for the shadcn CLI), `lucide-react` icons. Tokens live in `users/src/app/globals.css` and are mirrored in `admin/src/index.css`; change both together.
- **Colour (implemented in Phase 1, warm ivory + deep forest green):**

  | Token                                       | Value                             | Use                              | Contrast            |
  | ------------------------------------------- | --------------------------------- | -------------------------------- | ------------------- |
  | `--background`                              | `#FAF7F0` warm ivory              | Page                             | –                   |
  | `--foreground`                              | `#1B2420` ink                     | Text                             | ~15:1 on ivory      |
  | `--surface`                                 | `#FFFFFF`                         | Cards, inputs                    | –                   |
  | `--muted` / `--muted-foreground`            | `#F1ECE1` / `#5A645D`             | Subtle surfaces / secondary text | 5.6:1 on ivory      |
  | `--border`                                  | `#E3DDD0`                         | Dividers                         | –                   |
  | `--primary`                                 | `#1F4D3A` deep forest green       | Buttons, links, admin sidebar    | 9:1 with ivory text |
  | `--primary-hover`                           | `#173B2C`                         | Hover                            | –                   |
  | `--accent`                                  | `#B8893B` brass                   | Decorative only (not for text)   | –                   |
  | `--destructive` / `--success` / `--warning` | `#B3261E` / `#1E7B4B` / `#9A5B00` | States                           | ≥ 4.5:1 on ivory    |

  Dark mode: not planned for the MVP.

- **Typography:** Inter (UI) and Fraunces (headings). Customer app loads both via `next/font`; admin via `@fontsource-variable`. Body 16 px.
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
- **Admin layout (implemented):** separate app (`admin/`), forest-green sidebar with an "Admin" badge, top bar with the signed-in email and log out; never mixed with customer navigation.

## Content & tone

Plain English, short sentences. Rupee formatting `₹1,499` (Indian grouping via `Intl.NumberFormat('en-IN')`). Use "seller-declared" and "extracted from document" — never "certified", "verified power", "genuine" or "UV-safe" unless admin-verified for non-medical facts (e.g. photos reviewed).

## Accessibility

Keyboard operable, visible focus ring, labels on all inputs, `aria-live` for toasts/extraction progress, alt text on images, status never by colour alone, min tap target 44 px, form errors inline and summarised.

## States

Every data view defines: loading (skeleton), empty, error, success. Every destructive action has confirm dialog. Forms: inline validation on blur, disabled submit while pending.

## Imagery

User photos, `next/image` with fixed aspect (4:3 cards, 1:1 thumbs), blur placeholder, max 6 per listing. Logo: simple wordmark "FrameLoop" with loop-glasses glyph (SVG, to design in Phase 1).
