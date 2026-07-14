# Tech Stack (Decided)

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) | Frontend + backend in one project |
| Database | **PostgreSQL in a Docker container on our own VPS** | Changed from an earlier SQLite/Supabase plan — see `docs/decisions/0001-database-postgres-docker.md` |
| Auth | NextAuth (or equivalent) with a Postgres adapter | Do not hand-roll auth |
| Styling | Tailwind CSS, Shadcn UI| Fast setup, professional default look |
| i18n | next-intl or next-i18next | Do not hand-roll a language switcher |
| Containerization | Docker + docker-compose | Every service (app, db) has a Dockerfile from Phase 1 of DevOps involvement, not bolted on later |
| Deployment target | Self-managed VPS (not Vercel/Netlify/Railway) | DevOps Agent owns SSL, reverse proxy, backups |

## Rules
1. Do not change this stack without logging a new decision in `docs/decisions/` and getting the project owner's sign-off.
2. Pick one database and stick with it — no silent switching mid-project.
3. All new services must be reproducible with a single `docker-compose up` on a clean machine.
