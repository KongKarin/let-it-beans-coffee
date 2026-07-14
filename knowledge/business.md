# Business Context

## Overview
- Small-scale e-commerce web app, personal-business level.
- Goal: a "genuinely usable" store, roughly Shopify-simple — not every feature, just what's needed.
- Starting catalog size: **fewer than 20 products** — do not design for large scale (no complex pagination, no advanced search, no deeply nested categories).

## MVP Scope (must have from v1)
- Home page — featured/all products
- Product listing page
- Product detail page
- Shopping cart
- Checkout page
- **Customer account/login** — required from the start (decision logged in `docs/decisions/0004-login-and-bilingual-v1.md`)
  - Customers must sign up/log in before placing an order.
  - Order history is tied to the user's account.
- **Bilingual support: Thai (TH) and English (EN)** — required from v1.
  - Language switcher visible to customers.
  - All UI text translatable in both languages.
  - Product data model supports both languages from the start (e.g. separate `th`/`en` fields).

## Payment Method
- **PromptPay QR** is the primary channel at launch.
- Flow: checkout → system shows PromptPay QR (auto-calculated amount) → customer transfers and uploads a payment slip → order status = "pending verification" until an admin confirms it.
- **Not required yet:** real payment gateway integration (Omise, Stripe, 2C2P) — later phase.
- Operational note: this makes the project owner the manual "payment gateway" — every order needs a human to check a slip and update status. No fraud-prevention mechanism exists yet.

## Out of Scope (this phase of the project)
- Complex coupon/promotion system
- Product recommendation/AI features
- Multi-vendor (multiple shops on one site)
- Separate mobile app (responsive web only)
