export type Lang = "en" | "bn";
export type CheckStatus = "pass" | "warn" | "fail";

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface AtsCheck {
  id: string;
  category: string;
  max: number;
  points: number;
  status: CheckStatus;
  title: LocalizedText;
  message: LocalizedText;
  fix: LocalizedText | null;
}

export interface AtsCategory {
  id: string;
  max: number;
  points: number;
  title: LocalizedText;
  checks: AtsCheck[];
}

export interface PriorityFix {
  checkId: string;
  status: CheckStatus;
  lostPoints: number;
  title: LocalizedText;
  fix: LocalizedText;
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

// ---- Phase 3 ----

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

export interface AppConfig {
  demoMode: boolean;
  googleEnabled: boolean;
  aiEnabled?: boolean;
}

export interface CategoryScore {
  id: string;
  points: number;
  max: number;
  title: LocalizedText;
}

export interface CheckSummary {
  id: string;
  status: CheckStatus;
  points: number;
  max: number;
  title: LocalizedText;
}

export interface SavedReportSummary {
  id: string;
  createdAt: string;
  fileName: string;
  generalScore: number;
  categoryScores: CategoryScore[];
  jobMatchScore: number | null;
  jobTitle: string | null;
  checksSummary: CheckSummary[];
  matchedKeywords: KeywordResult[];
  missingKeywords: KeywordResult[];
}

export interface SavedReport extends SavedReportSummary {
  report: AtsReport;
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
  mismatches: LocalizedText[];
  profile: { login: string; htmlUrl: string } | null;
}

// ---- Phase 4 ----

export interface RewriteOption {
  text: string;
  noteBn: string;
}

export interface RewriteResult {
  mode: "ai" | "rule-based";
  notice: LocalizedText | null;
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
  message: LocalizedText;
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
  title: LocalizedText;
  why: LocalizedText;
}

export interface JobPostTrust {
  id: string;
  title: LocalizedText;
  why: LocalizedText;
}

export interface JobPostReport {
  riskScore: number;
  riskLevel: "low" | "medium" | "high";
  redFlags: JobPostFlag[];
  trustSignals: JobPostTrust[];
  checklist: LocalizedText[];
  disclaimer: LocalizedText;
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
  note: LocalizedText;
}

export interface InterviewQuestion {
  skill: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  hintBn: string;
}

export interface InterviewReport {
  mode: "ai" | "rule-based";
  notice: LocalizedText | null;
  total: number;
  skillsCovered: string[];
  projectsFound: string[];
  groups: { id: string; title: LocalizedText; questions: InterviewQuestion[] }[];
}
