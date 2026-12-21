"use client";

import { CheckCircle2, AlertTriangle, XCircle, Eye, Wrench } from "lucide-react";
import type { AtsReport, CheckStatus, Lang } from "@/lib/types";

const STATUS_ICON: Record<CheckStatus, React.ReactNode> = {
  pass: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />,
  warn: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />,
  fail: <XCircle className="h-5 w-5 shrink-0 text-red-500" />,
};

function scoreLabel(score: number, lang: Lang) {
  if (score >= 85) return lang === "bn" ? "খুব ভালো — ATS-এর জন্য তৈরি" : "Excellent — ATS-ready";
  if (score >= 70) return lang === "bn" ? "ভালো — অল্প কিছু ঠিক করলেই হবে" : "Good — a few fixes needed";
  if (score >= 50) return lang === "bn" ? "মাঝারি — গুরুত্বপূর্ণ জায়গায় ঘাটতি আছে" : "Fair — important gaps to fix";
  return lang === "bn" ? "দুর্বল — আগে নিচের ঠিকগুলো করো" : "Weak — start with the fixes below";
}

function ScoreCircle({ score }: { score: number }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;
  const color = score >= 85 ? "#059669" : score >= 70 ? "#0e7c7b" : score >= 50 ? "#d97706" : "#dc2626";
  return (
    <div className="relative h-36 w-36">
      <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold text-[#0b1f3a]">{score}</span>
        <span className="text-xs font-medium text-slate-500">/ 100</span>
      </div>
    </div>
  );
}

export default function Report({ report, lang }: { report: AtsReport; lang: Lang }) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  return (
    <section id="report" className="mx-auto w-full max-w-5xl px-4 pb-16">
      {/* Score summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <ScoreCircle score={report.score} />
          <div className="w-full flex-1">
            <h2 className="text-center text-xl font-bold text-[#0b1f3a] sm:text-left">
              {t("Your ATS General Score", "তোমার ATS General Score")}
            </h2>
            <p className="mt-1 text-center text-sm font-medium text-[#0e7c7b] sm:text-left">
              {scoreLabel(report.score, lang)}
            </p>
            <p className="mt-1 text-center text-xs text-slate-500 sm:text-left">
              {report.stats.words} {t("words", "শব্দ")}
              {report.stats.pages ? ` · ${report.stats.pages} ${t("page(s)", "page")}` : ""}
              {` · ${report.stats.bullets} bullets · ${report.stats.skillsDetected} ${t("skills detected", "skill পাওয়া গেছে")}`}
            </p>
            <div className="mt-5 space-y-3">
              {report.categories.map((cat) => (
                <div key={cat.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{cat.title[lang]}</span>
                    <span className="font-semibold text-[#0b1f3a]">
                      {cat.points}/{cat.max}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0e7c7b] transition-all"
                      style={{ width: `${(cat.points / cat.max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Priority fixes */}
      {report.priorityFixes.length > 0 && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm sm:p-8">
          <h3 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a]">
            <Wrench className="h-5 w-5 text-amber-600" />
            {t("Fix these first", "আগে এগুলো ঠিক করো")}
          </h3>
          <ol className="mt-4 space-y-3">
            {report.priorityFixes.map((fix, i) => (
              <li key={fix.checkId} className="flex gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b1f3a] text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="text-slate-800">
                  <strong>{fix.title[lang]}</strong>
                  <span className="ml-2 rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-red-600">
                    −{fix.lostPoints}
                  </span>
                  <br />
                  {fix.fix[lang]}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Full checklist grouped by category */}
      {report.categories.map((cat) => (
        <div key={cat.id} className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h3 className="text-lg font-bold text-[#0b1f3a]">
            {cat.title[lang]}{" "}
            <span className="text-sm font-semibold text-slate-400">
              {cat.points}/{cat.max}
            </span>
          </h3>
          <ul className="mt-4 divide-y divide-slate-100">
            {cat.checks.map((check) => (
              <li key={check.id} className="flex gap-3 py-3">
                {STATUS_ICON[check.status]}
                <div className="flex-1 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-800">{check.title[lang]}</span>
                    <span className="text-xs font-semibold text-slate-500">
                      {check.points}/{check.max}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{check.message[lang]}</p>
                  {check.status !== "pass" && check.fix && (
                    <p className="mt-1 font-medium text-[#0e7c7b]">
                      {t("Fix: ", "ঠিক করো: ")}
                      {check.fix[lang]}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {/* What ATS sees */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="flex items-center gap-2 text-lg font-bold text-[#0b1f3a]">
          <Eye className="h-5 w-5 text-[#0e7c7b]" />
          {t("What ATS sees", "ATS যা দেখছে")}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {t(
            "This is the plain text ATS extracts from your resume. If something looks missing or scrambled here, ATS cannot use it.",
            "ATS তোমার resume থেকে এই সাধারণ লেখাটাই বের করে। এখানে কিছু বাদ বা এলোমেলো দেখালে ATS সেটা ব্যবহার করতে পারবে না।"
          )}
        </p>
        <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-[#0b1f3a] p-4 text-xs leading-relaxed text-slate-100">
          {report.parsedText}
        </pre>
      </div>

      <p className="mt-6 text-center text-xs text-slate-500">
        {t(
          "This score is an estimate based on common ATS rules — it is not a guarantee of getting a job or an interview.",
          "এই score সাধারণ ATS নিয়মের উপর ভিত্তি করে একটা estimate — চাকরি বা interview পাওয়ার প্রতিশ্রুতি না।"
        )}
      </p>
    </section>
  );
}
