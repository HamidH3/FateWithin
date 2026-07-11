# Admin Guide

## Signing in

Go to `/login` and sign in with the admin **username** (not email) and
password. The seed creates:

- Username: `admin123`
- Password: `adminFatema_123`

> ⚠️ **These are development credentials.** They exist so you can explore the
> dashboard immediately. **They must be changed before production.**

### Changing the admin credentials

Set new values in `.env` and re-run the seed (it upserts):

```bash
ADMIN_USERNAME=your_new_username
ADMIN_EMAIL=you@your-domain.com
ADMIN_PASSWORD=a-long-unique-password
npm run db:seed
```

## The dashboard (`/admin`)

- **Stats** — total users, pending payments, completed readings, revenue
  (confirmed payments only).
- **Orders** — the work queue, newest first, with the customer's uploaded
  photograph, payment method and statuses.
- **Customers** — searchable (name/email) and filterable (pending payment /
  in progress / completed) table.
- **Recent uploads** and **latest customers** panels.

## Day-to-day actions

| Action | Where | Effect |
|---|---|---|
| Mark payment complete | Order card (when payment is pending) | Payment → Confirmed, reading → In progress, customer emailed |
| Mark reading complete | Order card (after payment confirmed) | Reading → Completed, customer emailed |
| Download image | Order card / customer page | Downloads the original upload |
| View customer | Customers table | Full profile, biography, orders, all uploads |
| Delete user | Customer page | Removes the user, their orders **and their Cloudinary images** (confirmation required) |

## Manual payments

Bank transfer, Wise and Zelle orders are created as **Pending**. The customer
sees the payment instructions with their order reference. Once you see the
money arrive, open the order and click **Mark payment complete** — the
customer is emailed automatically and the reading moves to *In progress*.

PayPal (and Stripe, if enabled) payments confirm themselves automatically
after a verified capture.
