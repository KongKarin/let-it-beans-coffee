import { NextRequest } from "next/server";
import { POST } from "@/app/api/cart/sync/route";
import prisma, { prismaRaw } from "@/lib/prisma";

// Mock next-auth
jest.mock("next-auth", () => ({
  __esModule: true,
  default: jest.fn(),
  getServerSession: jest.fn(),
}));
import { getServerSession } from "next-auth";

describe("POST /api/cart/sync", () => {
  let userId = "";
  let productId = "";

  beforeAll(async () => {
    // 1. Create a user
    const user = await prismaRaw.user.upsert({
      where: { email: "test-sync@example.com" },
      update: {},
      create: {
        name: "Test Sync",
        email: "test-sync@example.com",
        password: "hash",
      },
    });
    userId = user.id;

    // 2. Create a product with variants
    const product = await prismaRaw.product.create({
      data: {
        name_en: "Sync Test Product",
        name_th: "Sync Test",
        description_en: "Desc",
        description_th: "Desc",
        imageUrl: "http://example.com/image.jpg",
        variants: {
          create: [
            { size: "250g", price: 500, inventory: 10 },
            { size: "500g", price: 900, inventory: 5 },
          ],
        },
      },
    });
    productId = product.id;
  });

  afterAll(async () => {
    await prismaRaw.cartItem.deleteMany({ where: { userId } });
    await prismaRaw.productVariant.deleteMany({ where: { productId } });
    await prismaRaw.product.delete({ where: { id: productId } });
    await prismaRaw.user.delete({ where: { id: userId } });
    await prismaRaw.$disconnect();
  });

  it("should replace existing db cart with payload items", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId },
    });

    // Create existing DB cart
    const variants = await prismaRaw.productVariant.findMany({ where: { productId } });
    await prismaRaw.cartItem.create({
      data: { userId, variantId: variants[0].id, quantity: 2 },
    });

    // Payload tries to sync variant 1 with qty 5
    const req = new NextRequest("http://localhost:3000/api/cart/sync", {
      method: "POST",
      body: JSON.stringify({
        items: [{ variantId: variants[1].id, quantity: 3 }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    // DB should now only have variant 1 with qty 3
    const cartItems = await prismaRaw.cartItem.findMany({ where: { userId } });
    expect(cartItems.length).toBe(1);
    expect(cartItems[0].variantId).toBe(variants[1].id);
    expect(cartItems[0].quantity).toBe(3);
  });
});
