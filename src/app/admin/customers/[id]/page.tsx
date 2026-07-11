import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { Badge, paymentTone, readingTone, readingLabel } from "@/components/ui/Badge";
import {
  ConfirmPaymentButton,
  CompleteReadingButton,
  DeleteUserButton,
} from "@/components/admin/AdminActionButtons";
import { formatGBP } from "@/lib/currency";
import { formatDate } from "@/lib/utils";
import { downloadUrl } from "@/lib/download";

export const metadata: Metadata = { title: "Customer" };
export const dynamic = "force-dynamic";

/** Admin — single customer view with full history and actions. */
export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: { payment: true, upload: true },
      },
      uploads: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!user || user.role === "ADMIN") notFound();

  return (
    <section className="container-content max-w-4xl py-16">
      <Link href="/admin" className="text-sm text-bronze hover:underline">← Back to dashboard</Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 overflow-hidden rounded-full border border-gold/40 bg-beige">
            {user.profileImage ? (
              <Image src={user.profileImage} alt={`${user.name}'s profile picture`} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xl text-gold" aria-hidden="true">✦</div>
            )}
          </div>
          <div>
            <h1 className="font-display text-3xl text-charcoal">{user.name}</h1>
            <p className="text-sm text-muted">{user.email} · joined {formatDate(user.createdAt)}</p>
          </div>
        </div>
        <DeleteUserButton userId={user.id} name={user.name} />
      </div>

      {user.biography && (
        <Card className="mt-8">
          <p className="eyebrow">Biography</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/85">
            {user.biography}
          </p>
        </Card>
      )}

      <h2 className="mt-12 font-display text-2xl text-charcoal">Orders</h2>
      <div className="mt-4 space-y-4">
        {user.orders.length === 0 && (
          <Card className="text-center text-sm text-muted">No orders yet.</Card>
        )}
        {user.orders.map((order) => (
          <Card key={order.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-medium text-charcoal">{order.serviceName}</p>
                <p className="text-xs text-muted">
                  {formatDate(order.createdAt)} · {formatGBP(order.amountPence)} · ref {order.id}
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
              <div className="flex flex-wrap gap-2">
                {order.payment?.status === "PENDING" && <ConfirmPaymentButton orderId={order.id} />}
                {order.payment?.status === "CONFIRMED" && order.readingStatus !== "COMPLETED" && (
                  <CompleteReadingButton orderId={order.id} />
                )}
              </div>
            </div>
            {order.aboutYou && (
              <div className="mt-4 rounded-xl bg-beige/40 p-4">
                <p className="eyebrow">What they shared</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/85">
                  {order.aboutYou}
                </p>
              </div>
            )}
          </Card>
        ))}
      </div>

      <h2 className="mt-12 font-display text-2xl text-charcoal">Uploaded images</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {user.uploads.length === 0 && (
          <p className="col-span-3 text-sm text-muted">No uploads yet.</p>
        )}
        {user.uploads.map((u) => (
          <div key={u.id} className="overflow-hidden rounded-xl border border-charcoal/10 bg-white shadow-card">
            <div className="relative aspect-[4/5]">
              <Image src={u.url} alt={`Photograph uploaded by ${user.name}`} fill className="object-cover" />
            </div>
            <div className="flex items-center justify-between px-3 py-2 text-xs text-muted">
              <span>{formatDate(u.createdAt)}</span>
              <a href={downloadUrl(u.url)} className="text-bronze hover:underline">
                Download
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
