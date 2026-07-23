import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "@/i18n/routing";
import { ReactNode } from "react";

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session || !["admin", "admin_readonly"].includes(session.user.role)) {
    // Redirect to home if not logged in or not an admin
    redirect({ href: "/", locale });
  }

  return <>{children}</>;
}
