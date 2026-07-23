import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { deleteImage, uploadAvatarBuffer } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate MIME type
    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedMimeTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPG, PNG, and WebP images are allowed." },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { error: "File is too large. Max size allowed is 5MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload via backend helper (which uses deterministic public_id and overwrite)
    const url = await uploadAvatarBuffer(buffer, session.user.id);
    const public_id = `user_${session.user.id}`; 

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        avatarUrl: url,
        avatarPublicId: public_id,
      },
    });

    return NextResponse.json({ url, public_id }, { status: 200 });
  } catch (error: any) {
    console.error("Error uploading avatar:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { url, public_id } = await req.json();

    if (!url || !public_id) {
      return NextResponse.json({ error: "Missing url or public_id" }, { status: 400 });
    }

    // Read the current user's avatar to see if they have an old one
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { avatarPublicId: true },
    });

    // Update the database with the new avatar
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        avatarUrl: url,
        avatarPublicId: public_id,
      },
    });

    // Inline Cleanup: Delete the old image from Cloudinary so we don't pay for orphaned storage
    if (user?.avatarPublicId) {
      try {
        await deleteImage(user.avatarPublicId);
        console.info(`Deleted old avatar: ${user.avatarPublicId}`);
      } catch (cleanupError) {
        // We log the error but don't fail the request, because the new avatar was successfully saved.
        console.error(`Failed to delete old avatar ${user.avatarPublicId}:`, cleanupError);
      }
    }

    return NextResponse.json({ message: "Avatar updated successfully", url }, { status: 200 });
  } catch (error: any) {
    console.error("Error updating avatar:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
