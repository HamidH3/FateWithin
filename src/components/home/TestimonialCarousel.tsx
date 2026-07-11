"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { TestimonialItem } from "@/lib/content";

/**
 * Accessible testimonial carousel: keyboard-operable controls,
 * gentle auto-advance that pauses on hover/focus, cross-fade only.
 */
export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  const next = useCallback(() => setIndex((i) => (i + 1) % items.length), [items.length]);
  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);

  useEffect(() => {
    if (paused || reduce || items.length < 2) return;
    const id = setInterval(next, 7000);
    return () => clearInterval(id);
  }, [paused, reduce, next, items.length]);

  const current = items[index];
  if (!current) return null;

  return (
    <div
      className="relative mx-auto max-w-3xl text-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
    >
      <div className="min-h-44" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={current.id}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <p className="font-display text-xl leading-relaxed text-charcoal sm:text-2xl">
              “{current.quote}”
            </p>
            <footer className="mt-6 text-sm text-muted">
              <span className="font-medium text-bronze">{current.name}</span>
              {current.location && <span> · {current.location}</span>}
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous testimonial"
          className="rounded-full border border-charcoal/15 p-2 text-charcoal transition-colors hover:border-bronze hover:text-bronze"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <div className="flex gap-2" role="tablist" aria-label="Choose testimonial">
          {items.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Testimonial ${i + 1} of ${items.length}`}
              onClick={() => setIndex(i)}
              className={
                i === index
                  ? "h-2 w-6 rounded-full bg-bronze transition-all"
                  : "h-2 w-2 rounded-full bg-charcoal/20 transition-all hover:bg-charcoal/40"
              }
            />
          ))}
        </div>
        <button
          type="button"
          onClick={next}
          aria-label="Next testimonial"
          className="rounded-full border border-charcoal/15 p-2 text-charcoal transition-colors hover:border-bronze hover:text-bronze"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
