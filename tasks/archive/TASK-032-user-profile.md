# TASK-032: Editable User Profile

**Phase:** 7.2  
**Agent:** Full Stack Engineer  
**Status:** todo  
**PRD ref:** docs/prd/phase-7.2.md §3  
**ADR ref:** ADR-0010 §2 (Cloudinary avatars folder), §4 (rate limiting)

## What to build
- Add schema columns to User: avatarUrl, phone, street, city, state, country, zip.
- Create `/api/profile` GET+PATCH endpoint.
- Create `/api/profile/avatar` POST endpoint (streams to Cloudinary let-it-beans-avatars/).
- Create `src/app/[locale]/profile/page.tsx` with AvatarUpload + ProfileForm.
- Extend rate limiter in proxy.ts for avatar endpoint (5 req / 15 min).

## Done when
- User can update profile fields and see changes persist across sessions.
- Avatar uploads to Cloudinary and URL stored in DB.
