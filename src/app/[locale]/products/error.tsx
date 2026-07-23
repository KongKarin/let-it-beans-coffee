'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export default function ProductsErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('Errors');

  useEffect(() => {
    // Log the error to console/reporting service
    console.error('Products catalog route error caught by boundary:', error);
  }, [error]);

  return (
    <div
      style={{ backgroundColor: 'var(--color-cream)' }}
      className="min-h-[60vh] w-full flex flex-col items-center justify-center px-6 py-12 text-center"
    >
      <div className="max-w-md flex flex-col items-center gap-6">
        {/* Coffee cup warning icon */}
        <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <line x1="6" y1="2" x2="6" y2="4" />
            <line x1="10" y1="2" x2="10" y2="4" />
            <line x1="14" y1="2" x2="14" y2="4" />
          </svg>
        </div>

        {/* Heading & Subtext */}
        <div className="flex flex-col gap-2">
          <h2
            style={{ color: 'var(--color-ink)', fontFamily: 'var(--font-heading)' }}
            className="text-3xl font-bold"
          >
            {t('productsTitle')}
          </h2>
          <p
            style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-body)' }}
            className="text-sm leading-relaxed"
          >
            {t('productsMessage')}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center mt-2">
          <button
            onClick={() => reset()}
            className="btn-primary text-sm whitespace-nowrap"
          >
            {t('tryAgain')}
          </button>
          
          <Link href="/">
            <button className="btn-ghost text-sm whitespace-nowrap w-full sm:w-auto">
              {t('backHome')}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
