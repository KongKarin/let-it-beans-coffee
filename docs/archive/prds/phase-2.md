# Phase 2 PRD: Product Catalog (Mock Data)

**Phase number:** 2
**Previous phase status:** Phase 1 must be in `tasks/done/` before this starts.
**Author:** Product Manager Agent

## Goal
Build the product listing and product detail pages, driven entirely by mock data. Prove out the core browsing experience before anything is real (no DB, no auth, no cart yet).

## Why this phase exists
Per `knowledge/coding-standards.md`, mock data comes before the real database so UI bugs and data-layer bugs never get tangled together. This is also the first phase where the Designer Agent produces a real UI flow — Phase 1 had no real screens.

## User stories
- As a **customer**, I want to see a list of products with photo, name, and price, so I can browse what's for sale.
- As a **customer**, I want to click into a product and see full details, so I can decide whether to buy it.
- As a **customer**, I want product names and descriptions in my chosen language (TH/EN), so I can understand what I'm buying.

## Acceptance criteria
- [ ] Product listing page renders ≥5 mock products (photo, name, price)
- [ ] Product detail page renders full mock product info (name, description, price, image)
- [ ] Both pages fully bilingual (TH/EN), matching `knowledge/ui-guidelines.md`
- [ ] Mock data lives in a clearly separated file/module so it's obvious what gets replaced in Phase 6
- [ ] Passes `prompts/review/qa-review-checklist.md`
- [ ] Branch: `phase-2/product-catalog-mock`

## Out of scope for this phase
- Real database (still mock data — see ADR 0005)
- Cart, checkout, login (later phases)
- Search or filtering (catalog is under 20 items — not needed per `knowledge/business.md`)

## Task cards created for this phase
- `TASK-002` — Designer: product listing & detail UI flow
- `TASK-003` — Engineer: build product listing page (mock data)
- `TASK-004` — Engineer: build product detail page (mock data)

## Handoff
→ **Designer Agent** first (TASK-002), then **Engineer Agent** (TASK-003, TASK-004).
