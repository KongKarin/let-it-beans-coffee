import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["admin", "admin_readonly"].includes(session.user.role)) {
      return new Response("Unauthorized", { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const status = searchParams.get("status") || "all";

    const whereClause: any = {};
    if (status !== "all") {
      whereClause.status = status;
    }

    const orders = await prisma.order.findMany({
      where: whereClause,
      include: {
        user: true,
        items: {
          include: {
            variant: {
              include: {
                product: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Create CSV header
    const headers = [
      "Order ID",
      "Date",
      "Status",
      "Customer Name",
      "Customer Email",
      "Total Amount",
      "Tracking Code",
      "Recipient Name",
      "Street",
      "City",
      "State",
      "Country",
      "ZIP",
      "Phone",
      "Items"
    ];

    const rows = orders.map((order) => {
      // Format items as a single string: "Product Name (Size) x Qty, Product Name..."
      const itemsStr = order.items.map(item => {
        const productName = item.variant?.product?.name_en || "Unknown Product";
        const size = item.variant?.size || "";
        return `${productName} (${size}) x${item.quantity}`;
      }).join("; ");

      return [
        order.id,
        order.createdAt.toISOString(),
        order.status,
        order.user?.name || "",
        order.user?.email || "",
        order.totalAmount,
        order.trackingCode || "",
        order.recipientName || "",
        order.street || "",
        order.city || "",
        order.state || "",
        order.country || "",
        order.zip || "",
        order.phone || "",
        `"${itemsStr.replace(/"/g, '""')}"` // Wrap in quotes and escape internal quotes
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(val => {
        const strVal = String(val);
        // Add quotes if value contains commas, quotes, or newlines
        if (strVal.includes(",") || strVal.includes("\"") || strVal.includes("\n")) {
          return `"${strVal.replace(/"/g, '""')}"`;
        }
        return strVal;
      }).join(","))
    ].join("\n");

    // Prepend UTF-8 BOM so Excel opens it with correct encoding (crucial for Thai characters)
    const bom = "\uFEFF";
    
    return new Response(bom + csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="orders_export_${new Date().toISOString().split("T")[0]}.csv"`
      }
    });

  } catch (error) {
    console.error("Failed to export orders:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
