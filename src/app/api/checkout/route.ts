import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { calculateTotal } from "@/lib/cart";
import { uploadSlipBuffer } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch (error) {
    console.error("Failed to parse form data:", error);
    return NextResponse.json(
      { message: "ไฟล์มีขนาดใหญ่เกินไป หรืออัปโหลดไม่สำเร็จ (จำกัดสูงสุด 5MB)" }, 
      { status: 400 }
    );
  }
  const file = formData.get("slip") as File | null;

  // Address snapshot fields (ADR-0010 §1)
  const street  = (formData.get("street")  as string | null)?.trim() || null;
  const city    = (formData.get("city")    as string | null)?.trim() || null;
  const state   = (formData.get("state")   as string | null)?.trim() || null;
  const country = (formData.get("country") as string | null)?.trim() || null;
  const zip     = (formData.get("zip")     as string | null)?.trim() || null;
  const phone   = (formData.get("phone")   as string | null)?.trim() || null;
  const recipientName = (formData.get("recipientName") as string | null)?.trim() || null;

  if (!street || !city || !state || !country || !zip || !phone || !recipientName) {
    return NextResponse.json({ message: "All delivery address fields are required" }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ message: "Payment slip is required" }, { status: 400 });
  }

  // Validate MIME type
  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedMimeTypes.includes(file.type)) {
    return NextResponse.json(
      { message: "Invalid file type. Only JPG, PNG, and WebP images are allowed." },
      { status: 400 }
    );
  }

  // Validate file size (max 5MB)
  const maxSizeBytes = 5 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return NextResponse.json(
      { message: "File is too large. Max size allowed is 5MB." },
      { status: 400 }
    );
  }

  // Calculate cart total from DB
  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      variant: {
        include: {
          product: true,
        },
      },
    },
  });

  if (cartItems.length === 0) {
    return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
  }

  const itemsWithPrice = cartItems.map(item => ({
    price: item.variant.price,
    quantity: item.quantity,
  }));

  const totalAmount = calculateTotal(itemsWithPrice);

  if (totalAmount <= 0) {
    return NextResponse.json({ message: "Invalid order amount" }, { status: 400 });
  }

  // Stream upload slip directly to Cloudinary
  let slipUrl: string;
  let slipPublicId: string | null = null;
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const result = await uploadSlipBuffer(buffer);
    slipUrl = result.url;
    slipPublicId = result.public_id;
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    return NextResponse.json(
      { message: "Failed to upload payment slip to cloud storage" },
      { status: 502 }
    );
  }

  // Create Order with address snapshot, OrderItems, history, clear cart, and decrement inventory
  try {
    const order = await prisma.$transaction(async (tx) => {
      
      // Atomic inventory check and reservation (inventory -= qty, reserved += qty)
      for (const item of cartItems) {
        const affectedRows = await tx.$executeRaw`
          UPDATE "ProductVariant"
          SET 
            inventory = inventory - ${item.quantity},
            reserved = reserved + ${item.quantity}
          WHERE id = ${item.variantId} AND inventory >= ${item.quantity}
        `;

        if (affectedRows === 0) {
          throw new Error(`Insufficient stock for product ${item.variant.product.name_en} (${item.variant.size})`);
        }
      }

      const newOrder = await tx.order.create({
        data: {
          userId: session.user.id,
          totalAmount,
          slipUrl,
          status: "pending_verification",
          // Address snapshot — written once at checkout, never updated (ADR-0010 §1)
          recipientName,
          street,
          city,
          state,
          country,
          zip,
          phone,
          items: {
            create: cartItems.map(item => ({
              variantId: item.variantId,
              quantity: item.quantity,
              priceAtTime: item.variant.price,
            })),
          },
          statusHistory: {
            create: {
              status: "pending_verification",
              notes: "Order placed, slip uploaded",
            },
          },
        },
      });

      await tx.cartItem.deleteMany({ where: { userId: session.user.id } });
      return newOrder;
    });

    return NextResponse.json({ message: "Order placed successfully", orderId: order.id }, { status: 201 });
  } catch (error: any) {
    console.error("Order creation failed:", error);
    
    // Send a helpful error to the client if it's an inventory issue
    const message = error instanceof Error ? error.message : "Failed to place order";
    return NextResponse.json({ message }, { status: 500 });
  }
}
