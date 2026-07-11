import Link from "next/link";
import { SITE_NAME, CONTACT_EMAIL } from "@/lib/constants";
import { Ornament } from "@/components/ui/FaceMotif";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/about", label: "About" },
      { href: "/services", label: "Services" },
      { href: "/pricing", label: "Pricing" },
      { href: "/testimonials", label: "Testimonials" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Create account" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy-policy", label: "Privacy policy" },
      { href: "/terms", label: "Terms & conditions" },
      { href: "/refund-policy", label: "Refund policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-charcoal/10 bg-charcoal text-cream">
      <div className="container-content grid gap-12 py-16 md:grid-cols-4">
        <div>
          <p className="font-display text-2xl">
            {SITE_NAME}
            <span aria-hidden="true" className="ml-1 text-gold">✦</span>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
            Personalised face readings, studied by hand and offered with genuine
            care. Interpretations are reflective, subjective, and yours to hold lightly.
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-xs uppercase tracking-[0.2em] text-gold">{col.title}</p>
            <ul className="mt-4 space-y-3">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cream/80 hover:text-gold">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-cream/10">
        <div className="container-content flex flex-col items-center gap-4 py-6 text-center text-xs text-cream/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved. All purchases are final.</p>
          <p>{CONTACT_EMAIL}</p>
        </div>
      </div>
      <div className="pb-8 text-gold/70"><Ornament /></div>
    </footer>
  );
}
