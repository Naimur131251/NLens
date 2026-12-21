<div align="center">

  <img src="public/og.png" alt="NLens — ATS Resume Checker" width="100%" />

  <h1>NLens — ATS Resume Checker</h1>

  <p>
    <strong>See your resume through ATS eyes.</strong><br />
    Instant, deterministic ATS scoring, job description matching, profile audits, and an ATS-safe resume builder — zero sign-up required.
  </p>

  <p>
    <a href="https://nlens-ats.vercel.app/">
      <img src="https://img.shields.io/badge/Live_Demo-nlens--ats.vercel.app-0e7c7b?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <a href="https://github.com/Naimur131251/NLens-Server">
      <img src="https://img.shields.io/badge/Backend-NLens--Server-0b1f3a?style=for-the-badge&logo=github&logoColor=white" alt="Backend Repository" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Express_API-000000?style=flat-square&logo=express&logoColor=white" alt="Express API" />
    <img src="https://img.shields.io/badge/Privacy_First-No_Sign--Up-0e7c7b?style=flat-square" alt="Privacy First" />
  </p>

</div>

---

## 🎯 Why NLens?

Most job seekers never know why their resumes get filtered out before reaching a recruiter. **NLens** shows you exactly how an Applicant Tracking System parses your document, what is costing you points, and how to fix it.

- **Deterministic Scoring:** Rule-based analysis ensures the exact same resume always yields the exact same score — no random AI score fluctuations.
- **Zero-Storage Privacy:** Uploaded PDF/DOCX files are parsed strictly in server memory and immediately discarded. No accounts, no databases, no saved personal data.
- **All-in-One Career Toolkit:** Beyond resume scanning, audit your cover letter, GitHub, portfolio, and job postings in one place.

---

## ✨ Core Features

| Category | Capabilities |
| :--- | :--- |
| 📄 **ATS & Job Match Scoring** | • **General ATS Score:** Evaluates Format, Contact info, Sections, Skills, and Bullet quality with a prioritized fix list.<br>• **"What ATS Sees" Preview:** Inspect the raw parsed text extracted from your PDF or DOCX.<br>• **Job Match Score:** Compare your resume against a target Job Description with matched/missing keyword chips and keyword-stuffing alerts. |
| 🛠️ **Resume Builder & Export** | • **Structured Live Editor:** Real-time preview with 4 single-column, ATS-safe templates (`Classic`, `Modern`, `Minimal`, `Compact`).<br>• **Clean Exports:** Generate text-based, machine-readable A4 PDFs and DOCX files, plus one-click ATS re-scoring.<br>• **Shareable Score Card:** Export a privacy-safe `1200×630` PNG score card (scores only, zero personal info) or copy a LinkedIn post template. |
| ✍️ **Writing & AI Enhancement** | • **AI Bullet & Summary Rewriter:** Server-side Gemini integration that polishes weak bullets without inventing fake metrics, paired with a rule-based fallback.<br>• **Offline Spell & Grammar Check:** Fast `nspell` dictionary validation with a custom tech-stack allowlist.<br>• **Cover Letter & Email Audits:** Check tone, structure, and job alignment for application emails and cover letters. |
| 🔍 **Profile & Consistency Audits** | • **GitHub Profile Score:** Evaluates repositories, activity, and profile completeness via the GitHub API.<br>• **Portfolio Link Health:** SSRF-guarded checks to ensure live portfolio links resolve cleanly.<br>• **Cross-Platform Consistency:** Detects mismatches across your Resume, LinkedIn, and GitHub. |
| 🛡️ **Job Safety & Career Prep** | • **Fake Job Detector:** Red-flag and trust-signal analyzer tailored to spot common recruitment scams (e.g., upfront fees, bKash payment requests, WhatsApp-only recruiters).<br>• **Skill-Gap Roadmap:** Generates a week-by-week learning plan with practical mini-projects.<br>• **Interview Practice:** Role-specific technical, project, gap, and HR questions with answer hints and a timed practice mode. |

---

## 🏗️ Architecture & Tech Stack

NLens is split into a Next.js frontend and a lightweight, stateless Express backend:

- **Frontend (This Repo):** `Next.js 16` • `TypeScript` • `Tailwind CSS 4` • `Lucide Icons` (Dark/Light mode, mobile-responsive)
- **Backend ([NLens-Server](https://github.com/Naimur131251/NLens-Server)):** `Node.js` • `Express` (single-file ESM) • `unpdf` (PDF parsing) • `mammoth` (DOCX parsing) • `pdfkit` & `docx` (document generation) • `nspell` (offline spellcheck) • `Google Gemini API` (optional AI rewrites)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ installed
- A running instance of **[NLens-Server](https://github.com/Naimur131251/NLens-Server)** (defaults to `http://localhost:5000`)

### Local Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Naimur131251/NLens.git
   cd NLens
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env.local` and adjust if needed:
   ```bash
   cp .env.example .env.local
   ```

   | Variable | Default | Description |
   | :--- | :--- | :--- |
   | `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | URL of the NLens Express backend (Render URL in production) |
   | `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Canonical public URL for SEO, Open Graph tags, and sitemap |

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ☁️ Deployment

This client is optimized for **Vercel**:
1. Import the repository into Vercel (Framework Preset: **Next.js**).
2. Add `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` in your Vercel project settings pointing to your production URLs.
3. Deploy.

---

## 🔒 Privacy & Disclaimer

- **In-Memory Processing:** Resumes and text inputs are processed transiently in server memory and are never logged or stored in a database.
- **Advisory Estimates:** Scores reflect common ATS parsing rules and industry best practices to help guide improvements; they do not guarantee selection by any specific employer's software.

---

<div align="center">
  Built by <a href="https://github.com/Naimur131251"><strong>MD Naimur Rahman</strong></a>
</div>
