import { clbOf, eachAbility, isFrench, minClb, type Clb } from "./clb";
import { ruleSet, type EducationLevel, type RuleSet } from "./rules.config";
import type { CheckAnswers } from "./types";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const capYears = (y: number, max: number) => Math.max(0, Math.min(max, Math.floor(y)));

/** Spouse factors apply only to an accompanying spouse who isn't a Canadian citizen or PR (CRS page). */
export const hasScoringSpouse = (a: CheckAnswers) =>
  (a.maritalStatus === "married" || a.maritalStatus === "common_law") && !!a.spouseAccompanying && !a.spouseIsCanadian;

function agePoints(age: number, col: 0 | 1, r: RuleSet) {
  if (age >= 20 && age <= 29) return r.crs.ageBand20to29[col];
  return r.crs.age[age]?.[col] ?? 0;
}

/** Column index for "language + X" transferability: 1 = CLB 9+ in all four, 0 = CLB 7+ in all, null = none. */
function langColumn(c: Clb | undefined): 0 | 1 | null {
  const m = minClb(c);
  return m >= 9 ? 1 : m >= 7 ? 0 : null;
}
const workColumn = (years: number): 0 | 1 | null => (years >= 2 ? 1 : years >= 1 ? 0 : null);
const educationRow = (level: EducationLevel) =>
  level === "less_than_secondary" || level === "secondary" ? "none"
    : level === "one_year" || level === "two_year" || level === "bachelors" ? "oneYearPlus" : "twoOrMore";
const foreignRow = (years: number) => (years >= 3 ? 3 : years >= 1 ? 1 : 0);

export function calculateCRS(a: CheckAnswers, r: RuleSet = ruleSet) {
  const spouse = hasScoringSpouse(a);
  const col: 0 | 1 = spouse ? 0 : 1;
  const first = clbOf(a.language, r);
  const second = clbOf(a.secondLanguage, r);

  // A. Core / human capital
  const age = agePoints(a.age, col, r);
  const education = r.crs.education[a.education.level][col];
  const firstLanguage = first
    ? sum(eachAbility(first, (n) => r.crs.firstLanguage.find((b) => n >= b.minClb)?.pts[col] ?? 0))
    : 0;
  const secondLanguage = second
    ? Math.min(r.crs.secondLanguageCap[col], sum(eachAbility(second, (n) => r.crs.secondLanguage.find((b) => n >= b.minClb)?.pts ?? 0)))
    : 0;
  const canadianYears = capYears(a.canadianWorkYears, 5);
  const workBranch = r.crs.workLength[canadianYears][col] + (canadianYears >= 1 ? r.crs.highWageExperience[a.canadianHighWage ?? "none"] : 0);
  const offerBranch = r.crs.highWageJobOffer[a.jobOffer?.wage ?? "none"];
  const labourMarket = Math.min(r.crs.lmiCap[col], Math.max(workBranch, offerBranch)); // either/or, not both

  // B. Spouse
  let spouseFactors = 0;
  if (spouse && a.spouse) {
    const sc = clbOf(a.spouse.language, r);
    spouseFactors =
      (a.spouse.education ? r.crs.spouseEducation[a.spouse.education.level] : 0) +
      (sc ? sum(eachAbility(sc, (n) => r.crs.spouseLanguage.find((b) => n >= b.minClb)?.pts ?? 0)) : 0) +
      r.crs.spouseWork[capYears(a.spouse.canadianWorkYears ?? 0, 5)];
  }

  // C. Skill transferability
  const lc = langColumn(first);
  const wc = workColumn(a.canadianWorkYears);
  const eduRow = r.crs.transferEducation[educationRow(a.education.level)];
  const forRow = r.crs.transferForeign[foreignRow(a.foreignWorkYears)];
  const cap = r.crs.transferGroupCap;
  const educationGroup = Math.min(cap, (lc === null ? 0 : eduRow[lc]) + (wc === null ? 0 : eduRow[wc]));
  const foreignGroup = Math.min(cap, (lc === null ? 0 : forRow[lc]) + (wc === null ? 0 : forRow[wc]));
  const fm = minClb(first);
  const certificateGroup = a.certificateOfQualification ? (fm >= 7 ? r.crs.certificate[1] : fm >= 5 ? r.crs.certificate[0] : 0) : 0;
  const transferability = Math.min(r.crs.transferCap, educationGroup + foreignGroup + certificateGroup);

  // D. Additional
  const french = isFrench(a.language.test) ? first : isFrench(a.secondLanguage?.test) ? second : undefined;
  const english = isFrench(a.language.test) ? second : first;
  let frenchPts = 0;
  if (french && minClb(french) >= 7) frenchPts = english && minClb(english) >= 5 ? r.crs.frenchStrongEnglish : r.crs.frenchWeakEnglish;
  const yrs = a.education.inCanada ? a.education.canadianCredentialYears ?? 0 : 0;
  const additional = Math.min(
    r.crs.additionalCap,
    (a.siblingInCanada ? r.crs.sibling : 0) + frenchPts +
      (yrs >= 3 ? r.crs.canadianStudy.long : yrs >= 1 ? r.crs.canadianStudy.short : 0) +
      (a.provincialNomination ? r.crs.nomination : 0),
  );

  const breakdown = { age, education, firstLanguage, secondLanguage, labourMarket, spouse: spouseFactors, transferability, additional };
  return { total: sum(Object.values(breakdown)), breakdown };
}
