# ADR 0008: Advanced Tech Stack & Security Upgrades

**Status:** Decided

**Context:**
As part of transitioning from a local prototype to a production-ready application, we evaluated several technical upgrades, including validation strategies, soft delete schemes, cloud file storage, security headers, rate limiting, performance caching, and SEO optimization. We need to formalize which architectural patterns we adopt now and which we defer.

**Decision:**
1. **Validation**: Adopt Zod schemas for all write API endpoints (POST/PATCH/PUT) and forms to ensure strict validation of network payloads.
2. **Cloud Storage**: Migrate payment slip image storage to Cloudinary to support persistent, CDN-backed uploads instead of local ephemeral file storage.
3. **Database Transactions**: Enforce Prisma `$transaction` as a mandatory coding rule for all database writes involving multiple tables/entities (e.g. checkout operations).
4. **Security & Validation**: Configure secure HTTP headers (CSP, HSTS, X-Frame-Options) and implement IP-based rate limiting on sensitive authentication and checkout routes.
5. **SEO Optimization**: Use Next.js dynamic metadata APIs on catalog/detail pages and generate dynamic `sitemap.xml` entries.
6. **Soft Deletes**: Apply soft delete patterns (a `deletedAt` field and filtering via Prisma Client Extensions) specifically to `Product` and `Order` entities to preserve historical data relations.
7. **Performance Cache**: Defer introducing Redis caching. Caching catalog reads via Redis is an unnecessary operational complexity for our current traffic scale; default PostgreSQL reads and Next.js static compilation caching are sufficient.

**Consequence:**
- Phase 7.1 is created to implement these upgrades sequentially.
- Local file storage path `public/uploads/` is bypassed for slip uploads in favor of Cloudinary URLs.
- The Full Stack Engineer will write Zod schemas and Prisma transactions for input validation and database consistency respectively.
- Redis configuration is deferred from the active roadmap.
