import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

export default function CheckoutSuccessPage() {
  const t = useTranslations("Checkout");

  return (
    <div className="max-w-2xl mx-auto px-4 py-32 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      </div>

      <h1 className="text-3xl font-bold text-slate-900 mb-4">{t("successTitle")}</h1>
      <p className="text-slate-600 text-lg mb-8 max-w-md mx-auto">
        {t("successMessage")}
      </p>

      <Link
        href="/dashboard"
        className="inline-block btn-primary"
      >
        {t("goToMyOrders")}
      </Link>
    </div>
  );
}
