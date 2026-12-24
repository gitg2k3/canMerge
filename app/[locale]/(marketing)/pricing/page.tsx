import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { PricingTiers, type PricingGoalGroup } from "@/components/marketing/PricingTiers";
import { ArrowUpRight } from "@/components/marketing/icons";
import { JsonLd, cad, date } from "@/components/marketing/sections";
import {
  IRCC,
  fromPrice,
  getGoals,
  getGovFees,
  getPackages,
  getPrograms,
  getSettings,
  tierNames,
  type PackageTier,
} from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Fixed professional fees, consultation price and government fees for Canadian immigration applications.",
  alternates: { canonical: "/pricing" },
};

const notIncluded = [
  "Government processing and right-of-permanent-residence fees",
  "Immigration medical exams and biometrics",
  "Police certificates and certified translations",
  "Educational credential assessments (ECA) and language tests",
];

const chipLabels: Record<string, string> = {
  pr: "Permanent Residence",
  study: "Study",
  work: "Work",
  family: "Family",
  citizenship: "Citizenship",
  refusals: "Refusals",
  employers: "Employers",
};

const tierMeta: Record<PackageTier, { displayName: string; ctaLabel: string }> = {
  diy_review: { displayName: "DIY Review", ctaLabel: "Choose DIY Review" },
  guided: { displayName: "Guided", ctaLabel: "Start Guided Filing" },
  full_service: { displayName: "Full Service", ctaLabel: "Book Full Representation" },
};

const tierOrder: PackageTier[] = ["diy_review", "guided", "full_service"];

export default async function PricingPage({ params }: PageProps<"/[locale]/pricing">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  const [settings, goals, programs, packages, fees] = await Promise.all([
    getSettings(),
    getGoals(),
    getPrograms(),
    getPackages(),
    getGovFees(),
  ]);

  const priced = programs.filter((pr) => packages.some((k) => k.program === pr.slug));
  const milestones = packages[0]?.milestones ?? [];
  const milestoneSummary = milestones.length
    ? milestones.map((m) => `${m.percent}% at ${m.label.toLowerCase()}`).join(" · ")
    : null;

  // Build interactive tier groups per goal that has packages, ordered with Permanent Residence first.
  const goalGroups: PricingGoalGroup[] = goals
    .map((g): PricingGoalGroup | null => {
      const goalPrograms = priced.filter((pr) => pr.goal === g.slug);
      const goalPkgs = packages.filter((k) => goalPrograms.some((pr) => pr.slug === k.program));
      if (!goalPkgs.length) return null;
      const featuredSlug = goalPrograms.find((pr) => pr.featured)?.slug ?? goalPrograms[0]?.slug;
      const topicHref = featuredSlug ? p(`/book?topic=${encodeURIComponent(featuredSlug)}`) : p("/book");

      const tiers = tierOrder.map((tier) => {
        const match = goalPkgs.find((k) => k.tier === tier);
        const minPrice = fromPrice(goalPkgs, tier);
        const rawSupport = match?.supportDuration ?? (tier === "diy_review" ? "14 days" : tier === "guided" ? "Until submission" : "Until decision");
        const supportLabel =
          tier === "diy_review" && !rawSupport.toLowerCase().includes("support")
            ? `${rawSupport} support`
            : rawSupport;
        const mLabel = match?.milestones?.length
          ? match.milestones.map((m) => `${m.percent}%`).join(" / ") + " milestones"
          : null;

        return {
          tier,
          name: tierMeta[tier].displayName ?? tierNames[tier],
          priceCad: minPrice,
          supportLabel,
          milestonesLabel: mLabel,
          inclusions: match?.inclusions ?? [],
          ctaLabel: tierMeta[tier].ctaLabel,
          ctaHref: topicHref,
        };
      });

      return {
        slug: g.slug,
        chipLabel: chipLabels[g.slug] ?? g.title,
        title: g.title,
        tiers,
      };
    })
    .filter((g): g is PricingGoalGroup => g !== null);

  const feeQuestions = [
    {
      question: "Do I pay government fees to you?",
      answer: "No. Government fees are paid directly to IRCC or the province.",
    },
    {
      question: "Is the consultation fee credited if I hire you?",
      answer: `Yes—credited in full toward your professional fee if you retain us within ${settings.feeCreditDays} days.`,
    },
    {
      question: "Is your fee refunded if refused?",
      answer:
        "Under CICC rules, fees cannot be contingency-based and pay for the preparation work completed. Exact refund and cancellation terms are set out in your written service agreement.",
    },
    {
      question: `Does ${settings.taxLabel} apply to professional fees?`,
      answer: `Applicable taxes (${settings.taxLabel}) are itemized clearly in your written quote before you sign a retainer agreement.`,
    },
    {
      question: "What if IRCC processing takes longer?",
      answer: "Nothing changes on your bill. Your fixed professional fee stays the same for the scope agreed in your retainer.",
    },
  ];

  const consultIncluded = [
    "Full profile and refusal history review with a licensed RCIC",
    "Written summary of your eligible Canadian pathways",
    `Credited in full toward your retainer within ${settings.feeCreditDays} days`,
  ];

  return (
    <>
      {/* 1. Editorial Hero & 3-Card Value Strip */}
      <section aria-labelledby="pricing-hero-title" className="container-page pt-12 pb-10 sm:pt-16 sm:pb-12">
        <p className="eyebrow">Pricing &amp; fees</p>
        <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
          <h1 id="pricing-hero-title" className="max-w-3xl lg:col-span-7">
            One fixed professional fee, agreed in writing before we start
          </h1>
          <div className="space-y-4 lg:col-span-5 lg:pb-1">
            <p className="text-[17px] leading-relaxed text-ink-muted">
              Government fees are separate and paid directly to IRCC or the province. Your professional fee never changes
              if processing takes longer.
            </p>
            <Link
              href={p("/check")}
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>Start with a 3-minute eligibility check</span>
              <ArrowUpRight />
            </Link>
          </div>
        </div>

        <ul className="mt-10 grid gap-5 border-t border-line pt-8 md:grid-cols-3">
          <li className="rounded-[20px] border border-line/60 bg-muted p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
              01 · Fixed in writing
            </p>
            <p className="mt-2 text-[19px] font-medium tracking-[-0.015em] text-ink">No hourly billing surprises</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
              One written quote before you sign a retainer.
            </p>
          </li>
          <li className="rounded-[20px] border border-line/60 bg-muted p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
              02 · Milestone payments
            </p>
            <p className="mt-2 text-[19px] font-medium tracking-[-0.015em] text-ink">
              {milestoneSummary ?? "Split across clear milestones"}
            </p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
              Split across clear preparation milestones.
            </p>
          </li>
          <li className="rounded-[20px] border border-line/60 bg-muted p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
              03 · {settings.feeCreditDays}-day fee credit
            </p>
            <p className="mt-2 text-[19px] font-medium tracking-[-0.015em] text-ink">Consultation credited in full</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
              Retain us within {settings.feeCreditDays} days and your {cad(settings.consultPrice)} consult applies.
            </p>
          </li>
        </ul>
      </section>

      {/* 2. Ways to Work With Us — Interactive Service Tiers Panel */}
      <section aria-labelledby="packages-title" className="container-inset panel mt-4 py-14 sm:mt-6 sm:py-16">
        <div className="container-page">
          <PricingTiers groups={goalGroups} defaultSlug="pr" />
        </div>
      </section>

      {/* 3. Strategy Consultation Band */}
      <section aria-labelledby="consult-title" className="container-inset band-deep mt-5 py-14 sm:mt-6 sm:py-16">
        <div className="container-page grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="eyebrow">Strategy consultation</p>
            <h2 id="consult-title" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-white">
              <span className="text-4xl font-medium tracking-[-0.03em] sm:text-5xl">
                {cad(settings.consultPrice)} CAD
              </span>
              <span className="text-lg font-normal text-white/80">
                + {settings.taxLabel} · {settings.consultLength} minutes
              </span>
            </h2>
            <p className="measure text-[17px] leading-relaxed text-white/85">
              Speak directly with a licensed RCIC by video or in our Brampton office. Leave with a written pathway plan
              and one fixed quote.
            </p>
            <div className="pt-1">
              <Link href={p("/book")} className="btn bg-white text-dark hover:bg-rose-soft">
                <span>Book a consultation</span>
                <ArrowUpRight />
              </Link>
            </div>
          </div>

          <div className="rounded-[20px] border border-white/15 bg-white/[0.08] p-7 sm:p-8 lg:col-span-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
              Included in your session
            </p>
            <ul className="mt-5 space-y-4 text-[16px] text-white">
              {consultIncluded.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check size={18} strokeWidth={2.2} aria-hidden className="mt-0.5 shrink-0 text-rose-soft" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Program Packages & Government Fees Table */}
      <section aria-labelledby="gov-title" className="container-page mt-16 sm:mt-20">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Transparency</p>
            <h2 id="gov-title" className="mt-4">
              Program Packages &amp; Government Fees
            </h2>
          </div>
          <p className="text-[14px] text-ink-muted">Government fees are paid directly to IRCC or Ontario.</p>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Program packages and government fees, scrolls sideways"
          className="mt-8 overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-bg"
        >
          <table className="w-full min-w-[42rem] border-collapse text-left">
            <caption className="sr-only">
              Fixed professional fees by program and tier in CAD, alongside official government fee links
            </caption>
            <thead className="bg-dark text-white">
              <tr>
                <th scope="col" className="px-6 py-4 text-[13px] font-semibold">
                  Program
                </th>
                {tierOrder.map((t) => (
                  <th key={t} scope="col" className="px-5 py-4 text-[13px] font-semibold">
                    {tierMeta[t].displayName}
                  </th>
                ))}
                <th scope="col" className="px-6 py-4 text-[13px] font-semibold">
                  Government Fee
                </th>
              </tr>
            </thead>
            <tbody>
              {priced.map((prog, idx) => {
                const fee = fees.find((f) => prog.govFeeRefs.includes(f.id));
                const isOinp = prog.slug === "ontario-pnp";
                return (
                  <tr
                    key={prog.slug}
                    className={`border-t border-line ${idx % 2 === 1 ? "bg-muted" : "bg-bg"}`}
                  >
                    <th scope="row" className="px-6 py-4 text-[15px] font-medium text-ink">
                      <Link href={p(`/${prog.goal}/${prog.slug}`)} className="text-ink no-underline hover:text-accent hover:underline">
                        {prog.title}
                      </Link>
                    </th>
                    {tierOrder.map((t) => {
                      const pkg = packages.find((k) => k.program === prog.slug && k.tier === t);
                      return (
                        <td
                          key={t}
                          className={`px-5 py-4 font-mono text-[14px] tabular-nums text-ink ${
                            t === "guided" ? "font-medium" : ""
                          }`}
                        >
                          {pkg ? cad(pkg.priceCad) : "—"}
                        </td>
                      );
                    })}
                    <td className="px-6 py-4 text-[14px]">
                      {fee?.amountCad != null ? (
                        <span className="tabular-nums text-ink">
                          {cad(fee.amountCad)}
                          {fee.lastChecked && (
                            <span className="ml-2 text-xs text-ink-muted">({date(fee.lastChecked)})</span>
                          )}
                        </span>
                      ) : (
                        <a
                          href={fee?.sourceUrl ?? IRCC.fees}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                        >
                          <span>{isOinp ? "See IRCC / OINP list" : "See IRCC fee list"}</span>
                          <ArrowUpRight />
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="border-t border-line bg-bg px-6 py-3.5 text-[12px] text-ink-muted">
            {settings.isPlaceholder ? "Placeholder package pricing shown " : "Professional fees shown "}
            before applicable tax ({settings.taxLabel}). Government fee links point directly to official IRCC and
            provincial sources and are never marked up.
          </p>
        </div>
      </section>

      {/* 5. Not Included + Payment Milestones + Fee Questions */}
      <section aria-label="Exclusions, payment plans and fee questions" className="container-page mt-14 sm:mt-16">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="flex flex-col gap-6">
            <div className="rounded-[var(--radius-lg)] border border-line/60 bg-muted p-7 sm:p-9">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-accent">
                Separate third-party costs
              </p>
              <h2 className="mt-3 text-[28px] font-medium tracking-[-0.02em] text-ink">
                Not Included in Our Fees
              </h2>
              <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-ink-muted">
                {notIncluded.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span aria-hidden className="mt-0.5 font-semibold text-ink-muted">
                      •
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {milestones.length > 0 && (
              <div className="rounded-[var(--radius-lg)] border border-line/60 bg-muted p-7 sm:p-8">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-accent">
                  Payment plans &amp; milestones
                </p>
                <h2 className="mt-3 text-[23px] font-medium tracking-[-0.015em] text-ink">
                  Paid in clear milestones
                </h2>
                <div className="mt-5 flex h-2 w-full gap-1 overflow-hidden rounded-full" aria-hidden>
                  {milestones.map((m, idx) => (
                    <span
                      key={m.label}
                      style={{ flexGrow: m.percent }}
                      className={`h-full rounded-full ${idx === 0 ? "bg-accent" : "bg-dark"}`}
                    />
                  ))}
                </div>
                <ol className={`mt-5 grid gap-4 ${milestones.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {milestones.map((m, idx) => (
                    <li
                      key={m.label}
                      className="rounded-[14px] border border-line bg-bg p-4"
                    >
                      <p
                        className={`font-mono text-lg font-semibold tabular-nums ${
                          idx === 0 ? "text-accent" : "text-ink"
                        }`}
                      >
                        {m.percent}%
                      </p>
                      <p className="mt-1 text-[14px] font-medium text-ink">{m.label}</p>
                      <p className="mt-0.5 text-[12px] text-ink-muted">
                        {idx === 0 ? "Starts strategy and document checklist" : "Agreed before final submission"}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="rounded-[var(--radius-lg)] border border-line bg-bg p-7 sm:p-9">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
              Fee questions
            </p>
            <h2 className="sr-only">Frequently asked fee questions</h2>
            <dl className="mt-5 divide-y divide-line">
              {feeQuestions.map((faq) => (
                <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                  <dt className="text-[16px] font-semibold text-ink">{faq.question}</dt>
                  <dd className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: feeQuestions.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }}
        />
      </section>

      {/* 6. Closing Assurance Banner */}
      <section aria-labelledby="why-us-title" className="container-inset panel mt-16 py-14 sm:mt-20 sm:py-16">
        <div className="container-page flex flex-col items-center text-center">
          <p className="eyebrow bg-bg">Why us?</p>
          <h2
            id="why-us-title"
            className="mt-5 max-w-3xl text-3xl font-normal leading-tight tracking-[-0.025em] sm:text-[44px] sm:leading-[52px]"
          >
            You&apos;ll Know What <span className="font-medium text-accent">You&apos;re Getting</span> — Written Fixed
            Fees. No Gimmicks.
          </h2>
          <p className="measure mt-4 text-ink-muted">
            Government fees are paid directly to IRCC or the province. Our professional fees are quoted upfront in
            writing.
          </p>
          <Link href={p("/book")} className="group mt-7 inline-flex items-center gap-1.5 rounded-full no-underline">
            <span className="btn btn-primary">Schedule a call</span>
            <span
              aria-hidden
              className="btn-arrow border-transparent bg-accent text-white group-hover:bg-accent-hover"
            >
              <ArrowUpRight />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
