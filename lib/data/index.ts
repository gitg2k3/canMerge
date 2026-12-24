// The one data-access layer: reads Payload (spec §11) and maps docs to the shapes in ./types.
// Callers never import Payload directly. Every read is cached under the "cms" tag; Payload hooks revalidate it.
import { unstable_cache } from "next/cache";
import type { Where } from "payload";
import { isDevDbReachable } from "./dbReachable";
import * as catalogFx from "./fixtures/catalog";
import * as contentFx from "./fixtures/content";
import type {
  Agreement, Consultant, Draw, Faq, Goal, GoalSlug, GovFee, Guide, HomeGlobal, LegalPage, Package, PackageTier, Program, Settings, Story, Update,
} from "./types";

export * from "./types";
export { IRCC } from "./fixtures/catalog";

// ---------- Pure rules (no database) ----------

/** C3: a story renders only with consent on file, a consent date and a reference to the signed form. */
export const isConsented = (s: Story) => s.consentOnFile === true && !!s.consentDate && !!s.consentRecordRef;
/** C3 as a Payload query, so unconsented stories never leave the database. */
export const consentedStoriesWhere: Where = {
  and: [{ consentOnFile: { equals: true } }, { consentDate: { exists: true } }, { consentRecordRef: { exists: true } }, { consentRecordRef: { not_equals: "" } }],
};

/** C8: "from" price is the lowest real price for the tier; null when no package exists. */
export const fromPrice = (pkgs: Package[], tier: PackageTier): number | null => {
  const prices = pkgs.filter((p) => p.tier === tier).map((p) => p.priceCad);
  return prices.length ? Math.min(...prices) : null;
};

const DAY = 86_400_000;
/** C7: content must be reviewed by an RCIC within 90 days, otherwise the page shows "under review". */
export const isReviewCurrent = (reviewedAt: string | undefined, now = new Date()) =>
  !!reviewedAt && now.getTime() - new Date(reviewedAt).getTime() <= 90 * DAY;

export const tierNames: Record<PackageTier, string> = { diy_review: "DIY review", guided: "Guided", full_service: "Full service" };
export const legalSlugs: LegalPage["slug"][] = ["privacy", "terms", "disclaimer", "complaints", "accessibility", "cookies"];

// ---------- Payload access ----------

type Doc = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- raw Payload docs, mapped below
type Coll = "goals" | "programs" | "packages" | "govFees" | "consultants" | "stories" | "draws" | "updates" | "guides" | "faqs" | "legalPages" | "agreements";

async function payload() {
  // Lazy: importing the config needs env vars, which pure-helper callers (unit tests) don't have.
  const [{ getPayload }, { default: config }] = await Promise.all([import("payload"), import("@payload-config")]);
  return getPayload({ config });
}

/** All published docs of a collection. overrideAccess:false applies the public read rules (published only). */
const findAll = (collection: Coll, opts: { where?: Where; sort?: string; depth?: number } = {}, overrideAccess = false) =>
  unstable_cache(
    async () => (await (await payload()).find({ collection, pagination: false, overrideAccess, depth: 1, ...opts })).docs as Doc[],
    ["cms", collection, JSON.stringify(opts), String(overrideAccess)],
    { tags: ["cms"] },
  )();
const findGlobal = (slug: "settings" | "home") =>
  unstable_cache(async () => (await (await payload()).findGlobal({ slug, depth: 1, overrideAccess: false })) as Doc, ["cms", slug], { tags: ["cms"] })();

const dbReady = () => isDevDbReachable();

// ---------- Mapping (Payload doc → frontend type) ----------

const list = (xs?: { text: string }[] | null) => (xs ?? []).map((x) => x.text);
const day = (d?: string | null) => (d ? d.slice(0, 10) : undefined);
const slugOf = (rel: unknown) => (rel && typeof rel === "object" ? (rel as Doc).slug : undefined) as string | undefined;
const keyOf = (rel: unknown) => (rel && typeof rel === "object" ? (rel as Doc).key : undefined) as string | undefined;
const sources = (xs?: Doc[] | null) => (xs ?? []).map((s) => ({ label: s.label, url: s.url }));

const toGoal = (d: Doc): Goal => ({ slug: d.slug, title: d.title, whoFor: d.whoFor, order: d.order, heroCopy: d.heroCopy, scenarios: (d.scenarios ?? []).map((s: Doc) => ({ title: s.title, body: s.body, program: s.program })) });
const toFaq = (d: Doc): Faq => ({ question: d.question, answer: d.answer, tags: d.tags ?? [] });
const toProgram = (d: Doc): Program => ({
  slug: d.slug, goal: d.goal, title: d.title, summary: d.summary, status: d.status, permanent: !!d.permanent,
  govFeeRefs: (d.govFeeRefs ?? []).map(keyOf).filter(Boolean), processingNote: d.processingNote, fundsNote: d.fundsNote ?? undefined,
  nextStep: d.nextStep, featured: !!d.featured, officialSources: sources(d.officialSources),
  reviewedBy: slugOf(d.reviewedBy), reviewedAt: day(d.reviewedAt), whoFor: d.whoFor,
  eligibility: (d.eligibility ?? []).map((e: Doc) => ({ text: e.text, sourceUrl: e.sourceUrl })),
  steps: (d.steps ?? []).map((s: Doc) => ({ title: s.title, body: s.body })), documents: list(d.documents), mistakes: list(d.mistakes),
  faqs: (d.faqs ?? []).map((f: Doc) => ({ question: f.question, answer: f.answer, tags: [] })),
});
const toPackage = (d: Doc): Package => {
  const program = slugOf(d.program)!;
  return {
    id: `${program}-${d.tier}`, program, tier: d.tier, priceCad: d.priceCad, inclusions: list(d.inclusions), supportDuration: d.supportDuration,
    extraApplicantFee: d.extraApplicantFee ?? undefined, priorRefusalSurcharge: d.priorRefusalSurcharge ?? undefined,
    milestones: (d.milestones ?? []).map((m: Doc) => ({ label: m.label, percent: m.percent })),
  };
};
const toGovFee = (d: Doc): GovFee => ({ id: d.key, label: d.label, amountCad: d.amountCad ?? null, sourceUrl: d.sourceUrl, lastChecked: day(d.lastChecked) ?? null });
const toConsultant = (d: Doc): Consultant => ({
  slug: d.slug, name: d.name, photo: d.photo?.url ?? null, title: d.title, rcicNumber: d.rcicNumber ?? null, licenceClass: d.licenceClass ?? null,
  registerUrl: d.registerUrl, bio: d.bio, languages: list(d.languages), specialties: list(d.specialties), credentials: list(d.credentials),
  calUserId: d.calUserId ?? null, featured: !!d.featured, isLicensed: !!d.isLicensed,
});
const toStory = (d: Doc): Story => ({
  slug: d.slug, displayName: d.displayName, program: slugOf(d.program) ?? "", originCountry: d.originCountry, language: d.language,
  outcomeLine: d.outcomeLine, quote: d.quote, timeline: (d.timeline ?? []).map((t: Doc) => ({ date: t.date, label: t.label })),
  consultant: slugOf(d.consultant) ?? "", consentOnFile: !!d.consentOnFile, consentRecordRef: d.consentRecordRef ?? null, consentDate: day(d.consentDate) ?? null,
});
const toDraw = (d: Doc): Draw => ({ id: d.key, date: day(d.date)!, program: d.program, category: d.category, itas: d.itas, crsCutoff: d.crsCutoff ?? null, sourceUrl: d.sourceUrl });
const toUpdate = (d: Doc): Update => ({ slug: d.slug, title: d.title, date: day(d.date)!, goals: d.goals ?? [], summary: d.summary, whatItMeans: d.whatItMeans, sourceUrl: d.sourceUrl });
const toGuide = (d: Doc): Guide => ({
  slug: d.slug, title: d.title, author: slugOf(d.author) ?? "", publishedAt: day(d.publishedAt)!, reviewedAt: day(d.reviewedAt)!, readTime: d.readTime,
  goal: d.goal, summary: d.summary, body: list(d.body), officialSources: sources(d.officialSources), relatedTool: d.relatedTool ?? undefined,
});
const toLegal = (d: Doc): LegalPage => ({ slug: d.slug, title: d.title, body: list(d.body), version: d.version, effectiveDate: day(d.effectiveDate)! });
const toAgreement = (d: Doc): Agreement => ({ type: d.type, version: d.version, body: d.body, effectiveDate: day(d.effectiveDate)! });

// ---------- Getters (same names and shapes the pages already use) ----------

export const getSettings = async (): Promise<Settings> => {
  if (!(await dbReady())) return contentFx.settings;
  const s = await findGlobal("settings");
  return {
    isPlaceholder: !!s.isPlaceholder, companyName: s.companyName, phone: s.phone, whatsapp: s.whatsapp, email: s.email,
    address: list(s.address), hoursEt: list(s.hoursEt), openingHours: list(s.openingHours), consultPrice: s.consultPrice, consultLength: s.consultLength,
    feeCreditDays: s.feeCreditDays, taxRate: s.taxRate, taxLabel: s.taxLabel, foundedYear: s.foundedYear, googleRating: s.googleRating ?? null,
    googleReviewCount: s.googleReviewCount ?? null, ciccLogoApproved: !!s.ciccLogoApproved, primaryRcicNumber: s.primaryRcicNumber ?? null,
    social: (s.social ?? []).map((x: Doc) => ({ label: x.label, url: x.url })),
  };
};
export const getHome = async (): Promise<HomeGlobal> => {
  if (!(await dbReady())) return contentFx.home;
  const h = await findGlobal("home");
  return {
    hero: { title: h.hero.title, subtitle: h.hero.subtitle, scriptWords: (h.hero.scriptWords ?? []).map((w: Doc) => ({ text: w.text, lang: w.lang })) },
    steps: (h.steps ?? []).map((s: Doc) => ({ title: s.title, body: s.body })),
    comparison: (h.comparison ?? []).map((c: Doc) => ({ label: c.label, withUs: c.withUs, alone: c.alone })),
    principalNote: { quote: h.principalNote.quote, consultant: slugOf(h.principalNote.consultant) ?? "" },
  };
};

export const getGoals = async () =>
  (await dbReady()) ? (await findAll("goals", { sort: "order" })).map(toGoal) : [...catalogFx.goals].sort((a, b) => a.order - b.order);
export const getGoal = async (slug: string) => (await getGoals()).find((g) => g.slug === slug);
const allPrograms = async () => ((await dbReady()) ? (await findAll("programs", { sort: "createdAt" })).map(toProgram) : catalogFx.programs);
export const getPrograms = async (goal?: GoalSlug) => (await allPrograms()).filter((p) => !goal || p.goal === goal);
export const getProgram = async (goal: string, slug: string) => (await allPrograms()).find((p) => p.goal === goal && p.slug === slug);
export const getGovFees = async () => ((await dbReady()) ? (await findAll("govFees")).map(toGovFee) : catalogFx.govFees);
export const getPackages = async (programSlugs?: string[]) =>
  ((await dbReady()) ? (await findAll("packages")).map(toPackage) : catalogFx.packages).filter((p) => !programSlugs || programSlugs.includes(p.program));

export const getConsultants = async () => ((await dbReady()) ? (await findAll("consultants", { sort: "createdAt" })).map(toConsultant) : contentFx.consultants);
export const getConsultant = async (slug: string) => (await getConsultants()).find((c) => c.slug === slug);
/** C6: only licensed consultants with a CICC number can be booked. */
export const getBookableConsultants = async () => (await getConsultants()).filter((c) => c.isLicensed && !!c.rcicNumber);
export const getFeaturedConsultants = async () => (await getBookableConsultants()).filter((c) => c.featured).slice(0, 4);

// C3: filtered in the query AND re-checked here.
// consentRecordRef is staff-only at field level, so this one read runs with staff rights; the where clause still enforces C3.
const consentedStories = async () =>
  ((await dbReady())
    ? (await findAll("stories", { where: { and: [consentedStoriesWhere, { _status: { equals: "published" } }] } }, true)).map(toStory)
    : contentFx.stories
  ).filter(isConsented);
export const getConsentedStories = async (limit = 3) => (await consentedStories()).slice(0, limit);
export const getStories = async (f: { goal?: string; program?: string; country?: string; language?: string } = {}) => {
  const [stories, programs] = await Promise.all([consentedStories(), allPrograms()]);
  return stories.filter((s) => {
    const prog = programs.find((p) => p.slug === s.program);
    return (!f.goal || prog?.goal === f.goal) && (!f.program || s.program === f.program) &&
      (!f.country || s.originCountry === f.country) && (!f.language || s.language === f.language);
  });
};
export const getStory = async (slug: string) => (await consentedStories()).find((s) => s.slug === slug);

export const getDraws = async () =>
  (await dbReady()) ? (await findAll("draws", { sort: "-date" })).map(toDraw) : [...contentFx.draws].sort((a, b) => b.date.localeCompare(a.date));
export const getUpdates = async () =>
  (await dbReady()) ? (await findAll("updates", { sort: "-date" })).map(toUpdate) : [...contentFx.updates].sort((a, b) => b.date.localeCompare(a.date));
export const getUpdate = async (slug: string) => (await getUpdates()).find((u) => u.slug === slug);
export const getGuides = async (goal?: string) =>
  ((await dbReady())
    ? (await findAll("guides", { sort: "-publishedAt" })).map(toGuide)
    : [...contentFx.guides].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  ).filter((g) => !goal || g.goal === goal);
export const getGuide = async (slug: string) => (await getGuides()).find((g) => g.slug === slug);
export const getFaqs = async (tag?: string) => ((await dbReady()) ? (await findAll("faqs")).map(toFaq) : contentFx.faqs).filter((f) => !tag || f.tags.includes(tag));
export const getLegalPage = async (slug: string) =>
  ((await dbReady()) ? (await findAll("legalPages")).map(toLegal) : contentFx.legalPages).find((l) => l.slug === slug);
/** Latest published version of an agreement (C5). */
export const getAgreement = async (type: "consultation" | "service") =>
  ((await dbReady())
    ? (await findAll("agreements", { sort: "-effectiveDate" })).map(toAgreement)
    : [...contentFx.agreements].sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))
  ).find((a) => a.type === type);
