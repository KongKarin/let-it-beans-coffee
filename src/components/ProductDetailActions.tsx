"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useSession } from "next-auth/react";
import { useRouter } from "@/i18n/routing";
import { useCartStore } from "@/store/cartStore";
import { Product, ProductVariant } from "@prisma/client";
import QuantitySelector from "./QuantitySelector";

interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export default function ProductDetailActions({ product }: { product: ProductWithVariants }) {
  const t = useTranslations("Products");
  const locale = useLocale();
  const { status } = useSession();
  const router = useRouter();
  const addToCart = useCartStore((s) => s.addToCart);
  const cartItems = useCartStore((s) => s.items);

  // Default selected variant to first variant
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || { id: '', productId: '', size: '250g', price: 0, inventory: 0, createdAt: new Date(), updatedAt: new Date() }
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [showCopied, setShowCopied] = useState(false);

  const qtyInCart = cartItems.find((i) => i.variantId === selectedVariant.id)?.quantity || 0;
  const availableStock = Math.max(0, selectedVariant.inventory - qtyInCart);
  const isOutOfStock = availableStock === 0;

  const handleAddToCart = async () => {
    if (isOutOfStock) return;

    setAdding(true);
    try {
      const variantData = {
        ...selectedVariant,
        product,
      };
      await addToCart(selectedVariant.id, quantity, variantData);
      setQuantity(1);
    } catch (err) {
      console.error("Failed to add to cart:", err);
    } finally {
      setAdding(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  return (
    <div>
      {/* Dynamic Price Display & Copy Link */}
      <div className="flex justify-between items-center mb-2">
        <div className="text-2xl font-bold text-slate-900">
          {t("pricePrefix")}{selectedVariant.price}
        </div>
        <button
          onClick={handleCopyLink}
          className="relative transition-colors p-2 rounded-full"
          style={{ color: "var(--color-terracotta-light)", background: "none" }}
          aria-label="Copy product link"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
            <polyline points="16 6 12 2 8 6"></polyline>
            <line x1="12" y1="2" x2="12" y2="15"></line>
          </svg>
          {showCopied && (
            <div
              className="absolute -top-8 left-1/2 -translate-x-1/2 text-white text-[10px] px-2 py-1 rounded shadow-sm whitespace-nowrap z-10 font-medium tracking-wide"
              style={{ backgroundColor: "var(--color-terracotta-light)" }}
            >
              {locale === "th" ? "คัดลอกลิงก์แล้ว" : "Link Copied"}
            </div>
          )}
        </button>
      </div>

      {/* Specialty Coffee Parameters */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-gray-100 py-4 text-sm">
        <div>
          <span className="text-xs font-heading text-[var(--color-muted)] uppercase block mb-3">{t("origin")}</span>
          <span className="font-medium text-[var(--color-ink)]">{locale === "th" ? product.origin_th : product.origin_en}</span>
        </div>
        <div>
          <span className="text-xs font-heading text-[var(--color-muted)] uppercase block mb-3">{t("roast")}</span>
          <span className="font-medium text-[var(--color-ink)]">{locale === "th" ? product.roast_th : product.roast_en}</span>
        </div>
        <div>
          <span className="text-xs font-heading text-[var(--color-muted)] uppercase block mb-3">{t("process")}</span>
          <span className="font-medium text-[var(--color-ink)]">{locale === "th" ? product.washingProcess_th : product.washingProcess_en}</span>
        </div>
        <div>
          <span className="text-xs font-heading text-[var(--color-muted)] uppercase block mb-3">{t("tasteNotes")}</span>
          <span className="font-medium text-[var(--color-ink)]">{locale === "th" ? product.tasteNote_th : product.tasteNote_en}</span>
        </div>
      </div>

      {/* Size Selection */}
      <div className="mb-8">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{t("size")}</h3>
        <div className="flex flex-wrap gap-2.5">
          {product.variants.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                setSelectedVariant(v);
                setQuantity(1);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${selectedVariant.id === v.id
                ? "bg-transparent text-[var(--color-espresso)] border-[var(--color-espresso)]"
                : "bg-transparent text-[var(--color-muted)] border-gray-200 hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                } ${v.inventory === 0 ? 'line-through opacity-50' : ''}`}
            >
              {v.size}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity & Action button */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
        <div className="flex flex-col w-full sm:w-auto">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{t("quantity")}</h3>
          {isOutOfStock && selectedVariant.inventory > 0 ? (
            <div className="flex items-center justify-center h-[52px] px-5 bg-red-50 text-red-600 rounded-lg border border-red-100">
              <span className="text-sm font-medium">
                {locale === "th" ? "จำนวนสินค้าสูงสุดแล้ว" : "Max quantity reached"}
              </span>
            </div>
          ) : (
            <QuantitySelector value={quantity > availableStock ? Math.max(1, availableStock) : quantity} onChange={setQuantity} max={availableStock} size="lg" />
          )}
        </div>
        <div className="flex-grow flex flex-col sm:justify-end">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 hidden sm:block opacity-0">Action</h3>
          <button
            onClick={handleAddToCart}
            disabled={adding || isOutOfStock}
            className={`w-full font-heading font-medium py-3 md:py-2.5 px-5 rounded-lg transition-all flex items-center justify-center ${isOutOfStock
              ? "text-[var(--color-muted)] outline line-through cursor-not-allowed"
              : "bg-[var(--color-terracotta-light)] hover:bg-[var(--color-terracotta)] disabled:opacity-50 text-white shadow-sm"
              }`}
          >
            {adding ? "..." : isOutOfStock ? t("outOfStock") : t("addToCart")}
          </button>
        </div>
      </div>
    </div>
  );
}
