# TASK-027: Security headers and route rate limiting
**Phase:** 7.1 | **Agent:** Engineer

## Acceptance criteria
- [ ] Add secure HTTP headers (Content Security Policy, Strict-Transport-Security, X-Frame-Options, X-Content-Type-Options) to `next.config.ts`.
- [ ] Implement rate-limiting middleware or utility using an in-memory bucket (or client side logic + secure session checks) targeting credentials login `/api/auth/callback/credentials`, signup `/api/signup`, and checkout `/api/checkout`.
- [ ] Limit login/signup requests from the same IP (e.g., maximum 5 attempts per minute) and checkout requests (e.g., 3 per minute) returning a 429 Too Many Requests response.
