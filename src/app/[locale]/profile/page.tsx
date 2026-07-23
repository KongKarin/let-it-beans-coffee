"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "@/i18n/routing";
import Image from "next/image";
import AvatarUpload from "@/components/profile/AvatarUpload";

interface ProfileData {
  name: string | null;
  email: string | null;
  phone: string | null;
  recipientName: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zip: string | null;
  avatarUrl: string | null;
}

export default function ProfilePage() {
  const t = useTranslations("Profile");
  const { data: session, status, update: updateSession } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileData>({
    name: "", email: "", phone: "", recipientName: "", street: "", city: "", state: "", country: "", zip: "", avatarUrl: ""
  });
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Danger Zone
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const expectedConfirmation = profile.email ? profile.email.toLowerCase() : "delete-my-account";

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/profile")
      .then(r => r.json())
      .then((data: ProfileData) => {
        setProfile(data);
      })
      .catch(() => setError("Failed to load profile"));
  }, [status]);

  // Auto-dismiss toast after 3 s
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <img
          src="/letitbeans-logo.svg"
          alt="Loading..."
          className="w-16 h-16 object-contain animate-pulse"
        />
      </div>
    );
  }



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      // 2. Save profile fields
      const { email, avatarUrl, ...patchable } = profile;
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patchable),
      });
      if (!res.ok) throw new Error("Failed to save profile");

      await updateSession({ force: true }); // refresh NextAuth session name if changed
      setToast(t("saveSuccess"));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation.toLowerCase() !== expectedConfirmation) {
      alert("Confirmation text does not match");
      return;
    }
    
    setIsDeleting(true);
    try {
      const res = await fetch("/api/user/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmationText: deleteConfirmation }),
      });
      if (!res.ok) throw new Error("Failed to delete account");
      
      // Successfully marked for deletion.
      // As requested: del > logout clear cookies > Home
      await signOut({ callbackUrl: "/" });
    } catch (err) {
      alert("An error occurred while deleting the account.");
    } finally {
      setIsDeleting(false);
    }
  };

  const inputCls = "w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all";
  const inputStyle: React.CSSProperties = {
    border: "1.5px solid var(--color-sand)",
    fontFamily: "var(--font-body)",
    color: "var(--color-ink)",
    backgroundColor: "#fff",
  };
  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "13px",
    fontWeight: 500,
    marginBottom: "6px",
    color: "var(--color-ink)",
    fontFamily: "var(--font-body)",
  };

  return (
    <div style={{ backgroundColor: "var(--color-cream)" }} className="min-h-screen py-12 md:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        <h1
          className="text-3xl font-bold mb-10"
          style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}
        >
          {t("title")}
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">

          {/* ── Personal Info & Avatar ─────────────────────────────── */}
          <div className="card p-6">
            <h2 className="font-bold text-lg mb-6" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
              Personal Info
            </h2>

            <div className="flex justify-center mb-8">
              <AvatarUpload currentImage={session?.user?.image} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="profile-name" style={labelStyle}>{t("name")}</label>
                <input
                  id="profile-name"
                  type="text"
                  value={profile.name || ""}
                  onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = "var(--color-terracotta)")}
                  onBlur={e => (e.target.style.borderColor = "var(--color-sand)")}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="profile-email" style={labelStyle}>
                  {t("email")}
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={profile.email || ""}
                  disabled
                  aria-disabled="true"
                  aria-describedby="email-readonly-hint"
                  className={inputCls}
                  style={{ ...inputStyle, backgroundColor: "var(--color-sand)", color: "var(--color-muted)", cursor: "not-allowed" }}
                />
                <p id="email-readonly-hint" className="text-xs mt-1" style={{ color: "var(--color-muted)" }}>
                  Email cannot be changed here.
                </p>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="profile-phone" style={labelStyle}>{t("phone")}</label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={profile.phone || ""}
                  onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = "var(--color-terracotta)")}
                  onBlur={e => (e.target.style.borderColor = "var(--color-sand)")}
                />
              </div>
            </div>
          </div>

          {/* ── Default Shipping Address ──────────────────── */}
          <div className="card p-6">
            <h2 className="font-bold text-lg mb-5" style={{ fontFamily: "var(--font-heading)", color: "var(--color-ink)" }}>
              {t("address")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {([
                { key: "recipientName", span: 2, type: "text" },
                { key: "street", span: 2, type: "text" },
                { key: "city", span: 1, type: "text" },
                { key: "state", span: 1, type: "text" },
                { key: "country", span: 1, type: "text" },
                { key: "zip", span: 1, type: "text" },
              ] as const).map(({ key, span, type }) => (
                <div key={key} className={span === 2 ? "sm:col-span-2" : ""}>
                  <label htmlFor={`addr-${key}`} style={labelStyle}>{t(key)}</label>
                  <input
                    id={`addr-${key}`}
                    type={type}
                    value={profile[key] || ""}
                    onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = "var(--color-terracotta)")}
                    onBlur={e => (e.target.style.borderColor = "var(--color-sand)")}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <p role="alert" aria-live="polite" className="text-red-500 text-sm text-center">{error}</p>
          )}

          {/* Save button */}
          <button
            type="submit"
            disabled={isSaving}
            className="btn-primary w-full justify-center py-3.5 md:w-auto md:self-end md:px-10"
            style={{ opacity: isSaving ? 0.6 : 1, cursor: isSaving ? "not-allowed" : "pointer" }}
          >
            {isSaving ? "Saving…" : t("saveChanges")}
          </button>

        </form>

        {/* ── Danger Zone ──────────────────────────────────────── */}
        {session?.user?.role !== "admin_readonly" && (
          <div className="mt-12 card p-6 border-red-200 bg-red-50/30">
            <h2 className="font-bold text-lg mb-2 text-red-600" style={{ fontFamily: "var(--font-heading)" }}>
              {t("dangerZone")}
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              {t("dangerZoneDesc")}
            </p>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-white text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
            >
              {t("deleteAccount")}
            </button>
          </div>
        )}

      </div>

      {/* ── Delete Confirmation Modal ─────────────────────────────── */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t("deleteConfirmTitle")}</h3>
              <p className="text-sm text-gray-600 mb-4">
                {t("deleteConfirmDesc")}
              </p>
              
              <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg text-sm font-mono text-gray-800 mb-4 select-all">
                {expectedConfirmation}
              </div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("deleteConfirmLabel")}
              </label>
              <input
                type="text"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 mb-6"
                placeholder={expectedConfirmation}
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  {t("cancelBtn")}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={isDeleting || deleteConfirmation.toLowerCase() !== expectedConfirmation}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeleting ? "..." : t("confirmDeleteBtn")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ─────────────────────────────────────────── */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 px-5 py-3 rounded-xl shadow-lg text-sm font-medium"
          style={{
            backgroundColor: "var(--color-espresso)",
            color: "var(--color-cream)",
            fontFamily: "var(--font-body)",
            zIndex: 50,
            animation: "slideInRight 0.25s ease",
          }}
        >
          ✓ {toast}
        </div>
      )}

      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
