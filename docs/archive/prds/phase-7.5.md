# Phase 7.5 PRD: Product Variants & Order Tracking Workflow

## Goal
Implement a fully normalized **ProductVariant** (Option A) database architecture to support multiple coffee bag sizes with custom pricing and inventories. Polish the frontpage shopping experience with direct card selections, and build a dedicated user order detail dashboard featuring admin-enforced shipping tracking codes.

---

## User Stories
- As a **customer**, I want to choose my preferred bag size (250g, 500g, 1000g) and quantity directly from the product grid card, so that I can shop faster and compare pricing easily.
- As a **customer**, I want to view a detailed order status page in my dashboard containing my purchase summary, payment slip, status history timeline, and shipping tracking number, so that I can track my delivery.
- As an **admin**, I want to manage size-specific prices and inventory counts on the product form, and be prompted to enter a tracking code when shipping orders so that the shipping details are properly recorded.

---

## Acceptance Criteria

### 1. Database & Seeding
- [x] Migrate database schema to **Option A (ProductVariant)**. Change `CartItem` and `OrderItem` to reference `variantId` instead of `productId`.
- [x] Add `trackingCode` (String, nullable) to the `Order` model.
- [x] Update `prisma/seed.ts` to seed the 4 new single-origin products (Manipruek Red Honey, Pataboki/พะตะบอคี, Phukhaa, Dulapur) with correct Thai transliterations, clean origin text (remove "province" and "จังหวัด"), real Cloudinary image URLs, and 3 variants per product (250g @ 200฿, 500g @ 350฿, 1000g @ 650฿).

### 2. Shop Listing Page
- [x] Update `ProductCard` to display a `<select>` dropdown containing size variants and a quantity selector.
- [x] Bind price display dynamically to the selected size variant.
- [x] Disable "Add to Cart" and show "Out of Stock" if the selected variant's inventory is 0.

### 3. Shopping Cart & Checkout API
- [x] Update Zustand `cartStore.ts`, cart database APIs (`/api/cart`, `/api/cart/[itemId]`), validation schemas, and checkout API (`/api/checkout`) to use `variantId` instead of `productId`.
- [x] Validate variant inventory and deduct stock during checkout success.

### 4. Admin Product Manager
- [x] Update `ProductForm.tsx` to handle bilingual inputs for origin, taste notes, and washing process.
- [x] Display a `<select>` input for Roast level mapping English levels (`Light (1/5)`, `Light-Medium (2/5)`, `Medium (3/5)`, `Medium-Dark (4/5)`, `Dark (5/5)`) and Thai levels.
- [x] Add editable inputs for variant pricing and inventory counts.

### 5. User Order details Dashboard
- [x] Replace "View payment slip ↗" link in user orders dashboard with a "View Details" button.
- [x] Create page `/[locale]/dashboard/orders/[id]` with access restrictions (only the ordering user can view).
- [x] Render Order Summary (items, sizes, prices), Status History timeline, Slip preview, Shipping Address, and Tracking Code.

### 6. Admin Shipping & Tracking Code
- [x] If the order status is `"confirmed"`, render a tracking code input field next to the "Ship Order" button.
- [x] Require a valid tracking code to trigger the "Ship" action.
- [x] Record the tracking code in the Order schema and Status History log.
- [x] Allow editing of the tracking code on already shipped orders to resolve typos.

---

## Task Cards Created for This Phase
- [TASK-042: Product Variants & Order Tracking Workflow] — Full Stack Engineer Agent

---

## Out of Scope for This Phase
- Automated carrier status integration (real-time tracking API calls to Thailand Post, Flash, etc.).
- Automated email or SMS tracking notifications.

---

## Architectural References & Schema Design

For details on the selected variant architecture, impact reviews, and steps for execution, refer to the following documents:
- [Implementation Plan](file:///Users/krnp/Projects/let-it-beans-coffee/docs/ref/implementation_plan.md)
- [Architecture Analysis (Product Sizes)](file:///Users/krnp/Projects/let-it-beans-coffee/docs/ref/product_sizes_architecture.md)
- [Multi-Agent Red-Team Impact Review](file:///Users/krnp/Projects/let-it-beans-coffee/docs/ref/redteam_agents_review.md)

### Target Prisma Schema Layout (Option A):
```prisma
model Product {
  id             String           @id @default(uuid())
  name_en        String
  name_th        String
  description_en String
  description_th String
  imageUrl       String
  variants       ProductVariant[]
  deletedAt      DateTime?
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt
}

model ProductVariant {
  id        String      @id @default(uuid())
  productId String
  product   Product     @relation(fields: [productId], references: [id], onDelete: Cascade)
  size      String      
  price     Float
  inventory Int         @default(0)
  cartItems CartItem[]
  orderItems OrderItem[]
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt

  @@unique([productId, size])
}

model CartItem {
  id        String         @id @default(uuid())
  userId    String
  variantId String         
  quantity  Int            @default(1)
  user      User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  variant   ProductVariant @relation(fields: [variantId], references: [id], onDelete: Cascade)
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt

  @@unique([userId, variantId])
}

model Order {
  id            String               @id @default(uuid())
  userId        String
  user          User                 @relation(fields: [userId], references: [id], onDelete: Cascade)
  totalAmount   Float
  status        String               @default("pending_verification")
  slipUrl       String?
  trackingCode  String?              
  street        String?
  city          String?
  state         String?
  country       String?
  zip           String?
  phone         String?
  items         OrderItem[]
  statusHistory OrderStatusHistory[]
  deletedAt     DateTime?
  createdAt     DateTime             @default(now())
  updatedAt     DateTime             @updatedAt
}

model OrderItem {
  id          String         @id @default(uuid())
  orderId     String
  order       Order          @relation(fields: [orderId], references: [id], onDelete: Cascade)
  variantId   String         
  variant     ProductVariant @relation(fields: [variantId], references: [id], onDelete: Cascade)
  quantity    Int
  priceAtTime Float
  createdAt   DateTime       @default(now())
}
```

