import { getTranslations } from 'next-intl/server';
import ProductCard from '@/components/ProductCard';
import prisma from '@/lib/prisma';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop All Coffee Beans',
};

export default async function ProductsPage({
  params
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Products' });
  const products = await prisma.product.findMany({
    include: {
      variants: {
        orderBy: {
          price: 'asc',
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <div style={{ backgroundColor: 'var(--color-cream)' }} className="min-h-screen py-12 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        <div className="text-center mb-16 md:mb-20">
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight font-heading">
            {t('title')}
          </h1>
          <p className="text-[var(--color-muted)] max-w-2xl mx-auto text-lg leading-relaxed">
            {t('description')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-16">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 3} />
          ))}
        </div>
      </div>
    </div>
  );
}
