"use client";
import { useState } from "react";
import type { Faq } from "@/lib/data/types";

/** Client-side search + category filter over FAQ groups (§6.13). */
export function FaqSearch({ groups }: { groups: { title: string; faqs: Faq[] }[] }) {
  const [q, setQ] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>("all");
  const needle = q.trim().toLowerCase();

  const shown = groups
    .filter((g) => activeGroup === "all" || g.title === activeGroup)
    .map((g) => ({
      ...g,
      faqs: g.faqs.filter((f) => !needle || `${f.question} ${f.answer}`.toLowerCase().includes(needle)),
    }))
    .filter((g) => g.faqs.length);
  const total = shown.reduce((n, g) => n + g.faqs.length, 0);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="max-w-2xl">
          <label htmlFor="faq-q" className="sr-only">
            Search questions
          </label>
          <input
            id="faq-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search questions (fees, Express Entry, timelines, privacy)…"
            className="block min-h-[52px] w-full rounded-full border border-line bg-bg px-6 py-3 text-[15px] text-ink placeholder:text-ink-muted focus:border-accent"
          />
          <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink-muted">
            {needle ? `${total} matching ${total === 1 ? "question" : "questions"}` : ""}
          </p>
        </div>

        <div role="group" aria-label="Filter FAQ topics" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={activeGroup === "all"}
            onClick={() => setActiveGroup("all")}
            className={`min-h-11 rounded-full border px-4 text-[13px] font-medium transition-colors ${
              activeGroup === "all"
                ? "border-dark bg-dark text-white"
                : "border-line bg-bg text-ink hover:border-ink"
            }`}
          >
            All topics
          </button>
          {groups.map((g) => (
            <button
              key={g.title}
              type="button"
              aria-pressed={activeGroup === g.title}
              onClick={() => setActiveGroup(g.title)}
              className={`min-h-11 rounded-full border px-4 text-[13px] font-medium transition-colors ${
                activeGroup === g.title
                  ? "border-dark bg-dark text-white"
                  : "border-line bg-bg text-ink hover:border-ink"
              }`}
            >
              {g.title}
            </button>
          ))}
        </div>
      </div>

      {shown.map((g) => (
        <section key={g.title} className="space-y-4">
          <h2 className="font-mono text-[12px] font-semibold uppercase tracking-[0.07em] text-accent">
            {g.title}
          </h2>
          <div className="divide-y divide-line rounded-[24px] border border-line bg-bg px-6 sm:px-8">
            {g.faqs.map((f) => (
              <details key={f.question} className="group py-2" open={!!needle}>
                <summary className="flex items-center justify-between gap-4 py-4 text-[17px] font-medium text-ink">
                  <span>{f.question}</span>
                  <span
                    aria-hidden
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-lg leading-none transition-transform group-open:rotate-45 group-open:bg-dark group-open:text-white"
                  >
                    +
                  </span>
                </summary>
                <p className="measure pb-5 text-[15px] leading-relaxed text-ink-muted">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      {!shown.length && (
        <div className="rounded-[20px] border border-line bg-bg p-8 text-center">
          <p className="text-[16px] text-ink">
            No questions match. Try another word, or{" "}
            <a href="#contact" className="font-medium text-accent">
              ask us
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}
