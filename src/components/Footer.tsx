import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";

const linkCls =
  "text-sm text-slate-600 transition hover:text-[#0e7c7b] dark:text-slate-300 dark:hover:text-teal-300";
const headingCls =
  "text-xs font-bold uppercase tracking-wider text-[#0b1f3a] dark:text-slate-100";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-700/60 dark:bg-[#0b1f3a]">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo size={34} />
            <span className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-[#0b1f3a] dark:text-slate-50">
                NLens
              </span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                ATS Resume Checker
              </span>
            </span>
          </Link>
          <p className="mt-3 text-sm font-semibold text-[#0b1f3a] dark:text-slate-100">
            See your resume through ATS eyes
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Check your resume against ATS rules and a real job description,
            fix the weak spots, and build a clean ATS-friendly PDF.
          </p>
        </div>

        <nav aria-label="Quick links">
          <h3 className={headingCls}>Quick links</h3>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/" className={linkCls}>
                Resume checker
              </Link>
            </li>
            <li>
              <Link href="/builder" className={linkCls}>
                Resume builder
              </Link>
            </li>
            <li>
              <Link href="/#tools" className={linkCls}>
                More checks
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h3 className={headingCls}>Privacy</h3>
          <p className="mt-3 flex items-start gap-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0e7c7b] dark:text-teal-300" />
            Your file is processed in memory only and is never saved. No
            sign-up needed.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Scores are estimates based on common ATS rules — not a job
            guarantee.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-700/60">
        <p className="mx-auto w-full max-w-6xl px-4 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {"© "}{year}{" NLens — Built by "}
          <a
            href="https://github.com/Naimur131251"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#0e7c7b] hover:underline dark:text-teal-300"
          >
            MD Naimur Rahman
          </a>
        </p>
      </div>
    </footer>
  );
}
