"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { ConsentCheckbox, Field } from "@/components/forms/fields";
import { ApiError, saveCheck } from "@/lib/api";
import { track } from "@/lib/analytics";
import { disclaimers } from "@/lib/compliance/disclaimers";
import type { Draw, GoalSlug } from "@/lib/data/types";
import { runCheck, type CheckAnswers, type CheckResult } from "@/lib/eligibility";
import {
  LanguageInputs,
  NocInput,
  SpouseInputs,
  YesNo,
  educationOptions,
  maritalOptions,
  partnered,
  wageOptions,
} from "./fields";
import { Choice, NumberInput, ProgressBar, QuizStep, Select, store } from "./quiz";

type Draft = Partial<CheckAnswers>;
type StepId = "goal" | "profile" | "education" | "work" | "language" | "extras" | "result" | "save";
const KEY = "cm_check";

const GOALS: { value: GoalSlug; label: string; description: string }[] = [
  { value: "study", label: "Study in Canada", description: "Study permits, extensions & PGWP" },
  { value: "work", label: "Work in Canada", description: "LMIA, spousal & bridging open permits" },
  { value: "pr", label: "Permanent residence", description: "Express Entry, OINP & pilots" },
  { value: "family", label: "Family & visitors", description: "Sponsorship, super visa & visitor visa" },
  { value: "citizenship", label: "Citizenship", description: "Citizenship filing & PR card renewal" },
  { value: "refusals", label: "Fix a refusal", description: "GCMS notes, PFL & reapplications" },
  { value: "employers", label: "Hire foreign workers", description: "LMIA & employer compliance" },
];

const COUNTRIES = ["IN", "PK", "BD", "LK", "NP", "PH", "CN", "NG", "GH", "KE", "BR", "MX", "CO", "IR", "AE", "GB", "US", "CA"];
const region = typeof Intl !== "undefined" ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
const countryOptions = [...COUNTRIES.map((c) => ({ value: c, label: region?.of(c) ?? c })), { value: "XX", label: "Other" }];

const stepsFor = (goal?: GoalSlug): StepId[] =>
  goal === "pr" || goal === "study" || goal === "work"
    ? ["goal", "profile", "education", "work", "language", "extras", "result", "save"]
    : ["goal", "profile", "extras", "result", "save"];

const LABELS: Record<StepId, string> = {
  goal: "Goal",
  profile: "About you",
  education: "Education",
  work: "Work",
  language: "Language",
  extras: "A few more things",
  result: "Your result",
  save: "Save & contact",
};

function validate(step: StepId, a: Draft): string | null {
  if (step === "goal" && !a.goal) return "Choose a goal to continue.";
  if (step === "profile") {
    if (a.age === undefined || a.age < 0 || a.age > 120) return "Enter your age.";
    if (!a.maritalStatus) return "Choose your marital status.";
  }
  if (step === "education" && !a.education?.level) return "Choose your highest education.";
  if (step === "language" && a.language?.test && !a.language.scores) {
    return "Enter your test scores, or choose a different test.";
  }
  return null;
}

/** Fill defaults so the engine gets a complete CheckAnswers. */
const complete = (a: Draft): CheckAnswers => ({
  citizenship: "XX",
  residence: "XX",
  maritalStatus: "single",
  age: 30,
  canadianWorkYears: 0,
  foreignWorkYears: 0,
  language: {},
  ...a,
  goal: a.goal ?? "pr",
  education: { level: "secondary", inCanada: false, ecaDone: false, ...a.education },
});

const fmtCad = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

export function EligibilityCheck({
  initialGoal,
  draws,
  packageIds,
  programs,
  bookHref,
  consultPrice = 150,
  consultLength = 45,
  taxLabel = "HST",
}: {
  initialGoal?: GoalSlug;
  draws: Draw[];
  packageIds: string[];
  programs: { slug: string; title: string; href: string }[];
  bookHref: string;
  consultPrice?: number;
  consultLength?: number;
  taxLabel?: string;
}) {
  const [a, setA] = useState<Draft>(() => ({ goal: initialGoal }));
  const [i, setI] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Restore after hydration (sessionStorage isn't available on the server).
  useEffect(() => {
    const saved = store.get<{ a: Draft; i: number }>(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
    if (saved && (!initialGoal || saved.a.goal === initialGoal)) { setA(saved.a); setI(saved.i); }
    setLoaded(true);
    track("check_started");
  }, [initialGoal]);
  useEffect(() => {
    if (loaded) store.set(KEY, { a, i });
  }, [a, i, loaded]);

  const steps = stepsFor(a.goal);
  const stepIndex = Math.min(i, steps.length - 1);
  const step = steps[stepIndex];
  const set = (p: Draft) => {
    setA((x) => ({ ...x, ...p }));
    setError(null);
  };
  const result: CheckResult | null = step === "result" || step === "save" ? runCheck(complete(a), draws, packageIds) : null;
  useEffect(() => {
    if (step === "result") track("check_completed");
  }, [step]);

  const next = () => {
    const err = validate(step, a);
    if (err) return setError(err);
    track("check_step_completed", { step });
    setI((n) => Math.min(n + 1, steps.length - 1));
  };
  const back = () => {
    setError(null);
    setI((n) => Math.max(0, n - 1));
  };
  const progressSteps = steps.length - 1; // "save" is after the result
  const checklistSteps = steps.slice(0, progressSteps);

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Main Interactive Wizard Card */}
      <div className="rounded-[24px] border border-line bg-bg p-6 shadow-[var(--shadow-card)] sm:p-10 lg:col-span-8">
        <ProgressBar step={Math.min(stepIndex + 1, progressSteps)} total={progressSteps} label={LABELS[step]} />

        {step === "goal" && (
          <QuizStep
            key="goal"
            title="What's your goal?"
            hint="Pick the one that fits best — you can always adjust it later."
            error={error}
          >
            <Choice
              name="goal"
              label="Immigration goal"
              value={a.goal}
              options={GOALS}
              onChange={(goal) => set({ goal })}
            />
          </QuizStep>
        )}

        {step === "profile" && (
          <QuizStep key="profile" title="About you" error={error}>
            <NumberInput id="age" label="Your age" value={a.age} min={0} max={120} onChange={(age) => set({ age })} />
            <Select
              id="citizenship"
              label="Country of citizenship"
              value={a.citizenship}
              options={countryOptions}
              onChange={(citizenship) => set({ citizenship })}
            />
            <Select
              id="residence"
              label="Country where you live now"
              value={a.residence}
              options={countryOptions}
              onChange={(residence) => set({ residence })}
            />
            <Select<NonNullable<CheckAnswers["statusInCanada"]>>
              id="status"
              label="Your status in Canada"
              value={a.statusInCanada}
              options={[
                { value: "none", label: "None (outside Canada)" },
                { value: "visitor", label: "Visitor" },
                { value: "student", label: "Student" },
                { value: "worker", label: "Worker" },
                { value: "pr", label: "Permanent resident" },
                { value: "other", label: "Other" },
              ]}
              onChange={(statusInCanada) => set({ statusInCanada })}
            />
            <Select
              id="marital"
              label="Marital status"
              value={a.maritalStatus}
              options={maritalOptions}
              onChange={(maritalStatus) => set({ maritalStatus })}
            />
            {partnered(a) && (
              <>
                <YesNo
                  name="spouse-acc"
                  label="Will your spouse or partner come with you to Canada?"
                  value={a.spouseAccompanying}
                  onChange={(spouseAccompanying) => set({ spouseAccompanying })}
                />
                <YesNo
                  name="spouse-ca"
                  label="Is your spouse or partner a Canadian citizen or permanent resident?"
                  value={a.spouseIsCanadian}
                  onChange={(spouseIsCanadian) => set({ spouseIsCanadian })}
                />
              </>
            )}
            <NumberInput
              id="children"
              label="Number of dependent children"
              value={a.children}
              min={0}
              max={20}
              onChange={(children) => set({ children })}
            />
          </QuizStep>
        )}

        {step === "education" && (
          <QuizStep key="education" title="Education" error={error}>
            <Select
              id="edu"
              label="Your highest education"
              value={a.education?.level}
              options={educationOptions}
              onChange={(level) => set({ education: { inCanada: false, ecaDone: false, ...a.education, level } })}
            />
            <YesNo
              name="edu-ca"
              label="Did you study in Canada?"
              value={a.education?.inCanada}
              onChange={(inCanada) => set({ education: { level: "secondary", ecaDone: false, ...a.education, inCanada } })}
            />
            {a.education?.inCanada && (
              <NumberInput
                id="edu-ca-years"
                label="Length of your Canadian program (years)"
                value={a.education.canadianCredentialYears}
                min={0}
                max={10}
                onChange={(canadianCredentialYears) =>
                  set({ education: { ...a.education!, canadianCredentialYears } })
                }
              />
            )}
            <YesNo
              name="eca"
              label="Do you have an Educational Credential Assessment (ECA) for foreign education?"
              value={a.education?.ecaDone}
              onChange={(ecaDone) => set({ education: { level: "secondary", inCanada: false, ...a.education, ecaDone } })}
            />
            {partnered(a) && a.spouseAccompanying && !a.spouseIsCanadian && <SpouseInputs a={a} set={set} />}
          </QuizStep>
        )}

        {step === "work" && (
          <QuizStep key="work" title="Work experience" hint="Count paid, skilled work (TEER 0, 1, 2 or 3) only.">
            <NumberInput
              id="cw"
              label="Years of skilled work in Canada"
              value={a.canadianWorkYears}
              min={0}
              max={50}
              onChange={(n) => set({ canadianWorkYears: n ?? 0 })}
            />
            <NumberInput
              id="fw"
              label="Years of skilled work outside Canada"
              value={a.foreignWorkYears}
              min={0}
              max={50}
              onChange={(n) => set({ foreignWorkYears: n ?? 0 })}
            />
            <NocInput value={a.noc} onChange={(noc) => set({ noc })} />
            {(a.canadianWorkYears ?? 0) >= 1 && (
              <Select
                id="hw"
                label="Was your Canadian work in a high-wage occupation?"
                value={a.canadianHighWage}
                options={wageOptions}
                onChange={(canadianHighWage) => set({ canadianHighWage })}
              />
            )}
          </QuizStep>
        )}

        {step === "language" && (
          <QuizStep
            key="language"
            title="Language tests"
            hint="Enter your results exactly as they appear on your test report."
            error={error}
          >
            <LanguageInputs
              prefix="l1"
              label="Your first official language test"
              optional
              value={a.language}
              onChange={(language) => set({ language: language ?? {} })}
            />
            <LanguageInputs
              prefix="l2"
              label="Second official language test (optional)"
              optional
              value={a.secondLanguage}
              onChange={(secondLanguage) => set({ secondLanguage })}
            />
          </QuizStep>
        )}

        {step === "extras" && (
          <QuizStep key="extras" title="A few more things">
            {a.goal !== "family" && a.goal !== "citizenship" && (
              <Select
                id="offer"
                label="Do you have a Canadian job offer in a high-wage occupation?"
                value={a.jobOffer?.wage}
                options={wageOptions}
                onChange={(wage) => set({ jobOffer: wage === "none" ? undefined : { wage } })}
              />
            )}
            {a.goal === "pr" && (
              <YesNo
                name="pnp"
                label="Do you have a provincial nomination?"
                value={a.provincialNomination}
                onChange={(provincialNomination) => set({ provincialNomination })}
              />
            )}
            {a.goal === "pr" && (
              <YesNo
                name="sib"
                label="Do you have a brother or sister in Canada (18+, citizen or PR)?"
                value={a.siblingInCanada}
                onChange={(siblingInCanada) => set({ siblingInCanada })}
              />
            )}
            {a.goal === "pr" && (
              <YesNo
                name="cert"
                label="Do you have a Canadian trades certificate of qualification?"
                value={a.certificateOfQualification}
                onChange={(certificateOfQualification) => set({ certificateOfQualification })}
              />
            )}
            {(a.goal === "pr" || a.goal === "study") && (
              <NumberInput
                id="funds"
                label="Settlement funds you could show (CAD)"
                value={a.settlementFundsCad}
                min={0}
                step={1000}
                onChange={(settlementFundsCad) => set({ settlementFundsCad })}
              />
            )}
            <YesNo
              name="refusal"
              label="Have you ever been refused a visa or permit for any country?"
              value={a.priorRefusal}
              onChange={(priorRefusal) => set({ priorRefusal })}
            />
          </QuizStep>
        )}

        {step === "result" && result && <ResultView result={result} programs={programs} />}

        {step === "save" && result && <SaveForm answers={complete(a)} result={result} bookHref={bookHref} />}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-[13px] text-ink-muted">Progress auto-saves in this browser session</p>
          <div className="flex flex-wrap items-center gap-3">
            {i > 0 && (
              <button type="button" onClick={back} className="btn btn-secondary">
                Back
              </button>
            )}
            {step !== "save" && (
              <button type="button" onClick={next} className="btn btn-primary">
                {step === "extras" ? "See my result" : step === "result" ? "Save my result" : "Next"}
              </button>
            )}
            {step === "result" && (
              <button
                type="button"
                onClick={() => {
                  store.clear(KEY);
                  setA({});
                  setI(0);
                }}
                className="min-h-11 px-2 text-[14px] font-medium text-ink-muted underline hover:text-ink"
              >
                Start over
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Checklist & Trust Sidebar */}
      <aside aria-label="Check progress and privacy notes" className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
        <div className="rounded-[24px] border border-line bg-bg p-6 sm:p-7">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
            Your checklist
          </p>
          <ol className="mt-4 space-y-2.5">
            {checklistSteps.map((s, idx) => {
              const isCurrent = step === s || (step === "save" && s === "result");
              const isDone = idx < stepIndex;
              return (
                <li key={s} className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${
                      isCurrent
                        ? "bg-dark text-white"
                        : isDone
                          ? "bg-success text-white"
                          : "bg-muted text-ink-muted"
                    }`}
                  >
                    {isDone ? <Check size={13} strokeWidth={2.5} /> : String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`text-[14px] ${
                      isCurrent ? "font-semibold text-ink" : isDone ? "text-ink" : "text-ink-muted"
                    }`}
                  >
                    {LABELS[s]}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="rounded-[24px] bg-dark p-6 text-white sm:p-7">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
            Before you start
          </p>
          <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-white/85">
            <li className="flex items-start gap-2.5">
              <Check size={15} strokeWidth={2.4} aria-hidden className="mt-0.5 shrink-0 text-rose-soft" />
              <span>No passports, SINs, or documents are ever asked for here.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check size={15} strokeWidth={2.4} aria-hidden className="mt-0.5 shrink-0 text-rose-soft" />
              <span>Estimate only — official eligibility is decided by IRCC or the province.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check size={15} strokeWidth={2.4} aria-hidden className="mt-0.5 shrink-0 text-rose-soft" />
              <span>
                Prefer a real consultant? Book a {consultLength}-min RCIC review ({fmtCad(consultPrice)} CAD + {taxLabel}).
              </span>
            </li>
          </ul>
          <Link
            href={bookHref}
            className="btn mt-5 w-full border border-white/25 bg-white/10 text-white hover:border-white hover:bg-white hover:text-dark"
          >
            Book a consultation
          </Link>
        </div>
      </aside>
    </div>
  );
}

const FIT: Record<string, { label: string; cls: string }> = {
  likely: { label: "Likely fit", cls: "bg-success text-white" },
  possible: { label: "Possible fit", cls: "bg-warning text-white" },
  unlikely: { label: "Unlikely fit", cls: "bg-muted text-ink-muted" },
};

export function ResultView({
  result,
  programs,
}: {
  result: CheckResult;
  programs: { slug: string; title: string; href: string }[];
}) {
  const prog = (id: string) => programs.find((p) => p.slug === id);
  return (
    <section aria-labelledby="result-title" className="mt-7 space-y-6" aria-live="polite">
      <div>
        <h2 id="result-title" tabIndex={-1} className="text-[26px] font-medium tracking-[-0.02em] outline-none sm:text-[30px]">
          Your estimate
        </h2>
        <p className="mt-1 text-[13px] text-ink-muted">
          Rules as of {result.ruleSetDate} (rule set {result.ruleSetVersion}).
        </p>
      </div>

      {/* §6.2 / §7.4: disclaimer sits ABOVE the score. */}
      <div
        data-testid="result-disclaimer"
        className="flex flex-col gap-2 rounded-[14px] border border-warning bg-warning/10 px-4 py-3.5 text-[14px] leading-relaxed text-ink sm:flex-row sm:items-start sm:gap-3"
      >
        <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-warning sm:mt-0.5">
          Estimate only
        </span>
        <p>{disclaimers.toolResult}</p>
      </div>

      {result.crsEstimate && (
        <div className="rounded-[22px] bg-dark p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
                Estimated CRS score
              </p>
              <p data-testid="crs-total" className="mt-1 text-5xl font-medium tracking-[-0.03em] tabular-nums sm:text-6xl">
                {result.crsEstimate.total}
              </p>
            </div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.05em] text-white/85">
              Rule set {result.ruleSetVersion}
            </span>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
            {Object.entries(result.crsEstimate.breakdown).map(([k, v]) => (
              <div key={k} className="rounded-[12px] bg-white/[0.06] p-3">
                <dt className="text-[11px] text-white/75">{BREAKDOWN[k] ?? k}</dt>
                <dd className="mt-0.5 font-mono text-[18px] font-medium tabular-nums text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="rounded-[20px] bg-muted p-5 sm:p-6">
        <h3 className="font-mono text-[12px] font-medium uppercase tracking-[0.07em] text-ink-muted">
          Your likely routes
        </h3>
        <ul className="mt-4 space-y-3">
          {result.pathways.map((p) => (
            <li key={p.id} className="rounded-[16px] border border-line bg-bg p-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] ${FIT[p.fit].cls}`}>
                  {FIT[p.fit].label}
                </span>
                {prog(p.id) ? (
                  <Link href={prog(p.id)!.href} className="text-[16px] font-semibold text-ink hover:text-accent">
                    {prog(p.id)!.title}
                  </Link>
                ) : (
                  <span className="text-[16px] font-semibold text-ink">{p.id}</span>
                )}
              </div>
              {p.reasons.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] text-ink">
                  {p.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
              {p.gaps.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] text-ink-muted">
                  {p.gaps.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      {result.improvements.length > 0 && (
        <div className="rounded-[20px] border border-line bg-bg p-5 sm:p-6">
          <h3 className="font-mono text-[12px] font-medium uppercase tracking-[0.07em] text-ink-muted">
            Ways to raise your score
          </h3>
          <ul className="mt-3 divide-y divide-line">
            {result.improvements.map((m) => (
              <li key={m.action} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[14px] first:pt-0 last:pb-0">
                <span className="text-ink">{m.action}</span>
                <strong className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[12px] font-semibold text-accent tabular-nums">
                  +{m.estimatedGain}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.latestDrawComparison && result.latestDrawComparison.length > 0 && (
        <div className="rounded-[20px] border border-line bg-bg p-5 sm:p-6">
          <h3 className="font-mono text-[12px] font-medium uppercase tracking-[0.07em] text-ink-muted">
            Compared with recent draws
          </h3>
          <ul className="mt-3 divide-y divide-line text-[14px]">
            {result.latestDrawComparison.map((d) => (
              <li key={d.drawId} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                <span className="text-ink">
                  {d.date} · {d.category} <span className="text-ink-muted">(cut-off {d.cutoff})</span>
                </span>
                <strong
                  className={`font-mono text-[12px] font-semibold uppercase tracking-[0.04em] ${
                    d.wouldHaveCleared ? "text-success" : "text-ink-muted"
                  }`}
                >
                  {d.wouldHaveCleared ? "your estimate is at or above" : "your estimate is below"}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

const BREAKDOWN: Record<string, string> = {
  age: "Age",
  education: "Education",
  firstLanguage: "First language",
  secondLanguage: "Second language",
  labourMarket: "Canadian work / job offer",
  spouse: "Spouse factors",
  transferability: "Skill transferability",
  additional: "Additional points",
};

function SaveForm({
  answers,
  result,
  bookHref,
}: {
  answers: CheckAnswers;
  result: CheckResult;
  bookHref: string;
}) {
  const [privacy, setPrivacy] = useState(false);
  const [mEmail, setMEmail] = useState(false);
  const [mWa, setMWa] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const top = result.pathways.find((p) => p.fit !== "unlikely")?.id;

  if (saved) {
    return (
      <section aria-live="polite" className="mt-7 rounded-[20px] bg-muted p-6 sm:p-8">
        <h2 className="text-2xl font-medium text-ink">Saved. We&apos;ve emailed you a copy.</h2>
        <p className="mt-2 text-ink-muted">
          Book a consultation and your consultant will see these answers before the call.
        </p>
        <Link href={`${bookHref}?result=${saved}${top ? `&topic=${top}` : ""}`} className="btn btn-primary mt-5">
          Book a consultation
        </Link>
      </section>
    );
  }

  return (
    <QuizStep title="Save your result" hint="We'll email you a copy and a licensed consultant can review it with you.">
      <form
        noValidate
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setBusy(true);
          setError(null);
          try {
            const { resultId } = await saveCheck({
              contact: {
                name: String(f.get("name")),
                email: String(f.get("email")),
                phone: String(f.get("phone") || ""),
                language: String(f.get("lang") || ""),
              },
              consent: { privacy, marketingEmail: mEmail, marketingWhatsapp: mWa },
              answers,
              result,
            });
            track("lead_saved");
            setSaved(resultId);
          } catch (err) {
            setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="s-name" name="name" label="Name" autoComplete="name" required />
          <Field id="s-email" name="email" type="email" label="Email" autoComplete="email" required />
          <Field id="s-phone" name="phone" type="tel" label="Phone or WhatsApp (optional)" autoComplete="tel" />
          <Field id="s-lang" name="lang" label="Preferred language (optional)" />
        </div>
        <div className="space-y-3 rounded-[16px] bg-muted p-4 sm:p-5">
          <ConsentCheckbox id="s-privacy" checked={privacy} onChange={setPrivacy}>
            I agree that CanMerge may store my answers and contact details in Canada to send me this result and follow up about it.
          </ConsentCheckbox>
          <ConsentCheckbox id="s-memail" checked={mEmail} onChange={setMEmail}>
            Email me draw alerts and immigration updates (optional, unsubscribe any time).
          </ConsentCheckbox>
          <ConsentCheckbox id="s-mwa" checked={mWa} onChange={setMWa}>
            Send me updates on WhatsApp (optional, reply STOP to opt out).
          </ConsentCheckbox>
        </div>
        <div aria-live="polite">{error && <p className="text-danger">{error}</p>}</div>
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? "Saving…" : "Save and email me"}
        </button>
      </form>
    </QuizStep>
  );
}
