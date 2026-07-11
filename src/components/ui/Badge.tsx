import { cn } from "@/lib/utils";

type Tone = "pending" | "confirmed" | "progress" | "complete" | "neutral";

const tones: Record<Tone, string> = {
  pending: "bg-amber-50 text-amber-900 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-900 border-emerald-200",
  progress: "bg-beige text-brown border-gold/40",
  complete: "bg-emerald-50 text-emerald-900 border-emerald-200",
  neutral: "bg-cream text-muted border-charcoal/10",
};

/** Small status pill for payment / reading states. */
export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

export function paymentTone(status: string): Tone {
  return status === "CONFIRMED" ? "confirmed" : status === "FAILED" ? "neutral" : "pending";
}

export function readingTone(status: string): Tone {
  if (status === "COMPLETED") return "complete";
  if (status === "IN_PROGRESS") return "progress";
  return "neutral";
}

export function readingLabel(status: string): string {
  if (status === "COMPLETED") return "Reading complete";
  if (status === "IN_PROGRESS") return "Reading in progress";
  return "Awaiting payment";
}
