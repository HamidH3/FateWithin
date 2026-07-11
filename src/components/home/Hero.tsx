import { ButtonLink } from "@/components/ui/Button";
import { FaceMotif } from "@/components/ui/FaceMotif";
import { priceLabel } from "@/lib/currency";
import { READING_PRICE_PENCE } from "@/lib/constants";

/** Home hero — quiet, warm, with the line-drawn face as the signature. */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-charcoal text-cream">
      <div className="container-content grid items-center gap-14 py-24 sm:py-32 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="eyebrow !text-gold">Personalised face reading</p>
          <h1 className="mt-5 font-display text-4xl font-medium leading-tight sm:text-5xl lg:text-6xl">
            Your face carries a story.
            <br />
            <span className="text-gold-soft">Let it be read with care.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
            Upload a clear photograph, share a little about yourself, and receive
            a reading studied personally — never by software — and written just
            for you. Reflective, unhurried, and offered with sincere intention.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <ButtonLink href="/register" className="!bg-gold !text-charcoal hover:!bg-gold-soft">
              Begin your reading
            </ButtonLink>
            <ButtonLink
              href="/services"
              variant="secondary"
              className="!border-cream/30 !text-cream hover:!border-gold hover:!text-gold"
            >
              How it works
            </ButtonLink>
          </div>
          <p className="mt-6 text-sm text-cream/60">
            One reading · {priceLabel(READING_PRICE_PENCE)}
          </p>
        </div>

        {/* Photography placeholder framed by the brand motif. */}
        <div className="relative mx-auto w-full max-w-sm">
          <div
            className="aspect-[4/5] rounded-2xl border border-gold/25 bg-brown/60 shadow-soft"
            role="img"
            aria-label="Placeholder for a warm portrait photograph"
          >
            <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
              <FaceMotif className="h-44 w-36 text-gold" />
              <p className="text-xs uppercase tracking-[0.25em] text-cream/50">
                Portrait photography
              </p>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute -bottom-5 -left-5 -z-10 h-full w-full rounded-2xl border border-gold/15"
          />
        </div>
      </div>
    </section>
  );
}
