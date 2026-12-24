// Accessible form pieces shared by every form (§14: errors announced, labels always visible).
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const control = "mt-1 block w-full rounded-[var(--radius)] border border-line bg-bg px-4 py-3 text-base aria-[invalid=true]:border-danger";

export function Field({ label, hint, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}{props.required && <span aria-hidden className="text-danger"> *</span>}</label>
      {hint && <p id={`${id}-hint`} className="text-sm text-ink-muted">{hint}</p>}
      <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={control} {...props} />
    </div>
  );
}

export function SelectField({ label, id, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}</label>
      <select id={id} className={control} {...props}>{children}</select>
    </div>
  );
}

export function TextArea({ label, id, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}{props.required && <span aria-hidden className="text-danger"> *</span>}</label>
      <textarea id={id} rows={5} className={control} {...props} />
    </div>
  );
}

/** C11: unticked by default; the purpose is stated next to the box. */
export function ConsentCheckbox({ id, checked, onChange, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]" />
      <label htmlFor={id} className="text-[15px]">{children}</label>
    </div>
  );
}

/** Announced to screen readers when it changes. */
export function FormStatus({ error, success }: { error?: string | null; success?: ReactNode }) {
  return (
    <div aria-live="polite" role="status">
      {error && <p className="rounded-[var(--radius-sm)] border border-danger bg-danger/5 p-3 text-danger">{error}</p>}
      {!error && success}
    </div>
  );
}
