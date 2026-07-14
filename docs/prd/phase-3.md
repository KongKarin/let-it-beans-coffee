# Phase 3 PRD: Customer Auth + Database Goes Live

**Phase number:** 3
**Previous phase status:** Phase 2 must be in `tasks/done/`.
**Author:** Product Manager Agent

## Goal
Stand up real PostgreSQL (per ADR 0001 and ADR 0005) and build customer sign-up/login. This is the first phase where anything is genuinely persistent.

## Why this phase exists
Login was decided as required-from-v1 (ADR 0004). For it to be real rather than fake, persistent storage has to exist now, not in Phase 6 as originally sketched — see ADR 0005 for the correction and its consequences.

## User stories
- As a **customer**, I want to create an account, so I can place orders under my identity.
- As a **customer**, I want to log in and stay logged in across visits, so I don't have to sign in every time.
- As the **project owner**, I want my customer data backed up automatically from day one it exists, so a server failure doesn't wipe out real customer accounts.

## Acceptance criteria
- [ ] `docker-compose.yml` includes a PostgreSQL service; `docker-compose up` on a clean machine brings up app + database together
- [ ] `users` table exists via a migration (per `knowledge/database-conventions.md` — no manual schema edits)
- [ ] Sign-up and login work end-to-end using NextAuth + Postgres adapter
- [ ] Passwords are hashed, never stored in plaintext (baseline security, not optional)
- [ ] Automated daily backup job for the Postgres volume is running (DevOps task — starts now per ADR 0005, not Phase 6)
- [ ] Auth screens fully bilingual (TH/EN)
- [ ] Passes `prompts/review/qa-review-checklist.md`, with QA specifically confirming session persistence across a page reload
- [ ] Branch: `phase-3/auth-and-database`

## Out of scope for this phase
- Product catalog still on mock data (migrates in Phase 6, not now)
- Password reset / email verification flows (basic sign-up/login only for v1 — flag to project owner if this is actually needed sooner)
- Social login (Google/Facebook) — not requested, don't add speculatively

## Task cards created for this phase
- `TASK-005` — Designer: sign-up/login flow + error states
- `TASK-006` — Engineer: Postgres + Docker service, migrations, `users` table
- `TASK-007` — Engineer: NextAuth sign-up/login implementation
- `TASK-008` — DevOps: automated Postgres backup job

## Handoff
→ **Designer Agent** (TASK-005) → **Engineer Agent** (TASK-006, TASK-007) → **QA Agent** → **DevOps Agent** (TASK-008, can start in parallel with QA once TASK-006 is done, since backups don't depend on the login UI being finished).
