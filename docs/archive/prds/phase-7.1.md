# Phase 7.1 PRD: Advanced Tech Stack & Security Upgrades

**Phase number:** 7.1
**Previous phase status:** Phase 7 must be in `tasks/done/`.
**Author:** Product Manager Agent

## Goal
Improve system resilience, security boundaries, storage longevity, and search visibility before launching the store to the public internet (Phase 8). This phase bridges the gap between a working local prototype and a secure, production-grade application.

## User stories
- As a **customer**, I want my payment slip to be stored securely and load fast, and my checkout data to be strictly validated.
- As the **store owner**, I want my admin panel and orders to be protected from automated brute-forcing or spam, and deleted products to not break old order logs.
- As the **store owner**, I want the store to index correctly on search engines, so customers can search for our roasted beans.

## Acceptance criteria
- [ ] **Zod End-to-End Validation**: All POST/PATCH/PUT API payload boundaries (specifically signup, cart updates, checkout, and admin updates) are parsed and validated using Zod schemas.
- [ ] **Cloud Storage Integration**: Shift slip uploads from local server storage to Cloudinary, ensuring slips persist across server redeploys and load via secure HTTPS URLs.
- [ ] **Security Headers & Rate Limiting**: Next.js configuration serves security headers (CSP, HSTS, X-Frame-Options). Rate-limiting middleware is implemented on authentication (`/api/auth/*`, `/api/signup`) and checkout (`/api/checkout`) API endpoints.
- [ ] **SEO Optimization**: Implement dynamic OpenGraph metadata for product detailed routes, correct metadata tags on static pages, and an auto-generated sitemap layout.
- [ ] **Prisma Soft Deletes**: Apply soft delete schema updates (`deletedAt` field) on the `Product` and `Order` tables, using Prisma Client extensions to automatically filter out deleted items on queries.

## Out of scope for this phase
- Redis session caching or database read replica caching (agreed to defer until traffic warrants it).
- Automated payment matching via banking APIs (slips remain manually verified by the admin).

## Task cards created for this phase
- `TASK-025` — Engineer: Zod schemas and API payload validation
- `TASK-026` — Engineer: Cloudinary storage integration for slip uploads
- `TASK-027` — Engineer: Security headers and route rate limiting
- `TASK-028` — Engineer: SEO dynamic metadata and dynamic sitemap
- `TASK-029` — Engineer: Prisma soft deletes for Product and Order models

## Handoff
→ **Software Architect Agent** (Architecture review of task requirements & writing ADRs if necessary) → **Full Stack Engineer Agent** (TASK-025 to TASK-029) → **QA Agent** (Boundary testing & validation run).
