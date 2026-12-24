"use client";
import { useState, type FormEvent } from "react";
import { ConsentCheckbox, Field, FormStatus, SelectField, TextArea } from "@/components/forms/fields";
import { ApiError, sendContact } from "@/lib/api";

export function ContactForm({ goals }: { goals: { slug: string; title: string }[] }) {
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
        contact: { name: String(f.get("name")), email: String(f.get("email")), phone: String(f.get("phone") || "") },
        consent: { privacy },
        goal: String(f.get("goal") || ""),
        message: String(f.get("message")),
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
      <FormStatus
        success={
          <div className="rounded-[18px] bg-muted p-6">
            <h2 className="text-2xl font-medium text-ink">Thanks, we&apos;ve got your message</h2>
            <p className="mt-2 text-ink-muted">Our Brampton office will review your note and get back to you.</p>
          </div>
        }
      />
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5" aria-label="Contact form">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-name" name="name" label="Name" autoComplete="name" required />
        <Field id="c-email" name="email" type="email" label="Email" autoComplete="email" required />
        <Field id="c-phone" name="phone" type="tel" label="Phone or WhatsApp (optional)" autoComplete="tel" />
        <SelectField id="c-goal" name="goal" label="What's it about?">
          <option value="">Choose…</option>
          {goals.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.title}
            </option>
          ))}
        </SelectField>
      </div>
      <TextArea id="c-message" name="message" label="Message" required />
      <ConsentCheckbox id="c-privacy" checked={privacy} onChange={setPrivacy}>
        I agree that CanMerge may use these details to reply to my message. We store them in Canada and don&apos;t use
        them for marketing.
      </ConsentCheckbox>
      <FormStatus error={error} />
      <button type="submit" disabled={busy} className="btn btn-primary">
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
