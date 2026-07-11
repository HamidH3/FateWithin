import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validations";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { sendContactFormEmail } from "@/lib/email";
import { escapeHtml } from "@/lib/utils";

/** POST /api/contact — deliver a contact-form enquiry. */
export async function POST(req: Request) {
  const limited = rateLimit(`contact:${clientIp(req)}`, 3, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many messages. Please try again shortly." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, email, message } = parsed.data;
  await sendContactFormEmail(escapeHtml(name), escapeHtml(email), escapeHtml(message));

  return NextResponse.json({ ok: true });
}
