"use client";
// The five public tools (spec §9). All calculation is client-side; inputs go into `?r=` so a result can be shared.
import { useState, type ReactNode } from "react";
import { ConsentCheckbox, Field, FormStatus } from "@/components/forms/fields";
import { ApiError, emailResult, subscribeAlerts } from "@/lib/api";
import { track } from "@/lib/analytics";
import type { Draw } from "@/lib/data/types";
import { calculateCRS, compareToDraws, suggestImprovements, type CheckAnswers } from "@/lib/eligibility";
import { citizenshipCheck } from "@/lib/tools/citizenship";
import { fundsCheck } from "@/lib/tools/funds";
import { residencyCheck } from "@/lib/tools/residency";
import { toolRules } from "@/lib/tools/rules.config";
import { encodeR } from "@/lib/tools/share";
import { LanguageInputs, NocInput, SpouseInputs, educationOptions, maritalOptions, partnered, wageOptions } from "./fields";
import { NumberInput, Select, YesNo } from "./quiz";

const money = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
const today = () => new Date().toISOString().slice(0, 10);

/** Put the inputs in the URL (shareable; the page sets noindex when ?r= is present). */
const share = (v: unknown) => window.history.replaceState(null, "", `?r=${encodeR(v)}`);

function ToolLayout({
  form,
  panel,
  below,
}: {
  form: ReactNode;
  panel: ReactNode;
  below?: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="rounded-[24px] border border-line bg-bg p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-7">
          {form}
        </div>
        <div className="lg:col-span-5 lg:sticky lg:top-24">{panel}</div>
      </div>
      {below}
    </div>
  );
}

function DarkPanel({
  eyebrow,
  title,
  children,
  isResult = false,
}: {
  eyebrow: string;
  title?: string;
  children: ReactNode;
  isResult?: boolean;
}) {
  const inner = (
    <div className="rounded-[24px] bg-dark p-6 text-white shadow-[var(--shadow-card)] sm:p-8">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">{eyebrow}</p>
      {title && <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-white">{title}</h2>}
      <div className="mt-4">{children}</div>
    </div>
  );

  if (isResult) {
    return (
      <section aria-live="polite" aria-label="Result" data-testid="tool-result">
        {inner}
      </section>
    );
  }
  return inner;
}

function CopyShareButton({ getPayload }: { getPayload: () => unknown }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/25 bg-white/10 px-4 text-[13px] font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-dark"
      onClick={async () => {
        share(getPayload());
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2200);
        } catch {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2200);
        }
      }}
    >
      {copied ? "Link copied" : "Copy share link"}
    </button>
  );
}

function EmailResult({ tool, result }: { tool: string; result: unknown }) {
  const [consent, setConsent] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <details className="mt-5 rounded-[16px] bg-bg p-4 text-ink">
      <summary className="cursor-pointer text-[14px] font-semibold text-ink">Email me this result</summary>
      <form
        noValidate
        className="mt-4 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          try {
            await emailResult({ email, consent, tool, result });
            track("tool_result_emailed", { tool });
            setSent(true);
          } catch (err) {
            setError(err instanceof ApiError ? err.message : "Something went wrong.");
          }
        }}
      >
        <Field
          id={`${tool}-email`}
          type="email"
          label="Email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <ConsentCheckbox id={`${tool}-consent`} checked={consent} onChange={setConsent}>
          Email me this result. We&apos;ll use your address only to send it.
        </ConsentCheckbox>
        <FormStatus error={error} success={sent && <p>Sent. Check your inbox.</p>} />
        <button type="submit" className="btn btn-secondary">
          Send
        </button>
      </form>
    </details>
  );
}

function PreviewBullets({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-5 divide-y divide-white/12 border-t border-white/12 text-[14px]">
      {items.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-4 py-3">
          <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/60">{k}</dt>
          <dd className="text-right font-medium text-white">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProgressMeter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] text-white/70">
        <span>{label}</span>
        <span className="tabular-nums">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(max, Math.max(0, value))}
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${value >= max ? "bg-emerald-400" : "bg-brand"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function FormSectionTitle({ step, title }: { step: string; title: string }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-line pb-2.5 md:col-span-2">
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-accent">{step}</span>
      <h2 className="text-[17px] font-medium text-ink">{title}</h2>
    </div>
  );
}

// ---------- CRS calculator ----------
const crsDefaults: CheckAnswers = {
  goal: "pr",
  age: 30,
  citizenship: "XX",
  residence: "XX",
  maritalStatus: "single",
  education: { level: "bachelors", inCanada: false, ecaDone: true },
  canadianWorkYears: 0,
  foreignWorkYears: 0,
  language: {},
};

export function CrsCalculator({ initial }: { initial?: CheckAnswers }) {
  const [a, setA] = useState<CheckAnswers>(initial ?? crsDefaults);
  const [shown, setShown] = useState(!!initial);
  const set = (p: Partial<CheckAnswers>) => setA((x) => ({ ...x, ...p }));
  const res = shown ? calculateCRS(a) : null;
  const improvements = res ? suggestImprovements(a) : [];

  return (
    <ToolLayout
      form={
        <form
          className="grid gap-5 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            setShown(true);
            share(a);
            track("tool_used", { tool: "crs-calculator" });
          }}
        >
          <FormSectionTitle step="01" title="Core profile" />
          <NumberInput
            id="c-age"
            label="Age"
            value={a.age}
            min={0}
            max={120}
            onChange={(age) => set({ age: age ?? 0 })}
          />
          <Select
            id="c-marital"
            label="Marital status"
            value={a.maritalStatus}
            options={maritalOptions}
            onChange={(maritalStatus) => set({ maritalStatus })}
          />
          {partnered(a) && (
            <div className="space-y-4 md:col-span-2">
              <YesNo
                name="c-sa"
                label="Will your spouse or partner come with you?"
                value={a.spouseAccompanying}
                onChange={(spouseAccompanying) => set({ spouseAccompanying })}
              />
              <YesNo
                name="c-sc"
                label="Is your spouse or partner a Canadian citizen or PR?"
                value={a.spouseIsCanadian}
                onChange={(spouseIsCanadian) => set({ spouseIsCanadian })}
              />
              {a.spouseAccompanying && !a.spouseIsCanadian && <SpouseInputs a={a} set={set} />}
            </div>
          )}

          <FormSectionTitle step="02" title="Education & work experience" />
          <Select
            id="c-edu"
            label="Highest education"
            value={a.education.level}
            options={educationOptions}
            onChange={(level) => set({ education: { ...a.education, level } })}
          />
          <NumberInput
            id="c-caedu"
            label="Years of Canadian post-secondary study (0 if none)"
            value={a.education.canadianCredentialYears ?? 0}
            min={0}
            max={10}
            onChange={(n) =>
              set({ education: { ...a.education, inCanada: (n ?? 0) > 0, canadianCredentialYears: n ?? 0 } })
            }
          />
          <NumberInput
            id="c-cw"
            label="Years of skilled work in Canada"
            value={a.canadianWorkYears}
            min={0}
            max={50}
            onChange={(n) => set({ canadianWorkYears: n ?? 0 })}
          />
          <NumberInput
            id="c-fw"
            label="Years of skilled work outside Canada"
            value={a.foreignWorkYears}
            min={0}
            max={50}
            onChange={(n) => set({ foreignWorkYears: n ?? 0 })}
          />
          {a.canadianWorkYears >= 1 && (
            <Select
              id="c-hw"
              label="Canadian work in a high-wage occupation?"
              value={a.canadianHighWage}
              options={wageOptions}
              onChange={(canadianHighWage) => set({ canadianHighWage })}
            />
          )}
          <Select
            id="c-offer"
            label="Job offer in a high-wage occupation?"
            value={a.jobOffer?.wage ?? "none"}
            options={wageOptions}
            onChange={(wage) => set({ jobOffer: wage === "none" ? undefined : { wage } })}
          />
          <div className="md:col-span-2">
            <NocInput value={a.noc} onChange={(noc) => set({ noc })} />
          </div>

          <FormSectionTitle step="03" title="Official languages" />
          <div className="md:col-span-2">
            <LanguageInputs
              prefix="c-l1"
              label="First official language test"
              optional
              value={a.language}
              onChange={(language) => set({ language: language ?? {} })}
            />
          </div>
          <div className="md:col-span-2">
            <LanguageInputs
              prefix="c-l2"
              label="Second official language test"
              optional
              value={a.secondLanguage}
              onChange={(secondLanguage) => set({ secondLanguage })}
            />
          </div>

          <FormSectionTitle step="04" title="Additional points" />
          <div className="space-y-4 md:col-span-2">
            <YesNo
              name="c-pnp"
              label="Provincial nomination?"
              value={a.provincialNomination}
              onChange={(provincialNomination) => set({ provincialNomination })}
            />
            <YesNo
              name="c-sib"
              label="Brother or sister in Canada (citizen or PR, 18+)?"
              value={a.siblingInCanada}
              onChange={(siblingInCanada) => set({ siblingInCanada })}
            />
            <YesNo
              name="c-cert"
              label="Canadian trades certificate of qualification?"
              value={a.certificateOfQualification}
              onChange={(certificateOfQualification) => set({ certificateOfQualification })}
            />
          </div>

          <div className="border-t border-line pt-4 md:col-span-2">
            <button type="submit" className="btn btn-primary w-full sm:w-auto">
              Calculate my score
            </button>
          </div>
        </form>
      }
      panel={
        res ? (
          <DarkPanel eyebrow="Estimated CRS score" isResult>
            <div className="flex items-end justify-between gap-4">
              <p data-testid="crs-total" className="text-6xl font-medium tracking-[-0.04em] text-white tabular-nums">
                {res.total}
              </p>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-rose-soft">
                / 1,200 max
              </span>
            </div>

            <ProgressMeter value={res.total} max={600} label="Core & transferability scale (600)" />

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/12 pt-5 text-[14px]">
              {Object.entries(res.breakdown).map(([k, v]) => (
                <div key={k} className="rounded-[12px] bg-white/5 px-3 py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-white/60">
                    {k.replace(/([A-Z])/g, " $1").trim()}
                  </dt>
                  <dd className="mt-1 text-lg font-medium text-white tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>

            {improvements.length > 0 && (
              <div className="mt-6 border-t border-white/12 pt-5">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-rose-soft">
                  What would raise it
                </h3>
                <ul className="mt-3 space-y-2 text-[14px]">
                  {improvements.map((m) => (
                    <li
                      key={m.action}
                      className="flex items-start justify-between gap-3 rounded-[12px] bg-white/5 px-3.5 py-2.5"
                    >
                      <span className="text-white/90">{m.action}</span>
                      <span className="shrink-0 rounded-full bg-rose-soft/20 px-2.5 py-0.5 font-mono text-[12px] font-semibold text-rose-soft tabular-nums">
                        +{m.estimatedGain}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <CopyShareButton getPayload={() => a} />
            </div>

            <EmailResult tool="crs-calculator" result={res} />
          </DarkPanel>
        ) : (
          <DarkPanel eyebrow="CRS score preview" title="See your estimated score">
            <p className="text-[15px] leading-relaxed text-white/75">
              Enter your profile details and click <strong className="font-medium text-white">Calculate my score</strong>{" "}
              to see your full factor breakdown and ways to raise your total.
            </p>
            <PreviewBullets
              items={[
                ["Max score", "1,200 points"],
                ["Core & spouse", "Up to 500 pts"],
                ["Transferability", "Up to 100 pts"],
                ["Additional", "Up to 600 pts"],
              ]}
            />
          </DarkPanel>
        )
      }
    />
  );
}

// ---------- Draw checker ----------
export function DrawChecker({ draws, initial }: { draws: Draw[]; initial?: { crs: number; category: string } }) {
  const categories = [...new Set(draws.filter((d) => d.program === "EE").map((d) => d.category))].sort();
  const [crs, setCrs] = useState<number | undefined>(initial?.crs);
  const [category, setCategory] = useState(initial?.category ?? "");
  const [shown, setShown] = useState(!!initial);
  const rows = shown && crs !== undefined ? compareToDraws(crs, draws, category || undefined, 10) : null;
  const clearedCount = rows ? rows.filter((r) => r.wouldHaveCleared).length : 0;

  return (
    <ToolLayout
      form={
        <form
          className="grid gap-5 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (crs === undefined) return;
            setShown(true);
            share({ crs, category });
            track("tool_used", { tool: "draw-checker" });
          }}
        >
          <FormSectionTitle step="01" title="Compare against recent rounds" />
          <NumberInput id="d-crs" label="Your CRS score" value={crs} min={0} max={1200} onChange={setCrs} />
          <Select
            id="d-cat"
            label="Draw type"
            value={category}
            options={[{ value: "", label: "All draw types" }, ...categories.map((c) => ({ value: c, label: c }))]}
            onChange={setCategory}
          />
          <div className="border-t border-line pt-4 sm:col-span-2">
            <button type="submit" className="btn btn-primary w-full sm:w-auto">
              Check recent draws
            </button>
          </div>
        </form>
      }
      panel={
        rows ? (
          <DarkPanel eyebrow="Comparison summary" isResult>
            <p className="text-6xl font-medium tracking-[-0.04em] text-white tabular-nums">
              {clearedCount}
              <span className="text-2xl font-normal text-white/55"> / {rows.length}</span>
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-white/80">
              {clearedCount} of the last {rows.length} draws had a cut-off at or below{" "}
              <strong className="font-semibold text-white tabular-nums">{crs}</strong>.
            </p>
            <ProgressMeter value={clearedCount} max={Math.max(1, rows.length)} label="Rounds at or below score" />
            <div className="mt-5">
              <CopyShareButton getPayload={() => ({ crs, category })} />
            </div>
          </DarkPanel>
        ) : (
          <DarkPanel eyebrow="Draw comparison" title="Check recent cut-offs">
            <p className="text-[15px] leading-relaxed text-white/75">
              Enter your estimated CRS score and optionally filter by category to see how it compares with the last 10
              published Express Entry draws.
            </p>
            <PreviewBullets
              items={[
                ["Draws checked", "Last 10 EE rounds"],
                ["Filterable by", `${categories.length} draw types`],
                ["Source", "IRCC published rounds"],
              ]}
            />
          </DarkPanel>
        )
      }
      below={
        rows && (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="overflow-hidden rounded-[24px] border border-line bg-bg shadow-[var(--shadow-card)] lg:col-span-8">
              <div className="border-b border-line px-6 py-4">
                <h2 className="text-lg font-medium text-ink">Last {rows.length} matching Express Entry draws</h2>
              </div>
              <div className="overflow-x-auto" role="region" aria-label="Recent draws" tabIndex={0}>
                <table className="w-full text-left text-[15px]">
                  <thead className="bg-dark text-white">
                    <tr>
                      <th className="px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em]">Date</th>
                      <th className="px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em]">Draw</th>
                      <th className="px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em]">Cut-off</th>
                      <th className="px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em]">Your score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={r.drawId} className={`border-b border-line last:border-b-0 ${i % 2 === 1 ? "bg-muted/40" : "bg-bg"}`}>
                        <td className="px-5 py-3.5 whitespace-nowrap font-mono text-[13px] text-ink-muted">{r.date}</td>
                        <td className="px-5 py-3.5 font-medium text-ink">{r.category}</td>
                        <td className="px-5 py-3.5 font-mono text-[14px] font-semibold text-ink tabular-nums">{r.cutoff}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${
                              r.wouldHaveCleared
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-muted text-ink-muted"
                            }`}
                          >
                            {r.wouldHaveCleared ? "At or above" : "Below"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-[24px] border border-line bg-bg p-6 shadow-[var(--shadow-card)] lg:col-span-4">
              <AlertsSignup crs={crs} category={category} />
            </div>
          </div>
        )
      }
    />
  );
}

export function AlertsSignup({ crs, category }: { crs?: number; category?: string }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        try {
          await subscribeAlerts({ email, consent, crs, categories: category ? [category] : [] });
          track("alert_subscribed");
          setDone(true);
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Something went wrong.");
        }
      }}
    >
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-accent">Draw alerts</p>
        <h3 className="mt-1 text-lg font-medium text-ink">Get draw alerts</h3>
      </div>
      <Field
        id="alert-email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <ConsentCheckbox id="alert-consent" checked={consent} onChange={setConsent}>
        Email me when a new Express Entry draw is announced. Unsubscribe any time.
      </ConsentCheckbox>
      <FormStatus error={error} success={done && <p>You&apos;re subscribed.</p>} />
      <button type="submit" className="btn btn-secondary w-full">
        Subscribe
      </button>
    </form>
  );
}

// ---------- Proof of funds ----------
export function FundsTool({
  initial,
}: {
  initial?: { familySize: number; fundsCad?: number; cec?: boolean; jobOfferAndWorkAuth?: boolean };
}) {
  const [v, setV] = useState(initial ?? { familySize: 1 });
  const [shown, setShown] = useState(!!initial);
  const res = shown ? fundsCheck(v) : null;
  const r = toolRules.funds;

  return (
    <ToolLayout
      form={
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            setShown(true);
            share(v);
            track("tool_used", { tool: "proof-of-funds" });
          }}
        >
          <FormSectionTitle step="01" title="Household & funds" />
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberInput
              id="f-size"
              label="Family size"
              hint="You, plus your spouse or partner and dependent children, even if they aren't coming with you."
              value={v.familySize}
              min={1}
              max={20}
              onChange={(n) => setV({ ...v, familySize: n ?? 1 })}
            />
            <NumberInput
              id="f-have"
              label="Funds you have (CAD, optional)"
              value={v.fundsCad}
              min={0}
              step={500}
              onChange={(fundsCad) => setV({ ...v, fundsCad })}
            />
          </div>
          <YesNo
            name="f-cec"
            label="Applying under the Canadian Experience Class?"
            value={v.cec}
            onChange={(cec) => setV({ ...v, cec })}
          />
          <YesNo
            name="f-job"
            label="Authorized to work in Canada with a valid job offer?"
            value={v.jobOfferAndWorkAuth}
            onChange={(jobOfferAndWorkAuth) => setV({ ...v, jobOfferAndWorkAuth })}
          />
          <div className="border-t border-line pt-4">
            <button type="submit" className="btn btn-primary w-full sm:w-auto">
              Show amount
            </button>
          </div>
        </form>
      }
      panel={
        res ? (
          <DarkPanel
            eyebrow={res.exempt ? "Exemption status" : `Settlement funds · Family of ${v.familySize}`}
            isResult
          >
            {res.exempt ? (
              <div>
                <p className="text-2xl font-medium text-white">You likely don&apos;t need to show settlement funds.</p>
                <p className="mt-2 text-[14px] leading-relaxed text-white/75">{r.exemptNote}</p>
              </div>
            ) : (
              <>
                <p data-testid="funds-required" className="text-5xl font-medium tracking-[-0.03em] text-white tabular-nums">
                  {money(res.required)}
                </p>
                {res.shortBy !== null && (
                  <p
                    className={`mt-4 inline-flex rounded-full px-3 py-1 text-[13px] font-medium ${
                      res.shortBy === 0
                        ? "border border-emerald-400/30 bg-emerald-400/15 text-emerald-200"
                        : "border border-rose-soft/30 bg-rose-soft/15 text-rose-soft"
                    }`}
                  >
                    {res.shortBy === 0 ? "Your funds meet this amount." : `You're ${money(res.shortBy)} short.`}
                  </p>
                )}
              </>
            )}

            <PreviewBullets
              items={[
                ["Applies to", r.appliesTo.join(", ")],
                ["IRCC table updated", r.tableUpdated],
                ["Last checked", toolRules.fetchedAt],
              ]}
            />

            <div className="mt-5">
              <CopyShareButton getPayload={() => v} />
            </div>
            <EmailResult tool="proof-of-funds" result={res} />
          </DarkPanel>
        ) : (
          <DarkPanel eyebrow="Settlement funds" title="Check required CAD amount">
            <p className="text-[15px] leading-relaxed text-white/75">
              Enter your family size to see the minimum settlement funds listed by IRCC for Federal Skilled Worker and
              Federal Skilled Trades applications.
            </p>
            <PreviewBullets
              items={[
                ["Applies to", r.appliesTo.join(", ")],
                ["IRCC table updated", r.tableUpdated],
                ["Last checked", toolRules.fetchedAt],
              ]}
            />
          </DarkPanel>
        )
      }
    />
  );
}

// ---------- Trips editor (residency + citizenship) ----------
type Trip = { out: string; back: string };
function TripsEditor({ trips, onChange }: { trips: Trip[]; onChange: (t: Trip[]) => void }) {
  return (
    <fieldset className="rounded-[16px] border border-line bg-muted/40 p-4 sm:p-5">
      <legend className="px-1 font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
        Trips outside Canada
      </legend>
      {trips.length === 0 ? (
        <p className="text-[14px] text-ink-muted">No trips added yet. Add any travel outside Canada in your window.</p>
      ) : (
        <ul className="space-y-3">
          {trips.map((t, i) => (
            <li
              key={i}
              className="flex flex-wrap items-end gap-3 rounded-[12px] border border-line bg-bg p-3.5"
            >
              <Field
                id={`trip-out-${i}`}
                type="date"
                label={`Trip ${i + 1}: left Canada`}
                value={t.out}
                onChange={(e) => onChange(trips.map((x, j) => (j === i ? { ...x, out: e.target.value } : x)))}
              />
              <Field
                id={`trip-back-${i}`}
                type="date"
                label="Came back"
                value={t.back}
                onChange={(e) => onChange(trips.map((x, j) => (j === i ? { ...x, back: e.target.value } : x)))}
              />
              <button
                type="button"
                className="btn btn-secondary min-h-11 px-4 text-[13px]"
                onClick={() => onChange(trips.filter((_, j) => j !== i))}
              >
                Remove<span className="sr-only"> trip {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className="mt-4 inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
        onClick={() => onChange([...trips, { out: "", back: "" }])}
      >
        + Add a trip
      </button>
    </fieldset>
  );
}

const filled = (t: Trip[]) => t.filter((x) => x.out && x.back);

/** Runs a calculation that may reject bad dates, turning the error into a message. */
function attempt<T>(fn: () => T): { value?: T; error?: string } {
  try {
    return { value: fn() };
  } catch (e) {
    return { error: e instanceof RangeError ? e.message : "Check your dates." };
  }
}

// ---------- PR residency ----------
export function ResidencyTool({ initial }: { initial?: { landingDate: string; asOf: string; trips: Trip[] } }) {
  const [v, setV] = useState(initial ?? { landingDate: "", asOf: today(), trips: [] as Trip[] });
  const [shown, setShown] = useState(!!initial);
  const out = shown && v.landingDate ? attempt(() => residencyCheck({ ...v, trips: filled(v.trips) })) : null;

  return (
    <ToolLayout
      form={
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            setShown(true);
            share(v);
            track("tool_used", { tool: "pr-residency-days" });
          }}
        >
          <FormSectionTitle step="01" title="PR status & travel window" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="r-land"
              type="date"
              label="Date you became a PR"
              required
              value={v.landingDate}
              onChange={(e) => setV({ ...v, landingDate: e.target.value })}
            />
            <Field
              id="r-asof"
              type="date"
              label="Check as of"
              value={v.asOf}
              onChange={(e) => setV({ ...v, asOf: e.target.value })}
            />
          </div>
          <TripsEditor trips={v.trips} onChange={(trips) => setV({ ...v, trips })} />
          <div className="border-t border-line pt-4">
            <button type="submit" className="btn btn-primary w-full sm:w-auto">
              Count my days
            </button>
          </div>
        </form>
      }
      panel={
        out ? (
          <DarkPanel eyebrow="PR residency obligation" isResult>
            {out.error ? (
              <p className="rounded-[12px] border border-rose-soft/30 bg-rose-soft/15 px-4 py-3 text-[15px] text-rose-soft">
                {out.error}
              </p>
            ) : (
              out.value && (
                <>
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/60">
                    {out.value.windowStart} to {out.value.windowEnd}
                  </p>
                  <p data-testid="days-total" className="mt-2 text-5xl font-medium tracking-[-0.03em] text-white tabular-nums">
                    {out.value.daysInCanada}{" "}
                    <span className="text-xl font-normal text-white/55">of {out.value.required}</span>
                  </p>

                  <ProgressMeter value={out.value.daysInCanada} max={out.value.required} label="Days toward 730" />

                  <p className="mt-4 text-[15px] leading-relaxed text-white/85">
                    {out.value.met
                      ? "You appear to meet the residency obligation."
                      : out.value.stillPossible
                        ? `You're ${out.value.shortBy} days short today, and can still reach ${out.value.required} before your 5th PR anniversary.`
                        : `You're ${out.value.shortBy} days short. Talk to a consultant before you travel or apply for a PR card.`}
                  </p>
                  <p className="mt-3 text-[13px] leading-relaxed text-white/60">
                    Departure and return days count as days in Canada here. Some time abroad (for example with a
                    Canadian-citizen spouse) can also count. An RCIC can confirm.
                  </p>
                  <div className="mt-5">
                    <CopyShareButton getPayload={() => v} />
                  </div>
                  <EmailResult tool="pr-residency-days" result={out.value} />
                </>
              )
            )}
          </DarkPanel>
        ) : (
          <DarkPanel eyebrow="PR obligation preview" title="730 days in 5 years">
            <p className="text-[15px] leading-relaxed text-white/75">
              Enter the date you became a permanent resident and any trips outside Canada to count your days toward the
              residency obligation.
            </p>
            <PreviewBullets
              items={[
                ["Required days", `${toolRules.residency.requiredDays} days`],
                ["Window", "5 years"],
                ["Travel days", "Departure & return count"],
              ]}
            />
          </DarkPanel>
        )
      }
    />
  );
}

// ---------- Citizenship ----------
export function CitizenshipTool({
  initial,
}: {
  initial?: { prDate: string; applicationDate: string; tempFrom: string; trips: Trip[] };
}) {
  const [v, setV] = useState(initial ?? { prDate: "", applicationDate: today(), tempFrom: "", trips: [] as Trip[] });
  const [shown, setShown] = useState(!!initial);
  const out =
    shown && v.prDate
      ? attempt(() => {
          const dayBefore = new Date(Date.parse(`${v.prDate}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
          return citizenshipCheck({
            prDate: v.prDate,
            applicationDate: v.applicationDate,
            trips: filled(v.trips),
            temporaryPeriods: v.tempFrom ? [{ from: v.tempFrom, to: dayBefore }] : [],
          });
        })
      : null;
  const rules = toolRules.citizenship;

  return (
    <ToolLayout
      form={
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            setShown(true);
            share(v);
            track("tool_used", { tool: "citizenship-days" });
          }}
        >
          <FormSectionTitle step="01" title="Status dates" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="z-pr"
              type="date"
              label="Date you became a PR"
              required
              value={v.prDate}
              onChange={(e) => setV({ ...v, prDate: e.target.value })}
            />
            <Field
              id="z-app"
              type="date"
              label="Date you plan to apply"
              value={v.applicationDate}
              onChange={(e) => setV({ ...v, applicationDate: e.target.value })}
            />
            <div className="sm:col-span-2">
              <Field
                id="z-temp"
                type="date"
                label="Before PR: date you arrived as a worker, student or protected person (optional)"
                value={v.tempFrom}
                onChange={(e) => setV({ ...v, tempFrom: e.target.value })}
              />
            </div>
          </div>
          <TripsEditor trips={v.trips} onChange={(trips) => setV({ ...v, trips })} />
          <div className="border-t border-line pt-4">
            <button type="submit" className="btn btn-primary w-full sm:w-auto">
              Count my days
            </button>
          </div>
        </form>
      }
      panel={
        out ? (
          <DarkPanel eyebrow="Physical presence estimate" isResult>
            {out.error ? (
              <p className="rounded-[12px] border border-rose-soft/30 bg-rose-soft/15 px-4 py-3 text-[15px] text-rose-soft">
                {out.error}
              </p>
            ) : (
              out.value && (
                <>
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/60">
                    5 years before {v.applicationDate}
                  </p>
                  <p data-testid="days-total" className="mt-2 text-5xl font-medium tracking-[-0.03em] text-white tabular-nums">
                    {out.value.total}{" "}
                    <span className="text-xl font-normal text-white/55">of {out.value.required}</span>
                  </p>

                  <ProgressMeter value={out.value.total} max={out.value.required} label={`Days toward ${out.value.required}`} />

                  <dl className="mt-5 divide-y divide-white/12 border-t border-white/12 text-[14px]">
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/60">Days as a PR</dt>
                      <dd className="font-medium text-white tabular-nums">{out.value.prDays}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/60">Pre-PR credit</dt>
                      <dd className="text-right font-medium text-white tabular-nums">
                        {out.value.credit}{" "}
                        <span className="text-xs font-normal text-white/60">
                          (half of {out.value.tempDays}, max {rules.preprCap})
                        </span>
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-4 text-[15px] font-medium text-white">
                    {out.value.met ? "You appear to have enough days." : `You're ${out.value.shortBy} days short.`}
                  </p>
                  <p className="mt-3 text-[13px] leading-relaxed text-white/60">
                    Not counted here: time in prison or on parole or probation, and time waiting on a refugee claim.
                    Departure and return days count as days in Canada. Use IRCC&apos;s official calculator before you
                    apply.
                  </p>
                  <div className="mt-5">
                    <CopyShareButton getPayload={() => v} />
                  </div>
                  <EmailResult tool="citizenship-days" result={out.value} />
                </>
              )
            )}
          </DarkPanel>
        ) : (
          <DarkPanel eyebrow="Citizenship presence" title="1,095 days in 5 years">
            <p className="text-[15px] leading-relaxed text-white/75">
              Enter your PR landing date, planned application date, optional temporary-resident arrival date, and any
              trips outside Canada.
            </p>
            <PreviewBullets
              items={[
                ["Required days", `${rules.requiredDays} days`],
                ["Pre-PR credit", `0.5× up to ${rules.preprCap} days`],
                ["Look-back window", "5 years"],
              ]}
            />
          </DarkPanel>
        )
      }
    />
  );
}
