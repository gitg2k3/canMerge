// Versioned rule set (spec §7.1). Every number below was read from the official IRCC page in `sources`
// on `fetchedAt`. VERIFY: an RCIC must check each table against the live page and set verifiedBy/verifiedAt
// before release. Never edit a value from memory: re-read the source and bump `version`.

export const SOURCES = {
  crs: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html",
  language: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-requirements/language-testing.html",
  fsw: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/federal-skilled-workers/six-selection-factors-federal-skilled-workers.html",
  cec: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/canadian-experience-class.html",
};

export type EducationLevel =
  | "less_than_secondary" | "secondary" | "one_year" | "two_year" | "bachelors" | "two_or_more" | "masters" | "phd";

/** [withSpouse, withoutSpouse] */
type Pair = readonly [number, number];

export const ruleSet = {
  version: "2026-11-03.1",
  effectiveFrom: "2026-11-03", // CRS page: "As of November 3, 2026" (Labour Market Integration factor)
  fetchedAt: "2026-12-17",
  sourceUrl: SOURCES.crs,
  verifiedBy: null as string | null,
  verifiedAt: null as string | null,

  crs: {
    // A. Core / human capital. Page details 2026-11-03.
    age: { 18: [90, 99], 19: [95, 105], 30: [95, 105], 31: [90, 99], 32: [85, 94], 33: [80, 88], 34: [75, 83], 35: [70, 77], 36: [65, 72], 37: [60, 66], 38: [55, 61], 39: [50, 55], 40: [45, 50], 41: [35, 39], 42: [25, 28], 43: [15, 17], 44: [5, 6] } as Record<number, Pair>,
    ageBand20to29: [100, 110] as Pair,
    education: {
      less_than_secondary: [0, 0], secondary: [28, 30], one_year: [84, 90], two_year: [91, 98],
      bachelors: [112, 120], two_or_more: [119, 128], masters: [126, 135], phd: [140, 150],
    } as Record<EducationLevel, Pair>,
    /** First official language, per ability, by CLB (lowest CLB of each band). */
    firstLanguage: [
      { minClb: 10, pts: [32, 34] }, { minClb: 9, pts: [29, 31] }, { minClb: 8, pts: [22, 23] },
      { minClb: 7, pts: [16, 17] }, { minClb: 6, pts: [8, 9] }, { minClb: 4, pts: [6, 6] },
    ] as { minClb: number; pts: Pair }[],
    secondLanguage: [{ minClb: 9, pts: 6 }, { minClb: 7, pts: 3 }, { minClb: 5, pts: 1 }],
    secondLanguageCap: [22, 24] as Pair,
    /** Labour Market Integration: EITHER (work length + high-wage experience) OR high-wage job offer, not both. */
    workLength: { 0: [0, 0], 1: [35, 40], 2: [46, 53], 3: [56, 64], 4: [63, 72], 5: [70, 80] } as Record<number, Pair>,
    highWageExperience: { "2x": 70, "1.5x": 40, "1.3x": 20, none: 0 },
    highWageJobOffer: { "2x": 100, "1.5x": 70, "1.3x": 50, none: 0 },
    lmiCap: [140, 150] as Pair,

    // B. Spouse factors (max 40).
    spouseEducation: { less_than_secondary: 0, secondary: 2, one_year: 6, two_year: 7, bachelors: 8, two_or_more: 9, masters: 10, phd: 10 } as Record<EducationLevel, number>,
    spouseLanguage: [{ minClb: 9, pts: 5 }, { minClb: 7, pts: 3 }, { minClb: 5, pts: 1 }],
    spouseWork: { 0: 0, 1: 5, 2: 7, 3: 8, 4: 9, 5: 10 } as Record<number, number>,

    // C. Skill transferability: groups capped at 50 each, section capped at 100.
    transferGroupCap: 50,
    transferCap: 100,
    /** Education rows: [lower column, higher column]. */
    transferEducation: { none: [0, 0], oneYearPlus: [13, 25], twoOrMore: [25, 50] } as Record<string, readonly [number, number]>,
    transferForeign: { 0: [0, 0], 1: [13, 25], 3: [25, 50] } as Record<number, readonly [number, number]>,
    certificate: [25, 50] as const,

    // D. Additional points (max 600).
    sibling: 15,
    frenchWeakEnglish: 25, // NCLC 7+ all four French; CLB 4 or lower English (or no English test)
    frenchStrongEnglish: 50, // NCLC 7+ all four French; CLB 5+ all four English
    canadianStudy: { short: 15, long: 30 }, // 1–2 year credential / 3 years or longer
    nomination: 600,
    additionalCap: 600,
  },

  /**
   * CLB/NCLC minimum score per ability, highest level first: [speaking, listening, reading, writing].
   * From the Federal Skilled Trades tables on the language page (CLB 4–10). VERIFY each row.
   */
  clb: {
    IELTS: [
      [10, [7.5, 8.5, 8.0, 7.5]], [9, [7.0, 8.0, 7.0, 7.0]], [8, [6.5, 7.5, 6.5, 6.5]], [7, [6.0, 6.0, 6.0, 6.0]],
      [6, [5.5, 5.5, 5.0, 5.5]], [5, [5.0, 5.0, 4.0, 5.0]], [4, [4.0, 4.5, 3.5, 4.0]],
    ],
    PTE: [
      [10, [89, 89, 88, 90]], [9, [84, 82, 78, 88]], [8, [76, 71, 69, 79]], [7, [68, 60, 60, 69]],
      [6, [59, 50, 51, 60]], [5, [51, 39, 42, 51]], [4, [42, 28, 33, 41]],
    ],
    // TEF: the page's NCLC 10 grid is tied to a reverted temporary change, so this table stops at NCLC 9+. VERIFY.
    TEF: [
      [9, [371, 298, 248, 371]], [8, [349, 280, 233, 349]], [7, [310, 249, 207, 310]],
      [6, [271, 217, 181, 271]], [5, [226, 181, 151, 226]], [4, [181, 145, 121, 181]],
    ],
    TCF: [
      [10, [16, 549, 549, 16]], [9, [14, 523, 524, 14]], [8, [12, 503, 499, 12]], [7, [10, 458, 453, 10]],
      [6, [7, 398, 406, 7]], [5, [6, 369, 375, 6]], [4, [4, 331, 342, 4]],
    ],
  } as Record<"IELTS" | "PTE" | "TEF" | "TCF", [number, [number, number, number, number]][]>,
  /** CELPIP-General levels equal CLB levels on the page's tables (7–10 and 5 shown). */
  celpipEqualsClb: true,

  // Program minimums used by pathway matching.
  cec: { minYears: 1, clbByTeer: { 0: 7, 1: 7, 2: 5, 3: 5 } as Record<number, number> },
  fsw: { minClb: 7, minYears: 1 },
} as const;

export type RuleSet = typeof ruleSet;
