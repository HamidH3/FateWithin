import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HowItWorks } from "@/components/home/HowItWorks";
import { DisclaimerBox } from "@/components/DisclaimerBox";
import { ButtonLink } from "@/components/ui/Button";
import { priceLabel } from "@/lib/currency";
import { READING_PRICE_PENCE, CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Personalised face reading from your photograph — £1 with an approximate USD equivalent shown. Further consultations by enquiry.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="container-content py-24">
        <SectionHeading
          eyebrow="Services"
          title="Personalised face reading"
          intro="One service, done properly. You upload a clear photograph and a few sentences about yourself; your reading is studied by hand and written just for you."
        />

        <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-gold/40 bg-white p-9 text-center shadow-soft">
          <p className="eyebrow">Face reading</p>
          <p className="mt-3 font-display text-4xl text-charcoal">
            {priceLabel(READING_PRICE_PENCE)}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Includes secure photo upload, personal study of your photograph, and
            written insights delivered to your dashboard and inbox.
          </p>
          <ButtonLink href="/register" className="mt-7">Book this reading</ButtonLink>
        </div>

        <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-charcoal/10 bg-beige/40 p-7 text-center">
          <h2 className="font-display text-xl text-charcoal">Further consultations</h2>
          <p className="mt-2 text-sm text-muted">
            Please contact us using the email below.
          </p>
          <p className="mt-4 text-sm">
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-bronze hover:underline">
              {CONTACT_EMAIL}
            </a>
            <span className="mx-2 text-charcoal/30">·</span>
            <span className="text-muted">{CONTACT_PHONE}</span>
          </p>
        </div>
      </section>

      <div className="bg-beige/40"><HowItWorks /></div>

      <section className="container-content max-w-3xl py-16">
        <DisclaimerBox />
      </section>
    </>
  );
}
