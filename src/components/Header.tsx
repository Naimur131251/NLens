"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sun, Moon, History, LogOut, LogIn, UserPlus, FilePen } from "lucide-react";
import Logo from "@/components/Logo";
import { authPost, fetchConfig, fetchSessionUser } from "@/lib/api";
import type { AppConfig, Lang, SessionUser } from "@/lib/types";

export default function Header({
  lang,
  setLang,
  onSession,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  onSession?: (user: SessionUser | null, config: AppConfig) => void;
}) {
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [config, setConfig] = useState<AppConfig>({ demoMode: true, googleEnabled: false });
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    let cancelled = false;
    (async () => {
      const [cfg, sessionUser] = await Promise.all([fetchConfig(), fetchSessionUser()]);
      if (cancelled) return;
      setConfig(cfg);
      setUser(sessionUser);
      setSessionLoaded(true);
      onSession?.(sessionUser, cfg);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("nlens-theme", next ? "dark" : "light");
    } catch {
      // storage unavailable — theme still applies for this visit
    }
  }

  async function logout() {
    await authPost("/api/auth/sign-out", {}).catch(() => null);
    setUser(null);
    onSession?.(null, config);
    window.location.href = "/";
  }

  const navBtn =
    "flex items-center gap-1.5 rounded-full border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300";

  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-700/60 dark:bg-[#0b1f3a]">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size={38} />
          <div className="leading-tight">
            <p className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
              NLens
              {config.demoMode && (
                <span
                  title={t(
                    "Demo mode: accounts and history are kept in server memory and reset when the server restarts. Add MONGODB_URI to save permanently.",
                    "Demo mode: account আর history server memory-তে থাকে, server restart হলেই মুছে যায়। স্থায়ীভাবে রাখতে MONGODB_URI দাও।"
                  )}
                  className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30"
                >
                  Demo
                </span>
              )}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">ATS Resume Checker</p>
          </div>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/builder" className={navBtn}>
            <FilePen className="h-4 w-4" />
            {t("Builder", "Builder")}
          </Link>
          {sessionLoaded && user && (
            <>
              <Link href="/history" className={navBtn}>
                <History className="h-4 w-4" />
                {t("History", "History")}
              </Link>
              <span className="flex items-center gap-2 text-sm font-semibold text-[#0b1f3a] dark:text-slate-100">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0e7c7b] text-sm font-bold text-white dark:bg-teal-500 dark:text-[#081426]">
                  {(user.name || user.email || "?").trim().charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-32 truncate sm:inline">{user.name || user.email}</span>
              </span>
              <button onClick={() => void logout()} className={navBtn}>
                <LogOut className="h-4 w-4" />
                {t("Logout", "Logout")}
              </button>
            </>
          )}
          {sessionLoaded && !user && (
            <>
              <Link href="/login" className={navBtn}>
                <LogIn className="h-4 w-4" />
                {t("Login", "Login")}
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1.5 rounded-full bg-[#0e7c7b] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#0a6363] dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
              >
                <UserPlus className="h-4 w-4" />
                {t("Register", "Register")}
              </Link>
            </>
          )}
          <button
            onClick={toggleTheme}
            aria-label={dark ? t("Switch to light theme", "Light theme-এ যাও") : t("Switch to dark theme", "Dark theme-এ যাও")}
            title={dark ? t("Light theme", "Light theme") : t("Dark theme", "Dark theme")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-amber-300 dark:hover:border-teal-400"
          >
            {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
          <div className="flex overflow-hidden rounded-full border border-slate-300 text-sm font-semibold dark:border-slate-600">
            <button
              onClick={() => setLang("en")}
              className={`px-3.5 py-1.5 ${lang === "en" ? "bg-[#0b1f3a] text-white dark:bg-teal-500 dark:text-[#081426]" : "bg-white text-slate-600 dark:bg-transparent dark:text-slate-300"}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("bn")}
              className={`px-3.5 py-1.5 ${lang === "bn" ? "bg-[#0b1f3a] text-white dark:bg-teal-500 dark:text-[#081426]" : "bg-white text-slate-600 dark:bg-transparent dark:text-slate-300"}`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
