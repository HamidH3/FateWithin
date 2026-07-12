"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteImage } from "@/lib/cloudinary";
import {
  sendPaymentConfirmedEmail,
  sendMeetingConfirmedEmail,
  sendReadingCompletedEmail,
} from "@/lib/email";
import type { ActionResult } from "./orders";

/**
 * Admin server actions.
 * Every action re-verifies the ADMIN role server-side — middleware protects
 * the pages, this protects the mutations themselves.
 */
async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;
  return session;
}

/** Mark a manual payment as received and move the reading in progress. */
export async function confirmPayment(orderId: string): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Unauthorised" };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: true, payment: true },
  });
  if (!order?.payment) return { ok: false, error: "Order not found" };

  await prisma.$transaction([
    prisma.payment.update({
      where: { orderId },
      data: { status: "CONFIRMED", confirmedAt: new Date() },
    }),
    prisma.order.update({
      where: { id: orderId },
      data: { readingStatus: "IN_PROGRESS" },
    }),
  ]);

  void sendPaymentConfirmedEmail(order.user.email, order.id);
  revalidatePath("/admin");
  return { ok: true };
}

/** Mark a reading as completed and notify the customer. */
export async function completeReading(orderId: string): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Unauthorised" };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: true },
  });
  if (!order) return { ok: false, error: "Order not found" };

  await prisma.order.update({
    where: { id: orderId },
    data: { readingStatus: "COMPLETED" },
  });

  void sendReadingCompletedEmail(order.user.email, order.user.name);
  revalidatePath("/admin");
  return { ok: true };
}

/** Delete a customer, their Cloudinary images, and all related records. */
export async function confirmMeeting(orderId: string): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Unauthorised" };

  const meeting = await prisma.onlineMeeting.findUnique({
    where: { orderId },
    include: { order: { include: { user: true } } },
  });
  if (!meeting) return { ok: false, error: "Meeting request not found" };

  await prisma.onlineMeeting.update({
    where: { orderId },
    data: { status: "CONFIRMED", confirmedAt: new Date(), customerAccepted: true },
  });

  const zoomLink = process.env.ZOOM_MEETING_LINK;
  if (zoomLink) {
    const rawTime = meeting.proposedAt ?? meeting.requestedAt;
    const meetingTime = new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(rawTime);
    void sendMeetingConfirmedEmail(meeting.order.user.email, meeting.order.id, meetingTime, zoomLink);
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function denyMeeting(orderId: string): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Unauthorised" };

  const meeting = await prisma.onlineMeeting.findUnique({ where: { orderId } });
  if (!meeting) return { ok: false, error: "Meeting request not found" };

  await prisma.onlineMeeting.update({
    where: { orderId },
    data: { status: "DENIED", confirmedAt: null, customerAccepted: false },
  });

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function proposeMeetingTime(orderId: string, proposedAt: string): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Unauthorised" };

  const parsed = new Date(proposedAt);
  if (Number.isNaN(parsed.getTime())) {
    return { ok: false, error: "Please choose a valid date and time." };
  }

  const meeting = await prisma.onlineMeeting.findUnique({ where: { orderId } });
  if (!meeting) return { ok: false, error: "Meeting request not found" };

  await prisma.onlineMeeting.update({
    where: { orderId },
    data: { status: "PROPOSED", proposedAt: parsed, customerAccepted: null },
  });

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function confirmMeetingAction(formData: FormData): Promise<void> {
  const orderId = formData.get("orderId")?.toString();
  if (!orderId) return;
  await confirmMeeting(orderId);
}

export async function denyMeetingAction(formData: FormData): Promise<void> {
  const orderId = formData.get("orderId")?.toString();
  if (!orderId) return;
  await denyMeeting(orderId);
}

export async function proposeMeetingTimeAction(formData: FormData): Promise<void> {
  const orderId = formData.get("orderId")?.toString();
  const proposedAt = formData.get("proposedAt")?.toString();
  if (!orderId || !proposedAt) return;
  await proposeMeetingTime(orderId, proposedAt);
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  const session = await requireAdmin();
  if (!session) return { ok: false, error: "Unauthorised" };
  if (session.user.id === userId) {
    return { ok: false, error: "You cannot delete your own admin account." };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { uploads: true },
  });
  if (!user) return { ok: false, error: "User not found" };
  if (user.role === "ADMIN") {
    return { ok: false, error: "Admin accounts cannot be deleted here." };
  }

  // Best-effort removal of stored images, then cascade-delete the user.
  await Promise.all(user.uploads.map((u) => deleteImage(u.publicId)));
  await prisma.user.delete({ where: { id: userId } });

  revalidatePath("/admin");
  return { ok: true };
}
