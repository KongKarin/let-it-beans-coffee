# Phase 7 PRD: Admin Order Management

**Phase number:** 7
**Previous phase status:** Phase 6 must be in `tasks/done/`.
**Author:** Product Manager Agent

## Goal
Give the project owner (as admin) a page to see pending orders, view uploaded payment slips, and confirm or reject payment — closing the loop the checkout flow (Phase 5) opened.

## Why this phase exists
Every order created since Phase 5 has been stuck at `pending_verification` with no way to move forward. This phase is what makes the store operationally usable, not just technically complete.

## User stories
- As the **admin (project owner)**, I want to see a list of orders awaiting verification, so I know what needs my attention.
- As the **admin**, I want to view the uploaded slip image next to the order total, so I can check the payment matches.
- As the **admin**, I want to confirm or reject a payment, so the order status updates and the customer can see it.
- As the **admin**, I want to see the history of status changes on an order, so I can trace what happened if there's a dispute.

## Acceptance criteria
- [ ] Admin route is protected — only an admin-role account can access it (extends the `users` table/auth from Phase 3 with a role field)
- [ ] Admin can see all orders with status `pending_verification`, sorted oldest-first
- [ ] Admin can view the slip image and order total side by side
- [ ] Confirm/reject actions update `orders.status` and write a new row to `order_status_history` (never overwrite in place, per `knowledge/database-conventions.md`)
- [ ] Customer-facing order status reflects the admin's decision
- [ ] QA Agent specifically tests: an unauthorized (non-admin) user cannot reach this page
- [ ] Branch: `phase-7/admin-order-management`

## Out of scope for this phase
- Bulk actions (confirm multiple orders at once) — add later if order volume justifies it
- Admin product management UI (flagged as deferred in Phase 6 — bundle in only if the project owner wants it before Phase 8)
- Notifications to customers on status change (e.g. email/LINE) — not requested yet

## Task cards created for this phase
- `TASK-018` — Designer: admin order list + detail/verification UI
- `TASK-019` — Engineer: admin role on `users`, route protection
- `TASK-020` — Engineer: order confirm/reject logic + status history writes

## Handoff
→ **Designer Agent** (TASK-018) → **Engineer Agent** (TASK-019–020) → **QA Agent** (auth-boundary testing is the priority here, per `agents/qa.md`'s regression rule on auth-adjacent changes).
