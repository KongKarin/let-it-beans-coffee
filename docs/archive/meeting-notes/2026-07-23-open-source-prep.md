# Meeting Notes: Open Source & Public Demo Prep
**Date:** 2026-07-23
**Context:** The project owner plans to release this repository under an MIT License on GitHub and deploy a public demo on Hostinger VPS where anyone can test both User and Admin roles.

## Red Team / Security Action Items for PM
Before the source code is pushed to a public repository or deployed for a public demo, the following tasks **must** be prioritized and added to the next sprint/phase:

### 1. Docker Compose Security Fixes (Critical)
The current `docker-compose.yml` contains hardcoded secrets and exposes the database port to the host.
- **Task:** Refactor `docker-compose.yml` to use environment variable interpolation (e.g., `${DATABASE_URL}`) instead of hardcoded strings for `POSTGRES_PASSWORD`, `NEXTAUTH_SECRET`, etc.
- **Task:** Remove the `ports: - "5432:5432"` binding from the `db` service to prevent external database access from the internet.
- **Task:** Ensure `.env` is securely listed in `.gitignore` and create a safe `.env.example` file for the open-source community.

### 2. Implement `admin-readonly` Role
To prevent the public demo from being vandalized or completely broken by trolls (Data Vandalism):
- **Task:** Create an `admin-readonly` role.
- **Task:** Update `src/app/[locale]/admin/layout.tsx` and GET API routes to allow `admin-readonly` to view the dashboard.
- **Task:** Keep mutations (POST/PATCH/DELETE) restricted to the `admin` role only.
- **Task:** Disable action buttons (e.g., "Add Product", "Confirm Payment") in the UI for the `admin-readonly` role.

### 3. Public Demo Protection (Optional but Recommended)
- Consider limiting upload file sizes (Cloudinary quota protection) or implementing a periodic database reset script (seed) to keep the demo clean.
