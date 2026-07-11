import { READING_PRICE_PENCE, SITE_URL } from "./constants";

/**
 * Minimal Stripe Checkout client via REST (optional payment method).
 * Enabled only when STRIPE_SECRET_KEY is set; hidden otherwise.
 */
const STRIPE_API = "https://api.stripe.com/v1";

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function authHeader(): string {
  return `Bearer ${process.env.STRIPE_SECRET_KEY}`;
}

/** Create a Checkout Session for the fixed reading price. Returns hosted URL. */
export async function createStripeSession(internalOrderId: string): Promise<string> {
  const params = new URLSearchParams({
    mode: "payment",
    "line_items[0][price_data][currency]": "gbp",
    "line_items[0][price_data][product_data][name]": "Personalised Face Reading",
    "line_items[0][price_data][unit_amount]": String(READING_PRICE_PENCE),
    "line_items[0][quantity]": "1",
    "metadata[orderId]": internalOrderId,
    success_url: `${SITE_URL}/api/stripe/return?session_id={CHECKOUT_SESSION_ID}&orderId=${internalOrderId}`,
    cancel_url: `${SITE_URL}/dashboard?paypal=cancelled`,
  });

  const res = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });
  if (!res.ok) throw new Error("Could not create Stripe session");
  const data = (await res.json()) as { url?: string };
  if (!data.url) throw new Error("Stripe session URL missing");
  return data.url;
}

/** Verify a Checkout Session is paid and matches the internal order. */
export async function verifyStripeSession(
  sessionId: string
): Promise<{ paid: boolean; orderId: string | null; reference: string }> {
  const res = await fetch(`${STRIPE_API}/checkout/sessions/${sessionId}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Could not verify Stripe session");
  const data = (await res.json()) as {
    payment_status?: string;
    metadata?: { orderId?: string };
    payment_intent?: string;
  };
  return {
    paid: data.payment_status === "paid",
    orderId: data.metadata?.orderId ?? null,
    reference: data.payment_intent ?? sessionId,
  };
}
