# ai module

Reserved module boundary. Provider-independent AI gateway (extraction, listing drafts). Phases 3 and 6.

Not implemented in Phase 1. When built, follow the layout used in `modules/users`:
`*.routes.ts` (HTTP) -> `*.service.ts` (business rules + authorization) -> `*.repository.ts` (database access).
