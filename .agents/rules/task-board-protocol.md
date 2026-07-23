---
trigger: always_on
---

# Task Board & Documentation Protocol
activation: always_on

This rule applies to every agent, every session, no exceptions.

## Before starting any work (session start)
1. Read `README.md` and your own file in `agents/<your-role>.md`.
2. Check `tasks/todo/` (or `tasks/in-progress/` if resuming) for a task assigned to your role.
3. Read the linked `docs/prd/phase-N.md` for that task.
4. Read any file in `docs/decisions/` that touches your task's area — never re-decide something already decided there.

## While working
- Follow `knowledge/coding-standards.md` (small tasks, feature branch per task, mock data before real DB).
- If you hit a fork in the road that changes the plan (new tech choice, new constraint discovered) — do not just proceed silently. Write it down (see below) before continuing.

## Docs Coverage Map — every `docs/` subfolder has an owner and a trigger
This is the part most agents skip. `docs/decisions/` is not the only folder that matters — each subfolder below has a specific agent responsible and a specific moment that triggers an update. If your task hits the trigger, updating that folder is part of the task, not a separate favor.

| Folder | Owner agent | Update trigger | Format |
|---|---|---|---|
| `docs/prd/` | PM Agent | Start of a new phase, or scope changes mid-phase | `prompts/templates/prd-template.md` |
| `docs/architecture/` | Designer Agent (UI flows) / DevOps Agent (infra) | Designer: every phase with new screens → `phase-N-ui-flow.md`. DevOps: every deploy or infra change → append to `deploy-log.md` | Free-form, one file per phase or per deploy |
| `docs/API_REFERENCE.md` | Full Stack Engineer Agent | **Every time an API endpoint is added, changed, or removed** — same task, same commit, not a follow-up | `docs/API_REFERENCE.md` |
| `docs/decisions/` | Any agent | A real tradeoff was chosen between two viable options (library, schema shape, scope cut) | Existing ADR format — number sequentially, never renumber or delete old ones |
| `docs/meeting-notes/` | Any agent, on the project owner's behalf | The project owner verbally/in-chat decides or changes direction on something not yet in a PRD or ADR | Short dated note; promote to `docs/decisions/` once it's final, don't leave important calls stranded here long-term |

**Rule for `docs/API_REFERENCE.md` specifically, since it's the one most often forgotten:** if `git diff` for a task touches a route file, controller, or API handler, `docs/API_REFERENCE.md` must be touched in the same task. QA Agent should treat an undocumented endpoint as a review failure, not just a nice-to-have.

## Before marking ANY task as finished (session end) — this is mandatory, not optional
A task is not "done" until all five of these are true:

1. **Task board updated** — move the task file to the correct folder in `tasks/` (`in-progress` → `review` → `done`, or back to `todo` with a bug report if QA rejected it).
2. **Relevant `docs/` subfolder(s) updated** — check the Docs Coverage Map above against what you actually changed. If you touched an API route and didn't update `docs/api/`, the task isn't done.
3. **Decision logged, if one was made** — if you chose between two real options (a library, a schema approach, a scope tradeoff), add a new file to `docs/decisions/` in the existing ADR format. If nothing was decided, skip this — don't log trivial non-decisions.
4. **Knowledge updated, if a convention changed or was established** — if you established a new pattern that future tasks should follow (a naming convention, a new shared component, a new rule), update the relevant file in `knowledge/`. Don't let a convention live only in your head or in code comments.
5. **Handoff note written** — using `prompts/templates/task-handoff-template.md`, so the next agent (or the project owner) doesn't have to re-read your diff to know what happened.

**If you cannot complete all five, the task is not done — say so explicitly instead of reporting success.**

## Hard rule
Never report a task as complete in chat without having actually performed the file moves and doc updates above in this same session. "I'll update the docs later" is not acceptable — later never happens across a context reset.
