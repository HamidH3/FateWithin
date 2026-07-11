# Database Setup Guide

## Schema

Defined in `prisma/schema.prisma`:

| Model | Purpose |
|---|---|
| `User` | Customers and the admin (role enum), bcrypt password hash, biography, profile image |
| `Admin` | Admin username record linked to a User (username sign-in) |
| `Order` | A booking: fixed price in pence, "about you" text, disclaimer acceptance, reading status |
| `Payment` | 1:1 with Order — method, status (Pending → Confirmed), reference, confirmation time |
| `Upload` | Cloudinary image record (public_id + secure URL), linked to a user and optionally an order |
| `Testimonial` | Approved quotes shown on the site |
| `Session` | Present for database-session support (the app uses JWT sessions by default) |

Statuses: payments are `PENDING → CONFIRMED` (or `FAILED`); readings are
`AWAITING_PAYMENT → IN_PROGRESS → COMPLETED`.

## Supabase setup

1. Create a Supabase project; note the database password.
2. Put the **pooled** URL in `DATABASE_URL` and the **direct** URL in
   `DIRECT_URL` (see `.env.example`).
3. Create the tables:
   ```bash
   npx prisma db push
   ```
4. Seed the admin account and placeholder testimonials:
   ```bash
   npm run db:seed
   ```

## Evolving the schema

For production, prefer migrations over `db push`:

```bash
npx prisma migrate dev --name describe_change   # locally
npx prisma migrate deploy                        # in CI / production
```

`npm run build` runs `prisma generate` automatically, so Vercel builds always
have an up-to-date client.
