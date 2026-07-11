import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyStripeSession } from "@/lib/stripe";
import { sendPaymentConfirmedEmail } from "@/lib/email";
import { SITE_URL } from "@/lib/constants";

/**
 * GET /api/stripe/return — verify the Checkout Session server-to-server
 * before confirming the payment.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("session_id");
  const orderId = url.searchParams.get("orderId");

  const fail = (reason: string) =>
    NextResponse.redirect(`${SITE_URL}/dashboard?paypal=${reason}`);

  const session = await auth();
  if (!session?.user?.id) return NextResponse.redirect(`${SITE_URL}/login`);
  if (!sessionId || !orderId) return fail("invalid");

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
    include: { user: true, payment: true },
  });
  if (!order?.payment) return fail("invalid");
  if (order.payment.status === "CONFIRMED") {
    return NextResponse.redirect(`${SITE_URL}/dashboard?paid=1`);
  }

  try {
    const result = await verifyStripeSession(sessionId);
    if (!result.paid || result.orderId !== order.id) return fail("failed");

    await prisma.$transaction([
      prisma.payment.update({
        where: { orderId: order.id },
        data: { status: "CONFIRMED", reference: result.reference, confirmedAt: new Date() },
      }),
      prisma.order.update({
        where: { id: order.id },
        data: { readingStatus: "IN_PROGRESS" },
      }),
    ]);

    void sendPaymentConfirmedEmail(order.user.email, order.id);
    return NextResponse.redirect(`${SITE_URL}/dashboard?paid=1`);
  } catch (err) {
    console.error("[stripe] verify failed:", err);
    return fail("failed");
  }
}
