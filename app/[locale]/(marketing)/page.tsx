import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroGoalRoute, type RouteInfo } from "@/components/marketing/HeroGoalRoute";
import { ScriptCycler } from "@/components/marketing/ScriptCycler";
import { StorySpotlight } from "@/components/marketing/StorySpotlight";
import { cad, date, StoriesNote } from "@/components/marketing/sections";
import {
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Compass,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { ArrowUpRight } from "@/components/marketing/icons";
import { stockImages } from "@/lib/data/fixtures/stockImages";
import {
  IRCC,
  fromPrice,
  getConsentedStories,
  getConsultants,
  getDraws,
  getGoals,
  getGovFees,
  getGuides,
  getHome,
  getPackages,
  getPrograms,
  getSettings,
  getUpdates,
} from "@/lib/data";
import { getDictionary, hasLocale, localePath } from "@/lib/i18n";

const pickerLabels: Record<string, string> = {
  study: "Study",
  work: "Work",
  pr: "PR",
  family: "Family",
  citizenship: "Citizenship",
  refusals: "Fix a refusal",
};

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  const [t, home, settings, goals, programs, govFees, packages, consultants, stories, draws, updates, guides] =
    await Promise.all([
      getDictionary(locale),
      getHome(),
      getSettings(),
      getGoals(),
      getPrograms(),
      getGovFees(),
      getPackages(),
      getConsultants(),
      getConsentedStories(3),
      getDraws(),
      getUpdates(),
      getGuides(),
    ]);

  const routes: RouteInfo[] = goals
    .filter((g) => g.slug in pickerLabels)
    .flatMap((g) => {
      const pr = programs.find((x) => x.goal === g.slug && x.featured);
      if (!pr) return [];
      const fee = govFees.find((f) => f.id === pr.govFeeRefs[0]);
      return [
        {
          goal: g.slug,
          goalLabel: pickerLabels[g.slug],
          programTitle: pr.title,
          programHref: p(`/${g.slug}/${pr.slug}`),
          permanent: pr.permanent,
          govFee: fee?.amountCad != null ? cad(fee.amountCad) : null,
          feeSourceUrl: fee?.sourceUrl ?? IRCC.fees,
          processingNote: pr.processingNote,
          processingUrl: IRCC.processingTimes,
          nextStep: pr.nextStep,
        },
      ];
    });

  const rcicCount = consultants.filter((c) => c.isLicensed).length;
  const yearsOperating = Math.max(1, new Date().getFullYear() - settings.foundedYear);
  const latestEeDraw = draws.find((d) => d.program === "EE");
  const diyFrom = fromPrice(packages, "diy_review");
  const guidedFrom = fromPrice(packages, "guided");

  const pathwayCards = [
    {
      title: "Permanent Residence",
      body: "Express Entry, Ontario PNP & Atlantic pathways.",
      href: p("/pr"),
      price: guidedFrom !== null ? `From ${cad(guidedFrom)} CAD` : "Fixed written fee",
      image: stockImages.hero.src,
      tone: "photo" as const,
      icon: <Award size={18} strokeWidth={1.9} className="text-white" aria-hidden />,
    },
    {
      title: "Study & PGWP",
      body: "Study permits, extensions & post-graduation work.",
      href: p("/study"),
      price: diyFrom !== null ? `From ${cad(diyFrom)} CAD` : "Fixed written fee",
      image: stockImages.office.src,
      tone: "photo" as const,
      icon: <GraduationCap size={18} strokeWidth={1.9} className="text-white" aria-hidden />,
    },
    {
      title: "Work Permits & LMIA",
      body: "Employer LMIAs, spousal open & bridging permits.",
      href: p("/work"),
      price: guidedFrom !== null ? `From ${cad(guidedFrom)} CAD` : "Fixed written fee",
      image: stockImages.passport.src,
      tone: "photo" as const,
      icon: <Briefcase size={18} strokeWidth={1.9} className="text-white" aria-hidden />,
    },
    {
      title: "Family & Refusals",
      body: "Spousal sponsorship, super visa & GCMS refusal reviews.",
      href: p("/family"),
      price: diyFrom !== null ? `From ${cad(diyFrom)} CAD` : "Fixed written fee",
      image: null,
      tone: "crimson" as const,
      icon: <HeartHandshake size={18} strokeWidth={1.9} className="text-accent" aria-hidden />,
    },
  ];

  const pillars = [
    {
      title: "Deep expertise",
      body: "Licensed RCIC counsel across Express Entry, provincial nominees, work, study, and refusals.",
      icon: <Sparkles size={20} strokeWidth={1.8} className="text-accent" aria-hidden />,
    },
    {
      title: "Collaborative approach",
      body: "One dedicated consultant and tailored document checklist built specifically around your case.",
      icon: <Users size={20} strokeWidth={1.8} className="text-accent" aria-hidden />,
    },
    {
      title: "Philosophy of evidence",
      body: "Every pathway check and CRS estimate is grounded in verified IRCC rules and recent draw rounds.",
      icon: <BarChart3 size={20} strokeWidth={1.8} className="text-accent" aria-hidden />,
    },
    {
      title: "Transparent fixed fees",
      body: "Fixed written professional quotes in CAD before you begin, with clear milestone billing.",
      icon: <ShieldCheck size={20} strokeWidth={1.8} className="text-accent" aria-hidden />,
    },
  ];

  const insightItems = [
    ...guides.slice(0, 2).map((g, i) => ({
      tag: g.goal === "pr" ? "Express Entry" : g.goal === "citizenship" ? "Citizenship" : g.goal.toUpperCase(),
      meta: `${g.readTime} min read`,
      title: g.title,
      href: p(`/guides/${g.slug}`),
      image: i === 0 ? stockImages.hero.src : stockImages.office.src,
    })),
    ...(guides.length < 2 && updates[0]
      ? [
          {
            tag: "Policy update",
            meta: date(updates[0].date),
            title: updates[0].title,
            href: p(`/updates/${updates[0].slug}`),
            image: stockImages.office.src,
          },
        ]
      : []),
  ].slice(0, 2);

  const primaryRcic = settings.primaryRcicNumber ?? "R531343";

  return (
    <>
      {/* 1. Paper-framed Hero + interactive Goal Picker & Route Card */}
      <HeroGoalRoute
        heading={
          <h1 id="hero-title" className="max-w-3xl font-medium leading-[1.06] tracking-[-0.03em]">
            {home.hero.title} <ScriptCycler words={home.hero.scriptWords} className="text-rose-soft" />
            <span aria-hidden className="ml-4 hidden h-[2px] w-20 bg-brand align-middle md:inline-block lg:w-28" />
          </h1>
        }
        subtitle={home.hero.subtitle}
        image={stockImages.hero}
        routes={routes}
        checkHref={p("/check")}
        bookHref={p("/book")}
        labels={{
          pick: "What's your goal?",
          check: t.cta.check,
          orBook: t.cta.orBook,
          routeTitle: "Your likely route",
          routeEmpty: "Pick a goal above to see the likely program, government fee, processing time and next step.",
        }}
      />

      {/* 2. 3-Column Bento Feature Strip (Who We Are · CICC Crimson Cutout · Free Tools) */}
      <section aria-label="Highlights" className="container-inset mt-12 sm:mt-16">
        <div className="container-page grid gap-5 lg:grid-cols-3">
          {/* Card 1: Who We Are */}
          <article className="group relative flex min-h-[450px] flex-col justify-between gap-5 rounded-[var(--radius-lg)] bg-muted p-7">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow bg-bg">Who we are</span>
                <span aria-hidden className="btn-arrow h-10 w-10 bg-bg group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight />
                </span>
              </div>
              <h2 className="mt-5 text-[22px] font-medium leading-[28px] tracking-[-0.015em] text-ink">
                <Link href={p("/about")} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">
                  Licensed Canadian Immigration Consultants in Brampton
                </Link>
              </h2>
            </div>
            <div className="relative h-56 w-full overflow-hidden rounded-[18px] bg-dark">
              <Image
                src={stockImages.office.src}
                alt={stockImages.office.alt}
                fill
                sizes="(min-width: 1024px) 30vw, 100vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
          </article>

          {/* Card 2: Signature CanMerge Crimson Cutout Card */}
          <article className="group relative isolate flex min-h-[450px] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] bg-accent p-7 text-white">
            <Image
              src={stockImages.passport.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 30vw, 100vw"
              className="-z-20 object-cover object-top"
            />
            {/* Geometric CanMerge crimson cutout overlay matching Paper design */}
            <svg
              aria-hidden
              viewBox="0 0 413 470"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
              fill="none"
            >
              <path d="M0 0H120L52 140L155 180L64 285H413V470H0V0Z" fill="#c8161d" />
              <path d="M275 0H413V215L335 160L375 75L275 0Z" fill="#ea262b" fillOpacity="0.92" />
              <path d="M0 270L413 215V470H0V270Z" fill="#c8161d" />
            </svg>

            <div className="relative z-10 flex flex-col gap-3.5">
              <span className="inline-flex self-start rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                Regulation · CICC
              </span>
              <div className="flex items-end justify-between gap-4">
                <h2 className="text-[22px] font-medium leading-[28px] tracking-[-0.015em] text-white">
                  <Link href={p("/team")} className="text-white no-underline after:absolute after:inset-0">
                    CICC Licensed Consultants Only · RCIC #{primaryRcic}
                  </Link>
                </h2>
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bg text-accent transition-transform group-hover:scale-105"
                >
                  <ArrowUpRight />
                </span>
              </div>
            </div>
          </article>

          {/* Card 3: Free Tools & Latest Draw */}
          <article className="group relative flex min-h-[450px] flex-col justify-between gap-5 rounded-[var(--radius-lg)] bg-muted p-7">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow bg-bg">Free tools</span>
                <span aria-hidden className="btn-arrow h-10 w-10 bg-bg group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight />
                </span>
              </div>
              <h2 className="mt-5 text-[22px] font-medium leading-[28px] tracking-[-0.015em] text-ink">
                <Link href={p("/tools/draw-checker")} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">
                  CRS Score Calculator &amp; Draw Checker
                </Link>
              </h2>
            </div>

            <div className="flex h-56 flex-col justify-between rounded-[18px] bg-[linear-gradient(155deg,#1d1d1f_0%,#6e0f14_100%)] p-5 text-white">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.06em]">
                <span className="font-semibold text-rose-soft">
                  EXPRESS ENTRY · {latestEeDraw ? latestEeDraw.category.slice(0, 14).toUpperCase() : "CEC"}
                </span>
                <span className="text-white/75">{latestEeDraw ? date(latestEeDraw.date) : "LATEST ROUND"}</span>
              </div>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[40px] font-medium leading-none tracking-[-0.03em] tabular-nums text-white">
                    {latestEeDraw?.crsCutoff ?? 518}
                  </p>
                  <p className="mt-1.5 text-[13px] text-white/80">CRS Score Cut-off</p>
                </div>
                <div className="text-right">
                  <p className="text-[22px] font-medium leading-none tabular-nums text-rose-soft">
                    {latestEeDraw ? latestEeDraw.itas.toLocaleString("en-CA") : "4,000"}
                  </p>
                  <p className="mt-1.5 text-[13px] text-white/80">Invitations Issued</p>
                </div>
              </div>
              <div aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                <div className="h-full w-3/4 rounded-full bg-brand" />
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 3. Services & Pathways Warm-Stone Panel */}
      <section aria-labelledby="pathways-title" className="container-inset panel mt-16 py-14 sm:mt-20 sm:py-16">
        <div className="container-page flex flex-col items-center gap-10">
          <div className="max-w-2xl text-center">
            <p className="eyebrow bg-bg">Services &amp; pathways</p>
            <h2 id="pathways-title" className="mt-4">
              We Guide Every Step to Your Canadian Future
            </h2>
          </div>

          <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pathwayCards.map((card) => (
              <article
                key={card.title}
                className="group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-bg transition-colors hover:border-accent"
              >
                <div className="relative h-52 overflow-hidden bg-dark">
                  {card.tone === "photo" && card.image ? (
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 22vw, 50vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(145deg,#6e0f14_0%,#c8161d_100%)]">
                      <span className="text-2xl font-medium tracking-tight text-white/25">RCIC · CICC</span>
                    </div>
                  )}
                  <span
                    aria-hidden
                    className={`absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full ${
                      card.tone === "crimson" ? "bg-bg" : "bg-accent"
                    }`}
                  >
                    {card.icon}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <h3 className="text-[19px] font-medium leading-snug text-ink">
                      <Link href={card.href} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">
                        {card.title}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[20px] text-ink-muted">{card.body}</p>
                  </div>
                  <p className="font-mono text-[12px] font-semibold text-accent">{card.price}</p>
                </div>
              </article>
            ))}
          </div>

          <Link href={p("/pricing")} className="group inline-flex items-center gap-1.5 rounded-full no-underline">
            <span className="btn btn-primary">View all pathways</span>
            <span aria-hidden className="btn-arrow border-transparent bg-accent text-white group-hover:bg-accent-hover">
              <ArrowUpRight />
            </span>
          </Link>
        </div>
      </section>

      {/* 4. Our Philosophy, 4 Pillars, 4 Stat Counters & Appointment Banner */}
      <section aria-labelledby="philosophy-title" className="container-page mt-16 space-y-10 sm:mt-24">
        <div className="max-w-3xl">
          <p className="eyebrow">Our philosophy</p>
          <h2 id="philosophy-title" className="mt-4">
            Strategic Guidance That Shapes Your Canadian{" "}
            <span className="inline-flex items-center gap-4">
              <span>Trajectory</span>
              <span aria-hidden className="hidden h-[2px] w-24 bg-brand sm:inline-block" />
            </span>
          </h2>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="flex flex-col gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius)] bg-muted">
                {pillar.icon}
              </div>
              <h3 className="text-lg font-medium text-ink">{pillar.title}</h3>
              <p className="text-[14px] leading-[22px] text-ink-muted">{pillar.body}</p>
            </div>
          ))}
        </div>

        <dl className="grid grid-cols-2 gap-7 border-t border-line pt-8 md:grid-cols-4">
          <div>
            <dt className="text-sm text-ink-muted">Years serving clients since {settings.foundedYear}</dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-ink">{yearsOperating}+</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">
              {settings.consultLength}-min consult · {settings.feeCreditDays}-day fee credit
            </dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-accent">{cad(settings.consultPrice)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">Licensed RCICs &amp; pathway hubs</dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-ink">
              {rcicCount} · {goals.length}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-ink-muted">Written fixed fees before filing</dt>
            <dd className="mt-1 text-4xl font-medium tracking-[-0.03em] text-ink">Fixed</dd>
          </div>
        </dl>

        <div className="relative isolate flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[var(--radius-lg)] bg-[linear-gradient(120deg,#1d1d1f_0%,#6e0f14_100%)] p-8 text-white sm:flex-row sm:items-center sm:p-12">
          <svg
            aria-hidden
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -right-6 -bottom-10 -z-10 h-52 w-52 text-brand opacity-25"
            fill="none"
            stroke="currentColor"
            strokeWidth={16}
            strokeLinecap="round"
          >
            <path d="M60 12v96M18.4 36l83.2 48M101.6 36 18.4 84" />
          </svg>
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-rose-soft">
              Regulated representation · RCIC #{primaryRcic}
            </p>
            <h3 className="mt-2 text-2xl font-normal tracking-[-0.02em] text-white sm:text-[32px] sm:leading-[38px]">
              Helping Applicants Move Forward With Purpose
            </h3>
          </div>
          <Link href={p("/book")} className="group inline-flex shrink-0 items-center gap-1.5 rounded-full no-underline">
            <span className="btn bg-bg px-6 text-ink group-hover:bg-rose-soft">Set an appointment</span>
            <span aria-hidden className="btn-arrow border-transparent bg-accent text-white group-hover:bg-white group-hover:text-dark">
              <ArrowUpRight />
            </span>
          </Link>
        </div>
      </section>

      {/* 5. Pathways / Goals Split */}
      <section aria-labelledby="goals-title" className="container-page mt-16 sm:mt-24">
        <div className="max-w-3xl">
          <p className="eyebrow">Pathways</p>
          <h2 id="goals-title" className="mt-4">
            Our Experience Spans Every Canadian Goal and Challenge
          </h2>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="relative min-h-[380px] overflow-hidden rounded-[var(--radius-lg)] bg-dark lg:col-span-5 lg:min-h-[420px]">
            <Image src={stockImages.passport.src} alt={stockImages.passport.alt} fill sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(29,29,31,0.08)_0%,rgba(29,29,31,0.88)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 p-7 text-white">
              <span className="eyebrow border-white/30 bg-white/10 text-white">{goals.length} goal hubs</span>
              <p className="mt-3 text-xl font-medium leading-snug">
                Every route mapped to current IRCC rules and processing updates.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="grid gap-4 border-b border-line pb-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-accent">
                  <Compass size={18} strokeWidth={1.8} />
                </span>
                <span className="font-medium text-ink">Express Entry &amp; OINP</span>
              </div>
              <div className="flex items-center gap-3">
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-accent">
                  <CheckCircle2 size={18} strokeWidth={1.8} />
                </span>
                <span className="font-medium text-ink">Study, Work &amp; Sponsorship</span>
              </div>
            </div>

            <ul className="flex flex-wrap gap-2.5">
              {goals.map((g) => {
                const featured = g.slug === "pr";
                return (
                  <li key={g.slug}>
                    <Link
                      href={p(`/${g.slug}`)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4.5 py-2 text-[14px] font-medium no-underline transition-colors ${
                        featured
                          ? "bg-dark text-white hover:bg-accent"
                          : "border border-line bg-muted text-ink hover:border-ink hover:bg-bg"
                      }`}
                    >
                      <span>{g.title}</span>
                      <span aria-hidden className={featured ? "text-rose-soft" : "text-accent"}>
                        <ArrowUpRight />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div>
              <Link href={p("/check")} className="group inline-flex items-center gap-1.5 rounded-full no-underline">
                <span className="btn btn-primary">Discover more</span>
                <span aria-hidden className="btn-arrow border-transparent bg-accent text-white group-hover:bg-accent-hover">
                  <ArrowUpRight />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Consented Client Stories Spotlight (C3) */}
      {stories.length > 0 && (
        <section aria-labelledby="stories-title" className="container-inset panel mt-16 py-12 sm:mt-24 sm:py-16">
          <div className="container-page">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow bg-bg">Success stories</p>
                <h2 id="stories-title" className="mt-4">
                  Client experiences
                </h2>
              </div>
              <Link href={p("/stories")} className="btn btn-secondary">
                <span>All stories</span>
                <ArrowUpRight />
              </Link>
            </div>
            <StorySpotlight
              items={stories.map((s) => ({
                story: s,
                programTitle: programs.find((pr) => pr.slug === s.program)?.title ?? s.program,
                href: p(`/stories/${s.slug}`),
              }))}
              storiesHref={p("/stories")}
            />
            <StoriesNote />
          </div>
        </section>
      )}

      {/* 7. Our Latest Insights (Guides & Policy Updates) */}
      <section aria-labelledby="insights-title" className="container-page mt-16 sm:mt-24">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <p className="eyebrow self-start">Insights</p>
            <h2 id="insights-title">Our Latest Insights</h2>
            <p className="text-ink-muted">
              Plain-language guides, official IRCC draw breakdowns, and policy updates for applicants planning their move.
            </p>
            <div className="mt-2">
              <Link href={p("/updates")} className="group inline-flex items-center gap-1.5 rounded-full no-underline">
                <span className="btn btn-primary">More insights</span>
                <span aria-hidden className="btn-arrow border-transparent bg-accent text-white group-hover:bg-accent-hover">
                  <ArrowUpRight />
                </span>
              </Link>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {insightItems.map((item) => (
              <article
                key={item.href}
                className="group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] bg-muted transition-colors hover:bg-muted/80"
              >
                <div className="relative h-56 overflow-hidden bg-dark">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="eyebrow bg-bg">{item.tag}</span>
                    <span className="font-mono text-xs text-ink-muted">{item.meta}</span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <h3 className="text-[21px] font-medium leading-[27px] text-ink">
                      <Link href={item.href} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">
                        {item.title}
                      </Link>
                    </h3>
                    <span aria-hidden className="btn-arrow h-10 w-10 bg-bg group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                      <ArrowUpRight />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Verified Resources & Free Tools Strip */}
      <section aria-label="Verified resources and tools" className="container-page mt-16 sm:mt-20">
        <div className="flex items-center gap-5">
          <div aria-hidden className="h-px flex-1 bg-line" />
          <p className="text-center text-[13px] font-medium tracking-[0.04em] text-ink-muted">
            Empowering Our Clients With Verified Resources
          </p>
          <div aria-hidden className="h-px flex-1 bg-line" />
        </div>
        <ul className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-2">
          <li>
            <a href={IRCC.ciccRegister} target="_blank" rel="noopener noreferrer" className="font-mono text-sm font-semibold tracking-[0.06em] text-ink no-underline hover:text-accent">
              CICC · RCIC #{primaryRcic}
            </a>
          </li>
          <li>
            <a href={IRCC.home} target="_blank" rel="noopener noreferrer" className="text-[15px] font-semibold text-ink-muted no-underline hover:text-accent">
              IRCC Official Portal
            </a>
          </li>
          <li>
            <a href={IRCC.eeRounds} target="_blank" rel="noopener noreferrer" className="text-[15px] font-semibold text-ink-muted no-underline hover:text-accent">
              Express Entry Rounds
            </a>
          </li>
          <li>
            <a href={IRCC.oinp} target="_blank" rel="noopener noreferrer" className="text-[15px] font-semibold text-ink-muted no-underline hover:text-accent">
              Ontario PNP (OINP)
            </a>
          </li>
          <li>
            <Link href={p("/tools/crs-calculator")} className="text-[15px] font-semibold text-ink-muted no-underline hover:text-accent">
              CRS Calculator
            </Link>
          </li>
          <li>
            <Link href={p("/tools/draw-checker")} className="font-mono text-sm font-semibold tracking-[0.06em] text-accent no-underline hover:underline">
              CANMERGE · {settings.foundedYear}
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
