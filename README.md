# NLens — ATS Resume Checker

**See your resume through ATS eyes.**

NLens is a free, no-login-needed tool that shows job seekers how an
Applicant Tracking System (ATS) reads their resume — and exactly what to
fix. Scores are rule-based (the same resume always gets the same score),
and every finding comes with a clear fix. Uploaded files are
processed in memory only and are never saved.

🔗 **Live:** https://nlens-ats.vercel.app/

![NLens — ATS Resume Checker](public/og.png)

## Features

- **ATS Resume Score** — upload PDF/DOCX or paste text; Format, Contact,
  Sections, Skills and Bullet-quality checks with a priority fix list and
  a "What ATS sees" parsed-text preview
- **Job Match Score** — paste a job description for a separate match
  score with matched/missing keyword chips and keyword-stuffing warnings
- **Cover letter & application email checks**
- **GitHub, portfolio & consistency checks** — profile score, portfolio
  link health, and resume vs LinkedIn vs GitHub mismatch detection
- **Improve** — AI bullet/summary rewrite (Gemini, server-side) with an
  honest rule-based fallback; never invents metrics
- **Spelling & grammar check** — offline dictionary with a tech allowlist
- **Resume Builder** — structured form, live preview, 4 ATS-safe
  templates (Classic, Modern, Minimal, Compact), text-based PDF and
  DOCX export, one-click score check
- **Share score card** — download a 1200×630 PNG score card (scores
  only, no personal data) or copy a ready-made LinkedIn post
- **Fake job detection** — red-flag/trust-signal analysis with a safety
  checklist (built for Bangladesh job scams: fees, bKash payments,
  WhatsApp-only contact)
- **Skill-gap roadmap** — week-by-week learning plan with mini projects
- **Interview practice** — skill, project, gap and HR questions with
  answer hints and a timed practice mode
- Dark/light theme, mobile responsive, fully English UI

## Tech stack

- **Client (this repo):** Next.js 16, TypeScript, Tailwind CSS 4, lucide-react
- **Server:** Express (single JavaScript `index.js`), unpdf, mammoth,
  pdfkit, nspell — see the
  [NLens-Server](https://github.com/Naimur131251/NLens-Server) repo

## Run locally

You need the server running first (see NLens-Server README), then:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

Copy `.env.example` to `.env.local` if you need to change defaults:

| Key | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | NLens server URL (Render URL in production) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Public site URL for SEO/Open Graph/sitemap |

## Deploy

Import this repo into Vercel (framework preset: Next.js), set the two env
vars above to your production URLs, and deploy. Full guide: `DEPLOY.md` in the project root.

## Privacy

Resume files are processed in server memory and never saved; nothing is
stored server-side about a check. Scores are estimates
to guide fixes, not a guarantee of passing any specific company's ATS.

Built by [MD Naimur Rahman](https://github.com/Naimur131251).
