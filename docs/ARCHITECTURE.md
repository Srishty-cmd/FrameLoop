# FrameLoop — Architecture

> Updated in Phase 1. The Phase 0 plan was a single Next.js app with Server Actions. The finalized architecture is a **modular monolith backend (Express)** with **two separate frontends**, one Git repository. See "Decisions log" for what changed and why.

> **Design status:** landing/auth and the Phase 2A customer marketplace/navigation are approved. Dashboard content and admin UI remain pending.

## 1. System overview

```
 Browser (customer)            Browser (admin)
 users/  Next.js :3000         admin/  React+Vite :3001
        │  fetch (cookies)            │  fetch (cookies)
        └──────────────┬──────────────┘
                       ▼
        backend/  Express API :5000   (/api/v1/*, /health, /ready)
        ┌─────────────────────────────────────────────────┐
        │ middleware: logging · helmet · CORS · rate-limit │
        │   · origin-check · validate(Zod) · authenticate  │
        │   · requireRole                                  │
        │ modules: auth · users · admin  (built)           │
        │   marketplace · transactions · exchanges ·       │
        │   donations · prescriptions · ai · passports     │
        │   (reserved boundaries, later phases)            │
        └───────┬───────────────────────┬─────────────────┘
                │ Prisma (privileged)   │ supabase-js
                ▼                       ▼
        Supabase Postgres        Supabase Auth · Storage
```

Rules: browsers never talk to Supabase directly; they talk only to the Express API. The service-role key, database URL and (later) AI keys exist only in `backend/.env`.

## 2. Folder structure

```
FrameLoop/
├── backend/            Express API (TypeScript, CommonJS build)
│   ├── prisma/         schema.prisma + migrations/
│   ├── scripts/        provision-admin.ts
│   ├── supabase/       storage.sql (run once in the Supabase SQL editor)
│   ├── src/
│   │   ├── app.ts          builds the Express app from injected dependencies
│   │   ├── server.ts       startup + graceful shutdown
│   │   ├── config/env.ts   Zod-validated environment
│   │   ├── db/             Prisma client factory
│   │   ├── integrations/   AuthProvider interface + Supabase implementation
│   │   ├── lib/            errors, response envelope, logger
│   │   ├── middleware/     authenticate, requireRole, validate, rate-limit, origin-check, error-handler
│   │   ├── modules/        auth, users, admin (+ reserved: marketplace, transactions, exchanges, donations, prescriptions, ai, passports)
│   │   └── storage/        bucket policy, upload validation, storage service
│   └── tests/
├── users/              Next.js 16 App Router: marketplace + customer dashboard
├── admin/              React 19 + Vite + React Router: admin panel
├── e2e/                Playwright smoke tests
├── docs/
└── package.json        npm workspaces + root scripts
```

Backend layering inside a module: **routes (HTTP) → service (rules + authorization) → repository (database)**. Services depend on interfaces (`ProfileRepository`, `AuthProvider`), which is what makes authorization unit-testable without a database or network.

### Phase 2A marketplace boundary

The customer app keeps URL state in the marketplace route and calls the central cookie-aware API client through `marketplace.service.ts`; display types and fetching state are separate. `CustomerLayout` owns navigation/auth UX and is shared by every route in the `(customer)` group, while the existing dashboard shell composes the same layout during route migration.

The backend exposes read-only `GET /api/v1/marketplace` and `GET /api/v1/marketplace/:id`. Zod validates all filters, sorting, and pagination. The repository always constrains results/details to `PUBLISHED`; DTO mapping omits seller identity and private contact/prescription data. Write workflows remain absent in Phase 2A.

Phase 2B extends the existing detail endpoint rather than introducing another route. Its DTO adds gallery paths, declared product attributes, public seller display name/city, and structured seller-declared lens values. Email, phone, seller id, source prescription documents, and internal status data are omitted. Frontend detail fetching lives in `use-product-details.ts`; the page composes focused gallery, information, specification, prescription, action, and seller-detail components.

## 3. Technology choices

| Concern             | Choice                                                                                | Reason                                               |
| ------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| API                 | Express 5 + TypeScript                                                                | Familiar, explicit, easy to explain in interviews    |
| ORM                 | Prisma 7 (driver adapter `@prisma/adapter-pg`)                                        | Typed queries, migration history                     |
| DB / Auth / Storage | Supabase                                                                              | One managed service for three needs                  |
| Validation          | Zod 4, `.strict()` schemas                                                            | Unknown keys (e.g. `role`) are rejected, not ignored |
| Customer UI         | Next.js 16, Tailwind 4, shadcn-style components (placeholder styling, design pending) | SEO-friendly public pages                            |
| Admin UI            | Vite 8, React 19, React Router 8, Tailwind 4                                          | Lightweight internal SPA                             |
| Tests               | Vitest + Supertest, Playwright                                                        | Unit/API tests; browser smoke tests                  |

## 4. Authentication flow (Supabase Auth, backend-mediated)

1. Browser `POST /api/v1/auth/register` or `/login` with email + password (over HTTPS in production).
2. Express calls Supabase Auth (anon key). Supabase checks/stores the password hash and returns tokens.
3. Express upserts our `profiles` row (`role = CUSTOMER` always) and sets two **httpOnly** cookies: a short-lived access token (JWT, ~1 h) and a refresh token (30 days, sent only to `/api/v1`). The tokens never appear in JSON and JavaScript cannot read them.
4. On each request, `authenticate` reads the cookie, asks Supabase to validate the token (signature, expiry, revocation), then loads the profile from **our** database. `role` and `status` come from the database only.
5. `requireRole('ADMIN')` guards admin routes. Wrong role → 403; no/invalid session → 401; suspended → 403.
6. When the access token expires the frontend client calls `/auth/refresh` once, then retries.
7. Logout revokes the session at Supabase and clears the cookies.

**Two audiences, two cookie sets.** Browsers share cookies across ports on `localhost`, so the customer app uses `fl_access/fl_refresh` and the admin app uses `fl_admin_access/fl_admin_refresh`. A customer cookie can never authenticate an admin route (tested), and signing in to one app does not sign you in to the other. Admin login (`/api/v1/admin/auth/login`) rejects non-admins and revokes the session it just created. There is **no admin registration endpoint**.

**Admin provisioning** is out-of-band: `npm run admin:provision` (see README) runs on a trusted machine with the service-role key. It creates/promotes the user, sets `role = ADMIN` in the database and writes an audit-log row.

## 5. Authorization model

| Layer                 | Where                                                                            | Purpose                                                     |
| --------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1. Route guards (UX)  | Next.js dashboard shell, admin `ProtectedRoute`                                  | Redirect guests; not a security boundary                    |
| 2. API authorization  | Express `authenticate` + `requireRole` + ownership checks in services            | **Authoritative**                                           |
| 3. Database perimeter | Postgres RLS enabled, no policies for `anon`/`authenticated`; privileges revoked | Blocks direct access via Supabase's public REST/GraphQL API |

Horizontal privilege escalation (user A reading user B's data): the user id is **always** taken from the authenticated session, never from a URL/body (e.g. `PATCH /users/me`). Later modules must scope every query by `ownerId = req.auth.userId`.
Vertical escalation (customer becoming admin): role is not accepted in any request body (`.strict()` → 400), not read from JWT metadata, and cannot be set by any public endpoint.

| Resource                       | Guest | Customer    | Admin           |
| ------------------------------ | ----- | ----------- | --------------- |
| Public pages                   | read  | read        | read            |
| Own profile                    | –     | read/update | read/update     |
| `/api/v1/admin/*`              | 401   | 403         | allowed         |
| Prescription documents (later) | –     | own only    | none by default |

## 6. Security requirements (implemented in Phase 1)

- Helmet headers, explicit CORS allow-list with credentials (wildcards rejected at startup), `Origin` check on state-changing requests, SameSite cookies.
- Global rate limit (300 / 15 min / IP) and stricter auth limit (20 / 15 min / IP).
- Zod validation on every body; JSON body limit 100 kB; consistent error envelope that never leaks stack traces.
- Logs redact cookies, `Authorization`, passwords and tokens.
- Env validated at boot; the server refuses to start on invalid config.
- Secrets only in `backend/.env` (gitignored). Frontends only receive `NEXT_PUBLIC_API_URL` / `VITE_API_URL`.
- Storage: uploads only through the API, MIME allow-list + size cap + magic-byte check, random object names, private prescription bucket with short-lived signed URLs (default 60 s, max 300 s).
- Deployment note: in production the API and both apps should share a registrable domain (e.g. `api.example.in`, `app.example.in`, `admin.example.in`) so SameSite=Lax cookies work; otherwise use `COOKIE_SAMESITE=none` over HTTPS.

## 7. AI architecture (planned, Phases 3 and 6)

Unchanged in principle: provider-independent `AIProvider` interface behind a gateway in `backend/src/modules/ai` (timeout, one retry, Zod-validated output, rate limit, usage log without prompt/response bodies), a deterministic **mock provider** for tests and quota failures, and prompts that forbid claims about power certification, UV, authenticity or medical advice. Matching is deterministic TypeScript and never calls AI. AI keys live only in `backend/.env`.

## 8. Environment and ports

| App     | Port | Config                                     |
| ------- | ---- | ------------------------------------------ |
| backend | 5000 | `backend/.env` (see `.env.example`)        |
| users   | 3000 | `users/.env.local` (`NEXT_PUBLIC_API_URL`) |
| admin   | 3001 | `admin/.env` (`VITE_API_URL`)              |

## 9. Decisions log

| #   | Decision                                                                                             | Reason                                                                                                                                |
| --- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Express backend + two frontends in one repo (**changed from Phase 0's single Next.js app**)          | Required final structure; keeps admin fully independent and the future AI engine server-side                                          |
| 2   | Backend is the only door to data; RLS is a deny-all perimeter (**changed from "RLS authoritative"**) | Prisma connects as a privileged role that bypasses RLS, so per-user RLS policies would never execute; authorization must live in code |
| 3   | httpOnly cookies, not localStorage tokens                                                            | XSS cannot steal sessions                                                                                                             |
| 4   | Separate cookie names per audience                                                                   | Shared `localhost` cookie jar; stops cross-app session bleed                                                                          |
| 5   | Role stored only in `profiles.role`                                                                  | JWT/user metadata is client-influenced                                                                                                |
| 6   | Admin created by CLI only                                                                            | No public path to admin                                                                                                               |
| 7   | `AuthProvider`/`ProfileRepository` interfaces                                                        | Test authorization with in-memory fakes; swap providers                                                                               |
| 8   | Deterministic matching, mock AI provider, simulated payments                                         | Explainable, testable, no payment compliance scope                                                                                    |
| 9   | Prisma 7.10 (not the 8.0 release candidate that `latest` currently points to)                        | Stability                                                                                                                             |
