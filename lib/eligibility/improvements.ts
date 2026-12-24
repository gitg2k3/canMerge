import { clbOf, isFrench, minClb } from "./clb";
import { calculateCRS } from "./crs";
import { ruleSet, type RuleSet } from "./rules.config";
import type { CheckAnswers, Language } from "./types";

/** Scores that reach exactly `clb` in every ability, taken from the rule tables (never typed by hand). */
function scoresFor(test: "CELPIP" | "TCF", clb: number, r: RuleSet): Language {
  if (test === "CELPIP") return { test, scores: { s: clb, l: clb, r: clb, w: clb } };
  const row = r.clb.TCF.find(([level]) => level === clb) ?? r.clb.TCF.at(-1)!;
  const [s, l, rd, w] = row[1];
  return { test, scores: { s, l, r: rd, w } };
}

/** Re-runs the CRS with one change at a time and returns the gains (spec §7.3). */
export function suggestImprovements(a: CheckAnswers, r: RuleSet = ruleSet) {
  const base = calculateCRS(a, r).total;
  const tries: { action: string; answers: CheckAnswers }[] = [];
  const first = minClb(clbOf(a.language, r));

  if (!isFrench(a.language.test) && first < 10) {
    tries.push({ action: `Raise your English test to CLB ${first + 1} in all four abilities`, answers: { ...a, language: scoresFor("CELPIP", first + 1, r) } });
  }
  if (!a.secondLanguage?.test && !isFrench(a.language.test)) {
    tries.push({ action: "Take a French test and reach NCLC 7 in all four abilities", answers: { ...a, secondLanguage: scoresFor("TCF", 7, r) } });
  }
  if (a.canadianWorkYears < 5) {
    tries.push({ action: "Gain one more year of skilled work in Canada", answers: { ...a, canadianWorkYears: a.canadianWorkYears + 1 } });
  }
  if (!a.provincialNomination) {
    tries.push({ action: "Get a provincial nomination", answers: { ...a, provincialNomination: true } });
  }

  return tries
    .map((t) => ({ action: t.action, estimatedGain: calculateCRS(t.answers, r).total - base }))
    .filter((t) => t.estimatedGain > 0)
    .sort((x, y) => y.estimatedGain - x.estimatedGain)
    .slice(0, 4);
}
