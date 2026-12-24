"use client";
import { useState, type FormEvent } from "react";
import { ApiError, subscribeAlerts } from "@/lib/api";

/**
 * Compact draw-alerts email signup (POST /api/alerts, explicit opt-in C11).
 * `idPrefix` prevents duplicate HTML ids when rendered in both page content and footer.
 */
export function DrawAlertsForm({
  idPrefix = "ft",
  layout = "inline",
  buttonLabel = "Submit",
}: {
  idPrefix?: string;
  layout?: "inline" | "stacked";
  buttonLabel?: string;
}) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const emailId = `${idPrefix}-alerts-email`;
  const consentId = `${idPrefix}-alerts-consent`;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowConsent(true);
    setBusy(true);
    setError(null);
    try {
      await subscribeAlerts({ email, consent, categories: ["Express Entry", "OINP"] });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not subscribe right now. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div role="status" aria-live="polite" className="rounded-[var(--radius)] border border-white/20 bg-white/10 px-4 py-3 text-sm text-rose-soft">
        You&apos;re subscribed to Express Entry &amp; OINP draw alerts.
      </div>
    );
  }

  const revealConsent = showConsent || email.length > 0 || Boolean(error);

  return (
    <form onSubmit={submit} noValidate className="space-y-3" aria-label="Draw alerts sign-up">
      <div className={layout === "stacked" ? "flex flex-col gap-3" : "flex flex-col gap-3 sm:flex-row sm:items-center"}>
        <div className="flex-1">
          <label htmlFor={emailId} className="sr-only">
            Email address
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onFocus={() => setShowConsent(true)}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="h-12 w-full rounded-full border border-white/15 bg-dark-2 px-5 text-[14px] text-white placeholder:text-white/50 focus:border-rose-soft focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className={`inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-accent px-7 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60 ${layout === "stacked" ? "w-full" : ""}`}
        >
          {busy ? "Sending…" : buttonLabel}
        </button>
      </div>
      {revealConsent && (
        <div className="flex items-start gap-2.5 pt-0.5">
          <input
            id={consentId}
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--brand)]"
          />
          <label htmlFor={consentId} className="text-[13px] leading-snug text-white/75">
            Send me email alerts when new Express Entry or OINP draws are published.
          </label>
        </div>
      )}
      <div aria-live="polite" role="status">
        {error && <p className="text-sm text-rose-soft">{error}</p>}
      </div>
    </form>
  );
}
