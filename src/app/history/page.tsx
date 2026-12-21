"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2, Trash2, Eye, GitCompareArrows, ArrowUp, ArrowDown, Minus, X,
} from "lucide-react";
import Header from "@/components/Header";
import Report from "@/components/Report";
import { apiFetch, fetchSessionUser } from "@/lib/api";
import type { Lang, SavedReport, SavedReportSummary } from "@/lib/types";

const card =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700/60 dark:bg-[#0e2238]";

function Delta({ value }: { value: number }) {
  if (value > 0)
    return (
      <span className="inline-flex items-center gap-0.5 font-bold text-emerald-600 dark:text-emerald-400">
        <ArrowUp className="h-4 w-4" />+{value}
      </span>
    );
  if (value < 0)
    return (
      <span className="inline-flex items-center gap-0.5 font-bold text-red-600 dark:text-red-400">
        <ArrowDown className="h-4 w-4" />
        {value}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-0.5 font-bold text-slate-400">
      <Minus className="h-4 w-4" />0
    </span>
  );
}

export default function HistoryPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [reports, setReports] = useState<SavedReportSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [comparePair, setComparePair] = useState<[SavedReport, SavedReport] | null>(null);
  const [comparing, setComparing] = useState(false);
  const [openReport, setOpenReport] = useState<SavedReport | null>(null);
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await fetchSessionUser();
      setLoggedIn(Boolean(user));
      if (!user) return;
      const res = await apiFetch("/api/reports");
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error("load failed");
      setReports(data.reports as SavedReportSummary[]);
      setDemoMode(Boolean(data.demoMode));
    } catch {
      setError(
        t(
          "Could not load your history. Make sure the server is running on port 5000.",
          "History load করা গেল না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    void load();
  }, [load]);

  function toggleSelect(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-1), id]
    );
  }

  async function fetchFull(id: string): Promise<SavedReport | null> {
    const res = await apiFetch(`/api/reports/${id}`);
    const data = await res.json().catch(() => null);
    return res.ok && data?.ok ? (data.report as SavedReport) : null;
  }

  async function runCompare() {
    if (selected.length !== 2) return;
    setComparing(true);
    setError(null);
    try {
      const [a, b] = await Promise.all([fetchFull(selected[0]), fetchFull(selected[1])]);
      if (!a || !b) throw new Error("compare failed");
      // Older first, newer second — deltas read as "what changed since".
      const pair: [SavedReport, SavedReport] =
        a.createdAt <= b.createdAt ? [a, b] : [b, a];
      setComparePair(pair);
      setOpenReport(null);
      setTimeout(() => {
        document.getElementById("compare")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    } catch {
      setError(t("Could not load both reports to compare.", "তুলনার জন্য দুটো report load করা গেল না।"));
    } finally {
      setComparing(false);
    }
  }

  async function openOne(id: string) {
    const full = await fetchFull(id);
    if (full) {
      setOpenReport(full);
      setComparePair(null);
      setTimeout(() => {
        document.getElementById("open-report")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }

  async function deleteOne(id: string) {
    await apiFetch(`/api/reports/${id}`, { method: "DELETE" }).catch(() => null);
    setSelected((prev) => prev.filter((x) => x !== id));
    if (openReport?.id === id) setOpenReport(null);
    void load();
  }

  async function deleteAll() {
    if (!window.confirm(t("Delete all saved reports?", "সব saved report মুছে ফেলবে?"))) return;
    await apiFetch("/api/reports", { method: "DELETE" }).catch(() => null);
    setSelected([]);
    setComparePair(null);
    setOpenReport(null);
    void load();
  }

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <main className="min-h-screen">
      <Header lang={lang} setLang={setLang} />
      <section className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-center text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50 sm:text-3xl">
            {t("Your check history", "তোমার check history")}
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t(
              "Every check you run while logged in is saved here — scores and checks only, never your file or resume text. Tick any two reports to compare versions.",
              "Login করা অবস্থায় প্রতিটা check এখানে save হয় — শুধু score আর check, file বা resume-এর লেখা কখনো না। যেকোনো দুটো report tick করে version তুলনা করো।"
            )}
            {demoMode &&
              t(
                " Demo mode: history resets when the server restarts.",
                " Demo mode: server restart হলে history মুছে যায়।"
              )}
          </p>

          {loading && (
            <p className="mt-10 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" /> {t("Loading…", "Load হচ্ছে…")}
            </p>
          )}

          {!loading && loggedIn === false && (
            <div className={`mt-8 text-center ${card}`}>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t(
                  "Log in to see your saved reports. Checking without login still works on the home page.",
                  "Saved report দেখতে login করো। Login ছাড়া check home page-এ আগের মতোই চলবে।"
                )}
              </p>
              <Link
                href="/login"
                className="mt-4 inline-block rounded-xl bg-[#0e7c7b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0a6363] dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
              >
                {t("Login", "Login করো")}
              </Link>
            </div>
          )}

          {error && (
            <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </p>
          )}

          {!loading && loggedIn && reports.length === 0 && !error && (
            <div className={`mt-8 text-center ${card}`}>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t(
                  "No saved reports yet. Run a resume check while logged in and it will appear here.",
                  "এখনো কোনো saved report নেই। Login করা অবস্থায় resume check চালালেই এখানে আসবে।"
                )}
              </p>
              <Link
                href="/"
                className="mt-4 inline-block rounded-xl bg-[#0e7c7b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0a6363] dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
              >
                {t("Check my resume", "আমার resume check করো")}
              </Link>
            </div>
          )}

          {reports.length > 0 && (
            <>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {reports.length} {t("saved report(s)", "saved report")}
                  {selected.length > 0 &&
                    ` · ${selected.length}/2 ${t("selected for compare", "তুলনার জন্য বেছে নেওয়া")}`}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => void runCompare()}
                    disabled={selected.length !== 2 || comparing}
                    className="flex items-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0a6363] disabled:opacity-50 dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
                  >
                    {comparing ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitCompareArrows className="h-4 w-4" />}
                    {t("Compare selected", "বেছে নেওয়া দুটো তুলনা করো")}
                  </button>
                  <button
                    onClick={() => void deleteAll()}
                    className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-500/30 dark:text-red-300 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                    {t("Delete all", "সব মুছো")}
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {reports.map((r) => (
                  <div key={r.id} className={card}>
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={selected.includes(r.id)}
                          onChange={() => toggleSelect(r.id)}
                          className="h-4 w-4 accent-[#0e7c7b]"
                        />
                        {t("Compare", "তুলনা")}
                      </label>
                      <div className="flex items-center gap-3">
                        <span className="flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[#0b1f3a] text-white dark:bg-teal-500 dark:text-[#081426]">
                          <span className="text-lg font-extrabold leading-none">{r.generalScore}</span>
                          <span className="text-[9px] font-medium opacity-80">/ 100</span>
                        </span>
                        {r.jobMatchScore !== null && (
                          <span className="flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#0e7c7b] text-[#0e7c7b] dark:border-teal-400 dark:text-teal-300">
                            <span className="text-lg font-extrabold leading-none">{r.jobMatchScore}</span>
                            <span className="text-[9px] font-medium opacity-80">match</span>
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
                          {r.fileName}
                          {r.jobTitle ? ` · ${r.jobTitle}` : ""}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(r.createdAt)} ·{" "}
                          {r.categoryScores.map((c) => `${c.points}/${c.max}`).join(" · ")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => void openOne(r.id)}
                          className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
                        >
                          <Eye className="h-4 w-4" /> {t("Open", "খোলো")}
                        </button>
                        <button
                          onClick={() => void deleteOne(r.id)}
                          aria-label={t("Delete report", "Report মুছো")}
                          className="flex items-center rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-500/30 dark:text-red-300 dark:hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {comparePair && (
            <CompareView pair={comparePair} lang={lang} formatDate={formatDate} />
          )}
        </div>

        {openReport && (
          <div id="open-report" className="mt-10">
            <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between">
              <h2 className="text-lg font-bold text-[#0b1f3a] dark:text-slate-50">
                {openReport.fileName} · {formatDate(openReport.createdAt)}
              </h2>
              <button
                onClick={() => setOpenReport(null)}
                aria-label={t("Close report", "Report বন্ধ করো")}
                className="rounded-full bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 dark:bg-slate-700/60 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <Report report={{ ...openReport.report, parsedText: "" }} lang={lang} />
          </div>
        )}
      </section>
    </main>
  );
}

function CompareView({
  pair,
  lang,
  formatDate,
}: {
  pair: [SavedReport, SavedReport];
  lang: Lang;
  formatDate: (iso: string) => string;
}) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const [older, newer] = pair;

  const olderChecks = new Map(older.checksSummary.map((c) => [c.id, c]));
  const fixed = newer.checksSummary.filter(
    (c) => c.status === "pass" && olderChecks.get(c.id) && olderChecks.get(c.id)!.status !== "pass"
  );
  const broken = newer.checksSummary.filter(
    (c) => c.status !== "pass" && olderChecks.get(c.id)?.status === "pass"
  );

  const olderMatched = new Set(older.matchedKeywords.map((k) => k.name));
  const newerMatched = new Set(newer.matchedKeywords.map((k) => k.name));
  const gainedKeywords = [...newerMatched].filter((k) => !olderMatched.has(k));
  const lostKeywords = [...olderMatched].filter((k) => !newerMatched.has(k));
  const bothHadJd = older.jobMatchScore !== null && newer.jobMatchScore !== null;

  const scoreRow = (
    label: string,
    oldVal: number | null,
    newVal: number | null
  ) => (
    <div className="flex items-center justify-between border-b border-slate-100 py-2.5 text-sm last:border-0 dark:border-slate-700/50">
      <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <span className="flex items-center gap-3 font-semibold text-[#0b1f3a] dark:text-slate-100">
        {oldVal ?? "—"} → {newVal ?? "—"}
        {oldVal !== null && newVal !== null && <Delta value={newVal - oldVal} />}
      </span>
    </div>
  );

  return (
    <div id="compare" className={`mt-8 ${card}`}>
      <h2 className="text-lg font-bold text-[#0b1f3a] dark:text-slate-50">
        {t("Version compare", "Version তুলনা")}
      </h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {formatDate(older.createdAt)} ({older.fileName}) → {formatDate(newer.createdAt)} ({newer.fileName})
      </p>

      <div className="mt-4">
        {scoreRow(t("General Score", "General Score"), older.generalScore, newer.generalScore)}
        {scoreRow(t("Job Match Score", "Job Match Score"), older.jobMatchScore, newer.jobMatchScore)}
        {newer.categoryScores.map((cat) => {
          const old = older.categoryScores.find((c) => c.id === cat.id);
          return (
            <div key={cat.id}>
              {scoreRow(cat.title[lang], old ? old.points : null, cat.points)}
            </div>
          );
        })}
      </div>

      {fixed.length > 0 && (
        <div className="mt-5">
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            {t("Fixed since then", "এরপর ঠিক হয়েছে")} ({fixed.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {fixed.map((c) => (
              <span
                key={c.id}
                className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
              >
                {c.title[lang]}
              </span>
            ))}
          </div>
        </div>
      )}

      {broken.length > 0 && (
        <div className="mt-5">
          <p className="text-sm font-bold text-red-700 dark:text-red-300">
            {t("Newly broken", "নতুন করে ভেঙেছে")} ({broken.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {broken.map((c) => (
              <span
                key={c.id}
                className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30"
              >
                {c.title[lang]}
              </span>
            ))}
          </div>
        </div>
      )}

      {bothHadJd && (gainedKeywords.length > 0 || lostKeywords.length > 0) && (
        <div className="mt-5 space-y-3">
          {gainedKeywords.length > 0 && (
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <span className="font-bold text-emerald-700 dark:text-emerald-300">
                {t("Keywords gained:", "নতুন মিলেছে:")}
              </span>{" "}
              {gainedKeywords.join(", ")}
            </p>
          )}
          {lostKeywords.length > 0 && (
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <span className="font-bold text-red-700 dark:text-red-300">
                {t("Keywords lost:", "হারিয়েছে:")}
              </span>{" "}
              {lostKeywords.join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
