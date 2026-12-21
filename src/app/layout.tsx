import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NLens — ATS Resume Checker",
  description:
    "See your resume through ATS eyes. Upload your resume, match it against a job description, and check your cover letter and application email — rule-based scores with clear fixes in English and Bangla.",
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
