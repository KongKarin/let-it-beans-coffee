# 9. Prisma Soft Deletes Strategy

* **Status:** Accepted
* **Decided by:** Architect & Engineer Agents
* **Date:** 2026-07-15

## Context

To ensure data integrity, prevent orphan records in order logs, and preserve historical customer purchase histories, physical record deletions (especially for products and orders) must be avoided. Instead, we need a soft-delete mechanism.

## Decision

We chose to implement soft deletes using a Prisma Client Extension (`$extends`) combined with an optional schema field `deletedAt`:

1. **Schema Extension:** Added `deletedAt DateTime?` on `Product` and `Order` models.
2. **Query Extension:** Wrapped the prisma client inside `src/lib/prisma.ts` to automatically filter out rows where `deletedAt !== null` on `findMany`, `findFirst`, `findUnique`, and `count` operations.
3. **Bypass Strategy:** Exported a separate raw database client instance (`prismaRaw`) alongside the default extended client. Admin-only views (specifically the admin order details panel) reference `prismaRaw` to correctly load historical product names/prices even if the related product catalog item has been soft-deleted.

## Consequences

- Customer-facing catalog queries and sitemaps automatically hide soft-deleted records.
- Historical orders remain completely intact with their full product detail attributes.
- Admin systems can bypass filters easily using `prismaRaw`.
