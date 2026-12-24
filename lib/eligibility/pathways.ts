// Data-driven pathway rules (spec §7.3). Express Entry minimums come from the fetched IRCC pages (rules.config);
// other programs only route people to the right page ("possible") and never state requirements from memory.
// shortcut: rules live in code; move PATHWAY_RULES into the CMS `ruleSets` collection so RCICs can edit them.
import { clbOf, minClb } from "./clb";
import { ruleSet, type RuleSet } from "./rules.config";
import type { CheckAnswers, Goal, Pathway } from "./types";

export interface Facts {
  goal: Goal;
  minClb: number;
  skilledWorkYears: number;
  canadianWorkYears: number;
  teerKnown: boolean;
  skilledTeer: boolean;
  meetsEeLanguage: boolean;
  status: string;
  partnered: boolean;
  hasJobOffer: boolean;
  nominated: boolean;
  priorRefusal: boolean;
  canadaTies: boolean;
}

export type Predicate =
  | { field: keyof Facts; op: "gte" | "lte"; value: number }
  | { field: keyof Facts; op: "eq"; value: string | boolean }
  | { field: keyof Facts; op: "in"; value: string[] };

export interface PathwayRule {
  id: string;
  goals: Goal[];
  /** All met → "likely". Each unmet one becomes a gap. */
  requirements: { when: Predicate; met: string; gap: string }[];
  /** All true → at least "possible". */
  possibleIf: Predicate[];
  note?: string;
}

export function test(p: Predicate, f: Facts): boolean {
  const v = f[p.field];
  switch (p.op) {
    case "gte": return (v as number) >= p.value;
    case "lte": return (v as number) <= p.value;
    case "eq": return v === p.value;
    case "in": return p.value.includes(String(v));
  }
}

export function toFacts(a: CheckAnswers, r: RuleSet = ruleSet): Facts {
  const clb = minClb(clbOf(a.language, r));
  const teer = a.noc?.teer;
  const skilledTeer = teer !== undefined && teer <= 3;
  const cecClb = teer !== undefined ? r.cec.clbByTeer[teer] : undefined;
  return {
    goal: a.goal,
    minClb: clb,
    skilledWorkYears: a.canadianWorkYears + a.foreignWorkYears,
    canadianWorkYears: a.canadianWorkYears,
    teerKnown: teer !== undefined,
    skilledTeer,
    // FSW needs CLB 7; CEC needs CLB 7 (TEER 0/1) or CLB 5 (TEER 2/3) with Canadian experience.
    meetsEeLanguage: clb >= r.fsw.minClb || (a.canadianWorkYears >= r.cec.minYears && cecClb !== undefined && clb >= cecClb),
    status: a.statusInCanada ?? "none",
    partnered: a.maritalStatus === "married" || a.maritalStatus === "common_law",
    hasJobOffer: !!a.jobOffer && a.jobOffer.wage !== undefined,
    nominated: !!a.provincialNomination,
    priorRefusal: !!a.priorRefusal,
    canadaTies: a.residence === "CA" || !!a.jobOffer || a.canadianWorkYears >= 1,
  };
}

const CONFIRM = "An RCIC will confirm the requirements for your stream.";
const routeOnly = (id: string, goals: Goal[], possibleIf: Predicate[] = [], gap = CONFIRM): PathwayRule => ({
  id, goals, possibleIf, requirements: [{ when: { field: "goal", op: "eq", value: "__never__" }, met: "", gap }],
});

export const PATHWAY_RULES: PathwayRule[] = [
  {
    id: "express-entry",
    goals: ["pr", "work", "study"],
    possibleIf: [{ field: "skilledWorkYears", op: "gte", value: 1 }],
    requirements: [
      { when: { field: "skilledWorkYears", op: "gte", value: 1 }, met: "You have at least 1 year of skilled work experience.", gap: "Express Entry needs at least 1 year of skilled work experience." },
      { when: { field: "teerKnown", op: "eq", value: true }, met: "Your job's NOC code is known.", gap: "Find your job's NOC code to confirm it's TEER 0, 1, 2 or 3." },
      { when: { field: "skilledTeer", op: "eq", value: true }, met: "Your job is in TEER 0–3.", gap: "Work experience must be in a TEER 0, 1, 2 or 3 job." },
      { when: { field: "meetsEeLanguage", op: "eq", value: true }, met: "Your language scores meet the minimum for at least one program.", gap: "Raise your language scores to CLB 7 (or CLB 5 for TEER 2–3 Canadian experience)." },
    ],
  },
  { ...routeOnly("ontario-pnp", ["pr"], [{ field: "canadaTies", op: "eq", value: true }]),
    requirements: [{ when: { field: "nominated", op: "eq", value: true }, met: "You already have a provincial nomination.", gap: CONFIRM }] },
  routeOnly("other-pnps", ["pr"], [{ field: "skilledWorkYears", op: "gte", value: 1 }]),
  routeOnly("atlantic-immigration-program", ["pr"], [{ field: "hasJobOffer", op: "eq", value: true }]),
  routeOnly("study-permit", ["study"], [{ field: "status", op: "in", value: ["none", "visitor"] }], "You'll need an acceptance letter and proof of funds. An RCIC will confirm the details."),
  routeOnly("study-permit-extension", ["study"], [{ field: "status", op: "eq", value: "student" }]),
  routeOnly("pgwp", ["study", "work"], [{ field: "status", op: "eq", value: "student" }]),
  routeOnly("lmia-work-permit", ["work"], [{ field: "hasJobOffer", op: "eq", value: true }], "Most work permits need a job offer first."),
  routeOnly("spousal-open-work-permit", ["work"], [{ field: "partnered", op: "eq", value: true }]),
  routeOnly("work-permit-extension", ["work"], [{ field: "status", op: "eq", value: "worker" }]),
  routeOnly("bridging-open-work-permit", ["work"], [{ field: "status", op: "eq", value: "worker" }]),
  routeOnly("spousal-sponsorship", ["family"], [{ field: "partnered", op: "eq", value: true }]),
  routeOnly("parents-grandparents", ["family"]),
  routeOnly("super-visa", ["family"]),
  routeOnly("visitor-visa", ["family"]),
  routeOnly("citizenship-application", ["citizenship"], [{ field: "status", op: "eq", value: "pr" }], "Count your days with the citizenship days calculator."),
  routeOnly("pr-card-renewal", ["citizenship"], [{ field: "status", op: "eq", value: "pr" }]),
  {
    id: "refusal-review",
    goals: ["refusals"],
    possibleIf: [],
    requirements: [{ when: { field: "priorRefusal", op: "eq", value: true }, met: "You've had a refusal we can review.", gap: "Tell us about the refusal in your consultation." }],
  },
  routeOnly("gcms-notes", ["refusals"], [{ field: "priorRefusal", op: "eq", value: true }]),
  routeOnly("procedural-fairness-letter", ["refusals"]),
  routeOnly("lmia", ["employers"]),
  routeOnly("employer-compliance", ["employers"]),
  routeOnly("hiring-from-abroad", ["employers"]),
];

const ORDER = { likely: 0, possible: 1, unlikely: 2 } as const;

export function matchPathways(a: CheckAnswers, r: RuleSet = ruleSet, rules: PathwayRule[] = PATHWAY_RULES): Pathway[] {
  const f = toFacts(a, r);
  return rules
    .filter((rule) => rule.goals.includes(a.goal))
    .map((rule): Pathway => {
      const met = rule.requirements.filter((q) => test(q.when, f));
      const unmet = rule.requirements.filter((q) => !test(q.when, f));
      const fit = unmet.length === 0 ? "likely" : rule.possibleIf.every((p) => test(p, f)) ? "possible" : "unlikely";
      return { id: rule.id, fit, reasons: met.map((q) => q.met), gaps: unmet.map((q) => q.gap) };
    })
    .sort((x, y) => ORDER[x.fit] - ORDER[y.fit])
    .slice(0, 4);
}
