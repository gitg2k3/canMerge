// TODO(CanMerge): placeholder catalog. Every program must be VERIFIED open with IRCC/the province before publishing (spec §6.3).
import type { Goal, GoalSlug, GovFee, Package, Program } from "../types";
import { TOP_PROGRAMS, placeholderContent, programContent } from "./programContent";

export const IRCC = {
  home: "https://www.canada.ca/en/services/immigration-citizenship.html",
  fees: "https://ircc.canada.ca/english/information/fees/fees.asp",
  processingTimes:
    "https://www.canada.ca/en/immigration-refugees-citizenship/services/application/check-processing-times.html",
  eeRounds:
    "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds.html",
  ciccRegister: "https://register.college-ic.ca/Public-Register-EN/RCIC_Search.aspx",
  oinp: "https://www.ontario.ca/page/ontario-immigrant-nominee-program-oinp",
};

const goalList: Omit<Goal, "scenarios">[] = [
  { slug: "study", order: 1, title: "Study in Canada", whoFor: "Students applying to a Canadian school, extending, or moving to a post-graduation work permit.", heroCopy: "Plan your study permit with a licensed consultant." },
  { slug: "work", order: 2, title: "Work in Canada", whoFor: "Workers with a job offer, spouses of students or workers, and graduates.", heroCopy: "Find the work permit that fits your situation." },
  { slug: "pr", order: 3, title: "Permanent residence", whoFor: "Skilled workers, graduates and families planning to settle in Canada.", heroCopy: "Compare Express Entry, provincial programs and pilots." },
  { slug: "family", order: 4, title: "Family & visitors", whoFor: "Canadians and PRs bringing a spouse, child, parent or grandparent; visitors.", heroCopy: "Bring your family together, step by step." },
  { slug: "citizenship", order: 5, title: "Citizenship", whoFor: "Permanent residents ready to become citizens or renew PR status documents.", heroCopy: "Check your days and apply with confidence." },
  { slug: "refusals", order: 6, title: "Fix a refusal", whoFor: "Anyone refused a visa or permit, or facing a procedural fairness letter.", heroCopy: "Understand why you were refused and what to do next." },
  { slug: "employers", order: 7, title: "Employers", whoFor: "Canadian businesses hiring foreign workers.", heroCopy: "Hire from abroad and stay compliant." },
];

// TODO(CanMerge): scenario wording per goal (§6.3 #3).
const scenarios: Record<GoalSlug, Goal["scenarios"]> = {
  study: [
    { title: "I've been accepted by a Canadian school", body: "Apply for your first study permit.", program: "study-permit" },
    { title: "I'm graduating soon", body: "Plan your post-graduation work permit.", program: "pgwp" },
    { title: "My study permit was refused", body: "Find out why and how to reapply.", program: "refused-study-permit" },
  ],
  work: [
    { title: "I have a job offer", body: "See whether your employer needs an LMIA.", program: "lmia-work-permit" },
    { title: "My spouse studies or works in Canada", body: "You may be able to get an open work permit.", program: "spousal-open-work-permit" },
    { title: "I've applied for PR from inside Canada", body: "Keep working while you wait.", program: "bridging-open-work-permit" },
  ],
  pr: [
    { title: "I have Canadian work experience", body: "Express Entry may be your fastest route.", program: "express-entry" },
    { title: "I live or work in Ontario", body: "Compare Ontario's nominee streams.", program: "ontario-pnp" },
    { title: "I have a job offer in Atlantic Canada", body: "Look at the Atlantic Immigration Program.", program: "atlantic-immigration-program" },
  ],
  family: [
    { title: "I want to sponsor my spouse", body: "Inland or outland spousal sponsorship.", program: "spousal-sponsorship" },
    { title: "My parents want to visit for a long time", body: "Compare the super visa with a visitor visa.", program: "super-visa" },
    { title: "Family is visiting for a short trip", body: "Apply for a visitor visa.", program: "visitor-visa" },
  ],
  citizenship: [
    { title: "I've been a PR for a few years", body: "Count your days and apply.", program: "citizenship-application" },
    { title: "My PR card is expiring", body: "Renew it before you travel.", program: "pr-card-renewal" },
    { title: "I'm outside Canada without a valid PR card", body: "You may need a PR travel document.", program: "prtd" },
  ],
  refusals: [
    { title: "I was just refused", body: "Get your refusal reviewed by an RCIC.", program: "refusal-review" },
    { title: "I want to see the officer's notes", body: "Request your GCMS notes.", program: "gcms-notes" },
    { title: "I got a procedural fairness letter", body: "Reply on time with the right evidence.", program: "procedural-fairness-letter" },
  ],
  employers: [
    { title: "I want to hire a foreign worker", body: "Start with a Labour Market Impact Assessment.", program: "lmia" },
    { title: "I already employ foreign workers", body: "Stay compliant with your obligations.", program: "employer-compliance" },
    { title: "I'm recruiting overseas", body: "Plan the hiring timeline end to end.", program: "hiring-from-abroad" },
  ],
};

export const goals: Goal[] = goalList.map((g) => ({ ...g, scenarios: scenarios[g.slug] }));

// [slug, goal, title, permanent]
const seed: [string, GoalSlug, string, boolean][] = [
  ["study-permit", "study", "Study permit", false],
  ["study-permit-extension", "study", "Study permit extension", false],
  ["pgwp", "study", "Post-graduation work permit", false],
  ["refused-study-permit", "study", "Refused study permit", false],
  ["lmia-work-permit", "work", "LMIA work permit", false],
  ["spousal-open-work-permit", "work", "Spousal open work permit", false],
  ["bridging-open-work-permit", "work", "Bridging open work permit", false],
  ["iec", "work", "International Experience Canada", false],
  ["work-permit-extension", "work", "Work permit extension", false],
  ["express-entry", "pr", "Express Entry", true],
  ["ontario-pnp", "pr", "Ontario Immigrant Nominee Program", true],
  ["other-pnps", "pr", "Other provincial nominee programs", true],
  ["atlantic-immigration-program", "pr", "Atlantic Immigration Program", true],
  ["rural-francophone-pilots", "pr", "Rural and francophone pilots", true],
  ["caregivers", "pr", "Caregiver pathways", true],
  ["spousal-sponsorship", "family", "Spousal sponsorship", true],
  ["dependent-child", "family", "Dependent child sponsorship", true],
  ["parents-grandparents", "family", "Parents and grandparents", true],
  ["super-visa", "family", "Super visa", false],
  ["visitor-visa", "family", "Visitor visa", false],
  ["citizenship-application", "citizenship", "Citizenship application", true],
  ["citizenship-test-prep", "citizenship", "Citizenship test prep", true],
  ["pr-card-renewal", "citizenship", "PR card renewal", true],
  ["prtd", "citizenship", "PR travel document", true],
  ["refusal-review", "refusals", "Refusal review", false],
  ["gcms-notes", "refusals", "GCMS notes", false],
  ["procedural-fairness-letter", "refusals", "Procedural fairness letter", false],
  ["trp", "refusals", "Temporary resident permit", false],
  ["humanitarian-compassionate", "refusals", "Humanitarian and compassionate", true],
  ["inadmissibility", "refusals", "Inadmissibility", false],
  ["reconsideration", "refusals", "Reconsideration request", false],
  ["lmia", "employers", "LMIA", false],
  ["employer-compliance", "employers", "Employer compliance", false],
  ["hiring-from-abroad", "employers", "Hiring from abroad", false],
];

const featured: Record<GoalSlug, string> = {
  study: "study-permit",
  work: "lmia-work-permit",
  pr: "express-entry",
  family: "spousal-sponsorship",
  citizenship: "citizenship-application",
  refusals: "refusal-review",
  employers: "lmia",
};

const nextSteps: Record<GoalSlug, string> = {
  study: "Free eligibility check, then a study plan review",
  work: "Free eligibility check to confirm the right permit",
  pr: "Free check with a CRS estimate",
  family: "Free check of sponsor and applicant requirements",
  citizenship: "Count your days with our free calculator",
  refusals: "Book a refusal review with an RCIC",
  employers: "Book an employer consultation",
};

export const programs: Program[] = seed.map(([slug, goal, title, permanent]) => ({
  slug,
  goal,
  title,
  ...(programContent[slug] ?? placeholderContent(title)),
  status: "open",
  permanent,
  govFeeRefs: [`fee-${slug}`],
  processingNote: "Varies by country and stream.",
  nextStep: nextSteps[goal],
  featured: featured[goal] === slug,
  // No RCIC has reviewed these pages yet, so every one shows the "under review" banner (C7) until it's signed off in the CMS.
}));

// Amounts are null until checked against the IRCC fee list (spec §0: never hard-code fees from memory).
export const govFees: GovFee[] = programs.map((p) => ({
  id: `fee-${p.slug}`,
  label: `${p.title} government fee`,
  amountCad: null,
  sourceUrl: IRCC.fees,
  lastChecked: null,
}));

// TODO(CanMerge): real fixed fees, inclusions and milestones (spec §17).
const tiers: { tier: Package["tier"]; price: number; inclusions: string[]; support: string }[] = [
  { tier: "diy_review", price: 499, inclusions: ["RCIC review of your completed application", "Written list of fixes", "One follow-up call"], support: "14 days" },
  { tier: "guided", price: 1499, inclusions: ["Personal document checklist", "Form review and corrections", "RCIC check before you submit"], support: "Until submission" },
  { tier: "full_service", price: 2999, inclusions: ["RCIC acts as your representative", "Prepares and submits the application", "Handles IRCC letters until decision"], support: "Until decision" },
];

export const packages: Package[] = programs
  .filter((p) => p.featured || TOP_PROGRAMS.includes(p.slug))
  .flatMap((p) =>
    tiers.map((t) => ({
      id: `${p.slug}-${t.tier}`,
      program: p.slug,
      tier: t.tier,
      priceCad: t.price,
      inclusions: t.inclusions,
      supportDuration: t.support,
      milestones: [
        { label: "Retainer signed", percent: 50 },
        { label: "Application submitted", percent: 50 },
      ],
    })),
  );
