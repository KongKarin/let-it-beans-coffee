# TASK-039: Revenue Dashboard Analytics

**Phase:** 7.3
**Assignee:** Full Stack Engineer Agent
**Status:** Done

## Context
Admin wants a revenue dashboard with visual metrics to track business sales and order volume trends.

## Requirements
- [x] Add database index on `[status, createdAt]` on `Order` model in Prisma to optimize aggregations.
- [x] Install `recharts` for visualization.
- [x] Create a client component `RevenueChart` utilizing Recharts.
- [x] Build `/admin/dashboard` rendering total revenue, order count, and the trend line.
- [x] Apply a 5-minute cache (`revalidate = 300`) to secure DB performance under dashboard traffic.

## Related Docs
- `docs/prd/phase-7.3.md`
