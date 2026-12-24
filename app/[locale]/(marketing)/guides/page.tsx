import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/marketing/icons";
import { date } from "@/components/marketing/sections";
import { getGoals, getGuides } from "@/lib/data";
import { goalImages } from "@/lib/data/fixtures/stockImages";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Immigration guides",
  description: "Plain-language guides to Canadian immigration, written and reviewed by licensed consultants.",
  alternates: { canonical: "/guides" },
};

export default async function GuidesPage({ params, searchParams }: PageProps<"/[locale]/guides">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const goalParam = (await searchParams).goal;
  const activeGoal = typeof goalParam === "string" && goalParam ? goalParam : undefined;
  const [guides, goals] = await Promise.all([getGuides(activeGoal), getGoals()]);
  const goalTitle = (slug: string) => goals.find((g) => g.slug === slug)?.title ?? slug;
  const p = (path: string) => localePath(locale, path);
  const chip =
    "inline-flex min-h-11 items-center rounded-full border border-line bg-bg px-4 text-[13px] font-medium text-ink no-underline transition-colors hover:border-ink aria-[current=page]:border-dark aria-[current=page]:bg-dark aria-[current=page]:text-white";

  return (
    <>
      <section aria-labelledby="guides-hero-title" className="container-inset panel mt-3 py-12 sm:mt-4 sm:py-16">
        <div className="container-page space-y-6">
          <div>
            <p className="eyebrow bg-bg">Guides</p>
            <h1 id="guides-hero-title" className="mt-5 font-normal tracking-[-0.03em]">
              Immigration <span className="font-medium text-accent">guides</span>
            </h1>
            <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted sm:text-[18px]">
              Plain-language explanations written and reviewed by licensed consultants.
            </p>
          </div>

          <nav aria-label="Filter by goal" className="flex flex-wrap gap-2">
            <Link href={p("/guides")} aria-current={!activeGoal ? "page" : undefined} className={chip}>
              All
            </Link>
            {goals.map((g) => (
              <Link
                key={g.slug}
                href={`${p("/guides")}?goal=${g.slug}`}
                aria-current={activeGoal === g.slug ? "page" : undefined}
                className={chip}
              >
                {g.title}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="container-page mt-10">
        {guides.length === 0 ? (
          <div className="rounded-[20px] border border-line bg-bg p-8 text-center">
            <p className="text-lg font-medium text-ink">No guides for this goal yet.</p>
            <Link href={p("/guides")} className="btn btn-secondary mt-5">
              Show all guides
            </Link>
          </div>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2">
            {guides.map((g) => (
              <li
                key={g.slug}
                className="group relative flex flex-col overflow-hidden rounded-[24px] border border-line bg-bg shadow-[var(--shadow-card)] transition-colors hover:border-accent/40"
              >
                <div className="relative h-48 overflow-hidden bg-dark">
                  <Image
                    src={goalImages[g.goal].src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-6 p-7 sm:p-8">
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-muted px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
                        {goalTitle(g.goal)}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">{g.readTime} min read</span>
                    </div>
                    <h2 className="text-[24px] leading-snug font-medium tracking-[-0.015em] text-ink">
                      <Link
                        href={p(`/guides/${g.slug}`)}
                        className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent"
                      >
                        {g.title}
                      </Link>
                    </h2>
                    <p className="text-[15px] leading-relaxed text-ink-muted">{g.summary}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-line pt-4">
                    <p className="text-[13px] text-ink-muted">
                      Published <time dateTime={g.publishedAt}>{date(g.publishedAt)}</time>
                    </p>
                    <span
                      aria-hidden
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-ink transition-colors group-hover:bg-dark group-hover:text-white"
                    >
                      <ArrowUpRight />
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
