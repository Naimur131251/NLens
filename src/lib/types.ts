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
