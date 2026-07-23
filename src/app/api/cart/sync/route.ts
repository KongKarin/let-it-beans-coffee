import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { z } from "zod";

const syncCartSchema = z.object({
  items: z.array(
    z.object({
      variantId: z.string(),
      quantity: z.number().int().positive(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = syncCartSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Invalid payload", errors: result.error.issues },
        { status: 400 }
      );
    }

    const { items } = result.data;

    // Run within a transaction to ensure atomicity
    await prisma.$transaction(async (tx) => {
      // 1. Delete all existing cart items for this user
      await tx.cartItem.deleteMany({
        where: { userId: session.user.id },
      });

      // 2. Fetch variants to validate they exist and check inventory
      const variantIds = items.map(i => i.variantId);
      const variants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: true }
      });

      // 3. Prepare valid items to insert
      const validItemsToInsert = items
        .map(item => {
          const variant = variants.find(v => v.id === item.variantId);
          // Drop if variant doesn't exist or product is soft-deleted
          if (!variant || variant.product.deletedAt !== null) return null;

          // Clamp quantity to available inventory
          const finalQuantity = Math.min(item.quantity, variant.inventory);
          
          if (finalQuantity <= 0) return null;

          return {
            userId: session.user.id,
            variantId: item.variantId,
            quantity: finalQuantity,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      // 4. Insert valid items
      if (validItemsToInsert.length > 0) {
        await tx.cartItem.createMany({
          data: validItemsToInsert,
        });
      }
    });

    return NextResponse.json({ message: "Cart synced successfully" });
  } catch (error) {
    console.error("Cart sync error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
