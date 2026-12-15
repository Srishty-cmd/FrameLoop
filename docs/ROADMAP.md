# FrameLoop — Roadmap (21 days)

Solo developer, ~4–5 focused hours/day. Architecture as of Phase 1: Express backend + Next.js customer app + Vite admin app (see ARCHITECTURE.md). References below to "Server Actions", "Route Handlers" or "RLS tests" mean: API endpoints in `backend/`, and authorization tests (API-level cross-user denial plus RLS deny-all checks). Each phase ends deployable with a git tag and passing CI. Scope cuts are listed so the schedule can flex without losing the core story: **Rx upload → deterministic match → buy → passport → admin**.

| Phase | Days  | Theme                                                                 |
| ----- | ----- | --------------------------------------------------------------------- |
| 0     | 0     | Planning & docs (this)                                                |
| 1     | 1–3   | Foundation: scaffold, auth, roles, layouts, CI, deploy skeleton       |
| 2     | 4–6   | Listings: schema, CRUD, images, browse/search, moderation basics      |
| 3     | 7–9   | Prescriptions: upload, AI extraction, review/confirm, manual fallback |
| 4     | 10–11 | Matching engine + UI + Rx filter                                      |
| 5     | 12–13 | Orders (simulated), cart, checkout, passport                          |
| 6     | 14–15 | AI listing assistant                                                  |
| 7     | 16–17 | Exchange + donation + wishlist (cut messages if late)                 |
| 8     | 18–19 | Admin panel completion, audit, reports, security hardening            |
| 9     | 20–21 | Testing, seed/demo data, polish, README, deploy, demo script          |

## Phase 2A — Marketplace UI and customer navigation — IMPLEMENTED

Delivered: reusable authenticated customer layout, desktop navigation rail and mobile navigation, central route configuration, `/marketplace` search/categories/filter drawer/sort/pagination, responsive product cards and detail pages, read-only published-listing API, minimum `listings` schema with deny-all RLS, optimized synthetic development imagery, and explicit pending pages for later customer modules.

Intentionally pending: listing creation/moderation, image uploads, wishlist persistence, buy/exchange/donation workflows, prescription matching, AI listing assistance, notifications, messaging, and dashboard redesign. The migration is committed but is not applied automatically to any database.

## Phase 2B — Product details — IMPLEMENTED

Delivered: dynamic `/marketplace/[id]` detail retrieval, browse-state return navigation, responsive gallery and enlarged viewer, declared pricing/specifications/disclosures, public seller summary, seller-declared Rx summary and full safe view, native/copy sharing, scoped transaction controls, loading/not-found/network/missing-image states, and viewport/API coverage.

Intentionally pending: wishlist/report persistence, listing-owner management, transactions/payments, prescription matching, physical lens verification, private document access, passports, related products, and production seed data. The additive migration is committed but is not applied automatically.

## Phase 1 — Foundation (Days 1–3) — IMPLEMENTED

Phase 1 originally shipped with neutral placeholder UI while branding was pending (see DESIGN_SYSTEM.md).

Phase 1.5 update: the Obsidian Monochrome customer landing page and shared authentication flow are implemented. Dashboard, marketplace, and admin designs remain pending and were not changed.

Delivered: npm-workspaces monorepo (`backend/`, `users/`, `admin/`), Express API foundation (env validation, Helmet, CORS allow-list, rate limiting, request logging, Zod validation, central error handling, `/health` + `/ready`, graceful shutdown), Supabase-backed auth (register, login, logout, refresh, session), role-based authorization, Prisma schema + migrations (`profiles`, `admin_audit_log`), deny-all RLS perimeter, storage policy + upload validation, admin provisioning script, customer and admin app shells (placeholder UI), configurable placeholder design tokens, Vitest + Playwright foundation.

Not in Phase 1 (moved/kept for later): CI pipeline and Vercel deployment (planned for Phase 9 or earlier on request), seed data, any marketplace feature.

### Acceptance results

Legend: PASS = verified with evidence; BLOCKED = needs real Supabase credentials that are not available in the development environment; this is not a failure of the code but it is **unverified**.

| #   | Criterion                                        | Result                                                | Evidence                                                                                                                                                                                            |
| --- | ------------------------------------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | All three apps install                           | PASS                                                  | `npm install` succeeds (needs `overrides.bare-fs`)                                                                                                                                                  |
| 2   | All three start on 5000 / 3000 / 3001            | PASS                                                  | `npm run dev`; HTTP 200 on all three                                                                                                                                                                |
| 3   | Backend health endpoint                          | PASS                                                  | `GET /health` → `{success:true,data:{status:"ok"}}`                                                                                                                                                 |
| 4   | Readiness reports dependencies honestly          | PASS                                                  | With placeholder credentials `/ready` → 503, `database:"down"`, `supabaseAuth:"down"`                                                                                                               |
| 5   | Database connection                              | PASS (local Postgres 16); BLOCKED for hosted Supabase | Real connection through Prisma; `/ready` reports `database:"up"`. Hosted project not supplied                                                                                                       |
| 6   | Migrations applied                               | PASS (local); not run on hosted Supabase              | `prisma migrate deploy` applied both migrations to a Supabase-like Postgres (`auth.users`, `anon`, `authenticated`); FK, CHECKs and RLS verified by `tests/db.integration.test.ts`                  |
| 7   | Both frontends can call the backend              | PASS (partial)                                        | CORS headers verified for `:3000` and `:3001` with credentials; browser guest redirects work (Playwright). Authenticated calls unverified                                                           |
| 8   | Customer registration and login                  | PASS (real GoTrue 2.170); BLOCKED for hosted Supabase | Register, login, refresh, logout, duplicate email and wrong password verified over HTTP and in a real browser (Playwright `auth.spec.ts`) against a real Supabase Auth server + Postgres            |
| 9   | Unauthorized users cannot reach protected routes | PASS                                                  | API: 401 for guests on `/users/me`, `/admin/overview`; browser: `/dashboard` and admin `/` redirect to login                                                                                        |
| 10  | Customers cannot access admin APIs               | PASS                                                  | Test: customer token → 403; customer cookie → 401 on admin routes                                                                                                                                   |
| 11  | Admin access                                     | PASS (real GoTrue)                                    | Real `admin:provision` script created an admin plus audit row; admin login and `/admin/overview` 200; customer token 403; customer cannot use admin login; admin cookie rejected on customer routes |
| 12  | Role escalation blocked                          | PASS                                                  | `role` in register/profile body → 400; demoted admin loses access immediately; no admin registration route                                                                                          |
| 13  | Secrets not exposed                              | PASS                                                  | `.env` gitignored; scan of `users/.next/static` and `admin/dist` finds no service key; only `*_API_URL` is public                                                                                   |
| 14  | Production builds                                | PASS                                                  | `npm run build` succeeds for backend, users, admin                                                                                                                                                  |
| 15  | Typecheck and lint                               | PASS                                                  | `npm run typecheck`, `npm run lint` clean                                                                                                                                                           |
| 16  | Automated tests                                  | PASS                                                  | 54 backend (46 + 8 DB integration), 2 users, 2 admin Vitest tests; 7 Playwright tests (4 smoke + 3 auth e2e via Edge)                                                                               |

### Known limitations

Verification used a local Postgres and a local GoTrue server (the open-source Supabase Auth server) because no hosted Supabase project was supplied. Hosted-Supabase specifics remain unverified: Storage buckets (`backend/supabase/storage.sql` was checked for syntax and idempotence only), email-confirmation settings, pooled connection strings (port 6543) and Supabase-side rate limits. Playwright's bundled Chromium failed to launch on the dev machine ("spawn UNKNOWN"); tests pass with `PW_CHANNEL=msedge`.
