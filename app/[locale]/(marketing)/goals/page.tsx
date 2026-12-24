import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { ArrowUpRight } from "@/components/marketing/icons";
import { cad } from "@/components/marketing/sections";
import { goalImages } from "@/lib/data/fixtures/stockImages";
import { fromPrice, getConsentedStories, getGoals, getPackages, getPrograms, getSettings } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Canadian immigration goals",
  description: "Explore all seven Canadian immigration goal hubs, planning stages, and licensed RCIC representation.",
  alternates: { canonical: "/goals" },
};

export default async function GoalsPage({ params }: PageProps<"/[locale]/goals">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  const [goals, programs, packages, settings, stories] = await Promise.all([
    getGoals(),
    getPrograms(),
    getPackages(),
    getSettings(),
    getConsentedStories(1),
  ]);

  const yearsOperating = Math.max(1, new Date().getFullYear() - settings.foundedYear);
  const diyFrom = fromPrice(packages, "diy_review");
  const featuredStory = stories[0];
  const featuredOutcome =
    featuredStory?.outcomeLine && !featuredStory.outcomeLine.includes("TODO(")
      ? featuredStory.outcomeLine
      : "Structured Express Entry & OINP Representation";

  const stages = [
    {
      title: "01 · Planning & Check",
      tag: "Free tools",
      dark: false,
      items: [
        "3-minute eligibility assessment",
        "CRS score & draw comparison",
        "Settlement proof-of-funds check",
        "Citizenship physical presence days",
        "IRCC fee & timeline lookup",
      ],
    },
    {
      title: "02 · Guided Filing",
      tag: diyFrom !== null ? `From ${cad(diyFrom)}` : "Fixed fee",
      dark: false,
      items: [
        "Tailored personal document checklist",
        "Application form review & fixes",
        "Study permit & PGWP strategy",
        "RCIC review before you submit",
        "Written fixed fee agreement",
      ],
    },
    {
      title: "03 · Full Representation",
      tag: "RCIC-led",
      dark: true,
      items: [
        "Licensed RCIC acts as representative",
        "Express Entry, OINP & Sponsorship",
        "Employer LMIA & compliance support",
        "GCMS notes & refusal reapplications",
        "IRCC letter handling until decision",
      ],
    },
  ];

  return (
    <>
      {/* 1. Paper-framed Editorial Hero & 4-Stat Strip */}
      <section aria-labelledby="goals-hero-title" className="container-page pt-12 pb-6 sm:pt-20">
        <p className="eyebrow">What we do</p>
        <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
          <h1 id="goals-hero-title" className="lg:col-span-7">
            Empowering Applicants with Strategic Guidance and Hands-On Support
          </h1>
          <p className="text-[17px] leading-relaxed text-ink-muted lg:col-span-5">
            We guide students, skilled workers, families, and Canadian employers from initial eligibility check to
            permanent residence and citizenship—with transparent fixed fees and named CICC-licensed consultants.
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-7 border-t border-line pt-8 md:grid-cols-4">
          <div>
            <dt className="text-sm text-ink-muted">Canadian immigration goal hubs</dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-ink">{goals.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">Mapped IRCC &amp; provincial programs</dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-accent">{programs.length}+</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">
              {settings.consultLength}-min RCIC consult · {settings.feeCreditDays}-day credit
            </dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-ink">{cad(settings.consultPrice)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">Serving clients from Brampton, ON</dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-ink">{yearsOperating}+ yrs</dd>
          </div>
        </dl>
      </section>

      {/* 2. 3-Stage Support Panel */}
      <section aria-labelledby="stages-title" className="container-inset panel mt-12 py-14 sm:mt-16 sm:py-16">
        <div className="container-page space-y-9">
          <div className="max-w-2xl">
            <p className="eyebrow bg-bg">Why choose us</p>
            <h2 id="stages-title" className="mt-4">
              Tailored Guidance for Every Stage of Your Move
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {stages.map((stage) => (
              <article
                key={stage.title}
                className={`flex flex-col gap-5 rounded-[var(--radius-lg)] p-7 ${
                  stage.dark ? "bg-dark text-white" : "border border-line bg-bg text-ink"
                }`}
              >
                <div
                  className={`flex items-center justify-between gap-3 border-b pb-4 ${
                    stage.dark ? "border-white/15" : "border-line"
                  }`}
                >
                  <h3 className={`text-xl font-medium ${stage.dark ? "text-white" : "text-ink"}`}>{stage.title}</h3>
                  <span
                    className={`font-mono text-[11px] font-semibold uppercase tracking-[0.06em] ${
                      stage.dark ? "text-rose-soft" : "text-accent"
                    }`}
                  >
                    {stage.tag}
                  </span>
                </div>
                <ul className="space-y-3 text-[15px]">
                  {stage.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        size={17}
                        strokeWidth={2.2}
                        aria-hidden
                        className={`mt-0.5 shrink-0 ${stage.dark ? "text-rose-soft" : "text-accent"}`}
                      />
                      <span className={stage.dark ? "text-white/90" : "text-ink"}>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Full 8-Card (4x2) Goals Directory */}
      <section aria-labelledby="goals-directory-title" className="container-page mt-16 sm:mt-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Canadian goals</p>
          <h2 id="goals-directory-title" className="mt-4">
            We Offer a Full Range of Pathways to Meet Your Needs
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {goals.map((g, idx) => {
            const count = programs.filter((pr) => pr.goal === g.slug).length;
            return (
              <article
                key={g.slug}
                className="group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] bg-muted transition-colors hover:bg-muted/80"
              >
                <div className="relative h-44 overflow-hidden bg-dark">
                  <Image
                    src={goalImages[g.slug].src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 22vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden
                    className="absolute top-3.5 left-3.5 flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-semibold bg-accent text-white"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[19px] font-medium leading-snug text-ink">
                        <Link
                          href={p(`/${g.slug}`)}
                          className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent"
                        >
                          {g.title}
                        </Link>
                      </h3>
                      <span
                        aria-hidden
                        className="mt-0.5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        <ArrowUpRight />
                      </span>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-[20px] text-ink-muted">{g.whoFor}</p>
                  </div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                    {count} programs
                  </p>
                </div>
              </article>
            );
          })}

          {/* 8th Featured Crimson Check Card */}
          <article className="group relative flex flex-col justify-between rounded-[var(--radius-lg)] bg-accent p-6 text-white">
            <div>
              <span className="inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                Not sure?
              </span>
              <h3 className="mt-5 text-[22px] font-medium leading-snug text-white">
                <Link href={p("/check")} className="text-white no-underline after:absolute after:inset-0">
                  Take our 3-minute eligibility check
                </Link>
              </h3>
              <p className="mt-2 text-[14px] leading-[20px] text-white/88">
                Compare likely pathways and estimate your CRS score before booking.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-white/25 pt-4">
              <span className="text-sm font-semibold text-white">Check my eligibility</span>
              <span
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-full bg-bg text-accent transition-transform group-hover:scale-105"
              >
                <ArrowUpRight />
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* 4. Combined Strategy & Success Story Split */}
      <section aria-label="Strategy and client outcome" className="container-inset mt-16 sm:mt-20">
        <div className="grid overflow-hidden rounded-[var(--radius-xl)] lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-7 bg-dark p-8 text-white sm:p-12 lg:col-span-7">
            <div>
              <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
                Combined strategy
              </span>
              <h2 className="mt-4 text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl">
                Clear Planning &amp; Licensed Oversight Lead to Stronger Applications
              </h2>
              <p className="measure mt-3 text-white/80">
                Pairing our free CRS &amp; pathway tools with a named RCIC case review ensures every document matches
                current IRCC criteria before submission.
              </p>
            </div>
            <div>
              <Link href={p("/pr/express-entry")} className="btn bg-bg text-ink hover:bg-rose-soft">
                <span>Explore Express Entry</span>
                <ArrowUpRight />
              </Link>
            </div>
          </div>

          <div className="band-deep flex flex-col justify-between gap-6 rounded-none p-8 text-white sm:p-12 lg:col-span-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-rose-soft">
                Success story
              </span>
              <h3 className="mt-3 text-2xl font-medium leading-snug text-white">{featuredOutcome}</h3>
            </div>
            <div>
              <p className="text-4xl font-medium tracking-[-0.03em] text-rose-soft sm:text-[44px]">3 Steps</p>
              <p className="mt-1 text-sm text-white/82">
                From free eligibility check and fixed quote to IRCC decision.
              </p>
            </div>
            <div>
              <Link
                href={featuredStory ? p(`/stories/${featuredStory.slug}`) : p("/stories")}
                className="btn border border-white/30 bg-white/10 text-white hover:border-white hover:bg-white hover:text-dark"
              >
                <span>Read full story</span>
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Us Transparent Banner */}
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
            <span aria-hidden className="btn-arrow border-transparent bg-accent text-white group-hover:bg-accent-hover">
              <ArrowUpRight />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
