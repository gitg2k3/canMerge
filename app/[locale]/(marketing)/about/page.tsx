import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { Section } from "@/components/marketing/sections";
import { IRCC, getConsultants, getSettings } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "About us",
  description: "A licensed immigration consultancy in Brampton, Ontario, since 2018.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);
  const [settings, consultants] = await Promise.all([getSettings(), getConsultants()]);
  const languages = new Set(consultants.flatMap((c) => c.languages));
  // C2: only verifiable numbers. Nothing here comes from a hand-typed claim.
  const numbers = [
    { value: String(new Date().getFullYear() - settings.foundedYear), label: "Years helping clients" },
    { value: String(consultants.filter((c) => c.isLicensed).length), label: "Licensed consultants" },
    { value: String(languages.size), label: "Languages spoken" },
    ...(settings.googleReviewCount != null
      ? [{ value: String(settings.googleReviewCount), label: "Google reviews" }]
      : [{ value: String(settings.foundedYear), label: "Founded in Brampton, ON" }]),
  ];

  return (
    <>
      <section aria-labelledby="about-hero-title" className="container-inset panel mt-3 py-12 sm:mt-4 sm:py-16">
        <div className="container-page">
          <p className="eyebrow bg-bg">Who we are</p>
          <h1 id="about-hero-title" className="mt-5 max-w-3xl font-normal tracking-[-0.03em]">
            Licensed guidance built on <span className="font-medium text-accent">clarity, candour, and care.</span>
          </h1>
          <p className="measure mt-5 text-[17px] leading-relaxed text-ink-muted sm:text-[18px]">
            Founded in Brampton in {settings.foundedYear}, CanMerge Immigration Inc. helps students, skilled workers,
            and families navigate Canadian immigration with regulated representation and transparent fixed fees.
          </p>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            <li className="rounded-[24px] border border-line bg-bg p-7">
              <p className="font-mono text-3xl font-semibold tracking-[-0.02em] text-accent">{settings.foundedYear}</p>
              <p className="mt-2 text-[15px] text-ink-muted">Serving clients from Brampton, Ontario</p>
            </li>
            <li className="rounded-[24px] border border-line bg-bg p-7">
              <p className="font-mono text-3xl font-semibold tracking-[-0.02em] text-ink">RCIC-L2</p>
              <p className="mt-2 text-[15px] text-ink-muted">
                {settings.primaryRcicNumber
                  ? `Licence #${settings.primaryRcicNumber} verified on CICC register`
                  : "Verified on CICC public register"}
              </p>
            </li>
            <li className="rounded-[24px] border border-line bg-bg p-7">
              <p className="font-mono text-3xl font-semibold tracking-[-0.02em] text-ink">Fixed Fee</p>
              <p className="mt-2 text-[15px] text-ink-muted">Written retainer before any work begins</p>
            </li>
          </ul>
        </div>
      </section>

      <Section id="how-title" eyebrow="Philosophy" title="How we work">
        <ul className="grid gap-6 md:grid-cols-3">
          {[
            { t: "Honest advice", b: "We tell you where you stand, including when an application isn't worth filing." },
            { t: "Fixed fees", b: "One professional fee, agreed in writing. Government fees are always separate." },
            { t: "A named consultant", b: "A licensed RCIC is responsible for your file from start to finish." },
          ].map((x, idx) => (
            <li key={x.t} className="rounded-[24px] border border-line/60 bg-muted p-7 sm:p-8">
              <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-accent">
                0{idx + 1}
              </span>
              <h3 className="mt-3 text-[22px] font-medium text-ink">{x.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.b}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="office-title" eyebrow="Location" title="Our Brampton office" muted>
        <div className="grid gap-6 md:grid-cols-2">
          <address className="rounded-[22px] border border-line bg-bg p-7 not-italic sm:p-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">Address</p>
            <div className="mt-2.5 space-y-1 text-[18px] font-medium text-ink">
              {settings.address.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </div>
            <p className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Hours (ET)
            </p>
            <div className="mt-2 space-y-1 text-[15px] text-ink-muted">
              {settings.hoursEt.map((h) => (
                <p key={h}>{h}</p>
              ))}
            </div>
          </address>
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[22px] border border-line bg-bg p-7 text-center sm:p-8">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
              Office photo &amp; map
            </p>
            <p className="mt-2 text-[14px] text-ink-muted">
              Pending verified office photos and embedded map.
            </p>
          </div>
        </div>
      </Section>

      <Section id="licence-title" eyebrow="Regulation" title="Licence and accountability">
        <ul className="measure list-disc space-y-3 pl-6 text-[16px]">
          <li>
            Our consultants are licensed by the College of Immigration and Citizenship Consultants.{" "}
            <a href={IRCC.ciccRegister} target="_blank" rel="noopener noreferrer" className="text-accent">
              Check the public register
            </a>
            .
          </li>
          <li>
            Unhappy with our service? See our{" "}
            <Link href={p("/complaints")} className="text-accent">
              complaints process
            </Link>
            , including how to complain to the CICC.
          </li>
          <li className="text-ink-muted">Errors and omissions insurance details pending final verification.</li>
        </ul>
      </Section>

      <Section id="numbers-title" eyebrow="Practice snapshot" title="By the numbers" variant="deep">
        <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {numbers.map((n) => (
            <li key={n.label} className="rounded-[20px] border border-white/15 bg-white/[0.08] p-6">
              <p className="text-4xl font-medium tracking-[-0.03em] text-white tabular-nums">{n.value}</p>
              <p className="mt-2 text-[14px] text-white/80">{n.label}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={p("/team")} className="btn bg-white text-deep hover:bg-rose-soft hover:text-dark">
            <span>Meet our team</span>
            <ArrowUpRight />
          </Link>
          <Link href={p("/book")} className="btn border border-white/35 text-white hover:border-white hover:bg-white/10">
            <span>Book a call</span>
            <ArrowUpRight />
          </Link>
        </div>
      </Section>
    </>
  );
}
