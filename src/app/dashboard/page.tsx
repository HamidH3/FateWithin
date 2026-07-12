import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { Badge, paymentTone, readingTone, readingLabel } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ProfileForm } from "@/components/forms/ProfileForm";
import { SignOutButton } from "@/components/SignOutButton";
import { acceptMeetingProposalAction, declineMeetingProposalAction } from "@/actions/orders";
import { formatGBP } from "@/lib/currency";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Your dashboard" };
export const dynamic = "force-dynamic";

/** Customer dashboard: profile, order history, statuses and uploads. */
export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string; paypal?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  const params = await searchParams;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: { payment: true, upload: true, onlineMeeting: true },
      },
    },
  });
  if (!user) redirect("/login");

  const hasOpenOrder = user.orders.some((o) => o.readingStatus !== "COMPLETED");

  function formatMeetingDateTime(date: Date | string) {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  }

  return (
    <section className="container-content py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your dashboard</p>
          <h1 className="mt-2 font-display text-3xl text-charcoal">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
        </div>
        <SignOutButton />
      </div>

      {params.paid === "1" && (
        <div role="status" className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
          Payment confirmed — thank you. Your reading is now in progress and
          we'll email you when it's complete.
        </div>
      )}
      {params.paypal && params.paypal !== "1" && (
        <div role="alert" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          Checkout wasn't completed — your order is saved with payment pending.
          You can contact us, pay by a manual method, or try again from a new booking.
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Profile card */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-full border border-gold/40 bg-beige">
                {user.profileImage ? (
                  <Image src={user.profileImage} alt={`${user.name}'s profile picture`} fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xl text-gold" aria-hidden="true">✦</div>
                )}
              </div>
              <div>
                <p className="font-display text-xl text-charcoal">{user.name}</p>
                <p className="text-sm text-muted">{user.email}</p>
              </div>
            </div>
            <div className="mt-6 border-t border-charcoal/10 pt-6">
              <ProfileForm name={user.name} biography={user.biography ?? ""} />
            </div>
          </Card>

          {!hasOpenOrder && (
            <Card className="bg-charcoal text-cream">
              <p className="font-display text-xl">Ready when you are</p>
              <p className="mt-2 text-sm text-cream/75">
                Book a personalised reading — upload a photograph, share a
                little about yourself, and we'll take it from there.
              </p>
              <ButtonLink href="/dashboard/book" className="mt-5 !bg-gold !text-charcoal hover:!bg-gold-soft">
                Book a reading
              </ButtonLink>
            </Card>
          )}
        </div>

        {/* Orders */}
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-charcoal">Order history</h2>
            {hasOpenOrder && (
              <ButtonLink href="/dashboard/book" variant="secondary" className="!px-5 !py-2">
                New booking
              </ButtonLink>
            )}
          </div>

          {user.orders.length === 0 ? (
            <Card className="mt-5 text-center">
              <p className="font-display text-xl text-charcoal">No orders yet</p>
              <p className="mt-2 text-sm text-muted">
                Your bookings and their progress will appear here.
              </p>
              <ButtonLink href="/dashboard/book" className="mt-5">Book your first reading</ButtonLink>
            </Card>
          ) : (
            <ul className="mt-5 space-y-4">
              {user.orders.map((order) => (
                <li key={order.id}>
                  <Card>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex gap-4">
                        {order.upload && (
                          <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-charcoal/10">
                            <Image
                              src={order.upload.url}
                              alt="Your uploaded photograph for this reading"
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-charcoal">{order.serviceName}</p>
                          <p className="mt-1 text-xs text-muted">
                            {formatDate(order.createdAt)} · {formatGBP(order.amountPence)} ·
                            ref {order.id.slice(-8)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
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
                    {order.onlineMeeting && (
                      <div className="mt-4 rounded-lg border border-gold/20 bg-beige/40 p-3 text-xs text-charcoal">
                        <p className="font-medium">Online meeting</p>
                        <p className="mt-1">Status: {order.onlineMeeting.status.toLowerCase()}</p>
                        {order.onlineMeeting.proposedAt && (
                          <p className="mt-1">
                            Proposed time: {formatMeetingDateTime(order.onlineMeeting.proposedAt)}
                          </p>
                        )}
                        {order.onlineMeeting.status === "PROPOSED" && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <form action={acceptMeetingProposalAction}>
                              <input type="hidden" name="orderId" value={order.id} />
                              <button
                                type="submit"
                                className="rounded-full border border-emerald-600 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                              >
                                Accept proposed time
                              </button>
                            </form>
                            <form action={declineMeetingProposalAction}>
                              <input type="hidden" name="orderId" value={order.id} />
                              <button
                                type="submit"
                                className="rounded-full border border-rose-600 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                              >
                                Decline proposed time
                              </button>
                            </form>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
