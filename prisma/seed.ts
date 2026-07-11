/**
 * Database seed.
 *
 * ⚠️  DEVELOPMENT CREDENTIALS ⚠️
 * The admin account seeded here (admin123 / adminFatema_123) exists for
 * development only. CHANGE ADMIN_EMAIL / ADMIN_PASSWORD in .env and re-run
 * the seed — or update the record directly — BEFORE deploying to production.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const testimonials = [
  {
    name: "Amelia R.",
    location: "London, UK",
    quote:
      "I came in curious and left with a reading that felt genuinely personal. It gave me a gentler way of looking at habits I already knew I had.",
  },
  {
    name: "Daniel K.",
    location: "Manchester, UK",
    quote:
      "Thoughtful, unhurried and surprisingly specific. I appreciated that nothing was promised — it was offered as perspective, and that made it feel honest.",
  },
  {
    name: "Priya S.",
    location: "Birmingham, UK",
    quote:
      "The written insights arrived beautifully presented. Some parts resonated deeply, others gave me something new to sit with. Lovely experience overall.",
  },
  {
    name: "Sofia M.",
    location: "Dublin, IE",
    quote:
      "A calm, caring process from upload to reading. It felt like a letter written just for me rather than a template.",
  },
  {
    name: "James T.",
    location: "Leeds, UK",
    quote:
      "I wasn't sure what to expect, but the care taken was obvious. It's reflective rather than predictive — which is exactly why I'd recommend it.",
  },
];

async function main() {
  const username = process.env.ADMIN_USERNAME ?? "admin123";
  const email = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const password = process.env.ADMIN_PASSWORD ?? "adminFatema_123";
  const passwordHash = await bcrypt.hash(password, 12);

  const adminUser = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: "ADMIN" },
    create: { name: "Administrator", email, passwordHash, role: "ADMIN" },
  });

  await prisma.admin.upsert({
    where: { username },
    update: { userId: adminUser.id },
    create: { username, userId: adminUser.id },
  });

  for (const t of testimonials) {
    const exists = await prisma.testimonial.findFirst({ where: { name: t.name } });
    if (!exists) await prisma.testimonial.create({ data: t });
  }

  console.log("✔ Seed complete.");
  console.log("⚠  Admin credentials are for DEVELOPMENT ONLY — change before production.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
