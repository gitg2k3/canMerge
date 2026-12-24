import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Disclaimer, LastUpdated, OfficialSources, ProgramStatusBanner, ReviewStatusBanner } from "@/components/marketing/compliance";
import { ArrowUpRight } from "@/components/marketing/icons";
import {
  AtAGlanceCard, Breadcrumbs, DocumentChecklist, EligibilityChecklist, NumberedList, breadcrumbLd,
} from "@/components/marketing/program";
import {
  ComparisonTable, FAQAccordion, JsonLd, PackageCards, Section, Stepper, StoriesNote, StoryCard, ToolCards,
} from "@/components/marketing/sections";
import {
  getConsultant, getGoal, getGovFees, getHome, getPackages, getProgram, getPrograms, getStories, tierNames, type PackageTier,
} from "@/lib/data";
import { hasLocale, localePath, locales } from "@/lib/i18n";
import { toolsFor } from "@/lib/tools/catalog";

export async function generateStaticParams() {
  const programs = await getPrograms();
  return locales.flatMap((locale) => programs.map((x) => ({ locale, goal: x.goal, program: x.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[goal]/[program]">): Promise<Metadata> {
  const { locale, goal, program: slug } = await params;
  const program = await getProgram(goal, slug);
  if (!program || !hasLocale(locale)) return {};
  return { title: program.title, description: program.whoFor, alternates: { canonical: localePath(locale, `/${goal}/${slug}`) } };
}

export default async function ProgramPage({ params }: PageProps<"/[locale]/[goal]/[program]">) {
  const { locale, goal: goalSlug, program: slug } = await params;
  const [goal, program] = await Promise.all([getGoal(goalSlug), getProgram(goalSlug, slug)]);
  if (!goal || !program || !hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  const [fees, packages, stories, home, reviewer] = await Promise.all([
    getGovFees(),
    getPackages([program.slug]),
    getStories({ program: program.slug }),
    getHome(),
    program.reviewedBy ? getConsultant(program.reviewedBy) : Promise.resolve(undefined),
  ]);
  const fee = fees.find((f) => f.id === program.govFeeRefs[0]);
  const tiers = (Object.keys(tierNames) as PackageTier[]).flatMap((tier) => {
    const pkg = packages.find((x) => x.tier === tier);
    return pkg ? [{ name: tierNames[tier], from: pkg.priceCad, inclusions: pkg.inclusions, support: pkg.supportDuration }] : [];
  });
  const tools = toolsFor(program.goal).map((t) => ({ ...t, href: p(`/tools/${t.slug}`) }));
  const crumbs = [
    { label: "Home", href: p("/") },
    { label: goal.title, href: p(`/${goal.slug}`) },
    { label: program.title },
  ];

  return (
    <>
      <section aria-labelledby="program-hero-title" className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page">
          <div className="mb-5 font-mono text-[12px] text-ink-muted">
            <Breadcrumbs items={crumbs} />
          </div>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 id="program-hero-title" className="max-w-3xl font-normal tracking-[-0.03em]">
                {program.title}
              </h1>
              <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted sm:text-[18px]">
                {program.summary.startsWith("TODO(") ? program.whoFor : program.summary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full border border-line bg-bg px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                  Status: {program.status} · {program.permanent ? "Permanent residence" : "Temporary status"}
                </span>
                <LastUpdated reviewedAt={program.reviewedAt} reviewer={reviewer} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <Link href={`${p("/check")}?goal=${goal.slug}`} className="btn btn-primary">
                <span>Check my eligibility</span>
                <ArrowUpRight />
              </Link>
              <Link href={`${p("/book")}?topic=${program.slug}`} className="btn btn-secondary">
                Book a consultation
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-6 space-y-3">
        <ProgramStatusBanner status={program.status} />
        <ReviewStatusBanner reviewedAt={program.reviewedAt} />
      </div>

      <AtAGlanceCard program={program} fee={fee} />

      <Section id="fit-title" eyebrow="Eligibility criteria" title="Is this for me?">
        <EligibilityChecklist items={program.eligibility} />
      </Section>

      <Section id="how-title" eyebrow="Process" title="How it works" muted>
        <Stepper steps={program.steps} />
      </Section>

      <section aria-label="Documents and common mistakes" className="container-page mt-16 sm:mt-20">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="rounded-[var(--radius-lg)] border border-line/60 bg-muted p-7 sm:p-9">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-accent">
              Checklist · Printable PDF
            </p>
            <h2 id="docs-title" className="mt-2.5 text-[28px] font-medium tracking-[-0.02em]">
              Documents you&apos;ll need
            </h2>
            <div className="mt-5">
              <DocumentChecklist title={program.title} items={program.documents} />
            </div>
          </div>
          <div className="rounded-[var(--radius-lg)] border border-line bg-bg p-7 sm:p-9">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
              Common pitfalls
            </p>
            <h2 id="mistakes-title" className="mt-2.5 text-[28px] font-medium tracking-[-0.02em]">
              Common mistakes and refusal reasons
            </h2>
            <div className="mt-5">
              <NumberedList items={program.mistakes} />
            </div>
          </div>
        </div>
      </section>

      <Section id="help-title" eyebrow="Fixed-fee support" title="Ways we can help">
        {tiers.length ? (
          <PackageCards tiers={tiers} pricingHref={p("/pricing")} />
        ) : (
          <p className="rounded-[var(--radius-lg)] border border-line bg-muted p-6 text-ink-muted">
            We quote this service in writing after a consultation.
          </p>
        )}
      </Section>

      <Section id="compare-title" eyebrow="Comparison" title="With us vs on your own">
        <ComparisonTable rows={home.comparison.slice(0, 3)} />
      </Section>

      {tools.length > 0 && (
        <Section id="tools-title" eyebrow="Free calculators" title="Related tools">
          <ToolCards tools={tools} />
        </Section>
      )}

      {stories[0] && (
        <Section id="story-title" eyebrow="Consented story" title="A client story" muted>
          <div className="max-w-md">
            <StoryCard s={stories[0]} programTitle={program.title} href={p(`/stories/${stories[0].slug}`)} />
          </div>
          <StoriesNote />
        </Section>
      )}

      <Section id="faq-title" eyebrow="FAQ" title="Questions">
        <FAQAccordion faqs={program.faqs} />
      </Section>

      <OfficialSources sources={program.officialSources} />

      <section className="container-page mt-12 space-y-6">
        <Disclaimer kind="page" reviewedAt={program.reviewedAt} reviewer={reviewer} />
        <div className="flex flex-wrap gap-3">
          <Link href={`${p("/check")}?goal=${goal.slug}`} className="btn btn-primary">
            <span>Check my eligibility</span>
            <ArrowUpRight />
          </Link>
          <Link href={`${p("/book")}?topic=${program.slug}`} className="btn btn-secondary">
            Book a consultation
          </Link>
        </div>
      </section>

      <JsonLd
        data={breadcrumbLd([
          { label: "Home", url: "https://canmerge.net/" },
          { label: goal.title, url: `https://canmerge.net/${goal.slug}` },
          { label: program.title, url: `https://canmerge.net/${goal.slug}/${program.slug}` },
        ])}
      />
    </>
  );
}
