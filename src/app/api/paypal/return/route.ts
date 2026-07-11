import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { capturePayPalOrder } from "@/lib/paypal";
import { sendPaymentConfirmedEmail } from "@/lib/email";
import { SITE_URL } from "@/lib/constants";

/**
 * GET /api/paypal/return — PayPal redirects here after the customer approves.
 * The payment is captured server-to-server and cross-checked against the
 * internal order before anything is marked confirmed.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const paypalOrderId = url.searchParams.get("token"); // PayPal order id
  const orderId = url.searchParams.get("orderId");

  const fail = (reason: string) =>
    NextResponse.redirect(`${SITE_URL}/dashboard?paypal=${reason}`);

  const session = await auth();
  if (!session?.user?.id) return NextResponse.redirect(`${SITE_URL}/login`);
  if (!paypalOrderId || !orderId) return fail("invalid");

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
    include: { user: true, payment: true },
  });
  if (!order?.payment) return fail("invalid");
  if (order.payment.status === "CONFIRMED") {
    return NextResponse.redirect(`${SITE_URL}/dashboard?paid=1`);
  }

  try {
    const { captureId, referenceId } = await capturePayPalOrder(paypalOrderId);
    // Verify PayPal's reference matches our order — prevents token swapping.
    if (referenceId && referenceId !== order.id) return fail("mismatch");

    await prisma.$transaction([
      prisma.payment.update({
        where: { orderId: order.id },
        data: { status: "CONFIRMED", reference: captureId, confirmedAt: new Date() },
      }),
      prisma.order.update({
        where: { id: order.id },
        data: { readingStatus: "IN_PROGRESS" },
      }),
    ]);

    void sendPaymentConfirmedEmail(order.user.email, order.id);
    return NextResponse.redirect(`${SITE_URL}/dashboard?paid=1`);
  } catch (err) {
    console.error("[paypal] capture failed:", err);
    return fail("failed");
  }
}
