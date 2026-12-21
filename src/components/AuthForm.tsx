"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck } from "lucide-react";
import Header from "@/components/Header";
import { authErrorMessage, authPost, fetchConfig } from "@/lib/api";
import type { Lang } from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const labelCls = "mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [lang, setLang] = useState<Lang>("en");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(true);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const isRegister = mode === "register";

  useEffect(() => {
    void fetchConfig().then((cfg) => {
      setDemoMode(cfg.demoMode);
      setGoogleEnabled(cfg.googleEnabled);
    });
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (isRegister && name.trim().length < 2) {
      setError(t("Please give your name.", "তোমার নাম দাও।"));
      return;
    }
    if (password.length < 8) {
      setError(t("Password must be at least 8 characters.", "Password কমপক্ষে ৮ অক্ষরের হতে হবে।"));
      return;
    }
    setLoading(true);
    try {
      const { res, data } = isRegister
        ? await authPost("/api/auth/sign-up/email", { name: name.trim(), email: email.trim(), password })
        : await authPost("/api/auth/sign-in/email", { email: email.trim(), password });
      if (!res.ok) {
        setError(authErrorMessage(data, lang));
        return;
      }
      window.location.href = "/";
    } catch {
      setError(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setLoading(false);
    }
  }

  async function googleLogin() {
    setError(null);
    setLoading(true);
    try {
      const { res, data } = await authPost("/api/auth/sign-in/social", {
        provider: "google",
        callbackURL: window.location.origin + "/",
      });
      if (!res.ok || !data?.url) {
        setError(authErrorMessage(data, lang));
        return;
      }
      window.location.href = data.url as string;
    } catch {
      setError(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen">
      <Header lang={lang} setLang={setLang} />
      <section className="mx-auto w-full max-w-md px-4 pb-16 pt-10 sm:pt-14">
        <h1 className="text-center text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
          {isRegister
            ? t("Create your NLens account", "NLens account তৈরি করো")
            : t("Welcome back", "আবার স্বাগতম")}
        </h1>
        <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-300">
          {t(
            "With an account, every resume check is saved to your history so you can compare versions. Checking without login still works.",
            "Account থাকলে প্রতিটা resume check history-তে save হবে, version তুলনা করতে পারবে। Login ছাড়া check-ও আগের মতোই চলবে।"
          )}
        </p>

        <form
          onSubmit={submit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700/60 dark:bg-[#0e2238]"
        >
          {isRegister && (
            <div className="mb-4">
              <label htmlFor="name" className={labelCls}>{t("Full name", "পুরো নাম")}</label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Arif Hasan"
                autoComplete="name"
                className={inputCls}
              />
            </div>
          )}
          <div className="mb-4">
            <label htmlFor="email" className={labelCls}>Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              autoComplete="email"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="password" className={labelCls}>Password</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("At least 8 characters", "কমপক্ষে ৮ অক্ষর")}
              autoComplete={isRegister ? "new-password" : "current-password"}
              className={inputCls}
            />
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0a6363] disabled:opacity-60 dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {loading
              ? t("Please wait…", "একটু অপেক্ষা করো…")
              : isRegister
                ? t("Create account", "Account তৈরি করো")
                : t("Login", "Login করো")}
          </button>

          {googleEnabled && (
            <button
              type="button"
              onClick={() => void googleLogin()}
              disabled={loading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#4285f4] ring-1 ring-slate-300">
                G
              </span>
              {t("Continue with Google", "Google দিয়ে চালিয়ে যাও")}
            </button>
          )}

          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
            {isRegister ? (
              <>
                {t("Already have an account?", "আগেই account আছে?")}{" "}
                <Link href="/login" className="font-semibold text-[#0e7c7b] hover:underline dark:text-teal-300">
                  {t("Login", "Login করো")}
                </Link>
              </>
            ) : (
              <>
                {t("New to NLens?", "NLens-এ নতুন?")}{" "}
                <Link href="/register" className="font-semibold text-[#0e7c7b] hover:underline dark:text-teal-300">
                  {t("Create an account", "Account তৈরি করো")}
                </Link>
              </>
            )}
          </p>
        </form>

        <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0e7c7b] dark:text-teal-300" />
          {demoMode
            ? t(
                "Demo mode: accounts and history live in server memory and reset when the server restarts. Your resume file and text are never saved — only scores and checks.",
                "Demo mode: account আর history server memory-তে থাকে, server restart হলেই মুছে যায়। Resume file আর লেখা কখনো save হয় না — শুধু score আর check।"
              )
            : t(
                "Your resume file and text are never saved — only scores and checks go to your history.",
                "Resume file আর লেখা কখনো save হয় না — history-তে শুধু score আর check যায়।"
              )}
        </p>
      </section>
    </main>
  );
}
