import prisma, { prismaRaw } from '@/lib/prisma';

describe('Prisma Soft Delete Client Extension', () => {
  let productId: string;

  afterEach(async () => {
    if (productId) {
      await prismaRaw.product.delete({ where: { id: productId } }).catch(() => {});
      productId = '';
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await prismaRaw.$disconnect();
  });

  it('should filter out soft-deleted products from default client but keep them in raw client', async () => {
    // 1. Create a product using raw client
    const product = await prismaRaw.product.create({
      data: {
        name_en: "Soft Delete Jest Test Product",
        name_th: "สินค้าทดสอบลบข้อมูล",
        description_en: "Desc",
        description_th: "คำอธิบาย",
        imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=400",
      }
    });
    productId = product.id;

    // 2. Query with default extended client -> should find it (active)
    const activeProduct = await prisma.product.findUnique({ where: { id: productId } });
    expect(activeProduct).not.toBeNull();
    expect(activeProduct?.name_en).toBe("Soft Delete Jest Test Product");

    // 3. Mark it soft-deleted
    await prismaRaw.product.update({
      where: { id: productId },
      data: { deletedAt: new Date() }
    });

    // 4. Query with default extended client -> should return null
    const deletedProductDefault = await prisma.product.findUnique({ where: { id: productId } });
    expect(deletedProductDefault).toBeNull();

    // 5. Query with raw client -> should bypass filter and return the product
    const deletedProductRaw = await prismaRaw.product.findUnique({ where: { id: productId } });
    expect(deletedProductRaw).not.toBeNull();
    expect(deletedProductRaw?.deletedAt).not.toBeNull();
  });
});
