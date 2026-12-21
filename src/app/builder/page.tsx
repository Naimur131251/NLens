"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus, Trash2, ArrowUp, ArrowDown, Download, Sparkles, Eraser,
  Import, Loader2, Gauge, AlertTriangle,
} from "lucide-react";
import Header from "@/components/Header";
import { ScoreCircle } from "@/components/Report";
import { ImproveButton } from "@/components/Rewrite";
import { apiFetch } from "@/lib/api";
import { emptyBuilder, emptyEntry, SAMPLE_BUILDER, builderFromParsedText } from "@/lib/builder";
import type { AtsReport, BuilderData, BuilderEntry, Lang } from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0e7c7b] focus:ring-2 focus:ring-teal-100 dark:border-slate-600 dark:bg-[#0a1c30] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/20";
const labelCls = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400";
const sectionCard =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/60 dark:bg-[#0e2238]";
const smallBtn =
  "flex items-center gap-1 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] disabled:opacity-40 dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300";

type EntryKey = "experience" | "projects" | "education";

export default function BuilderPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [data, setData] = useState<BuilderData>(emptyBuilder());
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkReport, setCheckReport] = useState<AtsReport | null>(null);
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  // Load draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem("nlens-builder-draft");
      if (raw) setData({ ...emptyBuilder(), ...JSON.parse(raw) });
    } catch {
      // corrupted draft — start fresh
    }
    setLoaded(true);
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("nlens-builder-draft", JSON.stringify(data));
    } catch {
      // storage full/unavailable — draft simply won't persist
    }
  }, [data, loaded]);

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
          t(
            "No recent resume check found. Run a check on the home page first, then come back and import.",
            "সাম্প্রতিক কোনো resume check পাওয়া যায়নি। আগে home page-এ check চালাও, তারপর এসে import করো।"
          )
        );
        return;
      }
      setData(builderFromParsedText(parsed));
      setNotice(
        t(
          "Imported from your last check — please review every field, the split is best-effort.",
          "শেষ check থেকে import হয়েছে — প্রতিটা field দেখে নাও, ভাগটা আন্দাজে করা।"
        )
      );
    } catch {
      setError(t("Import failed.", "Import হয়নি।"));
    }
  }

  function clearDraft() {
    setData(emptyBuilder());
    setCheckReport(null);
    setNotice(null);
    try {
      localStorage.removeItem("nlens-builder-draft");
    } catch {
      // ignore
    }
  }

  const warnings: string[] = [];
  if (loaded && !data.name.trim())
    warnings.push(t("Name is required for the PDF.", "PDF-এর জন্য নাম দিতেই হবে।"));
  if (loaded && data.email && !/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(data.email.trim()))
    warnings.push(t("Email does not look valid.", "Email সঠিক মনে হচ্ছে না।"));
  if (loaded && !data.email.trim())
    warnings.push(t("No email — recruiters and ATS both need it.", "Email নেই — recruiter আর ATS দুজনেরই লাগে।"));
  for (const [label, url] of [
    ["LinkedIn", data.linkedin],
    ["GitHub", data.github],
    ["Portfolio", data.portfolio],
  ] as const) {
    if (url && !/^([\w-]+\.)+[\w-]+(\/\S*)?$/.test(url.trim().replace(/^https?:\/\//, "")))
      warnings.push(t(`${label} link does not look like a full URL.`, `${label} link পুরো URL মনে হচ্ছে না।`));
  }
  if (data.summary.length > 700)
    warnings.push(t("Summary is very long — 2-4 lines works best.", "Summary অনেক লম্বা — ২-৪ লাইনই সবচেয়ে ভালো।"));
  const longBullets = [...data.experience, ...data.projects]
    .flatMap((e) => e.bullets)
    .filter((b) => b.split(/\s+/).filter(Boolean).length > 32).length;
  if (longBullets)
    warnings.push(
      t(
        `${longBullets} bullet(s) are over 32 words — shorten them.`,
        `${longBullets}টা bullet ৩২ শব্দের বেশি — ছোট করো।`
      )
    );

  async function downloadPdf() {
    setError(null);
    if (!data.name.trim()) {
      setError(t("Please add your name first.", "আগে নিজের নাম দাও।"));
      return;
    }
    setDownloading(true);
    try {
      const res = await apiFetch("/api/resume/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(lang === "bn" ? err?.errorBn || "PDF বানানো যায়নি।" : err?.error || "Could not generate the PDF.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.name.trim().replace(/\s+/g, "-")}-Resume.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
      );
    } finally {
      setDownloading(false);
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
          lang === "bn"
            ? resData?.errorBn || "Check করা যায়নি — আরো কিছু তথ্য যোগ করো।"
            : resData?.error || "Check failed — add a bit more content first."
        );
        return;
      }
      setCheckReport(resData.report as AtsReport);
    } catch {
      setError(
        t(
          "Could not reach the NLens server. Make sure the server is running on port 5000.",
          "NLens server-এ পৌঁছানো যাচ্ছে না। Server 5000 port-এ চলছে কিনা দেখো।"
        )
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
    titleEn: string,
    titleBn: string,
    titlePlaceholder: string,
    subtitlePlaceholder: string
  ) => (
    <div className={sectionCard}>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">{t(titleEn, titleBn)}</h2>
        <button
          onClick={() => setData((d) => ({ ...d, [key]: [...d[key], emptyEntry()] }))}
          className={smallBtn}
        >
          <Plus className="h-3.5 w-3.5" /> {t("Add", "যোগ করো")}
        </button>
      </div>
      <div className="mt-4 space-y-5">
        {data[key].map((entry, i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700/60">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">
                {t(titleEn, titleBn)} {i + 1}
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
              {field(t("Title", "Title"), entry.title, (v) => updateEntry(key, i, { title: v }), titlePlaceholder)}
              {field(t("Company / place", "Company / জায়গা"), entry.subtitle, (v) => updateEntry(key, i, { subtitle: v }), subtitlePlaceholder)}
              {field(t("Dates", "তারিখ"), entry.dates, (v) => updateEntry(key, i, { dates: v }), "2023 – Present")}
              {key === "projects" &&
                field(t("Live link", "Live link"), entry.link, (v) => updateEntry(key, i, { link: v }), "project.example.com")}
              {key === "projects" &&
                field(t("Tech used", "ব্যবহার করা tech"), entry.tech, (v) => updateEntry(key, i, { tech: v }), "Next.js, MongoDB")}
            </div>
            <div className="mt-3">
              <label className={labelCls}>{t("Bullets — action verb + what + result (with real numbers)", "Bullet — action verb + কী + ফলাফল (বাস্তব সংখ্যাসহ)")}</label>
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
                        placeholder={t("Built … serving [real number] users", "Built … [বাস্তব সংখ্যা] user-এর জন্য")}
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
                        lang={lang}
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
                <Plus className="h-3.5 w-3.5" /> {t("Add bullet", "Bullet যোগ করো")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const previewEntry = (e: BuilderEntry, i: number) => (
    <div key={i} className="mt-3">
      <p className="text-[13px] font-bold text-slate-900">
        {[e.title, e.subtitle].filter(Boolean).join(" — ")}
      </p>
      {[e.link, e.tech, e.dates].filter(Boolean).length > 0 && (
        <p className="text-xs text-slate-600">{[e.link, e.tech, e.dates].filter(Boolean).join(", ")}</p>
      )}
      <ul className="mt-1 space-y-0.5">
        {e.bullets.filter(Boolean).map((b, bi) => (
          <li key={bi} className="pl-4 text-[13px] leading-relaxed text-slate-800 [text-indent:-0.85rem]">
            •&nbsp;&nbsp;{b}
          </li>
        ))}
      </ul>
    </div>
  );
  const previewHeading = (label: string) => (
    <h3 className="mt-5 border-b border-slate-300 pb-1 text-[13px] font-bold uppercase tracking-wider text-[#0e7c7b]">
      {label}
    </h3>
  );

  return (
    <main className="min-h-screen">
      <Header lang={lang} setLang={setLang} />
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8">
        <h1 className="text-center text-3xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
          {t("Resume Builder", "Resume Builder")}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-slate-600 dark:text-slate-300">
          {t(
            "Fill the form, watch the ATS-friendly preview, improve weak bullets, then download a clean text-based PDF that ATS can read. Your draft auto-saves in this browser only.",
            "Form পূরণ করো, ATS-friendly preview দেখো, দুর্বল bullet ঠিক করো, তারপর পরিষ্কার text-based PDF download করো যেটা ATS পড়তে পারে। Draft শুধু এই browser-এই auto-save হয়।"
          )}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { setData(SAMPLE_BUILDER); setNotice(null); }} className={smallBtn}>
            <Sparkles className="h-3.5 w-3.5" /> {t("Fill with sample", "Sample দিয়ে ভরো")}
          </button>
          <button onClick={importFromLastCheck} className={smallBtn}>
            <Import className="h-3.5 w-3.5" /> {t("Import from last check", "শেষ check থেকে import")}
          </button>
          <button onClick={clearDraft} className={smallBtn}>
            <Eraser className="h-3.5 w-3.5" /> {t("Clear draft", "Draft মুছো")}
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
        {warnings.length > 0 && (
          <div className="mx-auto mt-3 max-w-2xl rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
            {warnings.map((w, i) => (
              <p key={i} className="flex items-start gap-1.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {w}
              </p>
            ))}
          </div>
        )}

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
          {/* Form */}
          <div className="space-y-6">
            <div className={sectionCard}>
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">
                {t("Basic info", "মৌলিক তথ্য")}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {field(t("Full name *", "পুরো নাম *"), data.name, (v) => set("name", v), "Arif Hasan")}
                {field(t("Job title", "Job title"), data.title, (v) => set("title", v), "Full-Stack Web Developer")}
                {field(t("Location", "Location"), data.location, (v) => set("location", v), "Rajshahi, Bangladesh")}
                {field("Email *", data.email, (v) => set("email", v), "you@gmail.com")}
                {field(t("Phone", "Phone"), data.phone, (v) => set("phone", v), "+880 1XXX-XXXXXX")}
                {field("LinkedIn URL", data.linkedin, (v) => set("linkedin", v), "linkedin.com/in/you")}
                {field("GitHub URL", data.github, (v) => set("github", v), "github.com/you")}
                {field(t("Portfolio URL", "Portfolio URL"), data.portfolio, (v) => set("portfolio", v), "you.dev")}
              </div>
              <div className="mt-4">
                <label className={labelCls}>{t("Summary (2-4 lines)", "Summary (২-৪ লাইন)")}</label>
                <textarea
                  value={data.summary}
                  onChange={(e) => set("summary", e.target.value)}
                  rows={4}
                  placeholder={t(
                    "Full-stack developer with X years of experience… shipped … used by …",
                    "Full-stack developer, X বছরের অভিজ্ঞতা… বানিয়েছি … ব্যবহার করে …"
                  )}
                  className={`${inputCls} resize-y`}
                />
                {data.summary.trim().length >= 15 && (
                  <ImproveButton
                    text={data.summary}
                    type="summary"
                    lang={lang}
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
                  <Plus className="h-3.5 w-3.5" /> {t("Add group", "Group যোগ করো")}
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
                      placeholder={t("Group (Frontend)", "Group (Frontend)")}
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

            {entrySection("experience", "Experience", "Experience", "Full-Stack Developer", "Company, City")}
            {entrySection("projects", "Projects", "Projects", "Project name", "Subtitle (optional)")}
            {entrySection("education", "Education", "Education", "B.Sc in Computer Science", "University name")}

            <div className={sectionCard}>
              <h2 className="text-base font-bold text-[#0b1f3a] dark:text-slate-50">
                {t("Languages & certifications", "ভাষা ও certificate")}
              </h2>
              <div className="mt-4 space-y-3">
                {field(
                  t("Languages", "ভাষা"),
                  data.languages,
                  (v) => set("languages", v),
                  "Bengali (native), English (proficient)"
                )}
                <div>
                  <label className={labelCls}>{t("Certifications (one per line)", "Certificate (প্রতি লাইনে একটা)")}</label>
                  <textarea
                    value={data.certifications.join("\n")}
                    onChange={(e) => set("certifications", e.target.value.split("\n"))}
                    rows={3}
                    placeholder={t("e.g. Meta Front-End Developer Certificate, 2025", "যেমন Meta Front-End Developer Certificate, 2025")}
                    className={`${inputCls} resize-y`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Preview + actions */}
          <div className="space-y-6 lg:sticky lg:top-4">
            <div className="rounded-2xl bg-white p-7 shadow-md ring-1 ring-slate-200 dark:ring-slate-700">
              <p className="text-[22px] font-extrabold leading-tight text-slate-900">
                {data.name || t("Your Name", "তোমার নাম")}
              </p>
              {data.title && <p className="mt-0.5 text-sm font-semibold text-[#0e7c7b]">{data.title}</p>}
              {[data.location, data.email, data.phone].filter(Boolean).length > 0 && (
                <p className="mt-2 text-xs text-slate-600">
                  {[data.location, data.email, data.phone].filter(Boolean).join(", ")}
                </p>
              )}
              {[data.linkedin, data.github, data.portfolio].filter(Boolean).length > 0 && (
                <p className="text-xs text-slate-600">
                  {[data.linkedin, data.github, data.portfolio].filter(Boolean).join(", ")}
                </p>
              )}
              {data.summary && (
                <>
                  {previewHeading("Summary")}
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-800">{data.summary}</p>
                </>
              )}
              {data.skills.some((g) => g.items.trim()) && (
                <>
                  {previewHeading("Skills")}
                  {data.skills.filter((g) => g.items.trim()).map((g, i) => (
                    <p key={i} className="mt-1 text-[13px] text-slate-800">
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
                      <li key={i} className="pl-4 text-[13px] text-slate-800 [text-indent:-0.85rem]">
                        •&nbsp;&nbsp;{c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {data.languages && (
                <>
                  {previewHeading("Languages")}
                  <p className="mt-2 text-[13px] text-slate-800">{data.languages}</p>
                </>
              )}
            </div>

            <div className={sectionCard}>
              <button
                onClick={() => void downloadPdf()}
                disabled={downloading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e7c7b] px-4 py-3.5 text-base font-bold text-white transition hover:bg-[#0a6363] disabled:opacity-60 dark:bg-teal-500 dark:text-[#081426] dark:hover:bg-teal-400"
              >
                {downloading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                {t("Download PDF", "PDF download করো")}
              </button>
              <button
                onClick={() => void checkThisResume()}
                disabled={checking}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-[#0e7c7b] hover:text-[#0e7c7b] disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
              >
                {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gauge className="h-4 w-4" />}
                {t("Check this resume with NLens", "এই resume NLens দিয়ে check করো")}
              </button>
              {checkReport && (
                <div className="mt-5 flex flex-col items-center">
                  <ScoreCircle score={checkReport.score} label={t("Builder resume score", "Builder resume-এর score")} />
                  <div className="mt-4 w-full space-y-2">
                    {checkReport.categories.map((cat) => (
                      <div key={cat.id} className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-300">{cat.title[lang]}</span>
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
                          <strong>{fix.title[lang]}</strong> (−{fix.lostPoints}): {fix.fix[lang]}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <p className="mt-4 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t(
                  "The PDF is text-based (selectable text) with standard headings and full visible URLs, so ATS can read every line.",
                  "PDF-টা text-based (লেখা select করা যায়), standard heading আর পুরো URL লেখা থাকে, তাই ATS প্রতিটা লাইন পড়তে পারে।"
                )}{" "}
                <Link href="/" className="font-semibold text-[#0e7c7b] underline dark:text-teal-300">
                  {t("Back to checker", "Checker-এ ফিরে যাও")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
      <footer className="border-t border-slate-200 bg-white py-6 dark:border-slate-700/60 dark:bg-[#0b1f3a]">
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          NLens — ATS Resume Checker · {t("Phase 4: AI rewrite + Spelling/Grammar + Resume Builder", "Phase 4: AI rewrite + বানান/ব্যাকরণ + Resume Builder")} ·{" "}
          {t("Scores are estimates, not a job guarantee.", "Scoreগুলো estimate, চাকরির প্রতিশ্রুতি না।")}
        </p>
      </footer>
    </main>
  );
}
