"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useSession } from "next-auth/react";
import { useRouter, Link } from "@/i18n/routing";
import { useCartStore } from "@/store/cartStore";
import { calculateTotal } from "@/lib/cart";
import { generatePromptPayPayload } from "@/lib/promptpay";
import { QRCodeSVG } from "qrcode.react";
import Image from "next/image";

interface AddressFields {
  recipientName: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zip: string;
  phone: string;
}

export default function CheckoutPage() {
  const t = useTranslations("Checkout");
  const tProducts = useTranslations("Products");
  const locale = useLocale();
  const { status } = useSession();
  const router = useRouter();
  const { items, loading, fetchCart, clearCart } = useCartStore();

  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const [address, setAddress] = useState<AddressFields>({
    recipientName: "", street: "", city: "", state: "", country: "Thailand", zip: "", phone: "",
  });
  const [useProfile, setUseProfile] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    else if (status === "authenticated") fetchCart();
  }, [status, fetchCart, router]);

  useEffect(() => {
    if (!loading && status === "authenticated" && items.length === 0 && !isSuccess) {
      router.push("/cart");
    }
  }, [items.length, loading, status, router, isSuccess]);

  // Auto-fill from profile when toggle checked
  useEffect(() => {
    if (!useProfile) return;
    fetch("/api/profile")
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) {
          setAddress({
            recipientName: data.recipientName || data.name || "",
            street: data.street || "",
            city: data.city || "",
            state: data.state || "",
            country: data.country || "Thailand",
            zip: data.zip || "",
            phone: data.phone || "",
          });
        }
      })
      .catch(() => { });
  }, [useProfile]);

  if (status === "loading" || loading || status === "unauthenticated") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 flex justify-center">
        <img
          src="/letitbeans-logo.svg"
          alt="Loading..."
          className="w-16 h-16 object-contain animate-pulse"
        />
      </div>
    );
  }

  if (!loading && status === "authenticated" && items.length === 0) return null;

  const itemsWithPrice = items.map(item => ({
    price: item.variant?.price ?? 0,
    quantity: item.quantity,
  }));
  const total = calculateTotal(itemsWithPrice);
  const promptPayId = process.env.NEXT_PUBLIC_PROMPTPAY_ID || "";
  const qrPayload = generatePromptPayPayload(promptPayId, total);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipFile) { setError(t("uploadError")); return; }

    setIsSubmitting(true);
    setError("");

    const formData = new FormData();
    formData.append("slip", slipFile);
    formData.append("recipientName", address.recipientName);
    formData.append("street", address.street);
    formData.append("city", address.city);
    formData.append("state", address.state);
    formData.append("country", address.country);
    formData.append("zip", address.zip);
    formData.append("phone", address.phone);

    try {
      const res = await fetch("/api/checkout", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({})); // fallback if not JSON

      if (!res.ok) {
        throw new Error(data.message || "Checkout failed");
      }

      setIsSuccess(true);
      useCartStore.setState({ items: [] });
      router.push("/checkout/success");
    } catch (err: any) {
      setError(err.message || t("serverError"));
      setIsSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 14px",
    border: "1.5px solid var(--color-sand)",
    borderRadius: "10px",
    fontSize: "14px",
    fontFamily: "var(--font-body)",
    color: "var(--color-ink)",
    backgroundColor: "#fff",
    outline: "none",
    transition: "border-color 0.15s",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "13px",
    fontWeight: 500,
    color: "var(--color-ink)",
    marginBottom: "6px",
    fontFamily: "var(--font-body)",
  };

  return (
    <div
      style={{ backgroundColor: "var(--color-cream)" }}
      className="min-h-screen py-12 md:py-20"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/cart"
            className="text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
              <path d="m15 18-6-6 6-6" />
            </svg>
            {locale === "th" ? "กลับไปหน้าตะกร้า" : "Back to Cart"}
          </Link>
        </div>

        <h1
          className="text-3xl font-bold mb-10"
          style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
        >
          {t("title")}
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col lg:flex-row gap-8">

            {/* ── LEFT: Cart Recap + Delivery ───────────────── */}
            <div className="w-full lg:w-1/2 flex flex-col gap-6">

              {/* Cart Visual Recap */}
              <div className="card p-6">
                <h2
                  className="text-lg font-bold mb-5"
                  style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
                >
                  {t("orderSummary")}
                </h2>
                <div className="space-y-4">
                  {items.map(item => (
                    <div key={item.id} className="flex items-center gap-4">
                      {item.variant?.product?.imageUrl && (
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0"
                          style={{ border: "1px solid var(--color-sand)" }}>
                          <Image
                            src={item.variant.product.imageUrl}
                            alt={locale === 'th' ? item.variant.product.name_th : item.variant.product.name_en}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-semibold truncate text-sm"
                          style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
                        >
                          {locale === 'th' ? item.variant?.product?.name_th : item.variant?.product?.name_en}
                        </p>
                        <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                          {item.variant?.size} · x {item.quantity}
                        </p>
                      </div>
                      <span
                        className="font-mono text-sm font-medium flex-shrink-0"
                        style={{ color: "var(--color-ink)", fontFamily: "var(--font-mono)" }}
                      >
                        {tProducts("pricePrefix")}{((item.variant?.price || 0) * item.quantity).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
                <div
                  className="flex justify-between items-center mt-6 pt-5"
                  style={{ borderTop: "1px solid var(--color-sand)" }}
                >
                  <span className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                    {t("total")}
                  </span>
                  <span
                    className="text-xl font-bold font-mono"
                    style={{ color: "var(--color-ink)", fontFamily: "var(--font-mono)" }}
                  >
                    {tProducts("pricePrefix")}{total}
                  </span>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="card p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2
                    className="text-lg font-bold"
                    style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
                  >
                    {t("deliveryAddress")}
                  </h2>
                  <label className="flex items-center gap-2 cursor-pointer text-sm" style={{ color: "var(--color-muted)" }}>
                    <input
                      type="checkbox"
                      id="use-profile-address"
                      checked={useProfile}
                      onChange={e => setUseProfile(e.target.checked)}
                      style={{ accentColor: "var(--color-terracotta)" }}
                    />
                    {t("useProfileAddress")}
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {([
                    { key: "recipientName", colSpan: 2 },
                    { key: "street", colSpan: 2 },
                    { key: "city", colSpan: 1 },
                    { key: "state", colSpan: 1 },
                    { key: "country", colSpan: 1 },
                    { key: "zip", colSpan: 1 },
                    { key: "phone", colSpan: 2 },
                  ] as const).map(({ key, colSpan }) => (
                    <div
                      key={key}
                      className={colSpan === 2 ? "sm:col-span-2" : ""}
                    >
                      <label htmlFor={`field-${key}`} style={labelStyle}>
                        {t(key)}
                      </label>
                      <input
                        id={`field-${key}`}
                        type={key === "phone" ? "tel" : "text"}
                        value={address[key] || ""}
                        onChange={e => setAddress(prev => ({ ...prev, [key]: e.target.value }))}
                        style={inputStyle}
                        required
                        onFocus={e => (e.target.style.borderColor = "var(--color-terracotta)")}
                        onBlur={e => (e.target.style.borderColor = "var(--color-sand)")}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT: Payment ────────────────────────────── */}
            <div className="w-full lg:w-1/2">
              <div
                className="card p-6 md:p-8"
                style={{ backgroundColor: "var(--color-sand)" }}
              >
                <h2
                  className="text-lg font-bold mb-6"
                  style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
                >
                  {t("paymentDetails")}
                </h2>

                <div className="flex flex-col items-center mb-8">
                  <div
                    className="bg-white p-4 rounded-xl mb-4 inline-block"
                    style={{ border: "1px solid var(--color-sand)", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
                  >
                    <QRCodeSVG value={qrPayload} size={200} />
                  </div>
                  <p className="text-sm text-center" style={{ color: "var(--color-muted)" }}>
                    {t("scanToPay")}
                  </p>
                </div>

                <div className="mb-6">
                  <span
                    className="block text-sm font-medium mb-2"
                    style={{ color: "var(--color-ink)", fontFamily: "var(--font-body)" }}
                  >
                    {t("uploadSlip")}
                  </span>

                  <input
                    id="slip-upload"
                    type="file"
                    accept="image/*"
                    onChange={e => {
                      if (e.target.files?.[0]) {
                        setSlipFile(e.target.files[0]);
                        setError("");
                      }
                    }}
                    className="hidden"
                  />
                  <label
                    htmlFor="slip-upload"
                    className="btn-primary w-full justify-center py-3.5 text-center"
                    style={{
                      backgroundColor: slipFile ? "var(--color-ink)" : "",
                      color: "#fff"
                    }}
                  >
                    {slipFile ? slipFile.name : t("uploadSlip")}
                  </label>
                  {error && (
                    <p
                      role="alert"
                      aria-live="polite"
                      className="text-red-500 text-sm mt-2"
                    >
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !slipFile}
                  className="btn-primary w-full justify-center py-3.5"
                  style={{
                    opacity: isSubmitting || !slipFile ? 0.5 : 1,
                    cursor: isSubmitting || !slipFile ? "not-allowed" : "pointer",
                  }}
                >
                  {isSubmitting ? t("submitting") : t("submitOrder")}
                </button>
              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
}
