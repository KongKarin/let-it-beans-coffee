import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

import { updateCartItemSchema } from "@/lib/validations/schemas";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { itemId } = await params;
    const body = await req.json();
    const result = updateCartItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error.issues[0].message, errors: result.error.format() },
        { status: 400 }
      );
    }

    const { quantity } = result.data;

    const cartItem = await prisma.cartItem.findFirst({
      where: { id: itemId, userId: session.user.id },
      include: { variant: true },
    });

    if (!cartItem) {
      return NextResponse.json({ message: "Item not found" }, { status: 404 });
    }

    if (cartItem.variant.inventory < quantity) {
      return NextResponse.json({ message: "Not enough stock available" }, { status: 400 });
    }

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    return NextResponse.json({ message: "Updated" });
  } catch (error) {
    console.error("Cart update error:", error);
    return NextResponse.json({ message: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { itemId } = await params;

  const item = await prisma.cartItem.deleteMany({
    where: { id: itemId, userId: session.user.id },
  });

  if (item.count === 0) {
    return NextResponse.json({ message: "Item not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Removed" });
}
