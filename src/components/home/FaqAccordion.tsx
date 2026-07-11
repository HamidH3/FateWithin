"use client";

import { useState } from "react";
import { FAQS } from "@/lib/content";

/** Accessible FAQ accordion using native disclosure semantics. */
export function FaqAccordion({ limit }: { limit?: number }) {
  const items = limit ? FAQS.slice(0, limit) : FAQS;
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="mx-auto max-w-2xl divide-y divide-charcoal/10 rounded-2xl border border-charcoal/10 bg-white shadow-card">
      {items.map((faq, i) => {
        const isOpen = open === i;
        return (
          <div key={faq.q}>
            <h3>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span className="font-medium text-charcoal">{faq.q}</span>
                <span
                  aria-hidden="true"
                  className={`text-gold transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
                >
                  +
                </span>
              </button>
            </h3>
            {isOpen && (
              <div id={`faq-panel-${i}`} className="px-6 pb-5">
                <p className="text-sm leading-relaxed text-muted">{faq.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
