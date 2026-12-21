"use client";

import { useRef, useState } from "react";
import { UploadCloud, FileText, Type, Sparkles, ShieldCheck, Loader2, X } from "lucide-react";
import Logo from "@/components/Logo";
import Report from "@/components/Report";
import { SAMPLE_RESUME } from "@/lib/sample";
import type { AtsReport, Lang } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AtsReport | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  async function runCheck(overrideText?: string) {
    setError(null);
    setLoading(true);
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
          body: JSON.stringify({ text: body }),
        });
      } else {
        if (!file) {
          setError(t("Please choose a PDF/DOCX resume first.", "আগে PDF/DOCX resume বেছে নাও।"));
          return;
        }
        const form = new FormData();
        form.append("resume", file);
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
          "Could not reach the NLens server. Make sure the server is running on port 5050.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5050 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setLoading(false);
    }
  }

  function trySample() {
    setTab("paste");
    setText(SAMPLE_RESUME);
    void runCheck(SAMPLE_RESUME);
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Logo size={38} />
            <div className="leading-tight">
              <p className="text-lg font-extrabold tracking-tight text-[#0b1f3a]">NLens</p>
              <p className="text-[11px] font-medium text-slate-500">ATS Resume Checker</p>
            </div>
          </div>
          <div className="flex overflow-hidden rounded-full border border-slate-300 text-sm font-semibold">
            <button
              onClick={() => setLang("en")}
              className={`px-3.5 py-1.5 ${lang === "en" ? "bg-[#0b1f3a] text-white" : "bg-white text-slate-600"}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("bn")}
              className={`px-3.5 py-1.5 ${lang === "bn" ? "bg-[#0b1f3a] text-white" : "bg-white text-slate-600"}`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </header>

      {/* Hero + checker */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-10 pt-10 sm:pt-14">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0b1f3a] sm:text-4xl">
            See your resume through ATS eyes
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {t(
              "Upload your resume and get an instant ATS score — what is working, what is costing you points, and exactly how to fix it. Explanations in English and Bangla.",
              "Resume upload করলেই সাথে সাথে ATS score পাবে — কী ঠিক আছে, কোথায় নম্বর কাটা যাচ্ছে, আর কীভাবে ঠিক করবে। ব্যাখ্যা English আর বাংলায়।"
            )}
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex gap-2">
            <button
              onClick={() => setTab("upload")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                tab === "upload" ? "bg-[#0b1f3a] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <UploadCloud className="h-4 w-4" /> {t("Upload file", "File upload")}
            </button>
            <button
              onClick={() => setTab("paste")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                tab === "paste" ? "bg-[#0b1f3a] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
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
                dragging ? "border-[#0e7c7b] bg-teal-50" : "border-slate-300 hover:border-[#0e7c7b]"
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
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[#0b1f3a]">
                  <FileText className="h-5 w-5 text-[#0e7c7b]" />
                  {file.name}
                  <button
                    aria-label="Remove file"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="rounded-full bg-slate-100 p-1 text-slate-500 hover:bg-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <>
                  <UploadCloud className="mx-auto h-10 w-10 text-[#0e7c7b]" />
                  <p className="mt-2 text-sm font-semibold text-[#0b1f3a]">
                    {t("Drag & drop your resume here, or click to choose", "Resume এখানে drag করে ছাড়ো, অথবা click করে বেছে নাও")}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">PDF / DOCX · {t("max 5 MB", "সর্বোচ্চ ৫ MB")}</p>
                </>
              )}
            </div>
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder={t("Paste your full resume text here…", "পুরো resume-এর লেখা এখানে paste করো…")}
              className="mt-4 w-full resize-y rounded-2xl border border-slate-300 p-4 text-sm leading-relaxed outline-none focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100"
            />
          )}

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
          )}

          <button
            onClick={() => void runCheck()}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0a6363] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {loading ? t("Checking…", "Check হচ্ছে…") : t("Check my resume", "আমার resume check করো")}
          </button>

          <button
            onClick={trySample}
            disabled={loading}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {t("Try a sample resume", "Sample resume দিয়ে চেষ্টা করো")}
          </button>

          <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0e7c7b]" />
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
            { en: "2. Get your ATS score", bn: "২. ATS score পাও" },
            { en: "3. Fix, then check again", bn: "৩. ঠিক করে আবার check করো" },
          ].map((step) => (
            <div key={step.en} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0b1f3a]">
              {lang === "bn" ? step.bn : step.en}
            </div>
          ))}
        </div>
      </section>

      {report && <Report report={report} lang={lang} />}

      <footer className="border-t border-slate-200 bg-white py-6">
        <p className="text-center text-xs text-slate-500">
          NLens — ATS Resume Checker · {t("Phase 1: General Score", "Phase 1: General Score")} ·{" "}
          {t("Score is an estimate, not a job guarantee.", "Score একটা estimate, চাকরির প্রতিশ্রুতি না।")}
        </p>
      </footer>
    </main>
  );
}
