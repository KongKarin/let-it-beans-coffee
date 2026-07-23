"use client";

import { Link } from '@/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { Product, ProductVariant } from '@prisma/client';
import QuantitySelector from './QuantitySelector';
import { useState } from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { useRouter } from '@/i18n/routing';
import { useCartStore } from '@/store/cartStore';

interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export default function ProductCard({ product, priority = false, simple = false }: { product: ProductWithVariants, priority?: boolean, simple?: boolean }) {
  const t = useTranslations('Products');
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

  const name = locale === 'th' ? product.name_th : product.name_en;
  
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
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group rounded-2xl transition-all duration-300 overflow-hidden flex flex-col h-full">
      <Link href={`/products/${product.id}`} className="block relative aspect-[4/3] sm:aspect-square overflow-hidden">
        <Image
          src={product.imageUrl}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
          className="object-cover img-no-select"
        />
      </Link>
      <div className="p-6 flex flex-col flex-grow">
        <Link href={`/products/${product.id}`} className="hover:text-[var(--color-terracotta)] transition-colors">
          <h3 className="text-lg font-semibold text-[var(--color-espresso)] mb-1 uppercase">{name}</h3>
        </Link>

        {/* Coffee details summary */}
        <div className="text-xs text-[var(--color-muted)] mb-3 space-y-0.5">
          <div><span className="font-semibold">{t('origin')}:</span> {locale === 'th' ? product.origin_th : product.origin_en}</div>
          <div><span className="font-semibold">{t('roast')}:</span> {locale === 'th' ? product.roast_th : product.roast_en}</div>
        </div>

        {!simple && (
          <>
            {/* Dynamic price */}
            <p className="text-[var(--color-espresso)] font-bold text-lg mb-4">
              {t('pricePrefix')}{selectedVariant.price}
            </p>

            {/* Size Pills Selector */}
            <div className="mb-6">
              <span className="text-xs font-heading font-semibold text-[var(--color-muted)] uppercase tracking-wider block mb-2">{t('size')}</span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariant(v);
                      setQuantity(1); // reset quantity to 1 when changing size
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${selectedVariant.id === v.id
                      ? 'bg-transparent text-[var(--color-espresso)] border-[var(--color-espresso)]'
                      : 'bg-transparent text-[var(--color-muted)] border-gray-200 hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]'
                      } ${v.inventory === 0 ? 'line-through opacity-50' : ''}`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col">
              <div className="flex items-center justify-between gap-4">
                {isOutOfStock && selectedVariant.inventory > 0 ? (
                  <span className="text-xs text-red-500 font-medium">
                    {locale === 'th' ? 'จำนวนสินค้าสูงสุดแล้ว' : 'Max quantity reached'}
                  </span>
                ) : (
                  <QuantitySelector value={quantity > availableStock ? Math.max(1, availableStock) : quantity} onChange={setQuantity} max={availableStock} />
                )}
                <button
                  onClick={handleAddToCart}
                  disabled={adding || isOutOfStock}
                  className={`min-w-[140px] text-sm font-heading font-medium px-5 py-2.5 rounded-lg transition-colors ${isOutOfStock
                    ? ' text-[var(--color-muted)] outline line-through cursor-not-allowed'
                    : 'bg-[var(--color-terracotta-light)] hover:bg-[var(--color-terracotta)] disabled:opacity-50 text-white shadow-sm'
                    }`}
                >
                  {adding ? '...' : isOutOfStock ? t('outOfStock') : t('addToCart')}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
