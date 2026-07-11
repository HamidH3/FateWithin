import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { BookingForm } from "@/components/forms/BookingForm";
import { isPayPalConfigured } from "@/lib/paypal";
import { priceLabel } from "@/lib/currency";
import { READING_PRICE_PENCE } from "@/lib/constants";

export const metadata: Metadata = { title: "Book a reading" };
export const dynamic = "force-dynamic";

/**
 * Booking page — server component so payment instructions (env vars)
 * and available methods are resolved server-side.
 */
export default async function BookPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const instructions = {
    bank: {
      accountName: process.env.BANK_ACCOUNT_NAME ?? "Your Business Name",
      sortCode: process.env.BANK_SORT_CODE ?? "00-00-00",
      accountNumber: process.env.BANK_ACCOUNT_NUMBER ?? "00000000",
    },
    wiseEmail: process.env.WISE_EMAIL ?? "payments@example.com",
    zelleEmail: process.env.ZELLE_EMAIL ?? "payments@example.com",
  };

  return (
    <section className="container-content max-w-3xl py-16">
      <p className="eyebrow">Book a reading</p>
      <h1 className="mt-2 font-display text-3xl text-charcoal">
        Your personalised face reading
      </h1>
      <p className="mt-3 text-sm text-muted">
        {priceLabel(READING_PRICE_PENCE)} · studied by hand, written just for you.
      </p>
      <div className="mt-10 rounded-2xl border border-charcoal/10 bg-white p-8 shadow-card">
        <BookingForm
          instructions={instructions}
          paypalEnabled={isPayPalConfigured()}
          stripeEnabled={Boolean(process.env.STRIPE_SECRET_KEY)}
        />
      </div>
    </section>
  );
}
