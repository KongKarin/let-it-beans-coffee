# TASK-026: Cloudinary storage integration for slip uploads
**Phase:** 7.1 | **Agent:** Engineer

## Acceptance criteria
- [ ] Add Cloudinary integration to next-env / codebase.
- [ ] Update `/api/checkout` route to stream uploaded image data to Cloudinary rather than writing to `public/uploads/slips`.
- [ ] Perform file size validation (max 5MB) and file type validation (JPEG/PNG/WebP only) on the file buffer before uploading.
- [ ] Save the secure Cloudinary image URL under the `Order.slipUrl` column.
- [ ] Clean up any legacy slip uploads in the local environment.
