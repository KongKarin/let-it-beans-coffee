"use client";

import { useState } from "react";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import Image from "next/image";

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: Date;
  slipUrl: string | null;
  user: { name: string | null; email: string | null };
};

export default function OrdersDataTable({
  initialOrders,
  locale,
  currentPage,
  totalPages,
  currentStatus,
}: {
  initialOrders: Order[];
  locale: string;
  currentPage: number;
  totalPages: number;
  currentStatus: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState("");

  const tabs = [
    { label: "All Orders", value: "all" },
    { label: "Pending Verification", value: "pending_verification" },
    { label: "To Ship", value: "confirmed" },
    { label: "Shipped", value: "shipped" },
    { label: "Cancelled", value: "cancelled" },
  ];

  const handleTabClick = (status: string) => {
    router.push(`${pathname}?status=${status}&page=1`);
  };

  const handlePageChange = (page: number) => {
    router.push(`${pathname}?status=${currentStatus}&page=${page}`);
  };

  const handleAction = async (orderId: string, action: "confirm" | "reject" | "ship", code?: string) => {
    setLoadingId(orderId);

    // Determine target status for optimistic UI
    let targetStatus = "cancelled";
    if (action === "confirm") targetStatus = "confirmed";
    if (action === "ship") targetStatus = "shipped";

    const originalOrders = [...orders];

    // Optimistic update - immediately remove from current view if not 'all' tab, or just update status
    setOrders((prev) =>
      prev.map(o => o.id === orderId ? { ...o, status: targetStatus } : o)
    );

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, trackingCode: code }),
      });

      if (!res.ok) {
        throw new Error("Failed to update order status");
      }
    } catch (error) {
      console.error(error);
      alert("Error updating order status. Please try again.");
      setOrders(originalOrders);
    } finally {
      setLoadingId(null);
    }
  };

  // If we optimistically update, we might still see it in the list until refresh. 
  // Let's filter out items that no longer belong in the current tab.
  const displayOrders = currentStatus === "all"
    ? orders
    : orders.filter(o => o.status === currentStatus);

  return (
    <div className="card overflow-hidden bg-white">

      {/* Tabs and Actions */}
      <div className="border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 bg-slate-50/50">
        <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => handleTabClick(tab.value)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${currentStatus === tab.value
                  ? "border-[var(--color-terracotta)] text-[var(--color-terracotta)] font-bold"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}
              `}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="py-2 sm:py-0 flex items-center">
          <a
            href={`/api/admin/orders/export?status=${currentStatus}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-gray-200 text-slate-700 hover:bg-slate-50 hover:text-[var(--color-terracotta)] hover:border-[var(--color-terracotta)] transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </a>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead style={{ backgroundColor: "var(--color-sand)" }}>
            <tr>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Order ID</th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Date</th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Customer</th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Total</th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Status</th>
              <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Payment Slip</th>
              <th scope="col" className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {displayOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                  No orders found for this view.
                </td>
              </tr>
            ) : (
              displayOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold" style={{ color: "var(--color-ink)" }}>
                    <Link href={`/admin/orders/${order.id}`} className="hover:underline transition-colors" style={{ color: "var(--color-terracotta)" }}>
                      #{order.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: "var(--color-muted)" }}>
                    {new Date(order.createdAt).toLocaleDateString(locale, {
                      day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold gap-2" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
                    {order.user.name || order.user.email || "Unknown"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-semibold" style={{ color: "var(--color-ink)" }}>
                    ฿{order.totalAmount.toFixed(0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`
                      ${order.status === 'pending_verification' ? 'status-pending' : ''}
                      ${order.status === 'confirmed' ? 'status-confirmed' : ''}
                      ${order.status === 'shipped' ? 'status-shipped' : ''}
                      ${order.status === 'cancelled' ? 'status-cancelled' : ''}
                    `}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {order.slipUrl ? (
                      <a href={order.slipUrl} target="_blank" rel="noopener noreferrer" className="inline-block relative w-12 h-16 rounded overflow-hidden border border-gray-200 hover:opacity-80 transition-opacity">
                        <Image src={order.slipUrl} alt="Slip" fill className="object-cover" />
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      {order.status === "pending_verification" && (
                        <button
                          onClick={() => handleAction(order.id, "confirm")}
                          disabled={loadingId === order.id}
                          className="px-3 py-1.5 rounded text-xs font-bold text-white transition-opacity disabled:opacity-50"
                          style={{ backgroundColor: "var(--color-espresso)" }}
                        >
                          {loadingId === order.id ? "..." : "Confirm"}
                        </button>
                      )}
                      {order.status === "confirmed" && (
                        <button
                          onClick={() => {
                            setTrackingCode("");
                            setShippingOrderId(order.id);
                          }}
                          disabled={loadingId === order.id}
                          className="px-3 py-1.5 rounded text-xs font-bold transition-opacity disabled:opacity-50 text-white"
                          style={{ backgroundColor: "var(--color-terracotta)" }}
                        >
                          {loadingId === order.id ? "..." : "Ship"}
                        </button>
                      )}
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                        style={{ backgroundColor: "var(--color-sand)", color: "var(--color-ink)" }}
                      >
                        View Details
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages >= 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button onClick={() => handlePageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              Previous
            </button>
            <button onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Page <span className="font-bold">{currentPage}</span> of <span className="font-bold">{totalPages}</span>
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`relative inline-flex rounded-md items-center px-4 py-2 border text-sm font-medium transition-colors ${currentPage === pageNum
                        ? "z-10 bg-[var(--color-terracotta)] border-[var(--color-terracotta)] text-white font-bold"
                        : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Tracking Code Modal */}
      {shippingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold" style={{ color: "var(--color-ink)", fontFamily: "var(--font-heading)" }}>
                Ship Order #{shippingOrderId.slice(0, 8)}
              </h3>
              <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
                Please enter the tracking code for this shipment.
              </p>
            </div>

            <div className="p-6">
              <label htmlFor="trackingCode" className="block text-sm font-medium mb-2" style={{ color: "var(--color-ink)" }}>
                Tracking Code
              </label>
              <input
                id="trackingCode"
                type="text"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                placeholder="e.g. TH1234567890"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-shadow"
                style={{
                  borderColor: "var(--color-sand)",
                  color: "var(--color-ink)"
                }}
                onFocus={(e) => e.target.style.borderColor = "var(--color-terracotta)"}
                onBlur={(e) => e.target.style.borderColor = "var(--color-sand)"}
                autoFocus
              />
            </div>

            <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3 border-t border-gray-100">
              <button
                onClick={() => setShippingOrderId(null)}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                style={{ color: "var(--color-ink)" }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!trackingCode.trim()) {
                    alert("Please enter a tracking code.");
                    return;
                  }
                  handleAction(shippingOrderId, "ship", trackingCode);
                  setShippingOrderId(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors"
                style={{ backgroundColor: "var(--color-terracotta)" }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
