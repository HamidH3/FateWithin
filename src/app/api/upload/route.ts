import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary";
import { validateImageFile } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/**
 * POST /api/upload — authenticated photo upload.
 * Validates MIME type + size, streams to Cloudinary, records the Upload row.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const limited = rateLimit(`upload:${session.user.id}`, 10, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Upload limit reached. Try later." }, { status: 429 });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image received." }, { status: 400 });
  }

  const invalid = validateImageFile(file);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const image = await uploadImage(buffer, session.user.id);
    const upload = await prisma.upload.create({
      data: {
        userId: session.user.id,
        publicId: image.publicId,
        url: image.url,
        bytes: image.bytes,
        format: image.format,
      },
    });
    return NextResponse.json({ id: upload.id, url: upload.url });
  } catch (err) {
    console.error("[upload] failed:", err);
    return NextResponse.json(
      { error: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}
