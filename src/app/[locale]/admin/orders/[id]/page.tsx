import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import prisma, { prismaRaw } from "@/lib/prisma";
import { notFound } from "next/navigation";
import AdminOrderActions from "@/components/admin/AdminOrderActions";
import { setRequestLocale } from 'next-intl/server';
import Image from "next/image";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Admin.OrderDetail");

  const order = await prismaRaw.order.findUnique({
    where: { id },
    include: {
      user: true,
      items: {
        include: {
          variant: {
            include: {
              product: true,
            },
          },
        },
      },
      statusHistory: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!order) {
    notFound();
  }

  // Get status badge translation
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending_verification":
        return t("statusPending");
      case "confirmed":
        return t("statusConfirmed");
      case "cancelled":
        return t("statusCancelled");
      default:
        return status;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/admin/orders"
        className="inline-flex items-center text-sm font-semibold text-[var(--color-terracotta)] hover:opacity-80 transition-opacity mb-4"
      >
        &larr; {t("backToOrders")}
      </Link>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t("title")} #{order.id.slice(0, 8)}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {order.user.name || order.user.email} &bull;{" "}
            {new Date(order.createdAt).toLocaleString(locale)}
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${order.status === "pending_verification"
                ? "bg-yellow-100 text-yellow-800"
                : order.status === "confirmed"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
          >
            {getStatusLabel(order.status)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details & History */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-slate-900 mb-4">
              {t("orderSummary")}
            </h2>
            <ul role="list" className="divide-y divide-slate-200">
              {order.items.map((item: any) => (
                <li key={item.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="ml-3">
                      <p className="text-sm font-medium text-slate-900">
                        {locale === "th" ? item.variant.product.name_th : item.variant.product.name_en} ({item.variant.size})
                      </p>
                      <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    ฿{(item.priceAtTime * item.quantity).toFixed(2)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-6 border-t border-slate-200 flex justify-between">
              <p className="text-base font-bold text-slate-900">Total</p>
              <p className="text-base font-bold text-slate-900">
                ฿{order.totalAmount.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-slate-900 mb-4">
              {t("shippingAddress")}
            </h2>
            <div className="text-sm text-slate-700 space-y-2 leading-relaxed font-medium">
              {order.recipientName && (
                <p className="font-bold text-slate-900 text-base mb-1">{order.recipientName}</p>
              )}
              {order.street && <p>{order.street}</p>}
              {(order.city || order.state) && (
                <p>
                  {order.city}
                  {order.city && order.state ? ", " : ""}
                  {order.state}
                </p>
              )}
              {(order.country || order.zip) && (
                <p>
                  {order.country} {order.zip}
                </p>
              )}
              {order.phone && (
                <p className="mt-4 text-xs font-semibold text-slate-500">
                  {t("phone")}: {order.phone}
                </p>
              )}
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-slate-900 mb-4">
              {t("statusHistory")}
            </h2>
            <div className="flow-root">
              <ul role="list" className="-mb-8">
                {order.statusHistory.map((history: any, eventIdx: number) => (
                  <li key={history.id}>
                    <div className="relative pb-8">
                      {eventIdx !== order.statusHistory.length - 1 ? (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                          aria-hidden="true"
                        />
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center ring-8 ring-white">
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                          <div>
                            <p className="text-sm text-slate-500">
                              {getStatusLabel(history.status)}{" "}
                              {history.notes && (
                                <span className="font-medium text-slate-900">
                                  - {history.notes}
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="whitespace-nowrap text-right text-sm text-slate-500">
                            <time dateTime={history.createdAt.toISOString()}>
                              {new Date(history.createdAt).toLocaleString(locale)}
                            </time>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Slip & Actions */}
        <div className="space-y-8">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-slate-900 mb-4">
              {t("paymentSlip")}
            </h2>
            {order.slipUrl ? (
              <a
                href={order.slipUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block group relative aspect-[3/4] bg-slate-50 rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow transition-shadow"
              >
                <Image
                  src={order.slipUrl}
                  alt="Payment Slip"
                  fill
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  sizes="350px"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="text-white text-xs font-medium bg-black/60 px-3 py-1.5 rounded-full">
                    {t("viewFullSlip")}
                  </span>
                </div>
              </a>
            ) : (
              <div className="aspect-w-3 aspect-h-4 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 text-sm">
                No slip uploaded
              </div>
            )}

            {(order.status === "pending_verification" ||
              order.status === "confirmed" ||
              order.status === "shipped") && (
                <AdminOrderActions
                  orderId={order.id}
                  orderStatus={order.status}
                  initialTrackingCode={order.trackingCode}
                  confirmLabel={t("confirmPayment")}
                  rejectLabel={t("rejectPayment")}
                />
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
