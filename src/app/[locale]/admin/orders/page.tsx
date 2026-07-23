import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import prisma from "@/lib/prisma";
import { setRequestLocale } from 'next-intl/server';
import AdminNavigation from "@/components/admin/AdminNavigation";
import OrdersDataTable from "@/components/admin/OrdersDataTable";

export default async function AdminOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Admin.OrdersList");

  const resolvedSearchParams = await searchParams;
  const page = typeof resolvedSearchParams.page === "string" ? parseInt(resolvedSearchParams.page, 10) : 1;
  const statusFilter = typeof resolvedSearchParams.status === "string" ? resolvedSearchParams.status : "all";
  const limit = 25;

  const whereClause: any = {};
  if (statusFilter !== "all") {
    whereClause.status = statusFilter;
  } else {
    // Hide deleted or purely abandoned carts if needed, but for now just show all non-deleted
  }

  const [orders, totalOrders] = await Promise.all([
    prisma.order.findMany({
      where: whereClause,
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc", // newest first
      },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where: whereClause })
  ]);
  
  const totalPages = Math.ceil(totalOrders / limit);

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ── Admin Sub-Navigation ──────────────────────── */}
        <AdminNavigation />

        <h1
          className="text-3xl font-bold mb-8"
          style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
        >
          {t("title")}
        </h1>

        <OrdersDataTable 
          initialOrders={orders} 
          locale={locale} 
          currentPage={page} 
          totalPages={totalPages} 
          currentStatus={statusFilter} 
        />
    </div>
  </div>
  );
}
