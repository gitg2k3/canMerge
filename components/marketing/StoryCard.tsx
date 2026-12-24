import Link from "next/link";
import type { Story } from "@/lib/data/types";
import { ArrowUpRight } from "./icons";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));

export function StoryCard({
  s,
  programTitle,
  href,
  headingLevel = "h3",
}: {
  s: Story;
  programTitle: string;
  href?: string;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const lastEvent = s.timeline.at(-1);

  return (
    <article className="group relative flex h-full flex-col justify-between gap-5 rounded-[var(--radius-lg)] border border-line bg-bg p-5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-accent/40 hover:bg-rose-soft/25">
      <div className="flex flex-col gap-3.5">
        <div className="flex min-h-[196px] flex-col justify-between gap-4 rounded-[16px] bg-muted p-5 transition-colors duration-300 group-hover:bg-bg/90">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
              {s.originCountry} → Canada
            </span>
            {lastEvent ? (
              <time dateTime={lastEvent.date} className="text-[12px] font-medium text-ink-muted">
                {formatDate(lastEvent.date)}
              </time>
            ) : (
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-brand" />
            )}
          </div>
          <div>
            <span aria-hidden className="block font-serif text-3xl leading-none font-bold text-accent">
              “
            </span>
            <blockquote className="mt-1 line-clamp-4 text-[15px] leading-[1.55] text-ink">
              {s.quote}
            </blockquote>
          </div>
        </div>

        <div className="px-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-accent">
            {programTitle}
          </p>

          <Heading className="mt-2 text-[20px] leading-[1.35] font-medium tracking-[-0.015em] text-ink">
            {href ? (
              <Link href={href} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">
                {s.outcomeLine}
              </Link>
            ) : (
              s.outcomeLine
            )}
          </Heading>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 px-1 pt-1">
        <div className="min-w-0 text-[14px]">
          <p className="font-semibold text-ink">{s.displayName}</p>
          <p className="text-[13px] text-ink-muted">
            {s.originCountry} · {s.language}
          </p>
        </div>
        {href && (
          <span
            aria-hidden
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border border-line/60 bg-muted text-ink transition-colors duration-300 group-hover:border-dark group-hover:bg-dark group-hover:text-white"
          >
            <ArrowUpRight />
          </span>
        )}
      </div>
    </article>
  );
}
