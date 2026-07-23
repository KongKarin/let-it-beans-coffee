import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma, { prismaRaw } from "@/lib/prisma";

import { adminOrderActionSchema } from "@/lib/validations/schemas";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["admin", "admin_readonly"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role === "admin_readonly") {
      return NextResponse.json(
        { error: "Demo Mode: Data mutation is disabled in read-only showcase." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const validationResult = adminOrderActionSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.issues[0].message, errors: validationResult.error.format() },
        { status: 400 }
      );
    }

    const { action, trackingCode } = validationResult.data;

    const existingOrder = await prismaRaw.order.findUnique({ where: { id } });
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    let newStatus = "";
    let historyNotes = "";

    if (action === "confirm") {
      newStatus = "confirmed";
      historyNotes = "Payment confirmed by admin";
    } else if (action === "ship") {
      if (!trackingCode || trackingCode.trim() === "") {
        return NextResponse.json({ error: "Tracking code is required to ship order" }, { status: 400 });
      }
      newStatus = "shipped";
      if (existingOrder.status === "shipped") {
        historyNotes = `Tracking code updated to: ${trackingCode}`;
      } else {
        historyNotes = `Order shipped. Tracking: ${trackingCode}`;
      }
    } else {
      newStatus = "cancelled";
      historyNotes = "Payment rejected by admin";
    }

    // Use a transaction to ensure order status, inventory adjustments, and history are updated together
    const result = await prismaRaw.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id },
        data: {
          status: newStatus,
          trackingCode: action === "ship" ? trackingCode : undefined,
        },
      });

      // Handle stock reservation, restoration, or deduction depending on transition
      if ((existingOrder.status === "pending_verification" || existingOrder.status === "pending_payment") && newStatus === "confirmed") {
        // Payment confirmed: Release the reservation lock (inventory was already deducted at checkout)
        const orderItems = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of orderItems) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: {
              reserved: { decrement: item.quantity },
            },
          });
        }
      } else if (existingOrder.status !== "cancelled" && newStatus === "cancelled") {
        // Cancelled: Restore inventory. If it was pending, also drop reservation lock.
        const isReserved = existingOrder.status === "pending_verification" || existingOrder.status === "pending_payment";
        const orderItems = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of orderItems) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: {
              inventory: { increment: item.quantity },
              ...(isReserved && { reserved: { decrement: item.quantity } }),
            },
          });
        }
      } else if (existingOrder.status === "cancelled" && newStatus !== "cancelled") {
        // Changing from cancelled to something else (e.g., confirmed)
        const orderItems = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of orderItems) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: {
              inventory: { decrement: item.quantity },
              // Admin typically restores straight to confirmed/shipped, so we don't touch reserved.
            },
          });
        }
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status: newStatus,
          notes: historyNotes,
        },
      });

      return order;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Admin order update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
