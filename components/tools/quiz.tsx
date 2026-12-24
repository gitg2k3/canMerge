"use client";
// Shared quiz/tool inputs (§4.4 QuizStep, ProgressBar). Client-only.
import { useEffect, useRef, type ReactNode } from "react";

export function ProgressBar({ step, total, label }: { step: number; total: number; label: string }) {
  const pct = Math.round((step / total) * 100);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-accent">
          Step {step} of {total} · {label}
        </p>
        <p className="text-[13px] font-medium text-ink-muted tabular-nums">{pct}% complete</p>
      </div>
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** One screen of the quiz. Moves focus to the heading on mount so keyboard and screen-reader users land on it. */
export function QuizStep({
  title,
  hint,
  children,
  error,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  error?: string | null;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <fieldset className="mt-7">
      <legend className="sr-only">{title}</legend>
      <h2 ref={ref} tabIndex={-1} className="text-[26px] font-medium tracking-[-0.02em] text-ink outline-none sm:text-[30px]">
        {title}
      </h2>
      {hint && <p className="measure mt-1.5 text-[15px] text-ink-muted">{hint}</p>}
      <div className="mt-6 space-y-5">{children}</div>
      <div aria-live="assertive">
        {error && (
          <p className="mt-4 rounded-[12px] border border-danger/30 bg-danger/5 px-4 py-2.5 text-[14px] font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    </fieldset>
  );
}

const control =
  "mt-1.5 block min-h-12 w-full rounded-[12px] border border-line bg-bg px-4 py-3 text-[15px] text-ink transition-colors hover:border-ink focus:border-accent";

export function NumberInput({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  hint,
}: {
  id: string;
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <div className="max-w-xs">
      <label htmlFor={id} className="text-[14px] font-medium text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-[13px] text-ink-muted">
          {hint}
        </p>
      )}
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        aria-describedby={hint ? `${id}-hint` : undefined}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
        className={control}
      />
    </div>
  );
}

export function Choice<T extends string>({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  value: T | undefined;
  options: { value: T; label: string; description?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-labelledby={`${name}-label`}>
      <p id={`${name}-label`} className="text-[14px] font-medium text-ink">
        {label}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map((o) => {
          const isOddLast = options.length % 2 === 1 && options[options.length - 1]?.value === o.value;
          const descId = o.description ? `${name}-${o.value}-desc` : undefined;
          return (
            <label
              key={o.value}
              className={`group flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-[16px] border border-line bg-bg p-4 transition-colors hover:border-ink/40 has-[:checked]:border-accent has-[:checked]:bg-accent/5 ${
                isOddLast && o.description ? "sm:col-span-2" : ""
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink group-has-[:checked]:text-accent">
                  {o.label}
                </span>
                {o.description && (
                  <span id={descId} className="mt-0.5 block text-[13px] text-ink-muted">
                    {o.description}
                  </span>
                )}
              </span>
              <input
                type="radio"
                name={name}
                value={o.value}
                aria-label={o.label}
                aria-describedby={descId}
                checked={value === o.value}
                onChange={() => onChange(o.value)}
                className="h-5 w-5 shrink-0 accent-[var(--accent)]"
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}

export function YesNo({
  name,
  label,
  value,
  onChange,
}: {
  name: string;
  label: string;
  value: boolean | undefined;
  onChange: (v: boolean) => void;
}) {
  return (
    <Choice<"yes" | "no">
      name={name}
      label={label}
      value={value === undefined ? undefined : value ? "yes" : "no"}
      options={[
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" },
      ]}
      onChange={(v) => onChange(v === "yes")}
    />
  );
}

export function Select<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T | undefined;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="max-w-md">
      <label htmlFor={id} className="text-[14px] font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value as T)}
        className={control}
      >
        <option value="" disabled>
          Choose…
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** sessionStorage can throw (private mode, quota): wrapped per spec §6.2. */
export const store = {
  get<T>(key: string): T | null {
    try {
      const v = sessionStorage.getItem(key);
      return v ? (JSON.parse(v) as T) : null;
    } catch {
      return null;
    }
  },
  set(key: string, v: unknown) {
    try {
      sessionStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* storage unavailable: answers live in memory only */
    }
  },
  clear(key: string) {
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};
