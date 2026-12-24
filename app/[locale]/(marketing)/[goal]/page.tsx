import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { Breadcrumbs, ProgramTabs, breadcrumbLd } from "@/components/marketing/program";
import { FAQAccordion, JsonLd, PackageCards, Section, StoriesNote, StoryCard } from "@/components/marketing/sections";
import {
  fromPrice, getGoal, getGoals, getGovFees, getPackages, getPrograms, getStories, tierNames, type PackageTier,
} from "@/lib/data";
import { hasLocale, localePath, locales } from "@/lib/i18n";

export async function generateStaticParams() {
  const goals = await getGoals();
  return locales.flatMap((locale) => goals.map((g) => ({ locale, goal: g.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[goal]">): Promise<Metadata> {
  const { locale, goal: slug } = await params;
  const goal = await getGoal(slug);
  if (!goal || !hasLocale(locale)) return {};
  return { title: goal.title, description: goal.whoFor, alternates: { canonical: localePath(locale, `/${goal.slug}`) } };
}

export default async function GoalHub({ params }: PageProps<"/[locale]/[goal]">) {
  const { locale, goal: slug } = await params;
  const goal = await getGoal(slug);
  if (!goal || !hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  const [programs, fees, stories] = await Promise.all([
    getPrograms(goal.slug),
    getGovFees(),
    getStories({ goal: goal.slug }),
  ]);
  const packages = await getPackages(programs.map((x) => x.slug));
  const tiers = (Object.keys(tierNames) as PackageTier[]).map((tier) => {
    const sample = packages.find((x) => x.tier === tier);
    return {
      name: tierNames[tier],
      from: fromPrice(packages, tier),
      inclusions: sample?.inclusions ?? [],
      support: sample?.supportDuration ?? "",
    };
  });
  const faqs = programs
    .flatMap((x) => x.faqs)
    .filter((f, i, all) => all.findIndex((g) => g.question === f.question) === i)
    .slice(0, 5);
  const crumbs = [{ label: "Home", href: p("/") }, { label: goal.title }];

  return (
    <>
      <section aria-labelledby="goal-hero-title" className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page">
          <div className="mb-5 font-mono text-[12px] text-ink-muted">
            <Breadcrumbs items={crumbs} />
          </div>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 id="goal-hero-title" className="max-w-3xl font-normal tracking-[-0.03em]">
                {goal.title}
              </h1>
              <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted sm:text-[18px]">
                {goal.whoFor}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <Link href={`${p("/check")}?goal=${goal.slug}`} className="btn btn-primary">
                <span>Check my eligibility</span>
                <ArrowUpRight />
              </Link>
              <Link href={p("/book")} className="btn btn-secondary">
                Book a call
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Section id="compare-title" eyebrow="Compare programs" title="Compare your options">
        <ProgramTabs programs={programs} fees={fees} href={(x) => p(`/${goal.slug}/${x.slug}`)} />
      </Section>

      <Section id="fit-title" eyebrow="Scenarios" title="Which fits me?" muted>
        <ul className="grid gap-5 md:grid-cols-3">
          {goal.scenarios.map((s) => (
            <li
              key={s.title}
              className="group relative flex flex-col justify-between gap-5 rounded-[22px] border border-line bg-bg p-7 transition-colors hover:border-accent/40"
            >
              <div>
                <h3 className="text-[20px] font-medium leading-snug text-ink">{s.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{s.body}</p>
              </div>
              <Link
                href={p(`/${goal.slug}/${s.program}`)}
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent no-underline after:absolute after:inset-0 group-hover:underline"
              >
                <span>{programs.find((x) => x.slug === s.program)?.title ?? "Read more"}</span>
                <ArrowUpRight />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="packages-title"
        eyebrow="Transparent pricing"
        title="Packages"
        intro="Starting prices for this goal. Fixed professional fees, agreed in writing."
      >
        {packages.length ? (
          <PackageCards tiers={tiers} pricingHref={p("/pricing")} />
        ) : (
          <p className="rounded-[var(--radius-lg)] border border-line bg-muted p-6 text-ink-muted">
            Quoted in writing after a consultation.
          </p>
        )}
      </Section>

      {stories.length > 0 && (
        <Section id="stories-title" eyebrow="Consented stories" title="Client stories">
          <div className="grid auto-rows-fr gap-5 md:grid-cols-3">
            {stories.slice(0, 3).map((s) => (
              <StoryCard
                key={s.slug}
                s={s}
                programTitle={programs.find((x) => x.slug === s.program)?.title ?? s.program}
                href={p(`/stories/${s.slug}`)}
              />
            ))}
          </div>
          <StoriesNote />
        </Section>
      )}

      {faqs.length > 0 && (
        <Section id="faq-title" eyebrow="Questions" title="Common questions">
          <FAQAccordion faqs={faqs} />
        </Section>
      )}

      <section aria-label="Next steps" className="container-inset band-deep mt-20 py-14 sm:mt-24 sm:py-16">
        <div className="container-page flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Free eligibility check</p>
            <h2 className="mt-4 text-3xl font-normal text-white sm:text-4xl">
              Ready to plan your {goal.title.toLowerCase()} pathway?
            </h2>
            <p className="mt-3 text-white/80">
              Start with a 3-minute check or book a 45-minute strategy call with a licensed RCIC.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`${p("/check")}?goal=${goal.slug}`} className="btn bg-white text-deep hover:bg-rose-soft hover:text-dark">
              <span>Check eligibility</span>
              <ArrowUpRight />
            </Link>
            <Link href={p("/book")} className="btn border border-white/30 text-white hover:border-white hover:bg-white/10">
              Book consultation
            </Link>
          </div>
        </div>
      </section>

      <JsonLd
        data={breadcrumbLd([
          { label: "Home", url: "https://canmerge.net/" },
          { label: goal.title, url: `https://canmerge.net/${goal.slug}` },
        ])}
      />
    </>
  );
}
