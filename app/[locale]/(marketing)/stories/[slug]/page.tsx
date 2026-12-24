import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { Breadcrumbs, breadcrumbLd } from "@/components/marketing/program";
import { JsonLd, StoriesNote, date } from "@/components/marketing/sections";
import { getConsentedStories, getConsultant, getPrograms, getStory } from "@/lib/data";
import { hasLocale, localePath, locales } from "@/lib/i18n";

// C3: only consented stories get a page at all; anything else 404s.
export async function generateStaticParams() {
  const stories = await getConsentedStories(1000);
  return locales.flatMap((locale) => stories.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/stories/[slug]">): Promise<Metadata> {
  const s = await getStory((await params).slug);
  if (!s) return {};
  const desc = s.outcomeLine.startsWith("TODO(") ? `Client story for ${s.displayName}.` : s.outcomeLine;
  return { title: `${s.displayName}'s story`, description: desc };
}

export default async function StoryPage({ params }: PageProps<"/[locale]/stories/[slug]">) {
  const { locale, slug } = await params;
  const s = await getStory(slug);
  if (!s || !hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);
  const [programs, consultant] = await Promise.all([getPrograms(), getConsultant(s.consultant)]);
  const program = programs.find((x) => x.slug === s.program);

  const outcome = s.outcomeLine.startsWith("TODO(")
    ? `${program?.title ?? "Immigration"} journey with CanMerge`
    : s.outcomeLine;
  const quote = s.quote.startsWith("TODO(") ? null : s.quote;
  const timeline = s.timeline.map((t) => ({
    ...t,
    label: t.label.startsWith("TODO(") ? "Milestone update" : t.label,
  }));

  return (
    <article>
      <JsonLd
        data={breadcrumbLd([
          { label: "Home", url: "https://canmerge.net/" },
          { label: "Stories", url: "https://canmerge.net/stories" },
          { label: s.displayName, url: `https://canmerge.net/stories/${s.slug}` },
        ])}
      />

      <header className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page">
          <div className="mb-5 font-mono text-[12px] text-ink-muted">
            <Breadcrumbs
              items={[
                { label: "Home", href: p("/") },
                { label: "Stories", href: p("/stories") },
                { label: s.displayName },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {program?.title && (
              <span className="eyebrow bg-bg">{program.title}</span>
            )}
            {s.consentDate && (
              <span className="rounded-full border border-line bg-bg px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                Consent on file · <time dateTime={s.consentDate}>{date(s.consentDate)}</time>
              </span>
            )}
          </div>

          <h1 className="mt-5 max-w-3xl font-normal tracking-[-0.03em]">{outcome}</h1>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5 text-[14px] text-ink-muted">
            <span className="font-medium text-ink">{s.displayName}</span>
            <span>{s.originCountry}</span>
            {s.language && <span>{s.language}</span>}
            {consultant && (
              <span>
                Consultant:{" "}
                <Link href={p(`/team/${consultant.slug}`)} className="font-medium text-accent hover:underline">
                  {consultant.name}
                </Link>
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="container-page mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-8 lg:col-span-8">
          {quote ? (
            <figure className="rounded-[24px] border border-line bg-bg p-7 shadow-[var(--shadow-card)] sm:p-9">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-accent">
                Client reflection
              </span>
              <blockquote className="measure mt-3 text-[22px] leading-relaxed font-normal tracking-[-0.015em] text-ink">
                “{quote}”
              </blockquote>
              <figcaption className="mt-4 text-[14px] font-medium text-ink-muted">
                — {s.displayName}, {s.originCountry}
              </figcaption>
            </figure>
          ) : (
            <div className="rounded-[20px] border border-line bg-muted/50 px-6 py-5 text-[15px] leading-relaxed text-ink-muted">
              A verified client quote for this consented sample story will appear here once published.
            </div>
          )}

          <section
            aria-labelledby="timeline-title"
            className="rounded-[24px] border border-line bg-bg p-7 shadow-[var(--shadow-card)] sm:p-9"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-accent">Case timeline</p>
            <h2 id="timeline-title" className="mt-2 text-2xl font-medium tracking-[-0.02em] sm:text-3xl">
              Key milestones
            </h2>
            <ol className="mt-6 space-y-6 border-l-2 border-line pl-6">
              {timeline.map((t, i) => (
                <li key={`${t.date}-${i}`} className="relative">
                  <span
                    aria-hidden
                    className={`absolute -left-[31px] top-1.5 h-3 w-3 rounded-full ring-4 ring-bg ${
                      i === timeline.length - 1 ? "bg-accent" : "bg-dark"
                    }`}
                  />
                  <p className="font-mono text-[12px] uppercase tracking-[0.05em] text-ink-muted">
                    <time dateTime={t.date}>{date(t.date)}</time>
                  </p>
                  <p className="mt-1 text-[17px] font-medium text-ink">{t.label}</p>
                </li>
              ))}
            </ol>
          </section>

          <StoriesNote />
        </div>

        <aside aria-label="Program and consultation links" className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
          {program && (
            <div className="rounded-[24px] bg-dark p-7 text-white shadow-[var(--shadow-card)]">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
                Program featured
              </p>
              <h2 className="mt-2.5 text-[22px] font-medium text-white">{program.title}</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-white/75">{program.whoFor}</p>
              <Link
                href={p(`/${program.goal}/${program.slug}`)}
                className="btn mt-5 w-full bg-white text-dark hover:bg-rose-soft"
              >
                <span>About {program.title}</span>
                <ArrowUpRight />
              </Link>
            </div>
          )}

          {consultant && consultant.isLicensed && (
            <div className="rounded-[24px] border border-line bg-bg p-6 shadow-[var(--shadow-card)]">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                Lead consultant
              </p>
              <h3 className="mt-2 text-lg font-medium text-ink">{consultant.name}</h3>
              <p className="text-[14px] text-ink-muted">
                {consultant.title}
                {consultant.rcicNumber && ` · RCIC #${consultant.rcicNumber}`}
              </p>
              <Link href={p(`/team/${consultant.slug}`)} className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-accent hover:underline">
                <span>View profile</span>
                <ArrowUpRight />
              </Link>
            </div>
          )}

          <div className="rounded-[24px] bg-muted p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
              Explore your options
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
              Every immigration file is unique. Check which pathways may fit your profile or speak with a licensed RCIC.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link href={p("/check")} className="btn btn-primary w-full">
                <span>Free eligibility check</span>
                <ArrowUpRight />
              </Link>
              <Link href={p("/book")} className="btn btn-secondary w-full">
                Book a consultation
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
