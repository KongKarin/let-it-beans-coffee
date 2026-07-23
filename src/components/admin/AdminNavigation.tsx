"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";

const OrdersIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
);
const ProductsIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);
const CustomersIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);
const DashboardIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

export default function AdminNavigation() {
  const pathname = usePathname();
  const t = useTranslations("Admin");
  const { data: session } = useSession();
  const isReadOnly = session?.user?.role === "admin_readonly";

  const navItems = [
    { name: "Orders", href: "/admin/orders", icon: OrdersIcon },
    { name: "Products", href: "/admin/products", icon: ProductsIcon },
    { name: "Customers", href: "/admin/customers", icon: CustomersIcon },
    { name: "Dashboard", href: "/admin/dashboard", icon: DashboardIcon },
  ];

  return (
    <div className="mb-8">
      {isReadOnly && (
        <div className="mb-6 p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3 shadow-sm">
          <div className="text-xl">🔒</div>
          <div>
            <h4 className="font-semibold text-amber-900 text-sm">
              {t("demoBannerTitle")}
            </h4>
            <p className="text-xs text-amber-800 mt-0.5">
              {t("demoBannerDesc")}
            </p>
          </div>
        </div>
      )}
      <div className="flex gap-4 pb-4" style={{ borderBottom: "1px solid var(--color-sand)" }}>
        {navItems.map((item) => {
          // Exact match or sub-path match
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href as any}
              className={`text-sm font-semibold transition-opacity flex items-center gap-1.5 ${isActive ? "" : "hover:opacity-80"}`}
              style={{
                color: isActive ? "var(--color-terracotta)" : "var(--color-muted)",
                fontFamily: "var(--font-heading)",
                borderBottom: isActive ? "2px solid var(--color-terracotta)" : "none",
                paddingBottom: isActive ? "6px" : "0",
              }}
            >
              <Icon /> {item.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

