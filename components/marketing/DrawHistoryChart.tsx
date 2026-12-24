"use client";
// CRS cut-off over time by draw group (§6.11). Pure SVG — zero chart library.
// Styled in CanMerge's editorial crimson/charcoal/amber palette with accessible legend + table view.
import { useState } from "react";
import type { Draw } from "@/lib/data/types";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));

const formatMonth = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

const GROUPS = [
  { key: "pnp", label: "Provincial Nominee (PNP)", short: "PNP", color: "#6e0f14", match: (c: string) => /provincial nominee/i.test(c) },
  { key: "cec", label: "Canadian Experience Class (CEC)", short: "CEC", color: "#1d1d1f", match: (c: string) => /canadian experience class/i.test(c) },
  { key: "fr", label: "French-language proficiency", short: "French", color: "#c8161d", match: (c: string) => /french/i.test(c) },
  { key: "cat", label: "Category draws", short: "Category", color: "#9a6700", match: () => true },
] as const;

type GroupKey = (typeof GROUPS)[number]["key"];
const groupOf = (d: Draw) => GROUPS.find((g) => g.match(d.category))!;

export function DrawHistoryChart({ draws }: { draws: Draw[] }) {
  const [selected, setSelected] = useState<"all" | GroupKey>("all");

  const pts = draws
    .filter((d) => d.program === "EE" && d.crsCutoff != null)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (pts.length < 2) return <p className="text-ink-muted">Not enough draws to chart yet.</p>;

  const visibleSeries = GROUPS.map((g) => ({
    ...g,
    pts: pts.filter((d) => groupOf(d).key === g.key),
  })).filter((s) => s.pts.length > 0 && (selected === "all" || s.key === selected));

  const visiblePts = visibleSeries.flatMap((s) => s.pts);
  const W = 960;
  const H = 310;
  const L = 52;
  const R = 20;
  const T = 18;
  const B = 42;
  const t0 = new Date(pts[0].date).getTime();
  const t1 = new Date(pts.at(-1)!.date).getTime();
  const ys = visiblePts.map((d) => d.crsCutoff!);
  const yMin = Math.floor((Math.min(...ys) - 25) / 100) * 100;
  const yMax = Math.ceil((Math.max(...ys) + 25) / 100) * 100;
  const x = (iso: string) => L + ((new Date(iso).getTime() - t0) / Math.max(1, t1 - t0)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - yMin) / Math.max(1, yMax - yMin)) * (H - T - B);
  const ticks = Array.from({ length: Math.max(2, (yMax - yMin) / 100 + 1) }, (_, i) => yMin + i * 100);

  const monthStops = Array.from({ length: 5 }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / 4;
    return { xPos: L + ((W - L - R) * i) / 4, label: formatMonth(new Date(t).toISOString()) };
  });

  const filters: { key: "all" | GroupKey; label: string }[] = [
    { key: "all", label: "All rounds" },
    ...GROUPS.filter((g) => pts.some((d) => groupOf(d).key === g.key)).map((g) => ({
      key: g.key,
      label: g.short,
    })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="eyebrow bg-bg">CRS history</p>
          <h2 id="history" className="mt-4">
            CRS cut-offs over time
          </h2>
        </div>

        <div role="group" aria-label="Filter chart by draw category" className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = selected === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(f.key)}
                className={`min-h-11 rounded-full border px-4 text-[13px] font-medium transition-colors ${
                  active
                    ? "border-dark bg-dark text-white"
                    : "border-line bg-bg text-ink hover:border-ink"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <figure className="rounded-[22px] border border-line bg-bg p-5 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-medium text-ink" aria-label="Legend">
            {visibleSeries.map((s) => (
              <li key={s.key} className="flex items-center gap-2">
                <span aria-hidden className="inline-block h-3 w-3 rounded-full" style={{ background: s.color }} />
                {s.label}
              </li>
            ))}
          </ul>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
            {formatMonth(pts[0].date)} – {formatMonth(pts.at(-1)!.date)} · Official IRCC data
          </p>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Express Entry CRS cut-off scores, ${formatDate(pts[0].date)} to ${formatDate(pts.at(-1)!.date)}. Full data in the table below.`}
        >
          <title id="draw-chart-title">
            {`Express Entry CRS cut-off scores, ${formatDate(pts[0].date)} to ${formatDate(pts.at(-1)!.date)}. Full data in the table below.`}
          </title>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--border)" />
              <text x={L - 10} y={y(v) + 4} textAnchor="end" fontSize="11" className="font-mono" fill="var(--text-muted)">
                {v}
              </text>
            </g>
          ))}
          {monthStops.map((m, idx) => (
            <text
              key={`${m.label}-${idx}`}
              x={m.xPos}
              y={H - 10}
              textAnchor={idx === 0 ? "start" : idx === monthStops.length - 1 ? "end" : "middle"}
              fontSize="11"
              className="font-mono"
              fill="var(--text-muted)"
            >
              {m.label}
            </text>
          ))}
          {visibleSeries.map((s) => (
            <g key={s.key}>
              {s.pts.length > 1 && (
                <polyline
                  points={s.pts.map((d) => `${x(d.date)},${y(d.crsCutoff!)}`).join(" ")}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
              {s.pts.map((d) => (
                <g key={d.id}>
                  <circle cx={x(d.date)} cy={y(d.crsCutoff!)} r="11" fill="transparent">
                    <title>{`${formatDate(d.date)} · ${d.category}: cut-off ${d.crsCutoff}, ${d.itas.toLocaleString("en-CA")} invitations`}</title>
                  </circle>
                  <circle
                    cx={x(d.date)}
                    cy={y(d.crsCutoff!)}
                    r="4.5"
                    fill={s.color}
                    stroke="#ffffff"
                    strokeWidth="2"
                    pointerEvents="none"
                  />
                </g>
              ))}
            </g>
          ))}
        </svg>

        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[13px] text-ink-muted">
          <span>Source: IRCC Express Entry rounds of invitations. Category draws include occupation-based and targeted rounds.</span>
        </figcaption>

        <details className="mt-3">
          <summary className="inline-flex min-h-11 items-center font-medium text-accent hover:underline">
            Show full chart data as a table
          </summary>
          <div tabIndex={0} role="region" aria-label="Draw data table" className="mt-3 max-h-80 overflow-auto rounded-[var(--radius)] border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-muted">
                <tr>
                  <th scope="col" className="p-3">Date</th>
                  <th scope="col" className="p-3">Draw</th>
                  <th scope="col" className="p-3">Invitations</th>
                  <th scope="col" className="p-3">Cut-off</th>
                </tr>
              </thead>
              <tbody>
                {[...visiblePts].reverse().map((d) => (
                  <tr key={d.id} className="border-t border-line">
                    <td className="p-3 whitespace-nowrap">{formatDate(d.date)}</td>
                    <td className="p-3">{d.category}</td>
                    <td className="p-3 font-mono tabular-nums">{d.itas.toLocaleString("en-CA")}</td>
                    <td className="p-3 font-mono font-medium tabular-nums">{d.crsCutoff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>
    </div>
  );
}
