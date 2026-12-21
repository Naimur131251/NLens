"use client";

import { useState } from "react";
import { Wand2, Copy, Check, Loader2, Sparkles, ListChecks } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Lang, RewriteResult } from "@/lib/types";

export async function fetchRewrite(
  type: "bullet" | "summary",
  text: string,
  jobTitle?: string,
  jobDescription?: string
): Promise<RewriteResult> {
  const res = await apiFetch("/api/ai/rewrite", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type,
      text,
      ...(jobTitle ? { jobTitle } : {}),
      ...(jobDescription ? { jobDescription } : {}),
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || "Rewrite failed");
  }
  return { mode: data.mode, notice: data.notice || null, options: data.options || [] };
}

export function RewriteOptions({
  result,
  lang,
  onUse,
}: {
  result: RewriteResult;
  lang: Lang;
  onUse?: (text: string) => void;
}) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const [copied, setCopied] = useState<number | null>(null);

  async function copy(text: string, i: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      // clipboard unavailable — user can select the text manually
    }
  }

  return (
    <div className="mt-3">
      <p
        className={`flex items-center gap-1.5 text-xs font-bold ${
          result.mode === "ai"
            ? "text-[#0e7c7b] dark:text-teal-300"
            : "text-amber-700 dark:text-amber-300"
        }`}
      >
        {result.mode === "ai" ? <Sparkles className="h-3.5 w-3.5" /> : <ListChecks className="h-3.5 w-3.5" />}
        {result.mode === "ai"
          ? t("AI suggestions (Gemini) — check every fact before using", "AI suggestion (Gemini) — ব্যবহারের আগে প্রতিটা তথ্য যাচাই করো")
          : t(
              "Rule-based suggestions — add GEMINI_API_KEY on the server for AI rewrite",
              "Rule-based suggestion — AI rewrite চাইলে server-এ GEMINI_API_KEY যোগ করো"
            )}
      </p>
      {result.notice && result.mode !== "ai" && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{result.notice[lang]}</p>
      )}
      <div className="mt-2 space-y-2">
        {result.options.map((opt, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700/60 dark:bg-slate-800/40"
          >
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">{opt.text}</p>
            {opt.noteBn && (
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {lang === "bn" ? opt.noteBn : opt.noteBn}
              </p>
            )}
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => void copy(opt.text, i)}
                className="flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
              >
                {copied === i ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied === i ? t("Copied", "Copy হয়েছে") : t("Copy", "Copy করো")}
              </button>
              {onUse && (
                <button
                  onClick={() => onUse(opt.text)}
                  className="flex items-center gap-1 rounded-full bg-[#0e7c7b] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#0a6363] dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  {t("Use this", "এটা ব্যবহার করো")}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {t(
          "Bracket parts like [X users] are placeholders — replace them with your real numbers. Never invent metrics.",
          "[X users]-এর মতো bracket অংশ placeholder — নিজের বাস্তব সংখ্যা বসাও। বানানো সংখ্যা কখনো লিখো না।"
        )}
      </p>
    </div>
  );
}

// Inline "Improve" button used in the report (weak bullets) and the builder.
export function ImproveButton({
  text,
  type = "bullet",
  lang,
  jobTitle,
  jobDescription,
  onUse,
}: {
  text: string;
  type?: "bullet" | "summary";
  lang: Lang;
  jobTitle?: string;
  jobDescription?: string;
  onUse?: (text: string) => void;
}) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    if (result || loading) return;
    if (text.trim().length < 15) {
      setError(t("Write a bit more first, then improve it.", "আগে আরেকটু লেখো, তারপর ঠিক করো।"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchRewrite(type, text, jobTitle, jobDescription));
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
    <div className="mt-1.5">
      <button
        onClick={() => void toggle()}
        className="flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-[#0e7c7b] transition hover:border-[#0e7c7b] dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:border-teal-400"
      >
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
        {loading ? t("Improving…", "ঠিক করা হচ্ছে…") : t("Improve", "ঠিক করে দাও")}
      </button>
      {open && error && <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
      {open && result && (
        <RewriteOptions
          result={result}
          lang={lang}
          onUse={
            onUse
              ? (chosen) => {
                  onUse(chosen);
                  setOpen(false);
                  setResult(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
