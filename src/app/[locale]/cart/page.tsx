"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import CartItemRow from "@/components/cart/CartItemRow";
import CartSummary from "@/components/cart/CartSummary";
import { calculateTotal } from "@/lib/cart";
import { Link } from "@/i18n/routing";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const t = useTranslations("Cart");
  const { status } = useSession();
  const { items, loading, fetchCart, updateQuantity, removeItem } = useCartStore();
  const [validationErrors, setValidationErrors] = useState<any[]>([]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchCart();
    }
  }, [status, fetchCart]);

  const validItems = items.filter((item) => item.variant);
  
  const total = calculateTotal(
    validItems.map((item) => {
      return { price: item.variant.price, quantity: item.quantity };
    })
  );

  if (status === "unauthenticated") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-4">{t("title")}</h1>
        <p className="text-slate-600 mb-6">{t("loginRequired")}</p>
        <Link
          href="/login"
          className="inline-block btn-primary"
        >
          {t("signInLink")}
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 flex justify-center">
        <img
          src="/letitbeans-logo.svg"
          alt="Loading..."
          className="w-16 h-16 object-contain animate-pulse"
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <h1 className="text-3xl font-bold text-[var(--color-ink)] mb-8 tracking-tight">{t("title")}</h1>

      {validItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 mb-6">{t("empty")}</p>
          <Link
            href="/products"
            className="inline-block btn-primary"
          >
            {t("browseProducts")}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
          {validItems.map((item) => (
            <CartItemRow
              key={item.id}
              itemId={item.id}
              variant={item.variant}
              quantity={item.quantity}
              error={validationErrors.find((e) => e.itemId === item.id)}
              onUpdateQuantity={(id, q) => {
                updateQuantity(id, q);
                setValidationErrors((prev) => prev.filter((e) => e.itemId !== id));
              }}
              onRemove={removeItem}
            />
          ))}
          <CartSummary total={total} onValidateError={setValidationErrors} />
        </div>
      )}
    </div>
  );
}
