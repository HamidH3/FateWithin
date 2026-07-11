import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaceMotif, Ornament } from "@/components/ui/FaceMotif";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story and intention behind our personalised face readings — studied by hand, offered with care.",
};

export default function AboutPage() {
  return (
    <>
      <section className="container-content grid items-center gap-14 py-24 lg:grid-cols-[1fr_0.7fr]">
        <div>
          <SectionHeading
            align="left"
            eyebrow="About"
            title="A quiet practice, done by hand"
          />
          <div className="prose-page mt-8 max-w-xl">
            <p>
              Face reading is an old, contemplative practice: the idea that a
              face — its lines, proportions and expression — can be read as a
              gentle reflection of temperament and lived experience. Our
              readings sit in that tradition, offered thoughtfully and without
              spectacle.
            </p>
            <p>
              Every reading here is done personally. When you upload your
              photograph, it is studied by a human being — carefully, slowly,
              and with genuine attention — and your insights are written for you
              alone. Nothing is generated, recycled or rushed.
            </p>
            <p>
              We hold one belief firmly: a reading should open a door, not close
              one. What you receive is reflective perspective, offered with
              sincere intention. It is subjective by nature, it will land
              differently for different people, and it is never a substitute for
              medical, legal, financial or psychological advice.
            </p>
          </div>
          <ButtonLink href="/services" className="mt-8">Explore the service</ButtonLink>
        </div>
        <div
          className="mx-auto flex aspect-[4/5] w-full max-w-sm items-center justify-center rounded-2xl border border-charcoal/10 bg-beige/60 shadow-card"
          role="img"
          aria-label="Placeholder for a photograph of the reader at work"
        >
          <div className="text-center">
            <FaceMotif className="mx-auto h-40 w-32 text-bronze" />
            <p className="mt-4 text-xs uppercase tracking-[0.25em] text-muted">
              Studio photography
            </p>
          </div>
        </div>
      </section>

      <div className="text-gold pb-8"><Ornament /></div>
    </>
  );
}
