import { v2 as cloudinary } from "cloudinary";

/** Server-only Cloudinary client. Credentials never reach the browser. */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export interface UploadedImage {
  publicId: string;
  url: string;
  bytes: number;
  format: string;
}

/** Upload an image buffer into a per-user folder. */
export function uploadImage(buffer: Buffer, userId: string): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `innerlight/${userId}`,
        resource_type: "image",
        // Strip metadata & normalise — defence-in-depth on top of MIME checks.
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve({
          publicId: result.public_id,
          url: result.secure_url,
          bytes: result.bytes,
          format: result.format,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("[cloudinary] delete failed:", err);
  }
}
