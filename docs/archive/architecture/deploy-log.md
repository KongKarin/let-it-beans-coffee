# Deployment Log

## [2026-07-21] Stock Reservation CRON Setup
- **Feature**: Atomic Stock Reservation (Reserve-on-Checkout) & Automatic Timeout Release.
- **Requirement**: A CRON job must be configured in the production environment to sweep and release stock for unpaid orders.
- **Endpoint**: `POST https://<your-domain>/api/cron/release-reservations`
- **Schedule**: Recommended every 5, 10, or 15 minutes (`*/5 * * * *`).
- **Environment Variables**:
  - `CRON_SECRET`: Must be set in the `.env` file of the production server. This secret must be included in the CRON job request header as `Authorization: Bearer <CRON_SECRET>` to prevent unauthorized access.
  - If using Vercel Cron, this variable is managed by Vercel automatically when you define a `vercel.json` cron config. If deploying on a self-managed VPS, configure the server crontab to pass this header.
