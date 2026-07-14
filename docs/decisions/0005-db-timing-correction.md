# ADR 0005: PostgreSQL connects starting Phase 3, not Phase 6

**Status:** Decided

**Context:** The original phase order (see old `README-AI.md` history) placed "customer login" in Phase 3 but "connect real database, replace mock data" in Phase 6. Login cannot be genuinely real without persistent user storage — a login system with no database behind it is either fake or would have to be quietly built with some other storage and thrown away later.

**Decision:** PostgreSQL (per ADR 0001) gets stood up starting **Phase 3**, but scoped narrowly: only `users` and auth-related tables. The **product catalog stays on mock data through Phase 5** and only migrates to real Postgres tables in **Phase 6**, which is now "migrate product catalog off mock data" rather than "connect the database" (the database already exists by then).

**Consequence:**
- `knowledge/database-conventions.md`'s backup rule ("automated backup from the phase where the app first connects to the real database") now applies starting **Phase 3**, not Phase 6. DevOps Agent sets up backups as part of Phase 3, not deferred.
- Phase 4 (Cart) can persist cart contents to the database tied to the logged-in user, instead of being purely client-side, since the DB already exists by then.
- Phase 6's scope shrinks to a data-migration task rather than a full "wire up the database" task.
