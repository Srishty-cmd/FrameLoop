# prescriptions module

Reserved module boundary. Prescription upload, review, deterministic matching. Phases 3-4.

Not implemented in Phase 1. When built, follow the layout used in `modules/users`:
`*.routes.ts` (HTTP) -> `*.service.ts` (business rules + authorization) -> `*.repository.ts` (database access).
