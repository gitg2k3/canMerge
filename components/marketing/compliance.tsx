// Required on program, tool and guide pages (§5.5, §13 C7).
import { disclaimers } from "@/lib/compliance/disclaimers";
import { isReviewCurrent, type Consultant, type OfficialSource, type Program } from "@/lib/data";
import { date } from "./sections";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function LastUpdated({ reviewedAt, reviewer }: { reviewedAt?: string; reviewer?: Consultant }) {
  if (!reviewedAt || !reviewer) return null;
  return (
    <p className="text-sm text-ink-muted">
      Last reviewed <time dateTime={reviewedAt}>{date(reviewedAt)}</time> by {reviewer.name}
      {reviewer.rcicNumber && <>, RCIC #{reviewer.rcicNumber}</>}
    </p>
  );
}

export function ReviewStatusBanner({ reviewedAt }: { reviewedAt?: string }) {
  if (isReviewCurrent(reviewedAt)) return null;
  return (
    <div
      role="note"
      className="flex flex-col gap-1.5 rounded-[14px] border border-warning bg-warning/10 px-4 py-3.5 text-[14px] text-ink sm:flex-row sm:items-center sm:gap-3"
    >
      <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-warning">
        Under review
      </span>
      <p>
        A licensed consultant hasn&apos;t reviewed this page in the last 90 days. Check the official sources below
        before you rely on it.
      </p>
    </div>
  );
}

export function ProgramStatusBanner({ status }: { status: Program["status"] }) {
  if (status === "open") return null;
  return (
    <p role="note" className="rounded-[var(--radius)] border border-danger bg-danger/5 p-4 text-[15px]">
      <strong>This program is {status === "paused" ? "paused" : "closed"}.</strong> It isn&apos;t accepting new applications right now. Book a call to talk through alternatives.
    </p>
  );
}

export function OfficialSources({ sources }: { sources: OfficialSource[] }) {
  return (
    <section aria-labelledby="sources-title" className="container-page mt-16">
      <h2 id="sources-title" className="text-2xl sm:text-3xl">Official sources</h2>
      <ul className="mt-4 space-y-2">
        {sources.map((s) => (
          <li key={s.url + s.label}><a href={s.url} {...ext} className="text-accent">{s.label}</a></li>
        ))}
      </ul>
    </section>
  );
}

export function Disclaimer({ kind, reviewedAt, reviewer }: { kind: "page" | "tool"; reviewedAt?: string; reviewer?: Consultant }) {
  const text =
    kind === "tool"
      ? disclaimers.toolResult
      : reviewedAt && reviewer?.rcicNumber
        ? disclaimers.programPage(date(reviewedAt), reviewer.name, reviewer.rcicNumber)
        : "General information only, not legal advice. This page is waiting for review by a licensed consultant.";
  return <p className="rounded-[var(--radius)] bg-muted p-4 text-sm text-ink-muted">{text}</p>;
}
