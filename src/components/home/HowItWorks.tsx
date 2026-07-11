import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { HOW_IT_WORKS } from "@/lib/content";

/** Four-step process — numbered because the order genuinely matters. */
export function HowItWorks() {
  return (
    <section className="container-content py-24" aria-labelledby="how-heading">
      <SectionHeading
        eyebrow="How it works"
        title="A gentle, four-step process"
        intro="From photograph to personalised insight — everything is handled with quiet care."
      />
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS.map((step, i) => (
          <Reveal key={step.title} delay={i * 0.08}>
            <div className="h-full rounded-2xl border border-charcoal/10 bg-white p-7 shadow-card">
              <span className="font-display text-3xl text-gold" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-display text-xl text-charcoal">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
