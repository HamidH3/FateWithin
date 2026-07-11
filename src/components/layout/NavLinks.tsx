"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";

const links = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

/** Responsive navigation with an accessible mobile menu. */
export function NavLinks({
  isSignedIn,
  dashboardHref,
}: {
  isSignedIn: boolean;
  dashboardHref: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const items = (
    <>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          onClick={() => setOpen(false)}
          className={cn(
            "text-sm transition-colors hover:text-bronze",
            pathname === l.href ? "text-bronze" : "text-ink/80"
          )}
        >
          {l.label}
        </Link>
      ))}
    </>
  );

  return (
    <>
      {/* Desktop */}
      <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
        {items}
        {isSignedIn ? (
          <ButtonLink href={dashboardHref} variant="secondary" className="!px-5 !py-2">
            My account
          </ButtonLink>
        ) : (
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-ink/80 hover:text-bronze">
              Log in
            </Link>
            <ButtonLink href="/register" className="!px-5 !py-2">
              Book a reading
            </ButtonLink>
          </div>
        )}
      </nav>

      {/* Mobile toggle */}
      <button
        type="button"
        className="lg:hidden rounded-lg p-2 text-charcoal"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      </button>

      {/* Mobile panel */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute inset-x-0 top-16 flex flex-col gap-5 border-b border-charcoal/10 bg-cream px-6 py-6 shadow-soft lg:hidden"
        >
          {items}
          {isSignedIn ? (
            <ButtonLink href={dashboardHref} variant="secondary">My account</ButtonLink>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)} className="text-sm text-ink/80">
                Log in
              </Link>
              <ButtonLink href="/register">Book a reading</ButtonLink>
            </>
          )}
        </nav>
      )}
    </>
  );
}
