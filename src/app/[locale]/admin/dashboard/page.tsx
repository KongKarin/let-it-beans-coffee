import { Link } from "@/i18n/routing";
import prisma from "@/lib/prisma";
import AdminNavigation from "@/components/admin/AdminNavigation";
import DashboardFilter from "@/components/admin/DashboardFilter";
import { setRequestLocale } from 'next-intl/server';
import RevenueChart from "@/components/admin/RevenueChart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const resolvedSearchParams = await searchParams;
  const range = typeof resolvedSearchParams.range === "string" ? resolvedSearchParams.range : "30d";

  // Calculate startDate and days count
  const startDate = new Date();
  let daysCount = 30;
  let rangeLabel = "Last 30 Days";
  
  if (range === "7d") {
    daysCount = 7;
    startDate.setDate(startDate.getDate() - 7);
    rangeLabel = "Last 7 Days";
  } else if (range === "1y") {
    daysCount = 365;
    startDate.setFullYear(startDate.getFullYear() - 1);
    rangeLabel = "Last 1 Year";
  } else {
    // 30d default
    startDate.setDate(startDate.getDate() - 30);
  }

  // 1. Fetch Orders in range
  const recentOrders = await prisma.order.findMany({
    where: {
      status: { notIn: ["cancelled"] },
      createdAt: { gte: startDate },
    },
    select: {
      id: true,
      totalAmount: true,
      createdAt: true,
      userId: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const totalRevenue = recentOrders.reduce((sum: number, o: { totalAmount: number }) => sum + o.totalAmount, 0);
  const totalOrders = recentOrders.length;

  // 2. Revenue Chart Data
  const revenueMap: Record<string, number> = {};
  
  if (range === "1y") {
    // 12 months buckets
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const dateStr = d.toLocaleDateString(locale, { month: 'short', year: '2-digit' });
      revenueMap[dateStr] = 0;
    }
    recentOrders.forEach((order: { createdAt: Date, totalAmount: number }) => {
      const dateStr = order.createdAt.toLocaleDateString(locale, { month: 'short', year: '2-digit' });
      if (revenueMap[dateStr] !== undefined) {
        revenueMap[dateStr] += order.totalAmount;
      }
    });
  } else {
    // Days buckets
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
      revenueMap[dateStr] = 0;
    }
    recentOrders.forEach((order: { createdAt: Date, totalAmount: number }) => {
      const dateStr = order.createdAt.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
      if (revenueMap[dateStr] !== undefined) {
        revenueMap[dateStr] += order.totalAmount;
      }
    });
  }

  const chartData = Object.keys(revenueMap).map((date: string) => ({
    date,
    revenue: revenueMap[date],
  }));

  // 3. Top 5 Products
  const orderIds = recentOrders.map((o: { id: string }) => o.id);
  
  let topProducts: any[] = [];
  if (orderIds.length > 0) {
    const topVariantsRaw = await prisma.orderItem.groupBy({
      by: ['variantId'],
      where: {
        orderId: { in: orderIds }
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: 5
    });

    const topVariantsIds = topVariantsRaw.map((v: { variantId: string }) => v.variantId);
    const variantsData = await prisma.productVariant.findMany({
      where: { id: { in: topVariantsIds } },
      include: { product: true }
    });

    topProducts = topVariantsRaw.map((tv: any) => {
      const v = variantsData.find((vd: any) => vd.id === tv.variantId);
      return {
        id: tv.variantId,
        nameEn: v?.product.name_en || 'Unknown',
        nameTh: v?.product.name_th || 'ไม่ทราบชื่อ',
        size: v?.size || '',
        imageUrl: v?.product.imageUrl,
        totalUnits: tv._sum.quantity || 0,
      };
    });
  }

  // 4. Top 5 Buyers
  const buyerMap: Record<string, { totalSpent: number, orderCount: number }> = {};
  recentOrders.forEach((o: { userId: string, totalAmount: number }) => {
    if (!buyerMap[o.userId]) {
      buyerMap[o.userId] = { totalSpent: 0, orderCount: 0 };
    }
    buyerMap[o.userId].totalSpent += o.totalAmount;
    buyerMap[o.userId].orderCount += 1;
  });

  const sortedBuyers = Object.entries(buyerMap)
    .sort(([, a], [, b]) => b.totalSpent - a.totalSpent)
    .slice(0, 5);

  const topBuyerIds = sortedBuyers.map(([id]) => id);
  const buyersData = await prisma.user.findMany({
    where: { id: { in: topBuyerIds } },
    select: { id: true, name: true, email: true, image: true, avatarUrl: true }
  });

  const topBuyers = sortedBuyers.map(([id, stats]: [string, { totalSpent: number, orderCount: number }]) => {
    const user = buyersData.find((u: { id: string }) => u.id === id);
    return {
      id,
      name: user?.name || 'Guest User',
      email: user?.email || '',
      image: user?.avatarUrl || user?.image || `https://ui-avatars.com/api/?name=${user?.name || 'U'}&background=random`,
      totalSpent: stats.totalSpent,
      orderCount: stats.orderCount
    };
  });

  // Total registered users
  const totalUsers = await prisma.user.count();

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ── Admin Sub-Navigation ──────────────────────── */}
        <AdminNavigation />

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
            Dashboard
          </h1>
          <DashboardFilter />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-center items-center md:col-span-1">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: "var(--color-muted)" }}>
              Revenue ({rangeLabel})
            </h2>
            <p className="text-4xl font-bold font-mono" style={{ color: "var(--color-ink)" }}>
              ฿{totalRevenue.toLocaleString(locale)}
            </p>
          </div>
          <div className="card bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-center items-center md:col-span-1">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: "var(--color-muted)" }}>
              Orders ({rangeLabel})
            </h2>
            <p className="text-4xl font-bold font-mono" style={{ color: "var(--color-ink)" }}>
              {totalOrders.toLocaleString(locale)}
            </p>
          </div>
          <div className="card bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-center items-center md:col-span-1">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: "var(--color-muted)" }}>
              Total Users
            </h2>
            <p className="text-4xl font-bold font-mono" style={{ color: "var(--color-ink)" }}>
              {totalUsers.toLocaleString(locale)}
            </p>
          </div>
        </div>

        <div className="card bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-8">
          <h2 className="text-sm font-bold uppercase tracking-wider mb-6" style={{ color: "var(--color-muted)" }}>
            Revenue Trend ({rangeLabel})
          </h2>
          <RevenueChart data={chartData} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Selling Products */}
          <div className="card bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-6" style={{ color: "var(--color-muted)" }}>
              Top Products ({rangeLabel})
            </h2>
            {topProducts.length === 0 ? (
              <p className="text-slate-500 text-sm">No sales data in this period.</p>
            ) : (
              <ul className="space-y-4">
                {topProducts.map((p, idx) => (
                  <li key={p.id} className="flex items-center gap-4 border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                    <span className="text-lg font-bold text-slate-300 w-4">{idx + 1}</span>
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.nameEn} className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-slate-100"></div>
                    )}
                    <div className="flex-1">
                      <p className="font-bold text-slate-900 text-sm">{locale === 'th' ? p.nameTh : p.nameEn}</p>
                      <p className="text-xs text-slate-500">Size: {p.size}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900 text-sm">{p.totalUnits}</p>
                      <p className="text-xs text-slate-500">Bags sold</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Top Buyers */}
          <div className="card bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-6" style={{ color: "var(--color-muted)" }}>
              Top Buyers ({rangeLabel})
            </h2>
            {topBuyers.length === 0 ? (
              <p className="text-slate-500 text-sm">No sales data in this period.</p>
            ) : (
              <ul className="space-y-4">
                {topBuyers.map((u, idx) => (
                  <li key={u.id} className="flex items-center gap-4 border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                    <span className="text-lg font-bold text-slate-300 w-4">{idx + 1}</span>
                    <img src={u.image} alt={u.name} className="w-10 h-10 rounded-full object-cover bg-slate-100" />
                    <div className="flex-1 overflow-hidden">
                      <p className="font-bold text-slate-900 text-sm truncate">{u.name}</p>
                      <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold text-[var(--color-terracotta)] text-sm">
                        ฿{u.totalSpent.toLocaleString(locale)}
                      </p>
                      <p className="text-xs text-slate-500">{u.orderCount} orders</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
