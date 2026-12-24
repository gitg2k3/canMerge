import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { ConsultantCard } from "@/components/marketing/sections";
import { ArrowUpRight } from "@/components/marketing/icons";
import { stockImages } from "@/lib/data/fixtures/stockImages";
import { IRCC, getConsultants, getHome } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Our team",
  description: "Licensed immigration consultants (RCIC) and case support staff.",
  alternates: { canonical: "/team" },
};

const defaultCultureQuote =
  "At CanMerge, every file is built on honest advice, written fixed fees, and one licensed consultant staying with you from first question to decision.";

export default async function TeamPage({ params }: PageProps<"/[locale]/team">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  const [all, home] = await Promise.all([getConsultants(), getHome()]);
  const rcics = all.filter((c) => c.isLicensed);
  const support = all.filter((c) => !c.isLicensed);
  const principal = all.find((c) => c.slug === home.principalNote.consultant) ?? rcics[0];
  const rawQuote = home.principalNote.quote;
  const quoteText = rawQuote && !rawQuote.includes("TODO(") ? rawQuote : defaultCultureQuote;

  return (
    <>
      {/* 1. Paper-framed Editorial Split Header */}
      <section aria-labelledby="team-hero-title" className="container-page pt-12 pb-10 sm:pt-20 sm:pb-14">
        <p className="eyebrow">Our people</p>
        <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
          <h1 id="team-hero-title" className="lg:col-span-6">
            Empowering your move with licensed expertise
          </h1>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-[17px] leading-relaxed text-ink-muted">
              Every consultant who advises you is licensed by the College of Immigration and Citizenship Consultants (CICC).
              Verify any active licence on the public register before you book.
            </p>
            <a
              href={IRCC.ciccRegister}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-accent no-underline hover:underline"
            >
              <span>Check the CICC public register</span>
              <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>

      {/* 2. Warm-Stone Gradient Team Band (Licensed Consultants + Case Support + Verify Strip) */}
      <section
        aria-label="Team members"
        className="container-inset rounded-t-[var(--radius-xl)] bg-[linear-gradient(180deg,var(--bg-muted)_58%,var(--bg)_100%)] py-12 sm:py-16"
      >
        <div className="container-page space-y-12">
          <div aria-labelledby="rcic-title">
            <div className="flex items-center justify-between gap-4">
              <h2 id="rcic-title" className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                Licensed consultants · Leadership
              </h2>
              <div aria-hidden className="hidden items-center gap-2 sm:flex">
                <span className="h-1.5 w-6 rounded-full bg-accent" />
                <span className="h-1.5 w-1.5 rounded-full bg-line" />
              </div>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {rcics.map((c) => (
                <ConsultantCard
                  key={c.slug}
                  c={c}
                  profileHref={p(`/team/${c.slug}`)}
                  bookHref={`${p("/book")}?consultant=${c.slug}`}
                />
              ))}
            </div>
          </div>

          {support.length > 0 && (
            <div aria-labelledby="support-title" className="border-t border-line pt-10 sm:pt-12">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <h2 id="support-title" className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                  Case support · Operations
                </h2>
                <p className="text-sm text-ink-muted">
                  Case managers help you gather documents. They don&apos;t give immigration advice.
                </p>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {support.map((c) => (
                  <ConsultantCard
                    key={c.slug}
                    c={c}
                    profileHref={p(`/team/${c.slug}`)}
                    bookHref=""
                  />
                ))}
              </div>
            </div>
          )}

          {/* 3-step licence verification strip */}
          <div aria-labelledby="verify-title" className="rounded-[var(--radius-lg)] border border-line bg-bg p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} strokeWidth={2} className="text-accent" aria-hidden />
              <h2 id="verify-title" className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                How to verify a licence
              </h2>
            </div>
            <ol className="mt-5 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  body: (
                    <>
                      Open the{" "}
                      <a href={IRCC.ciccRegister} target="_blank" rel="noopener noreferrer" className="font-medium text-accent">
                        CICC public register
                      </a>
                      .
                    </>
                  ),
                },
                { step: "02", body: "Search by the consultant's name or RCIC number shown on their card." },
                { step: "03", body: "Confirm their registration status is active and entitled to practise." },
              ].map((item) => (
                <li key={item.step} className="flex items-start gap-3.5 text-[15px] text-ink-muted">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold tabular-nums text-ink">
                    {item.step}
                  </span>
                  <span className="pt-1">{item.body}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 3. Full-Bleed Culture Quote + Careers Photo Banner */}
      <section aria-label="Our culture and careers" className="container-inset mt-8 sm:mt-12">
        <div className="relative isolate flex min-h-[500px] items-end overflow-hidden rounded-[var(--radius-xl)] bg-dark p-4 sm:min-h-[560px] sm:p-10 lg:p-12">
          <Image src={stockImages.office.src} alt="" fill sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-dark/30" />

          <div className="w-full max-w-[580px] rounded-[var(--radius-lg)] bg-bg/95 p-7 shadow-float backdrop-blur-md sm:p-9">
            <div className="flex items-center justify-between">
              <span aria-hidden className="text-4xl leading-none font-semibold text-accent">“</span>
              <span aria-hidden className="h-3 w-3 rounded-full bg-brand" />
            </div>

            <blockquote className="mt-4 text-lg leading-relaxed text-ink sm:text-xl">
              “{quoteText}”
            </blockquote>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              {principal && (
                <div>
                  <p className="text-[15px] font-semibold text-ink">{principal.name}</p>
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                    {principal.title}{principal.rcicNumber ? ` · RCIC #${principal.rcicNumber}` : ""}
                  </p>
                </div>
              )}

              <Link
                href={p("/careers")}
                className="group inline-flex items-center gap-2.5 text-[14px] font-medium text-ink no-underline hover:text-accent"
              >
                <span>Careers</span>
                <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white transition-colors group-hover:bg-dark">
                  <ArrowUpRight />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
