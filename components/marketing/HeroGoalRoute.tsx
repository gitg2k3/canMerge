"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import type { GoalSlug } from "@/lib/data";
import type { StockImage } from "@/lib/data/fixtures/stockImages";
import { ArrowRight, ArrowUpRight } from "./icons";

export interface RouteInfo {
  goal: GoalSlug;
  goalLabel: string;
  programTitle: string;
  programHref: string;
  permanent: boolean;
  govFee: string | null; // formatted, null = not verified yet
  feeSourceUrl: string;
  processingNote: string;
  processingUrl: string;
  nextStep: string;
}

/**
 * Clean Finovate-framed Hero followed by a standalone "What's your goal?" + RouteCard section.
 * Both share `goal` state so picking a goal updates the Hero CTA and route details.
 * Mobile keeps natural hero height so #hero-title, "What's your goal?", and primary CTA stay <= 812px (§5.2).
 */
export function HeroGoalRoute({ slides, subtitle, routes, checkHref, bookHref, labels }: {
  /** The first slide is the page's own headline; the bottom tabs (desktop and tablet) switch to the others. */
  slides: { tab: string; meta?: string; heading: ReactNode; image: StockImage }[];
  subtitle: string;
  routes: RouteInfo[];
  checkHref: string;
  bookHref: string;
  labels: { pick: string; check: string; orBook: string; routeTitle: string; routeEmpty: string };
}) {
  const [goal, setGoal] = useState<GoalSlug | null>(null);
  const [heroTab, setHeroTab] = useState(0);
  const [loaded, setLoaded] = useState([0]); // the other photos download on first hover, focus or click
  const route = routes.find((r) => r.goal === goal);
  const pick = (g: GoalSlug) => {
    setGoal(g);
    track("goal_picked", { goal: g });
  };
  const load = (i: number) => setLoaded((l) => (l.includes(i) ? l : [...l, i]));

  return (
    <>
      <div className="p-2.5 sm:p-5">
        <section
          aria-labelledby="hero-title"
          className="relative isolate flex flex-col justify-between overflow-hidden rounded-[var(--radius-xl)] bg-dark text-white sm:min-h-[calc(100svh-40px)]"
        >
          {slides.map(
            (s, i) =>
              loaded.includes(i) && (
                <Image
                  key={s.tab}
                  src={s.image.src}
                  alt=""
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className={`-z-20 object-cover transition-opacity duration-700 ${i === 0 || i === heroTab ? "" : "opacity-0"}`}
                />
              ),
          )}
          {/* Top scrim keeps overlaid header links >=7:1; left/bottom scrim anchors white headline & CTA */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(29,29,31,0.82)_0%,rgba(29,29,31,0.68)_42%,rgba(110,15,20,0.84)_100%)] md:bg-[linear-gradient(180deg,rgba(29,29,31,0.74)_0%,rgba(29,29,31,0.22)_32%,rgba(29,29,31,0.68)_100%),linear-gradient(95deg,rgba(29,29,31,0.90)_0%,rgba(110,15,20,0.74)_50%,rgba(29,29,31,0.24)_100%)]"
          />

          <div className="container-page flex flex-1 items-center justify-between gap-8 pt-22 pb-7 sm:pt-28 sm:pb-10">
            <div className="max-w-3xl">
              <h1 id="hero-title" className="max-w-3xl font-medium leading-[1.06] tracking-[-0.03em]">
                <span key={heroTab} className={loaded.length > 1 ? "swap-in inline-block" : undefined}>
                  {slides[heroTab].heading}
                </span>
              </h1>
              <p className="measure mt-3 text-[15px] text-white/85 sm:mt-5 sm:text-lg">{subtitle}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-8">
                <Link
                  href={goal ? `${checkHref}?goal=${goal}` : checkHref}
                  className="group inline-flex items-center rounded-full no-underline focus-visible:outline-white"
                  onClick={() => track("check_started")}
                >
                  <span className="btn bg-accent px-6 text-white group-hover:bg-white group-hover:text-dark">{labels.check}</span>
                  <span aria-hidden className="btn-arrow border-transparent bg-accent text-white group-hover:bg-white group-hover:text-dark">
                    <ArrowUpRight />
                  </span>
                </Link>
                <Link
                  href={bookHref}
                  className="text-[15px] font-medium text-white underline hover:text-rose-soft focus-visible:outline-white"
                >
                  {labels.orBook}
                </Link>
              </div>
            </div>

            {/* Paper vertical slide/highlight indicator (desktop only so mobile <= 812px budget stays tight) */}
            <div aria-hidden className="hidden flex-col items-center gap-2.5 lg:flex">
              <span className="font-mono text-[11px] font-semibold text-white">{String(heroTab + 1).padStart(2, "0")}</span>
              <span className="relative h-20 w-[2px] overflow-hidden rounded-full bg-white/30">
                <span
                  className="absolute inset-x-0 h-7 rounded-full bg-brand transition-all duration-200"
                  style={{ top: `${heroTab * 26}px` }}
                />
              </span>
              <span className="font-mono text-[11px] font-medium text-white/65">03</span>
            </div>
          </div>

          {/* Paper bottom 3-tab frosted/white bar (desktop/tablet only) */}
          <div className="container-page hidden pb-8 md:block">
            <div className="grid grid-cols-3 gap-4">
              {slides.map((slide, idx) => {
                const active = heroTab === idx;
                return (
                  <button
                    key={slide.tab}
                    type="button"
                    aria-pressed={active}
                    onPointerEnter={() => load(idx)}
                    onFocus={() => load(idx)}
                    onClick={() => {
                      load(idx);
                      setHeroTab(idx);
                    }}
                    className={`flex h-[50px] items-center justify-between rounded-[var(--radius)] px-5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                      active
                        ? "bg-bg text-ink"
                        : "border border-white/20 bg-white/15 text-white backdrop-blur-md hover:bg-white/30"
                    }`}
                  >
                    <span>{slide.tab}</span>
                    {slide.meta && (
                      <span className={`font-mono text-[11px] ${active ? "text-accent" : "text-rose-soft"}`}>{slide.meta}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <section aria-labelledby="route-title" className="container-page mt-3 sm:mt-8">
        <div className="panel p-4 sm:p-8 lg:p-10">
          <fieldset>
            <legend className="mb-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">{labels.pick}</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
              {routes.map((r) => (
                <label key={r.goal} className="relative">
                  <input
                    type="radio"
                    name="goal"
                    value={r.goal}
                    checked={goal === r.goal}
                    onChange={() => pick(r.goal)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--radius)] border border-line bg-bg px-3 py-2 text-center text-[13px] font-medium leading-tight text-ink transition-colors hover:border-ink peer-checked:border-dark peer-checked:bg-dark peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent sm:min-h-12 sm:px-4 sm:text-[14px]">
                    {r.goalLabel}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 border-t border-line pt-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="route-title" className="text-xl sm:text-2xl">{labels.routeTitle}</h2>
              {route && (
                <Link href={route.programHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent no-underline hover:underline">
                  <span>Explore {route.programTitle}</span>
                  <ArrowRight />
                </Link>
              )}
            </div>
            {!route ? (
              <p className="mt-2 text-ink-muted">{labels.routeEmpty}</p>
            ) : (
              <>
                <dl className="mt-5 grid gap-5 sm:grid-cols-4">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.06em] text-ink-muted">Likely program</dt>
                    <dd className="mt-1.5 font-semibold"><Link href={route.programHref} className="text-ink hover:text-accent">{route.programTitle}</Link></dd>
                    <dd className="text-sm text-ink-muted">{route.permanent ? "Permanent" : "Temporary"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.06em] text-ink-muted">Government fee</dt>
                    <dd className="mt-1.5 font-semibold">
                      {route.govFee ?? <a href={route.feeSourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent">See IRCC fee list</a>}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.06em] text-ink-muted">Typical processing</dt>
                    <dd className="mt-1.5 text-[15px]">
                      {route.processingNote}{" "}
                      <a href={route.processingUrl} target="_blank" rel="noopener noreferrer" className="text-accent">IRCC processing times</a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.06em] text-ink-muted">Next step</dt>
                    <dd className="mt-1.5 font-semibold">{route.nextStep}</dd>
                  </div>
                </dl>
                <p className="mt-5 text-sm text-ink-muted">
                  Indicative only. Your options depend on your full profile; figures come from{" "}
                  <a href={route.feeSourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent">IRCC</a>.
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
