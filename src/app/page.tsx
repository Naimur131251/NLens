"use client";

import { useEffect, useRef, useState } from "react";
import {
  UploadCloud, FileText, Type, Sparkles, ShieldCheck, Loader2, X,
  Sun, Moon, ChevronDown, Target, Mail, FileSignature,
} from "lucide-react";
import Logo from "@/components/Logo";
import Report, { ToolReportView } from "@/components/Report";
import {
  SAMPLE_RESUME, SAMPLE_JOB_DESCRIPTION, SAMPLE_COVER_LETTER,
  SAMPLE_EMAIL_SUBJECT, SAMPLE_EMAIL_BODY,
} from "@/lib/sample";
import type { AtsReport, Lang, ToolReport } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const textareaCls =
  "w-full resize-y rounded-2xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [dark, setDark] = useState(false);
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

  // Cover letter tool
  const [tool, setTool] = useState<"cover" | "email">("cover");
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

  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("nlens-theme", next ? "dark" : "light");
    } catch {
      // storage unavailable — theme still applies for this visit
    }
  }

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
        res = await fetch(`${API_URL}/api/check`, {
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
        res = await fetch(`${API_URL}/api/check`, { method: "POST", body: form });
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
          ? await fetch(`${API_URL}/api/check-cover-letter`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: clText,
                jobTitle: clTitle,
                company: clCompany,
                ...(clUseJd && jobDescription.trim() ? { jobDescription } : {}),
              }),
            })
          : await fetch(`${API_URL}/api/check-email`, {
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
      {/* Header */}
      <header className="border-b border-slate-200 bg-white dark:border-slate-700/60 dark:bg-[#0b1f3a]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Logo size={38} />
            <div className="leading-tight">
              <p className="text-lg font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">NLens</p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">ATS Resume Checker</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label={dark ? t("Switch to light theme", "Light theme-এ যাও") : t("Switch to dark theme", "Dark theme-এ যাও")}
              title={dark ? t("Light theme", "Light theme") : t("Dark theme", "Dark theme")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] dark:border-slate-600 dark:text-amber-300 dark:hover:border-teal-400"
            >
              {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
            <div className="flex overflow-hidden rounded-full border border-slate-300 text-sm font-semibold dark:border-slate-600">
              <button
                onClick={() => setLang("en")}
                className={`px-3.5 py-1.5 ${lang === "en" ? "bg-[#0b1f3a] text-white dark:bg-teal-500 dark:text-[#081426]" : "bg-white text-slate-600 dark:bg-transparent dark:text-slate-300"}`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("bn")}
                className={`px-3.5 py-1.5 ${lang === "bn" ? "bg-[#0b1f3a] text-white dark:bg-teal-500 dark:text-[#081426]" : "bg-white text-slate-600 dark:bg-transparent dark:text-slate-300"}`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>
      </header>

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
            {t(
              "Privacy: your file is processed in memory only and is never saved on the server or in any database. No login needed.",
              "Privacy: তোমার file শুধু memory-তে process হয়, server বা database-এ কখনো save হয় না। Login লাগবে না।"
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

      {report && <Report report={report} lang={lang} />}

      {/* Phase 2 tools: cover letter + application email */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-16">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
            {t("More checks", "আরও check")}
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-300">
            {t(
              "A strong resume can still lose to a weak cover letter or email. Check both here — same rule-based scoring, nothing is saved.",
              "ভালো resume-ও দুর্বল cover letter বা email-এর জন্য বাদ পড়তে পারে। দুটোই এখানে check করো — একই rule-based score, কিছুই save হয় না।"
            )}
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700/60 dark:bg-[#0e2238]">
            <div className="flex gap-2">
              <button onClick={() => setTool("cover")} className={tabBtn(tool === "cover")}>
                <FileSignature className="h-4 w-4" /> {t("Cover letter", "Cover letter")}
              </button>
              <button onClick={() => setTool("email")} className={tabBtn(tool === "email")}>
                <Mail className="h-4 w-4" /> {t("Application email", "Application email")}
              </button>
            </div>

            {tool === "cover" ? (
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
            ) : (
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
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 dark:border-slate-700/60 dark:bg-[#0b1f3a]">
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          NLens — ATS Resume Checker · {t("Phase 2: Job Match + Cover Letter + Email", "Phase 2: Job Match + Cover Letter + Email")} ·{" "}
          {t("Scores are estimates, not a job guarantee.", "Scoreগুলো estimate, চাকরির প্রতিশ্রুতি না।")}
        </p>
      </footer>
    </main>
  );
}
