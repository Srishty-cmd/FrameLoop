# FrameLoop

**AI-powered circular eyewear marketplace for India.** Buy, sell, exchange and donate pre-owned spectacles, sunglasses, optical frames and fashion eyewear, with AI-assisted prescription reading, explainable prescription matching and a Digital Eyewear Passport for every pair.

> Academic portfolio project. Uses **synthetic prescriptions** and **simulated payments** only. Not a medical device. AI does not certify lens power, medical suitability, UV protection or brand authenticity. Consult a licensed optometrist before using prescription eyewear.

> **Customer landing and authentication design approved.** These routes use the Obsidian Monochrome system. Dashboard, marketplace and admin designs remain pending (see [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)).

**Status:** Phase 1 foundation plus the Phase 1.5 customer landing/auth experience are implemented. Marketplace features arrive in later phases (see [docs/ROADMAP.md](docs/ROADMAP.md)).

## Structure

```
FrameLoop/
├── backend/   Express + TypeScript + Prisma API (port 5000), future AI engine
├── users/     Next.js customer marketplace + dashboard (port 3000)
├── admin/     React + Vite admin panel (port 3001)
├── e2e/       Playwright smoke tests
└── docs/      Scope, features, architecture, database, design system, roadmap
```

One customer account covers buying, selling, exchanging and donating. Only three access levels exist: Guest, Customer, Admin.

## Tech stack

Backend: Node 20+, Express 5, TypeScript, Prisma 7, Zod, Supabase (Postgres, Auth, Storage). Customer app: Next.js 16, Tailwind 4, shadcn-style components. Admin app: React 19, Vite, React Router, Tailwind 4. Tooling: npm workspaces, ESLint, Prettier, Vitest, Playwright.

## Setup

### 1. Install

```bash
git clone https://github.com/Srishty-cmd/FrameLoop.git
cd FrameLoop
npm install
```

### 2. Create a Supabase project (free tier)

1. https://supabase.com → New project. Save the database password.
2. **Project Settings → API**: copy the Project URL, the `anon`/publishable key and the `service_role`/secret key.
3. **Connect** (top bar): copy the pooled connection string (port 6543) for `DATABASE_URL` and the direct/session string (port 5432) for `DIRECT_URL`.
4. **Authentication → Providers → Email**: for quick local demos you may turn "Confirm email" off; if left on, users must click the emailed link before logging in.

### 3. Configure environment

```bash
cp backend/.env.example backend/.env      # fill in the Supabase values
cp users/.env.example   users/.env.local  # defaults work locally
cp admin/.env.example   admin/.env        # defaults work locally
```

The service-role key and database URLs belong **only** in `backend/.env`. Real `.env` files are gitignored.

### 4. Create the database tables and storage

```bash
npm run db:migrate           # applies backend/prisma/migrations (use db:deploy in CI/production)
```

Then open Supabase **SQL Editor** and run the contents of `backend/supabase/storage.sql` once (creates the 3 buckets).

### 5. Create the first admin (the only way to get an admin)

```bash
# PowerShell
$env:ADMIN_PASSWORD = "ChooseAStrongPassw0rd"
npm run admin:provision -- --email you@example.com --name "Your Name"
# bash
ADMIN_PASSWORD='ChooseAStrongPassw0rd' npm run admin:provision -- --email you@example.com --name "Your Name"
```

Use `--promote-only` to promote someone who already registered. The password is read from the environment, never from a CLI argument. The action is written to `admin_audit_log`.

### 6. Run

```bash
npm run dev      # starts backend :5000, users :3000, admin :3001 together
```

Each app also runs alone: `npm run dev -w backend`, `-w users`, `-w admin`.
Check `http://localhost:5000/health` (liveness) and `http://localhost:5000/ready` (database + Supabase reachability).

## Verifying your setup

1. `npm run db:status` shows migrations applied; `curl localhost:5000/ready` must show `database: "up"` and `supabaseAuth: "up"`.
2. Register in the customer app (http://localhost:3000/register), then provision an admin and sign in at http://localhost:3001.
3. Storage: after running `backend/supabase/storage.sql`, check in Supabase **Storage** that `prescriptions` is _private_ and the others are public, and in **SQL** that this returns **0 rows**: `select * from pg_policies where schemaname='storage' and tablename='objects';`
4. Optional database tests against a throwaway Postgres (needs `auth.users` and `anon`/`authenticated` roles, which Supabase has): `TEST_DATABASE_URL=postgresql://... npm run test -w backend`.
5. Optional browser auth tests against your running backend: `E2E_AUTH=1 E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... PW_CHANNEL=msedge npm run test:e2e`.

## Verifying your setup

1. `npm run db:status` shows migrations applied; `curl localhost:5000/ready` must show `database: "up"` and `supabaseAuth: "up"`.
2. Register in the customer app (http://localhost:3000/register), then provision an admin and sign in at http://localhost:3001.
3. Storage: after running `backend/supabase/storage.sql`, check in Supabase **Storage** that `prescriptions` is _private_ and the others are public, and in the SQL editor that this returns **0 rows**: `select * from pg_policies where schemaname='storage' and tablename='objects';`
4. Optional database tests against a throwaway Postgres (needs `auth.users` and the `anon`/`authenticated` roles, which Supabase has): `TEST_DATABASE_URL=postgresql://... npm run test -w backend`.
5. Optional browser auth tests against your running backend: `E2E_AUTH=1 E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... PW_CHANNEL=msedge npm run test:e2e`.

## Commands

| Command                                            | Purpose                                                                                            |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run dev`                                      | Run all three apps                                                                                 |
| `npm run build`                                    | Production build of all apps                                                                       |
| `npm run lint` / `npm run format`                  | ESLint / Prettier                                                                                  |
| `npm run typecheck`                                | TypeScript check in every workspace                                                                |
| `npm run test`                                     | Vitest in every workspace                                                                          |
| `npm run test:e2e`                                 | Playwright smoke tests (set `PW_CHANNEL=msedge` or `chrome` if the bundled Chromium cannot launch) |
| `npm run db:migrate` / `db:deploy` / `db:generate` | Prisma migrations / client generation                                                              |
| `npm run admin:provision -- --email ...`           | Create or promote an admin                                                                         |

## Environment variables

**backend/.env**: `NODE_ENV`, `PORT` (5000), `LOG_LEVEL`, `CORS_ORIGINS`, `TRUST_PROXY`, `COOKIE_SAMESITE`, `COOKIE_DOMAIN`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (secret), `DATABASE_URL`, `DIRECT_URL`. **users**: `NEXT_PUBLIC_API_URL`. **admin**: `VITE_API_URL`. Details and comments in each `.env.example`.

## How sign-in works (short version)

The browser sends email and password to **our** API. The API asks Supabase Auth to verify them and stores the resulting tokens in **httpOnly cookies**, which JavaScript cannot read. On every request the API validates the session with Supabase and loads the user's **role from our own database**, never from anything the browser sends. Customers and admins use separate cookies and separate login endpoints, and no endpoint can create an admin. Full explanation: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

Customer auth routes are `/login`, `/register`, `/forgot-password`, `/reset-password`, and `/verify-email`. Password-reset and verification emails require a configured Supabase project and its email redirect settings.

## Documentation

| Doc                                            | Contents                                                     |
| ---------------------------------------------- | ------------------------------------------------------------ |
| [docs/PROJECT_SCOPE.md](docs/PROJECT_SCOPE.md) | Objectives, scope, roles, safety limits                      |
| [docs/FEATURES.md](docs/FEATURES.md)           | Page inventory, requirements, workflows                      |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)   | System design, auth flow, access control, security, AI layer |
| [docs/DATABASE.md](docs/DATABASE.md)           | Schema, RLS and Prisma interaction, storage                  |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Tokens, components, accessibility                            |
| [docs/ROADMAP.md](docs/ROADMAP.md)             | Plan, Phase 1 acceptance results, risks                      |
| [AGENTS.md](AGENTS.md)                         | Rules for AI coding agents                                   |

## Known limitations (Phase 1)

- Cookie-based sessions assume the API and apps share a registrable domain in production (or `COOKIE_SAMESITE=none` over HTTPS).
- The storage service validates and signs but has no HTTP upload endpoint yet.
- No email delivery beyond Supabase Auth's built-in emails (rate limited on the free tier).
- `npm install` pins `bare-fs@4.9.0` via `overrides` because `4.10.0` was unavailable on the registry when this was set up.

## License

To be decided.
