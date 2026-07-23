"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export default function RestoreAccountPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  // Use the new RestoreAccount namespace
  const t = useTranslations("RestoreAccount");
  const [isRestoring, setIsRestoring] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    // If they landed here without being logged in (or if the login block caught them),
    // they actually might not have an active session in the client.
    // If they do have a session, we can proceed.
  }, [status, router]);

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      const res = await fetch("/api/user/restore", {
        method: "POST",
      });
      if (res.ok) {
        setMessage(t("successMessage"));
        await update({ forceCheck: true });
        setTimeout(() => {
          router.push("/");
          router.refresh();
        }, 2000);
        return; // Don't reset isRestoring on success to prevent double clicks during redirect
      } else {
        setMessage(t("failedMessage"));
      }
    } catch (e) {
      setMessage(t("errorMessage"));
    }
    
    // Only runs if we didn't return early (i.e., it failed)
    setIsRestoring(false);
  };

  const handleCancel = async () => {
    await signOut({ callbackUrl: window.location.origin + "/" });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("title")}</h2>
        <p className="text-gray-600 mb-8 leading-relaxed">
          {t("description")}
        </p>

        {message && (
          <div className="mb-6 p-4 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium">
            {message}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={handleRestore}
            disabled={isRestoring}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50"
          >
            {isRestoring ? t("restoringBtn") : t("restoreBtn")}
          </button>
          
          <button
            onClick={handleCancel}
            disabled={isRestoring}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-gray-100"
          >
            {t("cancelBtn")}
          </button>
        </div>
      </div>
    </div>
  );
}
