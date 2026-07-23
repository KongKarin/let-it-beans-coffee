"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";

const FeedbackAlert = ({ feedback }: { feedback: { type: 'success' | 'error'; message: string } }) => {
  const isSuccess = feedback.type === 'success';
  return (
    <div className={`mt-4 rounded-md p-4 ${isSuccess ? 'bg-green-50' : 'bg-red-50'}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          {isSuccess ? (
            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
            </svg>
          )}
        </div>
        <div className="ml-3">
          <p className={`text-sm font-medium ${isSuccess ? 'text-green-800' : 'text-red-800'}`}>
            {feedback.message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default function AdminOrderActions({
  orderId,
  orderStatus,
  initialTrackingCode = "",
  confirmLabel,
  rejectLabel,
}: {
  orderId: string;
  orderStatus: string;
  initialTrackingCode?: string | null;
  confirmLabel: string;
  rejectLabel: string;
}) {
  const [loading, setLoading] = useState(false);
  const [trackingCode, setTrackingCode] = useState(initialTrackingCode || "");
  const [isEditing, setIsEditing] = useState(!initialTrackingCode);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const router = useRouter();
  const t = useTranslations("Admin.OrderDetail");

  const handleAction = async (action: "confirm" | "reject" | "ship") => {
    if (loading) return;

    if (action === "ship" && !trackingCode.trim()) {
      return;
    }

    setFeedback(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action, trackingCode: action === "ship" ? trackingCode.trim() : undefined }),
      });

      if (res.ok) {
        if (action === "ship") setIsEditing(false);
        setFeedback({ type: 'success', message: 'Order status updated successfully' });
        router.refresh();
      } else {
        const data = await res.json();
        const errorMsg = data.error || "Update failed";
        setFeedback({ type: 'error', message: errorMsg });
        console.error(errorMsg);
      }
    } catch (error) {
      setFeedback({ type: 'error', message: 'Something went wrong' });
      console.error(error);
    } finally {
      setLoading(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  if (orderStatus === "pending_verification") {
    return (
      <>
        {feedback && <FeedbackAlert feedback={feedback} />}
        <div className="mt-6 flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-4">
          <button
            onClick={() => handleAction("confirm")}
            disabled={loading}
            className="flex-1 bg-green-600 border border-transparent rounded-lg shadow-sm py-2 px-4 text-sm font-semibold text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
          <button
            onClick={() => handleAction("reject")}
            disabled={loading}
            className="flex-1 bg-red-100 border border-transparent rounded-lg shadow-sm py-2 px-4 text-sm font-semibold text-red-700 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 transition-colors"
          >
            {loading ? "Processing..." : rejectLabel}
          </button>
        </div>
      </>
    );
  }

  if (orderStatus === "confirmed" || orderStatus === "shipped") {
    const isShipped = orderStatus === "shipped";
    const disabled = !trackingCode.trim() || trackingCode.trim() === initialTrackingCode || loading;

    return (
      <>
        {feedback && <FeedbackAlert feedback={feedback} />}
        <div className="mt-6 p-4 border border-slate-100 bg-slate-50/50 rounded-xl space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            {t("trackingCodeLabel")}
          </label>
          <input
            required
            type="text"
            placeholder="e.g. TH0123456789"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
            disabled={!isEditing || loading}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm bg-white font-mono font-medium focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all disabled:opacity-55"
          />
        </div>
        
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            disabled={loading}
            className="w-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg shadow-sm py-2.5 px-4 text-sm font-semibold transition-colors text-center flex items-center justify-center"
          >
            {t("editTrackingCode")}
          </button>
        ) : (
          <button
            onClick={() => handleAction("ship")}
            disabled={disabled}
            className="w-full btn-primary text-center flex items-center justify-center"
          >
            {loading ? t("processing") : isShipped ? t("updateTrackingCode") : t("shipOrder")}
          </button>
        )}
      </div>
      </>
    );
  }

  return null;
}
