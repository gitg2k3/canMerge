import Image from "next/image";
import Link from "next/link";
import { IRCC, type Goal, type Settings } from "@/lib/data";
import { stockImages } from "@/lib/data/fixtures/stockImages";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { DrawAlertsForm } from "./DrawAlertsForm";
import { Logo } from "./Header";
import { QuickConnectForm } from "./QuickConnectForm";
import { WhatsAppButton } from "./WhatsAppButton";
import { ArrowUpRight, PhoneIcon, StarMark } from "./icons";
import { cad } from "./sections";

export function Footer({ locale, t, goals, settings }: { locale: Locale; t: Dictionary; goals: Goal[]; settings: Settings }) {
  const p = (path: string) => localePath(locale, path);
  const f = t.footer;
  const col = "space-y-2.5 text-[14px] leading-relaxed";
  const head = "mb-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-rose-soft";
  const link = "text-white/80 no-underline transition-colors hover:text-white hover:underline";

  const goalLinks = [
    { label: "Study in Canada", href: "/study" },
    { label: "Work in Canada", href: "/work" },
    { label: "Permanent Residence", href: "/pr" },
    { label: "Family & Visitors", href: "/family" },
    { label: "Citizenship & Refusals", href: "/citizenship" },
  ] as const;

  const toolLinks = [
    { label: "CRS Score Calculator", href: "/tools/crs-calculator" },
    { label: "Express Entry Draw Checker", href: "/tools/draw-checker" },
    { label: "Proof of Funds Guide", href: "/tools/proof-of-funds" },
    { label: "Citizenship Days Counter", href: "/tools/citizenship-days" },
    { label: "Fixed Fee Pricing", href: "/pricing" },
  ] as const;

  const quickLinks = [
    { label: "Our Philosophy", href: "/about" },
    { label: "Insights & Updates", href: "/updates" },
    { label: "Client Stories", href: "/stories" },
    { label: "Meet Our RCIC Team", href: "/team" },
    { label: "FAQ", href: "/faq" },
  ] as const;

  const legalLinks = [
    { label: "Terms", href: "/terms" },
    { label: "Privacy", href: "/privacy" },
    { label: "Disclaimer", href: "/disclaimer" },
    { label: "Accessibility", href: "/accessibility" },
  ] as const;

  return (
    <div className="mt-20 space-y-5 sm:mt-24">
      {/* 9. Paper-styled split Pre-Footer "Schedule consultation / Let's Connect" */}
      <section aria-labelledby="prefooter-title" id="prefooter" className="container-inset band-deep relative isolate overflow-hidden">
        <Image src={stockImages.passport.src} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-20" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(125deg,rgba(110,15,20,0.96)_0%,rgba(29,29,31,0.94)_100%)]" />
        <StarMark className="star-turn -bottom-24 left-[26%] hidden h-80 w-80 opacity-30 lg:block" />
        <div className="container-page grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div>
              <p className="eyebrow">Schedule consultation</p>
              <h2 id="prefooter-title" className="mt-4 text-4xl font-normal tracking-[-0.025em] text-white sm:text-5xl">
                Let&apos;s Connect
              </h2>
              <p className="measure mt-4 text-white/85">
                Connect with our licensed consultants for a {settings.consultLength}-minute strategy session ({cad(settings.consultPrice)} +{" "}
                {settings.taxLabel}, credited toward your fee if you retain us within {settings.feeCreditDays} days).
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href={p("/check")} className="btn bg-white text-deep hover:bg-rose-soft hover:text-dark">
                  <span>{t.cta.check}</span>
                  <ArrowUpRight />
                </Link>
                <Link href={p("/book")} className="btn border border-white/30 text-white hover:border-white hover:bg-white/10">
                  <span>{t.nav.book}</span>
                  <ArrowUpRight />
                </Link>
              </div>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-6">
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-rose-soft"
                >
                  <PhoneIcon />
                </span>
                <p className="text-[14px] leading-snug text-white/85">
                  Call us at{" "}
                  <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="font-semibold text-white underline hover:text-rose-soft">
                    {settings.phone}
                  </a>{" "}
                  or send a brief summary, and our Brampton office will respond within one business day.
                </p>
              </div>
              <div className="pt-1">
                <WhatsAppButton
                  number={settings.whatsapp}
                  className="btn w-full justify-between border border-white/20 bg-white/10 text-white hover:bg-white hover:text-dark sm:w-auto"
                >
                  {t.cta.whatsapp}
                </WhatsAppButton>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <QuickConnectForm goals={goals.map((g) => ({ slug: g.slug, title: g.title }))} />
          </div>
        </div>
      </section>

      {/* 10. Full Charcoal Footer matching Paper CanMerge Landing Page */}
      <footer className="container-inset band-dark mb-5 pb-24 sm:pb-0">
        <div className="container-page px-6 sm:px-10 lg:px-14">
          {/* Top Draw Alerts + Office Contact Split */}
          <div className="grid gap-10 border-b border-white/10 py-12 lg:grid-cols-12 lg:items-start lg:py-14">
            <div className="space-y-5 lg:col-span-6">
              <p className="max-w-[440px] text-[21px] font-normal leading-[1.35] tracking-[-0.01em] text-white sm:text-[23px]">
                Subscribe to CanMerge Draw Alerts for the latest Express Entry &amp; OINP round updates.
              </p>
              <div className="max-w-[520px]">
                <DrawAlertsForm />
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 text-[14px] text-white/85 lg:col-span-6 lg:items-end lg:text-right">
              <address className="not-italic leading-[1.8]">
                <p>{settings.address.join(", ")}</p>
                <p>
                  <a className={link} href={`mailto:${settings.email}`}>
                    {settings.email}
                  </a>{" "}
                  <span className="text-white/55">·</span>{" "}
                  <a className={link} href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}>
                    {settings.phone}
                  </a>
                </p>
              </address>
              <Link
                href={p("/contact")}
                className="mt-1 inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-6 text-[14px] font-medium text-white no-underline transition-colors hover:border-white hover:bg-white/10"
              >
                <span>Contact Us</span>
                <span aria-hidden className="text-white/70">
                  <ArrowUpRight />
                </span>
              </Link>
            </div>
          </div>

          {/* Middle 4 Link Columns */}
          <div className="grid gap-8 py-12 sm:grid-cols-2 md:grid-cols-4 md:gap-10">
            <div>
              <h2 className={head}>Goals</h2>
              <ul className={col}>
                {goalLinks.map((item) => (
                  <li key={item.href}>
                    <Link className={link} href={p(item.href)}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={head}>Free Tools</h2>
              <ul className={col}>
                {toolLinks.map((item) => (
                  <li key={item.href}>
                    <Link className={link} href={p(item.href)}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={head}>Quick Links</h2>
              <ul className={col}>
                {quickLinks.map((item) => (
                  <li key={item.href}>
                    <Link className={link} href={p(item.href)}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={head}>Official Resources</h2>
              <ul className={col}>
                {[
                  ["IRCC Official Portal", IRCC.home],
                  ["CICC Public Register", IRCC.ciccRegister],
                  ["Ontario PNP (OINP)", IRCC.oinp],
                ].map(([label, url]) => (
                  <li key={url}>
                    <a className={link} href={url} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              {settings.primaryRcicNumber && (
                <p className="mt-4 font-mono text-[12px] tracking-[0.04em] text-rose-soft">
                  RCIC #{settings.primaryRcicNumber}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Copyright & Legal Bar */}
          <div className="flex flex-col gap-5 border-t border-white/10 py-7 text-[13px] text-white/75 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Logo href={p("/")} tone="light" />
              <div className="flex flex-col gap-1">
                <p>
                  © {new Date().getFullYear()} {settings.companyName} All rights reserved.
                </p>
                <p className="text-[12px] text-white/50">
                  Designed by{" "}
                  <a
                    href="https://www.envizonstudio.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/70 no-underline transition-colors hover:text-white hover:underline"
                  >
                    Envizon Studio
                  </a>
                </p>
              </div>
            </div>
            <nav aria-label={f.legal}>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {legalLinks.map((item) => (
                  <li key={item.href}>
                    <Link className={link} href={p(item.href)}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
