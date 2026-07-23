import { setRequestLocale } from 'next-intl/server';
import { Link } from "@/i18n/routing";
import ProductForm from "../ProductForm";

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/admin/products" className="inline-flex items-center text-sm font-semibold text-[var(--color-terracotta)] hover:opacity-80 transition-opacity mb-4">
          &larr; Back to Products
        </Link>
        <h1 className="text-3xl font-bold mb-8" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
          Add New Product
        </h1>
        <ProductForm />
      </div>
    </div>
  );
}
