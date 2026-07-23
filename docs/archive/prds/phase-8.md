# Phase 8 PRD: Production Deployment

**Phase number:** 8
**Previous phase status:** Phase 7.4 must be in `tasks/done/`.
**Author:** Product Manager Agent

## Goal
Take the app from "runs correctly in local Docker" to "reachable on the public internet on our own VPS," with SSL, a reverse proxy, and basic monitoring — the first real go-live.

## Why this phase exists
Every phase so far has been built and tested locally via `docker-compose up`. This is the phase where DevOps Agent's ownership (per `agents/devops.md`) becomes the main event instead of a supporting task (backups, etc.) alongside other agents' work.

## User stories
- As the **project owner**, I want the store reachable at a real domain over HTTPS, so customers can actually visit and trust it.
- As the **project owner**, I want to know if the site goes down, so I can fix it before losing sales.
- As the **project owner**, I want a documented rollback plan, so a bad deploy doesn't turn into a multi-hour outage.

## Acceptance criteria
- [ ] **Pre-deployment Security & Seeding:**
  - Configure environment variables for Password hashing salt/secret (`BCRYPT_SALT_ROUNDS`).
  - Configure environment variables for default admin username (`ADMIN_EMAIL`) and password (`ADMIN_PASSWORD`).
  - Update seeding scripts to seed **only a single admin user** using these environment variables on fresh production database deployment.
- [ ] App is deployed on the VPS via Docker, using the same `docker-compose` setup validated locally since Phase 1 (no undocumented manual server changes, per `agents/devops.md`)
- [ ] Domain is configured with valid SSL (e.g. via Caddy/Traefik + Let's Encrypt)
- [ ] Reverse proxy correctly routes to the app container
- [ ] Basic uptime + error-log monitoring is in place
- [ ] A written rollback plan exists in `docs/architecture/deploy-log.md` **before** this deploy goes live, not after
- [ ] Full smoke test on production: sign up, browse, cart, checkout, admin verification — all pass against the live environment
- [ ] Branch/deploy tracked per `agents/devops.md`

## Out of scope for this phase
- Auto-scaling or high-availability setup (single VPS is the agreed target — see `knowledge/tech-stack.md`; revisit only if traffic actually demands it)
- CI/CD pipeline automation beyond what's needed for a single deploy (can be a future improvement, not required for launch)

## Task cards created for this phase
- `TASK-021` — DevOps: production docker-compose + environment config
- `TASK-022` — DevOps: domain, SSL, reverse proxy
- `TASK-023` — DevOps: monitoring/alerting + rollback plan doc
- `TASK-024` — QA: full production smoke test

## Handoff
→ **DevOps Agent** (TASK-021–023) → **QA Agent** (TASK-024, production smoke test) → back to **project owner** for final go/no-go on public launch.
