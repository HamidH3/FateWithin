import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { TestimonialCarousel } from "@/components/home/TestimonialCarousel";
import { PricingSection } from "@/components/home/PricingSection";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Ornament } from "@/components/ui/FaceMotif";
import { ButtonLink } from "@/components/ui/Button";
import { getTestimonials } from "@/lib/content";

export const revalidate = 3600; // refresh testimonials hourly

export default async function HomePage() {
  const testimonials = await getTestimonials();

  return (
    <>
      <Hero />
      <HowItWorks />

      <div className="text-gold"><Ornament /></div>

      <section className="container-content py-24" aria-labelledby="testimonials-heading">
        <SectionHeading
          eyebrow="Kind words"
          title="What people say afterwards"
          intro="Every reading is different — here is how a few customers received theirs."
        />
        <div className="mt-12">
          <TestimonialCarousel items={testimonials} />
        </div>
        <p className="mt-10 text-center">
          <ButtonLink href="/testimonials" variant="ghost">Read more testimonials →</ButtonLink>
        </p>
      </section>

      <div className="bg-beige/40">
        <PricingSection />
      </div>

      <section className="container-content py-24" aria-labelledby="faq-heading">
        <SectionHeading
          eyebrow="Questions"
          title="Asked often, answered honestly"
        />
        <div className="mt-12">
          <FaqAccordion limit={5} />
        </div>
        <p className="mt-8 text-center">
          <ButtonLink href="/faq" variant="ghost">See all questions →</ButtonLink>
        </p>
      </section>
    </>
  );
}
