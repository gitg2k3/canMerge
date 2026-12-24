import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DrawAlertsForm } from "@/components/marketing/DrawAlertsForm";
import { DrawHistoryChart } from "@/components/marketing/DrawHistoryChart";
import { ArrowUpRight } from "@/components/marketing/icons";
import { date } from "@/components/marketing/sections";
import { IRCC, getDraws, getGoals, getUpdates } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Express Entry draws and immigration updates",
  description: "The latest Express Entry rounds, CRS cut-offs over time and dated policy updates, with what each means for you.",
  alternates: { canonical: "/updates" },
};

const roundLabel = (id: string) => {
  const m = id.match(/(\d+)$/);
  return m ? `#${m[1]}` : id.toUpperCase();
};

const categoryBadge = (category: string) => {
  if (/french/i.test(category)) return "FRENCH";
  if (/canadian experience class/i.test(category)) return "CEC";
  if (/provincial nominee/i.test(category)) return "PNP";
  if (/stem/i.test(category)) return "STEM";
  if (/trades/i.test(category)) return "TRADES";
  if (/healthcare/i.test(category)) return "HEALTHCARE";
  if (/transport/i.test(category)) return "TRANSPORT";
  return "CATEGORY";
};

export default async function UpdatesPage({ params, searchParams }: PageProps<"/[locale]/updates">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const goalParam = (await searchParams).goal;
  const activeGoal = typeof goalParam === "string" && goalParam ? goalParam : undefined;

  const [draws, updates, goals] = await Promise.all([getDraws(), getUpdates(), getGoals()]);
  const eeDraws = draws.filter((d) => d.program === "EE");
  const latest = eeDraws[0];
  const latestCec = eeDraws.find((d) => /canadian experience class/i.test(d.category));
  const latestPnp = eeDraws.find((d) => /provincial nominee/i.test(d.category));
  const recentRounds = eeDraws.slice(0, 7);
  const feed = activeGoal ? updates.filter((u) => u.goals.includes(activeGoal as never)) : updates;
  const goalTitle = (slug: string) => goals.find((g) => g.slug === slug)?.title ?? slug;
  const p = (path: string) => localePath(locale, path);

  const stats = [
    latest
      ? { label: `Latest CRS cut-off · Round ${roundLabel(latest.id)}`, value: latest.crsCutoff != null ? String(latest.crsCutoff) : "—", accent: true }
      : null,
    latest
      ? { label: `Invitations issued · ${date(latest.date)}`, value: latest.itas.toLocaleString("en-CA"), accent: false }
      : null,
    latestCec
      ? { label: `Latest CEC cut-off · ${date(latestCec.date)}`, value: latestCec.crsCutoff != null ? String(latestCec.crsCutoff) : "—", accent: false }
      : null,
    latestPnp
      ? { label: `Latest PNP cut-off · ${date(latestPnp.date)}`, value: latestPnp.crsCutoff != null ? String(latestPnp.crsCutoff) : "—", accent: false }
      : null,
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <>
      {/* 1. Editorial Hero & 4-Stat Quick Telemetry Strip */}
      <section aria-labelledby="updates-hero-title" className="container-page pt-12 pb-10 sm:pt-16 sm:pb-12">
        <p className="eyebrow">Draws &amp; updates</p>
        <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
          <h1 id="updates-hero-title" className="max-w-3xl font-normal tracking-[-0.03em] lg:col-span-7">
            Express Entry draws &amp; <span className="font-medium text-accent">policy updates</span>
          </h1>
          <div className="space-y-4 lg:col-span-5 lg:pb-1">
            <p className="text-[17px] leading-relaxed text-ink-muted">
              Express Entry rounds as published by IRCC, alongside dated policy changes explained in plain language.
            </p>
            <Link
              href={p("/tools/draw-checker")}
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>Check your score against recent draws</span>
              <ArrowUpRight />
            </Link>
          </div>
        </div>

        {stats.length > 0 && (
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-line pt-8 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-[13px] text-ink-muted">{s.label}</dt>
                <dd
                  className={`mt-1 text-4xl font-medium tracking-[-0.03em] tabular-nums ${
                    s.accent ? "text-accent" : "text-ink"
                  }`}
                >
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* 2. Featured Latest Draw & Draw Alerts Split Band */}
      <section aria-label="Latest draw and email alerts" className="container-inset mt-2">
        <div className="grid gap-5 lg:grid-cols-12">
          {latest && (
            <div className="band-deep flex flex-col justify-between gap-8 p-8 sm:p-11 lg:col-span-8">
              <div className="space-y-3">
                <p className="eyebrow font-mono">
                  Latest Express Entry draw · {roundLabel(latest.id)}
                </p>
                <h2 className="text-3xl font-medium tracking-[-0.025em] text-white sm:text-[34px] sm:leading-[1.18]">
                  {latest.category}
                </h2>
                <p className="text-[15px] text-white/80">Official IRCC Ministerial Instructions</p>
              </div>

              <dl className="grid gap-3.5 sm:grid-cols-3">
                <div className="rounded-[16px] border border-white/15 bg-white/[0.08] p-4 sm:p-5">
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
                    Draw date
                  </dt>
                  <dd className="mt-1 text-[20px] font-semibold text-white">
                    <time dateTime={latest.date}>{date(latest.date)}</time>
                  </dd>
                </div>
                <div className="rounded-[16px] border border-white/15 bg-white/[0.08] p-4 sm:p-5">
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
                    Invitations
                  </dt>
                  <dd className="mt-1 font-mono text-[22px] font-medium tabular-nums text-white">
                    {latest.itas.toLocaleString("en-CA")}
                  </dd>
                </div>
                <div className="rounded-[16px] border border-white/25 bg-white/[0.12] p-4 sm:p-5">
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
                    CRS cut-off
                  </dt>
                  <dd className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-white">
                    {latest.crsCutoff ?? "n/a"}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link href={p("/tools/draw-checker")} className="btn bg-white text-deep hover:bg-rose-soft hover:text-dark">
                  <span>Compare my CRS score</span>
                  <ArrowUpRight />
                </Link>
                <a
                  href={latest.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-rose-soft underline hover:text-white"
                >
                  <span>Source: Official IRCC rounds</span>
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          )}

          <div
            id="alerts"
            className={`band-dark flex flex-col justify-between gap-7 p-8 sm:p-11 ${
              latest ? "lg:col-span-4" : "lg:col-span-12"
            }`}
          >
            <div className="space-y-3">
              <p className="eyebrow font-mono">Draw alerts</p>
              <h2 className="text-[28px] leading-[1.2] font-normal tracking-[-0.02em] text-white">
                Get notified after the next round
              </h2>
              <p className="text-[15px] leading-relaxed text-white/75">
                Receive a plain-language summary whenever IRCC or Ontario posts new Express Entry or PNP cut-offs.
              </p>
            </div>
            <DrawAlertsForm idPrefix="up" layout="stacked" buttonLabel="Subscribe to draw alerts" />
          </div>
        </div>
      </section>

      {/* 3. CRS Cut-Offs Over Time Chart Panel */}
      <section aria-labelledby="history" className="container-inset panel mt-5 py-12 sm:mt-6 sm:py-14">
        <div className="container-page">
          <DrawHistoryChart draws={eeDraws} />
        </div>
      </section>

      {/* 4. Recent Express Entry Rounds Table */}
      {recentRounds.length > 0 && (
        <section aria-labelledby="recent-rounds-title" className="container-page mt-16 sm:mt-20">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Recent rounds</p>
              <h2 id="recent-rounds-title" className="mt-4">
                Latest IRCC Draws
              </h2>
            </div>
            <a
              href={IRCC.eeRounds}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>View full history on IRCC</span>
              <ArrowUpRight />
            </a>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Recent Express Entry draws table, scrolls sideways"
            className="mt-8 overflow-x-auto rounded-[18px] border border-line bg-bg"
          >
            <table className="w-full min-w-[46rem] border-collapse text-left">
              <caption className="sr-only">Recent Express Entry rounds published by IRCC</caption>
              <thead className="bg-dark text-white">
                <tr>
                  <th scope="col" className="px-6 py-4 text-[13px] font-semibold">Round</th>
                  <th scope="col" className="px-4 py-4 text-[13px] font-semibold">Date</th>
                  <th scope="col" className="px-4 py-4 text-[13px] font-semibold">Category</th>
                  <th scope="col" className="px-4 py-4 text-[13px] font-semibold">Invitations</th>
                  <th scope="col" className="px-4 py-4 text-[13px] font-semibold">CRS Cut-off</th>
                  <th scope="col" className="px-6 py-4 text-[13px] font-semibold">Source</th>
                </tr>
              </thead>
              <tbody>
                {recentRounds.map((d, i) => (
                  <tr key={d.id} className={`border-t border-line ${i % 2 === 1 ? "bg-muted" : "bg-bg"}`}>
                    <th scope="row" className="px-6 py-4 font-mono text-[13px] font-medium text-accent whitespace-nowrap">
                      {roundLabel(d.id)}
                    </th>
                    <td className="px-4 py-4 text-[14px] text-ink-muted whitespace-nowrap">
                      <time dateTime={d.date}>{date(d.date)}</time>
                    </td>
                    <td className="px-4 py-4 text-[15px] font-medium text-ink">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{d.category}</span>
                        <span className="rounded-full border border-line bg-bg px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-ink-muted">
                          {categoryBadge(d.category)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-[14px] tabular-nums text-ink">
                      {d.itas.toLocaleString("en-CA")}
                    </td>
                    <td className="px-4 py-4 font-mono text-[15px] font-semibold tabular-nums text-ink">
                      {d.crsCutoff ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-[14px] whitespace-nowrap">
                      <a
                        href={d.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                      >
                        <span>IRCC</span>
                        <ArrowUpRight />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-line bg-bg px-6 py-3.5 text-[12px] text-ink-muted">
              Showing {recentRounds.length} of {eeDraws.length} tracked Express Entry rounds from IRCC’s official rounds
              data. Provincial (OINP) updates link directly to ontario.ca.
            </p>
          </div>
        </section>
      )}

      {/* 5. Dated Policy Updates Feed Panel */}
      <section aria-labelledby="feed" className="container-inset panel mt-16 py-14 sm:mt-20 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow bg-bg">Policy updates</p>
              <h2 id="feed" className="mt-4">
                Dated Immigration Updates
              </h2>
            </div>

            <nav aria-label="Filter updates by goal" className="flex max-w-full flex-wrap gap-2">
              <Link
                href={p("/updates#feed")}
                aria-current={!activeGoal ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-bg px-4 text-[13px] font-medium text-ink no-underline transition-colors hover:border-ink aria-[current=page]:border-dark aria-[current=page]:bg-dark aria-[current=page]:text-white"
              >
                All
              </Link>
              {goals.map((g) => (
                <Link
                  key={g.slug}
                  href={`${p("/updates")}?goal=${g.slug}#feed`}
                  aria-current={activeGoal === g.slug ? "page" : undefined}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-bg px-4 text-[13px] font-medium text-ink no-underline transition-colors hover:border-ink aria-[current=page]:border-dark aria-[current=page]:bg-dark aria-[current=page]:text-white"
                >
                  {g.title}
                </Link>
              ))}
            </nav>
          </div>

          {feed.length === 0 ? (
            <div className="mt-8 rounded-[var(--radius-lg)] border border-line bg-bg p-8 text-center">
              <p className="text-lg font-medium text-ink">No policy updates for this goal yet.</p>
              <p className="mt-2 text-[15px] text-ink-muted">
                Browse all dated updates or subscribe to draw alerts above.
              </p>
              <Link href={p("/updates#feed")} className="btn btn-secondary mt-5">
                Show all updates
              </Link>
            </div>
          ) : (
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {feed.map((u) => (
                <li
                  key={u.slug}
                  className="group relative flex flex-col justify-between gap-6 rounded-[var(--radius-lg)] border border-line bg-bg p-7 shadow-[var(--shadow-card)] transition-colors hover:border-accent/40"
                >
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-muted px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
                        {u.goals[0] ? goalTitle(u.goals[0]) : "Update"}
                      </span>
                      <time dateTime={u.date} className="text-[12px] font-medium text-ink-muted">
                        {date(u.date)}
                      </time>
                    </div>
                    <h3 className="text-[20px] leading-[1.35] font-medium tracking-[-0.015em] text-ink">
                      <Link href={p(`/updates/${u.slug}`)} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">
                        {u.title}
                      </Link>
                    </h3>
                    <p className="text-[14px] leading-relaxed text-ink-muted">{u.summary}</p>
                    {u.whatItMeans && (
                      <div className="rounded-[14px] bg-muted p-4">
                        <p className="text-[13px] leading-snug text-ink">
                          <span className="font-semibold">What it means: </span>
                          {u.whatItMeans}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[14px] font-medium text-accent">Read update</span>
                    <span
                      aria-hidden
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-ink transition-colors group-hover:bg-dark group-hover:text-white"
                    >
                      <ArrowUpRight />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
