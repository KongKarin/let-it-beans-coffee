import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: {
        variant: {
          include: {
            product: true,
          },
        },
      },
    });

    const errors: Array<{
      itemId: string;
      name_en: string;
      name_th: string;
      size: string;
      available: number;
      requested: number;
    }> = [];

    for (const item of cartItems) {
      if (item.quantity > item.variant.inventory) {
        errors.push({
          itemId: item.id,
          name_en: item.variant.product.name_en,
          name_th: item.variant.product.name_th,
          size: item.variant.size,
          available: item.variant.inventory,
          requested: item.quantity,
        });
      }
    }

    if (errors.length > 0) {
      return NextResponse.json({ valid: false, errors }, { status: 400 });
    }

    return NextResponse.json({ valid: true });
  } catch (error) {
    console.error("Cart validation error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
