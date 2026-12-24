import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { EligibilityCheck } from "@/components/tools/EligibilityCheck";
import { getDraws, getGoals, getPackages, getPrograms, getSettings, type GoalSlug } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Free eligibility check",
  description: "Answer a few questions and see your likely Canadian immigration routes, with a CRS estimate for permanent residence.",
  alternates: { canonical: "/check" },
};

export default async function CheckPage({ params, searchParams }: PageProps<"/[locale]/check">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const goalParam = (await searchParams).goal;
  const [goals, draws, packages, programs, settings] = await Promise.all([
    getGoals(),
    getDraws(),
    getPackages(),
    getPrograms(),
    getSettings(),
  ]);
  const initialGoal = goals.find((g) => g.slug === goalParam)?.slug as GoalSlug | undefined;

  return (
    <section aria-labelledby="check-hero-title" className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
      <div className="container-page space-y-9">
        <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow bg-bg">Free eligibility check</p>
            <h1 id="check-hero-title" className="mt-4 max-w-3xl font-normal tracking-[-0.03em]">
              See your likely path to Canada in <span className="font-medium text-accent">3 minutes</span>
            </h1>
          </div>
          <div className="space-y-3.5 lg:col-span-5 lg:pb-1">
            <p className="text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">
              Answer a few plain-language questions to explore likely pathways and estimate your CRS score. Your answers
              stay in this browser until you choose to save them.
            </p>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              <Check size={13} strokeWidth={2.5} aria-hidden className="shrink-0 text-success" />
              <span>No sign-up required · Local browser only</span>
            </p>
          </div>
        </header>

        <EligibilityCheck
          initialGoal={initialGoal}
          draws={draws}
          packageIds={packages.map((p) => p.id)}
          programs={programs.map((p) => ({
            slug: p.slug,
            title: p.title,
            href: localePath(locale, `/${p.goal}/${p.slug}`),
          }))}
          bookHref={localePath(locale, "/book")}
          consultPrice={settings.consultPrice}
          consultLength={settings.consultLength}
          taxLabel={settings.taxLabel}
        />
      </div>
    </section>
  );
}
