import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { getLegalPage, type LegalPage } from "@/lib/data";
import { date } from "./sections";

const legalLinks: { slug: LegalPage["slug"]; label: string }[] = [
  { slug: "privacy", label: "Privacy policy" },
  { slug: "terms", label: "Terms of use" },
  { slug: "disclaimer", label: "Disclaimer" },
  { slug: "complaints", label: "Complaints" },
  { slug: "accessibility", label: "Accessibility" },
  { slug: "cookies", label: "Cookie policy" },
];

export async function legalMetadata(slug: LegalPage["slug"]): Promise<Metadata> {
  const page = await getLegalPage(slug);
  return page ? { title: page.title, alternates: { canonical: `/${slug}` } } : {};
}

/** Legal pages are CMS-edited with version history (§6.15); this renders the current version. */
export async function LegalView({ slug }: { slug: LegalPage["slug"] }) {
  const page = await getLegalPage(slug);
  if (!page) notFound();

  const publishedParagraphs = page.body.filter((para) => !para.startsWith("TODO("));
  const hasDraftPlaceholders = publishedParagraphs.length < page.body.length;

  return (
    <article>
      <header className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page">
          <p className="eyebrow bg-bg">Legal</p>
          <h1 className="mt-5 max-w-3xl font-normal tracking-[-0.03em]">{page.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-[13px] text-ink-muted">
            <span className="rounded-full border border-line bg-bg px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em]">
              Version {page.version}
            </span>
            <span className="font-mono text-[12px]">
              Effective <time dateTime={page.effectiveDate}>{date(page.effectiveDate)}</time>
            </span>
          </div>
        </div>
      </header>

      <div className="container-page mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-[24px] border border-line bg-bg p-7 shadow-[var(--shadow-card)] sm:p-9">
            <div className="measure space-y-5 text-[16px] leading-[1.7] text-ink">
              {publishedParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              {hasDraftPlaceholders && (
                <div
                  role="note"
                  className="rounded-[14px] border border-warning bg-warning/10 px-4 py-3.5 text-[14px] leading-relaxed text-ink"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-warning">
                    Draft notice
                  </p>
                  <p className="mt-1">
                    The full {page.title.toLowerCase()} text is being finalized with legal and licensed RCIC review
                    prior to publication. If you have questions in the meantime, please contact our office.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside aria-label="Other legal documents" className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
          <nav className="rounded-[20px] border border-line/60 bg-muted p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
              Policies &amp; notices
            </p>
            <ul className="mt-4 space-y-1.5">
              {legalLinks.map((item) => {
                const active = item.slug === slug;
                return (
                  <li key={item.slug}>
                    <Link
                      href={`/${item.slug}`}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-[12px] px-3.5 py-2.5 text-[14px] font-medium no-underline transition-colors ${
                        active
                          ? "bg-dark text-white"
                          : "text-ink hover:bg-bg hover:text-accent"
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-rose-soft">Current</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="rounded-[24px] border border-line bg-bg p-6 shadow-[var(--shadow-card)]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
              Questions?
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
              Reach our office directly regarding privacy requests, complaints, or accessibility needs.
            </p>
            <Link href="/contact" className="btn btn-secondary mt-4 w-full">
              <span>Contact us</span>
              <ArrowUpRight />
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
