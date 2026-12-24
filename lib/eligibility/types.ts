// Spec §7.2, adapted to the CRS rules in force from 3 Nov 2026: job offers are scored by wage level
// (Labour Market Integration factor), not by LMIA/TEER. Fields added beyond §7.2 are marked.
import type { GoalSlug } from "@/lib/data/types";
import type { EducationLevel } from "./rules.config";

export type { EducationLevel };
export type Goal = GoalSlug;
export type LanguageTest = "IELTS" | "CELPIP" | "PTE" | "TEF" | "TCF";
export type WageLevel = "none" | "1.3x" | "1.5x" | "2x";
export interface Scores { s: number; l: number; r: number; w: number }
export interface Language { test?: LanguageTest; scores?: Scores }

export interface CheckAnswers {
  goal: Goal;
  age: number;
  citizenship: string; // ISO-3166 alpha-2
  residence: string; // ISO-3166 alpha-2
  statusInCanada?: "none" | "visitor" | "student" | "worker" | "pr" | "other";
  maritalStatus: "single" | "married" | "common_law" | "separated" | "divorced" | "widowed";
  spouseAccompanying?: boolean;
  /** Added: a spouse who is a Canadian citizen or PR doesn't count as accompanying for CRS. */
  spouseIsCanadian?: boolean;
  spouse?: { education?: { level: EducationLevel }; language?: Language; canadianWorkYears?: number };
  /** Added: number of dependent children (family size for proof of funds). */
  children?: number;
  education: {
    level: EducationLevel;
    inCanada: boolean;
    ecaDone: boolean;
    /** Added: length of the Canadian credential, for additional points. */
    canadianCredentialYears?: number;
  };
  canadianWorkYears: number; // skilled (TEER 0–3)
  foreignWorkYears: number;
  noc?: { code: string; teer: 0 | 1 | 2 | 3 | 4 | 5 };
  /** Added: Canadian work in a high-wage occupation, by multiple of the median wage. */
  canadianHighWage?: WageLevel;
  language: Language;
  secondLanguage?: Language;
  /** Changed from §7.2 (teer/lmia): scored by wage level since 3 Nov 2026. */
  jobOffer?: { wage: WageLevel };
  certificateOfQualification?: boolean; // added: trades certificate
  provincialNomination?: boolean;
  siblingInCanada?: boolean;
  settlementFundsCad?: number;
  priorRefusal?: boolean;
}

export interface Pathway {
  id: string; // matches program slug
  fit: "likely" | "possible" | "unlikely";
  reasons: string[];
  gaps: string[];
}

export interface CheckResult {
  ruleSetVersion: string;
  ruleSetDate: string;
  crsEstimate?: { total: number; breakdown: Record<string, number> };
  pathways: Pathway[]; // max 4, sorted by fit
  improvements: { action: string; estimatedGain?: number }[];
  latestDrawComparison?: { drawId: string; date: string; category: string; cutoff: number; wouldHaveCleared: boolean }[];
  recommendedPackageId?: string;
}
