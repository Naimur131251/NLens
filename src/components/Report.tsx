"use client";

import { useEffect, useState } from "react";

import { CheckCircle2, AlertTriangle, XCircle, Eye, Wrench, Target, ShieldAlert, Share2, ImageDown, Copy, Check } from "lucide-react";
import type { AtsCategory, AtsCheck, AtsReport, CheckStatus, PriorityFix, ToolReport } from "@/lib/types";
import { buildShareText, scoreCardBlob } from "@/lib/shareCard";
import { ImproveButton } from "@/components/Rewrite";
import { Wand2 } from "lucide-react";

const STATUS_ICON: Record<CheckStatus, React.ReactNode> = {
  pass: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />,
  warn: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />,
  fail: <XCircle className="h-5 w-5 shrink-0 text-red-500" />,
};

const card = "anim-fade-rise rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-700/60 dark:bg-[#0e2238]";
const heading = "text-lg font-bold text-[#0b1f3a] dark:text-slate-50";

function scoreLabel(score: number) {
  if (score >= 85) return "Excellent — ATS-ready";
  if (score >= 70) return "Good — a few fixes needed";
  if (score >= 50) return "Fair — important gaps to fix";
  return "Weak — start with the fixes below";
}

function useCountUp(target: number) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return value;
}

export function ScoreCircle({ score, label }: { score: number; label?: string }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const shown = useCountUp(score);
  const filled = (shown / 100) * circumference;
  const color = score >= 85 ? "#059669" : score >= 70 ? "#0e7c7b" : score >= 50 ? "#d97706" : "#dc2626";
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-36 w-36">
        <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-slate-200 dark:stroke-slate-700" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${circumference}`}
            className="score-ring"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-[#0b1f3a] dark:text-slate-50">{shown}</span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">/ 100</span>
        </div>
      </div>
      {label && (
        <p className="mt-2 text-center text-sm font-bold text-[#0b1f3a] dark:text-slate-100">{label}</p>
      )}
    </div>
  );
}

function CategoryBars({ categories }: { categories: AtsCategory[] }) {
  return (
    <div className="space-y-3">
      {categories.map((cat, i) => (
        <div key={cat.id}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-300">{cat.title}</span>
            <span className="font-semibold text-[#0b1f3a] dark:text-slate-100">
              {cat.points}/{cat.max}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/60">
            <div
              className="anim-bar h-full rounded-full bg-[#0e7c7b] dark:bg-teal-400"
              style={
                {
                  width: `${(cat.points / cat.max) * 100}%`,
                  "--anim-delay": `${i * 90}ms`,
                } as React.CSSProperties
              }
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function PriorityFixList({ fixes }: { fixes: PriorityFix[] }) {
  if (!fixes.length) return null;
  return (
    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm sm:p-8 dark:border-amber-500/30 dark:bg-amber-500/10">
      <h3 className={`flex items-center gap-2 ${heading}`}>
        <Wrench className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        {"Fix these first"}
      </h3>
      <ol className="mt-4 space-y-3">
        {fixes.map((fix, i) => (
          <li key={fix.checkId} className="flex gap-3 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b1f3a] text-xs font-bold text-white dark:bg-teal-500 dark:text-[#081426]">
              {i + 1}
            </span>
            <span className="text-slate-800 dark:text-slate-200">
              <strong>{fix.title}</strong>
              <span className="ml-2 rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-red-600 dark:bg-slate-800 dark:text-red-400">
                −{fix.lostPoints}
              </span>
              <br />
              {fix.fix}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CheckList({ checks }: { checks: AtsCheck[] }) {
  return (
    <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-700/50">
      {checks.map((check, i) => (
        <li
          key={check.id}
          className="anim-fade-rise flex gap-3 py-3"
          style={{ "--anim-delay": `${Math.min(i, 10) * 45}ms` } as React.CSSProperties}
        >
          {STATUS_ICON[check.status]}
          <div className="flex-1 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold text-slate-800 dark:text-slate-100">{check.title}</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {check.points}/{check.max}
              </span>
            </div>
            <p className="mt-0.5 text-slate-600 dark:text-slate-300">{check.message}</p>
            {check.status !== "pass" && check.fix && (
              <p className="mt-1 font-medium text-[#0e7c7b] dark:text-teal-300">
                {"Fix: "}
                {check.fix}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ToolReportView({
  report,
  title,
  subtitle,
}: {
  report: ToolReport;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mt-6">
      <div className={card}>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <ScoreCircle score={report.score} />
          <div className="w-full flex-1 text-center sm:text-left">
            <h3 className="text-xl font-bold text-[#0b1f3a] dark:text-slate-50">{title}</h3>
            <p className="mt-1 text-sm font-medium text-[#0e7c7b] dark:text-teal-300">
              {scoreLabel(report.score)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {subtitle ?? `${report.stats.words} ${"words"}`}
            </p>
          </div>
        </div>
        <CheckList checks={report.checks} />
      </div>
      <PriorityFixList fixes={report.priorityFixes} />
    </div>
  );
}

function ShareScore({ report }: { report: AtsReport }) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function downloadCard() {
    setError(null);
    setDownloading(true);
    try {
      const blob = await scoreCardBlob(report);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "nlens-score.png";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Could not create the score card image in this browser.");
    } finally {
      setDownloading(false);
    }
  }

  async function copyShareText() {
    const text = buildShareText(report);
    setError(null);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Older browsers / non-secure contexts: temporary textarea fallback.
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!ok) throw new Error("copy failed");
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Copy failed — your browser blocked clipboard access.");
    }
  }

  const btn =
    "flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-60";

  return (
    <div className={`mt-6 ${card}`}>
      <h3 className={`flex items-center gap-2 ${heading}`}>
        <Share2 className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
        {"Share your score"}
      </h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {"Download a score card image or copy a ready-made post for LinkedIn. The card shows scores only — no name and nothing from your resume."}
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={() => void downloadCard()}
          disabled={downloading}
          className={`${btn} bg-[#0e7c7b] text-white shadow-sm hover:bg-[#0a6363] hover:shadow-md dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400`}
        >
          <ImageDown className="h-4 w-4" />
          {downloading ? "Creating card…" : "Download score card (PNG)"}
        </button>
        <button
          onClick={() => void copyShareText()}
          className={`${btn} border border-slate-300 text-slate-700 hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300`}
        >
          {copied ? <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy share text"}
        </button>
      </div>
      {error && (
        <p className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

export default function Report({ report }: { report: AtsReport }) {
  const match = report.jobMatch;

  return (
    <section id="report" className="mx-auto w-full max-w-5xl px-4 pb-16">
      {/* Score summary */}
      <div className={card}>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <div className="flex flex-wrap items-start justify-center gap-6">
            <ScoreCircle
              score={report.score}
              label={match ? "General Score" : undefined}
            />
            {match && (
              <ScoreCircle score={match.score} label={"Job Match Score"} />
            )}
          </div>
          <div className="w-full flex-1">
            <h2 className="text-center text-xl font-bold text-[#0b1f3a] dark:text-slate-50 sm:text-left">
              {match
                ? "Your ATS scores"
                : "Your ATS General Score"}
            </h2>
            <p className="mt-1 text-center text-sm font-medium text-[#0e7c7b] dark:text-teal-300 sm:text-left">
              {scoreLabel(report.score)}
            </p>
            <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left">
              {`${report.stats.words} words`}
              {report.stats.pages ? ` · ${report.stats.pages} ${"page(s)"}` : ""}
              {` · ${report.stats.bullets} bullets · ${report.stats.skillsDetected} ${"skills detected"}`}
            </p>
            {match && (
              <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left">
                {"General Score and Job Match Score are separate — each is out of 100."}
              </p>
            )}
            <div className="mt-5">
              <CategoryBars categories={report.categories} />
            </div>
          </div>
        </div>
      </div>

      <ShareScore report={report} />

      {report.jobPostRisk && report.jobPostRisk.riskLevel !== "low" && (
        <div
          className={`mt-6 rounded-2xl border p-5 shadow-sm sm:p-6 ${
            report.jobPostRisk.riskLevel === "high"
              ? "border-red-300 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10"
              : "border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10"
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-extrabold text-red-800 dark:text-red-200">
            <ShieldAlert className="h-5 w-5" />
            {report.jobPostRisk.riskLevel === "high"
              ? `Warning: this job post shows HIGH fake-job risk (${report.jobPostRisk.riskScore}/100). Do not pay any fee or send NID/bank details.`
              : `Caution: this job post shows some fake-job signals (risk ${report.jobPostRisk.riskScore}/100). Verify the company before applying.`}
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
            {report.jobPostRisk.redFlags.slice(0, 4).map((f) => (
              <li key={f.id}>
                <strong>{f.title}</strong>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {"Full check with safety checklist: More checks → Fake job? tab below."}
          </p>
        </div>
      )}

      <PriorityFixList fixes={report.priorityFixes} />

      {/* Job match detail */}
      {match && (
        <div className={`mt-6 ${card}`}>
          <h3 className={`flex items-center gap-2 ${heading}`}>
            <Target className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
            {"Job match detail"}
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
              {match.score}/100
            </span>
          </h3>
          {(match.detectedTitle || match.requiredYears !== null) && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {match.detectedTitle &&
                `${"Detected job title"}: ${match.detectedTitle}`}
              {match.detectedTitle && match.requiredYears !== null ? " · " : ""}
              {match.requiredYears !== null &&
                `${"Experience asked"}: ${match.requiredYears}+ ${"years"} · ${"Your resume shows"}: ${match.resumeYears === null ? "not stated clearly" : `~${match.resumeYears} ${"years"}`}`}
            </p>
          )}

          <div className="mt-5">
            <CategoryBars categories={match.categories} />
          </div>

          {match.matchedKeywords.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {"Matched keywords"} ({match.matchedKeywords.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {match.matchedKeywords.map((k) => (
                  <span
                    key={k.name}
                    className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
                  >
                    {k.name}
                    {k.importance === "preferred" && (
                      <span className="ml-1 font-normal opacity-70">({"preferred"})</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {match.missingKeywords.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-bold text-red-700 dark:text-red-300">
                {"Missing keywords — most important first"} (
                {match.missingKeywords.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {match.missingKeywords.map((k) => (
                  <span
                    key={k.name}
                    className={
                      k.importance === "required"
                        ? "rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30"
                        : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30"
                    }
                  >
                    {k.name}
                    {k.importance === "preferred" && (
                      <span className="ml-1 font-normal opacity-70">({"preferred"})</span>
                    )}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {"Only add missing keywords for skills you truly have — never copy the job post word for word."}
              </p>
            </div>
          )}

          {match.stuffingWarnings.length > 0 && (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              {`Keyword stuffing warning: ${match.stuffingWarnings.join(", ")} appears unnaturally often. ATS and recruiters penalise this.`}
            </p>
          )}

          <CheckList checks={match.categories.flatMap((c) => c.checks)} />
        </div>
      )}

      {match && <PriorityFixList fixes={match.priorityFixes} />}

      {/* Weak bullets with one-click improve (Phase 4) */}
      {report.weakBullets && report.weakBullets.length > 0 && (
        <div className={`mt-6 ${card}`}>
          <h3 className={`flex items-center gap-2 ${heading}`}>
            <Wand2 className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
            {"Weak bullets — improve them"}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {"These bullets have no strong action verb, no number, or a weak phrase. Tap Improve for stronger versions — never invent numbers, fill in your real ones."}
          </p>
          <ul className="mt-4 space-y-4">
            {report.weakBullets.map((bullet, i) => (
              <li key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700/60">
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">• {bullet}</p>
                <ImproveButton text={bullet} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Full checklist grouped by category */}
      {report.categories.map((cat) => (
        <div key={cat.id} className={`mt-6 ${card}`}>
          <h3 className={heading}>
            {cat.title}{" "}
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
              {cat.points}/{cat.max}
            </span>
          </h3>
          <CheckList checks={cat.checks} />
        </div>
      ))}

      {/* What ATS sees */}
      {report.parsedText ? (
      <div className={`mt-6 ${card}`}>
        <h3 className={`flex items-center gap-2 ${heading}`}>
          <Eye className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
          {"What ATS sees"}
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {"This is the plain text ATS extracts from your resume. If something looks missing or scrambled here, ATS cannot use it."}
        </p>
        <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-[#0b1f3a] p-4 text-xs leading-relaxed text-slate-100 dark:bg-[#050f1e] dark:ring-1 dark:ring-slate-700/60">
          {report.parsedText}
        </pre>
      </div>
      ) : (
        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          {"The “What ATS sees” preview is not available for this report."}
        </p>
      )}

      <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        {"These scores are estimates based on common ATS rules — they are not a guarantee of getting a job or an interview."}
      </p>
    </section>
  );
}
