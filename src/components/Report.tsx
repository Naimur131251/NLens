"use client";

import { CheckCircle2, AlertTriangle, XCircle, Eye, Wrench, Target, ShieldAlert } from "lucide-react";
import type { AtsCategory, AtsCheck, AtsReport, CheckStatus, Lang, PriorityFix, ToolReport } from "@/lib/types";
import { ImproveButton } from "@/components/Rewrite";
import { Wand2 } from "lucide-react";

const STATUS_ICON: Record<CheckStatus, React.ReactNode> = {
  pass: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />,
  warn: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />,
  fail: <XCircle className="h-5 w-5 shrink-0 text-red-500" />,
};

const card = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-700/60 dark:bg-[#0e2238]";
const heading = "text-lg font-bold text-[#0b1f3a] dark:text-slate-50";

function scoreLabel(score: number, lang: Lang) {
  if (score >= 85) return lang === "bn" ? "খুব ভালো — ATS-এর জন্য তৈরি" : "Excellent — ATS-ready";
  if (score >= 70) return lang === "bn" ? "ভালো — অল্প কিছু ঠিক করলেই হবে" : "Good — a few fixes needed";
  if (score >= 50) return lang === "bn" ? "মাঝারি — গুরুত্বপূর্ণ জায়গায় ঘাটতি আছে" : "Fair — important gaps to fix";
  return lang === "bn" ? "দুর্বল — আগে নিচের ঠিকগুলো করো" : "Weak — start with the fixes below";
}

export function ScoreCircle({ score, label }: { score: number; label?: string }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;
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
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-[#0b1f3a] dark:text-slate-50">{score}</span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">/ 100</span>
        </div>
      </div>
      {label && (
        <p className="mt-2 text-center text-sm font-bold text-[#0b1f3a] dark:text-slate-100">{label}</p>
      )}
    </div>
  );
}

function CategoryBars({ categories, lang }: { categories: AtsCategory[]; lang: Lang }) {
  return (
    <div className="space-y-3">
      {categories.map((cat) => (
        <div key={cat.id}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-300">{cat.title[lang]}</span>
            <span className="font-semibold text-[#0b1f3a] dark:text-slate-100">
              {cat.points}/{cat.max}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/60">
            <div
              className="h-full rounded-full bg-[#0e7c7b] transition-all dark:bg-teal-400"
              style={{ width: `${(cat.points / cat.max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function PriorityFixList({ fixes, lang }: { fixes: PriorityFix[]; lang: Lang }) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  if (!fixes.length) return null;
  return (
    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm sm:p-8 dark:border-amber-500/30 dark:bg-amber-500/10">
      <h3 className={`flex items-center gap-2 ${heading}`}>
        <Wrench className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        {t("Fix these first", "আগে এগুলো ঠিক করো")}
      </h3>
      <ol className="mt-4 space-y-3">
        {fixes.map((fix, i) => (
          <li key={fix.checkId} className="flex gap-3 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b1f3a] text-xs font-bold text-white dark:bg-teal-500 dark:text-[#081426]">
              {i + 1}
            </span>
            <span className="text-slate-800 dark:text-slate-200">
              <strong>{fix.title[lang]}</strong>
              <span className="ml-2 rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-red-600 dark:bg-slate-800 dark:text-red-400">
                −{fix.lostPoints}
              </span>
              <br />
              {fix.fix[lang]}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CheckList({ checks, lang }: { checks: AtsCheck[]; lang: Lang }) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  return (
    <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-700/50">
      {checks.map((check) => (
        <li key={check.id} className="flex gap-3 py-3">
          {STATUS_ICON[check.status]}
          <div className="flex-1 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold text-slate-800 dark:text-slate-100">{check.title[lang]}</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {check.points}/{check.max}
              </span>
            </div>
            <p className="mt-0.5 text-slate-600 dark:text-slate-300">{check.message[lang]}</p>
            {check.status !== "pass" && check.fix && (
              <p className="mt-1 font-medium text-[#0e7c7b] dark:text-teal-300">
                {t("Fix: ", "ঠিক করো: ")}
                {check.fix[lang]}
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
  lang,
  titleEn,
  titleBn,
  subtitle,
}: {
  report: ToolReport;
  lang: Lang;
  titleEn: string;
  titleBn: string;
  subtitle?: string;
}) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  return (
    <div className="mt-6">
      <div className={card}>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <ScoreCircle score={report.score} />
          <div className="w-full flex-1 text-center sm:text-left">
            <h3 className="text-xl font-bold text-[#0b1f3a] dark:text-slate-50">{t(titleEn, titleBn)}</h3>
            <p className="mt-1 text-sm font-medium text-[#0e7c7b] dark:text-teal-300">
              {scoreLabel(report.score, lang)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {subtitle ?? `${report.stats.words} ${t("words", "শব্দ")}`}
            </p>
          </div>
        </div>
        <CheckList checks={report.checks} lang={lang} />
      </div>
      <PriorityFixList fixes={report.priorityFixes} lang={lang} />
    </div>
  );
}

export default function Report({ report, lang }: { report: AtsReport; lang: Lang }) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const match = report.jobMatch;

  return (
    <section id="report" className="mx-auto w-full max-w-5xl px-4 pb-16">
      {/* Score summary */}
      <div className={card}>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <div className="flex flex-wrap items-start justify-center gap-6">
            <ScoreCircle
              score={report.score}
              label={match ? t("General Score", "General Score") : undefined}
            />
            {match && (
              <ScoreCircle score={match.score} label={t("Job Match Score", "Job Match Score")} />
            )}
          </div>
          <div className="w-full flex-1">
            <h2 className="text-center text-xl font-bold text-[#0b1f3a] dark:text-slate-50 sm:text-left">
              {match
                ? t("Your ATS scores", "তোমার ATS score")
                : t("Your ATS General Score", "তোমার ATS General Score")}
            </h2>
            <p className="mt-1 text-center text-sm font-medium text-[#0e7c7b] dark:text-teal-300 sm:text-left">
              {scoreLabel(report.score, lang)}
            </p>
            <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left">
              {report.stats.words} {t("words", "শব্দ")}
              {report.stats.pages ? ` · ${report.stats.pages} ${t("page(s)", "page")}` : ""}
              {` · ${report.stats.bullets} bullets · ${report.stats.skillsDetected} ${t("skills detected", "skill পাওয়া গেছে")}`}
            </p>
            {match && (
              <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left">
                {t(
                  "General Score and Job Match Score are separate — each is out of 100.",
                  "General Score আর Job Match Score আলাদা — প্রতিটাই ১০০-এর মধ্যে।"
                )}
              </p>
            )}
            <div className="mt-5">
              <CategoryBars categories={report.categories} lang={lang} />
            </div>
          </div>
        </div>
      </div>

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
              ? t(
                  `Warning: this job post shows HIGH fake-job risk (${report.jobPostRisk.riskScore}/100). Do not pay any fee or send NID/bank details.`,
                  `সতর্কতা: এই job post-এ ভুয়া job-এর ঝুঁকি বেশি (${report.jobPostRisk.riskScore}/100)। কোনো fee দিও না, NID/bank তথ্য পাঠিও না।`
                )
              : t(
                  `Caution: this job post shows some fake-job signals (risk ${report.jobPostRisk.riskScore}/100). Verify the company before applying.`,
                  `সাবধান: এই job post-এ ভুয়া job-এর কিছু সংকেত আছে (ঝুঁকি ${report.jobPostRisk.riskScore}/100)। Apply করার আগে company যাচাই করো।`
                )}
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
            {report.jobPostRisk.redFlags.slice(0, 4).map((f) => (
              <li key={f.id}>
                <strong>{f.title[lang]}</strong>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {t(
              "Full check with safety checklist: More checks → Fake job? tab below.",
              "নিরাপত্তা checklistসহ পুরো check: নিচে More checks → ভুয়া job? tab-এ।"
            )}
          </p>
        </div>
      )}

      <PriorityFixList fixes={report.priorityFixes} lang={lang} />

      {/* Job match detail */}
      {match && (
        <div className={`mt-6 ${card}`}>
          <h3 className={`flex items-center gap-2 ${heading}`}>
            <Target className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
            {t("Job match detail", "Job match-এর বিস্তারিত")}
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
              {match.score}/100
            </span>
          </h3>
          {(match.detectedTitle || match.requiredYears !== null) && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {match.detectedTitle &&
                `${t("Detected job title", "পাওয়া job title")}: ${match.detectedTitle}`}
              {match.detectedTitle && match.requiredYears !== null ? " · " : ""}
              {match.requiredYears !== null &&
                `${t("Experience asked", "চাওয়া অভিজ্ঞতা")}: ${match.requiredYears}+ ${t("years", "বছর")} · ${t("Your resume shows", "তোমার resume-তে")}: ${match.resumeYears === null ? t("not stated clearly", "পরিষ্কার বলা নেই") : `~${match.resumeYears} ${t("years", "বছর")}`}`}
            </p>
          )}

          <div className="mt-5">
            <CategoryBars categories={match.categories} lang={lang} />
          </div>

          {match.matchedKeywords.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {t("Matched keywords", "মিলে যাওয়া keyword")} ({match.matchedKeywords.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {match.matchedKeywords.map((k) => (
                  <span
                    key={k.name}
                    className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
                  >
                    {k.name}
                    {k.importance === "preferred" && (
                      <span className="ml-1 font-normal opacity-70">({t("preferred", "preferred")})</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {match.missingKeywords.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-bold text-red-700 dark:text-red-300">
                {t("Missing keywords — most important first", "নেই এমন keyword — জরুরিগুলো আগে")} (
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
                      <span className="ml-1 font-normal opacity-70">({t("preferred", "preferred")})</span>
                    )}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {t(
                  "Only add missing keywords for skills you truly have — never copy the job post word for word.",
                  "যে skill সত্যিই পারো শুধু সেগুলোর keyword যোগ করো — job post হুবহু copy করো না।"
                )}
              </p>
            </div>
          )}

          {match.stuffingWarnings.length > 0 && (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              {t(
                `Keyword stuffing warning: ${match.stuffingWarnings.join(", ")} appears unnaturally often. ATS and recruiters penalise this.`,
                `Keyword stuffing সতর্কতা: ${match.stuffingWarnings.join(", ")} অস্বাভাবিকভাবে বারবার এসেছে। ATS আর recruiter দুজনেই এতে নম্বর কাটে।`
              )}
            </p>
          )}

          <CheckList checks={match.categories.flatMap((c) => c.checks)} lang={lang} />
        </div>
      )}

      {match && <PriorityFixList fixes={match.priorityFixes} lang={lang} />}

      {/* Weak bullets with one-click improve (Phase 4) */}
      {report.weakBullets && report.weakBullets.length > 0 && (
        <div className={`mt-6 ${card}`}>
          <h3 className={`flex items-center gap-2 ${heading}`}>
            <Wand2 className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
            {t("Weak bullets — improve them", "দুর্বল bullet — ঠিক করে নাও")}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t(
              "These bullets have no strong action verb, no number, or a weak phrase. Tap Improve for stronger versions — never invent numbers, fill in your real ones.",
              "এই bulletগুলোতে শক্তিশালী action verb নেই, সংখ্যা নেই, অথবা দুর্বল লেখা আছে। Improve চাপলে শক্তিশালী version পাবে — বানানো সংখ্যা নয়, নিজের বাস্তব সংখ্যা বসাও।"
            )}
          </p>
          <ul className="mt-4 space-y-4">
            {report.weakBullets.map((bullet, i) => (
              <li key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700/60">
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">• {bullet}</p>
                <ImproveButton text={bullet} lang={lang} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Full checklist grouped by category */}
      {report.categories.map((cat) => (
        <div key={cat.id} className={`mt-6 ${card}`}>
          <h3 className={heading}>
            {cat.title[lang]}{" "}
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
              {cat.points}/{cat.max}
            </span>
          </h3>
          <CheckList checks={cat.checks} lang={lang} />
        </div>
      ))}

      {/* What ATS sees (hidden for saved reports — resume text is not stored) */}
      {report.parsedText ? (
      <div className={`mt-6 ${card}`}>
        <h3 className={`flex items-center gap-2 ${heading}`}>
          <Eye className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
          {t("What ATS sees", "ATS যা দেখছে")}
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t(
            "This is the plain text ATS extracts from your resume. If something looks missing or scrambled here, ATS cannot use it.",
            "ATS তোমার resume থেকে এই সাধারণ লেখাটাই বের করে। এখানে কিছু বাদ বা এলোমেলো দেখালে ATS সেটা ব্যবহার করতে পারবে না।"
          )}
        </p>
        <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-[#0b1f3a] p-4 text-xs leading-relaxed text-slate-100 dark:bg-[#050f1e] dark:ring-1 dark:ring-slate-700/60">
          {report.parsedText}
        </pre>
      </div>
      ) : (
        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          {t(
            "Saved report — your resume text was not stored, so the “What ATS sees” preview is only shown right after a check.",
            "Saved report — resume-এর লেখা save করা হয়নি, তাই “ATS যা দেখছে” preview শুধু check-এর পরপরই দেখা যায়।"
          )}
        </p>
      )}

      <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        {t(
          "These scores are estimates based on common ATS rules — they are not a guarantee of getting a job or an interview.",
          "এই scoreগুলো সাধারণ ATS নিয়মের উপর ভিত্তি করে estimate — চাকরি বা interview পাওয়ার প্রতিশ্রুতি না।"
        )}
      </p>
    </section>
  );
}
