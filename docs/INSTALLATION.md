# Installation Guide

## Prerequisites

- Node.js 20+ and npm 10+
- A PostgreSQL database (free: [Supabase](https://supabase.com))
- Free accounts: [Cloudinary](https://cloudinary.com), [Resend](https://resend.com),
  [PayPal Developer](https://developer.paypal.com)

## Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Fill in every value — each one is documented in
   [ENVIRONMENT.md](./ENVIRONMENT.md).

3. **Create the database schema**
   ```bash
   npx prisma db push
   ```

4. **Seed the database** (admin account + placeholder testimonials)
   ```bash
   npm run db:seed
   ```

5. **Generate QR codes** (uses `NEXT_PUBLIC_SITE_URL`; localhost in dev)
   ```bash
   npm run qr:generate
   ```

6. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000. Sign in to `/admin` with the seeded dev
   credentials (`admin123` / `adminFatema_123`).

## Useful commands

| Command             | Purpose                          |
|---------------------|----------------------------------|
| `npm run dev`       | Development server               |
| `npm run build`     | Production build (runs prisma generate) |
| `npm run typecheck` | TypeScript check (no emit)       |
| `npm run db:push`   | Sync Prisma schema to database   |
| `npm run db:seed`   | Seed admin + testimonials        |
| `npm run qr:generate` | Regenerate QR codes            |
