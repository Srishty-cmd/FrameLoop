# FrameLoop — Architecture

## 1. Style

Modular monolith: one Next.js app, one Supabase project. Domain modules are folders with explicit boundaries; no microservices, queues or separate backends.

```
Browser ──► Next.js (Vercel)
             ├─ Server Components / Server Actions / Route Handlers
             ├─ Domain services (src/server/*)  ◄── all business rules live here
             │      ├─ Supabase client (RLS, user JWT)
             │      ├─ Supabase service client (admin-only, server-only)
             │      └─ AI gateway ──► Provider adapter (Gemini | Anthropic | OpenAI | Mock)
             └─ Middleware (session refresh, route guards)
Supabase: Postgres (RLS) · Auth · Storage (public `listing-images`, private `prescriptions`)
```

## 2. Tech choices

| Concern           | Choice                                             | Reason                                |
| ----------------- | -------------------------------------------------- | ------------------------------------- |
| Framework         | Next.js (App Router) + TypeScript strict           | Single deployable, SSR for SEO        |
| UI                | Tailwind + shadcn/ui + lucide                      | Fast, accessible primitives           |
| Data/Auth/Storage | Supabase                                           | One free-tier service for three needs |
| Validation        | Zod (shared schemas for forms, actions, AI output) | One source of truth                   |
| Forms             | react-hook-form + zod resolver                     |                                       |
| Tests             | Vitest (unit), Playwright (e2e)                    |                                       |
| Hosting           | Vercel + Supabase cloud                            | Free, public URL                      |
| CI                | GitHub Actions: lint, typecheck, test, build       |                                       |
| DB types          | `supabase gen types`                               | End-to-end types                      |

Mutations use **Server Actions** for form flows; **Route Handlers** only for: AI endpoints (streaming/long calls), QR/passport image, webhooks if ever needed, and anything called by non-form clients.

## 3. Folder structure

```
src/
  app/
    (public)/ (auth)/ (customer)/dashboard/ ...
    admin/                 # separate layout, separate nav
    api/ai/…               # route handlers
  components/ui/           # shadcn
  components/{listings,prescriptions,passport,admin}/
  server/
    auth/        guards: requireUser(), requireAdmin()
    listings/ prescriptions/ matching/ orders/ exchanges/ donations/ passports/ admin/
    ai/          gateway, providers/, prompts/, schemas/
    db/          supabase clients (server, service)
  lib/           utils, constants, env.ts (zod-validated env)
  types/
supabase/
  migrations/ seed.sql
tests/ unit/ e2e/
docs/
```

Rules: UI never imports from `server/db` directly; services never import UI; `matching/` is pure (no I/O).

## 4. Access control (defence in depth)

Three layers, all required:

1. **Middleware** — redirects guests off `/dashboard`, non-admins off `/admin` (UX layer only).
2. **Service guards** — every Server Action/Route Handler calls `requireUser()` / `requireAdmin()` and checks ownership. Role is read from `profiles.role` in DB, **never** from client or JWT user-editable metadata.
3. **Postgres RLS** — authoritative. All tables have RLS enabled; no table is accessible without policy.

| Resource                      | Guest                                                                       | Customer            | Admin                                                 |
| ----------------------------- | --------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------- |
| Published listings, passports | read                                                                        | read                | read/all                                              |
| Own drafts/pending listings   | –                                                                           | CRUD own            | read/moderate all                                     |
| Prescriptions + documents     | –                                                                           | own only            | **no access by default** (support view = P2, audited) |
| Orders                        | –                                                                           | own as buyer/seller | read, status override                                 |
| Admin tables / audit log      | –                                                                           | –                   | read/write                                            |
| Service-role key              | never in client; used only in `server/db/service.ts` for admin/system tasks |

Admin promotion via SQL only. Suspended users blocked by RLS helper `is_active()`.

## 5. Security requirements

- Secrets only in env; `SUPABASE_SERVICE_ROLE_KEY` and AI keys server-only; `env.ts` fails build on missing vars; `import "server-only"` in server modules.
- Zod validation on every input at the boundary; reject unknown keys.
- File uploads: MIME + magic-byte check, size cap, random object names, per-user path prefix, prescriptions bucket private with signed URLs (60 s), strip EXIF from listing images (P1).
- Rate limiting on AI and auth-adjacent endpoints (Postgres counter table per user/day — no Redis).
- CSRF: Server Actions' built-in origin checks; Route Handlers require same-origin + auth.
- Security headers via `next.config`: CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS (host).
- Output escaping default React; no `dangerouslySetInnerHTML` with user content.
- Prompt injection: document/image text is treated as data; AI output only parsed via Zod, never executed or rendered as HTML; AI has no tools/DB access.
- PII: prescriptions are sensitive — private bucket, RLS, delete-on-request button, not logged, not sent to analytics. Synthetic data only in demo.
- Audit log for admin actions; suspicious AI output (schema failure) logged without payload.
- Dependencies: Dependabot + `npm audit` in CI.
- Simulated payments: no card fields anywhere.

## 6. AI architecture

Goal: provider-independent, swappable, testable offline.

```ts
// server/ai/types.ts
interface AIProvider {
  name: string;
  generateStructured<T>(req: {
    task: 'rx_extract' | 'listing_draft';
    system: string;
    parts: ({ type: 'text'; text: string } | { type: 'image'; mime: string; data: Uint8Array })[];
    schema: ZodType<T>; // JSON schema derived
    timeoutMs: number;
  }): Promise<{ data: T; usage?: { inTokens: number; outTokens: number }; raw?: never }>;
}
```

- **Gateway** (`server/ai/gateway.ts`): picks provider from `AI_PROVIDER` env (`gemini|anthropic|openai|mock`), applies timeout, one retry, Zod validation, rate limit, usage logging to `ai_runs` table (task, provider, latency, status; **no raw prompt/response bodies**).
- **Mock provider**: deterministic fixtures keyed by synthetic document → used in tests, CI and offline demo; also the production fallback if quota is exhausted.
- **Tasks:**
  - `rx_extract`: image/PDF → `{fields, confidence, warnings}`; post-validated by deterministic rules (F4). Never auto-confirmed.
  - `listing_draft`: photos+notes → draft listing fields. Never auto-published.
- **Guardrails:** system prompts forbid claims about power certification, UV, authenticity, medical advice; schema has no field for such claims; UI wording reinforces.
- **Explainability:** matching is non-AI. An optional P2 "explain in plain English" can rephrase deterministic reasons but cannot change the verdict.
- Prompts versioned in `server/ai/prompts/` with a `PROMPT_VERSION` stored in `ai_runs`.

## 7. Key technical flows

**Prescription:** upload → Storage (private) → `prescriptions` row `status=uploaded` → action `extract` → gateway → `extracted` (draft JSON) → user edits → `confirm` action runs deterministic validation → `confirmed`.

**Checkout (atomic):** Postgres function `place_order(listing_ids, address_id)` runs in one transaction: checks listings `published`, locks rows, creates order+items, sets `reserved`, writes passport event. Prevents double-sell.

**Passport events:** append-only `passport_events` written by DB functions/service layer only (no direct client write).

## 8. Environment & deployment

- Envs: local (Supabase CLI optional; cloud dev project acceptable), production.
- Vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_PROVIDER`, `AI_API_KEY`, `NEXT_PUBLIC_SITE_URL`.
- Migrations in `supabase/migrations`, applied via CLI; seed script for demo users/listings/synthetic prescriptions.
- Deploy: GitHub `main` → Vercel; preview per PR.

## 9. Non-functional targets

LCP <2.5 s on browse (image `next/image`, pagination); a11y WCAG AA basics; responsive 360 px+; AI extraction p95 <15 s with spinner and manual fallback.

## 10. Decisions log (ADR summary)

1. Modular monolith over services — solo dev, single deploy.
2. RLS as authoritative authz — protects even if app code has a bug.
3. Server Actions for forms, Route Handlers for AI — simple, typed.
4. Deterministic matching — explainable, testable, defensible in interview.
5. Provider-agnostic AI + mock — avoids lock-in and quota failures.
6. Simulated payments — avoids PCI/regulatory scope.
7. Three roles via `profiles.role` enum — minimal.
