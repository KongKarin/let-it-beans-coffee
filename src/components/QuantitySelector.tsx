"use client";
import { useState } from 'react';

interface QuantitySelectorProps {
  value?: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: 'sm' | 'lg';
}

export default function QuantitySelector({ value, onChange, max, size = 'sm' }: QuantitySelectorProps = {}) {
  const [internal, setInternal] = useState(1);
  const quantity = value ?? internal;
  const setQuantity = onChange ?? setInternal;

  const increment = () => setQuantity(max ? Math.min(quantity + 1, max) : quantity + 1);
  const decrement = () => setQuantity(quantity > 1 ? quantity - 1 : 1);

  const sizeClasses = size === 'lg' ? 'px-4 py-2.5' : 'px-3 py-2';
  const widthClass = size === 'lg' ? 'w-full sm:w-fit' : 'w-fit';
  const justifyClass = size === 'lg' ? 'justify-between sm:justify-center gap-4' : 'justify-center gap-3';
  const iconSize = size === 'lg' ? 20 : 16;
  const textSize = size === 'lg' ? 'text-base w-6' : 'text-sm w-4';

  return (
    <div className={`flex items-center bg-transparent border border-[var(--color-espresso)] rounded-lg ${widthClass} ${justifyClass} ${sizeClasses}`}>
      <button
        onClick={decrement}
        className="text-slate-500 hover:text-slate-900 focus:outline-none disabled:opacity-50"
        disabled={quantity <= 1}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
      </button>
      <span className={`font-medium text-[var(--color-ink)] text-center ${textSize}`}>{quantity}</span>
      <button
        onClick={increment}
        className="text-slate-500 hover:text-slate-900 focus:outline-none disabled:opacity-50"
        disabled={max !== undefined && quantity >= max}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
      </button>
    </div>
  );
}
