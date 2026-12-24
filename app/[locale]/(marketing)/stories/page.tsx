import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { StoriesGrid } from "@/components/marketing/StoriesGrid";
import { StorySpotlight } from "@/components/marketing/StorySpotlight";
import { ArrowUpRight } from "@/components/marketing/icons";
import { ReviewsWidget, StoriesNote } from "@/components/marketing/sections";
import { IRCC, getConsentedStories, getConsultants, getGoals, getPrograms, getSettings, getStories } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Client stories",
  description: "Stories shared with our clients' written permission.",
  alternates: { canonical: "/stories" },
};

const standards = [
  {
    num: "01 · Signed consent only",
    title: "Published with written permission",
    body: "Every story requires a signed consent form, date, and internal record reference before it can appear on the site.",
  },
  {
    num: "02 · Honest timelines",
    title: "Process milestones, never promises",
    body: "Decisions belong to IRCC and the provinces. We share real steps and preparation work, not outcome claims.",
  },
  {
    num: "03 · Named RCIC oversight",
    title: "Handled by licensed consultants",
    body: "Each case is led by a Regulated Canadian Immigration Consultant you can verify on the CICC public register.",
  },
];

export default async function StoriesPage({ params, searchParams }: PageProps<"/[locale]/stories">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" && sp[k] ? (sp[k] as string) : undefined);
  const filters = { goal: pick("goal"), program: pick("program"), country: pick("country"), language: pick("language") };
  const hasFilters = Object.values(filters).some(Boolean);

  const [all, stories, goals, programs, consultants, settings] = await Promise.all([
    getConsentedStories(1000),
    getStories(filters),
    getGoals(),
    getPrograms(),
    getConsultants(),
    getSettings(),
  ]);

  const opts = (k: "originCountry" | "language") => [...new Set(all.map((s) => s[k]))].sort();
  const usedPrograms = programs.filter((x) => all.some((s) => s.program === x.slug));
  const programTitle = (slug: string) => programs.find((x) => x.slug === slug)?.title ?? slug;
  const consultantLabel = (slug: string) => {
    const c = consultants.find((x) => x.slug === slug);
    if (!c) return null;
    return c.rcicNumber ? `${c.name}, RCIC #${c.rcicNumber}` : c.name;
  };

  const spotlightItems = all.slice(0, 6).map((s) => ({
    story: s,
    programTitle: programTitle(s.program),
    href: p(`/stories/${s.slug}`),
    consultantLabel: consultantLabel(s.consultant),
  }));

  const select =
    "mt-1.5 block min-h-11 w-full rounded-[var(--radius)] border border-line bg-bg px-3.5 py-2 text-[14px] text-ink transition-colors hover:border-ink focus:border-accent";

  return (
    <>
      {/* Finovate Insights-inspired rounded warm-stone gradient container */}
      <div className="container-inset mt-3 rounded-[var(--radius-xl)] bg-[linear-gradient(180deg,var(--bg-muted)_0%,var(--bg-muted)_78%,var(--bg)_100%)] py-10 sm:mt-4 sm:py-14 lg:py-16">
        <header className="container-page">
          <span className="eyebrow bg-bg">Client stories</span>
          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
            <h1 className="max-w-3xl font-normal leading-[1.08] tracking-[-0.03em] lg:col-span-7">
              Real <span className="font-medium text-accent">Experiences</span> Shared With Permission
            </h1>
            <div className="space-y-3.5 lg:col-span-5 lg:pb-1">
              <p className="text-[17px] leading-relaxed text-ink-muted">
                Stories from real clients, shared with their signed written permission. Every case and timeline is
                different.
              </p>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                <Check size={13} strokeWidth={2.5} aria-hidden className="shrink-0 text-success" />
                <span>Written consent on file{settings.isPlaceholder ? " · Sample preview" : ""}</span>
              </p>
            </div>
          </div>
        </header>

        {/* Featured Story Spotlight (hidden while filtering so filtered results stay front and center) */}
        {!hasFilters && spotlightItems.length > 0 && (
          <section aria-label="Featured client experience" className="container-page mt-9 sm:mt-11">
            <StorySpotlight items={spotlightItems} storiesHref={p("/stories")} showAllLink={false} />
          </section>
        )}

        {/* Plain GET form: filters work without JavaScript and give shareable URLs. */}
        <div className="container-page mt-8 sm:mt-10">
          <form
            aria-label="Filter stories"
            className="grid gap-4 rounded-[20px] border border-line bg-bg p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-5"
          >
            <label className="text-[13px] font-medium text-ink">
              Goal
              <select name="goal" defaultValue={filters.goal ?? ""} className={select}>
                <option value="">All goals</option>
                {goals.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[13px] font-medium text-ink">
              Program
              <select name="program" defaultValue={filters.program ?? ""} className={select}>
                <option value="">All programs</option>
                {usedPrograms.map((x) => (
                  <option key={x.slug} value={x.slug}>
                    {x.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[13px] font-medium text-ink">
              From
              <select name="country" defaultValue={filters.country ?? ""} className={select}>
                <option value="">Any country</option>
                {opts("originCountry").map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="text-[13px] font-medium text-ink">
              Language
              <select name="language" defaultValue={filters.language ?? ""} className={select}>
                <option value="">Any language</option>
                {opts("language").map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-2.5 sm:col-span-2 lg:col-span-1">
              <button type="submit" className="btn btn-primary min-h-11 flex-1 py-2">
                Filter
              </button>
              <Link href={p("/stories")} className="btn btn-secondary min-h-11 px-4 py-2">
                Clear
              </Link>
            </div>
          </form>
        </div>

        <section aria-labelledby="stories-grid-title" className="container-page mt-7 sm:mt-8">
          <h2 id="stories-grid-title" className="sr-only">
            Consented client stories
          </h2>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <p aria-live="polite" className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-ink-muted">
              {stories.length} {stories.length === 1 ? "story" : "stories"}
              {settings.isPlaceholder ? " · Sample preview" : ""}
            </p>
            {hasFilters ? (
              <Link href={p("/stories")} className="text-sm font-medium text-accent underline hover:text-accent-hover">
                Clear active filters
              </Link>
            ) : (
              <p className="text-[13px] text-ink-muted">
                Filtered views produce shareable URLs without requiring JavaScript
              </p>
            )}
          </div>

          {stories.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-line bg-bg p-8 text-center sm:p-12">
              <p className="text-lg font-medium text-ink">No client stories match these filters yet.</p>
              <p className="mt-2 text-[15px] text-ink-muted">
                Try clearing one or more filters to browse all consented client stories.
              </p>
              <Link href={p("/stories")} className="btn btn-secondary mt-6">
                Show all stories
              </Link>
            </div>
          ) : (
            <StoriesGrid
              key={JSON.stringify(filters)}
              items={stories.map((s) => ({
                story: s,
                programTitle: programTitle(s.program),
                href: p(`/stories/${s.slug}`),
              }))}
            />
          )}

          <div className="mt-8 flex flex-col items-center text-center">
            <ReviewsWidget rating={settings.googleRating} count={settings.googleReviewCount} />
            <StoriesNote />
          </div>
        </section>
      </div>

      {/* Our Standards — 3-Card Consent & RCIC Verification Strip */}
      <section aria-labelledby="stories-standards-title" className="container-page mt-14 sm:mt-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Our standards</p>
            <h2 id="stories-standards-title" className="mt-4">
              How We Verify &amp; Publish Client Stories
            </h2>
          </div>
          {settings.primaryRcicNumber && (
            <a
              href={IRCC.ciccRegister}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>Verify RCIC #{settings.primaryRcicNumber}</span>
              <ArrowUpRight />
            </a>
          )}
        </div>

        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {standards.map((item) => (
            <li
              key={item.num}
              className="rounded-[22px] border border-line/60 bg-muted p-7"
            >
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
                {item.num}
              </p>
              <h3 className="mt-2.5 text-[20px] font-medium tracking-[-0.015em] text-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
