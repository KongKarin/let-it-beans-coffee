# Phase 1 PRD: Project Scaffold

**Phase number:** 1
**Previous phase status:** N/A — this is the first phase.
**Author:** Product Manager Agent

## Goal
Stand up a working, reproducible project skeleton — Next.js app, Docker/docker-compose, and bilingual (TH/EN) support wired in — so every later phase builds on a foundation that already runs and already handles both languages. No real product content or business logic yet.

## Why this phase exists
Per `knowledge/coding-standards.md`, we build the smallest testable slice first. Retrofitting Docker or i18n after several phases of feature work is expensive; setting them up now costs almost nothing because there's no content yet to convert.

## User stories
- As the **project owner**, I want to run `docker-compose up` on a clean machine and see the app load, so I know the environment is reproducible before any real feature work starts.
- As a **future customer**, I want to be able to switch between Thai and English on any page, so the site is usable regardless of which language I read.
- As the **Engineer Agent in later phases**, I want a working i18n setup already in place, so I don't have to retrofit translation into pages that already exist.

## Acceptance criteria
- [ ] `docker-compose up` starts the Next.js app on a clean machine with no manual setup steps beyond that one command
- [ ] App loads at `localhost` with no console errors
- [ ] At least one placeholder page renders in both Thai and English
- [ ] A visible language switcher toggles between TH and EN and the choice persists across navigation
- [ ] Project structure follows `knowledge/coding-standards.md` (branch: `phase-1/nextjs-docker-scaffold`)
- [ ] No database connection required yet — none should exist in this phase's code

## Out of scope for this phase
- Any real page content (product listing starts in Phase 2)
- Database of any kind (database starts in Phase 3 per ADR 0005)
- Authentication (Phase 3)
- Styling polish beyond "not broken" — Tailwind is wired in, but visual design work belongs to later phases once the Designer Agent has produced flows for real screens
- Deployment to the VPS (DevOps Agent's first real deploy is later, once there's something worth deploying)

## Task cards created for this phase
- `tasks/backlog/TASK-001-nextjs-docker-scaffold.md` (already exists — matches this PRD's acceptance criteria; moved to `tasks/todo/` now that Phase 1 is active)

## Handoff
→ **Designer Agent**: nothing to design yet for Phase 1 itself (no real screens), but confirm `knowledge/ui-guidelines.md` conventions (spacing scale, primary button style) are reflected in whatever placeholder page ships, so Phase 2 has a consistent base to build on.
→ **Engineer Agent**: pick up `TASK-001` directly from `tasks/todo/`.
