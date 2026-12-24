"use client";
import Link from "next/link";
import { useState } from "react";
import type { Story } from "@/lib/data";
import { ArrowRight, ArrowUpRight } from "./icons";

export interface SpotlightStory {
  story: Story;
  programTitle: string;
  href: string;
  consultantLabel?: string | null;
}

const formatMonth = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

/**
 * Finovate-style split Testimonial + Outcome Metric carousel for consented client stories (C3).
 */
export function StorySpotlight({
  items,
  storiesHref,
  showAllLink = true,
}: {
  items: SpotlightStory[];
  storiesHref: string;
  showAllLink?: boolean;
}) {
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;
  const active = items[index] ?? items[0];
  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);
  const timelineCount = active.story.timeline.length;
  const timelineSummary = active.story.timeline
    .slice(0, 3)
    .map((t) => `${formatMonth(t.date)} ${t.label.toLowerCase()}`)
    .join(" · ");

  return (
    <div data-reveal="up" className="overflow-hidden rounded-[var(--radius-lg)] bg-dark text-white shadow-[var(--shadow-float)]">
      <div className="grid lg:grid-cols-12" aria-live="polite">
        <div className="flex flex-col justify-between gap-8 p-7 sm:p-10 lg:col-span-7 lg:p-11">
          <div>
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
              Featured experience
            </span>
            <span aria-hidden className="mt-5 block font-serif text-5xl leading-none font-bold text-rose-soft">
              “
            </span>
            <blockquote key={index} className="swap-in mt-2 text-xl leading-[1.5] font-normal tracking-[-0.015em] text-white sm:text-[23px]">
              {active.story.quote}
            </blockquote>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
            <div key={index} className="swap-in min-w-0">
              <p className="text-[15px] font-semibold text-white">{active.story.displayName}</p>
              <p className="mt-0.5 text-[13px] text-white/75">
                From {active.story.originCountry} · {active.story.language}
                {active.consultantLabel ? ` · Guided by ${active.consultantLabel}` : ""}
              </p>
            </div>

            {items.length > 1 && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous story"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-white hover:bg-white hover:text-dark"
                >
                  <span className="rotate-180">
                    <ArrowRight />
                  </span>
                </button>
                <span className="px-1 font-mono text-[12px] font-medium tabular-nums text-white/80">
                  {index + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next story"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-white hover:bg-white hover:text-dark"
                >
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="band-deep flex flex-col justify-between gap-7 rounded-none p-7 sm:p-10 lg:col-span-5 lg:p-11">
          <div key={index} className="swap-in space-y-3.5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
              Pathway &amp; outcome
            </p>
            <p className="text-[18px] font-medium text-white/90">{active.programTitle}</p>
            <p className="text-[24px] leading-[1.3] font-medium tracking-[-0.02em] text-white sm:text-[26px]">
              {active.story.outcomeLine}
            </p>
            {timelineCount > 0 && (
              <div className="rounded-[14px] border border-white/15 bg-white/[0.08] p-4">
                <p className="font-mono text-[20px] font-medium text-rose-soft tabular-nums">
                  {timelineCount} {timelineCount === 1 ? "Milestone" : "Milestones"}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-white/80">{timelineSummary}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href={active.href} className="btn bg-white text-deep hover:bg-rose-soft hover:text-dark">
              <span>Read full story</span>
              <ArrowUpRight />
            </Link>
            {showAllLink && (
              <Link href={storiesHref} className="btn border border-white/30 text-white hover:border-white hover:bg-white/10">
                All stories
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
