import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import prisma from '@/lib/prisma';
import ProductDetailActions from '@/components/ProductDetailActions';
import ProductCard from '@/components/ProductCard';
import type { Metadata } from 'next';

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string; locale: string }>;
}): Promise<Metadata> {
  const { id, locale } = await params;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const name = locale === 'th' ? product.name_th : product.name_en;
  const description = locale === 'th' ? product.description_th : product.description_en;

  return {
    title: name,
    description,
    openGraph: {
      title: `${name} | Let It Beans Coffee`,
      description,
      images: [
        {
          url: product.imageUrl,
          width: 800,
          height: 800,
          alt: name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({
  params
}: {
  params: Promise<{ id: string, locale: string }>
}) {
  const { id, locale } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      variants: {
        orderBy: {
          price: 'asc',
        },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: 'Products' });

  const otherProducts = await prisma.product.findMany({
    where: { 
      id: { not: id },
      deletedAt: null
    },
    include: {
      variants: {
        orderBy: {
          price: 'asc',
        },
      },
    },
    take: 3,
  });

  const name = locale === 'th' ? product.name_th : product.name_en;
  const description = locale === 'th' ? product.description_th : product.description_en;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <div className="mb-8">
        <Link href="/products" className="text-sm font-medium text-[var(--color-muted)] hover:text-slate-900 transition-colors flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><path d="m15 18-6-6 6-6" /></svg>
          {t('backToProducts')}
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
        {/* Left: Product Image */}
        <div className="w-full lg:w-1/2">
          <div className="aspect-square rounded-3xl overflow-hidden relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.imageUrl}
              alt={name}
              className="object-cover w-full h-full"
            />
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">{name}</h1>

          <div className="prose prose-slate mb-8">
            <p className="text-[var(--color-muted)]  text-sm leading-relaxed">{description}</p>
          </div>

          <ProductDetailActions product={product} />
        </div>
      </div>

      {/* You may also like */}
      {otherProducts.length > 0 && (
        <div className="mt-24 pt-16 border-t border-slate-200">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-10 text-center font-heading">
            {locale === 'th' ? 'สินค้าที่คุณอาจจะชอบ' : 'You may also like'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {otherProducts.map(p => (
              <ProductCard key={p.id} product={p} simple={true} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
