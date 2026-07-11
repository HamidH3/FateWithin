import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createStripeSession, isStripeConfigured } from "@/lib/stripe";

/** POST /api/stripe/create — start Stripe Checkout for the user's own order. */
export async function POST(req: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Card payment is not available." }, { status: 501 });
  }
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { orderId?: string } | null;
  if (!body?.orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const order = await prisma.order.findFirst({
    where: { id: body.orderId, userId: session.user.id },
    include: { payment: true },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.payment?.status === "CONFIRMED") {
    return NextResponse.json({ error: "Order already paid" }, { status: 409 });
  }

  try {
    const url = await createStripeSession(order.id);
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[stripe] create failed:", err);
    return NextResponse.json({ error: "Stripe is unavailable right now." }, { status: 502 });
  }
}
