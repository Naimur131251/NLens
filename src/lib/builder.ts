import type { BuilderData, BuilderEntry } from "./types";

export const emptyEntry = (): BuilderEntry => ({
  title: "",
  subtitle: "",
  dates: "",
  link: "",
  tech: "",
  bullets: [""],
});

export const emptyBuilder = (): BuilderData => ({
  name: "",
  title: "",
  location: "",
  email: "",
  phone: "",
  linkedin: "",
  github: "",
  portfolio: "",
  summary: "",
  skills: [{ group: "Frontend", items: "" }],
  experience: [emptyEntry()],
  projects: [emptyEntry()],
  education: [emptyEntry()],
  languages: "",
  certifications: [],
});

export const SAMPLE_BUILDER: BuilderData = {
  name: "Arif Hasan",
  title: "Full-Stack Web Developer",
  location: "Rajshahi, Bangladesh",
  email: "arif.hasan.dev@gmail.com",
  phone: "+880 1712-345678",
  linkedin: "linkedin.com/in/arifhasan",
  github: "github.com/arifhasan",
  portfolio: "arifhasan.dev",
  summary:
    "Full-stack web developer with 3 years of experience building production web apps with Next.js, TypeScript and Node.js. Shipped 12 live products used by 40,000+ users, including an e-commerce platform processing 2,500 orders per month for vendors across Bangladesh, with a focus on clean architecture, performance and reliable delivery.",
  skills: [
    { group: "Frontend", items: "React, Next.js, TypeScript, Tailwind CSS, Redux" },
    { group: "Backend", items: "Node.js, Express, MongoDB, PostgreSQL, REST API" },
    { group: "Tools", items: "Git, GitHub, Docker, Figma, Postman, Vercel" },
  ],
  experience: [
    {
      title: "Full-Stack Developer",
      subtitle: "TechNova Ltd, Dhaka",
      dates: "2023 – Present",
      link: "",
      tech: "",
      bullets: [
        "Built a multi-vendor marketplace with Next.js and MongoDB serving 40,000+ monthly users",
        "Reduced page load time by 45% by optimizing images and adding server-side caching",
        "Developed a payment module integrating SSLCommerz and Stripe, processing 2,500 orders per month",
        "Led a team of 3 developers and delivered 8 client projects on schedule",
        "Automated deployment with GitHub Actions, cutting release time from 2 hours to 15 minutes",
        "Mentored 4 junior developers through code reviews and pair programming sessions every week",
        "Improved API response time by 38% by adding Redis caching to the 12 most-used endpoints",
      ],
    },
    {
      title: "Web Developer",
      subtitle: "Freelance",
      dates: "2022 – 2023",
      link: "",
      tech: "",
      bullets: [
        "Delivered 15 client websites with 98% on-time completion across 6 countries",
        "Improved client conversion rates by 30% through redesigned landing pages",
        "Published an open-source React component library downloaded 5,000+ times",
      ],
    },
  ],
  projects: [
    {
      title: "ShopHub",
      subtitle: "",
      dates: "",
      link: "shop.example.com",
      tech: "Next.js, MongoDB, Socket.io",
      bullets: [
        "Built a full e-commerce platform with cart, payments and admin dashboard for 120+ products",
        "Implemented real-time order tracking with Socket.io for 900+ daily orders",
      ],
    },
    {
      title: "EduTrack",
      subtitle: "",
      dates: "",
      link: "edutrack.example.com",
      tech: "React, Node.js, PostgreSQL",
      bullets: [
        "Developed a school management system used by 14 schools and 8,000 students",
        "Designed role-based dashboards for admins, teachers and parents",
      ],
    },
  ],
  education: [
    {
      title: "B.Sc in Computer Science",
      subtitle: "University of Rajshahi",
      dates: "2018 – 2022",
      link: "",
      tech: "",
      bullets: [],
    },
  ],
  languages: "Bengali (native), English (proficient), Hindi (conversational)",
  certifications: [],
};

// Best-effort import from the parsed text of the last resume check.
// Everything stays editable — this only saves retyping.
export function builderFromParsedText(text: string): BuilderData {
  const data = emptyBuilder();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return data;
  data.name = lines[0] || "";
  if (lines[1] && !/@|http|linkedin|github/i.test(lines[1]) && lines[1].length < 80) {
    data.title = lines[1];
  }
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (email) data.email = email[0];
  const phone = text.match(/\+?\d[\d\s-]{8,}\d/);
  if (phone) data.phone = phone[0].trim();
  const linkedin = text.match(/linkedin\.com\/in\/[\w-]+/i);
  if (linkedin) data.linkedin = linkedin[0];
  const github = text.match(/github\.com\/[\w-]+/i);
  if (github) data.github = github[0];
  const loc = lines.slice(0, 5).find((l) =>
    /(bangladesh|dhaka|rajshahi|chattogram|khulna|sylhet|remote)/i.test(l) && !/@/.test(l)
  );
  if (loc) {
    const part = loc.split(/[|,]/).map((x) => x.trim()).find((x) =>
      /(bangladesh|dhaka|rajshahi|chattogram|khulna|sylhet|remote)/i.test(x)
    );
    if (part) data.location = part;
  }

  const aliases: Record<string, string[]> = {
    summary: ["summary", "professional summary", "about me", "about", "objective", "profile"],
    skills: ["skills", "technical skills", "core skills", "key skills", "tech stack", "technologies"],
    experience: ["experience", "work experience", "professional experience", "employment history"],
    projects: ["projects", "personal projects", "featured projects", "selected projects"],
    education: ["education", "educational background", "academic background", "qualifications"],
    languages: ["languages", "language skills"],
  };
  const sections: Record<string, string[]> = {};
  let current: string | null = null;
  for (const line of lines) {
    const cleaned = line.replace(/[:\-–—|•·]+$/g, "").trim().toLowerCase();
    const key = Object.keys(aliases).find((k) => aliases[k].includes(cleaned));
    if (key && line.length <= 40) {
      current = key;
      sections[key] = sections[key] || [];
      continue;
    }
    if (current) sections[current].push(line);
  }

  if (sections.summary?.length) data.summary = sections.summary.join(" ");
  if (sections.skills?.length) {
    data.skills = sections.skills.map((line) => {
      const idx = line.indexOf(":");
      return idx > 0 && idx < 30
        ? { group: line.slice(0, idx).trim(), items: line.slice(idx + 1).trim() }
        : { group: "", items: line.replace(/^[•\-*]\s*/, "") };
    });
  }
  const toEntries = (sectionLines: string[] | undefined): BuilderEntry[] => {
    if (!sectionLines?.length) return [emptyEntry()];
    const entries: BuilderEntry[] = [];
    let entry: BuilderEntry | null = null;
    for (const line of sectionLines) {
      const isBullet = /^[•\-–—*▪◦·]\s+/.test(line);
      if (isBullet) {
        if (!entry) {
          entry = emptyEntry();
          entries.push(entry);
        }
        entry.bullets = entry.bullets.filter(Boolean);
        entry.bullets.push(line.replace(/^[•\-–—*▪◦·]\s*/, ""));
      } else if (/^\d{4}\s*[–—-]\s*(\d{4}|present)/i.test(line) && entry) {
        entry.dates = line;
      } else {
        entry = emptyEntry();
        const parts = line.split(/\s+[—–-]\s+/);
        entry.title = parts[0] || line;
        entry.subtitle = parts.slice(1).join(" — ");
        entry.bullets = [];
        entries.push(entry);
      }
    }
    for (const e of entries) if (!e.bullets.length) e.bullets = [""];
    return entries.length ? entries : [emptyEntry()];
  };
  data.experience = toEntries(sections.experience);
  data.projects = toEntries(sections.projects);
  data.education = toEntries(sections.education);
  if (sections.languages?.length) data.languages = sections.languages.join(", ");
  return data;
}
