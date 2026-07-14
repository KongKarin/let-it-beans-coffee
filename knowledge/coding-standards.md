# Coding Standards

## Workflow rules (apply to every agent that writes code)
1. **Never take on a large task in one shot.** Break work into the smallest unit that can be tested independently.
2. **Work on a feature branch per task** — never commit directly to `main`. Branch name format: `phase-N/short-task-name` (e.g. `phase-2/product-listing-page`).
3. The project owner merges to `main` by hand after a manual check. Agents do not self-merge.
4. **Use mock data before wiring up the real database**, to separate UI bugs from data-layer bugs.
5. Any feature involving money (checkout, total calculation, order status) must ship with an automated test, not just a manual "looks right" check.
6. After finishing a task, write a short handoff summary (see `prompts/templates/task-handoff-template.md`) before marking it done.

## Commit message format
`[phase-N][agent] short description`
Example: `[phase-3][engineer] add login form and session handling`

## File/folder conventions
- Task files live in `tasks/` and move left-to-right through `backlog → todo → in-progress → review → done` as work progresses.
- One task = one file, named `TASK-###-short-title.md`.
