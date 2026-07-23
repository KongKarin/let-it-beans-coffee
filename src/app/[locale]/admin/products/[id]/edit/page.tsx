import { setRequestLocale } from 'next-intl/server';
import { Link } from "@/i18n/routing";
import prisma from "@/lib/prisma";
import ProductForm from "../../ProductForm";
import { notFound } from "next/navigation";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const product = await prisma.product.findUnique({
    where: { id },
    include: { variants: true },
  });

  if (!product) {
    notFound();
  }

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/admin/products" className="inline-flex items-center text-sm font-semibold text-[var(--color-terracotta)] hover:opacity-80 transition-opacity mb-4">
          &larr; Back to Products
        </Link>
        <h1 className="text-3xl font-bold mb-8" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
          Edit Product
        </h1>
        <ProductForm initialData={product} />
      </div>
    </div>
  );
}
