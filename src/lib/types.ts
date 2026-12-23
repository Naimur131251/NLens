export type CheckStatus = "pass" | "warn" | "fail";

export interface AtsCheck {
  id: string;
  category: string;
  max: number;
  points: number;
  status: CheckStatus;
  title: string;
  message: string;
  fix: string | null;
}

export interface AtsCategory {
  id: string;
  max: number;
  points: number;
  title: string;
  checks: AtsCheck[];
}

export interface PriorityFix {
  checkId: string;
  status: CheckStatus;
  lostPoints: number;
  title: string;
  fix: string;
}

export interface AtsReport {
  score: number;
  maxScore: number;
  categories: AtsCategory[];
  priorityFixes: PriorityFix[];
  parsedText: string;
  jobMatch?: JobMatch;
  jobPostRisk?: JobPostReport;
  weakBullets?: string[];
  stats: {
    words: number;
    pages: number | null;
    fileType: string;
    bullets: number;
    skillsDetected: number;
  };
}

export interface KeywordResult {
  name: string;
  importance: "required" | "preferred";
}

export interface JobMatch {
  score: number;
  maxScore: number;
  categories: AtsCategory[];
  priorityFixes: PriorityFix[];
  matchedKeywords: KeywordResult[];
  missingKeywords: KeywordResult[];
  stuffingWarnings: string[];
  detectedTitle: string | null;
  requiredYears: number | null;
  resumeYears: number | null;
}

export interface ToolReport {
  score: number;
  maxScore: number;
  checks: AtsCheck[];
  priorityFixes: PriorityFix[];
  stats: { words: number };
}

export interface AppConfig {
  aiEnabled: boolean;
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  htmlUrl: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  languages: string[];
  topics: string[];
  topRepos: {
    name: string;
    description: string | null;
    stars: number;
    language: string | null;
    homepage: string | null;
    htmlUrl: string;
    hasReadme: boolean;
  }[];
}

export interface GitHubReport extends ToolReport {
  profile: GitHubProfile;
}

export interface PortfolioReport extends ToolReport {
  site: {
    finalUrl: string;
    status: number;
    title: string | null;
    linksChecked: number;
    linksOk: number;
  };
}

export interface ConsistencyReport extends ToolReport {
  mismatches: string[];
  profile: { login: string; htmlUrl: string } | null;
}

// ---- Phase 4 ----

export interface RewriteOption {
  text: string;
  note: string;
}

export interface RewriteResult {
  mode: "ai" | "rule-based";
  notice: string | null;
  options: RewriteOption[];
}

export interface WritingFinding {
  type: string;
  severity: "error" | "warning";
  word?: string;
  count?: number;
  suggestions?: string[];
  index: number;
  context: string;
  message: string;
}

export interface WritingReport {
  findings: WritingFinding[];
  summary: { words: number; spelling: number; grammar: number; total: number };
}

export interface BuilderEntry {
  title: string;
  subtitle: string;
  dates: string;
  link: string;
  tech: string;
  bullets: string[];
}

/** Resume builder look. Sent to the PDF/DOCX endpoints as `template`. */
export type BuilderTemplate = "classic" | "modern" | "minimal" | "compact";

export interface BuilderData {
  name: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
  skills: { group: string; items: string }[];
  experience: BuilderEntry[];
  projects: BuilderEntry[];
  education: BuilderEntry[];
  languages: string;
  certifications: string[];
}

// ---- Phase 5 ----

export interface JobPostFlag {
  id: string;
  severity: "high" | "medium" | "low";
  points: number;
  title: string;
  why: string;
}

export interface JobPostTrust {
  id: string;
  title: string;
  why: string;
}

export interface JobPostReport {
  riskScore: number;
  riskLevel: "low" | "medium" | "high";
  redFlags: JobPostFlag[];
  trustSignals: JobPostTrust[];
  checklist: string[];
  disclaimer: string;
  stats: { words: number; emails: string[]; hosts: string[] };
}

export interface RoadmapSkill {
  name: string;
  importance: "required" | "preferred";
  days: number;
  topics: string[];
  project: string;
  resource: string;
}

export interface SkillGapReport {
  source: "jd" | "title";
  jobTitle: string | null;
  readiness: number;
  gapPercent: number;
  matchedSkills: KeywordResult[];
  missingSkills: { name: string; importance: "required" | "preferred"; days: number }[];
  roadmap: { week: number; startDay: number; endDay: number; skills: RoadmapSkill[] }[];
  totalDays: number;
  note: string;
}

export interface InterviewQuestion {
  skill: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  hint: string;
}

export interface InterviewReport {
  mode: "ai" | "rule-based";
  notice: string | null;
  total: number;
  skillsCovered: string[];
  projectsFound: string[];
  groups: { id: string; title: string; questions: InterviewQuestion[] }[];
}
