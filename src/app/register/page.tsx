import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/forms/RegisterForm";

export const metadata: Metadata = {
  title: "Create account",
  description: "Register to book your personalised face reading.",
};

export default function RegisterPage() {
  return (
    <section className="container-content flex justify-center py-24">
      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="eyebrow">Begin your reading</p>
          <h1 className="mt-3 font-display text-3xl text-charcoal">Create your account</h1>
          <p className="mt-3 text-sm text-muted">
            Your account keeps your photograph, order and reading safely in one place.
          </p>
        </div>
        <div className="mt-8 rounded-2xl border border-charcoal/10 bg-white p-8 shadow-card">
          <RegisterForm />
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          Already registered?{" "}
          <Link href="/login" className="text-bronze hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
