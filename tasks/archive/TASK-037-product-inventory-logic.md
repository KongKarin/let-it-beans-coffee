# TASK-037: Product Database Schema and Inventory Logic

**Phase:** 7.3
**Assignee:** Full Stack Engineer Agent
**Status:** Done

## Context
To prevent overselling and support ERP functionalities, we need to track product stock counts and deduct inventory immediately upon checkout.

## Requirements
- [x] Update Prisma schema to add `inventory Int @default(0)` to the `Product` model.
- [x] Push schema changes to the PostgreSQL database.
- [x] Implement pre-flight stock checks in `/api/checkout` to abort if stock is insufficient.
- [x] Implement atomic inventory decrement inside the Prisma `$transaction` at checkout to avoid race conditions.

## Related Docs
- `docs/prd/phase-7.3.md`
- `docs/api/checkout.md`
