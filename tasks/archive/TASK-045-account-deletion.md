# TASK-045: Secure Account Deletion (Grace Period & Anonymization)

**Phase:** 7.7
**Assignee:** Full Stack Engineer Agent
**Status:** Todo

## Context
Implement a secure "Delete Account" flow that locks the account for a 30-day grace period instead of immediately deleting the `User` record, preventing accidental or malicious loss of financial records.

## Requirements

### Architect
- [ ] Review `User` schema updates (`deletedAt` or `status` field).
- [ ] Sign off on the anonymization strategy (scrubbing PII vs. DB CASCADE rules).

### Designer
- [ ] Create UI for the Account Deletion section in the User Profile settings.
- [ ] Design the confirmation modal (require typing Email or `delete-my-account`).
- [ ] Design the "Account Pending Deletion" recovery screen upon login during the grace period.

### Engineer
- [ ] Update `schema.prisma` with `deletedAt` and `status` for `User` if necessary.
- [ ] Implement `POST /api/user/delete` (lock account, clear sessions).
- [ ] Update authentication flow (`authorize` and OAuth callbacks) to check if account is locked, and provide a way to cancel deletion.
- [ ] Create server-side logic (e.g., cron or background API) for 30-day anonymization (Scrub PII, Unlink OAuth).

### QA
- [ ] Test typing validation (email vs LINE users).
- [ ] Test login block/recovery during the 30-day grace period.
- [ ] Ensure `Order` and `OrderItem` records are preserved after a user is "deleted".

## Related Docs
- `docs/prd/phase-7.7.md`
