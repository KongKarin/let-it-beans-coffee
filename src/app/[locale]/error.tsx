'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('Errors');

  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Unhandled route error caught by global boundary:', error);
  }, [error]);

  return (
    <div
      style={{ backgroundColor: 'var(--color-cream)' }}
      className="min-h-[70vh] w-full flex flex-col items-center justify-center px-6 py-12 text-center"
    >
      <div className="max-w-md flex flex-col items-center gap-6">
        {/* Warning Icon Graphic */}
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-red-600">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>

        {/* Heading & Subtext */}
        <div className="flex flex-col gap-2">
          <h2
            style={{ color: 'var(--color-ink)', fontFamily: 'var(--font-heading)' }}
            className="text-3xl font-bold"
          >
            {t('globalTitle')}
          </h2>
          <p
            style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-body)' }}
            className="text-sm leading-relaxed"
          >
            {t('globalMessage')}
          </p>
        </div>

        {/* Interactive Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center mt-2">
          <button
            onClick={() => reset()}
            className="btn-primary justify-center text-sm whitespace-nowrap"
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
