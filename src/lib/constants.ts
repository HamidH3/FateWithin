/** Business-wide constants. Update contact placeholders before launch. */

export const SITE_NAME = "FateWithin";
export const SITE_TAGLINE = "Personalised face reading, offered with care";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Face reading price: £1.00, stored in pence to avoid float errors. */
export const READING_PRICE_PENCE = 100;

/** Contact placeholders — replace with real details before launch. */
export const CONTACT_EMAIL = "fatewithin0@gmail.com";
// export const CONTACT_PHONE = "+44 0000 000000";
export const BUSINESS_HOURS = "Monday – Friday, 9:00 – 17:00 (UK time)";

/** Image upload rules (validated on client and server). */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Disclaimer shown throughout the booking flow. */
export const DISCLAIMER_POINTS = [
  "Services are provided with genuine care and sincere intention.",
  "Interpretations are subjective and should not be treated as objective facts.",
  "Results and resonance vary between individuals.",
  "This service does not replace medical, legal, financial or psychological advice.",
  "All purchases are final and non-refundable.",
  "By purchasing, you agree to these terms.",
] as const;
