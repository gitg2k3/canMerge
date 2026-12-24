// Contact details, team and FAQ facts come from canmerge.net (read 18 Dec 2026); the RCIC number is from the
// CICC public register. Everything still marked TODO(CanMerge) is placeholder until the client supplies it (spec §17).
// Sample stories and updates say "Sample" so nothing can be mistaken for a real client or event.
import type { Agreement, Consultant, Draw, Faq, Guide, HomeGlobal, LegalPage, Settings, Story, Update } from "../types";
import { eeRounds } from "./eeRounds";
import { SRC } from "./programContent";
import { IRCC } from "./catalog";

export const settings: Settings = {
  isPlaceholder: true,
  companyName: "CanMerge Immigration Inc.",
  phone: "+1 (647) 594-0539",
  whatsapp: "16475940539",
  email: "info@canmerge.net",
  address: ["96 Kennedy Rd S", "Brampton, ON L6W 3E7"],
  hoursEt: ["Mon–Fri 9:00–17:00 ET", "Sat by appointment"],
  openingHours: ["Mo-Fr 09:00-17:00"],
  consultPrice: 150,
  consultLength: 45,
  feeCreditDays: 30,
  taxRate: 0.13, // TODO(CanMerge): placeholder (Ontario HST); confirm with accountant
  taxLabel: "HST",
  foundedYear: 2018,
  googleRating: null,
  googleReviewCount: null,
  ciccLogoApproved: false,
  primaryRcicNumber: "R531343",
  social: [
    { label: "Facebook", url: "https://www.facebook.com/canmerge" },
    { label: "Instagram", url: "https://www.instagram.com/canmerge/" },
    { label: "X (Twitter)", url: "https://twitter.com/canmerge1" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/canmerge/" },
    { label: "YouTube", url: "https://www.youtube.com/@canmerge" },
  ],
};

// From canmerge.net/team. Rekha Samuel verified on the CICC register (R531343, RCIC-L2, entitled to practise) on 18 Dec 2026.
export const consultants: Consultant[] = [
  {
    slug: "rekha-samuel",
    name: "Rekha Samuel",
    photo: null, // TODO(CanMerge): headshot (canmerge.net/assets/images/team/team-7.jpg, with permission)
    title: "Director, Regulated Canadian Immigration Consultant",
    rcicNumber: "R531343",
    licenceClass: "RCIC-L2",
    registerUrl: IRCC.ciccRegister,
    // TODO(CanMerge): replace the sample bio and specialties with Rekha's own words.
    bio: "Sample bio. This is where Rekha introduces herself in the first person, in 3–4 sentences: how long she has practised as an RCIC, the kinds of files she handles most (for example Express Entry, family sponsorship and study permits), and how she works with clients from the first call to the decision.",
    languages: ["English"], // TODO(CanMerge): confirm languages
    specialties: ["Sample: Express Entry", "Sample: Family sponsorship", "Sample: Study permits"],
    credentials: [],
    calUserId: null,
    featured: true,
    isLicensed: true,
  },
  {
    slug: "maria-lawrence",
    name: "Maria Lawrence",
    photo: null, // TODO(CanMerge): headshot (canmerge.net/assets/images/team/team-8.jpg, with permission)
    title: "Case Management Specialist",
    rcicNumber: null,
    licenceClass: null,
    registerUrl: IRCC.ciccRegister,
    // TODO(CanMerge): replace the sample bio with Maria's own words.
    bio: "Sample bio. This is where Maria introduces herself in 2–3 sentences: how she helps clients gather and organise documents, and how she keeps them updated. Case managers don't give immigration advice, so the bio shouldn't suggest they do.",
    languages: ["English"], // TODO(CanMerge): confirm languages
    specialties: [],
    credentials: [],
    calUserId: null,
    featured: true,
    isLicensed: false,
  },
];

// TODO(CanMerge): replace with real stories, each with a signed consent form on file (C3).
// Samples only show the shape: a one-line outcome, the client's own words, and a short dated timeline.
const story = (n: number, program: string, consent: boolean, outcomeLine: string, quote: string, decision: string, language = "Punjabi"): Story => ({
  slug: `sample-story-${n}`,
  displayName: `Sample client ${n}`,
  program,
  originCountry: "India",
  language,
  outcomeLine: `Sample: ${outcomeLine}`,
  quote: `Sample quote. ${quote}`,
  timeline: [
    { date: "2025-03-01", label: "Consultation" },
    { date: "2025-04-15", label: "Application submitted" },
    { date: "2025-11-20", label: decision },
  ],
  consultant: "rekha-samuel",
  consentOnFile: consent,
  consentRecordRef: consent ? "TODO(CanMerge): consent file ref" : null,
  consentDate: consent ? "2026-01-01" : null,
});

export const stories: Story[] = [
  story(1, "express-entry", true, "Permanent residence through Express Entry after a second language test.", "The client describes, in their own words, what was hard about the process and how the consultant helped.", "PR confirmed"),
  story(2, "spousal-sponsorship", true, "Spouse sponsored from inside Canada, with an open work permit while waiting.", "The client says what the document checklist and regular updates meant for them.", "Sponsorship approved", "Hindi"),
  story(3, "study-permit", true, "Study permit approved on a second application after an earlier refusal.", "The client explains how the reasons for the first refusal were addressed.", "Study permit issued", "Gujarati"),
  story(4, "pgwp", false, "Post-graduation work permit.", "Not shown anywhere: no consent on file.", "Decision"), // no consent: must never render (C3)
];

// EE rounds are real (official IRCC data); the OINP row is a placeholder until entered from Ontario's page.
export const draws: Draw[] = [
  ...eeRounds,
  { id: "sample-oinp", date: "2026-11-20", program: "OINP", category: "TODO(CanMerge): sample stream", itas: 0, crsCutoff: null, sourceUrl: IRCC.oinp },
];

// TODO(CanMerge): replace with real, dated updates written from the linked official source.
// Format: one news item per change; summary = what changed, whatItMeans = who is affected and what to do.
export const updates: Update[] = [
  {
    slug: "sample-policy-update",
    title: "Sample: new category-based Express Entry draw",
    date: "2026-11-15",
    goals: ["pr"],
    summary: "Sample update. One or two sentences on what changed and when, taken from the official announcement: for example, a draw for a new occupation category, with its date, number of invitations and lowest score.",
    whatItMeans: "Sample text. Who this affects (for example, candidates with work experience in the category) and what to do next, such as checking that their profile lists the right occupation code.",
    sourceUrl: IRCC.eeRounds,
  },
  {
    slug: "sample-fee-change",
    title: "Sample: government fee change",
    date: "2026-10-28",
    goals: ["pr", "family", "citizenship"],
    summary: "Sample update. Which government fees changed, the old and new amounts, and the date the new fees apply from.",
    whatItMeans: "Sample text. Whether people who have already applied are affected, and a reminder that government fees are separate from our professional fee.",
    sourceUrl: IRCC.fees,
  },
  {
    slug: "sample-processing-times",
    title: "Sample: processing times update",
    date: "2026-10-10",
    goals: ["study", "work", "family"],
    summary: "Sample update. Which processing times moved noticeably this month and by roughly how much.",
    whatItMeans: "Sample text. How to plan around the new times (for example, applying earlier for a study permit) and a link to IRCC's live tool, since times change weekly.",
    sourceUrl: IRCC.processingTimes,
  },
  {
    slug: "sample-oinp-stream-pause",
    title: "Sample: Ontario nominee stream paused",
    date: "2026-09-22",
    goals: ["pr", "employers"],
    summary: "Sample update. Which Ontario Immigrant Nominee Program stream paused or reopened, from what date, and whether submitted applications continue.",
    whatItMeans: "Sample text. What candidates and employers relying on that stream can do instead while it's paused.",
    sourceUrl: IRCC.oinp,
  },
];

export const faqs: Faq[] = [
  { question: "Do I pay government fees to you?", answer: "No. Government fees are paid directly to IRCC or the province. Our professional fee is separate and fixed.", tags: ["fees"] },
  { question: "Can I pay in instalments?", answer: "Yes. Packages are split into milestones, for example at signing and at submission.", tags: ["fees"] },
  { question: "Who will work on my file?", answer: "A named licensed consultant (RCIC) is responsible for your file. Case managers help with documents but don't give immigration advice.", tags: ["working-with-us"] },
  { question: "How do I send documents?", answer: "Please don't send documents through this website. Once you've signed a service agreement, your consultant will tell you how to share them securely.", tags: ["working-with-us", "privacy"] },
  { question: "Where is my data stored?", answer: "In Canada, encrypted. To get a copy of your data or ask us to delete it, contact our privacy officer.", tags: ["privacy"] },
  {
    question: "How much do your services cost?",
    answer: "Our professional fees are fixed and listed on the pricing page. Government fees are separate and paid to IRCC or the province.",
    tags: ["home", "fees"],
  },
  {
    question: "What does the consultation cover?",
    answer: "A licensed consultant reviews your situation, explains your options and gives you a written summary with a fixed quote.",
    tags: ["home"],
  },
  {
    question: "Can you promise my application will be approved?",
    answer: "No. Decisions are made by the government. We'll tell you honestly where you stand and how to make your application as strong as it can be.",
    tags: ["home", "outcomes"],
  },
  {
    question: "How long will my application take?",
    answer: "It depends on the program and where you apply from. We link to IRCC's current processing times on every program page.",
    tags: ["home", "timelines"],
  },
  {
    question: "Is your fee refunded if my application is refused?",
    answer: "Our fee pays for the work of preparing and submitting your application, so it doesn't depend on the decision. Under our regulator's rules, fees can't be charged on a contingency basis, and they aren't refunded if an application is refused.",
    tags: ["fees", "outcomes"],
  },
  {
    question: "Is the consultation fee credited if I hire you?",
    answer: "Yes. Your consultation fee is credited in full toward our professional fee when you sign a service agreement with us.",
    tags: ["fees"],
  },
  {
    question: "Where is your office and when are you open?",
    answer: "96 Kennedy Rd S, Brampton, Ontario. We're open Monday to Friday, 9:00 to 17:00 Eastern Time, and on Saturdays by appointment.",
    tags: ["working-with-us"],
  },
  {
    question: "Do I become a Canadian citizen if I marry a Canadian?",
    answer: "No. Marriage doesn't give you citizenship. A spouse can be sponsored for permanent residence, and then applies for citizenship like everyone else once they meet the requirements.",
    tags: ["citizenship", "family"],
  },
  {
    question: "Which family members can come with me when I immigrate?",
    answer: "Family members included in your permanent residence application as dependants: your spouse or common-law partner, your dependent children and your partner's dependent children. Parents, siblings and other relatives aren't included, though some may be sponsored later.",
    tags: ["pr", "family"],
  },
  {
    question: "Why do I have to give biometrics?",
    answer: "Most people applying for a visitor visa, study or work permit, or permanent residence give fingerprints and a photo. IRCC uses them to confirm your identity and protect it from misuse.",
    tags: ["working-with-us"],
  },
  {
    question: "Which languages do you speak?",
    answer: "Sample answer: our team works in English. List any other languages the team speaks here, for example Punjabi, Hindi or Gujarati.", // TODO(CanMerge)
    tags: ["home", "languages"],
  },
];

export const home: HomeGlobal = {
  hero: {
    title: "Your path to Canada, planned and priced.",
    scriptWords: [
      { text: "ਕੈਨੇਡਾ", lang: "pa" },
      { text: "कनाडा", lang: "hi" },
      { text: "કેનેડા", lang: "gu" },
    ],
    subtitle: "Fixed fees, named licensed consultants and free tools. Start with a 3-minute eligibility check.",
  },
  steps: [
    { title: "Free check", body: "Answer a few questions and see your likely options." },
    { title: "Consultation", body: "Talk it through with a licensed consultant." },
    { title: "Plan + fixed quote", body: "Get a written plan and one fixed professional fee." },
    { title: "Documents", body: "Gather them against a clear checklist; your consultant tells you how to share them securely." },
    { title: "Filing", body: "We review and submit your application." },
    { title: "Decision & landing", body: "We handle letters from IRCC until a decision." },
  ],
  comparison: [
    { label: "Program choice", withUs: "A licensed consultant compares your options", alone: "Research rules on your own" },
    { label: "Fees", withUs: "Fixed professional fee, quoted in writing", alone: "No professional fee" },
    { label: "Documents", withUs: "Checklist built for your case, reviewed before filing", alone: "Generic checklist" },
    { label: "IRCC letters", withUs: "We draft replies to procedural fairness letters", alone: "Reply on your own" },
    { label: "Updates", withUs: "Regular updates from your consultant", alone: "Check your IRCC account" },
  ],
  principalNote: {
    quote: "Sample note. In 2–3 sentences, in her own words, the principal consultant says why she started the firm and what clients can expect: straight answers, fixed fees and a named consultant on every file.", // TODO(CanMerge)
    consultant: "rekha-samuel",
  },
};

export const guides: Guide[] = [
  {
    slug: "how-express-entry-scores-work",
    title: "How Express Entry scores work",
    author: "rekha-samuel",
    publishedAt: "2026-11-10",
    readTime: 6,
    goal: "pr",
    summary: "The Comprehensive Ranking System, its four parts and the changes from November 2026, in plain language.",
    body: [
      "Sample guide. An RCIC replaces this text. Opening paragraph: who the guide is for and the one thing the reader should take away.",
      "Sample section: the four parts of the score (core human capital, spouse or partner factors, skill transferability and additional points) with one short example of each.",
      "Since 3 November 2026 the core factors include a Labour Market Integration factor that covers Canadian work experience and high-wage job offers.",
    ],
    officialSources: [{ label: "IRCC: CRS criteria", url: SRC.crs }],
    relatedTool: "crs-calculator",
  },
  {
    slug: "counting-days-for-citizenship",
    title: "Counting your days for citizenship",
    author: "rekha-samuel",
    publishedAt: "2026-10-01",
    readTime: 4,
    goal: "citizenship",
    summary: "How physical presence is counted, including time before you became a permanent resident.",
    body: [
      "Sample guide. An RCIC replaces this text. Opening paragraph: who should count their days and when to start counting.",
      "You need at least 1,095 days in Canada during the 5 years before you sign your application, with at least 730 of them as a permanent resident.",
    ],
    officialSources: [{ label: "IRCC: Citizenship eligibility", url: SRC.citizenship }, { label: "IRCC: Physical presence", url: SRC.presence }],
    relatedTool: "citizenship-days",
  },
  // TODO(CanMerge): the guides below are samples that show topic, length and structure. An RCIC writes and reviews each one.
  {
    slug: "study-permit-proof-of-funds",
    title: "Sample: showing enough money for a study permit",
    author: "rekha-samuel",
    publishedAt: "2026-09-15",
    readTime: 5,
    goal: "study",
    summary: "Sample summary. What counts as proof of funds for a study permit, and the mistakes that most often lead to a refusal.",
    body: [
      "Sample guide. Opening paragraph: who needs to show funds and why officers look closely at them.",
      "Sample section: the documents that usually count (bank statements, a GIC, a scholarship or loan letter) and what each needs to show.",
      "Sample section: common mistakes, such as large deposits with no explanation, or statements that don't match the sponsor's income.",
      "Sample closing: when to book a consultation, and a link to IRCC's current requirement.",
    ],
    officialSources: [{ label: "IRCC: Immigration and citizenship", url: SRC.ircc }],
  },
  {
    slug: "after-graduation-pgwp",
    title: "Sample: moving from study to a post-graduation work permit",
    author: "rekha-samuel",
    publishedAt: "2026-08-20",
    readTime: 5,
    goal: "work",
    summary: "Sample summary. When to apply for a post-graduation work permit, whether you can keep working while you wait, and how it can lead to permanent residence.",
    body: [
      "Sample guide. Opening paragraph: who this is for (students in their final term) and the deadline to keep in mind.",
      "Sample section: the eligibility points to check before applying, each with a link to IRCC's page.",
      "Sample section: how Canadian work experience on this permit can count toward Express Entry later.",
    ],
    officialSources: [{ label: "IRCC: Canadian Experience Class", url: SRC.cec }],
    relatedTool: "crs-calculator",
  },
  {
    slug: "spousal-sponsorship-documents",
    title: "Sample: documents for sponsoring your spouse or partner",
    author: "rekha-samuel",
    publishedAt: "2026-07-30",
    readTime: 6,
    goal: "family",
    summary: "Sample summary. How to show that your relationship is genuine, and how to organise your evidence before you apply.",
    body: [
      "Sample guide. Opening paragraph: who can sponsor and who can be sponsored.",
      "Sample section: evidence that the relationship is genuine (photos over time, messages, joint finances, letters from family) and how much is enough.",
      "Sample section: inland or outland applications, and an open work permit while you wait.",
      "Sample closing: what happens after you submit, with a link to current processing times.",
    ],
    officialSources: [{ label: "IRCC: Check processing times", url: IRCC.processingTimes }],
  },
  {
    slug: "what-to-do-after-a-refusal",
    title: "Sample: what to do after a refusal",
    author: "rekha-samuel",
    publishedAt: "2026-07-01",
    readTime: 5,
    goal: "refusals",
    summary: "Sample summary. How to find out why you were refused, and how to choose between reapplying, asking for a review or appealing.",
    body: [
      "Sample guide. Opening paragraph: a refusal is not the end, but reapplying with the same documents rarely changes the result.",
      "Sample section: how to request the officer's notes and read the reasons for the refusal.",
      "Sample section: your options (reapply, judicial review, appeal where available) and the time limits for each.",
    ],
    officialSources: [{ label: "IRCC: Immigration and citizenship", url: SRC.ircc }],
  },
  {
    slug: "hiring-a-foreign-worker",
    title: "Sample: hiring a foreign worker in Ontario",
    author: "rekha-samuel",
    publishedAt: "2026-06-12",
    readTime: 7,
    goal: "employers",
    summary: "Sample summary. When you need a Labour Market Impact Assessment, what it involves, and how Ontario's nominee program can help you keep the worker for the long term.",
    body: [
      "Sample guide. Opening paragraph: which employers this is for and the questions to answer before you start.",
      "Sample section: LMIA basics, including advertising the job, wage levels and how long it takes.",
      "Sample section: your obligations as an employer once the worker arrives.",
      "Sample section: supporting a worker's permanent residence through Express Entry or the Ontario Immigrant Nominee Program.",
    ],
    officialSources: [{ label: "Ontario: OINP", url: IRCC.oinp }],
  },
];

const legal = (slug: LegalPage["slug"], title: string): LegalPage => ({
  slug,
  title,
  body: [`TODO(CanMerge): ${title} text, reviewed by a lawyer and an RCIC before launch (spec §6.15).`],
  version: "0.1-draft",
  effectiveDate: "2026-12-17",
});

export const legalPages: LegalPage[] = [
  { ...legal("privacy", "Privacy policy"), body: ["TODO(CanMerge): privacy policy. Must name the privacy officer, purposes of collection, storage in Canada, and how to access or delete your data (C10)."] },
  legal("terms", "Terms of use"),
  legal("disclaimer", "Disclaimer"),
  { ...legal("complaints", "Complaints"), body: ["TODO(CanMerge): our internal complaints process.", "You can also complain to the College of Immigration and Citizenship Consultants (CICC). TODO(CanMerge): link to the CICC complaints page."] },
  legal("accessibility", "Accessibility"),
  legal("cookies", "Cookie policy"),
];

// TODO(CanMerge): RCIC-approved consultation agreement (C5). Placeholders are filled at booking time.
export const agreements: Agreement[] = [
  {
    type: "consultation",
    version: "0.1-draft",
    effectiveDate: "2026-12-17",
    body: `CONSULTATION AGREEMENT (draft)

Between: {clientName}, {clientEmail}, {clientPhone} ("Client")
And: {rcicName}, Regulated Canadian Immigration Consultant, CICC registration number {rcicNumber}, {companyName}, {address}, {phone}, {email} ("Consultant")

1. Service. A {length}-minute consultation on: {topic}. The Consultant will give a written summary afterwards.
2. Fee. {fee} plus applicable tax, paid before the consultation. If the Client signs a service agreement within {creditDays} days, this fee is credited toward it.
3. No guarantee. The Consultant does not guarantee any outcome. Decisions are made by the Government of Canada or the province.
4. Confidentiality. Information shared is kept confidential and stored in Canada.
5. Rescheduling and refunds. TODO(CanMerge).
6. Complaints. The Client may complain to the Consultant and to the College of Immigration and Citizenship Consultants.`,
  },
];
