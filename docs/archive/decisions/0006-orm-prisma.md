# ADR 0006: ORM — Prisma

**Status:** Decided

**Context:** `knowledge/database-conventions.md` required a migration tool but left the choice open between Prisma and Drizzle. The steelman review (pre-Phase 1) flagged this as a decision that should be made before the Engineer Agent reaches TASK-006 (Phase 3), so they don't have to pick ad hoc.

**Decision:** Use Prisma (Prisma Client + Prisma Migrate). It has a more mature migration system, broader Next.js ecosystem support, and the project owner chose it explicitly.

**Consequence:** Engineer Agent uses `prisma migrate dev` for schema changes starting Phase 3. `schema.prisma` is the single source of truth for the database schema. Drizzle is not used.
