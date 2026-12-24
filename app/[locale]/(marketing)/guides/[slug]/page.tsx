import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Disclaimer, LastUpdated, OfficialSources, ReviewStatusBanner } from "@/components/marketing/compliance";
import { ArrowUpRight } from "@/components/marketing/icons";
import { Breadcrumbs, breadcrumbLd } from "@/components/marketing/program";
import { JsonLd, date } from "@/components/marketing/sections";
import { getConsultant, getGuide, getGuides } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";
import { getTool } from "@/lib/tools/catalog";

export const generateStaticParams = async () => (await getGuides()).map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: PageProps<"/[locale]/guides/[slug]">): Promise<Metadata> {
  const g = await getGuide((await params).slug);
  return g ? { title: g.title, description: g.summary, alternates: { canonical: `/guides/${g.slug}` } } : {};
}

export default async function GuidePage({ params }: PageProps<"/[locale]/guides/[slug]">) {
  const { locale, slug } = await params;
  const g = await getGuide(slug);
  if (!hasLocale(locale) || !g) notFound();
  const author = await getConsultant(g.author);
  const tool = g.relatedTool ? getTool(g.relatedTool) : undefined;
  const p = (path: string) => localePath(locale, path);
  const url = `https://canmerge.net/guides/${g.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.title,
          description: g.summary,
          url,
          datePublished: g.publishedAt,
          dateModified: g.reviewedAt,
          author: author && {
            "@type": "Person",
            name: author.name,
            jobTitle: author.title,
            identifier: author.rcicNumber ?? undefined,
          },
          publisher: { "@type": "Organization", name: "CanMerge Immigration" },
        }}
      />
      <JsonLd
        data={breadcrumbLd([
          { label: "Home", url: "https://canmerge.net/" },
          { label: "Guides", url: "https://canmerge.net/guides" },
          { label: g.title, url },
        ])}
      />

      <header className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page">
          <div className="mb-4 font-mono text-[12px] text-ink-muted">
            <Breadcrumbs
              items={[
                { label: "Home", href: p("/") },
                { label: "Guides", href: p("/guides") },
                { label: g.title },
              ]}
            />
          </div>
          <h1 className="max-w-3xl font-normal tracking-[-0.03em]">{g.title}</h1>
          <p className="mt-4 text-[15px] text-ink-muted">
            {author && (
              <>
                By{" "}
                <Link href={p(`/team/${author.slug}`)} className="font-medium text-accent">
                  {author.name}
                </Link>
                {author.rcicNumber && <>, RCIC #{author.rcicNumber}</>} ·{" "}
              </>
            )}
            Published <time dateTime={g.publishedAt}>{date(g.publishedAt)}</time> · {g.readTime} min read
          </p>
        </div>
      </header>

      <div className="container-page mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
        <article className="measure space-y-6 lg:col-span-8">
          <ReviewStatusBanner reviewedAt={g.reviewedAt} />
          <LastUpdated reviewedAt={g.reviewedAt} reviewer={author} />
          <p className="rounded-[18px] bg-muted p-6 text-[16px] font-medium leading-relaxed text-ink">
            {g.summary}
          </p>
          {g.body
            .filter((para) => !para.startsWith("TODO("))
            .map((para, i) => (
              <p key={i} className="text-[16px] leading-[1.7] text-ink">
                {para}
              </p>
            ))}
          {g.body.every((para) => para.startsWith("TODO(")) && (
            <p className="rounded-[14px] border border-line bg-muted/50 px-5 py-4 text-[15px] leading-relaxed text-ink-muted">
              The full consultant-reviewed walkthrough for this guide is being prepared. In the meantime, refer to the
              official IRCC sources below or book a consultation for advice on your situation.
            </p>
          )}
          <Disclaimer kind="page" reviewedAt={g.reviewedAt} reviewer={author} />
        </article>

        <aside aria-label="Related tool and actions" className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
          {tool && (
            <div className="rounded-[22px] bg-dark p-7 text-white">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
                Related tool
              </p>
              <h2 className="mt-2.5 text-[22px] font-medium text-white">{tool.title}</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-white/80">{tool.body}</p>
              <Link href={p(`/tools/${tool.slug}`)} className="btn mt-5 w-full bg-white text-dark hover:bg-rose-soft">
                <span>Open calculator</span>
                <ArrowUpRight />
              </Link>
            </div>
          )}

          <div className="rounded-[22px] bg-muted p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
              Need help?
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Link href={p("/check")} className="btn btn-primary w-full">
                Free eligibility check
              </Link>
              <Link href={p("/book")} className="btn btn-secondary w-full">
                Book a consultation
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <OfficialSources sources={g.officialSources} />
    </>
  );
}
