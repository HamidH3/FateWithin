import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getTestimonials } from "@/lib/content";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "How customers received their personalised face readings.",
};

export const revalidate = 3600;

export default async function TestimonialsPage() {
  const testimonials = await getTestimonials();

  return (
    <section className="container-content py-24">
      <SectionHeading
        eyebrow="Testimonials"
        title="Received with open hands"
        intro="Readings are reflective and results vary between individuals — these are simply honest accounts of the experience."
      />
      <div className="mt-14 columns-1 gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
        {testimonials.map((t) => (
          <Card key={t.id}>
            <p className="font-display text-lg leading-relaxed text-charcoal">
              “{t.quote}”
            </p>
            <p className="mt-4 text-sm text-muted">
              <span className="font-medium text-bronze">{t.name}</span>
              {t.location && ` · ${t.location}`}
            </p>
          </Card>
        ))}
      </div>
      <p className="mt-12 text-center">
        <ButtonLink href="/register">Book your own reading</ButtonLink>
      </p>
    </section>
  );
}
