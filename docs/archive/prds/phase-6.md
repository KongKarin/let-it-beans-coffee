# Phase 6 PRD: Migrate Product Catalog to Real Database

**Phase number:** 6
**Previous phase status:** Phase 5 must be in `tasks/done/`.
**Author:** Product Manager Agent

## Goal
Replace the mock product data used since Phase 2 with a real `products` table in the existing PostgreSQL database, and update all pages/logic that referenced mock data to read from the database instead.

## Why this phase exists (and why it's smaller than originally planned)
The original plan had this phase "connect the real database" from scratch. Per ADR 0005, the database has existed since Phase 3 — so this phase is narrower: migrate one remaining piece (products) off mock data, not stand up infrastructure.

## User stories
- As the **project owner**, I want to add/edit/remove products without touching code, so running the store doesn't require a developer every time.
- As a **customer**, I want the catalog, cart, and orders to all reference the same real product data, so prices and details are always consistent.

## Acceptance criteria
- [ ] `products` table exists via migration, with bilingual fields (`name_th`/`name_en`, etc.) per `knowledge/database-conventions.md`
- [ ] Existing mock products are seeded into the real table (a seed script, not manual entry)
- [ ] Product listing, product detail, cart, and checkout all read from the real `products` table — no remaining references to the mock data module
- [ ] `cart_items` and `order_items` foreign keys now correctly reference real `products.id`
- [ ] Regression check: cart and checkout flows from Phases 4–5 still work correctly against real data
- [ ] Branch: `phase-6/product-catalog-migration`

## Out of scope for this phase
- A UI for the project owner to manage products (that's a reasonable future phase, not yet scoped — flag to project owner if wanted before Phase 7)
- Any new customer-facing feature — this phase is a data migration, not new functionality

## Task cards created for this phase
- `TASK-016` — Engineer: `products` table + migration + seed script
- `TASK-017` — Engineer: replace mock data references across listing/detail/cart/checkout

## Handoff
→ **Engineer Agent** only for implementation → **QA Agent** for full regression across Phases 2–5 functionality (this phase's whole risk is "did I break something that already worked").
