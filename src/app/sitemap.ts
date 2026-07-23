import { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Base URL fallback to localhost for development
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

  const staticRoutes = [
    '',
    '/products',
    '/cart',
    '/login',
    '/signup',
  ];

  const locales = ['en', 'th'];
  const sitemapEntries: MetadataRoute.Sitemap = [];

  // 1. Localized static routes
  for (const route of staticRoutes) {
    for (const locale of locales) {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}${route}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: route === '' ? 1.0 : 0.8,
      });
    }
  }

  // 2. Localized dynamic product pages from DB
  try {
    const products = await prisma.product.findMany({
      select: { id: true, updatedAt: true }
    });

    for (const product of products) {
      for (const locale of locales) {
        sitemapEntries.push({
          url: `${baseUrl}/${locale}/products/${product.id}`,
          lastModified: product.updatedAt,
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }
    }
  } catch (error) {
    console.error("Error generating dynamic sitemap paths:", error);
  }

  return sitemapEntries;
}
