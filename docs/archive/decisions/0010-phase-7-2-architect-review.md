# 10. Architectural Review: Phase 7.2 UI, Profiles & Admin CRM

* **Status:** Accepted ✅ — approved by project owner 2026-07-16
* **Decided by:** Software Architect Agent
* **Date:** 2026-07-16

## Context

Phase 7.2 introduces public-facing landing pages, editable user profiles (with avatar uploads), checkout enhancements, and an admin-only Customer Relationship Management (CRM) log. As the Software Architect, I have reviewed the design and technical requirements to outline the core architectural decisions and potential pitfalls.

## Decisions & Recommendations

### 1. Shipping Address Data Modeling (Snapshot Pattern)
*   **Design Choice:** We must store shipping fields (`street`, `city`, `state`, `country`, `zip`, `phone`) on BOTH the `User` model (representing default profile address) and the `Order` model (representing checkout address).
*   **Rationale:** Past orders must remain immutable. If a customer edits their profile address in the future, it must not alter the delivery records of historical orders already completed. The `Order` will snapshot the shipping details at the exact moment of checkout.

### 2. Cloudinary Folder Segmentation
*   **Design Choice:** We will reuse the streaming upload utility in `src/lib/cloudinary.ts` but segment assets into distinct Cloudinary folder structures:
    *   `let-it-beans-slips/` (Private/restricted financial logs)
    *   `let-it-beans-avatars/` (Public profile assets)
*   **Rationale:** Segregating folders prevents financial transactions/slips from being mixed with public profile imagery, ensuring cleaner metadata pruning.

### 3. CRM API Route Access Control
*   **Design Choice:** The customer directory `/api/admin/customers` and detailed lookups must verify sessions using:
    ```typescript
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    ```
*   **Rationale:** Standard user accounts must not be able to list other user emails, addresses, or phone numbers.

### 4. Upload Spam Rate Limiting
*   **Design Choice:** Extend the rate limiter middleware (`src/proxy.ts`) to intercept `/api/profile` (specifically for POST/PATCH file avatar uploads) and limit uploads to a maximum of 5 uploads per 15 minutes per IP address.
*   **Rationale:** Preventing image upload spam mitigates Cloudinary storage credit consumption attacks.
