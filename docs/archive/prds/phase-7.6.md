# Phase 7.6 PRD: Hybrid Cart & Social Login (Gmail / LINE)

**Phase number:** 7.6
**Previous phase status:** Phase 7.5 completed.
**Author:** PM Agent
**Status:** ✅ Approved by project owner — 2026-07-22

## Goal
Remove the login barrier from the "Add to Cart" action by implementing a **Hybrid Cart** (localStorage → Sync to DB on login). Simultaneously add **Social Login** (Google OAuth + LINE Login) to reduce signup friction. No Guest Checkout — login is still required before payment.

---

## User Stories
- As a **customer**, I want to add products to my cart without logging in first, so that I can browse and decide before committing to an account.
- As a **customer**, I want to log in with my Google or LINE account, so that I don't need to remember another password.
- As a **customer**, when I log in after adding items as a guest, I want my cart to be preserved, so I don't lose what I selected.

---

## Key Design Decisions (from Red Team + Steelman analysis)
- **Cart Merge Strategy B ("Last Action Wins"):** If localStorage has items at login time, it **overwrites** the DB cart entirely. If localStorage is empty, DB cart is used as-is.
- **No Guest Checkout:** Checkout still requires authentication. Stock Reservation (Atomic Update) is unaffected.
- **Social Login coexists with Credentials:** Users can still sign up / log in with email+password.

---

## Acceptance Criteria

### 1. Hybrid Cart — localStorage Layer (Designer + Engineer)
- [ ] Zustand `cartStore` uses `persist` middleware to save cart to `localStorage` when user is **not logged in**.
- [ ] Product Detail page / Product Card "Add to Cart" button works **without** requiring login.
- [ ] Cart page (`/cart`) reads from localStorage when not logged in, from API when logged in.
- [ ] Cart badge in Navbar reflects localStorage count for guests, API count for logged-in users.

### 2. Hybrid Cart — Sync on Login (Engineer)
- [ ] Create `POST /api/cart/sync` endpoint: receives localStorage items array, **replaces** entire DB cart for that user (Strategy B), returns merged cart.
- [ ] On successful login (NextAuth `signIn` callback or client-side redirect), if localStorage cart has items → call `/api/cart/sync` → clear localStorage.
- [ ] If localStorage is empty at login time → skip sync, use existing DB cart.
- [ ] Handle edge cases: deleted products, deleted variants, insufficient stock → silently drop invalid items, notify user of dropped items.

### 3. Social Login — Google OAuth (Engineer)
- [ ] Add `GoogleProvider` to NextAuth config.
- [ ] Handle account linking: if a user already exists with the same email (from Credentials signup), link the Google account to the existing user instead of creating a duplicate.
- [ ] Login page shows "Continue with Google" button with Google branding guidelines.
- [ ] Signup page shows "Sign up with Google" option.

### 4. Social Login — LINE Login (Engineer)
- [ ] Add LINE Login provider to NextAuth config (custom OAuth provider or `next-auth/providers/line`).
- [ ] LINE may not return email — handle gracefully (use LINE userId as identifier, prompt for email on first login if needed for order notifications).
- [ ] Login page shows "Continue with LINE" button with LINE green branding.

### 5. UI Updates (Designer)
- [ ] Login page redesign: Social login buttons on top, divider "or", email+password form below.
- [ ] Signup page: Add social signup buttons.
- [ ] "Add to Cart" button: Remove login redirect, show success toast instead.
- [ ] Cart page: Show "Login to checkout" CTA when user is not logged in.
- [ ] Bilingual (TH/EN) for all new UI text.

### 6. QA & Testing
- [ ] Integration test: Add to cart as guest → Login → Verify cart synced correctly (Strategy B).
- [ ] Integration test: Add to cart as guest with item that went out of stock → Login → Verify invalid item dropped.
- [ ] Integration test: Google OAuth login creates user + links account.
- [ ] Integration test: Existing email user logs in via Google → account linked, not duplicated.
- [ ] Manual test: LINE Login flow end-to-end.

---

## Out of Scope
- Guest Checkout (decided against — Red Team risk: bot stock locking)
- Deployment / DevOps tasks
- LINE OA (Official Account) integration / push messages

---

## Environment Variables Required

| Variable | Source | Purpose |
|---|---|---|
| `GOOGLE_CLIENT_ID` | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) | Google OAuth |
| `GOOGLE_CLIENT_SECRET` | Same as above | Google OAuth |
| `LINE_CLIENT_ID` (aka Channel ID) | [LINE Developers Console](https://developers.line.biz/console/) | LINE Login |
| `LINE_CLIENT_SECRET` (aka Channel Secret) | Same as above | LINE Login |

### How to obtain:
**Google:** Google Cloud Console → APIs & Services → Credentials → Create OAuth Client ID → Web Application → Set redirect URI to `http://localhost:3000/api/auth/callback/google` (dev) and production URL.

**LINE:** LINE Developers Console → Create Provider → Create LINE Login Channel → Set callback URL to `http://localhost:3000/api/auth/callback/line` (dev) and production URL. Enable "email" permission in the channel settings.
