import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PricingSection } from "@/components/home/PricingSection";
import { DisclaimerBox } from "@/components/DisclaimerBox";

export const metadata: Metadata = {
  title: "Pricing",
  description: "One personalised face reading — £1, with an approximate USD equivalent shown.",
};

export default function PricingPage() {
  return (
    <section className="container-content py-24">
      <SectionHeading
        eyebrow="Pricing"
        title="One reading, one honest price"
        intro="No tiers, no upsells. Every reading receives the same unhurried, personal attention."
      />
      <PricingSection standalone />
      <div className="mx-auto max-w-3xl">
        <DisclaimerBox />
      </div>
    </section>
  );
}
