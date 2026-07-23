# TASK-036: Admin Orders Data Table Refactor

**Phase:** 7.3
**Assignee:** Full Stack Engineer Agent
**Status:** In Progress

## Context
The Kanban board in `/admin/orders` does not scale well for hundreds of orders per day. It needs to be refactored into a scalable Data Table with status tabs and pagination.

## Requirements
- [ ] Create `OrdersDataTable` client component to replace `OrdersKanbanBoard`.
- [ ] Add URL-based state for status tabs (`?status=pending_verification` etc) and pagination (`?page=1`).
- [ ] Render a highly dense table layout showing Order ID, Date, Customer, Total, Payment Slip (inline thumbnail), and a dropdown/button for Actions (Confirm, Ship, Reject).
- [ ] Update `src/app/[locale]/admin/orders/page.tsx` to handle the query params, fetch the correct page/status subset of orders, and pass them to the Data Table.

## Related Docs
- `docs/prd/phase-7.3.md`
