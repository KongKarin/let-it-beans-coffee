import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { confirmationText } = await req.json();

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Validation: Require typing email, or "delete-my-account" if no email.
    const expectedConfirmation = user.email ? user.email.toLowerCase() : "delete-my-account";
    if (confirmationText.toLowerCase() !== expectedConfirmation) {
      return NextResponse.json(
        { error: "Confirmation text does not match" },
        { status: 400 }
      );
    }

    // Soft delete: 30-day grace period
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        status: "pending_deletion",
        deletedAt: new Date(),
      },
    });

    // Clear active NextAuth sessions in the database to log out other devices instantly
    await prisma.session.deleteMany({
      where: { userId: session.user.id },
    });

    // Clear the cart
    await prisma.cartItem.deleteMany({
      where: { userId: session.user.id },
    });

    return NextResponse.json({ message: "Account marked for deletion" }, { status: 200 });
  } catch (error: any) {
    console.error("Account deletion error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
