"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  UploadCloud, FileText, Type, Sparkles, ShieldCheck, Loader2, X,
  ChevronDown, Target, Mail, FileSignature, Github, Globe, Scale, CheckCircle2,
  Wand2, SpellCheck, Copy, Check, ShieldAlert, Route, MessagesSquare,
} from "lucide-react";
import Header from "@/components/Header";
import Report, { ToolReportView } from "@/components/Report";
import { RewriteOptions, fetchRewrite } from "@/components/Rewrite";
import { FakeJobTool, InterviewTool, SkillGapTool } from "@/components/Phase5";
import { apiFetch } from "@/lib/api";
import {
  SAMPLE_RESUME, SAMPLE_JOB_DESCRIPTION, SAMPLE_COVER_LETTER,
  SAMPLE_EMAIL_SUBJECT, SAMPLE_EMAIL_BODY, SAMPLE_WEAK_BULLET, SAMPLE_SUMMARY, SAMPLE_WRITING,
} from "@/lib/sample";
import type {
  AtsReport, ConsistencyReport, GitHubReport, Lang, PortfolioReport,
  RewriteResult, SessionUser, ToolReport, WritingReport,
} from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const textareaCls =
  "w-full resize-y rounded-2xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [tab, setTab] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [jdOpen, setJdOpen] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AtsReport | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Phase 2 + 3 tools
  const [tool, setTool] = useState<"cover" | "email" | "github" | "portfolio" | "consistency" | "rewrite" | "writing" | "fakejob" | "skillgap" | "interview">("cover");
  const [clText, setClText] = useState("");
  const [clTitle, setClTitle] = useState("");
  const [clCompany, setClCompany] = useState("");
  const [clUseJd, setClUseJd] = useState(false);
  const [clLoading, setClLoading] = useState(false);
  const [clError, setClError] = useState<string | null>(null);
  const [clReport, setClReport] = useState<ToolReport | null>(null);

  // Email tool
  const [emSubject, setEmSubject] = useState("");
  const [emBody, setEmBody] = useState("");
  const [emLoading, setEmLoading] = useState(false);
  const [emError, setEmError] = useState<string | null>(null);
  const [emReport, setEmReport] = useState<ToolReport | null>(null);

  // GitHub tool
  const [ghUsername, setGhUsername] = useState("");
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);
  const [ghReport, setGhReport] = useState<GitHubReport | null>(null);

  // Portfolio tool
  const [pfUrl, setPfUrl] = useState("");
  const [pfLoading, setPfLoading] = useState(false);
  const [pfError, setPfError] = useState<string | null>(null);
  const [pfReport, setPfReport] = useState<PortfolioReport | null>(null);

  // Consistency tool
  const [consResume, setConsResume] = useState("");
  const [consLinkedIn, setConsLinkedIn] = useState("");
  const [consGitHub, setConsGitHub] = useState("");
  const [consLoading, setConsLoading] = useState(false);
  const [consError, setConsError] = useState<string | null>(null);
  const [consReport, setConsReport] = useState<ConsistencyReport | null>(null);

  // Phase 4 rewrite tool
  const [rwType, setRwType] = useState<"bullet" | "summary">("bullet");
  const [rwText, setRwText] = useState("");
  const [rwTitle, setRwTitle] = useState("");
  const [rwUseJd, setRwUseJd] = useState(false);
  const [rwLoading, setRwLoading] = useState(false);
  const [rwError, setRwError] = useState<string | null>(null);
  const [rwResult, setRwResult] = useState<RewriteResult | null>(null);

  // Phase 4 spelling + grammar tool
  const [wrText, setWrText] = useState("");
  const [wrLoading, setWrLoading] = useState(false);
  const [wrError, setWrError] = useState<string | null>(null);
  const [wrReport, setWrReport] = useState<WritingReport | null>(null);
  const [wrCopied, setWrCopied] = useState(false);

  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  function pickFile(f: File | null) {
    setError(null);
    if (!f) return setFile(null);
    const ok = /\.(pdf|docx)$/i.test(f.name);
    if (!ok) {
      setError(t("Only PDF and DOCX files are supported.", "শুধু PDF আর DOCX file চলবে।"));
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError(t("File is too large. Maximum size is 5 MB.", "File অনেক বড়। সর্বোচ্চ ৫ MB চলবে।"));
      return;
    }
    setFile(f);
  }

  async function runCheck(overrideText?: string, overrideJd?: string) {
    setError(null);
    setSavedNotice(false);
    setLoading(true);
    const jd = (overrideJd ?? jobDescription).trim();
    try {
      let res: Response;
      if (overrideText !== undefined || tab === "paste") {
        const body = overrideText ?? text;
        if (body.trim().length < 120) {
          setError(t("Please paste your full resume text first.", "আগে পুরো resume-এর লেখা paste করো।"));
          return;
        }
        res = await apiFetch("/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: body, ...(jd ? { jobDescription: jd } : {}) }),
        });
      } else {
        if (!file) {
          setError(t("Please choose a PDF/DOCX resume first.", "আগে PDF/DOCX resume বেছে নাও।"));
          return;
        }
        const form = new FormData();
        form.append("resume", file);
        if (jd) form.append("jobDescription", jd);
        res = await apiFetch("/api/check", { method: "POST", body: form });
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(
          lang === "bn"
            ? data?.errorBn || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।"
            : data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      setReport(data.report as AtsReport);
      setSavedNotice(Boolean(data.savedReportId));
      try {
        // Lets the Resume Builder import this resume (browser-only, not server).
        if (data.report?.parsedText) {
          localStorage.setItem("nlens-last-parsed-text", data.report.parsedText);
        }
      } catch {
        // storage unavailable — import just won't be offered
      }
      setTimeout(() => {
        document.getElementById("report")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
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

  function trySample() {
    setTab("paste");
    setText(SAMPLE_RESUME);
    setJdOpen(true);
    setJobDescription(SAMPLE_JOB_DESCRIPTION);
    void runCheck(SAMPLE_RESUME, SAMPLE_JOB_DESCRIPTION);
  }

  async function runTool(kind: "cover" | "email") {
    const setErr = kind === "cover" ? setClError : setEmError;
    const setLoad = kind === "cover" ? setClLoading : setEmLoading;
    setErr(null);
    setLoad(true);
    try {
      const res =
        kind === "cover"
          ? await apiFetch("/api/check-cover-letter", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: clText,
                jobTitle: clTitle,
                company: clCompany,
                ...(clUseJd && jobDescription.trim() ? { jobDescription } : {}),
              }),
            })
          : await apiFetch("/api/check-email", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ subject: emSubject, body: emBody }),
            });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setErr(
          lang === "bn"
            ? data?.errorBn || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।"
            : data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      if (kind === "cover") setClReport(data.report as ToolReport);
      else setEmReport(data.report as ToolReport);
    } catch {
      setErr(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setLoad(false);
    }
  }

  async function runProfileTool(kind: "github" | "portfolio" | "consistency") {
    const setErr = kind === "github" ? setGhError : kind === "portfolio" ? setPfError : setConsError;
    const setLoad = kind === "github" ? setGhLoading : kind === "portfolio" ? setPfLoading : setConsLoading;
    setErr(null);
    setLoad(true);
    try {
      let res: Response;
      if (kind === "github") {
        // If a resume check was just done, send its detected skills so the
        // GitHub report can say how many are evidenced there.
        const resumeSkills = report
          ? [...new Set(
              (report.jobMatch?.matchedKeywords.map((k) => k.name) || [])
            )]
          : [];
        res = await apiFetch("/api/check-github", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: ghUsername, resumeSkills }),
        });
      } else if (kind === "portfolio") {
        res = await apiFetch("/api/check-portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: pfUrl }),
        });
      } else {
        res = await apiFetch("/api/check-consistency", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeText: consResume.trim() || report?.parsedText || text,
            linkedinText: consLinkedIn,
            githubUsername: consGitHub,
          }),
        });
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setErr(
          lang === "bn"
            ? data?.errorBn || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।"
            : data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      if (kind === "github") setGhReport(data.report as GitHubReport);
      else if (kind === "portfolio") setPfReport(data.report as PortfolioReport);
      else setConsReport(data.report as ConsistencyReport);
    } catch {
      setErr(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setLoad(false);
    }
  }

  async function runRewrite() {
    setRwError(null);
    if (rwText.trim().length < 15) {
      setRwError(t("Paste a bullet or summary first.", "আগে একটা bullet বা summary paste করো।"));
      return;
    }
    setRwLoading(true);
    try {
      setRwResult(
        await fetchRewrite(
          rwType,
          rwText,
          rwTitle.trim() || undefined,
          rwUseJd && jobDescription.trim() ? jobDescription : undefined
        )
      );
    } catch {
      setRwError(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setRwLoading(false);
    }
  }

  async function runWriting(sourceText?: string) {
    const body = sourceText ?? wrText;
    setWrError(null);
    if (body.trim().length < 20) {
      setWrError(t("Paste some text first.", "আগে কিছু লেখা paste করো।"));
      return;
    }
    setWrLoading(true);
    try {
      const res = await apiFetch("/api/check-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: body }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setWrError(
          lang === "bn"
            ? data?.errorBn || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।"
            : data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      setWrReport(data.report as WritingReport);
    } catch {
      setWrError(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setWrLoading(false);
    }
  }

  const tabBtn = (active: boolean) =>
    `flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
      active
        ? "bg-[#0b1f3a] text-white dark:bg-teal-500 dark:text-[#081426]"
        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:hover:bg-slate-700/70"
    }`;
  const sampleBtn =
    "mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300";
  const primaryBtn =
    "mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0a6363] disabled:opacity-60 dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400";
  const errorBox =
    "mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300";

  return (
    <main className="min-h-screen">
      <Header lang={lang} setLang={setLang} onSession={(u) => setUser(u)} />

      {/* Hero + checker */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-10 pt-10 sm:pt-14">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50 sm:text-4xl">
            See your resume through ATS eyes
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {t(
              "Upload your resume and get an instant ATS score — what is working, what is costing you points, and exactly how to fix it. Add a job description to also get a separate Job Match Score. Explanations in English and Bangla.",
              "Resume upload করলেই সাথে সাথে ATS score পাবে — কী ঠিক আছে, কোথায় নম্বর কাটা যাচ্ছে, আর কীভাবে ঠিক করবে। Job description যোগ করলে আলাদা Job Match Score-ও পাবে। ব্যাখ্যা English আর বাংলায়।"
            )}
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700/60 dark:bg-[#0e2238]">
          <div className="flex gap-2">
            <button onClick={() => setTab("upload")} className={tabBtn(tab === "upload")}>
              <UploadCloud className="h-4 w-4" /> {t("Upload file", "File upload")}
            </button>
            <button onClick={() => setTab("paste")} className={tabBtn(tab === "paste")}>
              <Type className="h-4 w-4" /> {t("Paste text", "লেখা paste")}
            </button>
          </div>

          {tab === "upload" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pickFile(e.dataTransfer.files?.[0] || null);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`mt-4 cursor-pointer rounded-2xl border-2 border-dashed px-4 py-10 text-center transition ${
                dragging
                  ? "border-[#0e7c7b] bg-teal-50 dark:border-teal-400 dark:bg-teal-500/10"
                  : "border-slate-300 hover:border-[#0e7c7b] dark:border-slate-600 dark:hover:border-teal-400"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0] || null)}
              />
              {file ? (
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[#0b1f3a] dark:text-slate-100">
                  <FileText className="h-5 w-5 text-[#0e7c7b] dark:text-teal-300" />
                  {file.name}
                  <button
                    aria-label="Remove file"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="rounded-full bg-slate-100 p-1 text-slate-500 hover:bg-slate-200 dark:bg-slate-700/60 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <>
                  <UploadCloud className="mx-auto h-10 w-10 text-[#0e7c7b] dark:text-teal-300" />
                  <p className="mt-2 text-sm font-semibold text-[#0b1f3a] dark:text-slate-100">
                    {t("Drag & drop your resume here, or click to choose", "Resume এখানে drag করে ছাড়ো, অথবা click করে বেছে নাও")}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">PDF / DOCX · {t("max 5 MB", "সর্বোচ্চ ৫ MB")}</p>
                </>
              )}
            </div>
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder={t("Paste your full resume text here…", "পুরো resume-এর লেখা এখানে paste করো…")}
              className={`mt-4 ${textareaCls}`}
            />
          )}

          {/* Optional job description (Phase 2) */}
          <div className="mt-4 rounded-2xl border border-slate-200 dark:border-slate-700/60">
            <button
              onClick={() => setJdOpen(!jdOpen)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#0b1f3a] dark:text-slate-100"
            >
              <span className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#0e7c7b] dark:text-teal-300" />
                {t("Add a job description (optional)", "Job description যোগ করো (ইচ্ছা হলে)")}
                {jobDescription.trim() && (
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-[#0e7c7b] ring-1 ring-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/30">
                    {t("Job Match on", "Job Match চালু")}
                  </span>
                )}
              </span>
              <ChevronDown className={`h-4 w-4 transition-transform ${jdOpen ? "rotate-180" : ""}`} />
            </button>
            {jdOpen && (
              <div className="px-4 pb-4">
                <p className="mb-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(
                    "Paste the full job post to get a separate Job Match Score — matched and missing keywords, title and experience match.",
                    "পুরো job post paste করলে আলাদা Job Match Score পাবে — মিলে যাওয়া আর নেই এমন keyword, title ও অভিজ্ঞতার মিল।"
                  )}
                </p>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={7}
                  placeholder={t("Paste the full job description here…", "পুরো job description এখানে paste করো…")}
                  className={textareaCls}
                />
                <button
                  onClick={() => setJobDescription(SAMPLE_JOB_DESCRIPTION)}
                  className="mt-2 text-sm font-semibold text-[#0e7c7b] hover:underline dark:text-teal-300"
                >
                  {t("Use a sample job description", "Sample job description ব্যবহার করো")}
                </button>
              </div>
            )}
          </div>

          {error && <p className={errorBox}>{error}</p>}

          <button onClick={() => void runCheck()} disabled={loading} className={primaryBtn}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {loading
              ? t("Checking…", "Check হচ্ছে…")
              : jobDescription.trim()
                ? t("Check resume + job match", "Resume + job match check করো")
                : t("Check my resume", "আমার resume check করো")}
          </button>

          <button onClick={trySample} disabled={loading} className={sampleBtn}>
            <Sparkles className="h-4 w-4" />
            {t("Try sample resume + job match", "Sample resume + job match চেষ্টা করো")}
          </button>

          <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0e7c7b] dark:text-teal-300" />
            {user
              ? t(
                  "Privacy: your file and resume text are never saved. Logged in, only the report (scores + checks) is saved to your history.",
                  "Privacy: তোমার file আর resume-এর লেখা কখনো save হয় না। Login করা থাকলে শুধু report (score + check) history-তে save হয়।"
                )
              : t(
                  "Privacy: your file is processed in memory only and is never saved. No login needed — log in only if you want check history and version compare.",
                  "Privacy: তোমার file শুধু memory-তে process হয়, কখনো save হয় না। Login লাগবে না — history আর version তুলনা চাইলে login করো।"
                )}
          </p>
        </div>

        {/* How it works */}
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 text-center sm:grid-cols-3">
          {[
            { en: "1. Upload or paste", bn: "১. Upload বা paste করো" },
            { en: "2. Get your ATS scores", bn: "২. ATS score পাও" },
            { en: "3. Fix, then check again", bn: "৩. ঠিক করে আবার check করো" },
          ].map((step) => (
            <div
              key={step.en}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0b1f3a] dark:border-slate-700/60 dark:bg-[#0e2238] dark:text-slate-100"
            >
              {lang === "bn" ? step.bn : step.en}
            </div>
          ))}
        </div>
      </section>

      {report && savedNotice && (
        <p className="mx-auto flex max-w-2xl items-center justify-center gap-2 px-4 pb-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {t("Saved to your history.", "তোমার history-তে save হয়েছে।")}{" "}
          <Link href="/history" className="underline">
            {t("View / compare versions", "দেখো / version তুলনা করো")}
          </Link>
        </p>
      )}
      {report && <Report report={report} lang={lang} />}

      {/* Phase 2 tools: cover letter + application email */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-16">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
            {t("More checks", "আরও check")}
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-300">
            {t(
              "A strong resume can still lose to a weak cover letter, email, GitHub or portfolio — or to spelling mistakes and weak bullets. Check and fix all of it here.",
              "ভালো resume-ও দুর্বল cover letter, email, GitHub, portfolio, বানান ভুল বা দুর্বল bullet-এর জন্য বাদ পড়তে পারে। সবই এখানে check করে ঠিক করো।"
            )}
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700/60 dark:bg-[#0e2238]">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              <button onClick={() => setTool("cover")} className={tabBtn(tool === "cover")}>
                <FileSignature className="h-4 w-4" /> {t("Cover letter", "Cover letter")}
              </button>
              <button onClick={() => setTool("email")} className={tabBtn(tool === "email")}>
                <Mail className="h-4 w-4" /> {t("Email", "Email")}
              </button>
              <button onClick={() => setTool("github")} className={tabBtn(tool === "github")}>
                <Github className="h-4 w-4" /> GitHub
              </button>
              <button onClick={() => setTool("portfolio")} className={tabBtn(tool === "portfolio")}>
                <Globe className="h-4 w-4" /> {t("Portfolio", "Portfolio")}
              </button>
              <button onClick={() => setTool("consistency")} className={tabBtn(tool === "consistency")}>
                <Scale className="h-4 w-4" /> {t("Consistency", "তথ্যের মিল")}
              </button>
              <button onClick={() => setTool("rewrite")} className={tabBtn(tool === "rewrite")}>
                <Wand2 className="h-4 w-4" /> {t("Improve", "ঠিক করে দাও")}
              </button>
              <button onClick={() => setTool("writing")} className={tabBtn(tool === "writing")}>
                <SpellCheck className="h-4 w-4" /> {t("Spelling", "বানান")}
              </button>
              <button onClick={() => setTool("fakejob")} className={tabBtn(tool === "fakejob")}>
                <ShieldAlert className="h-4 w-4" /> {t("Fake job?", "ভুয়া job?")}
              </button>
              <button onClick={() => setTool("skillgap")} className={tabBtn(tool === "skillgap")}>
                <Route className="h-4 w-4" /> {t("Skill gap", "Skill ঘাটতি")}
              </button>
              <button onClick={() => setTool("interview")} className={tabBtn(tool === "interview")}>
                <MessagesSquare className="h-4 w-4" /> {t("Interview", "Interview")}
              </button>
            </div>

            {tool === "cover" && (
              <div className="mt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={clTitle}
                    onChange={(e) => setClTitle(e.target.value)}
                    placeholder={t("Job title (optional)", "Job title (ইচ্ছা হলে)")}
                    className={inputCls}
                  />
                  <input
                    value={clCompany}
                    onChange={(e) => setClCompany(e.target.value)}
                    placeholder={t("Company name (optional)", "Company-র নাম (ইচ্ছা হলে)")}
                    className={inputCls}
                  />
                </div>
                <textarea
                  value={clText}
                  onChange={(e) => setClText(e.target.value)}
                  rows={10}
                  placeholder={t("Paste your cover letter here…", "Cover letter এখানে paste করো…")}
                  className={`mt-3 ${textareaCls}`}
                />
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={clUseJd}
                    onChange={(e) => setClUseJd(e.target.checked)}
                    className="h-4 w-4 accent-[#0e7c7b]"
                  />
                  {t(
                    "Also match against the job description above",
                    "উপরের job description-এর সাথেও মিলিয়ে দেখো"
                  )}
                </label>
                {clError && <p className={errorBox}>{clError}</p>}
                <button onClick={() => void runTool("cover")} disabled={clLoading} className={primaryBtn}>
                  {clLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {clLoading ? t("Checking…", "Check হচ্ছে…") : t("Check cover letter", "Cover letter check করো")}
                </button>
                <button
                  onClick={() => {
                    setClText(SAMPLE_COVER_LETTER);
                    setClTitle("Full-Stack Web Developer");
                    setClCompany("TechNova Ltd");
                  }}
                  disabled={clLoading}
                  className={sampleBtn}
                >
                  <Sparkles className="h-4 w-4" />
                  {t("Fill a sample cover letter", "Sample cover letter বসাও")}
                </button>
                {clReport && (
                  <ToolReportView
                    report={clReport}
                    lang={lang}
                    titleEn="Cover Letter Score"
                    titleBn="Cover Letter Score"
                  />
                )}
              </div>
            )}
            {tool === "email" && (
              <div className="mt-4">
                <input
                  value={emSubject}
                  onChange={(e) => setEmSubject(e.target.value)}
                  placeholder={t("Email subject line", "Email-এর subject line")}
                  className={inputCls}
                />
                <textarea
                  value={emBody}
                  onChange={(e) => setEmBody(e.target.value)}
                  rows={9}
                  placeholder={t("Paste your application email here…", "Application email এখানে paste করো…")}
                  className={`mt-3 ${textareaCls}`}
                />
                {emError && <p className={errorBox}>{emError}</p>}
                <button onClick={() => void runTool("email")} disabled={emLoading} className={primaryBtn}>
                  {emLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {emLoading ? t("Checking…", "Check হচ্ছে…") : t("Check email", "Email check করো")}
                </button>
                <button
                  onClick={() => {
                    setEmSubject(SAMPLE_EMAIL_SUBJECT);
                    setEmBody(SAMPLE_EMAIL_BODY);
                  }}
                  disabled={emLoading}
                  className={sampleBtn}
                >
                  <Sparkles className="h-4 w-4" />
                  {t("Fill a sample email", "Sample email বসাও")}
                </button>
                {emReport && (
                  <ToolReportView
                    report={emReport}
                    lang={lang}
                    titleEn="Application Email Score"
                    titleBn="Application Email Score"
                  />
                )}
              </div>
            )}
            {tool === "github" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(
                    "Recruiters open your GitHub. We check your public profile, top repos, READMEs, activity and skill signals. Pinned repos are not visible via GitHub's public API, so your top repos by stars/recent activity are checked instead.",
                    "Recruiter-রা তোমার GitHub খোলেন। Public profile, সেরা repo, README, সক্রিয়তা আর skill-এর প্রমাণ check করা হয়। Pinned repo GitHub-এর public API-তে দেখা যায় না, তাই star/সাম্প্রতিক কাজ অনুযায়ী সেরা repoগুলো check হয়।"
                  )}
                </p>
                <input
                  value={ghUsername}
                  onChange={(e) => setGhUsername(e.target.value)}
                  placeholder={t("GitHub username or profile link, e.g. Naimur131251", "GitHub username বা profile link, যেমন Naimur131251")}
                  className={inputCls}
                />
                {ghError && <p className={errorBox}>{ghError}</p>}
                <button onClick={() => void runProfileTool("github")} disabled={ghLoading} className={primaryBtn}>
                  {ghLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {ghLoading ? t("Checking GitHub…", "GitHub check হচ্ছে…") : t("Check GitHub profile", "GitHub profile check করো")}
                </button>
                {ghReport && (
                  <>
                    <ToolReportView
                      report={ghReport}
                      lang={lang}
                      titleEn="GitHub Profile Score"
                      titleBn="GitHub Profile Score"
                      subtitle={`${ghReport.profile.login} · ${ghReport.profile.publicRepos} ${t("public repos", "public repo")} · ${ghReport.profile.followers} ${t("followers", "follower")}`}
                    />
                    {ghReport.profile.topRepos.length > 0 && (
                      <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700/60">
                        <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
                          {t("Top repos checked", "Check করা সেরা repo")}
                        </p>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                          {ghReport.profile.topRepos.map((r) => (
                            <li key={r.name} className="flex flex-wrap items-center gap-x-2">
                              <a href={r.htmlUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#0e7c7b] hover:underline dark:text-teal-300">
                                {r.name}
                              </a>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                ★ {r.stars}
                                {r.language ? ` · ${r.language}` : ""}
                                {` · README ${r.hasReadme ? "✓" : "✗"}`}
                                {r.homepage ? ` · ${t("live link ✓", "live link ✓")}` : ""}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {tool === "portfolio" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(
                    "We open your portfolio like a recruiter would: does it load, is it secure and mobile-friendly, can they contact you, and do your project links still work?",
                    "Recruiter-এর মতো করে portfolio খুলে দেখা হয়: খোলে কিনা, নিরাপদ আর mobile-friendly কিনা, যোগাযোগ করা যায় কিনা, project linkগুলো এখনো কাজ করে কিনা।"
                  )}
                </p>
                <input
                  value={pfUrl}
                  onChange={(e) => setPfUrl(e.target.value)}
                  placeholder="https://your-portfolio.vercel.app"
                  className={inputCls}
                />
                {pfError && <p className={errorBox}>{pfError}</p>}
                <button onClick={() => void runProfileTool("portfolio")} disabled={pfLoading} className={primaryBtn}>
                  {pfLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {pfLoading ? t("Opening your portfolio…", "Portfolio খোলা হচ্ছে…") : t("Check portfolio website", "Portfolio website check করো")}
                </button>
                {pfReport && (
                  <ToolReportView
                    report={pfReport}
                    lang={lang}
                    titleEn="Portfolio Website Score"
                    titleBn="Portfolio Website Score"
                    subtitle={`${pfReport.site.finalUrl} · ${t("status", "status")} ${pfReport.site.status} · ${pfReport.site.linksOk}/${pfReport.site.linksChecked} ${t("sampled links open", "পরীক্ষা করা link খোলে")}`}
                  />
                )}
              </div>
            )}

            {tool === "consistency" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(
                    "Recruiters compare your resume, LinkedIn and GitHub. Mismatched names, titles, dates or skills with no proof raise suspicion. LinkedIn cannot be read automatically — paste your headline, About and experience text below.",
                    "Recruiter-রা resume, LinkedIn আর GitHub মিলিয়ে দেখেন। নাম, title, তারিখের গরমিল বা প্রমাণ ছাড়া skill সন্দেহ তৈরি করে। LinkedIn সরাসরি পড়া যায় না — headline, About আর experience-এর লেখা নিচে paste করো।"
                  )}
                </p>
                <textarea
                  value={consResume}
                  onChange={(e) => setConsResume(e.target.value)}
                  rows={5}
                  placeholder={
                    report
                      ? t("Leave empty to use the resume you just checked above, or paste another resume text…", "খালি রাখলে উপরে check করা resume-টাই ব্যবহার হবে, অথবা অন্য resume-এর লেখা paste করো…")
                      : t("Paste your resume text here…", "Resume-এর লেখা এখানে paste করো…")
                  }
                  className={textareaCls}
                />
                <textarea
                  value={consLinkedIn}
                  onChange={(e) => setConsLinkedIn(e.target.value)}
                  rows={5}
                  placeholder={t("Paste your LinkedIn headline + About + experience text…", "LinkedIn headline + About + experience-এর লেখা paste করো…")}
                  className={`mt-3 ${textareaCls}`}
                />
                <input
                  value={consGitHub}
                  onChange={(e) => setConsGitHub(e.target.value)}
                  placeholder={t("GitHub username (optional if LinkedIn given)", "GitHub username (LinkedIn দিলে ইচ্ছা হলে)")}
                  className={`mt-3 ${inputCls}`}
                />
                {consError && <p className={errorBox}>{consError}</p>}
                <button onClick={() => void runProfileTool("consistency")} disabled={consLoading} className={primaryBtn}>
                  {consLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {consLoading ? t("Comparing…", "তুলনা হচ্ছে…") : t("Check consistency", "তথ্যের মিল check করো")}
                </button>
                <button
                  onClick={() => {
                    setConsResume(SAMPLE_RESUME);
                    setConsLinkedIn(
                      "Arif Hasan\nFull-Stack Web Developer at TechNova Ltd\nRajshahi, Bangladesh\nAbout: Full-stack developer building production web apps with Next.js, TypeScript, Node.js, Express, MongoDB, PostgreSQL, React, Tailwind CSS, Docker and REST API. 3 years of experience.\nExperience: Full-Stack Developer, TechNova Ltd, 2023 – Present. Web Developer, Freelance, 2022 – 2023.\nEducation: B.Sc in Computer Science, University of Rajshahi, 2018 – 2022."
                    );
                    setConsGitHub("");
                  }}
                  disabled={consLoading}
                  className={sampleBtn}
                >
                  <Sparkles className="h-4 w-4" />
                  {t("Fill matching sample data", "মিল আছে এমন sample বসাও")}
                </button>
                {consReport && (
                  <>
                    {consReport.mismatches.length > 0 && (
                      <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-500/30 dark:bg-red-500/10">
                        <p className="text-sm font-bold text-red-700 dark:text-red-300">
                          {t("Mismatches found", "গরমিল পাওয়া গেছে")} ({consReport.mismatches.length})
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-800 dark:text-red-200">
                          {consReport.mismatches.map((m, i) => (
                            <li key={i}>{m[lang]}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <ToolReportView
                      report={consReport}
                      lang={lang}
                      titleEn="Consistency Score"
                      titleBn="তথ্যের মিল Score"
                      subtitle={t(
                        "Text-signal based — a guide, not proof",
                        "লেখার সংকেতের উপর ভিত্তি করে — নির্দেশনা, প্রমাণ না"
                      )}
                    />
                  </>
                )}
              </div>
            )}

            {tool === "rewrite" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(
                    "Paste a weak bullet or your summary and get 3 stronger versions. Facts are never invented — where a number would help you get a [bracket placeholder] to fill with your real number. With a Gemini API key on the server this uses AI; without one it uses honest rule-based suggestions, labelled as such.",
                    "দুর্বল bullet বা summary paste করলে ৩টা শক্তিশালী version পাবে। তথ্য কখনো বানানো হয় না — সংখ্যা দরকার হলে [bracket placeholder] পাবে, নিজের বাস্তব সংখ্যা বসাতে হবে। Server-এ Gemini API key থাকলে AI ব্যবহার হবে; না থাকলে rule-based suggestion আসবে, সেটা পরিষ্কার লেখা থাকবে।"
                  )}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setRwType("bullet")} className={tabBtn(rwType === "bullet")}>
                    {t("Bullet", "Bullet")}
                  </button>
                  <button onClick={() => setRwType("summary")} className={tabBtn(rwType === "summary")}>
                    {t("Summary", "Summary")}
                  </button>
                </div>
                <textarea
                  value={rwText}
                  onChange={(e) => setRwText(e.target.value)}
                  rows={rwType === "summary" ? 5 : 3}
                  placeholder={
                    rwType === "summary"
                      ? t("Paste your current summary…", "তোমার বর্তমান summary paste করো…")
                      : t("Paste one weak bullet…", "একটা দুর্বল bullet paste করো…")
                  }
                  className={`mt-3 ${textareaCls}`}
                />
                <input
                  value={rwTitle}
                  onChange={(e) => setRwTitle(e.target.value)}
                  placeholder={t("Target job title (optional)", "যে job চাও তার title (ইচ্ছা হলে)")}
                  className={`mt-3 ${inputCls}`}
                />
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rwUseJd}
                    onChange={(e) => setRwUseJd(e.target.checked)}
                    className="h-4 w-4 accent-[#0e7c7b]"
                  />
                  {t(
                    "Also tailor to the job description above",
                    "উপরের job description অনুযায়ীও সাজাও"
                  )}
                </label>
                {rwError && <p className={errorBox}>{rwError}</p>}
                <button onClick={() => void runRewrite()} disabled={rwLoading} className={primaryBtn}>
                  {rwLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Wand2 className="h-5 w-5" />}
                  {rwLoading ? t("Improving…", "ঠিক করা হচ্ছে…") : t("Improve it", "ঠিক করে দাও")}
                </button>
                <button
                  onClick={() => {
                    if (rwType === "summary") setRwText(SAMPLE_SUMMARY);
                    else setRwText(SAMPLE_WEAK_BULLET);
                    setRwTitle("Full-Stack Web Developer");
                  }}
                  disabled={rwLoading}
                  className={sampleBtn}
                >
                  <Sparkles className="h-4 w-4" />
                  {t("Fill a weak sample", "দুর্বল sample বসাও")}
                </button>
                {rwResult && <RewriteOptions result={rwResult} lang={lang} />}
              </div>
            )}

            {tool === "writing" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(
                    "Spelling mistakes, repeated words, a/an errors and weak phrases — with suggestions. Tech words like Next.js, TypeScript and MongoDB are understood and not flagged.",
                    "বানান ভুল, একই শব্দ দুইবার, a/an-এর ভুল আর দুর্বল লেখা — suggestionসহ। Next.js, TypeScript, MongoDB-র মতো tech শব্দ বোঝা হয়, ভুল ধরা হয় না।"
                  )}
                </p>
                <textarea
                  value={wrText}
                  onChange={(e) => setWrText(e.target.value)}
                  rows={8}
                  placeholder={t("Paste resume text, cover letter, anything…", "Resume-এর লেখা, cover letter, যেকোনো লেখা paste করো…")}
                  className={textareaCls}
                />
                {wrError && <p className={errorBox}>{wrError}</p>}
                <button onClick={() => void runWriting()} disabled={wrLoading} className={primaryBtn}>
                  {wrLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <SpellCheck className="h-5 w-5" />}
                  {wrLoading ? t("Checking…", "Check হচ্ছে…") : t("Check spelling & grammar", "বানান ও ব্যাকরণ check করো")}
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setWrText(SAMPLE_WRITING)}
                    disabled={wrLoading}
                    className={sampleBtn}
                  >
                    <Sparkles className="h-4 w-4" />
                    {t("Fill sample with errors", "ভুলসহ sample বসাও")}
                  </button>
                  {report?.parsedText && (
                    <button
                      onClick={() => {
                        setWrText(report.parsedText);
                        void runWriting(report.parsedText);
                      }}
                      disabled={wrLoading}
                      className={sampleBtn}
                    >
                      <FileText className="h-4 w-4" />
                      {t("Check my checked resume", "Check করা resume-টাই দেখো")}
                    </button>
                  )}
                </div>
                {wrReport && (
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
                        {wrReport.summary.total === 0
                          ? t("No problems found — clean writing.", "কোনো সমস্যা পাওয়া যায়নি — লেখা পরিষ্কার।")
                          : `${wrReport.summary.spelling} ${t("spelling", "বানান")} · ${wrReport.summary.grammar} ${t("grammar/style", "ব্যাকরণ/style")} · ${wrReport.summary.words} ${t("words checked", "শব্দ check হয়েছে")}`}
                      </p>
                      {wrReport.findings.length > 0 && (
                        <button
                          onClick={async () => {
                            const lines = wrReport.findings.map(
                              (f) =>
                                `- ${f.message.en}${f.suggestions?.length ? ` → ${f.suggestions.join(" / ")}` : ""}`
                            );
                            try {
                              await navigator.clipboard.writeText(lines.join("\n"));
                              setWrCopied(true);
                              setTimeout(() => setWrCopied(false), 1600);
                            } catch {
                              // clipboard unavailable
                            }
                          }}
                          className="flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
                        >
                          {wrCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {wrCopied ? t("Copied", "Copy হয়েছে") : t("Copy fix list", "Fix list copy করো")}
                        </button>
                      )}
                    </div>
                    <ul className="mt-3 space-y-2">
                      {wrReport.findings.map((f, i) => (
                        <li
                          key={i}
                          className={`rounded-xl border p-3 text-sm ${
                            f.severity === "error"
                              ? "border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"
                              : "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10"
                          }`}
                        >
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {f.message[lang]}
                            {f.count && f.count > 1 ? ` (${f.count}×)` : ""}
                          </p>
                          {f.suggestions && f.suggestions.length > 0 && (
                            <p className="mt-1 text-[#0e7c7b] dark:text-teal-300">
                              {t("Suggestion: ", "Suggestion: ")}
                              <strong>{f.suggestions.join(" / ")}</strong>
                            </p>
                          )}
                          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {f.context}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {tool === "fakejob" && <FakeJobTool lang={lang} />}
            {tool === "skillgap" && (
              <SkillGapTool
                lang={lang}
                lastResumeText={report?.parsedText || text}
                jobDescription={jobDescription}
              />
            )}
            {tool === "interview" && (
              <InterviewTool
                lang={lang}
                lastResumeText={report?.parsedText || text}
                jobDescription={jobDescription}
              />
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 dark:border-slate-700/60 dark:bg-[#0b1f3a]">
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          NLens — ATS Resume Checker · {t("Phase 5: Fake job check + Skill roadmap + Interview practice", "Phase 5: ভুয়া job check + Skill roadmap + Interview practice")} ·{" "}
          {t("Scores are estimates, not a job guarantee.", "Scoreগুলো estimate, চাকরির প্রতিশ্রুতি না।")}
        </p>
      </footer>
    </main>
  );
}
