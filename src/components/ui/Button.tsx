import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const styles: Record<Variant, string> = {
  primary:
    "bg-charcoal text-cream hover:bg-brown border border-transparent",
  secondary:
    "bg-transparent text-charcoal border border-charcoal/25 hover:border-bronze hover:text-bronze",
  ghost: "bg-transparent text-bronze hover:text-charcoal border border-transparent",
  danger: "bg-transparent text-red-800 border border-red-800/30 hover:bg-red-50",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium tracking-wide transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return <button className={cn(base, styles[variant], className)} {...props} />;
}

/** Link styled identically to Button — for navigation CTAs. */
export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn(base, styles[variant], className)}>
      {children}
    </Link>
  );
}
