import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized or missing ID" }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        status: "active",
        deletedAt: null,
      },
    });

    return NextResponse.json({ message: "Account restored successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("Account restore error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
