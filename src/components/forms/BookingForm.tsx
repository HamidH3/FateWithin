"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookingSchema, type BookingInput } from "@/lib/validations";
import { createOrder } from "@/actions/orders";
import { PhotoUploader } from "./PhotoUploader";
import { Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { DisclaimerBox } from "@/components/DisclaimerBox";
import { priceLabel } from "@/lib/currency";
import { READING_PRICE_PENCE } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface ManualInstructions {
  bank: { accountName: string; sortCode: string; accountNumber: string };
  wiseEmail: string;
  zelleEmail: string;
}

function formatPaymentReference(orderId: string) {
  return orderId.slice(-8).toUpperCase();
}

interface MethodOption {
  value: BookingInput["paymentMethod"];
  label: string;
  note: string;
}

/**
 * The full booking flow: upload → about you → disclaimer → payment method.
 * Manual instructions are passed in from the server (values live in env vars).
 */
export function BookingForm({
  instructions,
  stripeEnabled,
  paypalEnabled,
}: {
  instructions: ManualInstructions;
  stripeEnabled: boolean;
  paypalEnabled: boolean;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<{
    id: string;
    method: BookingInput["paymentMethod"];
    meetingRequestedAt: string | null;
  } | null>(null);

  const methods: MethodOption[] = [
    ...(paypalEnabled
      ? [{ value: "PAYPAL" as const, label: "PayPal", note: "Pay instantly — confirmed automatically" }]
      : []),
    { value: "BANK_TRANSFER", label: "Bank transfer", note: "Manual — confirmed once received" },
    ...(stripeEnabled
      ? [{ value: "STRIPE" as const, label: "Card (Stripe)", note: "Pay by card" }]
      : []),
    { value: "WISE", label: "Wise", note: "Manual — instructions provided" },
    { value: "ZELLE", label: "Zelle", note: "Manual — instructions provided" },
  ];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      paymentMethod: methods[0]?.value ?? "BANK_TRANSFER",
      meetingRequested: false,
      meetingRequestedAt: "",
    },
  });

  const chosenMethod = watch("paymentMethod");
  const uploadId = watch("uploadId");
  const meetingRequested = watch("meetingRequested");

  async function onSubmit(values: BookingInput) {
    setServerError("");
    const result = await createOrder(values);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    const orderId = result.orderId!;

    if (values.paymentMethod === "PAYPAL") {
      // Redirect checkout: server creates the PayPal order and returns
      // the approval URL; capture happens on return, server-to-server.
      const res = await fetch("/api/paypal/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = (await res.json()) as { approveUrl?: string; error?: string };
      if (res.ok && data.approveUrl) {
        window.location.href = data.approveUrl;
        return;
      }
      setServerError(data.error ?? "PayPal is unavailable — your order is saved as pending.");
    }

    if (values.paymentMethod === "STRIPE") {
      const res = await fetch("/api/stripe/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setServerError(data.error ?? "Card payment is unavailable — your order is saved as pending.");
    }

    setPlacedOrder({
      id: orderId,
      method: values.paymentMethod,
      meetingRequestedAt: values.meetingRequested ? values.meetingRequestedAt || null : null,
    });
    router.refresh();
  }

  /* After a manual-method order is placed, show the payment instructions. */
  if (placedOrder) {
    const shortOrderId = formatPaymentReference(placedOrder.id);

    return (
      <div className="space-y-6">
        <div role="status" className="rounded-2xl border border-gold/40 bg-beige/50 p-6">
          <p className="font-display text-xl text-charcoal">Order placed — payment pending</p>
          <p className="mt-2 text-sm text-muted">
            Order reference <span className="font-medium text-charcoal">{shortOrderId}</span>.
            Your reading begins once we confirm your payment of {priceLabel(READING_PRICE_PENCE)}.
          </p>
          {placedOrder.meetingRequestedAt && (
            <p className="mt-2 text-sm text-muted">
              Online meeting requested for <span className="font-medium text-charcoal">{new Date(placedOrder.meetingRequestedAt).toLocaleString()}</span>.
              We’ll review it and confirm or suggest a different time.
            </p>
          )}
        </div>
        <ManualPaymentInstructions
          method={placedOrder.method}
          orderId={shortOrderId}
          instructions={instructions}
        />
        <Button type="button" variant="secondary" onClick={() => router.push("/dashboard")}>
          Back to dashboard
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {/* Step 1 — photograph */}
      <fieldset>
        <legend className="font-display text-xl text-charcoal">1 · Your photograph</legend>
        <div className="mt-4">
          <PhotoUploader onUploaded={(u) => setValue("uploadId", u.id, { shouldValidate: true })} />
          <input type="hidden" {...register("uploadId")} />
          {errors.uploadId && !uploadId && (
            <p role="alert" className="mt-2 text-sm text-red-800">{errors.uploadId.message}</p>
          )}
        </div>
      </fieldset>

      {/* Step 2 — about you */}
      <fieldset>
        <legend className="font-display text-xl text-charcoal">2 · About you</legend>
        <div className="mt-4">
          <Textarea
            id="about-you"
            label="Share a little about yourself"
            placeholder="Where you are in life, what's on your mind, anything you'd like the reading to sit alongside…"
            error={errors.aboutYou?.message}
            {...register("aboutYou")}
          />
        </div>
      </fieldset>

      {/* Step 3 — disclaimer */}
      <fieldset>
        <legend className="font-display text-xl text-charcoal">3 · Please read and agree</legend>
        <div className="mt-4 space-y-4">
          <DisclaimerBox compact />
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-charcoal/30 accent-[#9C7B4F]"
              {...register("disclaimerAccepted")}
            />
            <span>
              I have read and agree to the disclaimer above, including that
              interpretations are subjective, results vary, and all purchases
              are final with no refunds.
            </span>
          </label>
          {errors.disclaimerAccepted && (
            <p role="alert" className="text-sm text-red-800">{errors.disclaimerAccepted.message}</p>
          )}

          <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
            <label className="flex items-start gap-3 text-sm text-ink">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-charcoal/30 accent-[#9C7B4F]"
                {...register("meetingRequested")}
              />
              <span>
                I would like to request an online meeting for this reading.
              </span>
            </label>
            {meetingRequested && (
              <div className="mt-4">
                <label htmlFor="meeting-requested-at" className="block text-xs uppercase tracking-[0.2em] text-muted">
                  Choose a date and time
                </label>
                <input
                  id="meeting-requested-at"
                  type="datetime-local"
                  className="mt-2 w-full rounded-xl border border-charcoal/15 bg-white px-4 py-2.5 text-sm"
                  {...register("meetingRequestedAt")}
                />
                {errors.meetingRequestedAt && (
                  <p role="alert" className="mt-2 text-sm text-red-800">{errors.meetingRequestedAt.message}</p>
                )}
                <p className="mt-2 text-xs text-muted">
                  We’ll review your request and either confirm it or suggest a different time.
                </p>
              </div>
            )}
          </div>
        </div>
      </fieldset>

      {/* Step 4 — payment method */}
      <fieldset>
        <legend className="font-display text-xl text-charcoal">4 · Payment method</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
          {methods.map((m) => (
            <label
              key={m.value}
              className={cn(
                "cursor-pointer rounded-xl border p-4 transition-colors",
                chosenMethod === m.value
                  ? "border-bronze bg-beige/40"
                  : "border-charcoal/15 bg-white hover:border-bronze/50"
              )}
            >
              <input
                type="radio"
                value={m.value}
                className="sr-only"
                {...register("paymentMethod")}
              />
              <span className="block text-sm font-medium text-charcoal">{m.label}</span>
              <span className="mt-1 block text-xs text-muted">{m.note}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {serverError && <p role="alert" className="text-sm text-red-800">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting
          ? "Placing order…"
          : `Place order · ${priceLabel(READING_PRICE_PENCE)}`}
      </Button>
    </form>
  );
}

/** Instructions for manual payment methods (bank / Wise / Zelle). */
function ManualPaymentInstructions({
  method,
  orderId,
  instructions,
}: {
  method: BookingInput["paymentMethod"];
  orderId: string;
  instructions: ManualInstructions;
}) {
  if (method === "PAYPAL" || method === "STRIPE") return null;

  const rows: { label: string; value: string }[] =
    method === "BANK_TRANSFER"
      ? [
          { label: "Account name", value: instructions.bank.accountName },
          { label: "Sort code", value: instructions.bank.sortCode },
          { label: "Account number", value: instructions.bank.accountNumber },
        ]
      : method === "WISE"
        ? [{ label: "Wise email", value: instructions.wiseEmail }]
        : [{ label: "Zelle email", value: instructions.zelleEmail }];

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-card">
      <p className="eyebrow">
        {method === "BANK_TRANSFER" ? "Bank transfer" : method === "WISE" ? "Wise" : "Zelle"} instructions
      </p>
      <dl className="mt-4 space-y-3 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-4">
            <dt className="text-muted">{r.label}</dt>
            <dd className="font-medium text-charcoal">{r.value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Payment reference</dt>
          <dd className="font-medium text-charcoal">{orderId}</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs text-muted">
        Please include the payment reference so we can match your transfer.
        We'll email you the moment your payment is confirmed.
      </p>
    </div>
  );
}
