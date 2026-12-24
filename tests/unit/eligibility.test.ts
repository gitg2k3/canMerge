import { describe, expect, it } from "vitest";
import fixtures from "../eligibility/fixtures.json";
import { eeRounds } from "@/lib/data/fixtures/eeRounds";
import {
  PATHWAY_RULES, calculateCRS, compareToDraws, hasScoringSpouse, matchPathways, minClb, ruleSet, runCheck,
  suggestImprovements, toCLB, type CheckAnswers,
} from "@/lib/eligibility";
import { test as testPredicate, toFacts } from "@/lib/eligibility/pathways";

const profiles = fixtures.profiles as unknown as { id: string; note: string; expectedTotal: number; answers: CheckAnswers }[];
const base = profiles[0].answers;

describe("CRS fixture profiles (hand-computed from the IRCC tables)", () => {
  it("has at least 20 profiles", () => expect(profiles.length).toBeGreaterThanOrEqual(20));
  for (const p of profiles) {
    it(`${p.id}: ${p.note}`, () => expect(calculateCRS(p.answers).total).toBe(p.expectedTotal));
  }
});

describe("toCLB", () => {
  it("maps IELTS per ability, including the listening threshold", () => {
    expect(toCLB("IELTS", { s: 6.5, l: 7.0, r: 6.5, w: 6.5 })).toEqual({ s: 8, l: 7, r: 8, w: 8 });
  });
  it("returns 3 (below CLB 4) under the lowest row", () => {
    expect(toCLB("PTE", { s: 10, l: 10, r: 10, w: 10 })).toEqual({ s: 3, l: 3, r: 3, w: 3 });
  });
  it("treats CELPIP levels as CLB, clamped to 0–10", () => {
    expect(toCLB("CELPIP", { s: 12, l: 9.5, r: 4, w: -1 })).toEqual({ s: 10, l: 9, r: 4, w: 0 });
  });
  it("caps TEF at NCLC 9 (table stops there, VERIFY)", () => {
    expect(minClb(toCLB("TEF", { s: 450, l: 360, r: 300, w: 450 }))).toBe(9);
  });
  it("minClb of nothing is 0", () => expect(minClb(undefined)).toBe(0));
});

describe("spouse rules", () => {
  it("only an accompanying, non-Canadian spouse or partner scores", () => {
    expect(hasScoringSpouse({ ...base, maritalStatus: "married", spouseAccompanying: true })).toBe(true);
    expect(hasScoringSpouse({ ...base, maritalStatus: "married", spouseAccompanying: false })).toBe(false);
    expect(hasScoringSpouse({ ...base, maritalStatus: "married", spouseAccompanying: true, spouseIsCanadian: true })).toBe(false);
    expect(hasScoringSpouse({ ...base, maritalStatus: "divorced", spouseAccompanying: true })).toBe(false);
  });
});

describe("caps", () => {
  it("second language is capped at 24 without a spouse", () => {
    const r = calculateCRS({ ...base, secondLanguage: { test: "CELPIP", scores: { s: 10, l: 10, r: 10, w: 10 } } });
    expect(r.breakdown.secondLanguage).toBe(24);
  });
  it("additional points are capped at 600", () => {
    const r = calculateCRS({ ...base, provincialNomination: true, siblingInCanada: true });
    expect(r.breakdown.additional).toBe(ruleSet.crs.additionalCap);
  });
  it("a certificate with CLB 7+ scores 50; below CLB 5 scores 0", () => {
    expect(calculateCRS({ ...base, certificateOfQualification: true }).breakdown.transferability).toBe(100);
    const weak = calculateCRS({ ...base, certificateOfQualification: true, language: { test: "CELPIP", scores: { s: 4, l: 4, r: 4, w: 4 } } });
    expect(weak.breakdown.transferability).toBe(0);
  });
  it("high-wage experience needs at least a year of Canadian work", () => {
    expect(calculateCRS({ ...base, canadianWorkYears: 0, canadianHighWage: "2x" }).breakdown.labourMarket).toBe(0);
  });
  it("Canadian study of under a year adds nothing", () => {
    const r = calculateCRS({ ...base, education: { ...base.education, inCanada: true, canadianCredentialYears: 0 } });
    expect(r.breakdown.additional).toBe(0);
  });
});

describe("matchPathways", () => {
  const pr: CheckAnswers = { ...base, canadianWorkYears: 1, noc: { code: "21231", teer: 1 } };
  it("Express Entry is likely when every minimum is met", () => {
    const ee = matchPathways(pr).find((p) => p.id === "express-entry")!;
    expect(ee.fit).toBe("likely");
    expect(ee.gaps).toEqual([]);
  });
  it("CEC language minimum drops to CLB 5 for TEER 2–3 with Canadian experience", () => {
    const a: CheckAnswers = { ...pr, noc: { code: "62020", teer: 2 }, language: { test: "CELPIP", scores: { s: 5, l: 5, r: 5, w: 5 } } };
    expect(matchPathways(a).find((p) => p.id === "express-entry")!.fit).toBe("likely");
  });
  it("lists gaps and is possible when the NOC is unknown", () => {
    const ee = matchPathways({ ...pr, noc: undefined }).find((p) => p.id === "express-entry")!;
    expect(ee.fit).toBe("possible");
    expect(ee.gaps.join(" ")).toMatch(/NOC/);
  });
  it("is unlikely with no skilled work", () => {
    const ee = matchPathways({ ...base, canadianWorkYears: 0, foreignWorkYears: 0 }).find((p) => p.id === "express-entry")!;
    expect(ee.fit).toBe("unlikely");
  });
  it("returns at most 4, sorted likely → possible → unlikely", () => {
    const res = matchPathways({ ...pr, goal: "work", statusInCanada: "student", maritalStatus: "married" });
    expect(res.length).toBeLessThanOrEqual(4);
    const order = { likely: 0, possible: 1, unlikely: 2 };
    expect(res.map((p) => order[p.fit])).toEqual([...res.map((p) => order[p.fit])].sort());
  });
  it("refusal review is likely after a refusal", () => {
    expect(matchPathways({ ...base, goal: "refusals", priorRefusal: true })[0]).toMatchObject({ id: "refusal-review", fit: "likely" });
  });
  it("every goal has at least one rule and never says 'qualify'", () => {
    for (const g of ["study", "work", "pr", "family", "citizenship", "refusals", "employers"] as const) {
      expect(PATHWAY_RULES.some((r) => r.goals.includes(g))).toBe(true);
    }
    expect(JSON.stringify(PATHWAY_RULES)).not.toMatch(/you qualify|eligible\b/i);
  });
  it("predicate operators", () => {
    const f = toFacts(pr);
    expect(testPredicate({ field: "minClb", op: "lte", value: 9 }, f)).toBe(true);
    expect(testPredicate({ field: "status", op: "in", value: ["none"] }, f)).toBe(true);
    expect(testPredicate({ field: "status", op: "in", value: ["pr"] }, f)).toBe(false);
  });
});

describe("suggestImprovements", () => {
  it("returns positive gains, best first, max 4", () => {
    const res = suggestImprovements({ ...base, canadianWorkYears: 1 });
    expect(res.length).toBeGreaterThan(0);
    expect(res.length).toBeLessThanOrEqual(4);
    expect(res.every((r) => r.estimatedGain > 0)).toBe(true);
    expect(res[0].estimatedGain).toBeGreaterThanOrEqual(res.at(-1)!.estimatedGain);
    expect(res[0].action).toMatch(/nomination/);
  });
  it("skips English and French suggestions for a French-first applicant", () => {
    const res = suggestImprovements(profiles.find((p) => p.id === "p09")!.answers);
    expect(res.some((r) => /English|French/.test(r.action))).toBe(false);
  });
  it("suggests nothing that's already maxed", () => {
    const res = suggestImprovements({ ...base, provincialNomination: true, canadianWorkYears: 5, language: { test: "CELPIP", scores: { s: 10, l: 10, r: 10, w: 10 } }, secondLanguage: { test: "TCF", scores: { s: 16, l: 549, r: 549, w: 16 } } });
    expect(res).toEqual([]);
  });
});

describe("compareToDraws + runCheck", () => {
  it("compares with the last 5 EE draws, newest first", () => {
    const res = compareToDraws(500, eeRounds);
    expect(res).toHaveLength(5);
    expect(res[0].date >= res[4].date).toBe(true);
    expect(res.every((d) => d.wouldHaveCleared === 500 >= d.cutoff)).toBe(true);
  });
  it("filters by category", () => {
    expect(compareToDraws(500, eeRounds, "canadian experience").every((d) => /canadian experience/i.test(d.category))).toBe(true);
  });
  it("PR goal gets a CRS estimate; other goals don't", () => {
    const pr = runCheck(base, eeRounds, ["express-entry-guided"]);
    expect(pr.crsEstimate?.total).toBe(429);
    expect(pr.ruleSetVersion).toBe(ruleSet.version);
    const study = runCheck({ ...base, goal: "study" }, eeRounds);
    expect(study.crsEstimate).toBeUndefined();
    expect(study.latestDrawComparison).toBeUndefined();
  });
  it("recommends the guided package of the top fitting pathway", () => {
    const r = runCheck({ ...base, canadianWorkYears: 1, noc: { code: "21231", teer: 1 } }, eeRounds, ["express-entry-guided"]);
    expect(r.recommendedPackageId).toBe("express-entry-guided");
  });
});
