import Image from "next/image";
import Link from "next/link";
import type { Goal, Program } from "@/lib/data";
import { localePath, locales, type Dictionary, type Locale } from "@/lib/i18n";
import { Disclosure } from "./Disclosure";
import { HeaderFrame } from "./HeaderFrame";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ArrowUpRight, ChevronDown, CloseIcon, MenuIcon } from "./icons";

/** Uses the uploaded /logo.png (white "Can" + red maple leaf + red "Merge"); dark pill on white headers keeps contrast. */
export function Logo({ href, tone = "dark" }: { href: string; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 items-center rounded-[10px] no-underline transition-colors ${
        light
          ? ""
          : "bg-dark px-2.5 py-1.5 group-data-[overlay=true]/hdr:bg-transparent group-data-[overlay=true]/hdr:p-0"
      }`}
    >
      <Image
        src="/logo.png"
        alt="CanMerge"
        width={200}
        height={54}
        priority
        className="h-9 w-auto sm:h-10"
      />
    </Link>
  );
}

export function Header({ locale, t, goals, programs }: { locale: Locale; t: Dictionary; goals: Goal[]; programs: Program[] }) {
  const p = (path: string) => localePath(locale, path);
  const links = [
    { label: t.nav.tools, href: p("/tools") },
    { label: t.nav.pricing, href: p("/pricing") },
    { label: t.nav.team, href: p("/team") },
    { label: t.nav.stories, href: p("/stories") },
    { label: t.nav.updates, href: p("/updates") },
  ];

  // Mobile menu rows: full-bleed, one per line; hover and the open submenu fill with the brand red.
  const row =
    "flex min-h-12 w-full items-center gap-2.5 px-[30px] text-[17px] font-medium text-ink no-underline transition-colors hover:bg-accent hover:text-white";

  const goalsMenu = (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Finovate left featured dark-crimson card with bottom-right oversized geometric brand-red mark */}
      <div className="band-deep relative isolate flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[18px] p-6 lg:col-span-3">
        <svg
          aria-hidden
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -right-8 -bottom-8 -z-10 h-44 w-44 text-brand opacity-90"
          fill="none"
          stroke="currentColor"
          strokeWidth={18}
          strokeLinecap="round"
        >
          <path d="M60 12v96M18.4 36l83.2 48M101.6 36 18.4 84" />
        </svg>

        <p className="max-w-[16ch] text-xl font-medium leading-snug text-white">
          {t.nav.notSure}
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href={p("/check")}
            className="group relative z-10 inline-flex items-center gap-2.5 self-start text-[14px] font-medium text-white no-underline hover:text-rose-soft"
          >
            <span>{t.cta.check}</span>
            <span
              aria-hidden
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-deep transition-colors group-hover:bg-rose-soft group-hover:text-dark"
            >
              <ArrowUpRight />
            </span>
          </Link>
          <Link
            href={p("/goals")}
            className="relative z-10 self-start text-[13px] font-medium text-rose-soft underline hover:text-white"
          >
            Explore all {goals.length} goals
          </Link>
        </div>
      </div>

      {/* Right clean 3-column borderless category grid */}
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
        {goals.map((g) => (
          <div key={g.slug}>
            <Link
              href={p(`/${g.slug}`)}
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted no-underline transition-colors hover:text-accent"
            >
              {g.title}
            </Link>
            <ul className="mt-3 space-y-2 text-[14px]">
              {programs.filter((pr) => pr.goal === g.slug).map((pr) => (
                <li key={pr.slug}>
                  <Link
                    href={p(`/${g.slug}/${pr.slug}`)}
                    className="text-ink no-underline transition-colors hover:text-accent"
                  >
                    {pr.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <HeaderFrame>
      <div className="container-inset">
        <div className="container-page flex h-20 md:relative items-center justify-between gap-4">
          <Logo href={p("/")} />

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            <Disclosure
              className="group"
              summary={
                <>
                  <span>{t.nav.goals}</span>
                  <span className="text-accent group-data-[overlay=true]/hdr:text-rose-soft group-open:text-ink!">
                    <ChevronDown />
                  </span>
                </>
              }
              summaryClass="flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:bg-muted group-data-[overlay=true]/hdr:text-white group-data-[overlay=true]/hdr:hover:bg-white/15 group-open:bg-bg group-open:text-ink! group-open:shadow-sm group-open:hover:bg-bg!"
              panelClass="absolute inset-x-5 top-full mt-2 max-h-[78vh] overflow-y-auto rounded-[24px] border border-line bg-muted p-6 text-ink shadow-float sm:inset-x-8 sm:p-8"
            >
              {goalsMenu}
            </Disclosure>
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-4 py-2 text-[15px] font-medium text-ink no-underline transition-colors hover:bg-muted hover:text-accent group-data-[overlay=true]/hdr:text-white/95 group-data-[overlay=true]/hdr:hover:bg-white/15 group-data-[overlay=true]/hdr:hover:text-white"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href={p("/check")}
              className="ml-1 rounded-full bg-muted px-4 py-1.5 text-[14px] font-semibold text-ink no-underline transition-colors hover:bg-accent hover:text-white group-data-[overlay=true]/hdr:bg-white group-data-[overlay=true]/hdr:text-ink group-data-[overlay=true]/hdr:hover:bg-rose-soft"
            >
              Eligibility
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:block"><LanguageSwitcher locale={locale} label={t.nav.language} /></div>
            <Link
              href={p("/book")}
              className="hidden min-h-10 items-center gap-2 rounded-full bg-accent px-5 py-2 text-[14px] font-medium text-white no-underline transition-colors hover:bg-accent-hover group-data-[overlay=true]/hdr:hover:bg-white group-data-[overlay=true]/hdr:hover:text-dark sm:inline-flex"
            >
              <span>{t.nav.book}</span>
            </Link>
            <Disclosure
              className="mobile-menu group/menu md:hidden"
              summary={
                <>
                  <span className="group-open/menu:hidden"><MenuIcon /></span>
                  <span className="hidden group-open/menu:block"><CloseIcon /></span>
                  <span className="sr-only">{t.nav.menu}</span>
                </>
              }
              summaryClass="flex h-12 w-12 items-center justify-center rounded-full border border-transparent bg-dark text-white transition-colors hover:bg-accent group-data-[overlay=true]/hdr:border-white/30"
              panelClass="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain bg-muted text-ink shadow-float"
            >
              <nav aria-label="Mobile">
                <details className="group/goals">
                  <summary className={`${row} group-open/goals:bg-accent group-open/goals:text-white`}>
                    {t.nav.goals}
                    <svg aria-hidden width={12} height={7} viewBox="0 0 12 7" fill="currentColor" className="transition-transform group-open/goals:rotate-180">
                      <path d="M0 0h12L6 7z" />
                    </svg>
                  </summary>
                  <ul>
                    {goals.map((g) => (
                      <li key={g.slug}>
                        <Link href={p(`/${g.slug}`)} className={row}>{g.title}</Link>
                      </li>
                    ))}
                    <li>
                      <Link href={p("/goals")} className={row}>Explore all {goals.length} goals</Link>
                    </li>
                  </ul>
                </details>
                <ul>
                  {[...links, { label: t.cta.check, href: p("/check") }, { label: t.nav.book, href: p("/book") }].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={row}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
                {locales.length > 1 && (
                  <div className="px-[30px] py-3"><LanguageSwitcher locale={locale} label={t.nav.language} /></div>
                )}
              </nav>
            </Disclosure>
          </div>
        </div>
      </div>
    </HeaderFrame>
  );
}
