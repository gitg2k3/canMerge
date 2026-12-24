// TODO(CanMerge): RCIC-written content for the top 10 program pages (spec §17). Requirements below are
// placeholders pointing at the official page; none states a rule as fact. Every line needs RCIC review.
import type { Faq, OfficialSource, Program } from "../types";

export const SRC = {
  crs: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html",
  language: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-requirements/language-testing.html",
  fsw: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/federal-skilled-workers/six-selection-factors-federal-skilled-workers.html",
  cec: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/canadian-experience-class.html",
  funds: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/proof-funds.html",
  prStatus: "https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/understand-pr-status.html",
  citizenship: "https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/become-canadian-citizen/eligibility.html",
  presence: "https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/adult-minor/how/physical-presence.html",
  ircc: "https://www.canada.ca/en/services/immigration-citizenship.html",
  oinp: "https://www.ontario.ca/page/ontario-immigrant-nominee-program-oinp",
};

type Content = Pick<Program, "summary" | "whoFor" | "eligibility" | "steps" | "documents" | "mistakes" | "faqs" | "officialSources">;

const todo = (what: string) => `TODO(CanMerge): ${what}`;
const genericSteps = [
  { title: "Free check", body: "See whether this program is a likely fit." },
  { title: "Consultation", body: "An RCIC confirms your options and gives a fixed quote." },
  { title: "Documents", body: "Gather them against your checklist; your consultant tells you how to share them securely." },
  { title: "Review and filing", body: "We review everything and submit the application." },
  { title: "Follow-up", body: "We answer IRCC requests until a decision." },
];
const genericMistakes = [
  "Documents missing, expired or not translated by a certified translator",
  "Information that doesn't match across forms, documents and earlier applications",
  "Weak or missing explanation letters for gaps, refusals or unusual history",
  "Applying under a stream whose requirements aren't fully met",
];
const faq = (program: string): Faq[] => [
  { question: `How long does a ${program} application take?`, answer: "It depends on where you apply from. We link to IRCC's current processing times on this page.", tags: [] },
  { question: "What's included in your fee?", answer: "Each package lists its inclusions. Government fees, medicals, biometrics, police certificates and translations are separate.", tags: [] },
  { question: "Can you tell me if I'm eligible before I pay?", answer: "Yes. The free eligibility check gives an estimate; a licensed consultant confirms it in a consultation.", tags: [] },
  { question: "Do you speak my language?", answer: "Our team works in English. TODO(CanMerge): list any other languages.", tags: [] },
  { question: "Can you promise approval?", answer: "No. Decisions are made by IRCC. We'll tell you honestly where you stand.", tags: [] },
];
const src = (...s: OfficialSource[]) => s;

const page = (title: string, whoFor: string, sources: OfficialSource[]): Content => ({
  summary: todo(`one-paragraph RCIC summary of ${title}.`),
  whoFor,
  eligibility: [
    { text: todo(`requirement 1 for ${title}, in plain language`), sourceUrl: sources[0].url },
    { text: todo(`requirement 2 for ${title}`), sourceUrl: sources[0].url },
    { text: todo(`requirement 3 for ${title}`), sourceUrl: sources[0].url },
  ],
  steps: genericSteps,
  documents: [
    "Valid passport for each applicant",
    "Digital photos to IRCC specifications",
    todo(`program-specific documents for ${title}`),
  ],
  mistakes: genericMistakes,
  faqs: faq(title),
  officialSources: sources,
});

export const programContent: Record<string, Content> = {
  "express-entry": {
    ...page("Express Entry", "Skilled workers applying for permanent residence through the federal Express Entry system.", src(
      { label: "IRCC: Comprehensive Ranking System criteria", url: SRC.crs },
      { label: "IRCC: Language test results", url: SRC.language },
      { label: "IRCC: Federal Skilled Worker selection factors", url: SRC.fsw },
      { label: "IRCC: Canadian Experience Class", url: SRC.cec },
      { label: "IRCC: Proof of funds", url: SRC.funds },
    )),
    eligibility: [
      { text: "Meet the requirements of at least one program: Canadian Experience Class, Federal Skilled Worker or Federal Skilled Trades.", sourceUrl: SRC.cec },
      { text: "Approved language test results that meet the minimum level for your program.", sourceUrl: SRC.language },
      { text: "Proof of funds, unless you're exempt (for example, applying under the Canadian Experience Class).", sourceUrl: SRC.funds },
      { text: "A Comprehensive Ranking System score high enough to be invited in a draw.", sourceUrl: SRC.crs },
    ],
  },
  "ontario-pnp": page("the Ontario Immigrant Nominee Program", "People with an Ontario job offer, Ontario graduates and Express Entry candidates Ontario may select.", src({ label: "Ontario: OINP", url: SRC.oinp })),
  "spousal-sponsorship": page("spousal sponsorship", "Canadian citizens and permanent residents sponsoring a spouse or common-law partner.", src({ label: "IRCC", url: SRC.ircc })),
  "study-permit": page("a study permit", "Students accepted by a Canadian designated learning institution.", src({ label: "IRCC", url: SRC.ircc })),
  pgwp: page("a post-graduation work permit", "Graduates of eligible Canadian programs who want to work in Canada.", src({ label: "IRCC", url: SRC.ircc })),
  "lmia-work-permit": page("an LMIA work permit", "Workers with a job offer backed by a Labour Market Impact Assessment.", src({ label: "IRCC", url: SRC.ircc })),
  "spousal-open-work-permit": page("a spousal open work permit", "Spouses and partners of eligible students and workers in Canada.", src({ label: "IRCC", url: SRC.ircc })),
  "visitor-visa": page("a visitor visa", "Visitors coming to see family, travel or attend events.", src({ label: "IRCC", url: SRC.ircc })),
  "citizenship-application": {
    ...page("a citizenship application", "Permanent residents who have lived in Canada long enough to apply.", src(
      { label: "IRCC: Citizenship eligibility", url: SRC.citizenship },
      { label: "IRCC: Physical presence", url: SRC.presence },
    )),
    eligibility: [
      { text: "At least 1,095 days of physical presence in Canada during the 5 years before you sign your application.", sourceUrl: SRC.citizenship },
      { text: "At least 730 of those days as a permanent resident.", sourceUrl: SRC.citizenship },
      { text: "Adults 18 to 54 show CLB 4 speaking and listening and pass the citizenship test.", sourceUrl: SRC.citizenship },
      { text: "File taxes for at least 3 of the 5 years, if required.", sourceUrl: SRC.citizenship },
    ],
  },
  "refusal-review": page("a refusal review", "Anyone refused a visa, permit or PR application who wants to know why and what to do next.", src({ label: "IRCC", url: SRC.ircc })),
};

export const TOP_PROGRAMS = Object.keys(programContent);

/** Fallback for programs without written content yet: page renders with TODO markers. */
export const placeholderContent = (title: string): Content => page(title, todo(`who ${title} is for`), src({ label: "IRCC", url: SRC.ircc }));
