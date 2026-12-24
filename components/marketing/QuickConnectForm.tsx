"use client";
import { useState, type FormEvent } from "react";
import { ConsentCheckbox, FormStatus } from "@/components/forms/fields";
import { ApiError, sendContact } from "@/lib/api";
import { ArrowUpRight } from "./icons";

const inputCls =
  "mt-1.5 block w-full rounded-[var(--radius)] border border-line bg-muted px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted focus:border-accent focus:bg-bg focus:outline-none";

/**
 * Compact Paper-styled consultation request form for the Pre-Footer "Let's Connect" card.
 * Wired to POST /api/contact with explicit privacy consent (C11) and no document uploads (v1.1).
 */
export function QuickConnectForm({ goals }: { goals: { slug: string; title: string }[] }) {
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await sendContact({
        contact: {
          name: String(f.get("name") ?? ""),
          email: String(f.get("email") ?? ""),
          phone: String(f.get("phone") ?? ""),
        },
        consent: { privacy },
        goal: String(f.get("goal") ?? ""),
        message: String(f.get("message") ?? ""),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please call or WhatsApp us instead.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-[var(--radius-lg)] bg-bg p-7 text-ink sm:p-8">
        <FormStatus
          success={
            <div>
              <p className="eyebrow">Request received</p>
              <h3 className="mt-4 text-2xl font-medium text-ink">Thanks, we&apos;ve got your note</h3>
              <p className="mt-2 text-[15px] text-ink-muted">
                Our Brampton office will reply within one business day. For immediate assistance, call or WhatsApp us using the channels on this panel.
              </p>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Schedule consultation"
      className="rounded-[var(--radius-lg)] bg-bg p-6 text-ink shadow-float sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pf-name" className="text-[13px] font-medium text-ink">
            Your name <span aria-hidden className="text-danger">*</span>
          </label>
          <input id="pf-name" name="name" type="text" autoComplete="name" required placeholder="Full name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="pf-email" className="text-[13px] font-medium text-ink">
            Email address <span aria-hidden className="text-danger">*</span>
          </label>
          <input id="pf-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className={inputCls} />
        </div>
        <div>
          <label htmlFor="pf-phone" className="text-[13px] font-medium text-ink">
            Phone or WhatsApp
          </label>
          <input id="pf-phone" name="phone" type="tel" autoComplete="tel" placeholder="+1 (647) 000-0000" className={inputCls} />
        </div>
        <div>
          <label htmlFor="pf-goal" className="text-[13px] font-medium text-ink">
            Immigration goal
          </label>
          <select id="pf-goal" name="goal" className={inputCls} defaultValue="">
            <option value="">Select a pathway…</option>
            {goals.map((g) => (
              <option key={g.slug} value={g.slug}>{g.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="pf-message" className="text-[13px] font-medium text-ink">
          Short case summary <span aria-hidden className="text-danger">*</span>
        </label>
        <textarea
          id="pf-message"
          name="message"
          rows={3}
          required
          placeholder="Briefly describe your situation. Please don't send passport or ID documents here."
          className={inputCls}
        />
      </div>

      <div className="mt-4 text-ink">
        <ConsentCheckbox id="pf-privacy" checked={privacy} onChange={setPrivacy}>
          <span className="text-[13px] leading-snug text-ink-muted">
            I agree CanMerge may use these details to reply to my inquiry. Stored in Canada; never used for marketing.
          </span>
        </ConsentCheckbox>
      </div>

      <div className="mt-4">
        <FormStatus error={error} />
      </div>

      <button type="submit" disabled={busy} className="btn btn-primary mt-4 w-full">
        <span>{busy ? "Sending…" : "Schedule a Consultation"}</span>
        <ArrowUpRight />
      </button>
    </form>
  );
}
