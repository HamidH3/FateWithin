import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ButtonLink } from "@/components/ui/Button";
import { FAQS } from "@/lib/content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about photographs, payments, timing, privacy and refunds.",
};

/** FAQPage structured data for rich results. */
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function FaqPage() {
  return (
    <section className="container-content py-24">
      <SectionHeading
        eyebrow="FAQ"
        title="Asked often, answered honestly"
        intro="If your question isn't here, we're always happy to hear from you."
      />
      <div className="mt-12">
        <FaqAccordion />
      </div>
      <p className="mt-10 text-center">
        <ButtonLink href="/contact" variant="secondary">Ask us something else</ButtonLink>
      </p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </section>
  );
}
