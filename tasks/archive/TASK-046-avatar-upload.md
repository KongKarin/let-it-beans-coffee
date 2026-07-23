# TASK-046: Avatar Upload (Direct Signed Upload & Cropping)

**Phase:** 7.7
**Assignee:** Full Stack Engineer Agent
**Status:** Todo

## Context
Separate the profile image uploading from the general profile data update. Introduce a client-side cropping modal and use Cloudinary's Direct Signed Upload mechanism to save bandwidth and server resources. Old images must be deleted automatically.

## Requirements

### Architect
- [ ] Review `avatarPublicId` addition to the `User` schema.
- [ ] Confirm Cloudinary upload presets and Signed Upload parameters.

### Designer
- [ ] Implement client-side image cropper modal (e.g., `react-image-crop`).
- [ ] UI for selecting a file, showing the crop tool, and standard "Cancel" / "Save" buttons.

### Engineer
- [ ] Add `avatarPublicId` to `User` schema in `schema.prisma`.
- [ ] Create `GET /api/user/avatar/signature` to generate Cloudinary signature with strict constraints (size, aspect ratio).
- [ ] Create `PATCH /api/user/avatar` to update the DB with the new URL and `avatarPublicId`.
- [ ] Implement Inline Cleanup in `PATCH /api/user/avatar`: call Cloudinary API to `destroy` the old `avatarPublicId`.
- [ ] Update NextAuth `update()` session callback to refresh the Avatar globally.

### QA
- [ ] Verify image resizing and format constraints via Cloudinary.
- [ ] Upload an image and verify the previous image is deleted from Cloudinary (No orphaned files).
- [ ] Test the cropper UX on mobile and desktop.

## Related Docs
- `docs/prd/phase-7.7.md`
