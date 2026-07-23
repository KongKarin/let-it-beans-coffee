"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";

import { useSession } from "next-auth/react";

interface CartSummaryProps {
  total: number;
  onValidateError: (errors: any[]) => void;
}

export default function CartSummary({ total, onValidateError }: CartSummaryProps) {
  const t = useTranslations("Cart");
  const locale = useLocale();
  const router = useRouter();

  const { status } = useSession();
  const [isValidating, setIsValidating] = useState(false);

  const handleProceed = async () => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    setIsValidating(true);
    onValidateError([]);
    try {
      const res = await fetch("/api/cart/validate");
      const data = await res.json();

      if (res.ok && data.valid) {
        router.push("/checkout");
      } else if (data.errors) {
        onValidateError(data.errors);
      } else {
        throw new Error("Validation failed");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-6">
        <span className="text-lg font-bold text-[var(--color-ink)]">{t("total")}</span>
        <span className="text-xl font-bold text-[var(--color-ink)]">฿{total.toLocaleString()}</span>
      </div>

      <button
        onClick={handleProceed}
        disabled={isValidating}
        className="w-full btn-primary flex items-center justify-center"
      >
        {status === "unauthenticated" 
          ? (locale === "th" ? "เข้าสู่ระบบเพื่อชำระเงิน" : "Login to Checkout")
          : (isValidating ? (locale === "th" ? "กำลังตรวจสอบสต็อก..." : "Validating stock...") : t("proceedToCheckout"))}
      </button>
    </div>
  );
}
