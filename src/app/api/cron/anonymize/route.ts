import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { deleteImage } from "@/lib/cloudinary";

// This endpoint should be triggered securely (e.g., via Vercel Cron, GitHub Actions, or self-hosted cron)
// To secure it, you would typically check an Authorization header matching a CRON_SECRET env var.
export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Find all users who requested deletion more than 30 days ago
    const usersToAnonymize = await prisma.user.findMany({
      where: {
        status: "pending_deletion",
        deletedAt: {
          lte: thirtyDaysAgo,
        },
      },
    });

    if (usersToAnonymize.length === 0) {
      return NextResponse.json({ message: "No users to anonymize today" }, { status: 200 });
    }

    const anonymizedCount = usersToAnonymize.length;

    for (const user of usersToAnonymize) {
      // 1. Delete their avatar from Cloudinary
      if (user.avatarPublicId) {
        try {
          await deleteImage(user.avatarPublicId);
        } catch (e) {
          console.error(`Cron: Failed to delete avatar ${user.avatarPublicId}`);
        }
      }

      // 2. Unlink OAuth Accounts
      await prisma.account.deleteMany({
        where: { userId: user.id },
      });

      // 3. Anonymize PII in the User record, keeping the ID intact for Orders
      await prisma.user.update({
        where: { id: user.id },
        data: {
          name: "Deleted User",
          email: `deleted_${user.id}@letitbeans.local`,
          password: null,
          image: null,
          avatarUrl: null,
          avatarPublicId: null,
          phone: null,
          street: null,
          city: null,
          state: null,
          country: null,
          zip: null,
          status: "anonymized",
        },
      });
    }

    return NextResponse.json({ message: `Successfully anonymized ${anonymizedCount} users` }, { status: 200 });
  } catch (error: any) {
    console.error("Cron anonymize error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
