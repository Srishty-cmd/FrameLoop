# AGENTS.md — Instructions for AI coding agents

FrameLoop: AI-powered circular eyewear marketplace for India. Read `docs/` before making changes: `PROJECT_SCOPE.md`, `FEATURES.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## Status

Phase 0 (docs only). Do **not** implement features, install dependencies or create external services unless the user has explicitly started the corresponding phase.

## Stack

Next.js App Router, TypeScript (strict), Tailwind, shadcn/ui, Supabase (Postgres, Auth, Storage), Zod, Vitest, Playwright. Modular monolith. No microservices.

## Rules

1. **Scope discipline.** Work only on the current phase in `docs/ROADMAP.md`. Ask before adding features, libraries or services.
2. **Roles:** exactly Guest, Customer, Admin. No seller role/dashboard. Admin is promoted by SQL only.
3. **Authorization in three layers:** middleware (UX), service guards (`requireUser/requireAdmin` + ownership), Postgres RLS (authoritative). Never trust client-supplied role/user id.
4. **Validate everything** with Zod at the boundary, including AI output.
5. **AI boundaries:** AI may extract document data and draft listing text. It must never certify lens power, medical suitability, UV protection or brand authenticity. Matching is deterministic TypeScript, no AI, no I/O. Keep AI behind `src/server/ai` gateway; no provider SDK imports elsewhere.
6. **Sensitive data:** prescriptions are private (private bucket, owner-only RLS). Never log prescription content or AI prompt/response bodies. Use synthetic data only.
7. **Secrets:** never commit `.env*` (except `.env.example`). Service-role and AI keys are server-only (`import "server-only"`).
8. **Payments are simulated.** No card fields, no real payment SDKs.
9. **DB changes** only via migration files in `supabase/migrations`, each with RLS. State transitions enforced in SQL functions/triggers.
10. **Wording:** use "seller-declared", "extracted from document". Avoid "certified", "verified power", "genuine", "UV-safe".

## Conventions

- Files: `kebab-case`; components `PascalCase`; no default exports except Next.js pages/layouts.
- Business logic in `src/server/<module>`; UI in `src/components`; pure shared logic in `src/lib`.
- Money as integer paise; display via `Intl.NumberFormat('en-IN')`.
- Every data view has loading, empty and error states; responsive from 360 px; accessible (labels, focus, contrast).
- Prefer Server Actions for forms; Route Handlers for AI endpoints.
- Small, focused commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`), one logical change each.

## Definition of done

Types pass · lint passes · tests for critical logic (matching, RLS, checkout) · docs updated if behaviour or schema changed · no new dependency without justification.

## Commands (available after Phase 1)

`npm run dev` · `npm run lint` · `npm run typecheck` · `npm test` · `npm run test:e2e` · `npm run build`

## When unsure

Prefer the simpler option, state the assumption, and ask the user for decisions listed under "Decisions requiring approval" in the Phase 0 report.
