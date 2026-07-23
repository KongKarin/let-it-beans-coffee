# TASK-044: Social Login (Google & LINE)

**Phase:** 7.6  
**Assignee:** Full Stack Engineer Agent  
**Status:** Todo  

## Context
Add Google OAuth and LINE Login options to the authentication system alongside existing Credentials (email/password). Handle automatic account linking when a social email matches an existing user account.

## Requirements

### Architect
- [ ] Verify NextAuth configuration and `Account` model in `schema.prisma`.
- [ ] Review account linking strategy (match on email for Google).

### Designer
- [ ] Redesign Login page (`/login`) with Google and LINE login buttons at top, divider, and credentials form below.
- [ ] Update Signup page (`/signup`) with social signup options.
- [ ] Ensure brand guidelines for Google and LINE buttons are respected in TH and EN.

### Engineer
- [ ] Configure `GoogleProvider` and LINE provider in `authOptions` (`src/app/api/auth/[...nextauth]/route.ts`).
- [ ] Implement account linking logic for existing users with matching email.
- [ ] Support env variables: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `LINE_CLIENT_ID`, `LINE_CLIENT_SECRET`.

### QA
- [ ] Test Google login flow for new users and existing email users.
- [ ] Test LINE login flow.
- [ ] Verify social users receive `role: "user"` by default.

## Related Docs
- `docs/prd/phase-7.6.md`
- `src/app/api/auth/[...nextauth]/route.ts`
- `prisma/schema.prisma`
