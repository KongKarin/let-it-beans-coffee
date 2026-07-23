import { POST as checkoutPOST } from "@/app/api/checkout/route";
import { PATCH as adminOrderPATCH } from "@/app/api/admin/orders/[id]/route";
import { POST as cartPOST } from "@/app/api/cart/route";
import { PATCH as cartPATCH } from "@/app/api/cart/[itemId]/route";
import { getServerSession } from "next-auth";
import prisma, { prismaRaw } from "@/lib/prisma";

jest.mock("next-auth", () => {
  return {
    __esModule: true,
    getServerSession: jest.fn(),
    default: jest.fn(() => () => ({})),
  };
});

jest.mock("@/lib/cloudinary", () => ({
  uploadSlipBuffer: jest.fn(() => Promise.resolve("https://res.cloudinary.com/demo/image/upload/slip.jpg")),
}));

describe("Phase 7.5: Product Variants Checkout & Admin Tracking Workflow", () => {
  let productId: string;
  let variant250gId: string;
  let variant500gId: string;
  let userId: string;
  let orderId: string;

  beforeAll(async () => {
    // 1. Create a user
    const user = await prismaRaw.user.upsert({
      where: { email: "test-buyer@example.com" },
      update: {},
      create: {
        email: "test-buyer@example.com",
        name: "Test Buyer",
        password: "hashed_password",
        role: "user",
      },
    });
    userId = user.id;

    // 2. Create a product with variants
    const product = await prismaRaw.product.create({
      data: {
        name_en: "Integration Coffee Honey",
        name_th: "อินทิเกรชัน คอฟฟี่ ฮันนี่",
        description_en: "Nice test single origin coffee",
        description_th: "กาแฟทดสอบสำหรับระบบอินทิเกรชัน",
        imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=400",
        variants: {
          create: [
            { size: "250g", price: 200, inventory: 10 },
            { size: "500g", price: 350, inventory: 5 },
            { size: "1000g", price: 650, inventory: 0 }, // Out of stock
          ],
        },
      },
      include: {
        variants: true,
      },
    });
    productId = product.id;
    variant250gId = product.variants.find(v => v.size === "250g")!.id;
    variant500gId = product.variants.find(v => v.size === "500g")!.id;
  });

  afterAll(async () => {
    // Clean up created records in reverse order of dependency
    if (orderId) {
      await prismaRaw.orderStatusHistory.deleteMany({ where: { orderId } });
      await prismaRaw.orderItem.deleteMany({ where: { orderId } });
      await prismaRaw.order.delete({ where: { id: orderId } });
    }
    if (productId) {
      await prismaRaw.productVariant.deleteMany({ where: { productId } });
      await prismaRaw.product.delete({ where: { id: productId } });
    }
    if (userId) {
      await prismaRaw.cartItem.deleteMany({ where: { userId } });
      await prismaRaw.user.delete({ where: { id: userId } });
    }
    await prisma.$disconnect();
    await prismaRaw.$disconnect();
  });

  it("should fail checkout if the cart is empty", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId, role: "user" },
    });

    const formData = new FormData();
    const mockFile = new File(["dummy slip data"], "slip.jpg", { type: "image/jpeg" });
    formData.append("slip", mockFile);
    formData.append("street", "123 Coffee lane");
    formData.append("city", "Bangkok");
    formData.append("state", "Bangkok");
    formData.append("country", "Thailand");
    formData.append("zip", "10110");
    formData.append("phone", "0812345678");

    const req = new Request("http://localhost/api/checkout", {
      method: "POST",
      body: formData,
    });

    const res = await checkoutPOST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.message).toBe("Cart is empty");
  });

  it("should perform a successful checkout, deduct variant stock, and place order", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId, role: "user" },
    });

    // 1. Add item to user cart directly in DB
    await prismaRaw.cartItem.create({
      data: {
        userId,
        variantId: variant500gId,
        quantity: 2, // Price = 350 * 2 = 700
      },
    });

    // Verify pre-checkout stock of variant
    const variantBefore = await prismaRaw.productVariant.findUnique({
      where: { id: variant500gId },
    });
    expect(variantBefore?.inventory).toBe(5);

    // 2. Execute checkout
    const formData = new FormData();
    const mockFile = new File(["dummy slip data"], "slip.jpg", { type: "image/jpeg" });
    formData.append("slip", mockFile);
    formData.append("street", "123 Coffee Lane");
    formData.append("city", "Bangkok");
    formData.append("state", "Bangkok");
    formData.append("country", "Thailand");
    formData.append("zip", "10110");
    formData.append("phone", "0812345678");

    const req = new Request("http://localhost/api/checkout", {
      method: "POST",
      body: formData,
    });

    const res = await checkoutPOST(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.message).toBe("Order placed successfully");
    expect(body.orderId).toBeDefined();
    orderId = body.orderId;

    // Verify post-checkout stock of variant (should be decremented by 2 -> 3 left)
    const variantAfter = await prismaRaw.productVariant.findUnique({
      where: { id: variant500gId },
    });
    expect(variantAfter?.inventory).toBe(3);

    // Verify order was created with variant price and address snapshot
    const order = await prismaRaw.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    expect(order).not.toBeNull();
    expect(order?.status).toBe("pending_verification");
    expect(order?.totalAmount).toBe(700);
    expect(order?.street).toBe("123 Coffee Lane");
    expect(order?.phone).toBe("0812345678");
    expect(order?.items).toHaveLength(1);
    expect(order?.items[0].variantId).toBe(variant500gId);
    expect(order?.items[0].priceAtTime).toBe(350);
  });

  it("should enforce admin authentication when modifying order status", async () => {
    // 1. Mock standard user session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId, role: "user" },
    });

    const req = new Request(`http://localhost/api/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "confirm" }),
    });

    const res = await adminOrderPATCH(req, { params: Promise.resolve({ id: orderId }) });
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  it("should allow admin to confirm payment and then block shipping if tracking code is empty", async () => {
    // 1. Mock admin session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: "admin-user-id", role: "admin" },
    });

    // 2. Confirm order payment
    const reqConfirm = new Request(`http://localhost/api/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "confirm" }),
    });

    const resConfirm = await adminOrderPATCH(reqConfirm, { params: Promise.resolve({ id: orderId }) });
    expect(resConfirm.status).toBe(200);

    const orderConfirmed = await prismaRaw.order.findUnique({ where: { id: orderId } });
    expect(orderConfirmed?.status).toBe("confirmed");

    // 3. Attempt shipping without tracking code -> should return status 400
    const reqShipFail = new Request(`http://localhost/api/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "ship", trackingCode: "" }),
    });

    const resShipFail = await adminOrderPATCH(reqShipFail, { params: Promise.resolve({ id: orderId }) });
    expect(resShipFail.status).toBe(400);
    const bodyFail = await resShipFail.json();
    expect(bodyFail.error).toContain("Tracking code is required");
  });

  it("should successfully ship order with tracking code and allow updating it afterwards", async () => {
    // 1. Mock admin session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: "admin-user-id", role: "admin" },
    });

    // 2. Ship order with trackingCode 'TH9876543210'
    const reqShip = new Request(`http://localhost/api/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "ship", trackingCode: "TH9876543210" }),
    });

    const resShip = await adminOrderPATCH(reqShip, { params: Promise.resolve({ id: orderId }) });
    expect(resShip.status).toBe(200);

    const orderShipped = await prismaRaw.order.findUnique({ where: { id: orderId } });
    expect(orderShipped?.status).toBe("shipped");
    expect(orderShipped?.trackingCode).toBe("TH9876543210");

    // 3. Update/edit tracking code to resolve typo to 'TH9876543211'
    const reqUpdate = new Request(`http://localhost/api/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "ship", trackingCode: "TH9876543211" }),
    });

    const resUpdate = await adminOrderPATCH(reqUpdate, { params: Promise.resolve({ id: orderId }) });
    expect(resUpdate.status).toBe(200);

    const orderUpdated = await prismaRaw.order.findUnique({ where: { id: orderId } });
    expect(orderUpdated?.status).toBe("shipped");
    expect(orderUpdated?.trackingCode).toBe("TH9876543211");
  });

  it("should restore variant stock when an order is cancelled/rejected by admin, and deduct it again if changed back", async () => {
    // 1. Mock admin session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: "admin-user-id", role: "admin" },
    });

    // Get current inventory of the variant (which should be 3 from previous tests)
    const variantBefore = await prismaRaw.productVariant.findUnique({
      where: { id: variant500gId },
    });
    const baseInventory = variantBefore?.inventory ?? 0;

    // 2. Reject/Cancel order
    const reqCancel = new Request(`http://localhost/api/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "reject" }),
    });

    const resCancel = await adminOrderPATCH(reqCancel, { params: Promise.resolve({ id: orderId }) });
    expect(resCancel.status).toBe(200);

    // Verify order is cancelled
    const orderCancelled = await prismaRaw.order.findUnique({ where: { id: orderId } });
    expect(orderCancelled?.status).toBe("cancelled");

    // Verify stock is restored (+2 since the order has 2 items of variant500gId)
    const variantAfterCancel = await prismaRaw.productVariant.findUnique({
      where: { id: variant500gId },
    });
    expect(variantAfterCancel?.inventory).toBe(baseInventory + 2);

    // 3. Undo cancel by confirming it again
    const reqConfirmAgain = new Request(`http://localhost/api/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "confirm" }),
    });

    const resConfirmAgain = await adminOrderPATCH(reqConfirmAgain, { params: Promise.resolve({ id: orderId }) });
    expect(resConfirmAgain.status).toBe(200);

    // Verify order is confirmed again
    const orderConfirmedAgain = await prismaRaw.order.findUnique({ where: { id: orderId } });
    expect(orderConfirmedAgain?.status).toBe("confirmed");

    // Verify stock is decremented again (-2)
    const variantAfterReConfirm = await prismaRaw.productVariant.findUnique({
      where: { id: variant500gId },
    });
    expect(variantAfterReConfirm?.inventory).toBe(baseInventory);
  });

  it("should enforce cumulative stock checks in POST /api/cart", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId },
    });

    // Stock for variant500gId is currently 3
    // 1. Clear cart and add 2 items
    await prismaRaw.cartItem.deleteMany({ where: { userId } });
    await prismaRaw.cartItem.create({
      data: {
        userId,
        variantId: variant500gId,
        quantity: 2,
      },
    });

    // 2. Try to add 2 more items (cumulative 4, which exceeds stock of 3) -> should fail
    const reqPost = new Request("http://localhost/api/cart", {
      method: "POST",
      body: JSON.stringify({ variantId: variant500gId, quantity: 2 }),
    });
    const resPost = await cartPOST(reqPost as any);
    expect(resPost.status).toBe(400);
    const bodyPost = await resPost.json();
    expect(bodyPost.message).toBe("Not enough stock available");

    // 3. Try to add 1 more item (cumulative 3, which is equal to stock of 3) -> should succeed
    const reqPostOk = new Request("http://localhost/api/cart", {
      method: "POST",
      body: JSON.stringify({ variantId: variant500gId, quantity: 1 }),
    });
    const resPostOk = await cartPOST(reqPostOk as any);
    expect(resPostOk.status).toBe(201);
  });

  it("should enforce stock checks in PATCH /api/cart/[itemId]", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId },
    });

    // Get the user's cart item
    const cartItem = await prismaRaw.cartItem.findUnique({
      where: {
        userId_variantId: {
          userId,
          variantId: variant500gId,
        },
      },
    });
    expect(cartItem).not.toBeNull();
    const itemId = cartItem!.id;

    // Try to PATCH quantity to 4 (exceeds stock of 3) -> should fail
    const reqPatch = new Request(`http://localhost/api/cart/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity: 4 }),
    });
    const resPatch = await cartPATCH(reqPatch as any, { params: Promise.resolve({ itemId }) });
    expect(resPatch.status).toBe(400);
    const bodyPatch = await resPatch.json();
    expect(bodyPatch.message).toBe("Not enough stock available");

    // Try to PATCH quantity to 3 (equal to stock) -> should succeed
    const reqPatchOk = new Request(`http://localhost/api/cart/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity: 3 }),
    });
    const resPatchOk = await cartPATCH(reqPatchOk as any, { params: Promise.resolve({ itemId }) });
    expect(resPatchOk.status).toBe(200);
  });
});
