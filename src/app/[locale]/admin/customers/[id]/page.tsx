"use client";

import { useEffect, useState, use } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import Image from "next/image";

interface OrderItem {
  id: string;
  quantity: number;
  priceAtTime: number;
  product: {
    id: string;
    name_en: string;
    name_th: string;
    imageUrl: string;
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

interface CustomerDetail {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  createdAt: string;
  street: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zip: string | null;
  orders: Order[];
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

export default function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = use(params);
  const t = useTranslations("AdminCRM");
  const tDetail = useTranslations("Admin.OrderDetail");
  const tProducts = useTranslations("Products");
  const router = useRouter();

  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const fetchCustomer = () => {
    fetch(`/api/admin/customers/${id}`)
      .then(r => {
        if (!r.ok) throw new Error("Failed to load customer");
        return r.json();
      })
      .then((data: CustomerDetail) => {
        setCustomer(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const handleUpdateStatus = async (orderId: string, action: "confirm" | "reject") => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Failed to update order status");
      fetchCustomer(); // Refresh list
    } catch (err: any) {
      alert(err.message || "Failed to update order");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading) {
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

  if (error || !customer) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-red-500 mb-4">{error || "Customer not found"}</p>
        <Link href="/admin/customers">
          <button className="btn-ghost">Back to Customers</button>
        </Link>
      </div>
    );
  }

  const dateJoined = new Date(customer.createdAt).toLocaleDateString(locale, {
    day: "2-digit", month: "short", year: "numeric",
  });

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin/customers"
            className="inline-flex items-center text-sm font-semibold text-[var(--color-terracotta)] hover:opacity-80 transition-opacity mb-4"
          >
            ← Back to Customers
          </Link>
          <h1
            className="text-3xl font-bold"
            style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
          >
            Customer Account details
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* ── Customer Profile Card (Left) ─────────────────── */}
          <div className="md:col-span-1 flex flex-col gap-6">
            <div className="card p-6 flex flex-col items-center text-center">
              <div
                className="relative w-20 h-20 rounded-full overflow-hidden flex items-center justify-center mb-4"
                style={{ backgroundColor: "var(--color-sand)" }}
              >
                {customer.avatarUrl ? (
                  <Image
                    src={customer.avatarUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                ) : (
                  <span className="text-4xl select-none">👤</span>
                )}
              </div>
              <h2
                className="font-bold text-lg"
                style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
              >
                {customer.name || "Unnamed Customer"}
              </h2>
              <p className="text-xs font-mono mb-4" style={{ color: "var(--color-muted)" }}>
                ID: {customer.id.slice(0, 8)}…
              </p>

              <div className="w-full space-y-3 text-left pt-4" style={{ borderTop: "1px solid var(--color-sand)" }}>
                <div>
                  <span className="text-xs uppercase font-semibold" style={{ color: "var(--color-muted)" }}>Email</span>
                  <p className="text-sm font-medium truncate" style={{ color: "var(--color-ink)" }}>{customer.email}</p>
                </div>
                <div>
                  <span className="text-xs uppercase font-semibold" style={{ color: "var(--color-muted)" }}>Phone</span>
                  <p className="text-sm font-medium font-mono" style={{ color: "var(--color-ink)" }}>{customer.phone || "—"}</p>
                </div>
                <div>
                  <span className="text-xs uppercase font-semibold" style={{ color: "var(--color-muted)" }}>Joined</span>
                  <p className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>{dateJoined}</p>
                </div>
              </div>
            </div>

            {/* Address Details Card */}
            <div className="card p-6">
              <h3 className="font-bold text-sm uppercase tracking-wider mb-3" style={{ fontFamily: "var(--font-heading)", color: "var(--color-muted)" }}>
                Default Address
              </h3>
              {customer.street ? (
                <div className="text-sm space-y-1" style={{ color: "var(--color-ink)" }}>
                  <p>{customer.street}</p>
                  <p>{customer.city}, {customer.state}</p>
                  <p>{customer.country} {customer.zip}</p>
                </div>
              ) : (
                <p className="text-sm italic" style={{ color: "var(--color-muted)" }}>
                  No default address set.
                </p>
              )}
            </div>
          </div>

          {/* ── Customer Orders list (Right) ───────────────── */}
          <div className="md:col-span-2 flex flex-col gap-6">
            <div className="card p-6">
              <h3
                className="text-lg font-bold mb-5"
                style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
              >
                Order History ({customer.orders.length})
              </h3>

              {customer.orders.length === 0 ? (
                <p className="text-sm italic text-center py-6" style={{ color: "var(--color-muted)" }}>
                  This customer has not placed any orders yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {customer.orders.map((order: any) => {
                    const isExpanded = expandedOrderId === order.id;
                    const date = new Date(order.createdAt).toLocaleDateString(locale, {
                      day: "2-digit", month: "short", year: "numeric",
                    });

                    return (
                      <div key={order.id} style={{ border: "1px solid var(--color-sand)", borderRadius: "12px" }} className="overflow-hidden bg-white">
                        <button
                          type="button"
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                          aria-expanded={isExpanded}
                          aria-controls={`order-details-${order.id}`}
                          className="w-full px-4 py-3 flex items-center justify-between text-left transition-colors hover:bg-slate-50/50"
                          style={{ background: "none", border: "none", cursor: "pointer" }}
                        >
                          <div>
                            <p className="text-xs font-mono" style={{ color: "var(--color-muted)" }}>
                              #{order.id.slice(0, 8)}
                            </p>
                            <p className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>{date}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-bold" style={{ color: "var(--color-terracotta)" }}>
                              {tProducts("pricePrefix")}{order.totalAmount.toFixed(0)}
                            </span>
                            <span className={`${statusColorMap[order.status] || "status-pending"}`}>
                              {tDetail(statusI18nMap[order.status] as Parameters<typeof tDetail>[0] || "statusPending")}
                            </span>
                            <span className="text-sm" style={{ color: "var(--color-muted)", transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}>
                              ▾
                            </span>
                          </div>
                        </button>

                        {isExpanded && (
                          <div id={`order-details-${order.id}`} className="px-4 pb-4 pt-2 border-t border-dashed" style={{ borderColor: "var(--color-sand)" }}>

                            {/* Items */}
                            <div className="space-y-2 mb-4">
                              {order.items.map((item: any) => (
                                <div key={item.id} className="flex justify-between items-center text-sm">
                                  <div className="min-w-0">
                                    <span style={{ color: "var(--color-ink)" }} className="font-medium truncate block">{item.product?.name_en}</span>
                                    <span style={{ color: "var(--color-muted)" }} className="text-xs">x {item.quantity}</span>
                                  </div>
                                  <span style={{ color: "var(--color-terracotta)", fontFamily: "var(--font-mono)" }}>
                                    {tProducts("pricePrefix")}{(item.priceAtTime * item.quantity).toFixed(0)}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Verification Slip */}
                            {order.slipUrl && (
                              <div className="mb-4 pt-3" style={{ borderTop: "1px dashed var(--color-sand)" }}>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs" style={{ color: "var(--color-muted)" }}>Payment Slip:</span>
                                  <a
                                    href={order.slipUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-semibold hover:underline"
                                    style={{ color: "var(--color-terracotta)" }}
                                  >
                                    Open Full Size ↗
                                  </a>
                                </div>
                                <div className="relative w-full h-48 rounded-lg overflow-hidden border" style={{ borderColor: "var(--color-sand)", backgroundColor: "#f9f9f9" }}>
                                  <Image
                                    src={order.slipUrl}
                                    alt="Payment Slip"
                                    fill
                                    className="object-contain"
                                    sizes="(max-width: 768px) 100vw, 400px"
                                  />
                                </div>
                              </div>
                            )}

                            {/* Status change actions for pending_verification */}
                            {order.status === "pending_verification" && (
                              <div className="flex gap-2 pt-2">
                                <button
                                  type="button"
                                  disabled={updatingOrderId === order.id}
                                  onClick={() => handleUpdateStatus(order.id, "confirm")}
                                  className="flex-1 text-center py-2 rounded-lg text-xs font-bold text-white transition-colors"
                                  style={{ backgroundColor: "var(--color-terracotta)" }}
                                >
                                  {updatingOrderId === order.id ? "Updating…" : tDetail("confirmPayment")}
                                </button>
                                <button
                                  type="button"
                                  disabled={updatingOrderId === order.id}
                                  onClick={() => handleUpdateStatus(order.id, "reject")}
                                  className="flex-1 text-center py-2 border rounded-lg text-xs font-bold transition-colors"
                                  style={{ borderColor: "var(--color-terracotta)", color: "var(--color-terracotta)" }}
                                >
                                  {updatingOrderId === order.id ? "Updating…" : tDetail("rejectPayment")}
                                </button>
                              </div>
                            )}

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
