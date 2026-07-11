"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { bookingSchema, profileSchema } from "@/lib/validations";
import { READING_PRICE_PENCE } from "@/lib/constants";
import { sendPaymentReceivedEmail } from "@/lib/email";

/**
 * Customer server actions.
 * Server actions in Next.js are POST-only and origin-checked (CSRF-safe);
 * each action additionally re-verifies the session and input on the server.
 */

export type ActionResult =
  | { ok: true; orderId?: string }
  | { ok: false; error: string };

/** Create a booking: links the uploaded photo, stores the customer's notes,
 *  records the chosen payment method as PENDING. */
export async function createOrder(input: unknown): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Please sign in first." };

  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { aboutYou, paymentMethod, uploadId } = parsed.data;

  // The upload must exist, belong to this user, and be unused.
  const upload = await prisma.upload.findFirst({
    where: { id: uploadId, userId: session.user.id, orderId: null },
  });
  if (!upload) {
    return { ok: false, error: "Please upload a clear photograph first." };
  }

  const order = await prisma.order.create({
    data: {
      userId: session.user.id,
      amountPence: READING_PRICE_PENCE, // price fixed server-side
      aboutYou,
      disclaimerAccepted: true,
      payment: { create: { method: paymentMethod, status: "PENDING" } },
      upload: { connect: { id: upload.id } },
    },
  });

  if (session.user.email) {
    void sendPaymentReceivedEmail(session.user.email, order.id, paymentMethod);
  }

  revalidatePath("/dashboard");
  return { ok: true, orderId: order.id };
}

/** Update the signed-in customer's profile (name, biography). */
export async function updateProfile(input: unknown): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Please sign in first." };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name: parsed.data.name, biography: parsed.data.biography || null },
  });

  revalidatePath("/dashboard");
  return { ok: true };
}

/** Set the customer's profile picture to one of their own uploads. */
export async function setProfileImage(uploadId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Please sign in first." };

  const upload = await prisma.upload.findFirst({
    where: { id: uploadId, userId: session.user.id },
  });
  if (!upload) return { ok: false, error: "Image not found." };

  await prisma.user.update({
    where: { id: session.user.id },
    data: { profileImage: upload.url },
  });

  revalidatePath("/dashboard");
  return { ok: true };
}
