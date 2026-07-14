# Database Conventions

## Engine
PostgreSQL, running in a Docker container on our VPS (see `docs/decisions/0001-database-postgres-docker.md` for why).

## Schema conventions
- Bilingual fields: store as separate columns, e.g. `name_th`, `name_en` (not a JSON blob), so queries stay simple at this scale.
- Every table: `id` (uuid), `created_at`, `updated_at`.
- Foreign keys named `<referenced_table>_id`.

## Migrations
- Use a migration tool (e.g. Prisma Migrate or Drizzle) — no manual schema edits against the running database.
- Every migration must be reversible.

## Backups
- Automated daily backup job must exist starting from the phase where the app first connects to the real database — not deferred to "before launch."
- Backup location must be off the same VPS (or at minimum, a separate disk/volume).

## Data safety for money-related tables
- `orders` and `payments` tables are append-mostly: status changes should be logged (e.g. an `order_status_history` table), not just overwritten in place, so a bad slip-verification action can be traced and reversed.
