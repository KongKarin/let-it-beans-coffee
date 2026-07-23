// Removed node-mocks-http import
import { POST } from "@/app/api/checkout/route";
import prisma, { prismaRaw } from "@/lib/prisma";

jest.mock("next-auth", () => ({
  getServerSession: jest.fn(),
  __esModule: true,
  default: jest.fn(() => ({})),
}));
import { getServerSession } from "next-auth";

// Mock Cloudinary
jest.mock("@/lib/cloudinary", () => ({
  uploadSlipBuffer: jest.fn().mockResolvedValue({
    url: "https://res.cloudinary.com/demo/image/upload/v1234567890/slip_abc.jpg",
    public_id: "slip_abc",
  }),
  deleteImage: jest.fn().mockResolvedValue(true),
}));

describe("Stock Reservation & Checkout Flow", () => {
  let userId: string;
  let variantId: string;
  let productId: string;

  beforeAll(async () => {
    // 1. Create a user
    const user = await prismaRaw.user.upsert({
      where: { email: "test-stock-reserver@example.com" },
      update: {},
      create: {
        email: "test-stock-reserver@example.com",
        name: "Test Stock Reserver",
        password: "hashedpassword",
      },
    });
    userId = user.id;

    // 2. Create a product and a variant with limited stock (e.g., 2)
    const product = await prismaRaw.product.create({
      data: {
        name_en: "Stock Test Bean",
        name_th: "เมล็ดทดสอบสต็อก",
        description_en: "Desc",
        description_th: "Desc",
        imageUrl: "/test.jpg",
      },
    });
    productId = product.id;

    const variant = await prismaRaw.productVariant.create({
      data: {
        productId: product.id,
        size: "250g",
        price: 500,
        inventory: 2, // Only 2 available
        reserved: 0,
      },
    });
    variantId = variant.id;
  });

  afterAll(async () => {
    // Cleanup
    await prismaRaw.productVariant.deleteMany({ where: { productId } });
    await prismaRaw.product.delete({ where: { id: productId } });
    await prismaRaw.user.delete({ where: { id: userId } });
    await prismaRaw.$disconnect();
    await prisma.$disconnect();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should atomically deduct inventory and increase reserved stock on checkout", async () => {
    // Setup session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId, role: "user" },
    });

    // Add 1 item to cart
    await prismaRaw.cartItem.create({
      data: {
        userId,
        variantId,
        quantity: 1,
      },
    });

    // Create form data
    const formData = new FormData();
    const slipBuffer = Buffer.from("fake-image-data");
    const slipFile = new File([slipBuffer], "slip.jpg", { type: "image/jpeg" });
    formData.append("slip", slipFile);
    formData.append("street", "123 Test St");
    formData.append("city", "Bangkok");
    formData.append("state", "BKK");
    formData.append("country", "Thailand");
    formData.append("zip", "10110");
    formData.append("phone", "0801234567");

    // Replaced node-mocks-http invocation with direct Web API Request
    // Cast req to Request (node-mocks-http doesn't fully match standard Request, but works for NextRequest if we wrap it, 
    // actually our route.ts uses request.formData() which expects a web standard Request.
    // So we need to mock it as a Web Request).
    const webReq = new Request("http://localhost:3000/api/checkout", {
      method: "POST",
      body: formData,
    });

    const res = await POST(webReq);
    expect(res.status).toBe(201);

    // Verify stock
    const variant = await prismaRaw.productVariant.findUnique({ where: { id: variantId } });
    expect(variant?.inventory).toBe(1); // 2 - 1
    expect(variant?.reserved).toBe(1); // 0 + 1

    // Cleanup the created order
    const order = await prismaRaw.order.findFirst({ where: { userId } });
    if (order) {
      await prismaRaw.order.delete({ where: { id: order.id } });
    }
  });

  it("should throw an error if trying to checkout more than available inventory (race condition prevention)", async () => {
    // Setup session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { id: userId, role: "user" },
    });

    // Set inventory to 0 for this test
    await prismaRaw.productVariant.update({
      where: { id: variantId },
      data: { inventory: 0, reserved: 2 },
    });

    // Try to checkout 1 item
    await prismaRaw.cartItem.create({
      data: {
        userId,
        variantId,
        quantity: 1,
      },
    });

    const formData = new FormData();
    const slipBuffer = Buffer.from("fake-image-data");
    const slipFile = new File([slipBuffer], "slip.jpg", { type: "image/jpeg" });
    formData.append("slip", slipFile);
    formData.append("street", "123 Test St");
    formData.append("city", "BKK");
    formData.append("state", "BKK");
    formData.append("country", "TH");
    formData.append("zip", "10110");
    formData.append("phone", "0801234567");

    const webReq = new Request("http://localhost:3000/api/checkout", {
      method: "POST",
      body: formData,
    });

    const res = await POST(webReq);
    
    // We expect a 500 error because the atomic check (inventory >= quantity) failed and threw an error in the transaction
    expect(res.status).toBe(500);

    // Verify inventory wasn't negatively affected
    const variant = await prismaRaw.productVariant.findUnique({ where: { id: variantId } });
    expect(variant?.inventory).toBe(0); 

    // Cleanup cart
    await prismaRaw.cartItem.deleteMany({ where: { userId } });
  });
});
