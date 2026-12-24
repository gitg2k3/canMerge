"use client";
// Profile inputs shared by the eligibility check and the CRS calculator, so both ask the same questions.
import { useState } from "react";
import type { CheckAnswers, EducationLevel, Language, LanguageTest, WageLevel } from "@/lib/eligibility/types";
import { NumberInput, Select, YesNo } from "./quiz";

export const educationOptions: { value: EducationLevel; label: string }[] = [
  { value: "less_than_secondary", label: "Less than high school" },
  { value: "secondary", label: "High school diploma" },
  { value: "one_year", label: "One-year post-secondary program" },
  { value: "two_year", label: "Two-year post-secondary program" },
  { value: "bachelors", label: "Bachelor's degree or 3+ year program" },
  { value: "two_or_more", label: "Two or more credentials (one 3+ years)" },
  { value: "masters", label: "Master's or professional degree" },
  { value: "phd", label: "Doctorate (PhD)" },
];

export const testOptions: { value: LanguageTest; label: string }[] = [
  { value: "IELTS", label: "IELTS General Training" },
  { value: "CELPIP", label: "CELPIP-General" },
  { value: "PTE", label: "PTE Core" },
  { value: "TEF", label: "TEF Canada (French)" },
  { value: "TCF", label: "TCF Canada (French)" },
];

export const wageOptions: { value: WageLevel; label: string }[] = [
  { value: "none", label: "No / not a high-wage occupation" },
  { value: "1.3x", label: "At least 1.3× the median wage" },
  { value: "1.5x", label: "At least 1.5× the median wage" },
  { value: "2x", label: "At least 2× the median wage" },
];

export const maritalOptions: { value: CheckAnswers["maritalStatus"]; label: string }[] = [
  { value: "single", label: "Single" }, { value: "married", label: "Married" }, { value: "common_law", label: "Common-law" },
  { value: "separated", label: "Separated" }, { value: "divorced", label: "Divorced" }, { value: "widowed", label: "Widowed" },
];

const NOC_SEARCH = "https://noc.esdc.gc.ca/";

export function LanguageInputs({ prefix, label, value, onChange, optional }: {
  prefix: string; label: string; value: Language | undefined; onChange: (v: Language | undefined) => void; optional?: boolean;
}) {
  const v = value ?? {};
  const set = (k: "s" | "l" | "r" | "w", n: number | undefined) =>
    onChange({ ...v, scores: { s: 0, l: 0, r: 0, w: 0, ...v.scores, [k]: n ?? 0 } });
  const isBand = v.test === "IELTS";
  return (
    <div className="space-y-4">
      <Select<LanguageTest | "none">
        id={`${prefix}-test`} label={label}
        value={v.test ?? (optional ? "none" : undefined)}
        options={[...(optional ? [{ value: "none" as const, label: "No test" }] : []), ...testOptions]}
        onChange={(t) => onChange(t === "none" ? undefined : { test: t, scores: v.scores })}
      />
      {v.test && (
        <div className="grid max-w-xl grid-cols-2 gap-4">
          {(["s", "l", "r", "w"] as const).map((k) => (
            <NumberInput
              key={k} id={`${prefix}-${k}`}
              label={{ s: "Speaking", l: "Listening", r: "Reading", w: "Writing" }[k]}
              value={v.scores?.[k] || undefined} min={0} step={isBand ? 0.5 : 1}
              onChange={(n) => set(k, n)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Job: NOC code → TEER is the code's second digit (NOC 2021 structure). */
export function NocInput({ value, onChange }: { value: CheckAnswers["noc"]; onChange: (v: CheckAnswers["noc"]) => void }) {
  const [text, setText] = useState(value?.code ?? "");
  return (
    <div className="max-w-md">
      <label htmlFor="noc" className="font-medium">Your main job&apos;s NOC code (5 digits)</label>
      <p id="noc-hint" className="text-sm text-ink-muted">
        Search your job title on the <a href={NOC_SEARCH} target="_blank" rel="noopener noreferrer" className="text-accent underline">official NOC site</a>. Leave blank if you&apos;re not sure.
      </p>
      <input
        id="noc" inputMode="numeric" maxLength={5} aria-describedby="noc-hint noc-teer"
        value={text}
        onChange={(e) => {
          const code = e.target.value.replace(/\D/g, "").slice(0, 5);
          setText(code);
          onChange(code.length === 5 ? { code, teer: Number(code[1]) as 0 | 1 | 2 | 3 | 4 | 5 } : undefined);
        }}
        className="mt-1 block w-full rounded-[var(--radius)] border border-line px-4 py-3"
      />
      <p id="noc-teer" aria-live="polite" className="mt-1 text-sm">{value ? `TEER ${value.teer}` : ""}</p>
    </div>
  );
}

export function SpouseInputs({ a, set }: { a: Partial<CheckAnswers>; set: (p: Partial<CheckAnswers>) => void }) {
  const s = a.spouse ?? {};
  return (
    <div className="space-y-4 rounded-[var(--radius)] border border-line p-4">
      <p className="font-semibold">Your spouse or partner</p>
      <Select<EducationLevel> id="sp-edu" label="Their education" value={s.education?.level} options={educationOptions}
        onChange={(level) => set({ spouse: { ...s, education: { level } } })} />
      <NumberInput id="sp-cw" label="Their years of skilled work in Canada" value={s.canadianWorkYears} min={0} max={50}
        onChange={(n) => set({ spouse: { ...s, canadianWorkYears: n } })} />
      <LanguageInputs prefix="sp-lang" label="Their language test" optional value={s.language}
        onChange={(language) => set({ spouse: { ...s, language } })} />
    </div>
  );
}

export const partnered = (a: Partial<CheckAnswers>) => a.maritalStatus === "married" || a.maritalStatus === "common_law";

export { YesNo };
