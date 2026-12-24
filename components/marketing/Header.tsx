import Image from "next/image";
import Link from "next/link";
import type { Goal, Program } from "@/lib/data";
import { localePath, locales, type Dictionary, type Locale } from "@/lib/i18n";
import { Disclosure } from "./Disclosure";
import { HeaderFrame } from "./HeaderFrame";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NavLink } from "./NavLink";
import { ArrowUpRight, ChevronDown, CloseIcon, MenuIcon, StarMark } from "./icons";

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

  // Mobile menu rows: full-bleed, one per line; hover and the active page fill with the brand red.
  const row =
    "flex min-h-12 w-full items-center gap-2.5 px-[30px] text-[17px] font-medium text-ink no-underline transition-colors hover:bg-accent hover:text-white aria-[current]:bg-accent aria-[current]:text-white";

  const goalsMenu = (
    <div className="grid grid-cols-12 gap-8">
      {/* Finovate left featured dark-crimson card with bottom-right oversized geometric brand-red mark */}
      <div className="band-deep relative isolate flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[18px] p-6 col-span-3">
        <StarMark className="-right-8 -bottom-8 h-44 w-44 opacity-90" />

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
          <NavLink
            href={p("/goals")}
            className="relative z-10 self-start text-[13px] font-medium text-rose-soft underline hover:text-white aria-[current=page]:text-white"
          >
            Explore all {goals.length} goals
          </NavLink>
        </div>
      </div>

      {/* Groups flow down three balanced columns, so the menu fits short laptop screens */}
      <div className="col-span-9 -mb-6 columns-3 gap-8">
        {goals.map((g) => (
          <div key={g.slug} className="break-inside-avoid pb-6">
            <NavLink
              href={p(`/${g.slug}`)}
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted no-underline transition-colors hover:text-accent aria-[current=page]:text-accent"
            >
              {g.title}
            </NavLink>
            <ul className="mt-3 space-y-2 text-[14px]">
              {programs.filter((pr) => pr.goal === g.slug).map((pr) => (
                <li key={pr.slug}>
                  <NavLink
                    href={p(`/${g.slug}/${pr.slug}`)}
                    className="text-ink no-underline transition-colors hover:text-accent aria-[current=page]:text-accent"
                  >
                    {pr.title}
                  </NavLink>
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
              openOnHover
              summary={
                <>
                  <span>{t.nav.goals}</span>
                  <span className="text-accent group-data-[overlay=true]/hdr:text-rose-soft group-open:text-ink!">
                    <ChevronDown />
                  </span>
                </>
              }
              summaryClass="flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:bg-muted group-has-[[aria-current]]:bg-muted group-has-[[aria-current]]:text-accent group-data-[overlay=true]/hdr:text-white group-data-[overlay=true]/hdr:hover:bg-white/15 group-open:bg-bg group-open:text-ink! group-open:shadow-sm group-open:hover:bg-bg!"
              panelClass="absolute inset-x-5 top-full mt-2 max-h-[calc(100dvh-6.5rem)] overflow-y-auto [scrollbar-width:none] rounded-[24px] border border-line bg-muted p-6 text-ink shadow-float sm:inset-x-8"
            >
              {goalsMenu}
            </Disclosure>
            {[...links, { label: "Eligibility", href: p("/check") }].map((l) => (
              <NavLink
                key={l.href}
                href={l.href}
                className="rounded-full px-4 py-2 text-[15px] font-medium text-ink no-underline transition-colors hover:bg-muted hover:text-accent aria-[current]:bg-muted aria-[current]:text-accent group-data-[overlay=true]/hdr:text-white/95 group-data-[overlay=true]/hdr:hover:bg-white/15 group-data-[overlay=true]/hdr:hover:text-white"
              >
                {l.label}
              </NavLink>
            ))}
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
              panelClass="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain [scrollbar-width:none] bg-muted text-ink shadow-float"
            >
              <nav aria-label="Mobile">
                <details className="group/goals">
                  <summary className={`${row} group-has-[[aria-current]]/goals:bg-accent group-has-[[aria-current]]/goals:text-white`}>
                    {t.nav.goals}
                    <svg aria-hidden width={12} height={7} viewBox="0 0 12 7" fill="currentColor" className="transition-transform group-open/goals:rotate-180">
                      <path d="M0 0h12L6 7z" />
                    </svg>
                  </summary>
                  <ul>
                    {goals.map((g) => (
                      <li key={g.slug}>
                        <NavLink href={p(`/${g.slug}`)} className={row}>{g.title}</NavLink>
                      </li>
                    ))}
                    <li>
                      <NavLink href={p("/goals")} className={row}>Explore all {goals.length} goals</NavLink>
                    </li>
                  </ul>
                </details>
                <ul>
                  {[...links, { label: t.cta.check, href: p("/check") }, { label: t.nav.book, href: p("/book") }].map((l) => (
                    <li key={l.href}>
                      <NavLink href={l.href} className={row}>{l.label}</NavLink>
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
