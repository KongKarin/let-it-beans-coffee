# 🗄️ Database Schema & Models — Let It Beans Coffee

> **Living Document**: Authoritative reference for database tables, relationships, and data lifecycle rules.

---

## 📊 Entity Relationship Summary

```
[User] ───1:N───> [Account] (NextAuth OAuth)
[User] ───1:N───> [Session] (NextAuth Sessions)
[User] ───1:N───> [CartItem] <───N:1─── [ProductVariant] <───N:1─── [Product]
[User] ───1:N───> [Order] ───1:N───> [OrderItem] <───N:1─── [ProductVariant]
                  [Order] ───1:N───> [OrderStatusHistory]
```

---

## 📋 Data Models Overview

### 1. `User`
- **Fields**: `id`, `name`, `email`, `password`, `image`, `avatarUrl`, `avatarPublicId`, `status`, `deletedAt`, `role`, shipping address fields (`recipientName`, `phone`, `street`, `city`, `state`, `country`, `zip`).
- **Account Statuses**:
  - `active`: Normal active user.
  - `pending_deletion`: Requested account deletion.
  - `anonymized`: Account soft-deleted/anonymized for GDPR compliance (personal details purged, order history retained for financial audit).

### 2. `Product` & `ProductVariant`
- **`Product`**: `id`, `name_en`, `name_th`, `description_en`, `description_th`, `imageUrl`, `origin_en/th`, `tasteNote_en/th`, `washingProcess_en/th`, `roast_en/th`, `deletedAt`.
- **`ProductVariant`**: `id`, `productId`, `size` ("250g", "500g", "1000g"), `price`, `inventory`, `reserved`.
- **Stock Lock System**:
  - `inventory`: Available stock for purchase.
  - `reserved`: Temporarily locked stock for orders in `pending_verification` or `pending_payment`.

### 3. `Order` & `OrderItem`
- **`Order`**: `id`, `userId`, `totalAmount`, `status`, `slipUrl`, `trackingCode`, delivery address snapshot (`recipientName`, `street`, `city`, `state`, `country`, `zip`, `phone`), `deletedAt`.
- **`OrderItem`**: `id`, `orderId`, `variantId`, `quantity`, `priceAtTime`.
- **Order Status Flow**:
  ```
  pending_verification ──► confirmed ──► shipped
           │
           └─────────────► cancelled (Stock restored to inventory)
  ```

### 4. `OrderStatusHistory`
- **Fields**: `id`, `orderId`, `status`, `notes`, `createdAt`.
- Tracks full audit trail of order updates.

---

## 🛡️ Soft-Delete & Privacy Rules

1. **Soft Delete Extension**: Handled automatically in `src/lib/prisma.ts` via Prisma query extensions filtering out `deletedAt != null`.
2. **GDPR Anonymization**: When a user deletes their account, personal fields (`name`, `email`, `phone`, `street`) are scrubbed, `status` set to `anonymized`, while numeric transaction data is retained for accounting integrity.
