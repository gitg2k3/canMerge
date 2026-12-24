import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { Breadcrumbs } from "@/components/marketing/program";
import { Avatar, JsonLd, StoriesNote, StoryCard } from "@/components/marketing/sections";
import { getConsultant, getConsultants, getPrograms, getStories } from "@/lib/data";
import { hasLocale, localePath, locales } from "@/lib/i18n";

export async function generateStaticParams() {
  const all = await getConsultants();
  return locales.flatMap((locale) => all.map((c) => ({ locale, slug: c.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/team/[slug]">): Promise<Metadata> {
  const c = await getConsultant((await params).slug);
  return c ? { title: c.name, description: `${c.title}${c.rcicNumber ? `, RCIC #${c.rcicNumber}` : ""}` } : {};
}

export default async function ConsultantProfile({ params }: PageProps<"/[locale]/team/[slug]">) {
  const { locale, slug } = await params;
  const c = await getConsultant(slug);
  if (!c || !hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);
  const [stories, programs] = await Promise.all([getStories(), getPrograms()]);
  const mine = stories.filter((s) => s.consultant === c.slug);

  return (
    <article>
      <header className="container-inset panel mt-3 mb-10 py-10 sm:mt-4 sm:mb-14 sm:py-14">
        <div className="container-page">
          <div className="mb-6 font-mono text-[12px] text-ink-muted">
            <Breadcrumbs items={[{ label: "Team", href: p("/team") }, { label: c.name }]} />
          </div>
          <div className="grid items-start gap-8 md:grid-cols-[auto_1fr]">
            <Avatar c={c} size={144} tone={c.isLicensed ? "dark" : "muted"} />
            <div>
              <h1 className="font-normal tracking-[-0.03em]">{c.name}</h1>
              <p className="mt-2 text-xl text-ink-muted">{c.title}</p>
              {c.isLicensed && c.rcicNumber ? (
                <div className="mt-4 flex flex-wrap items-center gap-3 text-[15px]">
                  <span className="rounded-full border border-accent bg-bg px-3 py-1 font-mono text-[12px] font-semibold text-accent">
                    RCIC #{c.rcicNumber}
                    {c.licenceClass && ` · ${c.licenceClass}`}
                  </span>
                  <a
                    href={c.registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                  >
                    <span>Verify on the CICC register</span>
                    <ArrowUpRight />
                  </a>
                </div>
              ) : (
                <p className="mt-4 inline-block rounded-full bg-bg px-3.5 py-1.5 text-[14px] text-ink-muted">
                  Case manager. Does not provide immigration advice.
                </p>
              )}
              <p className="measure mt-6 text-[16px] leading-relaxed text-ink-muted">
                {c.bio.startsWith("TODO(")
                  ? c.isLicensed
                    ? `${c.name} is a ${c.title} at CanMerge Immigration Inc.${c.rcicNumber ? ` (RCIC #${c.rcicNumber})` : ""}.`
                    : `${c.name} is a ${c.title} at CanMerge Immigration Inc., supporting clients through document preparation and case coordination.`
                  : c.bio}
              </p>
              <dl className="mt-6 grid gap-5 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                    Languages
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{c.languages.join(", ")}</dd>
                </div>
                {c.specialties.length > 0 && (
                  <div>
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                      Specialties
                    </dt>
                    <dd className="mt-1 font-medium text-ink">{c.specialties.join(", ")}</dd>
                  </div>
                )}
                {c.credentials.length > 0 && (
                  <div>
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                      Credentials
                    </dt>
                    <dd className="mt-1 font-medium text-ink">{c.credentials.join(", ")}</dd>
                  </div>
                )}
              </dl>
              {/* C6: only licensed consultants are bookable. */}
              {c.isLicensed && (
                <Link href={`${p("/book")}?consultant=${c.slug}`} className="btn btn-primary mt-8">
                  <span>Book with {c.name.split(" ")[0]}</span>
                  <ArrowUpRight />
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container-page">
        {mine.length > 0 && (
          <section aria-labelledby="stories-title" className="mt-12">
            <h2 id="stories-title">Client stories with {c.name.split(" ")[0]}</h2>
            <div className="mt-6 grid auto-rows-fr gap-5 md:grid-cols-3">
              {mine.map((s) => (
                <StoryCard
                  key={s.slug}
                  s={s}
                  programTitle={programs.find((x) => x.slug === s.program)?.title ?? s.program}
                  href={p(`/stories/${s.slug}`)}
                />
              ))}
            </div>
            <StoriesNote />
          </section>
        )}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: c.name,
          jobTitle: c.title,
          knowsLanguage: c.languages,
          worksFor: { "@type": "Organization", name: "CanMerge Immigration Inc." },
          ...(c.rcicNumber ? { identifier: `RCIC ${c.rcicNumber}` } : {}),
        }}
      />
    </article>
  );
}
