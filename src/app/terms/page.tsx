import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DisclaimerBox } from "@/components/DisclaimerBox";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you purchase a personalised face reading.",
};

export default function TermsPage() {
  return (
    <section className="container-content max-w-3xl py-24">
      <SectionHeading align="left" eyebrow="Legal" title="Terms & Conditions" />
      <div className="prose-page mt-8">
        <p>
          Last updated: July 2026. By creating an account or purchasing a
          reading from {SITE_NAME}, you agree to these terms.
        </p>
        <h2>The service</h2>
        <p>
          We provide personalised face reading sessions. You upload a clear
          photograph and share information about yourself; your photograph is
          studied personally and you receive written, personalised insights.
        </p>
        <h2>Nature of the readings</h2>
        <p>
          Readings are provided with genuine care and sincere intention. They
          are interpretive and subjective, should not be treated as objective
          fact, and will resonate differently with different individuals.
          Readings are offered for reflection and entertainment and do not
          constitute — and must not replace — medical, legal, financial or
          psychological advice.
        </p>
        <h2>Payments</h2>
        <p>
          The price is displayed at checkout in GBP (with an approximate USD
          equivalent shown for convenience). Manual payments (bank transfer,
          Wise, Zelle) remain pending until receipt is confirmed by us; your
          reading begins once payment is confirmed.
        </p>
        <h2>Refunds</h2>
        <p>
          All purchases are final and non-refundable, as each reading is a
          bespoke piece of personal work. See the Refund Policy for details. You
          must confirm your agreement to these terms before payment.
        </p>
        <h2>Your responsibilities</h2>
        <p>
          You confirm the photograph you upload is of yourself (or that you have
          the subject's consent), that you are at least 18 years old, and that
          the information you provide is accurate.
        </p>
        <h2>Accounts</h2>
        <p>
          You are responsible for keeping your password confidential. We may
          suspend accounts used abusively or unlawfully.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about these terms:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-bronze hover:underline">{CONTACT_EMAIL}</a>.
        </p>
      </div>
      <div className="mt-10"><DisclaimerBox /></div>
    </section>
  );
}
