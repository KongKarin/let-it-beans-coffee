# Phase 7.3 PRD: ERP & Scalable CRM

**Phase number:** 7.3
**Previous phase status:** Phase 7.2 completed.
**Author:** PM Agent
**Status:** ✅ Approved by project owner — 2026-07-16

## Goal
Transform the Admin CRM into a highly scalable ERP system by replacing the Orders Kanban board with a paginated Data Table, implementing a standard Product CRUD interface, and adding a Revenue Dashboard. Additionally, implement atomic inventory tracking that deducts stock upon checkout.

## User Stories
- As an **admin**, I want to view a paginated data table of all orders with status filters, so that the system remains usable even when managing hundreds of daily orders.
- As an **admin**, I want to add, edit, and delete products using a standard form, so I can easily manage my store's catalog.
- As an **admin**, I want to view a Revenue Dashboard with a 30-day chart and total sales metrics, so I can track business performance.
- As a **system**, I need to deduct inventory from products at the moment of checkout to prevent overselling.

## Acceptance Criteria
- [x] **Orders Refactor:** `/admin/orders` is a data table, paginated (25 items/page), with tabs for `All`, `Pending`, `Confirmed`, `Shipped`, and `Cancelled`. Quick-view slip thumbnails remain embedded in the table rows.
- [x] **Product ERP:** `/admin/products` allows standard CRUD operations on the `Product` model with pagination (25 items/page) and image upload to Cloudinary.
- [x] **Inventory:** A new `inventory` field is added to the `Product` schema. Checkout logic is updated to decrement this field atomically using Prisma.
- [x] **Revenue Dashboard:** `/admin/dashboard` renders an interactive Recharts line chart of recent revenue, supported by fast, indexed queries and caching.

## Task Cards Implemented
- `TASK-036` — Orders: admin orders table refactor
- `TASK-037` — Inventory: product database schema and inventory logic
- `TASK-038` — Products: product ERP CRUD interface
- `TASK-039` — Revenue: revenue dashboard analytics
