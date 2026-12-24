// Tool page layout (spec §6.10): tool above the fold → result → explanation → disclaimer → official source → related program → CTA.
import Link from "next/link";
import type { ReactNode } from "react";
import { OfficialSources } from "@/components/marketing/compliance";
import { ArrowUpRight } from "@/components/marketing/icons";
import { Breadcrumbs, breadcrumbLd } from "@/components/marketing/program";
import { JsonLd } from "@/components/marketing/sections";
import { disclaimers } from "@/lib/compliance/disclaimers";
import type { OfficialSource } from "@/lib/data";

export function ToolShell(p: {
  title: string;
  intro: string;
  url: string;
  children: ReactNode;
  explanation: ReactNode;
  sources: OfficialSource[];
  related: { label: string; href: string }[];
  checkHref: string;
  bookHref: string;
  homeHref: string;
  toolsHref: string;
  checkedOn: string;
}) {
  const crumbs = [{ label: "Home", href: p.homeHref }, { label: "Tools", href: p.toolsHref }, { label: p.title }];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: p.title,
          description: p.intro,
          url: p.url,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: 0, priceCurrency: "CAD" },
        }}
      />
      <JsonLd
        data={breadcrumbLd([
          { label: "Home", url: "https://canmerge.net/" },
          { label: "Tools", url: "https://canmerge.net/tools" },
          { label: p.title, url: p.url },
        ])}
      />

      <section aria-labelledby="tool-hero-title" className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page space-y-6">
          <header>
            <div className="mb-4 font-mono text-[12px] text-ink-muted">
              <Breadcrumbs items={crumbs} />
            </div>
            <h1 id="tool-hero-title" className="max-w-3xl font-normal tracking-[-0.03em]">
              {p.title}
            </h1>
            <p className="measure mt-3 text-[17px] leading-relaxed text-ink-muted">{p.intro}</p>
          </header>

          {/* §6.2: Estimate-only disclaimer sits prominently above the calculator/result. */}
          <div
            role="note"
            className="flex flex-col gap-1.5 rounded-[14px] border border-warning bg-warning/10 px-4 py-3.5 text-[14px] text-ink sm:flex-row sm:items-start sm:gap-3"
          >
            <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-warning sm:mt-0.5">
              Estimate only
            </span>
            <p>{disclaimers.toolResult}</p>
          </div>

          {p.children}
        </div>
      </section>

      <div className="container-page mt-14 grid gap-8 lg:grid-cols-12">
        <section aria-labelledby="how" className="measure lg:col-span-7">
          <h2 id="how" className="text-2xl font-medium sm:text-3xl">
            How this works
          </h2>
          <div className="mt-4 space-y-3 text-[16px] leading-relaxed text-ink-muted">{p.explanation}</div>
          <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.05em] text-ink-muted">
            Rules last checked against the official source on {p.checkedOn}.
          </p>
        </section>

        <section
          aria-labelledby="next"
          className="rounded-[24px] bg-muted p-7 sm:p-8 lg:col-span-5 lg:self-start"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
            Next steps
          </p>
          <h2 id="next" className="mt-2 text-2xl font-medium text-ink">
            Continue planning
          </h2>
          <ul className="mt-4 space-y-2.5">
            {p.related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
                  <span>{r.label}</span>
                  <ArrowUpRight />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={p.checkHref} className="btn btn-primary">
              <span>Free eligibility check</span>
              <ArrowUpRight />
            </Link>
            <Link href={p.bookHref} className="btn btn-secondary">
              Book a consultation
            </Link>
          </div>
        </section>
      </div>

      <OfficialSources sources={p.sources} />
    </>
  );
}
