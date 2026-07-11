import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContactForm } from "@/components/forms/ContactForm";
import { CONTACT_EMAIL, CONTACT_PHONE, BUSINESS_HOURS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch — we usually reply within two working days.",
};

const details = [
  { label: "Email address", value: CONTACT_EMAIL },
  { label: "Phone number", value: CONTACT_PHONE },
  { label: "Business hours", value: BUSINESS_HOURS },
];

export default function ContactPage() {
  return (
    <section className="container-content grid gap-14 py-24 lg:grid-cols-[0.8fr_1fr]">
      <div>
        <SectionHeading
          align="left"
          eyebrow="Contact"
          title="We'd love to hear from you"
          intro="Questions about a reading, your photograph, payment, or anything else — write to us and we'll reply with care."
        />
        <dl className="mt-10 space-y-6">
          {details.map((d) => (
            <div key={d.label}>
              <dt className="text-xs uppercase tracking-[0.2em] text-bronze">{d.label}</dt>
              <dd className="mt-1 text-charcoal">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-2xl border border-charcoal/10 bg-white p-8 shadow-card">
        <ContactForm />
      </div>
    </section>
  );
}
