# Let It Beans Coffee

A small personal e-commerce store, built with a 5-agent AI team.

## Start here
- New to this project? Read `knowledge/business.md` first.
- Building the app? Each AI agent has its own operating manual in `agents/`.
- Looking for a past decision? Check `docs/decisions/` before asking again — it's probably already settled.

## The team
| Agent | File |
|---|---|
| Product Manager | `agents/product-manager.md` |
| UX/UI Designer | `agents/designer.md` |
| Full Stack Engineer | `agents/engineer.md` |
| QA | `agents/qa.md` |
| DevOps | `agents/devops.md` |

## Workflow
Sequential, per phase: **PM → Designer → Engineer → QA → DevOps**, fully completing one phase before the next starts. See `docs/decisions/0003-sequential-phase-workflow.md`.

## Folder guide
- `src/` — the Next.js app itself
- `agents/` — one operating manual per AI agent (role, responsibilities, handoff rules)
- `docs/` — PRDs, architecture notes, API docs, decision log, meeting notes
- `tasks/` — kanban-style task tracking: backlog → todo → in-progress → review → done
- `knowledge/` — shared reference the whole team reads: business rules, tech stack, coding standards, UI guidelines, database conventions
- `prompts/` — reusable templates for handoffs, reviews, and phase planning

## Current stack
Next.js · PostgreSQL (Docker, self-managed VPS) · NextAuth · Tailwind CSS · next-intl
Full detail: `knowledge/tech-stack.md`
