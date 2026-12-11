# FrameLoop — Roadmap (21 days)

Solo developer, ~4–5 focused hours/day. Each phase ends deployable with a git tag and passing CI. Scope cuts are listed so the schedule can flex without losing the core story: **Rx upload → deterministic match → buy → passport → admin**.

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

## Phase 1 — Foundation (Days 1–3)

- Next.js + TS strict + Tailwind + shadcn; ESLint/Prettier; env validation.
- Supabase project; `profiles` + trigger + RLS; auth pages; middleware guards; `requireUser/requireAdmin`.
- Public/dashboard/admin layouts with placeholder pages and nav; `DemoBanner`.
- GitHub Actions (lint, typecheck, test, build); Vercel deploy.
- **Acceptance:** sign up/in/out works on deployed URL; `/dashboard` redirects guests; `/admin` returns 403 for customers and loads for a seeded admin; CI green; one Vitest + one Playwright smoke test.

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
