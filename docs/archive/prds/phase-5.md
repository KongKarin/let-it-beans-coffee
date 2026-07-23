# Phase 5 PRD: Checkout + PromptPay QR

**Phase number:** 5
**Previous phase status:** Phase 4 must be in `tasks/done/`.
**Author:** Product Manager Agent

## Goal
Turn a cart into a real order: checkout page, auto-generated PromptPay QR for the exact total, slip upload, and an order status that starts as "pending verification."

## Why this phase exists
This is the core money-handling phase — the point where the store can actually take an order. Per `knowledge/business.md`, this remains a manual-verification flow (no real payment gateway yet), so the emphasis is on making that manual process safe and auditable, not automating payment.

## User stories
- As a **customer**, I want to check out my cart and see exactly what I owe, so I know how much to pay.
- As a **customer**, I want a PromptPay QR code for the exact amount, so I can pay without typing in numbers myself.
- As a **customer**, I want to upload my payment slip right after paying, so my order can be verified.
- As the **project owner**, I want every order status change logged, so I can trace what happened if a customer disputes an order.

## Acceptance criteria
- [ ] `orders`, `order_items`, and `order_status_history` tables exist via migration, per `knowledge/database-conventions.md` (status changes are logged, not overwritten in place)
- [ ] Checkout page shows cart contents + total, matching the cart from Phase 4
- [ ] PromptPay QR is generated correctly for the exact order total (unit tested)
- [ ] Slip upload works and is attached to the order record
- [ ] Order status starts as `pending_verification` on creation
- [ ] Cart is cleared/converted to an order on successful checkout submission
- [ ] Fully bilingual
- [ ] QA Agent runs the full flow end-to-end at least twice (once happy path, once checking what happens on a failed/incomplete slip upload)
- [ ] Branch: `phase-5/checkout-promptpay`

## Out of scope for this phase
- Real payment gateway integration (Omise/Stripe/2C2P) — explicitly deferred per `knowledge/business.md`
- Admin-side slip verification UI (that's Phase 7 — this phase only creates the order in a pending state)
- Fraud detection on slip uploads (flagged as a known gap in the original steelman review — not building it now, but noting it stays a known risk until the project owner decides otherwise)

## Task cards created for this phase
- `TASK-012` — Designer: checkout flow + QR display + slip upload UI
- `TASK-013` — Engineer: `orders`/`order_items`/`order_status_history` tables + migration
- `TASK-014` — Engineer: PromptPay QR generation (with tests)
- `TASK-015` — Engineer: checkout submission, slip upload, order creation logic

## Handoff
→ **Designer Agent** (TASK-012) → **Engineer Agent** (TASK-013–015) → **QA Agent** (extra scrutiny here — this is a money phase).
