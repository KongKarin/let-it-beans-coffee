# 0013. Hybrid Cart Sync Strategy & Social Login Linking

**Date:** 2026-07-22
**Status:** Accepted

## Context
In Phase 7.6, we implemented a Hybrid Cart allowing guests to add items before logging in. We needed to decide how to handle the local cart state when the user logs in and already has a saved cart in the database.
Additionally, we added Google and LINE OAuth login. We needed to determine the account linking strategy when a social login email matches an existing account email.

## Decisions

### 1. Hybrid Cart Strategy B (Last Action Wins)
Instead of merging quantities (Strategy A), we chose **Strategy B: localStorage overwrites DB**.
- **Reasoning:** It prevents surprising massive quantity spikes if a user forgot what was in their old cart. What they see as a guest is exactly what they will get when they log in. 
- **Implementation:** `POST /api/cart/sync` deletes all existing `CartItem` records for the user and inserts the valid items from localStorage, capping quantities to available inventory.

### 2. Social Account Linking Safety
- **Google:** We enabled `allowDangerousEmailAccountLinking: true` for Google because Google strictly verifies email ownership.
- **LINE:** We did NOT enable auto-linking for LINE. Since LINE does not strictly guarantee email verification upon creation (or relies primarily on phone number), auto-linking poses an account hijacking risk. If a LINE email matches an existing account, NextAuth will throw `OAuthAccountNotLinked`, forcing the user to log in via credentials or Google instead.

### 3. Null Emails for LINE
- We allow `email: null` for LINE users, as the Prisma `User` schema natively supports optional emails and PostgreSQL `UNIQUE` constraints allow multiple `null` values.

## Consequences
- Guests enjoy frictionless shopping up until checkout.
- Database carts are ephemeral on login (overwritten by the local cart if one exists).
- Safe and secure account linking without exposing user accounts to takeover via unverified OAuth providers.
