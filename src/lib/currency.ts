/** Currency helpers — GBP primary, approximate USD shown alongside. */

const GBP_TO_USD = Number(process.env.NEXT_PUBLIC_GBP_TO_USD_RATE ?? "1.27");

export function formatGBP(pence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pence / 100);
}

/** Approximate USD equivalent (display only — customers pay in GBP). */
export function approxUSD(pence: number): string {
  const usd = (pence / 100) * GBP_TO_USD;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(usd);
}

/** e.g. "£1 (≈ $1 USD)" */
export function priceLabel(pence: number): string {
  return `${formatGBP(pence)} (≈ ${approxUSD(pence)} USD)`;
}
