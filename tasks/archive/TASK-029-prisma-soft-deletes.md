# TASK-029: Prisma soft deletes for Product and Order models
**Phase:** 7.1 | **Agent:** Engineer

## Acceptance criteria
- [ ] Add an optional `deletedAt` DateTime field to the `Product` and `Order` models in `schema.prisma` and run a db migration.
- [ ] Update delete mutation handlers to set `deletedAt` to the current date/time instead of physically deleting rows.
- [ ] Configure a Prisma Client Extension to automatically filter out rows where `deletedAt !== null` on queries (findMany, findUnique, findFirst) for `Product` and `Order`.
- [ ] Verify that historical order lookup still references soft-deleted products correctly by bypassing the filter in specific admin-only views.
