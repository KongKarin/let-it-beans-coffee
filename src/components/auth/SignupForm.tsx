"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

export default function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const router = useRouter();
  const t = useTranslations("Auth");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.message || t("signupFailed"));
        return;
      }

      // Automatically sign in after sign up
      const signInRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (signInRes?.error) {
        setError(t("loginFailed"));
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError(t("serverError"));
    }
  };

  return (
    <div className="w-full">
      <div className="space-y-3 mb-6">
        <button
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="w-full bg-white text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-3 py-3 px-4 rounded-lg font-medium transition-colors shadow-sm"
        >
          {/* Official Google G Logo */}
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            <path fill="none" d="M0 0h48v48H0z"/>
          </svg>
          Sign up with Google
        </button>

        <button
          onClick={() => signIn("line", { callbackUrl: "/" })}
          className="w-full bg-[#06C755] hover:bg-[#05b34c] text-white flex items-center justify-center gap-3 py-3 px-4 rounded-lg font-medium transition-colors shadow-sm"
        >
          {/* Simple LINE SVG text/icon approximation */}
          <span className="font-bold text-lg leading-none">LINE</span>
          Sign up with LINE
        </button>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="h-px bg-white/20 flex-1"></div>
        <span className="text-white/60 text-sm">or</span>
        <div className="h-px bg-white/20 flex-1"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("fullName")}
            required
            className="w-full px-4 py-3 bg-white/95 text-left text-slate-800 placeholder:text-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            style={{ fontFamily: 'var(--font-body)' }}
          />
        </div>
        <div>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("email")}
            required
            className="w-full px-4 py-3 bg-white/95 text-left text-slate-800 placeholder:text-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            style={{ fontFamily: 'var(--font-body)' }}
          />
        </div>
        <div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("password")}
            required
            className="w-full px-4 py-3 bg-white/95 text-left text-slate-800 placeholder:text-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            style={{ fontFamily: 'var(--font-body)' }}
          />
        </div>

        {error && <p className="text-red-400 text-sm text-center bg-black/50 py-1 rounded">{error}</p>}

        <button
          type="submit"
          className="w-full btn-primary text-center justify-center rounded-lg"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t("createAccountBtn")}
        </button>
      </form>
      <div className="mt-4 text-center text-xs text-white/70">
        {t("hasAccount")} <Link href="/login" className="text-white hover:underline ml-1">{t("signIn")}</Link>
      </div>
    </div>
  );
}
