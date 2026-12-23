"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sun, Moon, FilePen, ListChecks } from "lucide-react";
import Logo from "@/components/Logo";

export default function Header() {
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    const root = document.documentElement;
    root.classList.add("theme-transition");
    root.classList.toggle("dark", next);
    window.setTimeout(() => root.classList.remove("theme-transition"), 400);
    try {
      localStorage.setItem("nlens-theme", next ? "dark" : "light");
    } catch {
      // storage unavailable — theme still applies for this visit
    }
  }

  const navBtn =
    "flex items-center gap-1.5 rounded-full border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:-translate-y-px hover:border-[#0e7c7b] hover:text-[#0e7c7b] active:translate-y-0 dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300";

  return (
    <header
      className={`sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur transition-shadow dark:border-slate-700/60 dark:bg-[#0b1f3a]/95 ${
        scrolled ? "shadow-md shadow-slate-900/5 dark:shadow-black/30" : ""
      }`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="logo-float inline-flex">
            <Logo size={38} />
          </span>
          <div className="leading-tight">
            <p className="text-lg font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
              NLens
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">ATS Resume Checker</p>
          </div>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/#tools" className={navBtn}>
            <ListChecks className="h-4 w-4" />
            More checks
          </Link>
          <Link href="/builder" className={navBtn}>
            <FilePen className="h-4 w-4" />
            Builder
          </Link>
          <button
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            title={dark ? "Light theme" : "Dark theme"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-amber-300 dark:hover:border-teal-400"
          >
            {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
