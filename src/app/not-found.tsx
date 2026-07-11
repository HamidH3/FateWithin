import { ButtonLink } from "@/components/ui/Button";
import { FaceMotif } from "@/components/ui/FaceMotif";

export default function NotFound() {
  return (
    <section className="container-content flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <FaceMotif className="h-32 w-28 text-gold/60" />
      <p className="eyebrow mt-8">Page not found</p>
      <h1 className="mt-3 font-display text-4xl text-charcoal">
        This page seems to have wandered off
      </h1>
      <p className="mt-4 max-w-md text-muted">
        The page you're looking for doesn't exist or has moved. Let's take you
        somewhere calmer.
      </p>
      <ButtonLink href="/" className="mt-8">Return home</ButtonLink>
    </section>
  );
}
