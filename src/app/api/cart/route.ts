import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      variant: {
        include: {
          product: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(items);
}

import { cartItemSchema } from "@/lib/validations/schemas";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = cartItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0].message, errors: result.error.format() },
        { status: 400 }
      );
    }

    const { variantId, quantity } = result.data;

    // Check variant inventory
    const variantObj = await prisma.productVariant.findUnique({
      where: { id: variantId },
    });
    if (!variantObj) {
      return NextResponse.json({ message: "Product variant not found" }, { status: 404 });
    }

    // Fetch existing cart item for this user/variant to check cumulative stock
    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        userId_variantId: {
          userId: session.user.id,
          variantId,
        },
      },
    });

    const currentQtyInCart = existingCartItem?.quantity || 0;
    if (variantObj.inventory < currentQtyInCart + quantity) {
      return NextResponse.json({ message: "Not enough stock available" }, { status: 400 });
    }

    // Upsert: if already in cart, increment quantity
    const item = await prisma.cartItem.upsert({
      where: {
        userId_variantId: {
          userId: session.user.id,
          variantId,
        },
      },
      update: {
        quantity: { increment: quantity },
      },
      create: {
        userId: session.user.id,
        variantId,
        quantity,
      },
      include: {
        variant: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error: any) {
    console.error("Cart API error:", error);
    if (error?.code === 'P2003') {
      return NextResponse.json({ message: "Session expired. Please log out and log in again." }, { status: 401 });
    }
    return NextResponse.json({ message: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await prisma.cartItem.deleteMany({
    where: { userId: session.user.id },
  });

  return NextResponse.json({ message: "Cart cleared" });
}
