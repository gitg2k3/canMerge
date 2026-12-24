import { ruleSet, type RuleSet } from "./rules.config";
import type { Language, LanguageTest, Scores } from "./types";

export interface Clb { s: number; l: number; r: number; w: number }
const ABILITIES = ["s", "l", "r", "w"] as const;

export const isFrench = (test?: LanguageTest) => test === "TEF" || test === "TCF";

/** CLB/NCLC per ability. Below the lowest row → 3 (scores as "less than CLB 4"). */
export function toCLB(test: LanguageTest, scores: Scores, rules: RuleSet = ruleSet): Clb {
  if (test === "CELPIP") {
    const c = (n: number) => Math.max(0, Math.min(10, Math.floor(n)));
    return { s: c(scores.s), l: c(scores.l), r: c(scores.r), w: c(scores.w) };
  }
  const table = rules.clb[test];
  const level = (i: number, score: number) => table.find(([, mins]) => score >= mins[i])?.[0] ?? 3;
  return { s: level(0, scores.s), l: level(1, scores.l), r: level(2, scores.r), w: level(3, scores.w) };
}

export const clbOf = (lang?: Language, rules: RuleSet = ruleSet): Clb | undefined =>
  lang?.test && lang.scores ? toCLB(lang.test, lang.scores, rules) : undefined;

export const minClb = (c?: Clb) => (c ? Math.min(...ABILITIES.map((a) => c[a])) : 0);
export const eachAbility = <T>(c: Clb, f: (n: number) => T) => ABILITIES.map((a) => f(c[a]));
