# TASK-021: Production docker-compose + environment config

**Phase:** 8  
**Assignee:** DevOps Agent  
**Status:** Todo  

## Context
Deploy the app using a secure `docker-compose.prod.yml` matching our local environment setup but optimized for production security and data persistence.

## Requirements
- [ ] Create `.env.production.example` template with all production variables:
  - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (admin user account)
  - `BCRYPT_SALT_ROUNDS` (configurable password hashing complexity)
  - NextAuth, Database connection string, and Cloudinary keys
- [ ] Refactor `prisma/seed.ts` to check if `NODE_ENV === 'production'` and only seed a single admin account using the environment variables (no hardcoded credentials or dummy customer accounts).
- [ ] Write `docker-compose.prod.yml` mapping persistent host volumes for PostgreSQL storage (e.g. `/var/lib/postgresql/data`) and isolating port `5432` within the internal Docker network.

## Related Docs
- `docs/prd/phase-8.md`
- `prisma/seed.ts`
