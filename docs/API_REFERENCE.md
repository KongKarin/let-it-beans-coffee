# 🔌 API Reference & Endpoints Specification

> **Living Document**: Authoritative reference for all application REST API endpoints.

---

## 🔐 Authentication & Session APIs

### 1. NextAuth Endpoint
- **URL**: `GET / POST /api/auth/[...nextauth]`
- **Description**: NextAuth entrypoint for Credentials, Google OAuth, and LINE OAuth authentication flow.

---

## 🛒 Shopping Cart APIs

### 2. Cart Synchronization
- **URL**: `POST /api/cart/sync`
- **Access**: User (Authenticated)
- **Description**: Synchronizes client-side Zustand guest cart with database `CartItem` table upon login.
- **Request Body**:
  ```json
  {
    "items": [
      { "variantId": "string", "quantity": 1 }
    ]
  }
  ```

---

## 👤 User & Profile APIs

### 3. User Avatar Upload
- **URL**: `POST /api/user/avatar`
- **Access**: User (Authenticated)
- **Content-Type**: `multipart/form-data`
- **Payload**: `FormData` containing `file`
- **Description**: Uploads avatar image to Cloudinary folder `let-it-beans-avatars/` with automatic cleanup of old avatar. Validates file size (max 5MB) and type (JPEG, PNG, WebP) to prevent DoS.

### 4. Account Anonymization (Delete Account)
- **URL**: `DELETE /api/user/account`
- **Access**: User (Authenticated)
- **Description**: Triggers GDPR account deletion flow (`status: "anonymized"`), scrubbing PII while preserving financial order history.

---

## 💳 Checkout & Payment APIs

### 5. Checkout Order Creation & Slip Upload
- **URL**: `POST /api/checkout`
- **Access**: User (Authenticated)
- **Content-Type**: `multipart/form-data`
- **Description**: Creates order, locks variant stock in `reserved` count, generates PromptPay QR payload, and uploads cropped slip image to Cloudinary (`let-it-beans-slips/`).

---

## 👑 Admin APIs

### 6. Admin Update Order Status
- **URL**: `PATCH /api/admin/orders/[id]`
- **Access**: Admin Only (`session.user.role === "admin"`)
- **Request Body**:
  ```json
  {
    "action": "confirm" | "ship" | "reject",
    "trackingCode": "TH123456789" // optional for confirm/reject, required for ship
  }
  ```
- **Description**: Updates order status, handles stock adjustment (releases `reserved` stock to `confirmed`, or restores stock if `cancelled`), and creates `OrderStatusHistory`.

### 7. Export Orders to CSV
- **URL**: `GET /api/admin/orders/export?status=all`
- **Access**: Admin Only (`session.user.role === "admin"`)
- **Response**: `text/csv; charset=utf-8` file download with UTF-8 BOM encoding for Thai Excel compatibility.

### 8. Admin Customer Management
- **URL**: `GET /api/admin/customers`
- **URL**: `GET /api/admin/customers/[id]`
- **Access**: Admin Only (`session.user.role === "admin"`)
- **Description**: Lists all registered customers and fetches detailed customer purchase history.

---

## ⚙️ System & Cron APIs

### 9. Health Check
- **URL**: `GET /api/health`
- **Access**: Public
- **Response**: JSON indicating system and database liveness (`status: "healthy" | "unhealthy"`, `database: "connected" | "disconnected"`).
- **Description**: Lightweight health check endpoint to verify database connection and system uptime.

### 10. Cron: Account Anonymization
- **URL**: `GET /api/cron/anonymize`
- **Access**: Cron Service (`Authorization: Bearer <CRON_SECRET>`)
- **Description**: Periodic job to anonymize accounts pending deletion for more than 30 days. Scrubs PII and deletes Cloudinary avatar but preserves ID for order history.

### 11. Cron: Release Reservations
- **URL**: `POST /api/cron/release-reservations`
- **Access**: Cron Service (`Authorization: Bearer <CRON_SECRET>`)
- **Description**: Periodic job to find orders stuck in `pending_payment` or `pending_verification` for over 1 hour, mark them as `cancelled_timeout`, and release `reserved` stock back to `inventory`.

### 12. Cron: Reset Demo
- **URL**: `GET|POST /api/cron/reset-demo`
- **Access**: Cron Service (`Authorization: Bearer <CRON_SECRET>`)
- **Description**: Periodic job to reset the demo showcase environment. This cleans up all uploaded media in Cloudinary and reseeds the database to its pristine demo state.

