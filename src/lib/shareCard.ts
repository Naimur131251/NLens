import type { AtsReport } from "./types";

// Score share card: a fixed navy/teal 1200x630 image (the standard social
// share size) drawn entirely on a canvas in the browser. It only carries
// scores and category points — never a name or any resume content — so it
// is safe to post anywhere. The design is fixed navy regardless of the
// site theme, so it looks the same for everyone.

export const SHARE_URL = "https://nlens-ats.vercel.app/";
export const SHARE_URL_LABEL = "nlens-ats.vercel.app";

const NAVY = "#0b1f3a";
const NAVY_DEEP = "#071630";
const TEAL = "#14b8a6";
const TEAL_DARK = "#0e7c7b";
const WHITE = "#ffffff";
const SLATE_200 = "#e2e8f0";
const SLATE_300 = "#cbd5e1";
const SLATE_400 = "#94a3b8";
const TRACK = "rgba(148, 163, 184, 0.28)";

type ShareReport = Pick<AtsReport, "score" | "categories" | "jobMatch">;

const FONT = "Inter, Arial, Helvetica, sans-serif";

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** Draw the NLens logo mark: teal ring, white "N", magnifier handle. */
function drawLogo(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Handle first, so the ring overlaps its top end.
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = r * 0.34;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.72, cy + r * 0.72);
  ctx.lineTo(cx + r * 1.38, cy + r * 1.38);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = NAVY_DEEP;
  ctx.fill();
  ctx.strokeStyle = TEAL_DARK;
  ctx.lineWidth = r * 0.24;
  ctx.stroke();

  // The "N" inside the ring.
  const w = r * 0.42;
  const h = r * 0.52;
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = r * 0.24;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - w, cy + h);
  ctx.lineTo(cx - w, cy - h);
  ctx.lineTo(cx + w, cy + h);
  ctx.lineTo(cx + w, cy - h);
  ctx.stroke();
}

function scoreColor(score: number): string {
  if (score >= 85) return "#34d399";
  if (score >= 70) return TEAL;
  if (score >= 50) return "#fbbf24";
  return "#f87171";
}

function drawScore(
  ctx: CanvasRenderingContext2D,
  x: number,
  label: string,
  score: number,
  numberSize: number
) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = SLATE_300;
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText(label.toUpperCase(), x, 232);

  ctx.fillStyle = WHITE;
  ctx.font = `800 ${numberSize}px ${FONT}`;
  const scoreText = String(Math.round(score));
  ctx.fillText(scoreText, x - 4, 232 + numberSize + 18);
  const scoreWidth = ctx.measureText(scoreText).width;

  ctx.fillStyle = SLATE_400;
  ctx.font = `600 34px ${FONT}`;
  ctx.fillText("/100", x + scoreWidth + 6, 232 + numberSize + 18);

  // Small accent underline in the score's colour.
  ctx.fillStyle = scoreColor(score);
  roundedRect(ctx, x, 232 + numberSize + 44, 72, 8, 4);
  ctx.fill();
}

/**
 * Build the 1200x630 score card canvas for a report.
 * Pure with respect to the report: same report, same card.
 */
export function createScoreCardCanvas(report: ShareReport): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");

  // Background: navy with a soft teal glow and a teal top bar.
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, 1200, 630);
  const glow = ctx.createRadialGradient(1080, -80, 60, 1080, -80, 640);
  glow.addColorStop(0, "rgba(20, 184, 166, 0.30)");
  glow.addColorStop(1, "rgba(20, 184, 166, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = TEAL;
  ctx.fillRect(0, 0, 1200, 10);

  // Header: logo + wordmark.
  drawLogo(ctx, 104, 92, 38);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = WHITE;
  ctx.font = `800 42px ${FONT}`;
  ctx.fillText("NLens", 176, 96);
  const wordmarkWidth = ctx.measureText("NLens").width;
  ctx.fillStyle = SLATE_300;
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText("— ATS Resume Checker", 176 + wordmarkWidth + 16, 96);
  ctx.fillStyle = SLATE_400;
  ctx.font = `500 22px ${FONT}`;
  ctx.fillText("See your resume through ATS eyes", 178, 132);

  // Scores, left side. Two scores sit side by side at a smaller size.
  const match = report.jobMatch;
  if (match) {
    drawScore(ctx, 68, "General Score", report.score, 118);
    drawScore(ctx, 356, "Job Match", match.score, 118);
  } else {
    drawScore(ctx, 68, "General Score", report.score, 168);
  }

  // One-line verdict under the score(s).
  const verdict =
    report.score >= 85
      ? "Excellent — ATS-ready"
      : report.score >= 70
        ? "Good — a few fixes needed"
        : report.score >= 50
          ? "Fair — important gaps to fix"
          : "Weak — fixes identified";
  ctx.fillStyle = scoreColor(report.score);
  ctx.font = `700 26px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(verdict, 68, 502);

  // Category mini-bars, right side.
  const barsX = 660;
  const barsWidth = 472;
  ctx.fillStyle = SLATE_300;
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText("CATEGORY SCORES", barsX, 222);

  const categories = report.categories.slice(0, 5);
  categories.forEach((cat, i) => {
    const top = 244 + i * 56;
    ctx.fillStyle = SLATE_200;
    ctx.font = `600 23px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillText(cat.title, barsX, top + 22);
    ctx.fillStyle = WHITE;
    ctx.font = `700 23px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText(`${cat.points}/${cat.max}`, barsX + barsWidth, top + 22);
    ctx.textAlign = "left";

    ctx.fillStyle = TRACK;
    roundedRect(ctx, barsX, top + 34, barsWidth, 13, 6.5);
    ctx.fill();
    const pct = cat.max > 0 ? Math.max(0, Math.min(1, cat.points / cat.max)) : 0;
    if (pct > 0) {
      ctx.fillStyle = TEAL;
      roundedRect(ctx, barsX, top + 34, Math.max(13, barsWidth * pct), 13, 6.5);
      ctx.fill();
    }
  });

  // Footer: tagline left, URL prominent right.
  ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(68, 548);
  ctx.lineTo(1132, 548);
  ctx.stroke();

  ctx.fillStyle = SLATE_300;
  ctx.font = `600 24px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("Free · No sign-up · Files never saved", 68, 592);

  ctx.fillStyle = TEAL;
  ctx.font = `800 32px ${FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(SHARE_URL_LABEL, 1132, 594);
  ctx.textAlign = "left";

  return canvas;
}

/** The score card as a PNG blob, ready to download. */
export function scoreCardBlob(report: ShareReport): Promise<Blob> {
  const canvas = createScoreCardCanvas(report);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not create the score card image."));
    }, "image/png");
  });
}

/** LinkedIn-style share text. Scores only — no personal data. */
export function buildShareText(report: ShareReport): string {
  const lines = [
    `I checked my resume with NLens and scored ${Math.round(report.score)}/100 on ATS readiness.`,
  ];
  if (report.jobMatch) {
    lines.push(
      `It also matched ${Math.round(report.jobMatch.score)}/100 against the job description I am targeting.`
    );
  }
  lines.push(
    "NLens shows exactly what an ATS sees in your resume and what to fix first — free, no sign-up, and your file is never saved.",
    `Try it here: ${SHARE_URL}`,
    "#Resume #ATS #JobSearch"
  );
  return lines.join("\n\n");
}
