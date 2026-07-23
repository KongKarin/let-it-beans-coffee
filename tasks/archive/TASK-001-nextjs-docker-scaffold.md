# TASK-001: Next.js + Docker + i18n project scaffold

**Phase:** 1
**Agent:** Full Stack Engineer

## Description
Create a bare Next.js (App Router) project that runs successfully, with Docker + docker-compose set up from the start, and basic i18n (TH/EN) with a working language switcher.

## Acceptance criteria
- [ ] `docker-compose up` starts the app on a clean machine
- [ ] App runs at localhost with no errors
- [ ] Language switcher toggles between TH and EN on at least one placeholder page
- [ ] Branch: `phase-1/nextjs-docker-scaffold`

## Out of scope for this task
- Any real page content (product listing comes in Phase 2)
- Database connection (not needed yet)

---

# Task Handoff

**Task:** TASK-001
**Agent:** Full Stack Engineer
**Branch:** phase-1/nextjs-docker-scaffold

## What changed
- Scaffolded Next.js 16 app with Tailwind CSS and App Router.
- Integrated `next-intl` for i18n support with Thai (th) and English (en) locales.
- Restructured `app/` to `app/[locale]/` for localized routing.
- Configured Next.js for standalone output (`next.config.ts`).
- Created `Dockerfile` and `docker-compose.yml` for containerized production setup.
- Appended .gitignore from scaffold to root .gitignore.

## How to verify
- Run `npm run build` to verify local build passes.
- (If Docker is installed locally): Run `docker compose up -d --build` to ensure the environment comes up clean on localhost:3000.
- Switch between `/en` and `/th` locally to test i18n toggling.

## Anything the next agent should know
- `middleware.ts` was renamed to `proxy.ts` according to Next.js 16's deprecation warnings.
- The Next.js project is rooted at the top level of the repository, not nested in a generic `src/` folder (the `src/` directory contains standard Next.js `app`, `i18n`, `messages`, etc).
