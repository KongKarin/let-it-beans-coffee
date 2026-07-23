"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useSession } from "next-auth/react";
import { useRouter } from "@/i18n/routing";
import Image from "next/image";
import { Link } from "@/i18n/routing";

interface OrderItem {
  id: string;
  quantity: number;
  priceAtTime: number;
  variant: {
    id: string;
    size: string;
    product: {
      id: string;
      name_en: string;
      name_th: string;
      imageUrl: string;
    };
  };
}

interface Order {
  id: string;
  totalAmount: number;
  status: string;
  slipUrl: string | null;
  createdAt: string;
  items: OrderItem[];
}

const statusColorMap: Record<string, string> = {
  pending_verification: "status-pending",
  confirmed: "status-confirmed",
  shipped: "status-shipped",
  cancelled: "status-cancelled",
};

const statusI18nMap: Record<string, string> = {
  pending_verification: "statusPending",
  confirmed: "statusConfirmed",
  shipped: "statusShipped",
  cancelled: "statusCancelled",
};

export default function DashboardPage() {
  const t = useTranslations("Dashboard");
  const tProducts = useTranslations("Products");
  const locale = useLocale();
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.push("/login");
  }, [authStatus, router]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    fetch("/api/orders")
      .then(r => r.json())
      .then((data: Order[]) => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [authStatus]);

  if (authStatus === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <img
          src="/letitbeans-logo.svg"
          alt="Loading..."
          className="w-16 h-16 object-contain animate-pulse"
        />
      </div>
    );
  }

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12 md:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* ── Dashboard Header ──────────────────────────── */}
        <div className="flex items-center gap-4 mb-10">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-xl overflow-hidden"
            style={{
              backgroundColor: "var(--color-sand)",
              color: "var(--color-terracotta)",
              outline: "2px solid var(--color-terracotta-light)",
              outlineOffset: "2px"
            }}
          >
            {session?.user?.image ? (
              <Image src={session.user.image} alt="Avatar" width={48} height={48} className="object-cover w-full h-full" />
            ) : (
              "☕"
            )}
          </div>
          <div>
            <h1
              className="text-2xl md:text-3xl font-bold"
              style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
            >
              {t("greeting", { name: session?.user?.name || "Coffee Lover" })}
            </h1>
            <Link
              href="/profile"
              className="text-sm"
              style={{ color: "var(--color-terracotta)", fontFamily: "var(--font-body)" }}
            >
              Edit Profile →
            </Link>
          </div>
        </div>

        {/* ── Orders Section ─────────────────────────────── */}
        <h2
          className="text-xl font-bold mb-6"
          style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
        >
          {t("ordersTitle")}
        </h2>

        {orders.length === 0 ? (
          <div className="card p-10 text-center">
            <p style={{ color: "var(--color-muted)", fontFamily: "var(--font-body)" }}>
              {t("noOrders")}
            </p>
            <Link href="/products">
              <button className="btn-primary mt-4 text-sm">Shop Now →</button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => {
              const isExpanded = expandedId === order.id;
              const date = new Date(order.createdAt);
              const formattedDate = date.toLocaleDateString("en-GB", {
                day: "2-digit", month: "short", year: "numeric",
              });

              return (
                <div key={order.id} className="card overflow-hidden">
                  {/* Order row */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(order.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`order-detail-${order.id}`}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left transition-colors hover:bg-white/60"
                    style={{ background: "none", border: "none", cursor: "pointer" }}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="min-w-0">
                        <p
                          className="text-xs truncate uppercase tracking-wider"
                          style={{ fontFamily: "var(--font-mono)", color: "var(--color-muted)" }}
                        >
                          {t("orderId")}: {order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className="text-sm" style={{ color: "var(--color-ink)" }}>
                          {formattedDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0">
                      <span
                        className="font-medium text-sm"
                        style={{ fontFamily: "var(--font-mono)", color: "var(--color-terracotta)" }}
                      >
                        {tProducts("pricePrefix")}{order.totalAmount.toFixed(0)}
                      </span>
                      <span
                        className={`${statusColorMap[order.status] || "status-pending"}`}
                      >
                        {t(statusI18nMap[order.status] as Parameters<typeof t>[0] || "statusPending")}
                      </span>
                      <span
                        className="text-sm transition-transform"
                        style={{
                          color: "var(--color-muted)",
                          transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        }}
                      >
                        ▾
                      </span>
                    </div>
                  </button>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div
                      id={`order-detail-${order.id}`}
                      className="px-5 pb-5"
                      style={{ borderTop: "1px solid var(--color-sand)" }}
                    >
                      <div className="pt-4 space-y-3">
                        {order.items.map(item => (
                          <div key={item.id} className="flex items-center gap-3">
                            {item.variant?.product?.imageUrl && (
                              <div
                                className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0"
                                style={{ border: "1px solid var(--color-sand)" }}
                              >
                                <Image
                                  src={item.variant.product.imageUrl}
                                  alt={locale === "th" ? item.variant.product.name_th : item.variant.product.name_en}
                                  fill
                                  className="object-cover"
                                  sizes="40px"
                                />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate" style={{ color: "var(--color-ink)" }}>
                                {locale === "th" ? item.variant?.product?.name_th : item.variant?.product?.name_en}
                              </p>
                              <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                                {item.variant?.size} · × {item.quantity}
                              </p>
                            </div>
                            <span
                              className="text-sm flex-shrink-0"
                              style={{ fontFamily: "var(--font-mono)", color: "var(--color-terracotta)" }}
                            >
                              {tProducts("pricePrefix")}{(item.priceAtTime * item.quantity).toFixed(0)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 pt-3 flex justify-end" style={{ borderTop: "1px dashed var(--color-sand)" }}>
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="text-xs font-semibold px-4 py-2 rounded-lg transition-colors bg-slate-900 text-white hover:bg-slate-800"
                        >
                          {tProducts("viewDetails")}
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
