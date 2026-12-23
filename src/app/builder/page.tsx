"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus, Trash2, ArrowUp, ArrowDown, Download, Sparkles, Eraser,
  Import, Loader2, Gauge,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ScoreCircle } from "@/components/Report";
import { ImproveButton } from "@/components/Rewrite";
import { apiFetch } from "@/lib/api";
import { emptyBuilder, emptyEntry, SAMPLE_BUILDER, builderFromParsedText } from "@/lib/builder";
import type { AtsReport, BuilderData, BuilderEntry, BuilderTemplate } from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const labelCls = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400";
const sectionCard =
  "anim-fade-rise hover-lift rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/60 dark:bg-[#0e2238]";
const smallBtn =
  "flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:-translate-y-px hover:border-[#0e7c7b] active:translate-y-0 active:scale-[0.98] hover:text-[#0e7c7b] disabled:opacity-40 dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300";

type EntryKey = "experience" | "projects" | "education";

const TEMPLATES: { id: BuilderTemplate; label: string; hint: string }[] = [
  { id: "classic", label: "Classic", hint: "Navy name, teal headings" },
  { id: "modern", label: "Modern", hint: "Teal accent bar and headings" },
  { id: "minimal", label: "Minimal", hint: "Plain black and gray" },
  { id: "compact", label: "Compact", hint: "Smaller text, tighter spacing" },
];

const TEMPLATE_IDS = TEMPLATES.map((t) => t.id);

// Live-preview look per template. All four stay single-column with standard
// headings, so every one is ATS-safe; only colour, size and spacing change.
const PREVIEW_STYLES: Record<
  BuilderTemplate,
  {
    page: string;
    accentBar: boolean;
    name: string;
    title: string;
    contact: string;
    heading: string;
    body: string;
    entry: string;
    entryTitle: string;
    entryMeta: string;
    bullet: string;
  }
> = {
  classic: {
    page: "p-7",
    accentBar: false,
    name: "text-[22px] font-extrabold leading-tight text-slate-900",
    title: "mt-0.5 text-sm font-semibold text-[#0e7c7b]",
    contact: "text-xs text-slate-600",
    heading:
      "mt-5 border-b border-slate-300 pb-1 text-[13px] font-bold uppercase tracking-wider text-[#0e7c7b]",
    body: "mt-2 text-[13px] leading-relaxed text-slate-800",
    entry: "mt-3",
    entryTitle: "text-[13px] font-bold text-slate-900",
    entryMeta: "text-xs text-slate-600",
    bullet: "pl-4 text-[13px] leading-relaxed text-slate-800 [text-indent:-0.85rem]",
  },
  modern: {
    page: "p-7",
    accentBar: true,
    name: "text-[24px] font-extrabold leading-tight tracking-tight text-[#0b1f3a]",
    title: "mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#0e7c7b]",
    contact: "text-xs text-slate-600",
    heading:
      "mt-5 rounded-md bg-teal-50 px-2.5 py-1.5 text-[13px] font-bold uppercase tracking-wider text-[#0e7c7b]",
    body: "mt-2 text-[13px] leading-relaxed text-slate-800",
    entry: "mt-3",
    entryTitle: "text-[13px] font-bold text-[#0b1f3a]",
    entryMeta: "text-xs font-medium text-[#0e7c7b]",
    bullet: "pl-4 text-[13px] leading-relaxed text-slate-800 [text-indent:-0.85rem]",
  },
  minimal: {
    page: "p-7",
    accentBar: false,
    name: "text-[20px] font-bold leading-tight text-black",
    title: "mt-0.5 text-sm font-medium text-gray-600",
    contact: "text-xs text-gray-600",
    heading:
      "mt-5 border-b border-gray-300 pb-1 text-[13px] font-bold uppercase tracking-wider text-black",
    body: "mt-2 text-[13px] leading-relaxed text-gray-800",
    entry: "mt-3",
    entryTitle: "text-[13px] font-bold text-black",
    entryMeta: "text-xs text-gray-600",
    bullet: "pl-4 text-[13px] leading-relaxed text-gray-800 [text-indent:-0.85rem]",
  },
  compact: {
    page: "p-5",
    accentBar: false,
    name: "text-[18px] font-extrabold leading-tight text-slate-900",
    title: "mt-0.5 text-xs font-semibold text-[#0e7c7b]",
    contact: "text-[11px] leading-snug text-slate-600",
    heading:
      "mt-3 border-b border-slate-300 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0e7c7b]",
    body: "mt-1 text-xs leading-snug text-slate-800",
    entry: "mt-2",
    entryTitle: "text-xs font-bold text-slate-900",
    entryMeta: "text-[11px] leading-snug text-slate-600",
    bullet: "pl-4 text-xs leading-snug text-slate-800 [text-indent:-0.85rem]",
  },
};

export default function BuilderPage() {
  const [data, setData] = useState<BuilderData>(emptyBuilder());
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [template, setTemplate] = useState<BuilderTemplate>("classic");
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkReport, setCheckReport] = useState<AtsReport | null>(null);

  // Load draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem("nlens-builder-draft");
      if (raw) {
        const { template: savedTemplate, ...savedData } = JSON.parse(raw);
        setData({ ...emptyBuilder(), ...savedData });
        if (TEMPLATE_IDS.includes(savedTemplate)) setTemplate(savedTemplate);
      }
    } catch {
      // corrupted draft — start fresh
    }
    setLoaded(true);
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        "nlens-builder-draft",
        JSON.stringify({ ...data, template })
      );
    } catch {
      // storage full/unavailable — draft simply won't persist
    }
  }, [data, template, loaded]);

  const set = <K extends keyof BuilderData>(key: K, value: BuilderData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  function updateEntry(key: EntryKey, i: number, patch: Partial<BuilderEntry>) {
    setData((d) => ({
      ...d,
      [key]: d[key].map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    }));
  }
  function moveEntry(key: EntryKey, i: number, dir: -1 | 1) {
    setData((d) => {
      const list = [...d[key]];
      const j = i + dir;
      if (j < 0 || j >= list.length) return d;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...d, [key]: list };
    });
  }
  function removeEntry(key: EntryKey, i: number) {
    setData((d) => ({
      ...d,
      [key]: d[key].length > 1 ? d[key].filter((_, idx) => idx !== i) : [emptyEntry()],
    }));
  }

  function importFromLastCheck() {
    setError(null);
    try {
      const parsed = localStorage.getItem("nlens-last-parsed-text");
      if (!parsed) {
        setError(
          "No recent resume check found. Run a check on the home page first, then come back and import."
        );
        return;
      }
      setData(builderFromParsedText(parsed));
      setNotice(
        "Imported from your last check — please review every field, the split is best-effort."
      );
    } catch {
      setError("Import failed.");
    }
  }

  function clearDraft() {
    setData(emptyBuilder());
    setTemplate("classic");
    setCheckReport(null);
    setNotice(null);
    try {
      localStorage.removeItem("nlens-builder-draft");
    } catch {
      // ignore
    }
  }

  async function downloadResume(kind: "pdf" | "docx") {
    setError(null);
    setDownloading(kind);
    try {
      const res = await apiFetch(`/api/resume/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, template }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(err?.error || `Could not generate the ${kind.toUpperCase()}.`);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.name.trim().replace(/\s+/g, "-") || "NLens"}-Resume.${kind}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(
        "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again."
      );
    } finally {
      setDownloading(null);
    }
  }

  async function checkThisResume() {
    setError(null);
    setChecking(true);
    try {
      const textRes = await apiFetch("/api/resume/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const textData = await textRes.json().catch(() => null);
      if (!textRes.ok || !textData?.text) throw new Error("text failed");
      const res = await apiFetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textData.text }),
      });
      const resData = await res.json().catch(() => null);
      if (!res.ok || !resData?.ok) {
        setError(
          resData?.error || "Check failed — add a bit more content first."
        );
        return;
      }
      setCheckReport(resData.report as AtsReport);
    } catch {
      setError(
        "Could not reach the NLens server. It may be waking up — please wait a few seconds and try again."
      );
    } finally {
      setChecking(false);
    }
  }

  const field = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    placeholder = ""
  ) => (
    <div>
      <label className={labelCls}>{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputCls} />
    </div>
  );

  const entrySection = (
    key: EntryKey,
    title: string,
    titlePlaceholder: string,
    subtitlePlaceholder: string
  ) => (
    <div className={sectionCard}>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">{title}</h2>
        <button
          onClick={() => setData((d) => ({ ...d, [key]: [...d[key], emptyEntry()] }))}
          className={smallBtn}
        >
          <Plus className="h-3.5 w-3.5" /> {"Add"}
        </button>
      </div>
      <div className="mt-4 space-y-5">
        {data[key].map((entry, i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700/60">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">
                {title} {i + 1}
              </span>
              <div className="flex gap-1.5">
                <button onClick={() => moveEntry(key, i, -1)} disabled={i === 0} className={smallBtn} aria-label="Move up">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => moveEntry(key, i, 1)}
                  disabled={i === data[key].length - 1}
                  className={smallBtn}
                  aria-label="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => removeEntry(key, i)} className={smallBtn} aria-label="Remove">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {field("Title", entry.title, (v) => updateEntry(key, i, { title: v }), titlePlaceholder)}
              {field("Company / place", entry.subtitle, (v) => updateEntry(key, i, { subtitle: v }), subtitlePlaceholder)}
              {field("Dates", entry.dates, (v) => updateEntry(key, i, { dates: v }), "2023 – Present")}
              {key === "projects" &&
                field("Live link", entry.link, (v) => updateEntry(key, i, { link: v }), "project.example.com")}
              {key === "projects" &&
                field("Tech used", entry.tech, (v) => updateEntry(key, i, { tech: v }), "Next.js, MongoDB")}
            </div>
            <div className="mt-3">
              <label className={labelCls}>{"Bullets — action verb + what + result (with real numbers)"}</label>
              <div className="space-y-2">
                {entry.bullets.map((bullet, bi) => (
                  <div key={bi}>
                    <div className="flex gap-2">
                      <textarea
                        value={bullet}
                        rows={2}
                        onChange={(e) =>
                          updateEntry(key, i, {
                            bullets: entry.bullets.map((b, idx) => (idx === bi ? e.target.value : b)),
                          })
                        }
                        placeholder={"Built … serving [real number] users"}
                        className={`${inputCls} resize-y`}
                      />
                      <button
                        onClick={() =>
                          updateEntry(key, i, {
                            bullets:
                              entry.bullets.length > 1
                                ? entry.bullets.filter((_, idx) => idx !== bi)
                                : [""],
                          })
                        }
                        className={`${smallBtn} self-start`}
                        aria-label="Remove bullet"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {bullet.trim().length >= 15 && (
                      <ImproveButton
                        text={bullet}
                        jobTitle={data.title}
                        onUse={(chosen) =>
                          updateEntry(key, i, {
                            bullets: entry.bullets.map((b, idx) => (idx === bi ? chosen : b)),
                          })
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => updateEntry(key, i, { bullets: [...entry.bullets, ""] })}
                className={`${smallBtn} mt-2`}
              >
                <Plus className="h-3.5 w-3.5" /> {"Add bullet"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const preview = PREVIEW_STYLES[template];

  const previewEntry = (e: BuilderEntry, i: number) => (
    <div key={i} className={preview.entry}>
      <p className={preview.entryTitle}>
        {[e.title, e.subtitle].filter(Boolean).join(" — ")}
      </p>
      {[e.link, e.tech, e.dates].filter(Boolean).length > 0 && (
        <p className={preview.entryMeta}>{[e.link, e.tech, e.dates].filter(Boolean).join(", ")}</p>
      )}
      <ul className="mt-1 space-y-0.5">
        {e.bullets.filter(Boolean).map((b, bi) => (
          <li key={bi} className={preview.bullet}>
            •&nbsp;&nbsp;{b}
          </li>
        ))}
      </ul>
    </div>
  );
  const previewHeading = (label: string) => <h3 className={preview.heading}>{label}</h3>;

  // Mini swatch shown inside each template option button.
  const templateSwatch = (id: BuilderTemplate) => {
    const bar = (cls: string) => <span className={`block rounded-full ${cls}`} />;
    if (id === "modern")
      return (
        <span className="block overflow-hidden rounded-md bg-white ring-1 ring-slate-200">
          <span className="block h-1.5 bg-[#0e7c7b]" />
          <span className="block space-y-1 p-1.5">
            {bar("h-1.5 w-3/5 bg-[#0b1f3a]")}
            {bar("h-1 w-2/5 bg-[#0e7c7b]")}
            {bar("h-1 w-full bg-teal-100")}
            {bar("h-1 w-11/12 bg-slate-200")}
            {bar("h-1 w-4/5 bg-slate-200")}
          </span>
        </span>
      );
    if (id === "minimal")
      return (
        <span className="block space-y-1 rounded-md bg-white p-1.5 ring-1 ring-slate-200">
          {bar("h-1.5 w-3/5 bg-black")}
          {bar("h-1 w-2/5 bg-gray-400")}
          {bar("h-px w-full bg-gray-300")}
          {bar("h-1 w-11/12 bg-gray-200")}
          {bar("h-1 w-4/5 bg-gray-200")}
        </span>
      );
    if (id === "compact")
      return (
        <span className="block space-y-0.5 rounded-md bg-white p-1.5 ring-1 ring-slate-200">
          {bar("h-1 w-3/5 bg-slate-900")}
          {bar("h-0.5 w-2/5 bg-[#0e7c7b]")}
          {bar("h-0.5 w-full bg-slate-200")}
          {bar("h-0.5 w-11/12 bg-slate-200")}
          {bar("h-0.5 w-full bg-slate-200")}
          {bar("h-0.5 w-4/5 bg-slate-200")}
          {bar("h-0.5 w-11/12 bg-slate-200")}
        </span>
      );
    return (
      <span className="block space-y-1 rounded-md bg-white p-1.5 ring-1 ring-slate-200">
        {bar("h-1.5 w-3/5 bg-slate-900")}
        {bar("h-1 w-2/5 bg-[#0e7c7b]")}
        {bar("h-px w-full bg-slate-300")}
        {bar("h-1 w-11/12 bg-slate-200")}
        {bar("h-1 w-4/5 bg-slate-200")}
      </span>
    );
  };

  return (
    <main className="min-h-screen">
      <Header />
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8">
        <h1 className="anim-fade-rise text-center text-3xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
          {"Resume Builder"}
        </h1>
        <p
          className="anim-fade-rise mx-auto mt-2 max-w-2xl text-center text-sm text-slate-600 dark:text-slate-300"
          style={{ "--anim-delay": "120ms" } as React.CSSProperties}
        >
          {"Fill the form, pick a template, watch the ATS-friendly preview, improve weak bullets, then download a clean text-based PDF or DOCX that ATS can read. Your draft auto-saves in this browser only."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { setData(SAMPLE_BUILDER); setNotice(null); }} className={smallBtn}>
            <Sparkles className="h-3.5 w-3.5" /> {"Fill with sample"}
          </button>
          <button onClick={importFromLastCheck} className={smallBtn}>
            <Import className="h-3.5 w-3.5" /> {"Import from last check"}
          </button>
          <button onClick={clearDraft} className={smallBtn}>
            <Eraser className="h-3.5 w-3.5" /> {"Clear draft"}
          </button>
        </div>
        {notice && (
          <p className="mx-auto mt-3 max-w-2xl rounded-xl bg-teal-50 px-4 py-2.5 text-center text-sm font-medium text-[#0e7c7b] dark:bg-teal-500/10 dark:text-teal-300">
            {notice}
          </p>
        )}
        {error && (
          <p className="mx-auto mt-3 max-w-2xl rounded-xl bg-red-50 px-4 py-2.5 text-center text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
          {/* Form */}
          <div className="space-y-6">
            <div className={sectionCard}>
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">
                {"Basic info"}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {field("Full name", data.name, (v) => set("name", v), "Arif Hasan")}
                {field("Job title", data.title, (v) => set("title", v), "Full-Stack Web Developer")}
                {field("Location", data.location, (v) => set("location", v), "Rajshahi, Bangladesh")}
                {field("Email", data.email, (v) => set("email", v), "you@gmail.com")}
                {field("Phone", data.phone, (v) => set("phone", v), "+880 1XXX-XXXXXX")}
                {field("LinkedIn URL", data.linkedin, (v) => set("linkedin", v), "linkedin.com/in/you")}
                {field("GitHub URL", data.github, (v) => set("github", v), "github.com/you")}
                {field("Portfolio URL", data.portfolio, (v) => set("portfolio", v), "you.dev")}
              </div>
              <div className="mt-4">
                <label className={labelCls}>{"Summary (2-4 lines)"}</label>
                <textarea
                  value={data.summary}
                  onChange={(e) => set("summary", e.target.value)}
                  rows={4}
                  placeholder={"Full-stack developer with X years of experience… shipped … used by …"}
                  className={`${inputCls} resize-y`}
                />
                {data.summary.trim().length >= 15 && (
                  <ImproveButton
                    text={data.summary}
                    type="summary"
                    jobTitle={data.title}
                    onUse={(chosen) => set("summary", chosen)}
                  />
                )}
              </div>
            </div>

            <div className={sectionCard}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">Skills</h2>
                <button
                  onClick={() => set("skills", [...data.skills, { group: "", items: "" }])}
                  className={smallBtn}
                >
                  <Plus className="h-3.5 w-3.5" /> {"Add group"}
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {data.skills.map((g, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={g.group}
                      onChange={(e) =>
                        set("skills", data.skills.map((x, idx) => (idx === i ? { ...x, group: e.target.value } : x)))
                      }
                      placeholder={"Group (Frontend)"}
                      className={`${inputCls} max-w-36`}
                    />
                    <input
                      value={g.items}
                      onChange={(e) =>
                        set("skills", data.skills.map((x, idx) => (idx === i ? { ...x, items: e.target.value } : x)))
                      }
                      placeholder="React, Next.js, TypeScript"
                      className={inputCls}
                    />
                    <button
                      onClick={() =>
                        set("skills", data.skills.length > 1 ? data.skills.filter((_, idx) => idx !== i) : [{ group: "", items: "" }])
                      }
                      className={`${smallBtn} self-center`}
                      aria-label="Remove skill group"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {entrySection("experience", "Experience", "Full-Stack Developer", "Company, City")}
            {entrySection("projects", "Projects", "Project name", "Subtitle (optional)")}
            {entrySection("education", "Education", "B.Sc in Computer Science", "University name")}

            <div className={sectionCard}>
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">
                {"Languages & certifications"}
              </h2>
              <div className="mt-4 space-y-3">
                {field(
                  "Languages",
                  data.languages,
                  (v) => set("languages", v),
                  "Bengali (native), English (proficient)"
                )}
                <div>
                  <label className={labelCls}>{"Certifications (one per line)"}</label>
                  <textarea
                    value={data.certifications.join("\n")}
                    onChange={(e) => set("certifications", e.target.value.split("\n"))}
                    rows={3}
                    placeholder={"e.g. Meta Front-End Developer Certificate, 2025"}
                    className={`${inputCls} resize-y`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Preview + actions */}
          <div className="space-y-6 lg:sticky lg:top-20">
            <div className={sectionCard}>
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">
                {"Template"}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {"All four are single-column with standard headings, so ATS reads every one the same way."}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTemplate(t.id)}
                    aria-pressed={template === t.id}
                    className={`rounded-xl border p-2 text-left transition hover:-translate-y-0.5 active:translate-y-0 ${
                      template === t.id
                        ? "border-[#0e7c7b] bg-teal-50 ring-2 ring-teal-100 dark:border-teal-400 dark:bg-teal-500/10 dark:ring-teal-500/20"
                        : "border-slate-200 hover:border-[#0e7c7b] dark:border-slate-700/60 dark:hover:border-teal-400"
                    }`}
                  >
                    {templateSwatch(t.id)}
                    <span className="mt-1.5 block text-xs font-bold text-[#0b1f3a] dark:text-slate-50">
                      {t.label}
                    </span>
                    <span className="block text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {t.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`anim-pop overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200 transition-shadow duration-300 hover:shadow-lg dark:ring-slate-700 ${preview.page}`}
            >
              {preview.accentBar && (
                <div className="-mx-7 -mt-7 mb-5 h-2 bg-linear-to-r from-[#0e7c7b] to-teal-400" />
              )}
              <p className={preview.name}>{data.name || "Your Name"}</p>
              {data.title && <p className={preview.title}>{data.title}</p>}
              {[data.location, data.email, data.phone].filter(Boolean).length > 0 && (
                <p className={`mt-2 ${preview.contact}`}>
                  {[data.location, data.email, data.phone].filter(Boolean).join(", ")}
                </p>
              )}
              {[data.linkedin, data.github, data.portfolio].filter(Boolean).length > 0 && (
                <p className={preview.contact}>
                  {[data.linkedin, data.github, data.portfolio].filter(Boolean).join(", ")}
                </p>
              )}
              {data.summary && (
                <>
                  {previewHeading("Summary")}
                  <p className={preview.body}>{data.summary}</p>
                </>
              )}
              {data.skills.some((g) => g.items.trim()) && (
                <>
                  {previewHeading("Skills")}
                  {data.skills.filter((g) => g.items.trim()).map((g, i) => (
                    <p key={i} className={preview.body}>
                      {g.group && <strong>{g.group}: </strong>}
                      {g.items}
                    </p>
                  ))}
                </>
              )}
              {data.experience.some((e) => e.title || e.bullets.some(Boolean)) && (
                <>
                  {previewHeading("Experience")}
                  {data.experience.map(previewEntry)}
                </>
              )}
              {data.projects.some((e) => e.title || e.bullets.some(Boolean)) && (
                <>
                  {previewHeading("Projects")}
                  {data.projects.map(previewEntry)}
                </>
              )}
              {data.education.some((e) => e.title || e.subtitle) && (
                <>
                  {previewHeading("Education")}
                  {data.education.map(previewEntry)}
                </>
              )}
              {data.certifications.some((c) => c.trim()) && (
                <>
                  {previewHeading("Certifications")}
                  <ul className="mt-1 space-y-0.5">
                    {data.certifications.filter((c) => c.trim()).map((c, i) => (
                      <li key={i} className={preview.bullet}>
                        •&nbsp;&nbsp;{c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {data.languages && (
                <>
                  {previewHeading("Languages")}
                  <p className={preview.body}>{data.languages}</p>
                </>
              )}
            </div>

            <div className={sectionCard}>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => void downloadResume("pdf")}
                  disabled={downloading !== null}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-3.5 text-base font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#0a6363] hover:shadow-md active:translate-y-0 active:scale-[0.99] disabled:opacity-60 dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
                >
                  {downloading === "pdf" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                  {"Download PDF"}
                </button>
                <button
                  onClick={() => void downloadResume("docx")}
                  disabled={downloading !== null}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#0b1f3a] px-4 py-3.5 text-base font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#12305c] hover:shadow-md active:translate-y-0 active:scale-[0.99] disabled:opacity-60 dark:bg-slate-100 dark:text-[#081426] dark:hover:bg-white"
                >
                  {downloading === "docx" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                  {"Download DOCX"}
                </button>
              </div>
              <button
                onClick={() => void checkThisResume()}
                disabled={checking}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-[#0e7c7b] hover:text-[#0e7c7b] active:translate-y-0 active:scale-[0.99] disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
              >
                {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gauge className="h-4 w-4" />}
                {"Check this resume with NLens"}
              </button>
              {checkReport && (
                <div className="mt-5 flex flex-col items-center">
                  <ScoreCircle score={checkReport.score} label={"Builder resume score"} />
                  <div className="mt-4 w-full space-y-2">
                    {checkReport.categories.map((cat) => (
                      <div key={cat.id} className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-300">{cat.title}</span>
                        <span className="font-semibold text-[#0b1f3a] dark:text-slate-100">
                          {cat.points}/{cat.max}
                        </span>
                      </div>
                    ))}
                  </div>
                  {checkReport.priorityFixes.length > 0 && (
                    <ul className="mt-4 w-full list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                      {checkReport.priorityFixes.slice(0, 4).map((fix) => (
                        <li key={fix.checkId}>
                          <strong>{fix.title}</strong> (−{fix.lostPoints}): {fix.fix}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <p className="mt-4 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {"Both files are text-based (selectable text) with standard headings and full visible URLs, so ATS can read every line. The chosen template only changes the look."}{" "}
                <Link href="/" className="font-semibold text-[#0e7c7b] underline dark:text-teal-300">
                  {"Back to checker"}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
