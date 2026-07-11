/**
 * Signature brand element: a single continuous line suggesting a face in
 * profile, drawn in muted gold. Used in the hero and as a section ornament.
 */
export function FaceMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 260"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M138 18c-30-8-62-2-80 22-14 19-16 44-10 66 3 11 1 20-6 28-5 6-4 11 3 13l9 3c3 1 4 3 3 6l-3 12c-1 5 1 7 5 8l7 1c3 1 4 3 3 6-2 8 1 13 9 14 10 1 21 0 29-6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M96 96c8-6 20-6 27 1M99 132c4 4 12 4 17 1"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="160" cy="52" r="3" fill="currentColor" />
      <circle cx="172" cy="86" r="2" fill="currentColor" />
      <circle cx="158" cy="118" r="2.5" fill="currentColor" />
    </svg>
  );
}

/** Small horizontal ornament used between sections. */
export function Ornament() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3 text-gold">
      <span className="h-px w-10 bg-gold/50" />
      <span className="text-sm">✦</span>
      <span className="h-px w-10 bg-gold/50" />
    </div>
  );
}
