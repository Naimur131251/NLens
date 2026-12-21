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
  InterviewReport, JobPostReport, SkillGapReport,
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

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await apiFetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || "Something went wrong. Please try again.");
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

function CopyButton({ text, label }: { text: string; label: string }) {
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
      {copied ? "Copied" : label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Fake job post check
// ---------------------------------------------------------------------------

export function FakeJobTool() {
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
      setError("Paste the full job post first.");
      return;
    }
    setLoading(true);
    try {
      setReport(await postJson<JobPostReport>("/api/check-job-post", {
        text, company, contactEmail: email, jobUrl: url,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again.");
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
    high: "HIGH RISK — do not pay or send documents",
    medium: "MEDIUM RISK — verify carefully first",
    low: "LOW RISK — still verify the company",
  } as const;

  return (
    <div className="mt-4">
      <p className={noteCls}>
        {"Paste a job post before you apply. NLens looks for scam signals — fees, bKash/Nagad personal numbers, WhatsApp-only contact, guaranteed jobs, NID/bank details upfront — and trust signals like an official email and website. Signals only, not proof."}
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder={"Paste the full job post here…"}
        className={textareaCls}
      />
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={"Company name (optional)"} className={inputCls} />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={"Contact email (optional)"} className={inputCls} />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={"Job link (optional)"} className={inputCls} />
      </div>
      {error && <p className={errorBox}>{error}</p>}
      <button onClick={() => void run()} disabled={loading} className={primaryBtn}>
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldAlert className="h-5 w-5" />}
        {loading ? "Checking…" : "Check this job post"}
      </button>
      <div className="flex gap-2">
        <button onClick={() => setText(SAMPLE_SCAM_JOB)} disabled={loading} className={sampleBtn}>
          <Sparkles className="h-4 w-4" /> {"Fill a scam sample"}
        </button>
        <button onClick={() => setText(SAMPLE_GENUINE_JOB)} disabled={loading} className={sampleBtn}>
          <Sparkles className="h-4 w-4" /> {"Fill a genuine sample"}
        </button>
      </div>

      {report && (
        <div className="mt-6">
          <div className={`anim-pop rounded-2xl border p-5 ${levelStyle[report.riskLevel]}`}>
            <p className="flex items-center gap-2 text-base font-extrabold">
              {report.riskLevel === "low" ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
              {levelLabel[report.riskLevel]}
              <span className="ml-auto text-sm font-bold">
                {"Risk"} {report.riskScore}/100
              </span>
            </p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/70 dark:bg-slate-800/70">
              <div
                className={`anim-bar h-full rounded-full ${report.riskLevel === "high" ? "bg-red-500" : report.riskLevel === "medium" ? "bg-amber-500" : "bg-emerald-500"}`}
                style={{ width: `${Math.max(report.riskScore, 3)}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed opacity-90">{report.disclaimer}</p>
          </div>

          {report.redFlags.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-bold text-red-700 dark:text-red-300">
                {"Red flags found"} ({report.redFlags.length})
              </p>
              <ul className="mt-2 space-y-2">
                {report.redFlags.map((f) => (
                  <li key={f.id} className="flex gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm dark:border-red-500/30 dark:bg-red-500/10">
                    {f.severity === "high"
                      ? <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                      : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />}
                    <span className="text-slate-800 dark:text-slate-100">
                      <strong>{f.title}</strong>
                      <br />
                      <span className="text-slate-600 dark:text-slate-300">{f.why}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {report.trustSignals.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {"Trust signals found"} ({report.trustSignals.length})
              </p>
              <ul className="mt-2 space-y-2">
                {report.trustSignals.map((s) => (
                  <li key={s.id} className="flex gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-slate-800 dark:text-slate-100">
                      <strong>{s.title}</strong>
                      <br />
                      <span className="text-slate-600 dark:text-slate-300">{s.why}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700/60">
            <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
              {"Safety checklist — before you apply"}
            </p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-200">
              {report.checklist.map((c, i) => (
                <li key={i}>{c}</li>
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

export function SkillGapTool({ lastResumeText, jobDescription }: {
  lastResumeText: string; jobDescription: string;
}) {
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
      setError("Paste your resume text, or run a resume check above first.");
      return;
    }
    if (!title.trim() && jd.trim().length < 80 && jobDescription.trim().length < 80) {
      setError("Give a target job title and/or paste a job description.");
      return;
    }
    setLoading(true);
    try {
      setReport(await postJson<SkillGapReport>("/api/skill-gap", {
        resumeText,
        jobTitle: title,
        jobDescription: jd.trim() || jobDescription,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again.");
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
        {"See exactly which skills stand between you and your target job, ordered into a week-by-week learning roadmap with a mini project for each skill. Tick skills off as you finish — progress is saved in your browser."}
      </p>
      <textarea
        value={resume}
        onChange={(e) => setResume(e.target.value)}
        rows={5}
        placeholder={lastResumeText
          ? "Leave empty to use the resume you just checked above, or paste another resume text…"
          : "Paste your resume text here…"}
        className={textareaCls}
      />
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={"Target job title, e.g. Full-Stack Web Developer"}
        className={`mt-3 ${inputCls}`}
      />
      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        rows={5}
        placeholder={jobDescription.trim()
          ? "Leave empty to use the job description above, or paste a job post for an exact gap list…"
          : "Paste a job post for an exact gap list (optional if title given)…"}
        className={`mt-3 ${textareaCls}`}
      />
      {error && <p className={errorBox}>{error}</p>}
      <button onClick={() => void run()} disabled={loading} className={primaryBtn}>
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        {loading ? "Analysing…" : "Find my skill gap"}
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
        <Sparkles className="h-4 w-4" /> {"Fill sample resume + job"}
      </button>

      {report && (
        <div className="mt-6">
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700/60">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-base font-extrabold text-[#0b1f3a] dark:text-slate-50">
                {"Readiness"} {report.readiness}/100
                {report.jobTitle ? ` · ${report.jobTitle}` : ""}
              </p>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {"Gap"} {report.gapPercent}% · ~{report.totalDays} {"study days"}
              </p>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/60">
              <div className="h-full rounded-full bg-[#0e7c7b] dark:bg-teal-400" style={{ width: `${report.readiness}%` }} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{report.note}</p>
            {report.matchedSkills.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  {"You already have"} ({report.matchedSkills.length})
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
                  {"Missing — learn in this order"} ({report.missingSkills.length})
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
                {"No skill gap for this job — you match everything it asks for. Apply with confidence."}
              </p>
            )}
          </div>

          {report.roadmap.length > 0 && (
            <>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
                  {"Week-by-week roadmap"}
                  <span className="ml-2 font-semibold text-slate-500 dark:text-slate-400">
                    {report.missingSkills.filter((s) => done.includes(s.name)).length}/{report.missingSkills.length} {"done"}
                  </span>
                </p>
                <span className="flex gap-2">
                  <CopyButton text={markdown} label="Copy roadmap" />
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
                      {"Week"} {week.week}
                      <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {"day"} {week.startDay}–{week.endDay}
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
                                {s.importance === "required" ? "required" : "preferred"} · ~{s.days} {"days"}
                              </span>
                              <br />
                              <span className="text-slate-600 dark:text-slate-300">
                                {"Learn: "}{s.topics.join(" · ")}
                              </span>
                              <br />
                              <span className="text-slate-600 dark:text-slate-300">
                                {"Project: "}{s.project}
                              </span>
                              <br />
                              <span className="text-xs text-[#0e7c7b] dark:text-teal-300">
                                {"Free resource: "}{s.resource}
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

export function InterviewTool({ lastResumeText, jobDescription }: {
  lastResumeText: string; jobDescription: string;
}) {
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
      setError("Paste your resume text, or run a resume check above first.");
      return;
    }
    setLoading(true);
    try {
      const r = await postJson<InterviewReport>("/api/interview-questions", {
        resumeText,
        jobTitle: title,
        jobDescription: jd.trim() || jobDescription,
      });
      setReport(r);
      setPractice(false);
      setPracticeIdx(0);
      setSeconds(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again.");
    } finally {
      setLoading(false);
    }
  }

  const asText = useMemo(() => {
    if (!report) return "";
    const lines = [`NLens Interview Questions (${report.total})`, ""];
    for (const g of report.groups) {
      lines.push(`== ${g.title} ==`);
      g.questions.forEach((q, i) => {
        lines.push(`${i + 1}. [${q.skill} · ${q.difficulty}] ${q.question}`);
        if (q.hint) lines.push(`   Hint: ${q.hint}`);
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
        {"Practice questions built from your resume skills, your projects, the skills this job needs that you are missing, plus HR questions — each with a hint on what the interviewer is checking. With a Gemini key on the server, extra AI-tailored questions are added and labelled."}
      </p>
      <textarea
        value={resume}
        onChange={(e) => setResume(e.target.value)}
        rows={5}
        placeholder={lastResumeText
          ? "Leave empty to use the resume you just checked above, or paste another resume text…"
          : "Paste your resume text here…"}
        className={textareaCls}
      />
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={"Target job title (optional)"}
        className={`mt-3 ${inputCls}`}
      />
      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        rows={4}
        placeholder={jobDescription.trim()
          ? "Leave empty to use the job description above, or paste a job post…"
          : "Paste a job post for gap questions (optional)…"}
        className={`mt-3 ${textareaCls}`}
      />
      {error && <p className={errorBox}>{error}</p>}
      <button onClick={() => void run()} disabled={loading} className={primaryBtn}>
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        {loading ? "Preparing questions…" : "Get interview questions"}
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
        <Sparkles className="h-4 w-4" /> {"Fill sample resume + job"}
      </button>

      {report && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
              {report.total} {"questions"}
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
                {practice ? "Show all questions" : "Practice mode"}
              </button>
              <CopyButton text={asText} label="Copy all" />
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
              {report.notice}
            </p>
          )}

          {practice && current ? (
            <div className="mt-4 rounded-2xl border border-slate-200 p-6 dark:border-slate-700/60">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>
                  {current.group} · {practiceIdx + 1}/{flat.length}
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
                {"Answer out loud first, then check the hint."}
              </p>
              {showHint && current.hint && (
                <p className="mt-3 rounded-xl bg-teal-50 px-4 py-3 text-sm leading-relaxed text-teal-900 dark:bg-teal-500/10 dark:text-teal-100">
                  {current.hint}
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
                  <ChevronLeft className="h-4 w-4" /> {"Previous"}
                </button>
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition dark:border-slate-600 dark:text-slate-200"
                >
                  {showHint ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showHint ? "Hide hint" : "Show hint"}
                </button>
                <button
                  onClick={() => {
                    setPracticeIdx(Math.min(flat.length - 1, practiceIdx + 1));
                    setShowHint(false);
                  }}
                  disabled={practiceIdx >= flat.length - 1}
                  className="ml-auto flex items-center gap-1 rounded-xl bg-[#0e7c7b] px-3 py-2 text-sm font-bold text-white transition disabled:opacity-40 dark:bg-teal-500 dark:text-[#081426]"
                >
                  {"Next"} <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-5">
              {report.groups.map((g) => (
                <div key={g.id}>
                  <p className="text-sm font-extrabold text-[#0b1f3a] dark:text-slate-50">
                    {g.title} ({g.questions.length})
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
                        {q.hint && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{q.hint}</p>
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
