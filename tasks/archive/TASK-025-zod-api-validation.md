# TASK-025: Zod schemas and API payload validation
**Phase:** 7.1 | **Agent:** Engineer

## Acceptance criteria
- [ ] Define Zod validation schemas for all write API endpoints (signup payload, cart add/update payload, checkout payload, admin order verify action).
- [ ] Update route request handlers to parse inputs using the schemas.
- [ ] Return clean 400 Bad Request responses with input error details if schemas fail to parse.
- [ ] Connect client-side forms to validation logic to show clear user error messages.
