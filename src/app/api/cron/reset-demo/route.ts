import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cleanupDemoMedia } from "@/lib/cloudinary";

export async function GET(request: Request) {
  return handleResetDemo(request);
}

export async function POST(request: Request) {
  return handleResetDemo(request);
}

async function handleResetDemo(request: Request) {
  try {
    // Verify authorization using CRON_SECRET header if configured
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("Starting sandboxed demo environment reset...");

    // 1. Purge uploaded test media from Cloudinary
    let mediaResult = { slipsCount: 0, avatarsCount: 0 };
    try {
      mediaResult = await cleanupDemoMedia();
    } catch (err) {
      console.warn("Media cleanup skipped or failed:", err);
    }

    // 2. Clean up non-seeded test orders (keep seed data structure clean)
    const deletedOrders = await prisma.order.deleteMany({
      where: {
        user: {
          email: {
            notIn: [
              process.env.INITIAL_ADMIN_EMAIL || "admin@example.com",
              "demo-admin@letitbeans.com",
              "demo-customer@letitbeans.com",
            ],
          },
        },
      },
    });

    // 3. Delete non-seeded test users
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        email: {
          notIn: [
            process.env.INITIAL_ADMIN_EMAIL || "admin@example.com",
            "demo-admin@letitbeans.com",
            "demo-customer@letitbeans.com",
          ],
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Sandboxed demo environment reset completed successfully",
      stats: {
        deletedOrdersCount: deletedOrders.count,
        deletedUsersCount: deletedUsers.count,
        purgedMedia: mediaResult,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to execute reset-demo cron:", error);
    return NextResponse.json(
      { error: "Internal Server Error during demo reset" },
      { status: 500 }
    );
  }
}
