"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, CheckCircle2, Copy, Check, Download, Loader2, Play,
  ShieldAlert, ShieldCheck, Sparkles, Timer, XCircle, ChevronLeft, ChevronRight, Eye, EyeOff,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  SAMPLE_GENUINE_JOB, SAMPLE_SCAM_JOB, SAMPLE_GAP_RESUME, SAMPLE_JOB_DESCRIPTION, SAMPLE_RESUME,
} from "@/lib/sample";
import type {
  InterviewReport, JobPostReport, Lang, SkillGapReport,
} from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const textareaCls =
  "w-full resize-y rounded-2xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const primaryBtn =
  "mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0a6363] disabled:opacity-60 dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400";
const sampleBtn =
  "mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300";
const errorBox =
  "mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300";
const noteCls = "mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400";

async function postJson<T>(path: string, body: unknown, lang: Lang): Promise<T> {
  const res = await apiFetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(
      lang === "bn"
        ? data?.errorBn || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।"
        : data?.error || "Something went wrong. Please try again."
    );
  }
  return data.report as T;
}

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function CopyButton({ text, lang, labelEn, labelBn }: { text: string; lang: Lang; labelEn: string; labelBn: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          // clipboard unavailable
        }
      }}
      className="flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? (lang === "bn" ? "Copy হয়েছে" : "Copied") : lang === "bn" ? labelBn : labelEn}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Fake job post check
// ---------------------------------------------------------------------------

export function FakeJobTool({ lang }: { lang: Lang }) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const [text, setText] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<JobPostReport | null>(null);

  async function run() {
    setError(null);
    if (text.trim().length < 60) {
      setError(t("Paste the full job post first.", "আগে পুরো job post paste করো।"));
      return;
    }
    setLoading(true);
    try {
      setReport(await postJson<JobPostReport>("/api/check-job-post", {
        text, company, contactEmail: email, jobUrl: url,
      }, lang));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Could not reach the NLens server (port 5000).", "NLens server-এ পৌঁছানো যাচ্ছে না (port 5000)।"));
    } finally {
      setLoading(false);
    }
  }

  const levelStyle = {
    high: "border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200",
    medium: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
    low: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  } as const;
  const levelLabel = {
    high: t("HIGH RISK — do not pay or send documents", "বেশি ঝুঁকি — টাকা বা document পাঠিও না"),
    medium: t("MEDIUM RISK — verify carefully first", "মাঝারি ঝুঁকি — আগে ভালো করে যাচাই করো"),
    low: t("LOW RISK — still verify the company", "কম ঝুঁকি — তবু company যাচাই করো"),
  } as const;

  return (
    <div className="mt-4">
      <p className={noteCls}>
        {t(
          "Paste a job post before you apply. NLens looks for scam signals — fees, bKash/Nagad personal numbers, WhatsApp-only contact, guaranteed jobs, NID/bank details upfront — and trust signals like an official email and website. Signals only, not proof.",
          "Apply করার আগে job post paste করো। NLens প্রতারণার সংকেত খোঁজে — fee, bKash/Nagad personal number, শুধু WhatsApp-এ যোগাযোগ, চাকরির guarantee, আগেভাগে NID/bank তথ্য — আর official email ও website-এর মতো আস্থার সংকেতও। এগুলো সংকেত, প্রমাণ না।"
        )}
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder={t("Paste the full job post here…", "পুরো job post এখানে paste করো…")}
        className={textareaCls}
      />
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={t("Company name (optional)", "Company-র নাম (ইচ্ছা হলে)")} className={inputCls} />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("Contact email (optional)", "যোগাযোগের email (ইচ্ছা হলে)")} className={inputCls} />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t("Job link (optional)", "Job-এর link (ইচ্ছা হলে)")} className={inputCls} />
      </div>
      {error && <p className={errorBox}>{error}</p>}
      <button onClick={() => void run()} disabled={loading} className={primaryBtn}>
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldAlert className="h-5 w-5" />}
        {loading ? t("Checking…", "Check হচ্ছে…") : t("Check this job post", "এই job post check করো")}
      </button>
      <div className="flex gap-2">
        <button onClick={() => setText(SAMPLE_SCAM_JOB)} disabled={loading} className={sampleBtn}>
          <Sparkles className="h-4 w-4" /> {t("Fill a scam sample", "ভুয়া sample বসাও")}
        </button>
        <button onClick={() => setText(SAMPLE_GENUINE_JOB)} disabled={loading} className={sampleBtn}>
          <Sparkles className="h-4 w-4" /> {t("Fill a genuine sample", "আসল sample বসাও")}
        </button>
      </div>

      {report && (
        <div className="mt-6">
          <div className={`rounded-2xl border p-5 ${levelStyle[report.riskLevel]}`}>
            <p className="flex items-center gap-2 text-base font-extrabold">
              {report.riskLevel === "low" ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
              {levelLabel[report.riskLevel]}
              <span className="ml-auto text-sm font-bold">
                {t("Risk", "ঝুঁকি")} {report.riskScore}/100
              </span>
            </p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/70 dark:bg-slate-800/70">
              <div
                className={`h-full rounded-full ${report.riskLevel === "high" ? "bg-red-500" : report.riskLevel === "medium" ? "bg-amber-500" : "bg-emerald-500"}`}
                style={{ width: `${Math.max(report.riskScore, 3)}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed opacity-90">{report.disclaimer[lang]}</p>
          </div>

          {report.redFlags.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-bold text-red-700 dark:text-red-300">
                {t("Red flags found", "বিপদ সংকেত পাওয়া গেছে")} ({report.redFlags.length})
              </p>
              <ul className="mt-2 space-y-2">
                {report.redFlags.map((f) => (
                  <li key={f.id} className="flex gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm dark:border-red-500/30 dark:bg-red-500/10">
                    {f.severity === "high"
                      ? <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                      : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />}
                    <span className="text-slate-800 dark:text-slate-100">
                      <strong>{f.title[lang]}</strong>
                      <br />
                      <span className="text-slate-600 dark:text-slate-300">{f.why[lang]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {report.trustSignals.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {t("Trust signals found", "আস্থার সংকেত পাওয়া গেছে")} ({report.trustSignals.length})
              </p>
              <ul className="mt-2 space-y-2">
                {report.trustSignals.map((s) => (
                  <li key={s.id} className="flex gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-slate-800 dark:text-slate-100">
                      <strong>{s.title[lang]}</strong>
                      <br />
                      <span className="text-slate-600 dark:text-slate-300">{s.why[lang]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700/60">
            <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
              {t("Safety checklist — before you apply", "নিরাপত্তা checklist — apply করার আগে")}
            </p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-200">
              {report.checklist.map((c, i) => (
                <li key={i}>{c[lang]}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skill gap + roadmap
// ---------------------------------------------------------------------------

export function SkillGapTool({ lang, lastResumeText, jobDescription }: {
  lang: Lang; lastResumeText: string; jobDescription: string;
}) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const [resume, setResume] = useState("");
  const [title, setTitle] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<SkillGapReport | null>(null);
  const [done, setDone] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("nlens-roadmap-done") || "[]");
    } catch {
      return [];
    }
  });

  function toggleDone(skill: string) {
    setDone((prev) => {
      const next = prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill];
      try {
        localStorage.setItem("nlens-roadmap-done", JSON.stringify(next));
      } catch {
        // storage unavailable
      }
      return next;
    });
  }

  async function run() {
    setError(null);
    const resumeText = resume.trim() || lastResumeText;
    if (resumeText.trim().length < 120) {
      setError(t("Paste your resume text, or run a resume check above first.", "Resume-এর লেখা paste করো, অথবা আগে উপরে resume check চালাও।"));
      return;
    }
    if (!title.trim() && jd.trim().length < 80 && jobDescription.trim().length < 80) {
      setError(t("Give a target job title and/or paste a job description.", "Target job title দাও আর/অথবা job description paste করো।"));
      return;
    }
    setLoading(true);
    try {
      setReport(await postJson<SkillGapReport>("/api/skill-gap", {
        resumeText,
        jobTitle: title,
        jobDescription: jd.trim() || jobDescription,
      }, lang));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Could not reach the NLens server (port 5000).", "NLens server-এ পৌঁছানো যাচ্ছে না (port 5000)।"));
    } finally {
      setLoading(false);
    }
  }

  const markdown = useMemo(() => {
    if (!report) return "";
    const lines = [
      `# NLens Skill Roadmap${report.jobTitle ? ` — ${report.jobTitle}` : ""}`,
      `Readiness: ${report.readiness}/100 · Gap: ${report.gapPercent}% · Estimated study days: ${report.totalDays}`,
      "",
      `Matched: ${report.matchedSkills.map((s) => s.name).join(", ") || "none"}`,
      "",
    ];
    for (const week of report.roadmap) {
      lines.push(`## Week ${week.week} (day ${week.startDay}-${week.endDay})`);
      for (const s of week.skills) {
        lines.push(`- [${done.includes(s.name) ? "x" : " "}] **${s.name}** (${s.importance}, ~${s.days} days)`);
        lines.push(`  - Learn: ${s.topics.join("; ")}`);
        lines.push(`  - Project: ${s.project}`);
        lines.push(`  - Resource: ${s.resource}`);
      }
      lines.push("");
    }
    return lines.join("\n");
  }, [report, done]);

  return (
    <div className="mt-4">
      <p className={noteCls}>
        {t(
          "See exactly which skills stand between you and your target job, ordered into a week-by-week learning roadmap with a mini project for each skill. Tick skills off as you finish — progress is saved in your browser.",
          "Target job-এর জন্য কোন skillগুলো ঘাটতি আছে হুবহু দেখো, সপ্তাহ অনুযায়ী সাজানো শেখার roadmapসহ — প্রতিটা skill-এর জন্য ছোট projectও আছে। শেষ হলে tick দাও, অগ্রগতি browser-এ save থাকবে।"
        )}
      </p>
      <textarea
        value={resume}
        onChange={(e) => setResume(e.target.value)}
        rows={5}
        placeholder={lastResumeText
          ? t("Leave empty to use the resume you just checked above, or paste another resume text…", "খালি রাখলে উপরে check করা resume-টাই ব্যবহার হবে, অথবা অন্য resume-এর লেখা paste করো…")
          : t("Paste your resume text here…", "Resume-এর লেখা এখানে paste করো…")}
        className={textareaCls}
      />
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("Target job title, e.g. Full-Stack Web Developer", "Target job title, যেমন Full-Stack Web Developer")}
        className={`mt-3 ${inputCls}`}
      />
      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        rows={5}
        placeholder={jobDescription.trim()
          ? t("Leave empty to use the job description above, or paste a job post for an exact gap list…", "খালি রাখলে উপরের job description ব্যবহার হবে, অথবা হুবহু ঘাটতি পেতে job post paste করো…")
          : t("Paste a job post for an exact gap list (optional if title given)…", "হুবহু ঘাটতির list পেতে job post paste করো (title দিলে ইচ্ছা হলে)…")}
        className={`mt-3 ${textareaCls}`}
      />
      {error && <p className={errorBox}>{error}</p>}
      <button onClick={() => void run()} disabled={loading} className={primaryBtn}>
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        {loading ? t("Analysing…", "বিশ্লেষণ হচ্ছে…") : t("Find my skill gap", "আমার skill ঘাটতি বের করো")}
      </button>
      <button
        onClick={() => {
          setResume(SAMPLE_GAP_RESUME);
          setTitle("Full-Stack Web Developer");
          setJd(SAMPLE_JOB_DESCRIPTION);
        }}
        disabled={loading}
        className={sampleBtn}
      >
        <Sparkles className="h-4 w-4" /> {t("Fill sample resume + job", "Sample resume + job বসাও")}
      </button>

      {report && (
        <div className="mt-6">
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700/60">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-base font-extrabold text-[#0b1f3a] dark:text-slate-50">
                {t("Readiness", "প্রস্তুতি")} {report.readiness}/100
                {report.jobTitle ? ` · ${report.jobTitle}` : ""}
              </p>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {t("Gap", "ঘাটতি")} {report.gapPercent}% · ~{report.totalDays} {t("study days", "পড়ার দিন")}
              </p>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/60">
              <div className="h-full rounded-full bg-[#0e7c7b] dark:bg-teal-400" style={{ width: `${report.readiness}%` }} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{report.note[lang]}</p>
            {report.matchedSkills.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  {t("You already have", "তোমার already আছে")} ({report.matchedSkills.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {report.matchedSkills.map((s) => (
                    <span key={s.name} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {report.missingSkills.length > 0 ? (
              <div className="mt-4">
                <p className="text-sm font-bold text-red-700 dark:text-red-300">
                  {t("Missing — learn in this order", "ঘাটতি — এই ক্রমে শেখো")} ({report.missingSkills.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {report.missingSkills.map((s) => (
                    <span
                      key={s.name}
                      className={s.importance === "required"
                        ? "rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30"
                        : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30"}
                    >
                      {s.name} · ~{s.days}d
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                {t("No skill gap for this job — you match everything it asks for. Apply with confidence.", "এই job-এর জন্য কোনো skill ঘাটতি নেই — যা চেয়েছে সবই তোমার আছে। আত্মবিশ্বাস নিয়ে apply করো।")}
              </p>
            )}
          </div>

          {report.roadmap.length > 0 && (
            <>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
                  {t("Week-by-week roadmap", "সপ্তাহ অনুযায়ী roadmap")}
                  <span className="ml-2 font-semibold text-slate-500 dark:text-slate-400">
                    {report.missingSkills.filter((s) => done.includes(s.name)).length}/{report.missingSkills.length} {t("done", "শেষ")}
                  </span>
                </p>
                <span className="flex gap-2">
                  <CopyButton text={markdown} lang={lang} labelEn="Copy roadmap" labelBn="Roadmap copy করো" />
                  <button
                    onClick={() => downloadText("nlens-skill-roadmap.md", markdown)}
                    className="flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
                  >
                    <Download className="h-3.5 w-3.5" /> .md
                  </button>
                </span>
              </div>
              <div className="mt-3 space-y-3">
                {report.roadmap.map((week) => (
                  <div key={week.week} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700/60">
                    <p className="text-sm font-extrabold text-[#0b1f3a] dark:text-slate-50">
                      {t("Week", "সপ্তাহ")} {week.week}
                      <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t("day", "দিন")} {week.startDay}–{week.endDay}
                      </span>
                    </p>
                    <ul className="mt-3 space-y-3">
                      {week.skills.map((s) => {
                        const isDone = done.includes(s.name);
                        return (
                          <li key={s.name} className="flex gap-3 text-sm">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleDone(s.name)}
                              className="mt-1 h-4 w-4 shrink-0 accent-[#0e7c7b]"
                              aria-label={`${s.name} done`}
                            />
                            <span className={isDone ? "opacity-55" : ""}>
                              <strong className={`text-slate-800 dark:text-slate-100 ${isDone ? "line-through" : ""}`}>
                                {s.name}
                              </strong>
                              <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {s.importance === "required" ? t("required", "জরুরি") : t("preferred", "preferred")} · ~{s.days} {t("days", "দিন")}
                              </span>
                              <br />
                              <span className="text-slate-600 dark:text-slate-300">
                                {t("Learn: ", "শেখো: ")}{s.topics.join(" · ")}
                              </span>
                              <br />
                              <span className="text-slate-600 dark:text-slate-300">
                                {t("Project: ", "Project: ")}{s.project}
                              </span>
                              <br />
                              <span className="text-xs text-[#0e7c7b] dark:text-teal-300">
                                {t("Free resource: ", "Free resource: ")}{s.resource}
                              </span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Interview questions + practice mode
// ---------------------------------------------------------------------------

export function InterviewTool({ lang, lastResumeText, jobDescription }: {
  lang: Lang; lastResumeText: string; jobDescription: string;
}) {
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const [resume, setResume] = useState("");
  const [title, setTitle] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [practice, setPractice] = useState(false);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const flat = useMemo(
    () => (report ? report.groups.flatMap((g) => g.questions.map((q) => ({ ...q, group: g.title }))) : []),
    [report]
  );

  useEffect(() => {
    if (!practice) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [practice]);

  async function run() {
    setError(null);
    const resumeText = resume.trim() || lastResumeText;
    if (resumeText.trim().length < 120) {
      setError(t("Paste your resume text, or run a resume check above first.", "Resume-এর লেখা paste করো, অথবা আগে উপরে resume check চালাও।"));
      return;
    }
    setLoading(true);
    try {
      const r = await postJson<InterviewReport>("/api/interview-questions", {
        resumeText,
        jobTitle: title,
        jobDescription: jd.trim() || jobDescription,
      }, lang);
      setReport(r);
      setPractice(false);
      setPracticeIdx(0);
      setSeconds(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Could not reach the NLens server (port 5000).", "NLens server-এ পৌঁছানো যাচ্ছে না (port 5000)।"));
    } finally {
      setLoading(false);
    }
  }

  const asText = useMemo(() => {
    if (!report) return "";
    const lines = [`NLens Interview Questions (${report.total})`, ""];
    for (const g of report.groups) {
      lines.push(`== ${g.title.en} ==`);
      g.questions.forEach((q, i) => {
        lines.push(`${i + 1}. [${q.skill} · ${q.difficulty}] ${q.question}`);
        if (q.hintBn) lines.push(`   Hint: ${q.hintBn}`);
      });
      lines.push("");
    }
    return lines.join("\n");
  }, [report]);

  const diffBadge = (d: string) =>
    d === "hard"
      ? "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30"
      : d === "medium"
        ? "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30"
        : "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30";

  const current = flat[practiceIdx];
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="mt-4">
      <p className={noteCls}>
        {t(
          "Practice questions built from your resume skills, your projects, the skills this job needs that you are missing, plus HR questions — each with a Bangla hint on what the interviewer is checking. With a Gemini key on the server, extra AI-tailored questions are added and labelled.",
          "তোমার resume-র skill, project, এই job-এর ঘাটতি skill আর HR প্রশ্ন মিলিয়ে practice প্রশ্ন — প্রতিটার সাথে বাংলায় hint, interviewer কী যাচাই করছে। Server-এ Gemini key থাকলে বাড়তি AI-tailored প্রশ্ন যোগ হবে, সেটা লেখা থাকবে।"
        )}
      </p>
      <textarea
        value={resume}
        onChange={(e) => setResume(e.target.value)}
        rows={5}
        placeholder={lastResumeText
          ? t("Leave empty to use the resume you just checked above, or paste another resume text…", "খালি রাখলে উপরে check করা resume-টাই ব্যবহার হবে, অথবা অন্য resume-এর লেখা paste করো…")
          : t("Paste your resume text here…", "Resume-এর লেখা এখানে paste করো…")}
        className={textareaCls}
      />
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("Target job title (optional)", "Target job title (ইচ্ছা হলে)")}
        className={`mt-3 ${inputCls}`}
      />
      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        rows={4}
        placeholder={jobDescription.trim()
          ? t("Leave empty to use the job description above, or paste a job post…", "খালি রাখলে উপরের job description ব্যবহার হবে, অথবা job post paste করো…")
          : t("Paste a job post for gap questions (optional)…", "ঘাটতির প্রশ্ন পেতে job post paste করো (ইচ্ছা হলে)…")}
        className={`mt-3 ${textareaCls}`}
      />
      {error && <p className={errorBox}>{error}</p>}
      <button onClick={() => void run()} disabled={loading} className={primaryBtn}>
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        {loading ? t("Preparing questions…", "প্রশ্ন তৈরি হচ্ছে…") : t("Get interview questions", "Interview প্রশ্ন নাও")}
      </button>
      <button
        onClick={() => {
          setResume(SAMPLE_RESUME);
          setTitle("Full-Stack Web Developer");
          setJd(SAMPLE_JOB_DESCRIPTION);
        }}
        disabled={loading}
        className={sampleBtn}
      >
        <Sparkles className="h-4 w-4" /> {t("Fill sample resume + job", "Sample resume + job বসাও")}
      </button>

      {report && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
              {report.total} {t("questions", "প্রশ্ন")}
              {report.skillsCovered.length > 0 && (
                <span className="ml-2 font-semibold text-slate-500 dark:text-slate-400">
                  {report.skillsCovered.join(" · ")}
                </span>
              )}
            </p>
            <span className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setPractice(!practice);
                  setPracticeIdx(0);
                  setSeconds(0);
                  setShowHint(false);
                }}
                className="flex items-center gap-1 rounded-full bg-[#0b1f3a] px-3 py-1 text-xs font-bold text-white transition hover:bg-[#12305c] dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
              >
                <Play className="h-3.5 w-3.5" />
                {practice ? t("Show all questions", "সব প্রশ্ন দেখাও") : t("Practice mode", "Practice mode")}
              </button>
              <CopyButton text={asText} lang={lang} labelEn="Copy all" labelBn="সব copy করো" />
              <button
                onClick={() => downloadText("nlens-interview-questions.txt", asText)}
                className="flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
              >
                <Download className="h-3.5 w-3.5" /> .txt
              </button>
            </span>
          </div>
          {report.notice && (
            <p className="mt-3 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-600 dark:bg-slate-700/40 dark:text-slate-300">
              {report.notice[lang]}
            </p>
          )}

          {practice && current ? (
            <div className="mt-4 rounded-2xl border border-slate-200 p-6 dark:border-slate-700/60">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>
                  {current.group[lang]} · {practiceIdx + 1}/{flat.length}
                </span>
                <span className="flex items-center gap-1">
                  <Timer className="h-4 w-4" /> {mm}:{ss}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-[#0e7c7b] ring-1 ring-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/30">
                  {current.skill}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${diffBadge(current.difficulty)}`}>
                  {current.difficulty}
                </span>
              </div>
              <p className="mt-4 text-lg font-bold leading-relaxed text-[#0b1f3a] dark:text-slate-50">
                {current.question}
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {t("Answer out loud first, then check the hint.", "আগে মুখে উত্তর দাও, তারপর hint দেখো।")}
              </p>
              {showHint && current.hintBn && (
                <p className="mt-3 rounded-xl bg-teal-50 px-4 py-3 text-sm leading-relaxed text-teal-900 dark:bg-teal-500/10 dark:text-teal-100">
                  {current.hintBn}
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setPracticeIdx(Math.max(0, practiceIdx - 1));
                    setShowHint(false);
                  }}
                  disabled={practiceIdx === 0}
                  className="flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition disabled:opacity-40 dark:border-slate-600 dark:text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" /> {t("Previous", "আগেরটা")}
                </button>
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition dark:border-slate-600 dark:text-slate-200"
                >
                  {showHint ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showHint ? t("Hide hint", "Hint লুকাও") : t("Show hint", "Hint দেখাও")}
                </button>
                <button
                  onClick={() => {
                    setPracticeIdx(Math.min(flat.length - 1, practiceIdx + 1));
                    setShowHint(false);
                  }}
                  disabled={practiceIdx >= flat.length - 1}
                  className="ml-auto flex items-center gap-1 rounded-xl bg-[#0e7c7b] px-3 py-2 text-sm font-bold text-white transition disabled:opacity-40 dark:bg-teal-500 dark:text-[#081426]"
                >
                  {t("Next", "পরেরটা")} <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-5">
              {report.groups.map((g) => (
                <div key={g.id}>
                  <p className="text-sm font-extrabold text-[#0b1f3a] dark:text-slate-50">
                    {g.title[lang]} ({g.questions.length})
                  </p>
                  <ol className="mt-2 space-y-2">
                    {g.questions.map((q, i) => (
                      <li key={i} className="rounded-xl border border-slate-200 p-3.5 text-sm dark:border-slate-700/60">
                        <span className="flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-[#0e7c7b] ring-1 ring-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/30">
                            {q.skill}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${diffBadge(q.difficulty)}`}>
                            {q.difficulty}
                          </span>
                        </span>
                        <p className="mt-1.5 font-semibold text-slate-800 dark:text-slate-100">{q.question}</p>
                        {q.hintBn && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{q.hintBn}</p>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
