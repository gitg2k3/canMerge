// Goal hub + program page components (§4.4).
import Link from "next/link";
import type { ReactNode } from "react";
import { IRCC, tierNames, type GovFee, type Package, type Program } from "@/lib/data";
import { PrintButton } from "./PrintButton";
import { Tabs } from "./Tabs";
import { cad } from "./sections";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function FeeValue({ fee }: { fee?: GovFee }) {
  return fee?.amountCad != null ? <>{cad(fee.amountCad)}</> : <a href={fee?.sourceUrl ?? IRCC.fees} {...ext} className="text-accent">See IRCC fee list</a>;
}

/** Finovate-style rounded warm-stone subpage hero. Visible on first paint (no fade-in). */
export function PageHero({ eyebrow, title, intro, children }: { eyebrow?: ReactNode; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="container-inset panel mt-3 mb-8 py-10 sm:mt-4 sm:mb-12 sm:py-14">
      <div className="container-page">
        {eyebrow && <div className="mb-4 text-[14px] text-ink-muted">{eyebrow}</div>}
        <h1 className="max-w-4xl">{title}</h1>
        {intro && <div className="measure mt-4 text-ink-muted sm:text-xl">{intro}</div>}
        {children && <div className="mt-7 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap gap-x-2">
        {items.map((it, i) => (
          <li key={it.label} className="flex gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href ? <Link href={it.href} className="text-ink-muted hover:text-accent">{it.label}</Link> : <span aria-current="page">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export const breadcrumbLd = (items: { label: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: it.url })),
});

/** Same fields for every program, one tab each (Margam pattern, §6.3 #2). */
export function ProgramTabs({ programs, fees, href }: { programs: Program[]; fees: GovFee[]; href: (p: Program) => string }) {
  return (
    <Tabs
      label="Compare programs"
      tabs={programs.map((p) => ({
        id: p.slug,
        title: p.title,
        panel: (
          <div className="card p-6 sm:p-8">
            <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Item label="Who it's for">{p.whoFor}</Item>
              <Item label="Key requirement">{p.eligibility[0]?.text ?? "See the program page"}</Item>
              <Item label="Government fee"><FeeValue fee={fees.find((f) => f.id === p.govFeeRefs[0])} /></Item>
              <Item label="Typical processing">{p.processingNote} <a href={IRCC.processingTimes} {...ext} className="text-accent">IRCC processing times</a></Item>
              <Item label="Status">{p.permanent ? "Permanent residence" : "Temporary"}{p.status !== "open" && ` · ${p.status}`}</Item>
            </dl>
            <Link href={href(p)} className="btn btn-secondary mt-6">Read about {p.title}</Link>
          </div>
        ),
      }))}
    />
  );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">{label}</dt>
      <dd className="mt-1.5 text-[15px] leading-snug text-ink">{children}</dd>
    </div>
  );
}

export function AtAGlanceCard({ program, fee }: { program: Program; fee?: GovFee }) {
  return (
    <section aria-labelledby="glance-title" className="container-page mt-6">
      <div className="rounded-[24px] border border-line bg-bg p-6 shadow-[var(--shadow-card)] sm:p-8">
        <h2 id="glance-title" className="text-[22px] font-medium tracking-[-0.015em] text-ink">At a glance</h2>
        <dl className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          <Item label="Who it's for">{program.whoFor}</Item>
          <Item label="Type">{program.permanent ? "Permanent residence" : "Temporary status"}</Item>
          <Item label="Government fee"><FeeValue fee={fee} /></Item>
          <Item label="Processing">{program.processingNote} <a href={IRCC.processingTimes} {...ext} className="text-accent">Check IRCC processing times</a></Item>
          <Item label="Funds">{program.fundsNote ?? "Depends on your situation; we confirm it in the consultation."}</Item>
        </dl>
      </div>
    </section>
  );
}

export function EligibilityChecklist({ items }: { items: Program["eligibility"] }) {
  return (
    <ul className="measure space-y-3">
      {items.map((it) => (
        <li key={it.text} className="flex gap-3">
          <span aria-hidden className="mt-1 text-success">✓</span>
          <span>{it.text} <a href={it.sourceUrl} {...ext} className="whitespace-nowrap text-[15px] text-accent">Official source</a></span>
        </li>
      ))}
    </ul>
  );
}

/** "Download PDF" prints only this checklist (print stylesheet in globals.css). */
export function DocumentChecklist({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="print-area">
      <p className="hidden print:block print:text-xl print:font-bold">{title}: document checklist</p>
      <ul className="measure space-y-2">
        {items.map((d) => (
          <li key={d} className="flex gap-3"><span aria-hidden>☐</span>{d}</li>
        ))}
      </ul>
      <PrintButton className="btn btn-secondary mt-6 print:hidden">Download checklist (PDF)</PrintButton>
    </div>
  );
}

export function PackageTable({ packages, programs }: { packages: Package[]; programs: Program[] }) {
  if (!packages.length) return <p className="text-ink-muted">Packages for this goal are quoted after a consultation.</p>;
  const byProgram = programs.filter((p) => packages.some((x) => x.program === p.slug));
  const tiers = Object.keys(tierNames) as Package["tier"][];
  return (
    <div tabIndex={0} role="region" aria-label="Package prices, scrolls sideways" className="overflow-x-auto rounded-[var(--radius-lg)] border border-line">
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <caption className="sr-only">Professional fees by program and package, in CAD, plus tax</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className="p-4">Program</th>
            {tiers.map((t) => <th key={t} scope="col" className="p-4">{tierNames[t]}</th>)}
          </tr>
        </thead>
        <tbody>
          {byProgram.map((p) => (
            <tr key={p.slug} className="border-t border-line">
              <th scope="row" className="p-4 font-semibold">{p.title}</th>
              {tiers.map((t) => {
                const pkg = packages.find((x) => x.program === p.slug && x.tier === t);
                return <td key={t} className="p-4">{pkg ? cad(pkg.priceCad) : "—"}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="measure list-decimal space-y-2 pl-6">
      {items.map((m) => <li key={m}>{m}</li>)}
    </ol>
  );
}
