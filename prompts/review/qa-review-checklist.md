# QA Review Checklist

- [ ] Ran the actual flow, not just read the code
- [ ] Checked against the phase PRD's acceptance criteria
- [ ] If auth or payment logic changed: full regression check done
- [ ] Bilingual check: TH and EN both render correctly
- [ ] No console errors on the happy path
- [ ] Bug reports (if any) include exact steps to reproduce
- [ ] If the task touched an API route: `docs/api/` was updated (per the Docs Coverage Map in `.agents/rules/task-board-protocol.md`) — treat a missing update as a fail, not a nice-to-have
- [ ] Loading check: Ensure any page with loading states (e.g. `Loading...`) displays the `letitbeans-logo.svg` image with `animate-pulse` instead of plain text
