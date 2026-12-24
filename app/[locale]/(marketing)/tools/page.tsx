import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { hasLocale, localePath } from "@/lib/i18n";
import { tools } from "@/lib/tools/catalog";

export const metadata: Metadata = {
  title: "Free immigration tools",
  description: "Free calculators for Express Entry CRS, recent draws, proof of funds, PR residency days and citizenship days.",
  alternates: { canonical: "/tools" },
};

export default async function ToolsPage({ params }: PageProps<"/[locale]/tools">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (path: string) => localePath(locale, path);

  return (
    <>
      <section aria-labelledby="tools-hero-title" className="container-inset panel mt-3 py-12 sm:mt-4 sm:py-16">
        <div className="container-page">
          <p className="eyebrow bg-bg">Free tools</p>
          <h1 id="tools-hero-title" className="mt-5 max-w-3xl font-normal tracking-[-0.03em]">
            Free immigration <span className="font-medium text-accent">calculators</span>
          </h1>
          <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted sm:text-[18px]">
            Quick estimates you can run right in your browser. No account or sign-up needed — results stay private until
            you choose to save or share them.
          </p>
        </div>
      </section>

      {/* Balanced 3-over-2 grid so all 5 calculators fill both rows cleanly with no orphan card. */}
      <div className="container-page mt-10">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {tools.map((t, idx) => {
            const isDeep = idx === 0;
            const isDark = idx === 3;
            const inverted = isDeep || isDark;
            const span = idx < 3 ? "lg:col-span-2" : "lg:col-span-3";
            return (
              <li
                key={t.slug}
                className={`card group relative flex min-h-[250px] flex-col justify-between rounded-[24px] p-7 transition-transform hover:-translate-y-0.5 sm:p-8 ${span} ${
                  isDeep
                    ? "band-deep border-transparent"
                    : isDark
                      ? "band-dark border-transparent"
                      : "border-line/60 bg-muted"
                }`}
              >
                <div>
                  <span
                    className={`font-mono text-[11px] font-medium uppercase tracking-[0.08em] ${
                      inverted ? "text-rose-soft" : "text-accent"
                    }`}
                  >
                    Calculator {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className={`mt-3 text-2xl font-medium tracking-[-0.015em] ${inverted ? "text-white" : "text-ink"}`}>
                    <Link
                      href={p(`/tools/${t.slug}`)}
                      className={`no-underline after:absolute after:inset-0 ${
                        inverted ? "text-white" : "text-ink group-hover:text-accent"
                      }`}
                    >
                      {t.title}
                    </Link>
                  </h2>
                  <p className={`mt-2 text-[15px] leading-relaxed ${inverted ? "text-white/80" : "text-ink-muted"}`}>
                    {t.body}
                  </p>
                </div>
                <span
                  aria-hidden
                  className={`btn-arrow mt-7 self-end ${
                    inverted
                      ? "border-white/25 bg-white/10 text-white group-hover:border-white group-hover:bg-white group-hover:text-dark"
                      : "bg-bg group-hover:border-accent group-hover:bg-accent group-hover:text-white"
                  }`}
                >
                  <ArrowUpRight />
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <section aria-label="Eligibility check" className="container-inset band-deep mt-16 py-14 sm:mt-20 sm:py-16">
        <div className="container-page flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow font-mono">Not sure where to start?</p>
            <h2 className="mt-4 text-3xl font-normal text-white sm:text-4xl">
              Take the Free 3-Minute Eligibility Check
            </h2>
            <p className="mt-3 text-white/80">
              Checks your likely pathways across Express Entry, PNP, study, work, and family routes.
            </p>
          </div>
          <Link href={p("/check")} className="btn bg-white text-deep hover:bg-rose-soft hover:text-dark">
            <span>Check eligibility</span>
            <ArrowUpRight />
          </Link>
        </div>
      </section>
    </>
  );
}
