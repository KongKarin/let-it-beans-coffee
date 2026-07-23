import { Link } from "@/i18n/routing";
import prisma from "@/lib/prisma";
import { setRequestLocale } from 'next-intl/server';
import AdminNavigation from "@/components/admin/AdminNavigation";
import Image from "next/image";
import { deleteProduct } from "./actions";

export default async function AdminProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const resolvedSearchParams = await searchParams;
  const page = typeof resolvedSearchParams.page === "string" ? parseInt(resolvedSearchParams.page, 10) : 1;
  const limit = 25;

  const [products, totalProducts] = await Promise.all([
    prisma.product.findMany({
      where: { deletedAt: null },
      include: { variants: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({
      where: { deletedAt: null }
    })
  ]);

  const totalPages = Math.ceil(totalProducts / limit);

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Admin Sub-Navigation ──────────────────────── */}
        <AdminNavigation />

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
            Product Catalog
          </h1>
          <Link
            href="/admin/products/new"
            className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--color-terracotta)" }}
          >
            + Add Product
          </Link>
        </div>

        <div className="card overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead style={{ backgroundColor: "var(--color-sand)" }}>
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Product</th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Price</th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Inventory</th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((product: any) => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-4">
                          <div className="relative w-12 h-12 rounded overflow-hidden flex-shrink-0 bg-gray-100">
                            <Image src={product.imageUrl} alt={product.name_en} fill className="object-cover" />
                          </div>
                          <div>
                            <p className="text-sm font-bold" style={{ color: "var(--color-ink)" }}>{product.name_en}</p>
                            <p className="text-xs text-gray-500">{product.name_th}</p>
                          </div>
                        </div>
                      </td>
                      {(() => {
                        const prices = product.variants.map((v: any) => v.price);
                        const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
                        const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
                        const priceString = minPrice === maxPrice 
                          ? `฿${minPrice.toFixed(0)}` 
                          : `฿${minPrice.toFixed(0)} - ฿${maxPrice.toFixed(0)}`;

                        const totalStock = product.variants.reduce((sum: number, v: any) => sum + v.inventory, 0);

                        return (
                          <>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-semibold" style={{ color: "var(--color-ink)" }}>
                              {priceString}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs font-bold rounded ${totalStock > 10 ? 'bg-green-100 text-green-800' : totalStock > 0 ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'}`}>
                                {totalStock} in stock
                              </span>
                            </td>
                          </>
                        );
                      })()}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="inline-flex items-center px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                            style={{ backgroundColor: "var(--color-sand)", color: "var(--color-ink)" }}
                          >
                            Edit
                          </Link>
                          {/* We need a client component button for delete, but for simplicity we can use a small form with Server Action */}
                          <form action={async () => {
                            "use server";
                            await deleteProduct(product.id);
                          }}>
                            <button
                              type="submit"
                              className="inline-flex items-center px-4 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 transition-colors"
                            >
                              Delete
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages >= 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <Link
                  href={`/admin/products?page=${Math.max(1, page - 1)}`}
                  className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 ${page === 1 ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Previous
                </Link>
                <Link
                  href={`/admin/products?page=${Math.min(totalPages, page + 1)}`}
                  className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 ${page === totalPages ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Next
                </Link>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Page <span className="font-bold">{page}</span> of <span className="font-bold">{totalPages}</span>
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <Link
                      href={`/admin/products?page=${Math.max(1, page - 1)}`}
                      className={`relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${page === 1 ? 'pointer-events-none opacity-50' : ''}`}
                    >
                      Previous
                    </Link>
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <Link
                          key={pageNum}
                          href={`/admin/products?page=${pageNum}`}
                          className={`relative inline-flex rounded-md items-center px-4 py-2 border text-sm font-medium transition-colors ${page === pageNum
                            ? "z-10 bg-[var(--color-terracotta)] border-[var(--color-terracotta)] text-white font-bold"
                            : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                            }`}
                        >
                          {pageNum}
                        </Link>
                      );
                    })}
                    <Link
                      href={`/admin/products?page=${Math.min(totalPages, page + 1)}`}
                      className={`relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${page === totalPages ? 'pointer-events-none opacity-50' : ''}`}
                    >
                      Next
                    </Link>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
