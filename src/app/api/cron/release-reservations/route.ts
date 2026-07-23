import { NextResponse } from "next/server";
import prisma, { prismaRaw } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    // Secure check for CRON trigger (Fail-closed if CRON_SECRET is missing or mismatch)
    const authHeader = request.headers.get("Authorization");
    if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find orders older than 1 hour (60 minutes)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const expiredOrders = await prismaRaw.order.findMany({
      where: {
        status: {
          in: ["pending_payment", "pending_verification"]
        },
        createdAt: {
          lt: oneHourAgo,
        },
      },
      include: {
        items: true,
      },
    });

    if (expiredOrders.length === 0) {
      return NextResponse.json({ message: "No expired orders found" });
    }

    const cancelledOrderIds: string[] = [];

    // Process each expired order within a transaction
    for (const order of expiredOrders) {
      await prismaRaw.$transaction(async (tx) => {
        // 1. Mark order as cancelled_timeout
        await tx.order.update({
          where: { id: order.id },
          data: { status: "cancelled_timeout" },
        });

        // 2. Add history note
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: "cancelled_timeout",
            notes: "Order cancelled automatically due to 1 hour timeout (CRON job). Stock released.",
          },
        });

        // 3. Restore inventory and drop reservation
        for (const item of order.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: {
              inventory: { increment: item.quantity },
              reserved: { decrement: item.quantity },
            },
          });
        }
      });
      cancelledOrderIds.push(order.id);
    }

    return NextResponse.json({
      message: `Successfully released stock for ${cancelledOrderIds.length} orders.`,
      cancelledOrderIds,
    });
  } catch (error: any) {
    console.error("Cron Release Reservations Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
