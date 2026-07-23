# ADR 0011: Authenticated User Redirection Strategy for Auth Pages

## Context
A security and UX bug was identified where users who are already logged in could still access the public `/login` and `/signup` routes (e.g., `http://localhost:3000/en/login`). Authenticated users should automatically be redirected away from public-facing credentials collection pages to secure client destinations (like `/profile` or `/dashboard`).

We evaluated two redirection strategies:
1.  **Next.js Middleware Redirection:** Centralized guard in `src/proxy.ts` checking session tokens and matching route suffixes.
2.  **Server-Side Page-Level Redirection:** Dynamic check utilizing `getServerSession` inside page-level Next.js Server Components.

## Decision
We chose **Option 2: Server-Side Page-Level Redirection** for simplicity, robustness, and ease of locale handling. 

By executing `getServerSession` directly inside `login/page.tsx` and `signup/page.tsx`, we resolve the active locale from the page's route parameters dynamically (`params`) and trigger a server-side `redirect()`. This avoids the regex complexity of parsing localized paths inside Next.js middleware and provides a highly maintainable solution.

## Consequences
*   The `login/page.tsx` and `signup/page.tsx` files are updated to be server components executing session lookups before rendering.
*   Authenticated users accessing these routes are immediately redirected to their localized profile page (e.g., `/[locale]/profile`).
*   Next.js middleware remains dedicated to global API rate-limiting and localization checks, preventing bloat.
