import Link from "next/link";
import { auth } from "@/auth";
import { SITE_NAME } from "@/lib/constants";
import { NavLinks } from "./NavLinks";

/** Site header — server component so the session decides the CTA. */
export async function Navbar() {
  const session = await auth();
  const dashboardHref = session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-cream/90 backdrop-blur">
      <div className="container-content flex h-16 items-center justify-between">
        <Link
          href="/"
          className="font-display text-xl tracking-wide text-charcoal"
          aria-label={`${SITE_NAME} — home`}
        >
          {SITE_NAME}
          <span aria-hidden="true" className="ml-1 text-gold">✦</span>
        </Link>
        <NavLinks
          isSignedIn={!!session?.user}
          dashboardHref={dashboardHref}
        />
      </div>
    </header>
  );
}
