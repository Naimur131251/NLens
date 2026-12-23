"use client";

import { useEffect, useRef, useState } from "react";
import {
  UploadCloud, FileText, Type, Sparkles, ShieldCheck, Loader2, X,
  ChevronDown, Target, Mail, FileSignature, Github, Globe, Scale,
  Wand2, SpellCheck, Copy, Check, ShieldAlert, Route, MessagesSquare,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import Report, { ToolReportView } from "@/components/Report";
import { RewriteOptions, fetchRewrite } from "@/components/Rewrite";
import { FakeJobTool, InterviewTool, SkillGapTool } from "@/components/Phase5";
import { apiFetch } from "@/lib/api";
import {
  SAMPLE_RESUME, SAMPLE_JOB_DESCRIPTION, SAMPLE_COVER_LETTER,
  SAMPLE_EMAIL_SUBJECT, SAMPLE_EMAIL_BODY, SAMPLE_WEAK_BULLET, SAMPLE_SUMMARY, SAMPLE_WRITING,
} from "@/lib/sample";
import type {
  AtsReport, ConsistencyReport, GitHubReport, PortfolioReport,
  RewriteResult, ToolReport, WritingReport,
} from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const textareaCls =
  "w-full resize-y rounded-2xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";

export default function Home() {
  const [tab, setTab] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [jdOpen, setJdOpen] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slowServer, setSlowServer] = useState(false);

  useEffect(() => {
    if (!loading) {
      setSlowServer(false);
      return;
    }
    const t = window.setTimeout(() => setSlowServer(true), 8000);
    // apiFetch retries once on a cold start and announces it — show the
    // waking-up message right away instead of an error.
    const onWaking = () => setSlowServer(true);
    window.addEventListener("nlens-server-waking", onWaking);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("nlens-server-waking", onWaking);
    };
  }, [loading]);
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

  function pickFile(f: File | null) {
    setError(null);
    if (!f) return setFile(null);
    const ok = /\.(pdf|docx)$/i.test(f.name);
    if (!ok) {
      setError("Only PDF and DOCX files are supported.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError("File is too large. Maximum size is 5 MB.");
      return;
    }
    setFile(f);
  }

  async function runCheck(overrideText?: string, overrideJd?: string) {
    setError(null);
    setLoading(true);
    const jd = (overrideJd ?? jobDescription).trim();
    try {
      let res: Response;
      if (overrideText !== undefined || tab === "paste") {
        const body = overrideText ?? text;
        if (body.trim().length < 120) {
          setError("Please paste your full resume text first.");
          return;
        }
        res = await apiFetch("/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: body, ...(jd ? { jobDescription: jd } : {}) }),
        });
      } else {
        if (!file) {
          setError("Please choose a PDF/DOCX resume first.");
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
          data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      setReport(data.report as AtsReport);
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
        "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again."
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
          data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      if (kind === "cover") setClReport(data.report as ToolReport);
      else setEmReport(data.report as ToolReport);
    } catch {
      setErr(
        "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again."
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
          data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      if (kind === "github") setGhReport(data.report as GitHubReport);
      else if (kind === "portfolio") setPfReport(data.report as PortfolioReport);
      else setConsReport(data.report as ConsistencyReport);
    } catch {
      setErr(
        "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again."
      );
    } finally {
      setLoad(false);
    }
  }

  async function runRewrite() {
    setRwError(null);
    if (rwText.trim().length < 15) {
      setRwError("Paste a bullet or summary first.");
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
        "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again."
      );
    } finally {
      setRwLoading(false);
    }
  }

  async function runWriting(sourceText?: string) {
    const body = sourceText ?? wrText;
    setWrError(null);
    if (body.trim().length < 20) {
      setWrError("Paste some text first.");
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
          data?.error || "Something went wrong. Please try again."
        );
        return;
      }
      setWrReport(data.report as WritingReport);
    } catch {
      setWrError(
        "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again."
      );
    } finally {
      setWrLoading(false);
    }
  }

  const tabBtn = (active: boolean) =>
    `flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2.5 text-[13px] font-semibold transition sm:gap-2 sm:px-4 sm:text-sm hover:-translate-y-px active:translate-y-0 active:scale-[0.99] ${
      active
        ? "bg-[#0b1f3a] text-white dark:bg-teal-500 dark:text-[#081426]"
        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:hover:bg-slate-700/70"
    }`;
  const sampleBtn =
    "mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-[#0e7c7b] active:translate-y-0 active:scale-[0.99] hover:text-[#0e7c7b] disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300";
  const primaryBtn =
    "mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-3.5 text-base font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#0a6363] hover:shadow-md active:translate-y-0 active:scale-[0.99] disabled:opacity-60 dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400";
  const errorBox =
    "mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300";

  return (
    <main className="min-h-screen">
      <Header />

      {/* Hero + checker */}
      <section id="checker" className="relative mx-auto w-full max-w-5xl scroll-mt-20 px-4 pb-10 pt-10 sm:pt-14">
        <div className="hero-glow" aria-hidden="true" />
        <div className="relative text-center">
          <h1 className="anim-fade-rise text-3xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50 sm:text-4xl">
            See your resume through ATS eyes
          </h1>
          <p
            className="anim-fade-rise mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base"
            style={{ "--anim-delay": "120ms" } as React.CSSProperties}
          >
            {"Upload your resume and get an instant ATS score — what is working, what is costing you points, and exactly how to fix it. Add a job description to also get a separate Job Match Score."}
          </p>
        </div>

        <div
          className="anim-fade-rise relative mx-auto mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700/60 dark:bg-[#0e2238]"
          style={{ "--anim-delay": "240ms" } as React.CSSProperties}
        >
          <div className="flex gap-2">
            <button onClick={() => setTab("upload")} className={tabBtn(tab === "upload")}>
              <UploadCloud className="h-4 w-4" /> {"Upload file"}
            </button>
            <button onClick={() => setTab("paste")} className={tabBtn(tab === "paste")}>
              <Type className="h-4 w-4" /> {"Paste text"}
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
                    {"Drag & drop your resume here, or click to choose"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{"PDF / DOCX · max 5 MB"}</p>
                </>
              )}
            </div>
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder={"Paste your full resume text here…"}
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
                {"Add a job description (optional)"}
                {jobDescription.trim() && (
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-[#0e7c7b] ring-1 ring-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/30">
                    {"Job Match on"}
                  </span>
                )}
              </span>
              <ChevronDown className={`h-4 w-4 transition-transform ${jdOpen ? "rotate-180" : ""}`} />
            </button>
            {jdOpen && (
              <div className="px-4 pb-4">
                <p className="mb-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {"Paste the full job post to get a separate Job Match Score — matched and missing keywords, title and experience match."}
                </p>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={7}
                  placeholder={"Paste the full job description here…"}
                  className={textareaCls}
                />
                <button
                  onClick={() => setJobDescription(SAMPLE_JOB_DESCRIPTION)}
                  className="mt-2 text-sm font-semibold text-[#0e7c7b] hover:underline dark:text-teal-300"
                >
                  {"Use a sample job description"}
                </button>
              </div>
            )}
          </div>

          {error && <p className={errorBox}>{error}</p>}

          <button onClick={() => void runCheck()} disabled={loading} className={primaryBtn}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {loading
              ? "Checking…"
              : jobDescription.trim()
                ? "Check resume + job match"
                : "Check my resume"}
          </button>

          {loading && slowServer && (
            <p className="anim-fade-in mt-3 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {"Waking up the server — the first check can take up to a minute. Hang tight."}
            </p>
          )}

          <button onClick={trySample} disabled={loading} className={sampleBtn}>
            <Sparkles className="h-4 w-4" />
            {"Try sample resume + job match"}
          </button>

          <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0e7c7b] dark:text-teal-300" />
            {"Privacy: your file is processed in memory only and is never saved. No sign-up needed."}
          </p>
        </div>

        {/* How it works */}
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 text-center sm:grid-cols-3">
          {["1. Upload or paste", "2. Get your ATS scores", "3. Fix, then check again"].map((step, i) => (
            <div
              key={step}
              className="anim-fade-rise hover-lift rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0b1f3a] dark:border-slate-700/60 dark:bg-[#0e2238] dark:text-slate-100"
              style={{ "--anim-delay": `${360 + i * 110}ms` } as React.CSSProperties}
            >
              {step}
            </div>
          ))}
        </div>
      </section>

      {report && <Report report={report} />}

      {/* Phase 2 tools: cover letter + application email */}
      <section id="tools" className="mx-auto w-full max-w-5xl scroll-mt-20 px-4 pb-16">
        <div className="mx-auto max-w-2xl">
          <Reveal>
          <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
            {"More checks"}
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-300">
            {"A strong resume can still lose to a weak cover letter, email, GitHub or portfolio — or to spelling mistakes and weak bullets. Check and fix all of it here."}
          </p>

          </Reveal>
          <Reveal delay={120}>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700/60 dark:bg-[#0e2238]">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              <button onClick={() => setTool("cover")} className={tabBtn(tool === "cover")}>
                <FileSignature className="h-4 w-4 shrink-0" /> {"Cover letter"}
              </button>
              <button onClick={() => setTool("email")} className={tabBtn(tool === "email")}>
                <Mail className="h-4 w-4 shrink-0" /> {"Email"}
              </button>
              <button onClick={() => setTool("github")} className={tabBtn(tool === "github")}>
                <Github className="h-4 w-4 shrink-0" /> GitHub
              </button>
              <button onClick={() => setTool("portfolio")} className={tabBtn(tool === "portfolio")}>
                <Globe className="h-4 w-4 shrink-0" /> {"Portfolio"}
              </button>
              <button onClick={() => setTool("consistency")} className={tabBtn(tool === "consistency")}>
                <Scale className="h-4 w-4 shrink-0" /> {"Consistency"}
              </button>
              <button onClick={() => setTool("rewrite")} className={tabBtn(tool === "rewrite")}>
                <Wand2 className="h-4 w-4 shrink-0" /> {"Improve"}
              </button>
              <button onClick={() => setTool("writing")} className={tabBtn(tool === "writing")}>
                <SpellCheck className="h-4 w-4 shrink-0" /> {"Spelling"}
              </button>
              <button onClick={() => setTool("fakejob")} className={tabBtn(tool === "fakejob")}>
                <ShieldAlert className="h-4 w-4 shrink-0" /> {"Fake job?"}
              </button>
              <button onClick={() => setTool("skillgap")} className={tabBtn(tool === "skillgap")}>
                <Route className="h-4 w-4 shrink-0" /> {"Skill gap"}
              </button>
              <button onClick={() => setTool("interview")} className={tabBtn(tool === "interview")}>
                <MessagesSquare className="h-4 w-4 shrink-0" /> {"Interview"}
              </button>
            </div>

            <div key={tool} className="anim-fade-in">
            {tool === "cover" && (
              <div className="mt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={clTitle}
                    onChange={(e) => setClTitle(e.target.value)}
                    placeholder={"Job title (optional)"}
                    className={inputCls}
                  />
                  <input
                    value={clCompany}
                    onChange={(e) => setClCompany(e.target.value)}
                    placeholder={"Company name (optional)"}
                    className={inputCls}
                  />
                </div>
                <textarea
                  value={clText}
                  onChange={(e) => setClText(e.target.value)}
                  rows={10}
                  placeholder={"Paste your cover letter here…"}
                  className={`mt-3 ${textareaCls}`}
                />
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={clUseJd}
                    onChange={(e) => setClUseJd(e.target.checked)}
                    className="h-4 w-4 accent-[#0e7c7b]"
                  />
                  {"Also match against the job description above"}
                </label>
                {clError && <p className={errorBox}>{clError}</p>}
                <button onClick={() => void runTool("cover")} disabled={clLoading} className={primaryBtn}>
                  {clLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {clLoading ? "Checking…" : "Check cover letter"}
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
                  {"Fill a sample cover letter"}
                </button>
                {clReport && (
                  <ToolReportView
                    report={clReport}
                    title="Cover Letter Score"
                  />
                )}
              </div>
            )}
            {tool === "email" && (
              <div className="mt-4">
                <input
                  value={emSubject}
                  onChange={(e) => setEmSubject(e.target.value)}
                  placeholder={"Email subject line"}
                  className={inputCls}
                />
                <textarea
                  value={emBody}
                  onChange={(e) => setEmBody(e.target.value)}
                  rows={9}
                  placeholder={"Paste your application email here…"}
                  className={`mt-3 ${textareaCls}`}
                />
                {emError && <p className={errorBox}>{emError}</p>}
                <button onClick={() => void runTool("email")} disabled={emLoading} className={primaryBtn}>
                  {emLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {emLoading ? "Checking…" : "Check email"}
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
                  {"Fill a sample email"}
                </button>
                {emReport && (
                  <ToolReportView
                    report={emReport}
                    title="Application Email Score"
                  />
                )}
              </div>
            )}
            {tool === "github" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {"Recruiters open your GitHub. We check your public profile, top repos, READMEs, activity and skill signals. Pinned repos are not visible via GitHub's public API, so your top repos by stars/recent activity are checked instead."}
                </p>
                <input
                  value={ghUsername}
                  onChange={(e) => setGhUsername(e.target.value)}
                  placeholder={"GitHub username or profile link, e.g. Naimur131251"}
                  className={inputCls}
                />
                {ghError && <p className={errorBox}>{ghError}</p>}
                <button onClick={() => void runProfileTool("github")} disabled={ghLoading} className={primaryBtn}>
                  {ghLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {ghLoading ? "Checking GitHub…" : "Check GitHub profile"}
                </button>
                {ghReport && (
                  <>
                    <ToolReportView
                      report={ghReport}
                      title="GitHub Profile Score"
                      subtitle={`${ghReport.profile.login} · ${ghReport.profile.publicRepos} ${"public repos"} · ${ghReport.profile.followers} ${"followers"}`}
                    />
                    {ghReport.profile.topRepos.length > 0 && (
                      <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700/60">
                        <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
                          {"Top repos checked"}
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
                                {r.homepage ? ` · ${"live link ✓"}` : ""}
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
                  {"We open your portfolio like a recruiter would: does it load, is it secure and mobile-friendly, can they contact you, and do your project links still work?"}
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
                  {pfLoading ? "Opening your portfolio…" : "Check portfolio website"}
                </button>
                {pfReport && (
                  <ToolReportView
                    report={pfReport}
                    title="Portfolio Website Score"
                    subtitle={`${pfReport.site.finalUrl} · ${"status"} ${pfReport.site.status} · ${pfReport.site.linksOk}/${pfReport.site.linksChecked} ${"sampled links open"}`}
                  />
                )}
              </div>
            )}

            {tool === "consistency" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {"Recruiters compare your resume, LinkedIn and GitHub. Mismatched names, titles, dates or skills with no proof raise suspicion. LinkedIn cannot be read automatically — paste your headline, About and experience text below."}
                </p>
                <textarea
                  value={consResume}
                  onChange={(e) => setConsResume(e.target.value)}
                  rows={5}
                  placeholder={
                    report
                      ? "Leave empty to use the resume you just checked above, or paste another resume text…"
                      : "Paste your resume text here…"
                  }
                  className={textareaCls}
                />
                <textarea
                  value={consLinkedIn}
                  onChange={(e) => setConsLinkedIn(e.target.value)}
                  rows={5}
                  placeholder={"Paste your LinkedIn headline + About + experience text…"}
                  className={`mt-3 ${textareaCls}`}
                />
                <input
                  value={consGitHub}
                  onChange={(e) => setConsGitHub(e.target.value)}
                  placeholder={"GitHub username (optional if LinkedIn given)"}
                  className={`mt-3 ${inputCls}`}
                />
                {consError && <p className={errorBox}>{consError}</p>}
                <button onClick={() => void runProfileTool("consistency")} disabled={consLoading} className={primaryBtn}>
                  {consLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {consLoading ? "Comparing…" : "Check consistency"}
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
                  {"Fill matching sample data"}
                </button>
                {consReport && (
                  <>
                    {consReport.mismatches.length > 0 && (
                      <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-500/30 dark:bg-red-500/10">
                        <p className="text-sm font-bold text-red-700 dark:text-red-300">
                          {"Mismatches found"} ({consReport.mismatches.length})
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-800 dark:text-red-200">
                          {consReport.mismatches.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <ToolReportView
                      report={consReport}
                      title="Consistency Score"
                      subtitle={"Text-signal based — a guide, not proof"}
                    />
                  </>
                )}
              </div>
            )}

            {tool === "rewrite" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {"Paste a weak bullet or your summary and get 3 stronger versions. Facts are never invented — where a number would help you get a [bracket placeholder] to fill with your real number. With a Gemini API key on the server this uses AI; without one it uses honest rule-based suggestions, labelled as such."}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setRwType("bullet")} className={tabBtn(rwType === "bullet")}>
                    {"Bullet"}
                  </button>
                  <button onClick={() => setRwType("summary")} className={tabBtn(rwType === "summary")}>
                    {"Summary"}
                  </button>
                </div>
                <textarea
                  value={rwText}
                  onChange={(e) => setRwText(e.target.value)}
                  rows={rwType === "summary" ? 5 : 3}
                  placeholder={
                    rwType === "summary"
                      ? "Paste your current summary…"
                      : "Paste one weak bullet…"
                  }
                  className={`mt-3 ${textareaCls}`}
                />
                <input
                  value={rwTitle}
                  onChange={(e) => setRwTitle(e.target.value)}
                  placeholder={"Target job title (optional)"}
                  className={`mt-3 ${inputCls}`}
                />
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rwUseJd}
                    onChange={(e) => setRwUseJd(e.target.checked)}
                    className="h-4 w-4 accent-[#0e7c7b]"
                  />
                  {"Also tailor to the job description above"}
                </label>
                {rwError && <p className={errorBox}>{rwError}</p>}
                <button onClick={() => void runRewrite()} disabled={rwLoading} className={primaryBtn}>
                  {rwLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Wand2 className="h-5 w-5" />}
                  {rwLoading ? "Improving…" : "Improve it"}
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
                  {"Fill a weak sample"}
                </button>
                {rwResult && <RewriteOptions result={rwResult} />}
              </div>
            )}

            {tool === "writing" && (
              <div className="mt-4">
                <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {"Spelling mistakes, repeated words, a/an errors and weak phrases — with suggestions. Tech words like Next.js, TypeScript and MongoDB are understood and not flagged."}
                </p>
                <textarea
                  value={wrText}
                  onChange={(e) => setWrText(e.target.value)}
                  rows={8}
                  placeholder={"Paste resume text, cover letter, anything…"}
                  className={textareaCls}
                />
                {wrError && <p className={errorBox}>{wrError}</p>}
                <button onClick={() => void runWriting()} disabled={wrLoading} className={primaryBtn}>
                  {wrLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <SpellCheck className="h-5 w-5" />}
                  {wrLoading ? "Checking…" : "Check spelling & grammar"}
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setWrText(SAMPLE_WRITING)}
                    disabled={wrLoading}
                    className={sampleBtn}
                  >
                    <Sparkles className="h-4 w-4" />
                    {"Fill sample with errors"}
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
                      {"Check my checked resume"}
                    </button>
                  )}
                </div>
                {wrReport && (
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#0b1f3a] dark:text-slate-100">
                        {wrReport.summary.total === 0
                          ? "No problems found — clean writing."
                          : `${wrReport.summary.spelling} ${"spelling"} · ${wrReport.summary.grammar} ${"grammar/style"} · ${wrReport.summary.words} ${"words checked"}`}
                      </p>
                      {wrReport.findings.length > 0 && (
                        <button
                          onClick={async () => {
                            const lines = wrReport.findings.map(
                              (f) =>
                                `- ${f.message}${f.suggestions?.length ? ` → ${f.suggestions.join(" / ")}` : ""}`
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
                          {wrCopied ? "Copied" : "Copy fix list"}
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
                            {f.message}
                            {f.count && f.count > 1 ? ` (${f.count}×)` : ""}
                          </p>
                          {f.suggestions && f.suggestions.length > 0 && (
                            <p className="mt-1 text-[#0e7c7b] dark:text-teal-300">
                              {"Suggestion: "}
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

            {tool === "fakejob" && <FakeJobTool />}
            {tool === "skillgap" && (
              <SkillGapTool
                lastResumeText={report?.parsedText || text}
                jobDescription={jobDescription}
              />
            )}
            {tool === "interview" && (
              <InterviewTool
                lastResumeText={report?.parsedText || text}
                jobDescription={jobDescription}
              />
            )}
            </div>
          </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </main>
  );
}
