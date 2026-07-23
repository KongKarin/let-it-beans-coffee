# Phase 7.7: Account Security & Profile Management

## Goal
Implement secure account deletion (Grace Period + Anonymization) and advanced profile image uploading (Client-side crop + Direct Signed Upload to Cloudinary).

## User stories
- **As a customer**, I want to delete my account securely, so that I can control my data privacy without accidentally wiping my order history.
- **As a customer**, I want to upload and crop my profile picture directly from the browser, so that my avatar looks perfect without consuming excessive bandwidth.
- **As a developer/admin**, I want old avatar images to be automatically deleted from Cloudinary, so that we don't pay for orphaned storage.

## Acceptance criteria
- [ ] **Account Deletion (Grace Period & Soft Delete)**
  - UI requires typing the exact email (or a generated phrase like `delete-my-account` for LINE users without email) to prevent accidental clicks.
  - Clicking delete sets the user's status to `PENDING_DELETION` (or uses a `deletedAt` timestamp).
  - The account is locked out, sessions are revoked, and cart is cleared immediately.
  - A scheduled cron job (or server-side cleanup mechanism) anonymizes PII and unlinks OAuth accounts after a 30-day grace period, preserving financial `Order` data.
- [ ] **Profile Avatar Upload (Direct Signed Upload)**
  - Create a client-side crop popup using a library (e.g., `react-image-crop` or `react-cropper`).
  - Next.js API generates a Signed Signature enforcing `folder`, `allowed_formats`, and `transformation` (e.g., 500x500).
  - Client uploads directly to Cloudinary using the signature.
  - API `PATCH /api/user/avatar` updates the `avatarUrl` and `avatarPublicId` in the database.
  - API automatically calls Cloudinary to delete the *old* `avatarPublicId` (Inline Cleanup) to prevent storage leaks.
- [ ] **Data Model Updates**
  - Add `avatarPublicId` to `User` schema.
  - Add `status` or `deletedAt` to `User` schema (if not fully implemented).

## Out of scope for this phase
- Address management (multiple shipping addresses).
- Notification systems for account deletion warnings via email.
