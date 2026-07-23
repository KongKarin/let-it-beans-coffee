# TASK-042: Product Variants & Order Tracking Workflow

**Phase:** 7.5  
**Assignee:** Full Stack Engineer Agent  
**Status:** Done  

## Context
Refactor the product database schema to use Option A (ProductVariant relational model) to support multiple coffee bag sizes, configure shop cards to allow direct size/quantity adjustments, build a user order details dashboard, and validate tracking numbers when admin ships orders.

## Requirements
- [x] **Database Migration:** Create `ProductVariant` table and update `CartItem`/`OrderItem` relations to link to `variantId` instead of `productId` in `schema.prisma`. Add `trackingCode` string to `Order`. Run `npx prisma db push` or create a migration.
- [x] **Seeding:** Update `prisma/seed.ts` to clear old products and insert 4 new specialty coffees (Manipruek Red Honey, Pataboki/พะตะบอคี, Phukhaa, Dulapur) with 3 variants (250g, 500g, 1000g), real Cloudinary URLs, and clean origin text. Run seed script.
- [x] **Shop Card Controls:** Update `ProductCard.tsx` and `/products` page query. Display size dropdown and quantity selectors, statefully update price, handle out-of-stock variants, and add to cart using `variantId`.
- [x] **Cart & Checkout Logic:** Update Zustand `cartStore.ts` store types and action dispatches. Update `/api/cart` and `/api/checkout` to validate and process variant IDs and stock deductions.
- [x] **Admin Product CRUD:** Add fields to `ProductForm.tsx` to edit variants' price/inventory and choose Roast levels (using select options in EN and TH). Update `actions.ts`.
- [x] **User Orders Details:** Create `/[locale]/dashboard/orders/[id]` page displaying Order Summary (items, sizes, prices), Status History timeline, Slip preview, Shipping Address, and Tracking Code. Link to it from My Orders table.
- [x] **Admin Shipping Verification:** Update `AdminOrderActions.tsx` and PATCH API `/api/admin/orders/[id]` to require and save `trackingCode` during transition to `"shipped"`. Render an input field on admin order detail page.

## Related Docs
- `docs/prd/phase-7.5.md`
- `prisma/schema.prisma`
- `prisma/seed.ts`
- `src/components/ProductCard.tsx`
