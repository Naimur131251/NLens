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
