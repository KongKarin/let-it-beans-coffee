import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { setRequestLocale } from 'next-intl/server';

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  setRequestLocale(locale);

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect({ href: "/login", locale });
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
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

  // Verify order exists and belongs to the authenticated user
  if (!order || order.userId !== session?.user?.id) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "Dashboard" });
  const tProducts = await getTranslations({ locale, namespace: "Products" });

  const date = new Date(order.createdAt);
  const formattedDate = date.toLocaleDateString(locale === "th" ? "th-TH" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending_verification":
        return "status-pending";
      case "confirmed":
        return "status-confirmed";
      case "shipped":
        return "status-shipped";
      case "cancelled":
        return "status-cancelled";
      default:
        return "status-pending";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending_verification":
        return t("statusPending");
      case "confirmed":
        return t("statusConfirmed");
      case "shipped":
        return t("statusShipped");
      case "cancelled":
        return t("statusCancelled");
      default:
        return status;
    }
  };

  // Status progression checkpoints
  const statusSteps = [
    { key: "pending_verification", label: t("statusPending") },
    { key: "confirmed", label: t("statusConfirmed") },
    { key: "shipped", label: t("statusShipped") },
  ];

  const currentStatusIdx = statusSteps.findIndex(step => step.key === order.status);

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-sm font-semibold hover:opacity-85 transition-opacity flex items-center gap-1.5"
            style={{ color: "var(--color-terracotta)" }}
          >
            ← {t("backToDashboard")}
          </Link>
        </div>

        {/* Header Summary */}
        <div className="card p-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400 font-mono mb-1">
              {t("orderId")}: {order.id.slice(0, 8).toUpperCase()}
            </p>
            <h1
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
            >
              {t("orderDetails")}
            </h1>
            <p className="text-sm text-slate-500 mt-1">{formattedDate}</p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`${getStatusColor(order.status)}`}
            >
              {getStatusLabel(order.status)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Details (Summary, Timeline) */}
          <div className="lg:col-span-2 space-y-8">

            {/* Status Progress Timeline */}
            {order.status !== "cancelled" && (
              <div className="card p-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">
                  {t("deliveryTimeline")}
                </h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative">
                  {statusSteps.map((step, idx) => {
                    const isCompleted = idx <= currentStatusIdx;
                    const isActive = step.key === order.status;

                    return (
                      <div key={step.key} className="flex sm:flex-col items-center gap-3 sm:gap-2 flex-1 w-full relative z-10">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center border font-bold text-sm transition-all ${isActive
                              ? "bg-slate-900 text-white border-slate-900 ring-4 ring-slate-100"
                              : isCompleted
                                ? "bg-slate-800 text-white border-slate-800"
                                : "bg-white text-slate-300 border-slate-200"
                            }`}
                        >
                          {idx + 1}
                        </div>
                        <span
                          className={`text-xs font-semibold ${isActive
                              ? "text-slate-900 font-bold"
                              : isCompleted
                                ? "text-slate-700"
                                : "text-slate-300"
                            }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                  {/* Background connecting line */}
                  <div className="hidden sm:block absolute top-4 left-0 right-0 h-0.5 bg-slate-200 -z-0" />
                </div>
              </div>
            )}

            {/* Order Items */}
            <div className="card p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">
                {t("orderSummary")}
              </h3>
              <div className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 flex items-center gap-4">
                    {item.variant.product.imageUrl && (
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 bg-slate-50">
                        <Image
                          src={item.variant.product.imageUrl}
                          alt={locale === "th" ? item.variant.product.name_th : item.variant.product.name_en}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                    )}
                    <div className="flex-grow min-w-0">
                      <p
                        className="font-bold text-sm truncate"
                        style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
                      >
                        {locale === "th" ? item.variant.product.name_th : item.variant.product.name_en}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.variant.size}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        ฿{item.priceAtTime.toLocaleString()} × {item.quantity}
                      </p>
                    </div>
                    <span
                      className="font-mono text-sm font-bold flex-shrink-0"
                      style={{ color: "var(--color-terracotta)" }}
                    >
                      ฿{(item.priceAtTime * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 mt-6 pt-5 flex justify-between items-center">
                <span className="font-bold text-slate-900">{t("total")}</span>
                <span
                  className="text-xl font-bold font-mono"
                  style={{ color: "var(--color-terracotta)" }}
                >
                  ฿{order.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Shipping Address (Moved from sidebar) */}
            <div className="card p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">
                {t("shippingAddress")}
              </h3>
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
          </div>

          {/* Sidebar (Shipping Info, Slip) */}
          <div className="space-y-8">

            {/* Tracking Code */}
            {order.status === "shipped" && order.trackingCode && (
              <div className="card p-6" style={{ border: "2px solid var(--color-terracotta)" }}>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {t("trackingCode")}
                </h3>
                <div className="flex items-center justify-between gap-3 bg-red-50/50 border border-red-100 rounded-xl p-3">
                  <span className="font-mono font-bold text-red-700 text-sm select-all">
                    {order.trackingCode}
                  </span>
                  <span className="text-[10px] bg-red-100 text-red-800 font-bold px-2 py-1 rounded uppercase">
                    {t("shippedLabel")}
                  </span>
                </div>
              </div>
            )}



            {/* Payment Slip Preview */}
            {order.slipUrl && (
              <div className="card p-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">
                  {t("paymentSlip")}
                </h3>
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
                    sizes="250px"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-white text-xs font-medium bg-black/60 px-3 py-1.5 rounded-full">
                      {t("viewFullSlip")}
                    </span>
                  </div>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
