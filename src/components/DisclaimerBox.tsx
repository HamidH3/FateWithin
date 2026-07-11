import { DISCLAIMER_POINTS } from "@/lib/constants";

/** The service disclaimer, shown throughout the booking process. */
export function DisclaimerBox({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      aria-label="Service disclaimer"
      className="rounded-2xl border border-gold/40 bg-beige/50 p-6"
    >
      <p className="eyebrow">Please read before booking</p>
      <ul className={`mt-3 space-y-2 ${compact ? "text-xs" : "text-sm"} text-ink/85`}>
        {DISCLAIMER_POINTS.map((point) => (
          <li key={point} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-0.5 text-bronze">·</span>
            {point}
          </li>
        ))}
      </ul>
    </aside>
  );
}
