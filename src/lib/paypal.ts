import { READING_PRICE_PENCE, SITE_URL } from "./constants";

/**
 * Minimal PayPal Orders v2 REST client (redirect checkout flow, no SDK).
 * Amounts are created and verified server-side only — the client never
 * decides the price.
 */
const BASE =
  process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

export function isPayPalConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET
  );
}

async function accessToken(): Promise<string> {
  const id = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error("PayPal is not configured");

  const res = await fetch(`${BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error("PayPal auth failed");
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

/** Create a PayPal order for the fixed reading price.
 *  Returns the PayPal-hosted approval URL the customer is redirected to. */
export async function createPayPalOrder(
  internalOrderId: string
): Promise<{ paypalOrderId: string; approveUrl: string }> {
  const token = await accessToken();
  const res = await fetch(`${BASE}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: internalOrderId,
          description: "Personalised Face Reading",
          amount: {
            currency_code: "GBP",
            value: (READING_PRICE_PENCE / 100).toFixed(2),
          },
        },
      ],
      application_context: {
        brand_name: "InnerLight",
        user_action: "PAY_NOW",
        return_url: `${SITE_URL}/api/paypal/return?orderId=${internalOrderId}`,
        cancel_url: `${SITE_URL}/dashboard?paypal=cancelled`,
      },
    }),
  });
  if (!res.ok) throw new Error("Could not create PayPal order");
  const data = (await res.json()) as {
    id: string;
    links: { rel: string; href: string }[];
  };
  const approveUrl = data.links.find((l) => l.rel === "approve")?.href;
  if (!approveUrl) throw new Error("PayPal approval link missing");
  return { paypalOrderId: data.id, approveUrl };
}

/** Capture an approved PayPal order.
 *  Returns the capture id and the internal order reference for verification. */
export async function capturePayPalOrder(
  paypalOrderId: string
): Promise<{ captureId: string; referenceId: string | null }> {
  const token = await accessToken();
  const res = await fetch(`${BASE}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  const data = (await res.json()) as {
    status?: string;
    purchase_units?: {
      reference_id?: string;
      payments?: { captures?: { id: string }[] };
    }[];
  };
  if (!res.ok || data.status !== "COMPLETED") {
    throw new Error("PayPal capture failed");
  }
  const unit = data.purchase_units?.[0];
  return {
    captureId: unit?.payments?.captures?.[0]?.id ?? paypalOrderId,
    referenceId: unit?.reference_id ?? null,
  };
}
