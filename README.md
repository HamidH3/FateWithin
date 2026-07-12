# InnerLight — Personalised Face Reading

A production-ready business website for personalised face reading sessions.
Customers register, upload a clear photograph, share a little about
themselves, accept the service disclaimer, and pay by PayPal, bank transfer,
Wise, Zelle, or (optionally) Stripe. The admin studies each photograph by
hand, confirms manual payments, and marks readings complete.

## Tech stack

| Layer      | Technology                                        |
|------------|---------------------------------------------------|
| Frontend   | React 19 · Next.js 15 (App Router) · TypeScript   |
| Styling    | TailwindCSS · Framer Motion (subtle reveals only) |
| Forms      | React Hook Form + Zod (shared client/server)      |
| Backend    | Next.js Server Actions + Route Handlers           |
| Database   | PostgreSQL (Supabase) + Prisma ORM                |
| Auth       | Auth.js (NextAuth v5) — bcrypt, JWT sessions      |
| Storage    | Cloudinary (image uploads)                        |
| Email      | Resend (transactional)                            |
| Payments   | PayPal (redirect checkout) · manual bank/Wise/Zelle · Stripe (optional) |
| Analytics  | Plausible or Google Analytics (env-toggled)       |
| Hosting    | Vercel (free tier)                                |

## Quick start

```bash
npm install
cp .env.example .env        # fill in values — see docs/ENVIRONMENT.md
npx prisma db push          # create tables (see docs/DATABASE.md)
npm run db:seed             # seed admin + placeholder testimonials
npm run qr:generate         # generate QR codes in public/qr
npm run dev                 # http://localhost:3000
```

Dev admin login (seeded): username `admin123`, password `adminFatema_123`.
**These are development credentials — change them before production**
(see docs/ADMIN_GUIDE.md).

## Post-deployment checklist

Once the site is live, complete these steps:

1. In your hosting platform, set the production environment variables from [.env](.env) (especially the database, auth secret, Resend, Cloudinary, PayPal, and the admin credentials).
2. Create a real Zoom meeting in your Zoom account and copy the meeting join URL.
3. Paste that full Zoom URL into the `ZOOM_MEETING_LINK` environment variable. This is the link customers will receive when an online meeting is confirmed.
4. Redeploy the app so the new environment values are picked up.
5. Test the booking flow end to end, including the online-meeting request and the confirmation email.
6. If you change your Zoom meeting to a different link later, update `ZOOM_MEETING_LINK` again. You do not need to change it every time unless you create a new meeting link.

## Documentation

- [Installation Guide](docs/INSTALLATION.md)
- [Deployment Guide](docs/DEPLOYMENT.md) — Vercel + Supabase + Cloudinary + Resend
- [Admin Guide](docs/ADMIN_GUIDE.md)
- [Environment Variables Guide](docs/ENVIRONMENT.md)
- [Database Setup Guide](docs/DATABASE.md)

## Project structure

```
prisma/            schema + seed
public/qr/         QR codes (SVG, PNG, print PNG) + business card template
scripts/           QR generator
src/
  actions/         server actions (customer + admin mutations)
  app/             App Router pages, API routes, robots, sitemap
  components/      ui primitives · layout · home sections · forms · admin
  lib/             prisma, auth helpers, validations, email, payments, etc.
  types/           Auth.js type augmentation
  auth.ts          Auth.js configuration
  middleware.ts    route protection (/dashboard, /admin)
```

## Security overview

- **Passwords**: bcrypt (cost 12); never stored or logged in plain text.
- **Sessions**: httpOnly, sameSite JWT cookies via Auth.js; 7-day expiry.
- **CSRF**: Auth.js CSRF tokens for auth; Server Actions are origin-checked
  POSTs; state-changing routes require a valid session.
- **Authorization**: middleware guards `/dashboard` and `/admin`; every
  admin server action re-verifies the ADMIN role; users can only access
  their own orders and uploads (ownership checks on every query).
- **Input validation**: Zod on client *and* server for every form/route.
- **SQL injection**: Prisma parameterised queries throughout.
- **XSS**: React escaping; user text is never rendered as HTML; email
  interpolation is entity-escaped; security headers set in `next.config.mjs`.
- **Uploads**: MIME + 10MB checks client and server; Cloudinary re-encodes
  images; credentials stay server-side.
- **Payments**: prices are fixed server-side; PayPal/Stripe are captured and
  verified server-to-server; manual payments require admin confirmation.
- **Rate limiting**: registration, contact and upload endpoints.
