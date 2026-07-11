import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createPayPalOrder } from "@/lib/paypal";

/**
 * POST /api/paypal/create — start PayPal checkout for one of the signed-in
 * user's own orders. Returns the PayPal approval URL to redirect to.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { orderId?: string } | null;
  if (!body?.orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  // Ownership check — users can only pay for their own orders.
  const order = await prisma.order.findFirst({
    where: { id: body.orderId, userId: session.user.id },
    include: { payment: true },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.payment?.status === "CONFIRMED") {
    return NextResponse.json({ error: "Order already paid" }, { status: 409 });
  }

  try {
    const { approveUrl } = await createPayPalOrder(order.id);
    return NextResponse.json({ approveUrl });
  } catch (err) {
    console.error("[paypal] create failed:", err);
    return NextResponse.json(
      { error: "PayPal is unavailable right now." },
      { status: 502 }
    );
  }
}
