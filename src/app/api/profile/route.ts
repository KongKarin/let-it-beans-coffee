import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, name: true, email: true,
      avatarUrl: true, phone: true,
      recipientName: true, street: true, city: true, state: true, country: true, zip: true,
    },
  });

  if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
  return NextResponse.json(user);
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, string>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  // Only allow safe profile fields — never allow role, password, id changes here
  const allowed = ["name", "phone", "recipientName", "street", "city", "state", "country", "zip"] as const;
  const data: Partial<Record<typeof allowed[number], string>> = {};
  for (const key of allowed) {
    if (typeof body[key] === "string") {
      data[key] = body[key].trim();
    }
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data,
    select: {
      id: true, name: true, email: true,
      avatarUrl: true, phone: true,
      recipientName: true, street: true, city: true, state: true, country: true, zip: true,
    },
  });

  return NextResponse.json(updated);
}
