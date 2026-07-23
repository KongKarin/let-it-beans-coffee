import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

// GET /api/admin/customers — Returns all registered customers, restricted to admin only (ADR-0010 §3)
export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || !["admin", "admin_readonly"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const customers = await prisma.user.findMany({
      where: { role: "user", status: { not: "anonymized" } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        createdAt: true,
        street: true,
        city: true,
        state: true,
        country: true,
        zip: true,
        status: true,
        deletedAt: true,
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    return NextResponse.json(customers);
  } catch (error) {
    console.error("Failed to fetch admin customers:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
