import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NLens — ATS Resume Checker",
  description:
    "See your resume through ATS eyes. Upload your resume and get a rule-based ATS score with clear fixes in English and Bangla.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
