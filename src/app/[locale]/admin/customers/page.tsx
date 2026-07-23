import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import prisma from "@/lib/prisma";
import AdminNavigation from "@/components/admin/AdminNavigation";
import Image from "next/image";

export default async function AdminCustomersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("AdminCRM");
  const tHome = await getTranslations("HomePage");

  const resolvedSearchParams = await searchParams;
  const page = typeof resolvedSearchParams.page === "string" ? parseInt(resolvedSearchParams.page, 10) : 1;
  const statusFilter = typeof resolvedSearchParams.status === "string" ? resolvedSearchParams.status : "all";
  const limit = 25;

  const whereClause: any = { role: "user" };
  if (statusFilter === "pending_deletion") {
    whereClause.status = "pending_deletion";
  } else if (statusFilter === "active") {
    whereClause.status = { not: "pending_deletion" };
  }

  const [customers, totalCustomers] = await Promise.all([
    prisma.user.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        status: true,
        deletedAt: true,
        createdAt: true,
        orders: {
          select: {
            totalAmount: true,
            status: true,
          },
        },
      },
    }),
    prisma.user.count({ where: whereClause })
  ]);

  const totalPages = Math.ceil(totalCustomers / limit);

  const tabs = [
    { label: t("allCustomers"), value: "all" },
    { label: t("activeCustomers"), value: "active" },
    { label: t("pendingDeletion"), value: "pending_deletion" },
  ];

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

        {/* ── Filter Tabs ──────────────────────── */}
        <div className="flex border-b border-gray-200 mb-6 gap-2 overflow-x-auto">
          {tabs.map((tab: any) => {
            const isActive = statusFilter === tab.value;
            return (
              <Link
                key={tab.value}
                href={`/admin/customers?status=${tab.value}&page=1`}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? "border-[var(--color-terracotta)] text-[var(--color-terracotta)]"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <div className="card overflow-hidden">
          {customers.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              No customers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <caption className="sr-only">List of registered customers and order counts</caption>
                <thead style={{ backgroundColor: "var(--color-sand)" }}>
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>
                      {t("customerName")}
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>
                      {t("email")}
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>
                      {t("phone")}
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-body)", color: "var(--color-ink)" }}>
                      {t("joined")}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-muted)", fontFamily: "var(--font-heading)" }}>
                      Orders
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-muted)", fontFamily: "var(--font-heading)" }}>
                      LTV (Total Spent)
                    </th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {customers.map((customer: any) => {
                    const formattedDate = new Date(customer.createdAt).toLocaleDateString(locale, {
                      day: "2-digit", month: "short", year: "numeric",
                    });

                    // Calculate LTV
                    const ltv = customer.orders
                      .filter((o: any) => o.status !== "cancelled")
                      .reduce((sum: number, o: any) => sum + o.totalAmount, 0);

                    const isVip = ltv >= 2000; // Define VIP threshold as 2000 THB
                    const isPendingDeletion = customer.status === "pending_deletion";

                    return (
                      <tr key={customer.id} className={`hover:bg-slate-50/50 transition-colors ${isPendingDeletion ? 'bg-red-50/40' : isVip ? 'bg-[var(--color-sand)]/10' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div
                              className="relative w-9 h-9 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor: "var(--color-sand)",
                                border: customer.orders.some((o: any) => o.status === 'pending_verification')
                                  ? "2px solid var(--color-terracotta)"
                                  : "none"
                              }}
                            >
                              {customer.avatarUrl ? (
                                <Image
                                  src={customer.avatarUrl}
                                  alt=""
                                  fill
                                  className="object-cover"
                                  sizes="36px"
                                />
                              ) : (
                                <span className="text-lg select-none">👤</span>
                              )}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm flex items-center gap-2" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
                                {customer.name || "Unnamed Customer"}
                                {isVip && !isPendingDeletion && (
                                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[var(--color-terracotta)] text-white">VIP</span>
                                )}
                                {isPendingDeletion && (
                                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white">Pending Deletion</span>
                                )}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: "var(--color-muted)" }}>
                          {customer.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono" style={{ color: "var(--color-muted)" }}>
                          {customer.phone || "—"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: "var(--color-muted)" }}>
                          {formattedDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-medium" style={{ color: "var(--color-terracotta)" }}>
                          {customer.orders.length}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-semibold" style={{ color: "var(--color-ink)" }}>
                          ฿{ltv.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <Link
                            href={`/admin/customers/${customer.id}`}
                            className="inline-flex items-center px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                            style={{ backgroundColor: "var(--color-espresso)", color: "var(--color-cream)" }}
                            aria-label={`${t("viewDetails")} for ${customer.name || customer.email}`}
                          >
                            {t("viewDetails")} →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages >= 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <Link
                  href={`/admin/customers?status=${statusFilter}&page=${Math.max(1, page - 1)}`}
                  className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 ${page === 1 ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Previous
                </Link>
                <Link
                  href={`/admin/customers?status=${statusFilter}&page=${Math.min(totalPages, page + 1)}`}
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
                      href={`/admin/customers?status=${statusFilter}&page=${Math.max(1, page - 1)}`}
                      className={`relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${page === 1 ? 'pointer-events-none opacity-50' : ''}`}
                    >
                      Previous
                    </Link>
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <Link
                          key={pageNum}
                          href={`/admin/customers?status=${statusFilter}&page=${pageNum}`}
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
                      href={`/admin/customers?status=${statusFilter}&page=${Math.min(totalPages, page + 1)}`}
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
