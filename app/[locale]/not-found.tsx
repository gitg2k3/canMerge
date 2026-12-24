import Link from "next/link";
import { SiteSearch } from "@/components/marketing/SiteSearch";
import { ArrowUpRight } from "@/components/marketing/icons";
import { getGoals, getPrograms } from "@/lib/data";
import { getDictionary } from "@/lib/i18n";

// shortcut: renders in the default locale; switch to next/root-params when pa/hi/gu ship.
export default async function NotFound() {
  const [t, goals, programs] = await Promise.all([getDictionary("en"), getGoals(), getPrograms()]);
  const items = [
    ...goals.map((g) => ({ title: g.title, href: `/${g.slug}` })),
    ...programs.map((p) => ({ title: p.title, href: `/${p.goal}/${p.slug}` })),
  ];
  return (
    <section className="container-inset panel my-6 py-12 sm:py-16">
      <div className="container-page grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <span className="eyebrow bg-bg font-mono">Error 404</span>
          <h1 className="mt-5 font-normal tracking-[-0.03em]">{t.notFound.title}</h1>
          <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted">{t.notFound.body}</p>
          <SiteSearch items={items} label={t.notFound.search} />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/check" className="btn btn-primary">
              <span>{t.cta.check}</span>
              <ArrowUpRight />
            </Link>
            <Link href="/" className="btn btn-secondary">
              Back to home
            </Link>
          </div>
        </div>

        <aside className="rounded-[24px] bg-dark p-7 text-white shadow-[var(--shadow-card)] lg:col-span-5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
            Popular destinations
          </p>
          <h2 className="mt-2 text-xl font-medium text-white">Browse by goal</h2>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {goals.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/${g.slug}`}
                  className="flex items-center justify-between rounded-[14px] border border-white/12 bg-white/5 px-4 py-3 text-[15px] font-medium text-white no-underline transition-colors hover:border-white/30 hover:bg-white/10"
                >
                  <span>{g.title}</span>
                  <ArrowUpRight />
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
