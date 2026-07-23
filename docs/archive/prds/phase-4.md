# Phase 4 PRD: Shopping Cart

**Phase number:** 4
**Previous phase status:** Phase 3 must be in `tasks/done/`.
**Author:** Product Manager Agent

## Goal
Let a logged-in customer add products (still mock data — see ADR 0005) to a cart, adjust quantities, and see a running total, with the cart persisted to the database.

## Why this phase exists
The natural next step after "browse products" and "have an account" is "collect things to buy." Because the database already exists (Phase 3), the cart can be persisted per-user instead of being lost on refresh — a better experience for very little extra cost now.

## User stories
- As a **logged-in customer**, I want to add a product to my cart, so I can buy more than one thing at a time.
- As a **customer**, I want to change quantities or remove items, so I have control before checkout.
- As a **customer**, I want my cart to still be there if I close the tab and come back, so I don't lose my selections.

## Acceptance criteria
- [ ] `cart_items` table exists (`user_id`, `product_id` [references mock product ID for now], `quantity`) via migration
- [ ] Adding/removing/updating quantity works and reflects immediately in the UI
- [ ] Running total calculates correctly (unit tested — this touches money, per `knowledge/coding-standards.md`)
- [ ] Cart persists across a logout/login cycle for the same user
- [ ] Fully bilingual
- [ ] Passes QA checklist, with QA specifically re-verifying login/session still works (regression check per `agents/qa.md`)
- [ ] Branch: `phase-4/shopping-cart`

## Out of scope for this phase
- Checkout itself (Phase 5)
- Guest/non-logged-in cart (login is required before purchase per ADR 0004, so no guest cart path is needed)
- Stock/inventory limits (catalog is <20 items, manually managed — not building inventory tracking unless requested)

## Task cards created for this phase
- `TASK-009` — Designer: cart UI (add/remove/quantity, running total)
- `TASK-010` — Engineer: `cart_items` table + migration
- `TASK-011` — Engineer: cart add/update/remove logic + total calculation (with tests)

## Handoff
→ **Designer Agent** (TASK-009) → **Engineer Agent** (TASK-010, TASK-011) → **QA Agent**.
