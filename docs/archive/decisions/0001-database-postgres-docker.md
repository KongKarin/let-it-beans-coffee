# ADR 0001: Database — PostgreSQL in Docker on self-managed VPS

**Status:** Decided

**Context:** Original plan considered SQLite (simple, file-based) or Supabase (managed Postgres, free tier). Deployment target was undecided at the time.

**Decision:** DevOps Agent's deployment target is a self-managed VPS running Docker — not a serverless platform (Vercel/Netlify) and not a managed BaaS. This removes the reason to use Supabase (no need to avoid self-hosting) and removes SQLite's main advantage (works around serverless ephemeral filesystems, which doesn't apply here). PostgreSQL in a Docker container also handles concurrent writes and auth sessions better than SQLite once there's more than one simultaneous user.

**Consequence:** Engineer Agent uses a Postgres adapter for auth (e.g. NextAuth + Postgres). DevOps Agent owns backup automation for the Postgres volume.
