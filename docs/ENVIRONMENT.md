# Environment Variables Guide

Copy `.env.example` → `.env` and fill in every value.

| Variable | Required | Where to get it / notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | ✅ | `http://localhost:3000` in dev; your production URL on Vercel. Used for SEO, emails, payment return URLs and the QR code. |
| `NEXT_PUBLIC_GBP_TO_USD_RATE` | ✅ | Display-only rate for the "≈ $ USD" label. Update occasionally. |
| `DATABASE_URL` | ✅ | Supabase direct connection string (port 5432, with `sslmode=require`) for reliable Prisma queries in this app. |
| `DIRECT_URL` | ✅ | Supabase direct connection string (port 5432, with `sslmode=require`) — used by Prisma migrations. |
| `AUTH_SECRET` | ✅ | `openssl rand -base64 32`. Signs session JWTs. |
| `AUTH_TRUST_HOST` | ✅ | `true` on Vercel. |
| `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` | ✅ | Cloudinary dashboard. Server-side only. |
| `RESEND_API_KEY` | ✅* | Resend dashboard. If missing, emails are skipped with a console warning (dev-friendly). |
| `EMAIL_FROM` | ✅ | Verified sender, e.g. `InnerLight <hello@your-domain.com>`. |
| `CONTACT_INBOX` | ✅ | Where contact-form messages are delivered. |
| `ZOOM_MEETING_LINK` | optional | A Zoom meeting link to include when an online meeting is confirmed. |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` | ✅ | PayPal developer dashboard REST app. |
| `PAYPAL_ENV` | ✅ | `sandbox` or `live`. |
| `STRIPE_SECRET_KEY` | optional | Enables the card option when set; hidden when empty. |
| `BANK_ACCOUNT_NAME/SORT_CODE/ACCOUNT_NUMBER` | ✅ | Shown to customers choosing bank transfer. |
| `WISE_EMAIL`, `ZELLE_EMAIL` | ✅ | Shown as manual payment instructions. |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | optional | Enables Plausible when set. |
| `NEXT_PUBLIC_GA_ID` | optional | Enables Google Analytics when set (ignored if Plausible is set). |
| `ADMIN_USERNAME/EMAIL/PASSWORD` | seed only | Used by `npm run db:seed`. **Change before production.** |

Never commit `.env` — it is git-ignored.
