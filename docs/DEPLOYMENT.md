# Deployment Guide (100% free tier)

## 1. Database — Supabase

1. Create a project at supabase.com → note the database password.
2. Project Settings → Database → copy both connection strings:
   - **Pooled** (port 6543, `?pgbouncer=true`) → `DATABASE_URL`
   - **Direct** (port 5432) → `DIRECT_URL`
3. Locally, with those values in `.env`, run:
   ```bash
   npx prisma db push && npm run db:seed
   ```

## 2. Images — Cloudinary

Dashboard → copy **Cloud name**, **API Key**, **API Secret** into
`CLOUDINARY_*` variables.

## 3. Email — Resend

1. Create an API key → `RESEND_API_KEY`.
2. Verify your sending domain (or use `onboarding@resend.dev` while testing)
   and set `EMAIL_FROM` and `CONTACT_INBOX`.

## 4. Payments — PayPal

1. developer.paypal.com → create a REST app.
2. Copy the Client ID → `NEXT_PUBLIC_PAYPAL_CLIENT_ID` and Secret →
   `PAYPAL_CLIENT_SECRET`.
3. Use `PAYPAL_ENV=sandbox` to test, `live` in production.
4. Fill in the manual instruction variables (`BANK_*`, `WISE_EMAIL`,
   `ZELLE_EMAIL`). Stripe is optional: set `STRIPE_SECRET_KEY` to enable
   card checkout; leave empty to hide the option.

## 5. Frontend + backend — Vercel

1. Push this repository to GitHub.
2. vercel.com → **Add New Project** → import the repo (framework:
   Next.js, defaults are fine — `npm run build` already runs
   `prisma generate`).
3. Add **all** variables from `.env.example` in Project → Settings →
   Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to your production
   URL (e.g. `https://your-domain.com`) and `AUTH_TRUST_HOST=true`.
4. Deploy.

## 6. After first deploy

- Regenerate the QR codes for production and commit them:
  ```bash
  NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run qr:generate
  git add public/qr && git commit -m "Production QR codes" && git push
  ```
- **Change the admin credentials** (see ADMIN_GUIDE.md).
- Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` *or* `NEXT_PUBLIC_GA_ID` for analytics.
- Replace contact placeholders in `src/lib/constants.ts`
  (`CONTACT_EMAIL`, `CONTACT_PHONE`, `BUSINESS_HOURS`).

## Free-tier notes

- Vercel Hobby: serverless functions + cron are sufficient for this app.
- Supabase free tier pauses after a week of inactivity — open the dashboard
  to resume, or upgrade if the business becomes active.
- The in-memory rate limiter is per-instance; for higher traffic, swap
  `src/lib/rate-limit.ts` for Upstash Redis (also has a free tier).
