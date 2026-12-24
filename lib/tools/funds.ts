import { toolRules } from "./rules.config";

/** Settlement funds needed for a family size (applicant + family members, whether or not they come). */
export function fundsRequired(familySize: number, r = toolRules.funds): number {
  const n = Math.max(1, Math.floor(familySize));
  const last = r.byFamilySize.length - 1;
  return n <= last ? r.byFamilySize[n] : r.byFamilySize[last] + (n - last) * r.eachAdditional;
}

export function fundsCheck(input: { familySize: number; fundsCad?: number; cec?: boolean; jobOfferAndWorkAuth?: boolean }, r = toolRules.funds) {
  const required = fundsRequired(input.familySize, r);
  const exempt = !!input.cec || !!input.jobOfferAndWorkAuth;
  const shortBy = input.fundsCad === undefined || exempt ? null : Math.max(0, required - input.fundsCad);
  return { required, exempt, shortBy };
}
