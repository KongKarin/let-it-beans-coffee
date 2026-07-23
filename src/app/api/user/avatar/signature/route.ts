import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { generateUploadSignature } from "@/lib/cloudinary";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Cloudinary signature parameters
    const timestamp = Math.round(new Date().getTime() / 1000);
    const paramsToSign = {
      timestamp,
      folder: "let-it-beans-avatars",
      // Restrict formats so attackers can't upload PDFs or malware
      allowed_formats: "jpg,png,webp",
      // Cloudinary will crop/resize immediately before storing, protecting storage limits
      transformation: "c_fill,h_500,w_500",
    };

    const signatureData = generateUploadSignature(paramsToSign);

    return NextResponse.json(signatureData, { status: 200 });
  } catch (error: any) {
    console.error("Error generating signature:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
