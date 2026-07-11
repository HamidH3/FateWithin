import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatGBP, approxUSD } from "@/lib/currency";
import { READING_PRICE_PENCE, CONTACT_EMAIL } from "@/lib/constants";

const included = [
  "Your photograph studied personally, by hand",
  "Written, personalised insights — never a template",
  "A few sentences of context shape your reading",
  "Secure photo storage; never shared",
  "Email updates from payment to completion",
];

/** Single-service pricing card, shared by the home and pricing pages. */
export function PricingSection({ standalone = false }: { standalone?: boolean }) {
  return (
    <section className="container-content py-24" aria-labelledby="pricing-heading">
      {!standalone && (
        <SectionHeading
          eyebrow="Pricing"
          title="One reading, one honest price"
          intro="No tiers, no upsells. Every reading receives the same unhurried attention."
        />
      )}
      <div className="mx-auto mt-12 max-w-lg">
        <div className="rounded-2xl border border-gold/40 bg-white p-9 shadow-soft">
          <p className="eyebrow">Personalised face reading</p>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-5xl text-charcoal">
              {formatGBP(READING_PRICE_PENCE)}
            </span>
            <span className="text-sm text-muted">
              ≈ {approxUSD(READING_PRICE_PENCE)} USD
            </span>
          </p>
          <ul className="mt-7 space-y-3">
            {included.map((item) => (
              <li key={item} className="flex gap-3 text-sm text-ink/85">
                <span aria-hidden="true" className="mt-0.5 text-gold">✦</span>
                {item}
              </li>
            ))}
          </ul>
          <ButtonLink href="/register" className="mt-8 w-full">
            Book your reading
          </ButtonLink>
          <p className="mt-4 text-center text-xs text-muted">
            All purchases are final · Interpretations are subjective
          </p>
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          Looking for further consultations? Please contact us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-bronze underline-offset-2 hover:underline">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>
    </section>
  );
}
