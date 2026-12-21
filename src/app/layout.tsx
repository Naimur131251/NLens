import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const DESCRIPTION =
  "See your resume through ATS eyes. Free ATS resume score, job-description match, cover letter and email checks, fake-job detection, skill-gap roadmap, interview practice and an ATS-friendly resume builder — with clear fixes for every issue. No sign-up needed; your file is never saved.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "NLens — ATS Resume Checker",
  description: DESCRIPTION,
  keywords: [
    "ATS resume checker", "resume score", "job description match",
    "cover letter check", "fake job detection", "resume builder", "NLens",
  ],
  authors: [{ name: "MD Naimur Rahman" }],
  openGraph: {
    title: "NLens — ATS Resume Checker",
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "NLens",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "NLens — ATS Resume Checker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NLens — ATS Resume Checker",
    description: DESCRIPTION,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

// Runs before first paint so there is no theme flash:
// saved choice wins; first visit follows the system preference.
const themeInitScript = `(function(){try{var t=localStorage.getItem("nlens-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
