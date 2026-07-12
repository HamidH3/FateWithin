import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { Badge, paymentTone, readingTone, readingLabel } from "@/components/ui/Badge";
import { SignOutButton } from "@/components/SignOutButton";
import { ConfirmPaymentButton, CompleteReadingButton } from "@/components/admin/AdminActionButtons";
import { confirmMeetingAction, denyMeetingAction, proposeMeetingTimeAction } from "@/actions/admin";
import { formatGBP } from "@/lib/currency";
import { formatDate } from "@/lib/utils";
import { downloadUrl } from "@/lib/download";
import type { Prisma } from "@prisma/client";

export const metadata: Metadata = { title: "Admin dashboard" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; filter?: string }>;

/** Admin dashboard: stats, work queue, user search/filter, recent uploads. */
export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const { q = "", filter = "all" } = await searchParams;

  // ── Stats ──────────────────────────────────────────────────
  const [totalUsers, pendingPayments, completedReadings, revenueAgg, recentUploads, latestCustomers] =
    await Promise.all([
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { readingStatus: "COMPLETED" } }),
      prisma.order.aggregate({
        _sum: { amountPence: true },
        where: { payment: { status: "CONFIRMED" } },
      }),
      prisma.upload.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { user: { select: { id: true, name: true } } },
      }),
      prisma.user.findMany({
        where: { role: "CUSTOMER" },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, email: true, createdAt: true },
      }),
    ]);

  // ── User search & filter ───────────────────────────────────
  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    }),
    ...(filter === "pending" && { orders: { some: { payment: { status: "PENDING" } } } }),
    ...(filter === "in_progress" && { orders: { some: { readingStatus: "IN_PROGRESS" } } }),
    ...(filter === "completed" && { orders: { some: { readingStatus: "COMPLETED" } } }),
  };

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 25,
    include: { orders: { include: { payment: true } }, uploads: { take: 1 } },
  });

  // Work queue: newest orders needing attention.
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 15,
    include: {
      user: { select: { id: true, name: true, email: true } },
      payment: true,
      upload: true,
      onlineMeeting: true,
    },
  });

  function formatMeetingDateTime(date: Date | string) {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  }

  const stats = [
    { label: "Total users", value: totalUsers },
    { label: "Pending payments", value: pendingPayments },
    { label: "Completed readings", value: completedReadings },
    { label: "Revenue", value: formatGBP(revenueAgg._sum.amountPence ?? 0) },
  ];

  const filters = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending payment" },
    { value: "in_progress", label: "Reading in progress" },
    { value: "completed", label: "Completed" },
  ];

  return (
    <section className="container-content py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-2 font-display text-3xl text-charcoal">Dashboard</h1>
        </div>
        <SignOutButton />
      </div>

      <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        Reminder: the seeded admin credentials (<code>admin123</code> /
        <code> adminFatema_123</code>) are for development only and must be
        changed before this site goes to production. See docs/ADMIN_GUIDE.md.
      </p>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="text-center">
            <p className="font-display text-3xl text-charcoal">{s.value}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Work queue */}
      <h2 className="mt-14 font-display text-2xl text-charcoal">Orders</h2>
      <div className="mt-5 space-y-4">
        {orders.length === 0 && (
          <Card className="text-center text-sm text-muted">No orders yet.</Card>
        )}
        {orders.map((order) => (
          <Card key={order.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex gap-4">
                {order.upload && (
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-charcoal/10">
                    <Image
                      src={order.upload.url}
                      alt={`Photograph uploaded by ${order.user.name}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div>
                  <Link href={`/admin/customers/${order.user.id}`} className="font-medium text-charcoal hover:text-bronze">
                    {order.user.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {order.user.email} · {formatDate(order.createdAt)} · {formatGBP(order.amountPence)}
                    {order.payment && ` · via ${order.payment.method.replace("_", " ").toLowerCase()}`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {order.payment && (
                      <Badge tone={paymentTone(order.payment.status)}>
                        Payment {order.payment.status.toLowerCase()}
                      </Badge>
                    )}
                    <Badge tone={readingTone(order.readingStatus)}>
                      {readingLabel(order.readingStatus)}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {order.payment?.status === "PENDING" && (
                  <ConfirmPaymentButton orderId={order.id} />
                )}
                {order.payment?.status === "CONFIRMED" && order.readingStatus !== "COMPLETED" && (
                  <CompleteReadingButton orderId={order.id} />
                )}
                {order.upload && (
                  <a
                    href={downloadUrl(order.upload.url)}
                    className="inline-flex items-center rounded-full border border-charcoal/15 px-4 py-2 text-xs text-charcoal hover:border-bronze hover:text-bronze"
                  >
                    Download image
                  </a>
                )}
              </div>
            </div>
            {order.onlineMeeting && (
              <div className="mt-4 rounded-lg border border-gold/20 bg-beige/40 p-3 text-xs text-charcoal">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">Online meeting</span>
                  <Badge tone={order.onlineMeeting.status === "CONFIRMED" ? "confirmed" : order.onlineMeeting.status === "DENIED" ? "pending" : "neutral"}>
                    {order.onlineMeeting.status.toLowerCase()}
                  </Badge>
                </div>
                {order.onlineMeeting.requestedAt && (
                  <p className="mt-2">Requested time: {formatMeetingDateTime(order.onlineMeeting.requestedAt)}</p>
                )}
                {order.onlineMeeting.proposedAt && (
                  <p className="mt-1">Proposed time: {formatMeetingDateTime(order.onlineMeeting.proposedAt)}</p>
                )}
                {order.onlineMeeting.status === "PENDING" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <form action={confirmMeetingAction}>
                      <input type="hidden" name="orderId" value={order.id} />
                      <button type="submit" className="rounded-full border border-emerald-600 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50">
                        Confirm meeting
                      </button>
                    </form>
                    <form action={denyMeetingAction}>
                      <input type="hidden" name="orderId" value={order.id} />
                      <button type="submit" className="rounded-full border border-rose-600 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50">
                        Deny meeting
                      </button>
                    </form>
                  </div>
                )}
                {order.onlineMeeting.status === "PROPOSED" && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <form action={confirmMeetingAction} className="flex items-center gap-2">
                      <input type="hidden" name="orderId" value={order.id} />
                      <button type="submit" className="rounded-full border border-emerald-600 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50">
                        Confirm proposed time
                      </button>
                    </form>
                    <form action={denyMeetingAction} className="flex items-center gap-2">
                      <input type="hidden" name="orderId" value={order.id} />
                      <button type="submit" className="rounded-full border border-rose-600 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50">
                        Decline proposed time
                      </button>
                    </form>
                  </div>
                )}
                {order.onlineMeeting.status !== "CONFIRMED" && order.onlineMeeting.status !== "DENIED" && (
                  <form action={proposeMeetingTimeAction} className="mt-3 flex flex-wrap items-center gap-2">
                    <input type="hidden" name="orderId" value={order.id} />
                    <input
                      type="datetime-local"
                      name="proposedAt"
                      required
                      className="rounded-full border border-charcoal/15 bg-white px-3 py-1.5 text-xs"
                    />
                    <button type="submit" className="rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze">
                      Propose new time
                    </button>
                  </form>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* User search / filter */}
      <h2 className="mt-14 font-display text-2xl text-charcoal">Customers</h2>
      <form method="GET" className="mt-5 flex flex-wrap items-end gap-3" role="search">
        <div className="flex-1 min-w-56">
          <label htmlFor="admin-search" className="block text-xs uppercase tracking-[0.15em] text-muted">
            Search
          </label>
          <input
            id="admin-search"
            name="q"
            defaultValue={q}
            placeholder="Name or email"
            className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="admin-filter" className="block text-xs uppercase tracking-[0.15em] text-muted">
            Filter
          </label>
          <select
            id="admin-filter"
            name="filter"
            defaultValue={filter}
            className="mt-1 rounded-xl border border-charcoal/15 bg-white px-4 py-2.5 text-sm"
          >
            {filters.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-full bg-charcoal px-6 py-2.5 text-sm text-cream hover:bg-brown"
        >
          Apply
        </button>
      </form>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-charcoal/10 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-charcoal/10 text-xs uppercase tracking-[0.12em] text-muted">
            <tr>
              <th scope="col" className="px-5 py-4">Customer</th>
              <th scope="col" className="px-5 py-4">Joined</th>
              <th scope="col" className="px-5 py-4">Orders</th>
              <th scope="col" className="px-5 py-4">Latest payment</th>
              <th scope="col" className="px-5 py-4"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/5">
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-muted">
                  No customers match this search.
                </td>
              </tr>
            )}
            {users.map((user) => {
              const latest = user.orders[0]?.payment;
              return (
                <tr key={user.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-charcoal">{user.name}</p>
                    <p className="text-xs text-muted">{user.email}</p>
                  </td>
                  <td className="px-5 py-4 text-muted">{formatDate(user.createdAt)}</td>
                  <td className="px-5 py-4 text-muted">{user.orders.length}</td>
                  <td className="px-5 py-4">
                    {latest ? (
                      <Badge tone={paymentTone(latest.status)}>{latest.status.toLowerCase()}</Badge>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/customers/${user.id}`}
                      className="text-xs text-bronze hover:underline"
                    >
                      View customer →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Recent uploads + latest customers */}
      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl text-charcoal">Recent uploads</h2>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {recentUploads.length === 0 && (
              <p className="col-span-3 text-sm text-muted">No uploads yet.</p>
            )}
            {recentUploads.map((u) => (
              <Link
                key={u.id}
                href={`/admin/customers/${u.user.id}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-charcoal/10"
              >
                <Image
                  src={u.url}
                  alt={`Photograph uploaded by ${u.user.name}`}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-charcoal/70 px-2 py-1 text-[11px] text-cream">
                  {u.user.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl text-charcoal">Latest customers</h2>
          <ul className="mt-5 space-y-3">
            {latestCustomers.length === 0 && (
              <li className="text-sm text-muted">No customers yet.</li>
            )}
            {latestCustomers.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/customers/${c.id}`}>
                  <Card className="!p-4 transition-colors hover:border-bronze/50">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-charcoal">{c.name}</p>
                        <p className="text-xs text-muted">{c.email}</p>
                      </div>
                      <p className="text-xs text-muted">{formatDate(c.createdAt)}</p>
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
