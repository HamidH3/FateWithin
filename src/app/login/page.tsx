import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your account to book and follow your reading.",
};

export default function LoginPage() {
  return (
    <section className="container-content flex justify-center py-24">
      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="eyebrow">Welcome back</p>
          <h1 className="mt-3 font-display text-3xl text-charcoal">Sign in</h1>
        </div>
        <div className="mt-8 rounded-2xl border border-charcoal/10 bg-white p-8 shadow-card">
          {/* Suspense required: the form reads useSearchParams. */}
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          New here?{" "}
          <Link href="/register" className="text-bronze hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
