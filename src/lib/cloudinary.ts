import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export function uploadSlipBuffer(buffer: Buffer): Promise<{ url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      reject(new Error("Cloudinary configuration environment variables are missing"));
      return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "let-it-beans-slips", resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else if (result) resolve({ url: result.secure_url, public_id: result.public_id });
        else reject(new Error("Unknown error uploading to Cloudinary"));
      }
    );

    uploadStream.write(buffer);
    uploadStream.end();
  });
}

export function deleteImage(public_id: string): Promise<any> {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      reject(new Error("Cloudinary configuration environment variables are missing"));
      return;
    }
    cloudinary.uploader.destroy(public_id, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

export function generateUploadSignature(paramsToSign: Record<string, string | number | boolean>) {
  if (!process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary configuration environment variables are missing");
  }
  const signature = cloudinary.utils.api_sign_request(paramsToSign, process.env.CLOUDINARY_API_SECRET);
  return {
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    paramsToSign,
  };
}

// ADR-0010 §2 — avatars go to a separate Cloudinary folder
export function uploadAvatarBuffer(buffer: Buffer, userId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      reject(new Error("Cloudinary configuration environment variables are missing"));
      return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "let-it-beans-avatars",
        resource_type: "image",
        // overwrite with deterministic public_id so old avatar is replaced automatically
        public_id: `user_${userId}`,
        overwrite: true,
        transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
      },
      (error, result) => {
        if (error) reject(error);
        else if (result) resolve(result.secure_url);
        else reject(new Error("Unknown error uploading avatar to Cloudinary"));
      }
    );

    uploadStream.write(buffer);
    uploadStream.end();
  });
}

export function uploadProductImageBuffer(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      reject(new Error("Cloudinary configuration environment variables are missing"));
      return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "let-it-beans-products",
        resource_type: "image",
        transformation: [{ width: 800, height: 800, crop: "fill" }], // Standardize product images
      },
      (error, result) => {
        if (error) reject(error);
        else if (result) resolve(result.secure_url);
        else reject(new Error("Unknown error uploading product image to Cloudinary"));
      }
    );

    uploadStream.write(buffer);
    uploadStream.end();
  });
}

export async function cleanupDemoMedia(): Promise<{ slipsCount: number; avatarsCount: number }> {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary configuration environment variables are missing");
  }

  let slipsCount = 0;
  let avatarsCount = 0;

  try {
    const slipsResult = await cloudinary.api.delete_resources_by_prefix("let-it-beans-slips/");
    slipsCount = Object.keys(slipsResult?.deleted || {}).length;
  } catch (err) {
    console.warn("Cloudinary slips cleanup warning:", err);
  }

  try {
    const avatarsResult = await cloudinary.api.delete_resources_by_prefix("let-it-beans-avatars/");
    avatarsCount = Object.keys(avatarsResult?.deleted || {}).length;
  } catch (err) {
    console.warn("Cloudinary avatars cleanup warning:", err);
  }

  return { slipsCount, avatarsCount };
}

export { cloudinary };


