# FrameLoop — Roadmap (21 days)

Solo developer, ~4–5 focused hours/day. Architecture as of Phase 1: Express backend + Next.js customer app + Vite admin app (see ARCHITECTURE.md). References below to "Server Actions", "Route Handlers" or "RLS tests" mean: API endpoints in `backend/`, and authorization tests (API-level cross-user denial plus RLS deny-all checks). Each phase ends deployable with a git tag and passing CI. Scope cuts are listed so the schedule can flex without losing the core story: **Rx upload → deterministic match → buy → passport → admin**.

| Phase | Days                            | Theme                                                                 |
| ----- | ------------------------------- | --------------------------------------------------------------------- |
| 0     | 0                               | Planning & docs (this)                                                |
| 1     | 1–3                             | Foundation: scaffold, auth, roles, layouts, CI, deploy skeleton       |
| 2     | 4–6                             | Listings: schema, CRUD, images, browse/search, moderation basics      |
| 3     | 7–9                             | Prescriptions: upload, AI extraction, review/confirm, manual fallback |
| 4     | 10–11                           | Matching engine + UI + Rx filter                                      |
| 5     | Database connection             | PASS (local Postgres 16) / BLOCKED (hosted Supabase)                  | Real connection verified through Prisma; `/ready` reports `database:"up"`. Hosted Supabase project not supplied                                                                                                              |
| 6     | Migrations applied              | PASS (local)                                                          | `prisma migrate deploy` applied both migrations to a Supabase-like Postgres (with `auth.users`, `anon`, `authenticated`); FK, CHECKs and RLS verified by `tests/db.integration.test.ts`. Not yet run against hosted Supabase |
| 7     | 16–17                           | Exchange + donation + wishlist (cut messages if late)                 |
| 8     | Customer registration and login | PASS (real GoTrue 2.170) / BLOCKED (hosted Supabase)                  | Register, login, refresh, logout, duplicate-email and wrong-password verified over HTTP and in a real browser (Playwright `auth.spec.ts`) against a real Supabase Auth server (GoTrue) + Postgres                            |
| 9     | 20–21                           | Testing, seed/demo data, polish, README, deploy, demo script          |

## Phase 1 — Foundation (Days 1–3) — IMPLEMENTED

Design note: branding and UI/UX are **pending approval**; Phase 1 UI is a neutral placeholder (see DESIGN_SYSTEM.md). The approved design is expected before Phase 2 and is a prerequisite for Phase 2 UI work.

Delivered: npm-workspaces monorepo (`backend/`, `users/`, `admin/`), Express API foundation (env validation, Helmet, CORS allow-list, rate limiting, request logging, Zod validation, central error handling, `/health` + `/ready`, graceful shutdown), Supabase-backed auth (register, login, logout, refresh, session), role-based authorization, Prisma schema + migrations (`profiles`, `admin_audit_log`), deny-all RLS perimeter, storage policy + upload validation, admin provisioning script, customer and admin app shells (placeholder UI), configurable placeholder design tokens, Vitest + Playwright foundation.

Not in Phase 1 (moved/kept for later): CI pipeline and Vercel deployment (planned for Phase 9 or earlier on request), seed data, any marketplace feature.

### Acceptance results

Legend: PASS = verified with evidence; BLOCKED = needs real Supabase credentials that are not available in the development environment; this is not a failure of the code but it is **unverified**.

| #   | Criterion                                        | Result             | Evidence                                                                                                                                                                                         |
| --- | ------------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | All three apps install                           | PASS               | `npm install` succeeds (needs `overrides.bare-fs`)                                                                                                                                               |
| 2   | All three start on 5000 / 3000 / 3001            | PASS               | `npm run dev`; HTTP 200 on all three                                                                                                                                                             |
| 3   | Backend health endpoint                          | PASS               | `GET /health` → `{success:true,data:{status:"ok"}}`                                                                                                                                              |
| 4   | Readiness reports dependencies honestly          | PASS               | With placeholder credentials `/ready` → 503, `database:"down"`, `supabaseAuth:"down"`                                                                                                            |
| 5   | Database connection with real credentials        | BLOCKED            | No Supabase project/credentials supplied                                                                                                                                                         |
| 6   | Migrations applied to a real database            | BLOCKED            | SQL generated with `prisma migrate diff`; not run against Postgres (Docker daemon unavailable)                                                                                                   |
| 7   | Both frontends can call the backend              | PASS (partial)     | CORS headers verified for `:3000` and `:3001` with credentials; browser guest redirects work (Playwright). Authenticated calls unverified                                                        |
| 8   | Customer registration and login (real Supabase)  | BLOCKED            | Logic verified with an in-memory auth provider (21 API tests); real Supabase not exercised                                                                                                       |
| 9   | Unauthorized users cannot reach protected routes | PASS               | API: 401 for guests on `/users/me`, `/admin/overview`; browser: `/dashboard` and admin `/` redirect to login                                                                                     |
| 10  | Customers cannot access admin APIs               | PASS               | Test: customer token → 403; customer cookie → 401 on admin routes                                                                                                                                |
| 11  | Admin access                                     | PASS (real GoTrue) | Real `admin:provision` script created an admin and audit row; admin login + `/admin/overview` 200; customer token 403; customer cannot use admin login; admin cookie rejected on customer routes |
| 12  | Role escalation blocked                          | PASS               | `role` in register/profile body → 400; demoted admin loses access immediately; no admin registration route                                                                                       |
| 13  | Secrets not exposed                              | PASS               | `.env` gitignored; scan of `users/.next/static` and `admin/dist` finds no service key; only `*_API_URL` is public                                                                                |
| 14  | Production builds                                | PASS               | `npm run build` succeeds for backend, users, admin                                                                                                                                               |
| 15  | Typecheck and lint                               | PASS               | `npm run typecheck`, `npm run lint` clean                                                                                                                                                        |
| 16  | Automated tests                                  | PASS               | 54 backend (46 + 8 DB integration) + 2 users + 2 admin Vitest tests; 7 Playwright tests (4 smoke + 3 auth e2e via Edge)                                                                          |

### Known limitations

Verification used a local Postgres and a local GoTrue server (the open-source Supabase Auth server) because no hosted Supabase project was supplied. Hosted-Supabase specifics remain unverified: Storage buckets (`backend/supabase/storage.sql` was checked for syntax/idempotence only), email confirmation settings, pooled connection strings (port 6543), and Supabase-side rate limits. Playwright's bundled Chromium failed to launch on the dev machine ("spawn UNKNOWN"); tests pass with `PW_CHANNEL=msedge`.
Real-Supabase flows (5, 6, 8, full 11) must be verified by the project owner after following the README setup. Playwright's bundled Chromium failed to launch on the dev machine ("spawn UNKNOWN"); tests pass with `PW_CHANNEL=msedge`.

## Phase 2 — Listings (Days 4–6)

- Migrations: listings, images, lens data, passports shell; storage bucket + policies.
- Seller create/edit/submit flow; image upload with validation; browse page with FTS, filters, pagination; listing detail.
- Admin moderation queue (approve/reject).
- **Acceptance:** seller→admin→public flow end-to-end; RLS tests prove customer B can't edit customer A's listing and guests can't see drafts; Playwright covers the flow.

## Phase 3 — Prescriptions (Days 7–9)

- AI gateway + provider interface + mock provider + one real provider; `ai_runs`, rate limit.
- Private bucket; upload; extraction route; review form with confidence highlighting; deterministic validation; confirm; manual entry fallback.
- 5 synthetic Rx documents.
- **Acceptance:** all 5 synthetic docs extract and confirm (mock in CI, real provider manually); invalid values blocked; another user can't read the document (RLS + signed-URL test); AI failure falls back gracefully.

## Phase 4 — Matching (Days 10–11)

- Pure `matchPrescription()` with config weights; ≥25 unit cases (boundaries, circular axis, missing data, frame-only).
- Matches page, `MatchBadge`/`MatchBreakdown`, browse filter "fits my Rx", sort by match.
- **Acceptance:** documented table of expected verdicts passes; every verdict shows reasons and the disclaimer; no AI involved in scoring (test asserts no provider import).

## Phase 5 — Orders & Passport (Days 12–13)

- `place_order` DB function; cart; address; simulated pay; order status flow; seller ship/buyer receive.
- Passport page + QR + events; owner count on transfer.
- **Acceptance:** two concurrent checkouts of one listing → exactly one succeeds (test); passport shows transfer event; sold listing leaves browse.

## Phase 6 — AI listing assistant (Days 14–15)

- Photos+notes → draft fields; `AiSuggestedField`; prompt-injection test cases; rate limit.
- **Acceptance:** suggestion populates form, nothing saved/published automatically; output never includes authenticity/UV/power claims (schema + test with adversarial notes).

## Phase 7 — Exchange, donation, wishlist (Days 16–17)

- Exchange offer/accept/complete; donation claim + admin approval; wishlist; (messages P1 if time).
- **Acceptance:** each workflow W4/W5 completes with passport events; invalid transitions rejected at DB level.

## Phase 8 — Admin & hardening (Days 18–19)

- Users, passports verify, donations, orders, reports, audit log, stats; security headers/CSP; upload magic-byte checks; dependency audit; error boundaries.
- **Acceptance:** security checklist (below) fully ticked; every admin action produces an audit row.

## Phase 9 — Ship (Days 20–21)

- Seed script, e2e on 4 critical flows, accessibility pass (axe), Lighthouse ≥ 90 perf/a11y on browse, screenshots, README, architecture diagram, 5-minute demo script, short Loom/GIF.
- **Acceptance:** fresh-clone setup works from README; production smoke test passes; demo script rehearsed.

## Security checklist (gate for Phase 8)

- [ ] RLS enabled on all tables, tested for cross-user denial
- [ ] No secrets in repo/client bundle; `.env.example` only
- [ ] All inputs Zod-validated; AI output Zod-validated
- [ ] Prescription bucket private; signed URLs short-lived
- [ ] Role changes impossible from client
- [ ] Rate limits on AI endpoints
- [ ] Security headers present
- [ ] Admin actions audited
- [ ] Disclaimers present wherever Rx/passport/AI output appears

## Risk register

| Risk                       | Mitigation                                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| AI quota/latency           | Mock provider fallback; manual entry path                                                           |
| Scope creep                | P0/P1/P2 tags; cut order: messages → notifications → Google OAuth → exchange top-up → admin reports |
| RLS complexity             | Write policies with migration; test early (Phase 2)                                                 |
| Image-heavy storage limits | Client-side resize, 6 images max                                                                    |
| Time slip                  | Phases 6–7 compressible; Phases 1–5 + 8 are the core                                                |

## Definition of done (per feature)

Zod schema · server guard + RLS · loading/empty/error states · responsive · unit/e2e test where in the critical path · docs updated.
