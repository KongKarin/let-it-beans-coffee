# TASK-008: Automated Postgres backup job
**Phase:** 3 | **Agent:** DevOps
## Description
Set up a daily automated backup of the Postgres volume, stored off the main VPS disk. Starts now per ADR 0005 (not deferred to Phase 6).
## Acceptance criteria
- [ ] Backup job runs on a schedule
- [ ] Backup stored on a separate disk/volume
- [ ] Restore procedure documented in `docs/architecture/`
