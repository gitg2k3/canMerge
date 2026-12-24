// Server components for the Home & marketing sections (spec §4.4 inventory names).
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { disclaimers } from "@/lib/compliance/disclaimers";
import { IRCC, type Consultant, type Draw, type Faq, type Goal, type Program, type Update } from "@/lib/data";
import { ArrowRight, ArrowUpRight } from "./icons";

export const cad = (n: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
export const date = (iso: string) => new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

const sectionShell = {
  plain: "mt-20 sm:mt-28",
  panel: "container-inset panel mt-20 py-14 sm:mt-28 sm:py-20",
  deep: "container-inset band-deep mt-20 py-14 sm:mt-28 sm:py-20",
  dark: "container-inset band-dark mt-20 py-14 sm:mt-28 sm:py-20",
} as const;

/** `muted` = warm-stone rounded panel; `deep` = deep crimson band; `dark` = charcoal band. */
export function Section({ id, title, intro, eyebrow, action, muted, variant = muted ? "panel" : "plain", children }: {
  id: string;
  title: string;
  intro?: ReactNode;
  eyebrow?: string;
  action?: ReactNode;
  muted?: boolean;
  variant?: keyof typeof sectionShell;
  children: ReactNode;
}) {
  const isDark = variant === "deep" || variant === "dark";
  const soft = isDark ? "text-white/80" : "text-ink-muted";
  return (
    <section aria-labelledby={id} className={sectionShell[variant]}>
      <div className="container-page">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
            <h2 id={id}>{title}</h2>
            {intro && <p className={`measure mt-4 ${soft}`}>{intro}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}

export function ProofStrip({ rating, reviewCount, foundedYear, rcicCount }: { rating: number | null; reviewCount: number | null; foundedYear: number; rcicCount: number }) {
  const item = "flex flex-col justify-between rounded-[var(--radius-lg)] border border-line bg-bg px-5 py-4";
  return (
    <section aria-label="Why people trust us" className="container-page mt-6 sm:mt-8">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {rating !== null && reviewCount !== null && (
          <li className={item}>
            <span className="text-2xl font-medium tracking-tight sm:text-3xl">{rating.toFixed(1)} ★</span>
            <span className="mt-1 text-sm text-ink-muted">{reviewCount} Google reviews</span>
          </li>
        )}
        <li className={item}>
          <span className="text-2xl font-medium tracking-tight sm:text-3xl">Since {foundedYear}</span>
          <span className="mt-1 text-sm text-ink-muted">Brampton, Ontario</span>
        </li>
        <li className={item}>
          <span className="text-2xl font-medium tracking-tight sm:text-3xl">{rcicCount}</span>
          <span className="mt-1 text-sm text-ink-muted">Licensed consultants (RCIC)</span>
        </li>
        <li className={item}>
          <a href={IRCC.ciccRegister} {...ext} className="inline-flex items-center gap-1.5 font-semibold text-accent">
            <span>Check our licences</span>
            <ArrowUpRight />
          </a>
          <span className="mt-1 text-sm text-ink-muted">on the CICC public register</span>
        </li>
      </ul>
    </section>
  );
}

export function DrawCards({ draws, update, checkerHref, updatesHref }: { draws: Draw[]; update?: Update; checkerHref: string; updatesHref: string }) {
  const latest = (["EE", "OINP"] as const).map((prog) => draws.find((d) => d.program === prog)).filter((d): d is Draw => !!d);
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {latest.map((d) => (
        <article key={d.id} className="card flex flex-col p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="eyebrow">{d.program === "EE" ? "Express Entry" : "Ontario PNP"}</span>
            <time dateTime={d.date} className="text-sm text-ink-muted">{date(d.date)}</time>
          </div>
          <h3 className="mt-5">{d.category}</h3>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5">
            <div><dt className="text-xs uppercase tracking-[0.06em] text-ink-muted">Invitations</dt><dd className="mt-1 text-2xl font-medium tabular-nums">{d.itas.toLocaleString("en-CA")}</dd></div>
            <div><dt className="text-xs uppercase tracking-[0.06em] text-ink-muted">Score cut-off</dt><dd className="mt-1 text-2xl font-medium tabular-nums">{d.crsCutoff ?? "—"}</dd></div>
          </dl>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6 text-[15px]">
            {d.program === "EE" ? (
              <Link href={checkerHref} className="inline-flex items-center gap-1 font-semibold text-accent">
                <span>Would I have qualified?</span>
                <ArrowRight />
              </Link>
            ) : <span />}
            <a href={d.sourceUrl} {...ext} className="text-sm text-ink-muted underline hover:text-ink">Source</a>
          </div>
        </article>
      ))}
      {update && (
        <article className="band-dark flex flex-col p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="eyebrow">Policy update</span>
            <time dateTime={update.date} className="text-sm text-white/75">{date(update.date)}</time>
          </div>
          <h3 className="mt-5 text-white">{update.title}</h3>
          <p className="mt-3 text-[15px] text-white/80">{update.summary}</p>
          <Link href={updatesHref} className="mt-auto inline-flex items-center gap-2 pt-6 text-[15px] font-medium text-rose-soft no-underline hover:text-white">
            <span>All updates</span>
            <ArrowUpRight />
          </Link>
        </article>
      )}
    </div>
  );
}

export function GoalTiles({ goals, href }: { goals: Goal[]; programs?: Program[]; href: (path: string) => string }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {goals.map((g, idx) => (
        <li key={g.slug} className="group relative flex items-center gap-5 py-5 sm:py-6">
          <span aria-hidden className="hidden w-8 shrink-0 text-sm font-medium tabular-nums text-ink-muted sm:inline-block">
            {String(idx + 1).padStart(2, "0")}
          </span>
          <div className="flex-1">
            <h3 className="text-xl sm:text-2xl">
              {/* Stretched link: the whole row is clickable, one tab stop. */}
              <Link href={href(`/${g.slug}`)} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">{g.title}</Link>
            </h3>
            <p className="mt-1 text-[15px] text-ink-muted">{g.whoFor}</p>
          </div>
          <span aria-hidden className="btn-arrow bg-muted group-hover:border-accent group-hover:bg-accent group-hover:text-white">
            <ArrowUpRight />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Stepper({ steps, tone = "light" }: { steps: { title: string; body: string }[]; tone?: "light" | "deep" }) {
  const deep = tone === "deep";
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={
            deep
              ? "flex flex-col justify-between gap-6 rounded-[var(--radius-lg)] border border-white/15 bg-white/[0.07] p-6 sm:p-8"
              : "card flex flex-col gap-4 p-6 sm:p-8"
          }
        >
          <div className="flex items-center justify-between">
            <span
              aria-hidden
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                deep ? "bg-white text-deep" : "bg-dark text-white"
              }`}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span aria-hidden className={`h-px flex-1 ml-4 ${deep ? "bg-white/20" : "bg-line"}`} />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl">{s.title}</h3>
            <p className={`mt-2 text-[15px] ${deep ? "text-white/80" : "text-ink-muted"}`}>{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function PackageCards({ tiers, pricingHref }: { tiers: { name: string; from: number | null; inclusions: string[]; support: string }[]; pricingHref: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {tiers.map((t, idx) => {
        const featured = idx === 1;
        return (
          <article
            key={t.name}
            className={
              featured
                ? "band-dark flex flex-col p-6 sm:p-8"
                : "card flex flex-col p-6 sm:p-8"
            }
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className={featured ? "text-white" : "text-ink"}>{t.name}</h3>
              {featured && <span className="eyebrow">Most popular</span>}
            </div>
            <p className={`mt-4 text-3xl font-medium tracking-tight sm:text-4xl ${featured ? "text-white" : "text-ink"}`}>
              {t.from !== null ? (
                <>
                  <span className={`text-base font-normal ${featured ? "text-white/75" : "text-ink-muted"}`}>from </span>
                  {cad(t.from)}
                </>
              ) : "Quote on request"}
            </p>
            <p className={`mt-1 text-sm ${featured ? "text-white/75" : "text-ink-muted"}`}>Professional fee + tax. Government fees separate.</p>
            <ul className={`mt-6 space-y-2.5 border-t pt-6 text-[15px] ${featured ? "border-white/15 text-white/90" : "border-line text-ink"}`}>
              {t.inclusions.map((i) => (
                <li key={i} className="flex gap-2.5">
                  <span aria-hidden className={featured ? "text-rose-soft" : "text-success"}>✓</span>
                  <span>{i}</span>
                </li>
              ))}
            </ul>
            <p className={`mt-5 text-sm ${featured ? "text-white/75" : "text-ink-muted"}`}>Support: {t.support}</p>
            <div className="mt-auto pt-6">
              <Link
                href={pricingHref}
                className={featured ? "btn w-full bg-white text-dark hover:bg-rose-soft" : "btn btn-secondary w-full"}
              >
                <span>See full pricing</span>
                <ArrowUpRight />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function ComparisonTable({ rows }: { rows: { label: string; withUs: string; alone: string }[] }) {
  return (
    <div tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways" className="overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-bg">
      <table className="w-full min-w-[36rem] border-collapse text-left text-[15px] sm:text-base">
        <thead className="bg-dark text-white">
          <tr>
            <th scope="col" className="p-4 sm:p-5"><span className="sr-only">Topic</span></th>
            <th scope="col" className="p-4 font-medium sm:p-5">With CanMerge</th>
            <th scope="col" className="p-4 font-medium text-white/80 sm:p-5">On your own</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-line transition-colors hover:bg-muted/60">
              <th scope="row" className="p-4 font-semibold sm:p-5">{r.label}</th>
              <td className="p-4 sm:p-5">{r.withUs}</td>
              <td className="p-4 text-ink-muted sm:p-5">{r.alone}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const initials = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

export function Avatar({ c, size = 64, tone = "dark" }: { c: Consultant; size?: number; tone?: "dark" | "muted" }) {
  // TODO(CanMerge): real headshots via next/image once supplied.
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${
        tone === "muted"
          ? "border border-line bg-muted text-ink"
          : "bg-dark text-white"
      } ${size >= 120 ? "text-4xl tracking-tight" : "text-base"}`}
    >
      {initials(c.name)}
    </span>
  );
}

/** C6: only licensed consultants get a booking link; others are labelled as not giving advice. */
export function ConsultantCard({ c, profileHref, bookHref }: { c: Consultant; profileHref: string; bookHref: string }) {
  const avatarSize = c.isLicensed ? 152 : 136;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-bg transition-colors hover:border-accent">
      <div className="flex flex-1 items-center justify-center px-6 py-8">
        <div
          style={{ width: avatarSize, height: avatarSize }}
          className="flex items-center justify-center overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-[1.02]"
        >
          {c.photo ? (
            <Image src={c.photo} alt={c.name} width={avatarSize} height={avatarSize} className="h-full w-full object-cover" />
          ) : (
            <Avatar c={c} size={avatarSize} tone={c.isLicensed ? "dark" : "muted"} />
          )}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line p-5">
        <div className="min-w-0">
          <h3 className="text-[18px] font-medium leading-snug text-ink">
            <Link href={profileHref} className="text-ink no-underline after:absolute after:inset-0 group-hover:text-accent">
              {c.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">{c.title}</p>
          {c.isLicensed && c.rcicNumber ? (
            <p className="relative z-10 mt-2 text-[13px] text-ink-muted">
              <span className="font-medium text-accent">RCIC #{c.rcicNumber}</span> ·{" "}
              <a href={c.registerUrl} {...ext} className="font-medium text-accent hover:underline">Verify</a>
              {" · "}
              <Link href={bookHref} className="font-medium text-ink underline hover:text-accent">Book</Link>
            </p>
          ) : (
            <p className="mt-2 text-[12px] text-ink-muted">Does not provide immigration advice.</p>
          )}
          <p className="mt-1 text-[12px] text-ink-muted">Speaks {c.languages.join(", ")}</p>
        </div>
        <span aria-hidden className="btn-arrow h-[42px] w-[42px] shrink-0 bg-muted group-hover:border-accent group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight />
        </span>
      </div>
    </article>
  );
}

export { StoryCard } from "./StoryCard";

export function StoriesNote() {
  return <p className="mt-6 text-sm text-ink-muted">{disclaimers.stories}</p>;
}

/** Native <details> accordion (no JS) + FAQPage JSON-LD. */
export function FAQAccordion({ faqs }: { faqs: Faq[] }) {
  return (
    <>
      <div className="divide-y divide-line rounded-[var(--radius-lg)] border border-line bg-bg px-5 sm:px-8">
        {faqs.map((f) => (
          <details key={f.question} className="group py-2">
            <summary className="flex items-center justify-between gap-4 py-4 text-lg font-medium text-ink">
              <span>{f.question}</span>
              <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xl leading-none transition-transform group-open:rotate-45 group-open:bg-dark group-open:text-white">+</span>
            </summary>
            <p className="pb-5 text-[15px] text-ink-muted">{f.answer}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }}
      />
    </>
  );
}

export function ToolCards({ tools }: { tools: { title: string; body: string; href: string }[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {tools.map((t, idx) => {
        const dark = idx === 0 || idx === 3;
        return (
          <li
            key={t.href}
            className={`card group relative flex min-h-[240px] flex-col justify-between rounded-[var(--radius-lg)] p-6 sm:p-7 transition-transform hover:-translate-y-0.5 ${
              idx === 0
                ? "band-deep border-transparent"
                : dark
                  ? "band-dark border-transparent"
                  : "bg-muted"
            }`}
          >
            <div>
              <span className={`text-xs font-medium uppercase tracking-[0.08em] ${dark ? "text-rose-soft" : "text-accent"}`}>
                Calculator {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className={`mt-3 text-xl ${dark ? "text-white" : "text-ink"}`}>
                <Link href={t.href} className={`no-underline after:absolute after:inset-0 ${dark ? "text-white" : "text-ink group-hover:text-accent"}`}>{t.title}</Link>
              </h3>
              <p className={`mt-2 text-[15px] ${dark ? "text-white/80" : "text-ink-muted"}`}>{t.body}</p>
            </div>
            <span
              aria-hidden
              className={`btn-arrow mt-6 self-end ${
                dark
                  ? "border-white/25 bg-white/10 text-white group-hover:border-white group-hover:bg-white group-hover:text-dark"
                  : "bg-bg group-hover:border-accent group-hover:bg-accent group-hover:text-white"
              }`}
            >
              <ArrowUpRight />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Google rating summary (§4.4). Renders only once the backend supplies cached Places data, with attribution. */
export function ReviewsWidget({ rating, count }: { rating: number | null; count: number | null }) {
  if (rating === null || count === null) return null;
  return (
    <div className="mt-8 inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-bg px-5 py-2.5 text-[15px]">
      <span className="font-semibold text-ink">{rating.toFixed(1)} ★</span>
      <span className="text-ink-muted">from {count} Google reviews</span>
    </div>
  );
}
