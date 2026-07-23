"use client";

import { useTranslations, useLocale } from "next-intl";
import { Product, ProductVariant } from "@prisma/client";
import Image from "next/image";

interface CartItemRowProps {
  itemId: string;
  variant: ProductVariant & { product: Product };
  quantity: number;
  error?: { available: number; requested: number };
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

export default function CartItemRow({
  itemId,
  variant,
  quantity,
  error,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const t = useTranslations("Cart");
  const locale = useLocale();

  const name = locale === "th" ? variant.product.name_th : variant.product.name_en;
  const lineTotal = variant.price * quantity;

  return (
    <div className="flex flex-col py-6 border-b border-slate-200 gap-4 last:border-b-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center flex-1 min-w-0">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 bg-transparent rounded-xl overflow-hidden mr-4">
            <Image
              src={variant.product.imageUrl}
              alt={name}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col flex-1 min-w-0 pr-4">
            <p className="text-[var(--color-ink)] font-semibold truncate mb-1">{name}</p>
            <p className="text-xs font-mono text-[var(--color-terracotta)] mb-2 uppercase">{variant.size}</p>
            <p className="text-sm text-slate-500 font-medium">฿{variant.price.toLocaleString()}</p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-auto w-full">
          <div className="flex items-center gap-3 relative">
            <span className="text-xs font-bold text-[var(--color-espresso)] uppercase tracking-wider">Qty</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateQuantity(itemId, Math.max(1, quantity - 1))}
                className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-[var(--color-espresso)] hover:border-[var(--color-espresso)] bg-transparent transition-colors"
                aria-label="Decrease quantity"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
              <span className="w-8 text-center text-sm text-[var(--color-ink)] font-medium">{quantity}</span>
              <button
                onClick={() => onUpdateQuantity(itemId, quantity + 1)}
                disabled={quantity >= variant.inventory}
                className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-[var(--color-espresso)] hover:border-[var(--color-espresso)] bg-transparent transition-colors disabled:opacity-50 disabled:hover:border-transparent disabled:hover:text-slate-400 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
            </div>
            {quantity >= variant.inventory && (
              <div className="absolute -bottom-5 left-0 right-0 text-center">
                <span className="text-[10px] text-red-500 font-medium whitespace-nowrap">
                  {locale === "th" ? "จำนวนสินค้าสูงสุดแล้ว" : "Max quantity reached"}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <p className="w-24 text-right font-medium text-[var(--color-ink)]">
              ฿{lineTotal.toLocaleString()}
            </p>

            <button
              onClick={() => onRemove(itemId)}
              className="text-red-700 p-1.5 flex-shrink-0"
              aria-label={t("remove")}
              title={t("remove")}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 animate-in fade-in zoom-in-95 duration-200">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 flex-shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p>
            {locale === "th"
              ? `สินค้าในสต็อกมีเพียง ${error.available} ชิ้น กรุณาปรับลดจำนวน`
              : `Only ${error.available} item(s) left in stock. Please reduce the quantity.`}
          </p>
        </div>
      )}
    </div>
  );
}
