# AGENTS.md — Instructions for AI coding agents

FrameLoop: AI-powered circular eyewear marketplace for India. Read `docs/` before making changes: `PROJECT_SCOPE.md`, `FEATURES.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## Status

Phase 1 (foundation) is implemented. Work only on the phase the user has explicitly started. Do not start the next phase on your own.

## Design status: PENDING APPROVAL

Branding and UI/UX are not final. Do **not** invent or finalize a logo, palette, typography, navbar, sidebar, dashboard layout or landing page, and do not add decorative UI or animations. Build functionality with minimal neutral placeholder UI, keep components modular and token-driven (`docs/DESIGN_SYSTEM.md`). The approved designs will be provided before Phase 2.

## Repository layout

One repo, npm workspaces: `backend/` (Express API, port 5000), `users/` (Next.js customer app + dashboard, port 3000), `admin/` (React + Vite admin app, port 3001), `docs/`, `e2e/`. Do **not** create separate seller/buyer/donor/exchange apps: all customer activity lives in `users/` under one account.

## Stack

Backend: Node, Express 5, TypeScript (strict), Prisma 7 + Supabase Postgres, Supabase Auth/Storage, Zod. Customer app: Next.js App Router, Tailwind 4, shadcn-style components. Admin: React, Vite, React Router, Tailwind 4. Tests: Vitest, Supertest, Playwright. Modular monolith; no microservices, Redis or extra infrastructure without a demonstrated need.

## Rules

1. **Scope discipline.** Ask before adding features, libraries or services.
2. **Roles:** exactly Guest, Customer, Admin. Buyer/seller/donor/exchanger are customer _activities_. Admin accounts are created only by `npm run admin:provision` (out-of-band). No public endpoint may create or promote an admin.
3. **Authorization lives in the backend.** `authenticate(audience)` then `requireRole(...)`, plus ownership scoping in services/repositories. Take the user id from `req.auth`, never from request params/body. Role comes from `profiles.role` only, never from the client or JWT metadata. Frontend route guards are UX only.
4. **RLS:** Prisma uses a privileged connection that bypasses RLS. Every new table still enables RLS with no `anon`/`authenticated` policies (deny-all perimeter) and needs a negative cross-user test. See `docs/DATABASE.md`.
5. **Validate everything** with Zod at the boundary (`validate()` middleware, `.strict()` for write bodies), including future AI output.
6. **AI boundaries:** AI may extract document data and draft listing text. It must never certify lens power, medical suitability, UV protection or brand authenticity. Matching is deterministic TypeScript with no AI and no I/O. AI provider SDKs only inside `backend/src/modules/ai`.
7. **Sensitive data:** prescriptions are private (private bucket, owner-only access, signed URLs of 60 s). Never log prescription content or AI prompt/response bodies. Synthetic data only.
8. **Secrets:** never commit `.env*` (except `.env.example`). The service-role key, database URLs and AI keys exist only in `backend/.env`. Nothing secret in `NEXT_PUBLIC_*` / `VITE_*`.
9. **Sessions:** httpOnly cookies set by the API; customer and admin use different cookie names. Do not move tokens into localStorage or JSON bodies.
10. **Payments are simulated.** No card fields, no payment SDKs.
11. **DB changes** only through Prisma migrations in `backend/prisma/migrations` (edit `schema.prisma`, then `npm run db:migrate`). Supabase-only SQL (storage) goes in `backend/supabase/`.
12. **No fake integrations.** Never replace Supabase with dummy auth at runtime. Unit tests may use the in-memory fakes in `backend/tests/helpers.ts`; report anything unverified against a real Supabase project as unverified.
13. **Wording:** use "seller-declared", "extracted from document". Avoid "certified", "verified power", "genuine", "UV-safe".

## Conventions

- API responses: `{ success: true, data }` or `{ success: false, error: { code, message, details?, requestId } }`. Throw `AppError`/`Errors.*`; the error handler formats it.
- Backend module layout: `*.routes.ts` → `*.service.ts` → `*.repository.ts`; depend on interfaces so tests can use fakes.
- Files `kebab-case` (backend) / `PascalCase` for React components in `admin/`; no default exports except Next.js pages/layouts.
- Money as integer paise; display via `Intl.NumberFormat('en-IN')`.
- Every data view has loading, empty and error states; responsive from 360 px; accessible (labels, focus, contrast).
- Style only through design tokens (no hard-coded brand colours). Tokens live in `users/src/app/globals.css` and are mirrored in `admin/src/index.css`: change both.
- Small focused commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

## Definition of done

`npm run typecheck`, `npm run lint`, `npm run test` and `npm run build` pass · positive and negative authorization tests for new endpoints · docs updated when behaviour or schema changes · no new dependency without justification.

## Commands

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run test` · `npm run test:e2e` · `npm run db:migrate` · `npm run admin:provision -- --email <e>`

## Gotchas

- Windows/Git Bash: Node does not resolve `/tmp`; use relative or `C:/` paths in scripts.
- `npm install prisma` resolves to the 8.0 release candidate; the project pins `prisma@7.10.1` to match `@prisma/client`.
- Run workspace commands from the repo root (`npm run x -w backend`).
