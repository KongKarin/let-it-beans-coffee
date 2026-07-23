# Phase 7.2 PRD: Front-End Design System, Profiles & Admin CRM

**Phase number:** 7.2
**Previous phase status:** Phase 7.1 must be completed and merged.
**Author:** Product Manager Agent
**Status:** ✅ Approved by project owner — 2026-07-16
**Architect review:** See `docs/decisions/0010-phase-7-2-architect-review.md` — all four recommendations are adopted as binding constraints for this phase.

## Goal
Implement a premium, unified user interface using the Figma design system (foundations & components), expand checkout details, construct editable customer profiles (with Cloudinary avatar uploads), build customer order history dashboards, and establish an Admin CRM dashboard to manage customer accounts and order verification logs.

## User stories
- As a **customer**, I want to browse a beautiful, professional coffee landing page that tells the stories of each single-origin coffee.
- As a **customer**, I want to save my delivery address and phone number in my profile, upload a profile picture, and easily select my saved address during checkout.
- As a **customer**, I want to view my past order history and order tracking status on a personal dashboard.
- As an **admin**, I want to view a CRM list of all customers, inspect their profiles, and audit their past orders and payment verification statuses.

## Acceptance criteria

### 1. Official Premium Landing Page (`TASK-030`)
- **Aesthetic:** Enforce the Page 1 design token foundations:
  - Colors: Cream `#FAF6EF` background, Espresso `#1C1512` dark sections/footers, Terracotta `#A85F35` primary buttons, Ink `#2A211C` body text.
  - Fonts: Quicksand headings, Inter body text, IBM Plex Mono specifications.
- **Content:** Hero banner, single-origin showcasing (Beija Flor, El Mirador, Pedra Branca) with color-coded badges, brewing instructions (Drip, Syphon, Espresso, Moka Pot), and call-to-actions linking to the shop catalog.

### 2. Checkout Enhancements (`TASK-031`)
- **Delivery Fields:** Expand form to capture full shipping details: Street Address, City, State, Country, and Postal Code.
- **Visual Cart Recap:** Display thumbnail product images, quantity counts, and subtotal calculations next to the payment slip upload form.
- **Address Snapshot (ADR-0010 §1):** Shipping fields captured at checkout must be written directly to the `Order` record at creation time. Do NOT reference the user's profile address by FK at order-read time — snapshot at write time.

### 3. Editable User Profile (`TASK-032`)
- **Profile fields:** Editable Name, Phone number, and Default Shipping Address (Street, City, State, Country, Zip).
- **Avatar upload:** File upload field allowing profile avatar uploads, streamed directly to Cloudinary using the `let-it-beans-avatars/` folder segment (ADR-0010 §2). Rate-limited to 5 uploads per 15 minutes per IP via middleware (ADR-0010 §4).
- **Address Sync:** Toggle during checkout: "Use default address from profile" to auto-populate shipping fields. Populating from profile is client-side copy only — the snapshot is written server-side on order creation.

### 4. User Dashboard & Order History (`TASK-033`)
- **Route:** `/en/dashboard` or `/en/profile/orders`.
- **Content:** Lists all past orders made by the logged-in customer, displaying their verification statuses (`pending_verification`, `confirmed`, `shipped`, `cancelled`), total price, order date, and slip preview.

### 5. Admin CRM Dashboard (`TASK-034`)
- **Route:** `/en/admin/customers`.
- **Content:** Admin-only route lists registered users. Allows clicking a customer to view their complete profile, phone, address, and all orders they have placed.
- **Authorization (ADR-0010 §3):** Both the page and its backing API (`/api/admin/customers`) must verify `session.user.role === 'admin'` server-side on every request. Non-admin requests return 401.

## Out of scope for this phase
- Live delivery tracking API integrations (FedEx/DHL tracking is mock-updated by admins).
- Customer messaging/chat channels inside CRM.

## Architectural Constraints (from ADR-0010)
All four decisions in `docs/decisions/0010-phase-7-2-architect-review.md` are binding:
1. **Address Snapshot Pattern** — Shipping fields are stored on `Order`, not referenced from `User.address` at read-time.
2. **Cloudinary Folder Segmentation** — Avatars → `let-it-beans-avatars/`, Payment slips → `let-it-beans-slips/`.
3. **CRM Authorization** — Server-side role check on every admin API call.
4. **Upload Rate Limiting** — Avatar upload endpoint protected at 5 req / 15 min per IP in `src/proxy.ts`.

## Task cards created for this phase
- `TASK-030` — Engineer: Official Premium Landing Page
- `TASK-031` — Engineer: Checkout Enhancements (Delivery Address & Product Images)
- `TASK-032` — Engineer: Editable User Profile & Address Sync
- `TASK-033` — Engineer: User Dashboard & Order History
- `TASK-034` — Engineer: Admin CRM Dashboard
