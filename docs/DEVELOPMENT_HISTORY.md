# 📜 Development History & Git Branch Log

This document provides an **authentic 1:1 mapping** of all development milestones for **Let It Beans Coffee**, traced directly from the repository's actual Git feature branches (`git branch -a`).

---

## 🚀 Git Branch Timeline Overview

```
[Phase 1-3] Core Scaffold, Catalog & Database 
   └──► [Phase 4-6] Cart, PromptPay Checkout & Catalog Migration
         └──► [Phase 7.1 - 7.7] UX Review, CRM, Variants & OAuth
               └──► [Phase 7 Admin & Security] Admin Management & QA Red Team Audit
```

---

## 📌 Detailed Phase & Branch Breakdown

### Phase 1: Next.js & Docker Scaffold
- **Git Branch**: `phase-1/nextjs-docker-scaffold`
- **Deliverables**: Initialized Next.js (App Router), Docker Compose PostgreSQL database, Tailwind CSS v4 design system, custom Google Fonts (`Quicksand`, `Inter`, `IBM Plex Mono`), and bilingual routing infrastructure (`next-intl`).

### Phase 2: Product Catalog & Schema
- **Git Branch**: `phase-2/product-catalog`
- **Deliverables**: Designed Prisma schema for `Product` and `ProductVariant` (250g, 500g, 1000g). Built single-origin coffee bean catalog with Thai/English descriptions, roast levels, elevation, and process tags.

### Phase 3: Authentication & Database Core
- **Git Branch**: `phase-3/auth-and-database`
- **Deliverables**: Configured `@next-auth/prisma-adapter`, PostgreSQL client initialization, and core Credentials authentication provider.

### Phase 4: Shopping Cart State
- **Git Branch**: `phase-4/shopping-cart`
- **Deliverables**: Built persistent client-side cart store using `Zustand` with localStorage sync, quantity selectors, and slide-over cart UI.

### Phase 5: Checkout & PromptPay Integration
- **Git Branch**: `phase-5/checkout-promptpay`
- **Deliverables**: Built `/checkout` page with dynamic PromptPay QR code generation (`promptpay-qr`), address collection, and payment slip upload foundation.

### Phase 6: Product Catalog & Variant Migration
- **Git Branch**: `phase-6/product-catalog-migration`
- **Deliverables**: Migrated product schema to support multi-variant pricing, stock management per variant, and relational database constraints.

---

### Phase 7.1: Advanced Layout & Upgrades
- **Git Branch**: `phase-7.1/advanced-upgrades`
- **Deliverables**: Global Header/Footer refinements, smooth scroll wrappers (`ScrollFadeWrapper`), and responsive navigation UI.

### Phase 7.2: UI Profiles & CRM Foundation
- **Git Branch**: `phase-7.2/ui-profiles-crm`
- **Deliverables**: User Profile dashboard (`/profile`), default delivery address management, and customer order status listing (`/dashboard/orders`).

### Phase 7.3: ERP & Scalable Customer Management
- **Git Branch**: `phase-7.3/erp-scalable-crm`
- **Deliverables**: Admin Customer list (`/admin/customers`) and Customer Detail view showing order history and lifetime spend analytics.

### Phase 7.4: UX/UI Review & Scrollytelling
- **Git Branch**: `phase-7.4/ux-ui-review`
- **Deliverables**: Interactive homepage scrollytelling (`ScrollytellingOrigin`), brewing method guides, and mobile UI polish.

### Phase 7.5: Variants Tracking & Inventory Reservation
- **Git Branch**: `phase-7.5/variants-tracking`
- **Deliverables**: Implemented transaction-safe inventory reservation (`inventory` vs `reserved` stock) during checkout, order status history audit logs (`OrderStatusHistory`), and tracking code entry.

### Phase 7.6: Social OAuth & Hybrid Cart Sync
- **Git Branch**: `phase-7.6/social-and-hybrid-cart`
- **Deliverables**: Configured Google OAuth & LINE Login OAuth providers in NextAuth. Implemented hybrid cart strategy (Zustand client cart syncing with PostgreSQL `CartItem` table upon login).

### Phase 7.7: Profile Avatar & GDPR Anonymization
- **Git Branch**: `phase-7.7/profile-and-avatar`
- **Deliverables**: Backend avatar upload via Cloudinary (`uploadAvatarBuffer`) with automatic cleanup. Built GDPR-compliant account deletion workflow (`status: "anonymized"`, `deletedAt: Date`).

---

### Phase 7 Admin: Admin Suite & Dashboard Analytics
- **Git Branch**: `phase-7/admin-order-management`
- **Deliverables**:
  - Protected `/admin` layout (`session.user.role === "admin"`).
  - Order Data Table with status filter tabs (All, Pending Verification, To Ship, Shipped, Cancelled), tracking code entry, and payment slip viewer.
  - Product Form with 2-column layout, real-time image preview (`URL.createObjectURL`), and soft-delete capabilities.
  - Revenue analytics charts (`Recharts`), time-series filters (7d / 30d / 1y), Top 5 Best-Sellers, Top VIP Buyers, and UTF-8 BOM CSV Exporter.

### Phase 7 QA: Red Team Security Audit & Hardening
- **Git Branch**: `phase-7/qa-redteam`
- **Deliverables**:
  - **OWASP Top 10 Audit**: Fixed Broken Access Control (A01) on CSV export endpoints.
  - **Security Headers**: Enforced CSP, HSTS, X-Frame-Options, and Referrer-Policy headers in `next.config.ts`.
  - **Docker Hardening**: Removed hardcoded secrets from `docker-compose.yml`, used environment variable references, unexposed PostgreSQL port 5432 from external network, created `.env.example`, and initialized MIT License.

---

## 📈 Database Schema Mapping

1. `User` — Profile, Address, Role, Account Status (`active`, `pending_deletion`, `anonymized`)
2. `Account` & `Session` — NextAuth OAuth link (Google, LINE)
3. `Product` & `ProductVariant` — Single-origin beans, sizes (250g, 500g, 1000g), inventory & reserved stock
4. `CartItem` — Server-synced shopping cart items
5. `Order` & `OrderItem` — Immutable purchase snapshot (Price at time of purchase, shipping address)
6. `OrderStatusHistory` — State transition audit trail (`pending_verification` $\rightarrow$ `confirmed` $\rightarrow$ `shipped` $\rightarrow$ `cancelled`)
