# 2026-07-15 — Pre-mortem audit findings (Phase 7 complete)

**Attendees:** Project owner, QA Agent  
**Context:** After completing Phase 7 (Admin Order Management), a pre-mortem audit was conducted before moving toward deployment.

## Findings (not actioned yet — to be addressed in future phases or before production deploy)

### 🔴 Critical
1. **Slip upload has no file-type/size validation** — `checkout/route.ts` accepts any file. Should validate MIME type (`image/jpeg`, `image/png`, `image/webp`) and enforce a max size (e.g. 5MB). Potential XSS vector if a `.html` file is uploaded and served.
2. **Uploaded slips stored in `public/`** — slips are served as unauthenticated static files (anyone with the URL can view a customer's bank slip), and will be lost on Docker redeploy. Should move to persistent storage and serve through an auth-protected API route.
3. **Uncommitted work** — resolved in this session by committing Phase 7.

### 🟠 Important
4. **No rate limiting on any API route** — login, signup, checkout, and admin endpoints can be brute-forced or spammed. At minimum, rate limit the login endpoint before production.
5. **Weak `NEXTAUTH_SECRET`** — currently `"supersecret123"`. Must generate a real secret (`openssl rand -base64 32`) for production. 
6. **No customer-facing "My Orders" page** — PRD says "customer-facing status reflects the admin's decision", but customers have no page to check their order status after checkout. Consider adding `/my-orders` in a future phase.

### 🟡 Minor
7. **Hardcoded strings in admin pages** — "No orders pending verification." and "Total" label are hardcoded English instead of using i18n. Should be fixed before production.

## Decision
Project owner decided to **log these findings but not fix them now**. They will be addressed before production deployment (Phase 8 / backlog tasks).
