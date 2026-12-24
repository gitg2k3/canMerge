"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "./icons";

/** 404 search over goal and program titles (§6.16). shortcut: title match only; full-text search comes with the backend. */
export function SiteSearch({ items, label }: { items: { title: string; href: string }[]; label: string }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const hits = needle ? items.filter((i) => i.title.toLowerCase().includes(needle)).slice(0, 8) : [];
  return (
    <div className="mt-8 max-w-xl">
      <label htmlFor="site-q" className="block text-[14px] font-medium text-ink">
        {label}
      </label>
      <input
        id="site-q"
        type="search"
        value={q}
        placeholder="Try Express Entry, study permit, or citizenship…"
        onChange={(e) => setQ(e.target.value)}
        className="mt-2 block min-h-12 w-full rounded-[14px] border border-line bg-bg px-4 py-3 text-[15px] text-ink transition-colors hover:border-ink focus:border-accent"
      />
      <p aria-live="polite" className="sr-only">
        {needle ? `${hits.length} results` : ""}
      </p>
      {hits.length > 0 && (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-[16px] border border-line bg-bg shadow-[var(--shadow-card)]">
          {hits.map((h) => (
            <li key={h.href}>
              <Link
                href={h.href}
                className="flex items-center justify-between px-4 py-3 text-[15px] font-medium text-ink no-underline transition-colors hover:bg-muted/60 hover:text-accent"
              >
                <span>{h.title}</span>
                <ArrowUpRight />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
