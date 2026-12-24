import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Disclaimer } from "@/components/marketing/compliance";
import { ArrowUpRight } from "@/components/marketing/icons";
import { Breadcrumbs, breadcrumbLd } from "@/components/marketing/program";
import { JsonLd, date } from "@/components/marketing/sections";
import { getUpdate, getUpdates } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const generateStaticParams = async () => (await getUpdates()).map((u) => ({ slug: u.slug }));

export async function generateMetadata({ params }: PageProps<"/[locale]/updates/[slug]">): Promise<Metadata> {
  const u = await getUpdate((await params).slug);
  if (!u) return {};
  const desc = u.summary.startsWith("TODO(") ? `${u.title} — immigration update from CanMerge.` : u.summary;
  return { title: u.title, description: desc, alternates: { canonical: `/updates/${u.slug}` } };
}

export default async function UpdatePage({ params }: PageProps<"/[locale]/updates/[slug]">) {
  const { locale, slug } = await params;
  const u = await getUpdate(slug);
  if (!hasLocale(locale) || !u) notFound();
  const p = (path: string) => localePath(locale, path);
  const url = `https://canmerge.net/updates/${u.slug}`;

  const summary = u.summary.startsWith("TODO(")
    ? "A dated summary of this immigration policy announcement is being prepared by our licensed consultants. Refer to the official government source linked here for the primary notice."
    : u.summary;
  const whatItMeans = u.whatItMeans.startsWith("TODO(")
    ? "Practical guidance on how this update affects applicants will be added once reviewed by a licensed consultant. Book a consultation if you have an active application."
    : u.whatItMeans;

  return (
    <article>
      <JsonLd
        data={breadcrumbLd([
          { label: "Home", url: "https://canmerge.net/" },
          { label: "Updates", url: "https://canmerge.net/updates" },
          { label: u.title, url },
        ])}
      />

      <header className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page">
          <div className="mb-5 font-mono text-[12px] text-ink-muted">
            <Breadcrumbs
              items={[
                { label: "Home", href: p("/") },
                { label: "Updates", href: p("/updates") },
                { label: u.title },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="eyebrow bg-bg">Policy update</span>
            <span className="rounded-full border border-line bg-bg px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
              <time dateTime={u.date}>{date(u.date)}</time>
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl font-normal tracking-[-0.03em]">{u.title}</h1>
        </div>
      </header>

      <div className="container-page mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="measure space-y-6 lg:col-span-8">
          <p className="text-[18px] leading-[1.65] text-ink">{summary}</p>

          <section
            aria-labelledby="means"
            className="rounded-[24px] border border-line border-l-4 border-l-accent bg-bg p-6 shadow-[var(--shadow-card)] sm:p-8"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-accent">
              Key takeaway
            </p>
            <h2 id="means" className="mt-2 text-2xl font-medium tracking-[-0.015em] text-ink">
              What this means for you
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-ink-muted">{whatItMeans}</p>
          </section>

          <Disclaimer kind="page" />
        </div>

        <aside aria-label="Official source and next steps" className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-[24px] bg-dark p-7 text-white shadow-[var(--shadow-card)]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
              Primary source
            </p>
            <h2 className="mt-2 text-xl font-medium text-white">Official announcement</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-white/75">
              Always confirm policy details directly on the Government of Canada or provincial website.
            </p>
            <a
              href={u.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn mt-5 w-full bg-white text-dark hover:bg-rose-soft"
            >
              <span>Read the official announcement</span>
              <ArrowUpRight />
            </a>
          </div>

          <div className="rounded-[24px] bg-muted p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
              More updates
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Link href={p("/updates")} className="btn btn-secondary w-full">
                All immigration updates
              </Link>
              <Link href={p("/tools/draw-checker")} className="btn btn-primary w-full">
                <span>Check recent draws</span>
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
