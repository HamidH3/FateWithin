import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "All purchases are final — here's why, explained plainly.",
};

export default function RefundPolicyPage() {
  return (
    <section className="container-content max-w-3xl py-24">
      <SectionHeading align="left" eyebrow="Legal" title="Refund Policy" />
      <div className="prose-page mt-8">
        <p>
          Each face reading is a bespoke piece of personal work, begun for you
          alone once your payment is confirmed. Because of this:
        </p>
        <h2>All purchases are final</h2>
        <p>
          We do not offer refunds, in whole or in part, once an order has been
          placed. This applies regardless of whether the reading has started,
          and regardless of how the interpretation resonates with you —
          interpretations are subjective by nature and results vary between
          individuals.
        </p>
        <h2>Your agreement</h2>
        <p>
          Before any payment, you are required to tick a checkbox confirming
          that you have read and accepted the service disclaimer, including this
          no-refund policy. An order cannot be placed without that confirmation.
        </p>
        <h2>Something gone wrong?</h2>
        <p>
          If a technical problem prevented you from receiving your reading —
          for example, a payment charged twice — please contact us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-bronze hover:underline">{CONTACT_EMAIL}</a>{" "}
          and we will put it right.
        </p>
      </div>
    </section>
  );
}
