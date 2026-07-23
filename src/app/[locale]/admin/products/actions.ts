"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { uploadProductImageBuffer } from "@/lib/cloudinary";

async function verifyAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || !["admin", "admin_readonly"].includes(session.user.role)) {
    throw new Error("Unauthorized");
  }
  return session;
}

async function verifyAdminWrite() {
  const session = await verifyAdmin();
  if (session.user.role === "admin_readonly") {
    throw new Error("Demo Mode: Data mutation is disabled in read-only showcase mode.");
  }
  return session;
}

export async function createProduct(formData: FormData) {
  await verifyAdminWrite();

  const name_en = formData.get("name_en") as string;
  const name_th = formData.get("name_th") as string;
  const description_en = formData.get("description_en") as string;
  const description_th = formData.get("description_th") as string;

  const origin_en = (formData.get("origin_en") as string) || "";
  const origin_th = (formData.get("origin_th") as string) || "";
  const tasteNote_en = (formData.get("tasteNote_en") as string) || "";
  const tasteNote_th = (formData.get("tasteNote_th") as string) || "";
  const washingProcess_en = (formData.get("washingProcess_en") as string) || "";
  const washingProcess_th = (formData.get("washingProcess_th") as string) || "";
  const roast_en = (formData.get("roast_en") as string) || "";
  const roast_th = (formData.get("roast_th") as string) || "";

  const price_250g = parseFloat(formData.get("price_250g") as string) || 0;
  const inventory_250g = parseInt(formData.get("inventory_250g") as string, 10) || 0;
  const price_500g = parseFloat(formData.get("price_500g") as string) || 0;
  const inventory_500g = parseInt(formData.get("inventory_500g") as string, 10) || 0;
  const price_1000g = parseFloat(formData.get("price_1000g") as string) || 0;
  const inventory_1000g = parseInt(formData.get("inventory_1000g") as string, 10) || 0;

  if (!name_en?.trim() || !name_th?.trim()) {
    throw new Error("Product name is required in both English and Thai");
  }

  if (price_250g < 0 || price_500g < 0 || price_1000g < 0) {
    throw new Error("Price cannot be negative");
  }

  if (inventory_250g < 0 || inventory_500g < 0 || inventory_1000g < 0) {
    throw new Error("Inventory cannot be negative");
  }
  
  const file = formData.get("image") as File;
  if (!file || file.size === 0) {
    throw new Error("Image is required");
  }

  // Upload image
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const imageUrl = await uploadProductImageBuffer(buffer);

  await prisma.product.create({
    data: {
      name_en,
      name_th,
      description_en,
      description_th,
      imageUrl,
      origin_en,
      origin_th,
      tasteNote_en,
      tasteNote_th,
      washingProcess_en,
      washingProcess_th,
      roast_en,
      roast_th,
      variants: {
        create: [
          { size: "250g", price: price_250g, inventory: inventory_250g },
          { size: "500g", price: price_500g, inventory: inventory_500g },
          { size: "1000g", price: price_1000g, inventory: inventory_1000g },
        ],
      },
    },
  });

  revalidatePath("/[locale]/admin/products", "page");
  revalidatePath("/[locale]/products", "page");
}

export async function updateProduct(id: string, formData: FormData) {
  await verifyAdminWrite();

  const name_en = formData.get("name_en") as string;
  const name_th = formData.get("name_th") as string;
  const description_en = formData.get("description_en") as string;
  const description_th = formData.get("description_th") as string;

  if (!name_en?.trim() || !name_th?.trim()) {
    throw new Error("Product name is required in both English and Thai");
  }

  // Validate variant inputs before any database update
  const sizes = ["250g", "500g", "1000g"];
  for (const size of sizes) {
    const price = parseFloat(formData.get(`price_${size}`) as string) || 0;
    const inventory = parseInt(formData.get(`inventory_${size}`) as string, 10) || 0;
    if (price < 0) {
      throw new Error(`Price for ${size} cannot be negative`);
    }
    if (inventory < 0) {
      throw new Error(`Inventory for ${size} cannot be negative`);
    }
  }

  const origin_en = (formData.get("origin_en") as string) || "";
  const origin_th = (formData.get("origin_th") as string) || "";
  const tasteNote_en = (formData.get("tasteNote_en") as string) || "";
  const tasteNote_th = (formData.get("tasteNote_th") as string) || "";
  const washingProcess_en = (formData.get("washingProcess_en") as string) || "";
  const washingProcess_th = (formData.get("washingProcess_th") as string) || "";
  const roast_en = (formData.get("roast_en") as string) || "";
  const roast_th = (formData.get("roast_th") as string) || "";

  const file = formData.get("image") as File | null;
  let imageUrl: string | undefined;
  
  if (file && file.size > 0) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    imageUrl = await uploadProductImageBuffer(buffer);
  }

  await prisma.product.update({
    where: { id },
    data: {
      name_en,
      name_th,
      description_en,
      description_th,
      imageUrl,
      origin_en,
      origin_th,
      tasteNote_en,
      tasteNote_th,
      washingProcess_en,
      washingProcess_th,
      roast_en,
      roast_th,
    },
  });

  // Upsert variants
  for (const size of sizes) {
    const price = parseFloat(formData.get(`price_${size}`) as string) || 0;
    const inventory = parseInt(formData.get(`inventory_${size}`) as string, 10) || 0;

    await prisma.productVariant.upsert({
      where: {
        productId_size: {
          productId: id,
          size,
        },
      },
      update: {
        price,
        inventory,
      },
      create: {
        productId: id,
        size,
        price,
        inventory,
      },
    });
  }

  revalidatePath("/[locale]/admin/products", "page");
  revalidatePath("/[locale]/products", "page");
  revalidatePath(`/[locale]/products/${id}`, "page");
}

export async function deleteProduct(id: string) {
  await verifyAdminWrite();

  // Soft delete
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  revalidatePath("/[locale]/admin/products", "page");
  revalidatePath("/[locale]/products", "page");
}
