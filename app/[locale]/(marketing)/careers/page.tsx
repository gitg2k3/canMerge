import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Careers",
  description: "Join CanMerge Immigration Inc. in Ontario and help families, workers, and students navigate Canadian immigration.",
  alternates: { canonical: "/careers" },
};

const values = [
  {
    index: "01",
    title: "Licensed accountability",
    body: "Every file is led by a named RCIC in good standing with the CICC, backed by clear documentation and honest expectations.",
  },
  {
    index: "02",
    title: "Plain-language guidance",
    body: "We explain rules, timelines, and risks clearly so clients always understand where their application stands.",
  },
  {
    index: "03",
    title: "Multilingual support",
    body: "We serve diverse communities across Canada and abroad with respect, privacy, and organized case coordination.",
  },
];

export default async function CareersPage({ params }: PageProps<"/[locale]/careers">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  return (
    <>
      <section aria-labelledby="careers-hero-title" className="container-inset panel mt-3 py-12 sm:mt-4 sm:py-16">
        <div className="container-page">
          <p className="eyebrow bg-bg">Careers</p>
          <h1 id="careers-hero-title" className="mt-5 max-w-3xl font-normal tracking-[-0.03em]">
            Build your career with <span className="font-medium text-accent">CanMerge</span>
          </h1>
          <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted sm:text-[18px]">
            We&apos;re building a transparent, client-first immigration practice grounded in regulated expertise and
            clear communication.
          </p>
        </div>
      </section>

      <section aria-labelledby="values-title" className="container-page mt-12">
        <h2 id="values-title" className="text-2xl font-medium tracking-[-0.02em] sm:text-3xl">
          How we work
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <div
              key={v.index}
              className="rounded-[24px] border border-line/60 bg-muted p-7"
            >
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-accent">
                {v.index}
              </span>
              <h3 className="mt-3 text-xl font-medium text-ink">{v.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="open-roles-title" className="container-page mt-12">
        <div className="rounded-[28px] bg-dark p-8 text-white sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
                Open roles
              </p>
              <h2 id="open-roles-title" className="mt-2 text-2xl font-medium text-white sm:text-3xl">
                No open positions listed right now
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                We&apos;re always glad to hear from licensed RCICs, case managers, and immigration coordinators. Share
                your CV and a short introduction via our contact page.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={p("/contact")} className="btn bg-white text-dark hover:bg-rose-soft">
                <span>Contact our team</span>
                <ArrowUpRight />
              </Link>
              <Link
                href={p("/team")}
                className="btn border border-white/25 bg-white/10 text-white hover:border-white hover:bg-white hover:text-dark"
              >
                Meet the team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
