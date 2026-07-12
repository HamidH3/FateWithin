import { Resend } from "resend";
import { SITE_NAME, SITE_URL } from "./constants";
import { escapeHtml } from "./utils";

/**
 * Transactional email via Resend.
 * Every send is fail-soft: a missing key or provider error is logged and
 * never breaks the user-facing flow.
 */
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM = process.env.EMAIL_FROM ?? "InnerLight <onboarding@resend.dev>";

function shell(title: string, body: string): string {
  return `
  <div style="background:#FAF6EE;padding:40px 16px;font-family:Georgia,serif;color:#2B241D">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:36px;border:1px solid #E9DFCE">
      <p style="letter-spacing:3px;font-size:12px;color:#9C7B4F;text-transform:uppercase;margin:0 0 16px">${SITE_NAME}</p>
      <h1 style="font-size:24px;font-weight:500;margin:0 0 16px">${title}</h1>
      <div style="font-size:15px;line-height:1.7">${body}</div>
      <p style="margin-top:28px;font-size:12px;color:#7A6E5F">
        Interpretations are subjective, offered with care, and are not a substitute
        for medical, legal, financial or psychological advice. All purchases are final.
      </p>
    </div>
  </div>`;
}

async function send(to: string, subject: string, html: string) {
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set — skipped: "${subject}" → ${to}`);
    return;
  }
  try {
    await resend.emails.send({ from: FROM, to, subject, html });
  } catch (err) {
    console.error("[email] send failed:", err);
  }
}

export function sendWelcomeEmail(to: string, name: string) {
  return send(
    to,
    `Welcome to ${SITE_NAME}`,
    shell(
      `Welcome, ${escapeHtml(name)}`,
      `<p>Your account is ready. When you feel ready, sign in and book your
       personalised face reading — you'll upload a clear photograph, share a
       little about yourself, and we take it from there.</p>
       <p><a href="${SITE_URL}/dashboard" style="color:#9C7B4F">Go to your dashboard →</a></p>`
    )
  );
}

export function sendPaymentReceivedEmail(to: string, orderId: string, method: string) {
  return send(
    to,
    "We've received your order",
    shell(
      "Order received",
      `<p>Thank you — your order <strong>${orderId}</strong> has been placed
       using <strong>${method.replace("_", " ").toLowerCase()}</strong>.</p>
       <p>If you chose a manual method, your payment will show as
       <em>pending</em> until we confirm receipt.</p>`
    )
  );
}

export function sendPaymentConfirmedEmail(to: string, orderId: string) {
  return send(
    to,
    "Payment confirmed — your reading begins",
    shell(
      "Payment confirmed",
      `<p>We've confirmed payment for order <strong>${orderId}</strong>.
       Your photograph is now being studied personally and with care.
       We'll email you the moment your reading is complete.</p>`
    )
  );
}

export function sendMeetingConfirmedEmail(
  to: string,
  orderId: string,
  meetingTime: string,
  zoomLink: string
) {
  return send(
    to,
    "Your Zoom meeting is confirmed",
    shell(
      "Meeting confirmed",
      `<p>Your online meeting for order <strong>${orderId}</strong> is confirmed for <strong>${escapeHtml(meetingTime)}</strong>.</p>
       <p>Join the meeting using this Zoom link:</p>
       <p><a href="${zoomLink}" style="color:#9C7B4F">${zoomLink}</a></p>
       <p>Please keep this link safe and use it at the scheduled time.</p>`
    )
  );
}

export function sendReadingCompletedEmail(to: string, name: string) {
  return send(
    to,
    "Your reading is complete",
    shell(
      `Your reading is ready, ${escapeHtml(name)}`,
      `<p>Your personalised insights have been completed. Please check your
       dashboard — and remember to receive them as reflective perspective
       rather than fixed fact.</p>
       <p><a href="${SITE_URL}/dashboard" style="color:#9C7B4F">View your dashboard →</a></p>`
    )
  );
}

export function sendContactFormEmail(name: string, email: string, message: string) {
  const inbox = process.env.CONTACT_INBOX;
  if (!inbox) {
    console.warn("[email] CONTACT_INBOX not set — contact message logged only.");
    return Promise.resolve();
  }
  return send(
    inbox,
    `New enquiry from ${name}`,
    shell(
      "New contact enquiry",
      `<p><strong>From:</strong> ${name} (${email})</p>
       <p style="white-space:pre-wrap">${message}</p>`
    )
  );
}
