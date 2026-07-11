/** Static site content — steps, FAQs and fallback testimonials. */

export const HOW_IT_WORKS = [
  {
    title: "Create your account",
    body: "Register in under a minute so your reading, photograph and order history live safely in one place.",
  },
  {
    title: "Upload a clear photograph",
    body: "A well-lit, front-facing photo (JPG, PNG or WEBP, up to 10MB). It's stored securely and seen only for your reading.",
  },
  {
    title: "Share a little about yourself",
    body: "A few sentences about where you are in life helps the reading meet you where you actually are.",
  },
  {
    title: "Receive your reading",
    body: "Your face is studied personally — never by software — and your written insights arrive with care.",
  },
] as const;

export const FAQS = [
  {
    q: "What exactly is a face reading?",
    a: "A face reading is a reflective, personalised interpretation drawn from the features and expression in your photograph. Each reading is studied by hand, individually, and written just for you.",
  },
  {
    q: "Is this done by software or AI?",
    a: "No. Every photograph is studied personally by the reader. Nothing is automated, which is also why readings take a little time to arrive.",
  },
  {
    q: "How accurate are the readings?",
    a: "Interpretations are subjective by nature. They're offered with genuine care and sincere intention, but should be received as perspective rather than objective fact — and results vary between individuals.",
  },
  {
    q: "What kind of photo should I upload?",
    a: "A clear, recent, front-facing photograph in good natural light, without heavy filters. JPG, PNG or WEBP up to 10MB.",
  },
  {
    q: "How long does a reading take?",
    a: "Because each reading is done by hand, please allow a few days after your payment is confirmed. You'll receive an email the moment it's ready.",
  },
  {
    q: "How do I pay?",
    a: "PayPal is the quickest option. We also accept manual bank transfer, and Wise or Zelle by instruction. Manual payments show as pending until we confirm receipt.",
  },
  {
    q: "Can I get a refund?",
    a: "All purchases are final and non-refundable, as each reading is a bespoke piece of personal work. You'll confirm your agreement before paying.",
  },
  {
    q: "Is my photograph private?",
    a: "Yes. Your photo is stored securely, used only for your reading, and never shared. You can ask us to delete it at any time via the contact page.",
  },
] as const;

/** Fallback testimonials used if the database is unreachable (e.g. first build). */
export const FALLBACK_TESTIMONIALS = [
  {
    id: "t1",
    name: "Amelia R.",
    location: "London, UK",
    quote:
      "I came in curious and left with a reading that felt genuinely personal. It gave me a gentler way of looking at habits I already knew I had.",
  },
  {
    id: "t2",
    name: "Daniel K.",
    location: "Manchester, UK",
    quote:
      "Thoughtful, unhurried and surprisingly specific. Nothing was promised — it was offered as perspective, and that made it feel honest.",
  },
  {
    id: "t3",
    name: "Priya S.",
    location: "Birmingham, UK",
    quote:
      "The written insights arrived beautifully presented. Some parts resonated deeply, others gave me something new to sit with.",
  },
  {
    id: "t4",
    name: "Sofia M.",
    location: "Dublin, IE",
    quote:
      "A calm, caring process from upload to reading. It felt like a letter written just for me rather than a template.",
  },
  {
    id: "t5",
    name: "James T.",
    location: "Leeds, UK",
    quote:
      "I wasn't sure what to expect, but the care taken was obvious. It's reflective rather than predictive — which is exactly why I'd recommend it.",
  },
];

export type TestimonialItem = (typeof FALLBACK_TESTIMONIALS)[number];

/** Load approved testimonials, falling back to placeholders.
 *  A short timeout guarantees a slow/unreachable database can never stall
 *  a page render or a static build. */
export async function getTestimonials(): Promise<TestimonialItem[]> {
  try {
    const { prisma } = await import("./prisma");
    const query = prisma.testimonial.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("testimonials timeout")), 5000)
    );
    const rows = await Promise.race([query, timeout]);
    if (rows.length === 0) return FALLBACK_TESTIMONIALS;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      location: r.location ?? "",
      quote: r.quote,
    }));
  } catch {
    return FALLBACK_TESTIMONIALS;
  }
}
