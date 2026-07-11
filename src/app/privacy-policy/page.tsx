import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How we collect, use, store and protect your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <section className="container-content max-w-3xl py-24">
      <SectionHeading align="left" eyebrow="Legal" title="Privacy Policy" />
      <div className="prose-page mt-8">
        <p>
          Last updated: July 2026. This policy explains how {SITE_NAME} ("we",
          "us") collects and handles your personal information when you use this
          website.
        </p>
        <h2>What we collect</h2>
        <p>
          Account details (name, email, a securely hashed password), the
          photograph you upload for your reading, the information you choose to
          share about yourself, your order and payment status, and messages you
          send via the contact form.
        </p>
        <h2>How we use it</h2>
        <p>
          Solely to provide the service: to prepare your personalised reading,
          process and confirm payment, keep you updated by email, and respond to
          enquiries. We do not sell personal data, and we do not use your
          photograph for anything other than your own reading.
        </p>
        <h2>Photographs</h2>
        <p>
          Uploaded photographs are stored securely with Cloudinary and are
          accessible only to the reader and site administration. You may request
          deletion of your photograph and account data at any time by contacting
          us.
        </p>
        <h2>Payments</h2>
        <p>
          Card and PayPal payments are processed by their respective providers;
          we never see or store full payment card details. For manual transfers,
          we record only the payment status and reference.
        </p>
        <h2>Cookies and analytics</h2>
        <p>
          We use an essential session cookie to keep you signed in. If analytics
          are enabled, we use privacy-respecting, aggregate measurement to
          understand how the site is used.
        </p>
        <h2>Retention and your rights</h2>
        <p>
          We keep data only as long as needed to provide the service and meet
          legal obligations. You may request access to, correction of, or
          deletion of your data at any time by emailing{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-bronze hover:underline">{CONTACT_EMAIL}</a>.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about this policy are welcome at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-bronze hover:underline">{CONTACT_EMAIL}</a>.
        </p>
      </div>
    </section>
  );
}
