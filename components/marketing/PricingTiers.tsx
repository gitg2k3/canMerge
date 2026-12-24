"use client";
import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import type { PackageTier } from "@/lib/data/types";
import { ArrowUpRight } from "./icons";

export interface PricingTierCardData {
  tier: PackageTier;
  name: string;
  priceCad: number | null;
  supportLabel: string;
  milestonesLabel: string | null;
  inclusions: string[];
  ctaLabel: string;
  ctaHref: string;
}

export interface PricingGoalGroup {
  slug: string;
  chipLabel: string;
  title: string;
  tiers: PricingTierCardData[];
}

const fmtCad = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

export function PricingTiers({ groups, defaultSlug }: { groups: PricingGoalGroup[]; defaultSlug?: string }) {
  const initialIndex = Math.max(0, groups.findIndex((g) => g.slug === defaultSlug));
  const [active, setActive] = useState(initialIndex);
  const base = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = groups.length - 1;
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = next < 0 ? last : next > last ? 0 : next;
    setActive(target);
    tabRefs.current[target]?.focus();
  };

  if (!groups.length) {
    return (
      <p className="rounded-[var(--radius-lg)] border border-line bg-bg p-6 text-ink-muted">
        Package fees are quoted in writing after your consultation.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow bg-bg">Service tiers</p>
          <h2 id="packages-title" className="mt-4">
            Ways to Work With Us
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter service tiers by immigration goal"
          onKeyDown={onKeyDown}
          className="flex max-w-full flex-wrap gap-2"
        >
          {groups.map((g, i) => (
            <button
              key={g.slug}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`${base}-tab-${g.slug}`}
              aria-selected={i === active}
              aria-controls={`${base}-panel-${g.slug}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className="min-h-11 shrink-0 rounded-full border border-line bg-bg px-4 text-[13px] font-medium text-ink transition-colors hover:border-ink aria-selected:border-dark aria-selected:bg-dark aria-selected:text-white sm:px-5 sm:text-[14px]"
            >
              {g.chipLabel}
            </button>
          ))}
        </div>
      </div>

      {groups.map((g, i) => (
        <div
          key={g.slug}
          role="tabpanel"
          id={`${base}-panel-${g.slug}`}
          aria-labelledby={`${base}-tab-${g.slug}`}
          hidden={i !== active}
          tabIndex={0}
          className="mt-8 sm:mt-10"
        >
          <div className="grid gap-6 md:grid-cols-3">
            {g.tiers.map((t) => {
              const featured = t.tier === "guided";
              const isFull = t.tier === "full_service";
              return (
                <article
                  key={`${g.slug}-${t.tier}`}
                  className={
                    featured
                      ? "flex flex-col rounded-[var(--radius-lg)] border border-dark-2 bg-dark p-7 text-white shadow-[var(--shadow-float)] sm:p-8"
                      : "flex flex-col rounded-[var(--radius-lg)] border border-line bg-bg p-7 text-ink shadow-[var(--shadow-card)] sm:p-8"
                  }
                >
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className={`text-[22px] font-medium tracking-[-0.015em] ${featured ? "text-white" : "text-ink"}`}>
                        {t.name}
                      </h3>
                      {featured ? (
                        <span className="shrink-0 rounded-full border border-white/25 bg-dark-2 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-white">
                          Most popular
                        </span>
                      ) : (
                        <span
                          className={`shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.06em] ${
                            isFull ? "text-accent" : "text-ink-muted"
                          }`}
                        >
                          {t.supportLabel}
                        </span>
                      )}
                    </div>

                    <div className="mt-5">
                      {t.priceCad !== null ? (
                        <p className="flex flex-wrap items-baseline gap-1.5">
                          <span className={`text-sm ${featured ? "text-white/75" : "text-ink-muted"}`}>from</span>
                          <span
                            className={`text-[40px] font-medium leading-none tracking-[-0.03em] tabular-nums ${
                              featured ? "text-white" : "text-ink"
                            }`}
                          >
                            {fmtCad(t.priceCad)}
                          </span>
                          <span
                            className={`font-mono text-[12px] font-medium uppercase ${
                              featured ? "text-white/70" : "text-ink-muted"
                            }`}
                          >
                            CAD
                          </span>
                        </p>
                      ) : (
                        <p className={`text-2xl font-medium ${featured ? "text-white" : "text-ink"}`}>Quote on request</p>
                      )}
                      <p className={`mt-2 text-[13px] leading-snug ${featured ? "text-white/75" : "text-ink-muted"}`}>
                        {featured && t.milestonesLabel
                          ? `${t.supportLabel} · ${t.milestonesLabel}`
                          : "Professional fee + tax. Government fees separate."}
                      </p>
                    </div>

                    <div className={`my-6 h-px ${featured ? "bg-white/15" : "bg-line"}`} />

                    <ul className="space-y-3 text-[15px]">
                      {t.inclusions.map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check
                            size={17}
                            strokeWidth={2.2}
                            aria-hidden
                            className={`mt-0.5 shrink-0 ${featured ? "text-rose-soft" : "text-ink"}`}
                          />
                          <span className={featured ? "text-white/90" : "text-ink"}>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-2">
                    <Link
                      href={t.ctaHref}
                      className={
                        featured
                          ? "btn w-full bg-white text-dark hover:bg-rose-soft"
                          : isFull
                            ? "btn btn-primary w-full"
                            : "btn btn-secondary w-full"
                      }
                    >
                      <span>{t.ctaLabel}</span>
                      <ArrowUpRight />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
