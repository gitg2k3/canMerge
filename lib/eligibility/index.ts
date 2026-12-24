// Pure, deterministic eligibility engine (spec §7). No network calls.
import type { Draw } from "@/lib/data/types";
import { calculateCRS } from "./crs";
import { suggestImprovements } from "./improvements";
import { matchPathways } from "./pathways";
import { ruleSet, type RuleSet } from "./rules.config";
import type { CheckAnswers, CheckResult } from "./types";

export { calculateCRS, hasScoringSpouse } from "./crs";
export { toCLB, clbOf, minClb } from "./clb";
export { matchPathways, PATHWAY_RULES } from "./pathways";
export { suggestImprovements } from "./improvements";
export { ruleSet, SOURCES } from "./rules.config";
export type * from "./types";

/** Last `n` Express Entry draws with a cut-off, optionally only those whose name contains `category`. */
export function compareToDraws(crs: number, draws: Draw[], category?: string, n = 5) {
  return draws
    .filter((d) => d.program === "EE" && d.crsCutoff != null && (!category || d.category.toLowerCase().includes(category.toLowerCase())))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, n)
    .map((d) => ({ drawId: d.id, date: d.date, category: d.category, cutoff: d.crsCutoff!, wouldHaveCleared: crs >= d.crsCutoff! }));
}

/** Full check. Goals other than PR get pathways and gaps without a CRS number (§7.4). */
export function runCheck(a: CheckAnswers, draws: Draw[], packageIds: string[] = [], r: RuleSet = ruleSet): CheckResult {
  const pathways = matchPathways(a, r);
  const top = pathways.find((p) => p.fit !== "unlikely");
  const pkg = top && packageIds.find((id) => id === `${top.id}-guided`);
  const base: CheckResult = { ruleSetVersion: r.version, ruleSetDate: r.effectiveFrom, pathways, improvements: [], ...(pkg ? { recommendedPackageId: pkg } : {}) };
  if (a.goal !== "pr") return base;
  const crsEstimate = calculateCRS(a, r);
  return {
    ...base,
    crsEstimate,
    improvements: suggestImprovements(a, r),
    latestDrawComparison: compareToDraws(crsEstimate.total, draws),
  };
}
