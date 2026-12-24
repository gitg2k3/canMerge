// Shapes follow the Payload collections in spec §11.1 so the backend can swap lib/data/index.ts only.

export type GoalSlug = "study" | "work" | "pr" | "family" | "citizenship" | "refusals" | "employers";

export interface Goal {
  slug: GoalSlug;
  title: string;
  whoFor: string;
  order: number;
  heroCopy: string;
  /** "Which fits me?" cards on the goal hub (§6.3 #3). */
  scenarios: { title: string; body: string; program: string }[];
}

export interface OfficialSource {
  label: string;
  url: string;
}

export interface Program {
  slug: string;
  goal: GoalSlug;
  title: string;
  summary: string;
  status: "open" | "paused" | "closed";
  permanent: boolean;
  govFeeRefs: string[]; // govFees ids
  processingNote: string;
  fundsNote?: string;
  /** Route card "next step" (home §6.1 #2). */
  nextStep: string;
  featured?: boolean; // featured program for its goal on the home route card
  officialSources: OfficialSource[];
  reviewedBy?: string; // consultant slug
  reviewedAt?: string; // ISO date
  /** Top-10 programs carry full page content; others render the template with TODO sections. */
  whoFor: string;
  eligibility: { text: string; sourceUrl: string }[];
  steps: { title: string; body: string }[];
  documents: string[];
  mistakes: string[];
  faqs: Faq[];
}

export type PackageTier = "diy_review" | "guided" | "full_service";

export interface Package {
  id: string;
  program: string; // program slug
  tier: PackageTier;
  priceCad: number;
  inclusions: string[];
  supportDuration: string;
  extraApplicantFee?: number;
  priorRefusalSurcharge?: number;
  milestones: { label: string; percent: number }[];
}

export interface GovFee {
  id: string;
  label: string;
  /** null until checked against the source; UI then links to the source instead of showing a number. */
  amountCad: number | null;
  sourceUrl: string;
  lastChecked: string | null;
}

export interface Consultant {
  slug: string;
  name: string;
  photo: string | null;
  title: string;
  rcicNumber: string | null;
  licenceClass: string | null;
  registerUrl: string;
  bio: string;
  languages: string[];
  specialties: string[];
  credentials: string[];
  calUserId: string | null;
  featured: boolean;
  isLicensed: boolean;
}

export interface Story {
  slug: string;
  displayName: string;
  program: string;
  originCountry: string;
  language: string;
  outcomeLine: string;
  quote: string;
  timeline: { date: string; label: string }[];
  consultant: string;
  consentOnFile: boolean;
  /** Where the signed consent form is kept in CanMerge's own records (not uploaded). */
  consentRecordRef: string | null;
  consentDate: string | null;
}

export interface Draw {
  id: string;
  date: string;
  program: "EE" | "OINP" | "Other";
  category: string;
  itas: number;
  crsCutoff: number | null;
  sourceUrl: string;
}

export interface Update {
  slug: string;
  title: string;
  date: string;
  goals: GoalSlug[];
  summary: string;
  whatItMeans: string;
  sourceUrl: string;
}

export interface Faq {
  question: string;
  answer: string;
  tags: string[];
}

export interface Settings {
  /** True while fixtures are placeholders: shows a "preview" ribbon so nothing is mistaken for real claims. */
  isPlaceholder: boolean;
  companyName: string;
  phone: string;
  whatsapp: string; // digits only, for wa.me
  email: string;
  address: string[];
  hoursEt: string[];
  /** Same hours in schema.org form, e.g. "Mo-Fr 10:00-18:00" (Toronto time). */
  openingHours: string[];
  consultPrice: number;
  consultLength: number; // minutes
  feeCreditDays: number;
  /** Sales tax shown before payment. TODO(CanMerge): accountant to confirm HST for clients inside vs outside Canada. */
  taxRate: number;
  taxLabel: string;
  foundedYear: number;
  /** Verifiable stats only (C2). null = not supplied, section hides the item. */
  googleRating: number | null;
  googleReviewCount: number | null;
  ciccLogoApproved: boolean;
  primaryRcicNumber: string | null;
  social: { label: string; url: string }[];
}

export interface HomeGlobal {
  hero: { title: string; scriptWords: { text: string; lang: "pa" | "hi" | "gu" }[]; subtitle: string };
  steps: { title: string; body: string }[];
  comparison: { label: string; withUs: string; alone: string }[];
  principalNote: { quote: string; consultant: string };
}

export interface NavLink {
  label: string;
  href: string;
}

export interface Guide {
  slug: string;
  title: string;
  author: string; // consultant slug
  publishedAt: string;
  reviewedAt?: string; // missing until an RCIC reviews it (C7 banner)
  readTime: number; // minutes
  goal: GoalSlug;
  summary: string;
  body: string[]; // paragraphs; rich text in Payload
  officialSources: OfficialSource[];
  relatedTool?: string;
}

export interface LegalPage {
  slug: "privacy" | "terms" | "disclaimer" | "complaints" | "accessibility" | "cookies";
  title: string;
  body: string[];
  version: string;
  effectiveDate: string;
}

export interface Agreement {
  type: "consultation" | "service";
  version: string;
  /** Template with {placeholders}; filled per booking (C5). */
  body: string;
  effectiveDate: string;
}
