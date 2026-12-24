"use client";
// /book stepper (spec §6.9, §8.1): Topic → Consultant → Time → Details + agreement → Pay summary → Prepare.
import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { ConsentCheckbox, Field, FormStatus } from "@/components/forms/fields";
import { ArrowUpRight } from "@/components/marketing/icons";
import { ApiError, createBooking, getSlots, type Slot } from "@/lib/api";
import { track } from "@/lib/analytics";
import { IRCC } from "@/lib/data/fixtures/catalog";
import { Choice, ProgressBar, QuizStep } from "./quiz";

export interface BookConsultant {
  slug: string;
  name: string;
  rcicNumber: string;
  title: string;
  languages: string[];
}

export interface BookTopic {
  value: string;
  label: string;
  goal?: string;
  goalLabel?: string;
}

interface Props {
  topics: BookTopic[];
  categories?: { value: string; label: string }[];
  consultants: BookConsultant[];
  agreement: { version: string; body: string };
  business: { companyName: string; address: string; phone: string; email: string };
  price: number;
  length: number;
  creditDays: number;
  taxRate: number;
  taxLabel: string;
  initial: { topic?: string; consultant?: string; resultId?: string };
}

const STEPS = ["Category", "Topic", "Consultant", "Time", "Your details & agreement", "Review & pay"] as const;
const ANY = "first-available";
const money = (n: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n);
const fmt = (iso: string, timeZone?: string) =>
  new Intl.DateTimeFormat("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(new Date(iso));
const dayKey = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { weekday: "long", month: "long", day: "numeric" }).format(new Date(iso));
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export function fillAgreement(body: string, values: Record<string, string>) {
  return body.replace(/\{(\w+)\}/g, (m, k: string) => values[k] || m);
}

export function BookingFlow(p: Props) {
  const knownTopic = p.topics.some((t) => t.value === p.initial.topic) ? p.initial.topic : undefined;
  const knownTopicObj = p.topics.find((t) => t.value === knownTopic);
  const knownConsultant = p.consultants.some((c) => c.slug === p.initial.consultant) ? p.initial.consultant : undefined;
  const [i, setI] = useState(knownTopic ? (knownConsultant ? 3 : 2) : 0);
  const [category, setCategory] = useState<string | undefined>(
    knownTopic === "not-sure" ? "not-sure" : knownTopicObj?.goal,
  );
  const [topic, setTopic] = useState<string | undefined>(knownTopic);
  const [consultant, setConsultant] = useState<string | undefined>(knownConsultant);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [contact, setContact] = useState({ name: "", email: "", phone: "" });
  const [caseSummary, setCaseSummary] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);

  // Slots load when the Time step opens; "first available" asks for every RCIC.
  useEffect(() => {
    if (i !== 3 || !consultant) return;
    let live = true;
    getSlots(consultant === ANY ? p.consultants.map((c) => c.slug) : [consultant]).then((s) => live && setSlots(s));
    return () => {
      live = false;
    };
  }, [i, consultant, p.consultants]);

  const chosen = p.consultants.find((c) => c.slug === (slot?.consultantSlug ?? consultant));
  const selectedTopicObj = p.topics.find((t) => t.value === topic);
  const topicLabel = selectedTopicObj
    ? selectedTopicObj.goalLabel && selectedTopicObj.value !== "not-sure"
      ? `${selectedTopicObj.label} (${selectedTopicObj.goalLabel})`
      : selectedTopicObj.label
    : "";
  const availableCategories =
    p.categories && p.categories.length > 0
      ? p.categories
      : Array.from(
          new Map(
            p.topics
              .filter((t) => t.goal && t.goal !== "not-sure")
              .map((t) => [t.goal!, { value: t.goal!, label: t.goalLabel ?? t.goal! }]),
          ).values(),
        );
  const filteredTopics = category && category !== "not-sure"
    ? p.topics.filter((t) => t.goal === category)
    : [];
  const activeCategoryLabel = availableCategories.find((c) => c.value === category)?.label;
  const tax = Math.round(p.price * p.taxRate * 100) / 100;
  const total = p.price + tax;
  const agreementText = fillAgreement(p.agreement.body, {
    clientName: contact.name,
    clientEmail: contact.email,
    clientPhone: contact.phone || "no phone given",
    rcicName: chosen?.name ?? "",
    rcicNumber: chosen?.rcicNumber ?? "",
    companyName: p.business.companyName,
    address: p.business.address,
    phone: p.business.phone,
    email: p.business.email,
    length: String(p.length),
    topic: topicLabel,
    fee: money(p.price),
    creditDays: String(p.creditDays),
  });

  const go = (n: number) => {
    setError(null);
    setI(n);
  };

  const next = () => {
    if (i === 0) {
      if (!category) return setError("Choose a category first.");
      track("booking_started");
      return go(category === "not-sure" ? 2 : 1);
    }
    if (i === 1 && !topic) return setError("Choose a topic.");
    if (i === 2 && !consultant) return setError("Choose a consultant, or first available.");
    if (i === 3 && !slot) return setError("Pick a time.");
    if (i === 4) {
      if (!contact.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
        return setError("Enter your name and a valid email address.");
      }
      if (!accepted) return setError("Please read and accept the consultation agreement.");
      if (!privacy) return setError("Please agree to how we'll use your details.");
    }
    if (i === 3) track("booking_slot_selected");
    go(i + 1);
  };

  const back = () => {
    if (i === 2 && category === "not-sure") return go(0);
    go(i - 1);
  };

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await createBooking({
        topic: topic!,
        consultantSlug: slot!.consultantSlug,
        slot: slot!.startsAt,
        contact,
        consent: { privacy },
        agreementVersion: p.agreement.version,
        agreementAccepted: accepted,
        resultId: p.initial.resultId,
        caseSummary,
      });
      track("booking_paid");
      if (res.checkoutUrl) window.location.assign(res.checkoutUrl);
      else setBookingId(res.bookingId);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (bookingId) {
    return (
      <section
        aria-labelledby="done"
        aria-live="polite"
        className="rounded-[24px] border border-line bg-bg p-7 shadow-[var(--shadow-card)] sm:p-10"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-success text-white">
            <Check size={20} strokeWidth={2.5} aria-hidden />
          </span>
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-success">
            Reference {bookingId}
          </p>
        </div>
        <h2 id="done" className="mt-4 text-3xl font-medium tracking-[-0.02em] text-ink">
          You&apos;re booked
        </h2>
        <p className="mt-3 text-[16px] text-ink-muted">
          {fmt(slot!.startsAt, tz)} with <strong className="text-ink">{chosen?.name}</strong> (CICC #{chosen?.rcicNumber}).
          Booking reference <span className="font-mono text-ink">{bookingId}</span>.
        </p>
        <p className="mt-3 inline-block rounded-full bg-muted px-3.5 py-1.5 text-[13px] text-ink-muted">
          Demo mode: no payment was taken and no email was sent.
        </p>

        <h3 className="mt-8 text-xl font-medium text-ink">Prepare for your call</h3>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { n: "01", text: "Watch for your confirmation email with the video link." },
            {
              n: "02",
              text: "Have your refusal letters, test results or past applications nearby to refer to. Please don't send documents through this website; your consultant will tell you how to share them securely.",
            },
            { n: "03", text: "Write down your questions. You'll get a written summary after the call." },
          ].map((item) => (
            <li key={item.n} className="rounded-[18px] bg-muted p-5">
              <p className="font-mono text-[11px] font-semibold text-accent">{item.n}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const byDay = (slots ?? []).reduce<Record<string, Slot[]>>(
    (acc, s) => ((acc[dayKey(s.startsAt)] ??= []).push(s), acc),
    {},
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Main Booking Stepper Card */}
      <div className="rounded-[24px] border border-line bg-bg p-6 shadow-[var(--shadow-card)] sm:p-10 lg:col-span-8">
        <ProgressBar step={i + 1} total={STEPS.length} label={STEPS[i]} />
        {p.initial.resultId && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-muted px-3.5 py-1.5 text-[13px] text-ink-muted">
            <Check size={14} strokeWidth={2.5} aria-hidden className="text-success" />
            <span>Your eligibility result is attached, so your consultant will see it before the call.</span>
          </p>
        )}

        {i === 0 && (
          <QuizStep
            key="t"
            title="What would you like to talk about?"
            hint="Pick a category first so we only show the topics relevant to you."
            error={error}
          >
            <div role="radiogroup" aria-label="Topic category" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {availableCategories.map((cat) => {
                const count = p.topics.filter((t) => t.goal === cat.value).length;
                const selected = category === cat.value;
                return (
                  <label
                    key={cat.value}
                    className={`group flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-[16px] border p-4 transition-colors ${
                      selected
                        ? "border-accent bg-accent/5"
                        : "border-line bg-bg hover:border-ink/40"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[15px] font-semibold ${
                          selected ? "text-accent" : "text-ink"
                        }`}
                      >
                        {cat.label}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-ink-muted">
                        {count} {count === 1 ? "topic" : "topics"}
                      </span>
                    </span>
                    <input
                      type="radio"
                      name="topic-category"
                      value={cat.value}
                      aria-label={cat.label}
                      checked={selected}
                      onChange={() => {
                        setCategory(cat.value);
                        if (selectedTopicObj?.goal !== cat.value) {
                          setTopic(undefined);
                        }
                        setError(null);
                      }}
                      className="h-4.5 w-4.5 shrink-0 accent-[var(--accent)]"
                    />
                  </label>
                );
              })}

              <label
                className={`group flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-[16px] border p-4 transition-colors ${
                  category === "not-sure"
                    ? "border-accent bg-accent/5"
                    : "border-line bg-bg hover:border-ink/40"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[15px] font-semibold ${
                      category === "not-sure" ? "text-accent" : "text-ink"
                    }`}
                  >
                    I&apos;m not sure yet
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] text-ink-muted">
                    General guidance
                  </span>
                </span>
                <input
                  type="radio"
                  name="topic-category"
                  value="not-sure"
                  aria-label="I'm not sure yet"
                  checked={category === "not-sure"}
                  onChange={() => {
                    setCategory("not-sure");
                    setTopic("not-sure");
                    setError(null);
                  }}
                  className="h-4.5 w-4.5 shrink-0 accent-[var(--accent)]"
                />
              </label>
            </div>

            {category === "not-sure" && (
              <div className="rounded-[16px] border border-line bg-muted/60 p-4 text-[14px] leading-relaxed text-ink-muted">
                No problem. Your consultant will help identify the most suitable pathways during your call. Click{" "}
                <strong className="font-semibold text-ink">Continue</strong> to pick a consultant.
              </div>
            )}
          </QuizStep>
        )}

        {i === 1 && category && category !== "not-sure" && (
          <QuizStep
            key={`topic-${category}`}
            title={`${activeCategoryLabel ?? "Consultation"} topics`}
            hint="Select the specific topic you'd like to discuss. Use Back to pick a different category."
            error={error}
          >
            <Choice
              name="topic"
              label={`Select a ${activeCategoryLabel ?? "consultation"} topic`}
              value={topic}
              options={filteredTopics}
              onChange={(v) => {
                setTopic(v);
                setError(null);
              }}
            />
          </QuizStep>
        )}

        {i === 2 && (
          <QuizStep
            key="c"
            title="Choose a consultant"
            hint="Only licensed Regulated Canadian Immigration Consultants (RCICs) take consultations."
            error={error}
          >
            <div role="radiogroup" aria-label="Consultant" className="space-y-3.5">
              <label className="group flex min-h-16 cursor-pointer items-center justify-between gap-4 rounded-[18px] border border-line bg-bg p-5 transition-colors hover:border-ink/40 has-[:checked]:border-accent has-[:checked]:bg-accent/5">
                <span className="flex min-w-0 flex-1 items-center gap-4">
                  <span
                    aria-hidden
                    className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[13px] font-semibold text-ink"
                  >
                    ANY
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold text-ink group-has-[:checked]:text-accent">
                      First available
                    </span>
                    <span className="mt-0.5 block text-[13px] text-ink-muted">
                      Shows the earliest opening across all licensed RCICs
                    </span>
                  </span>
                </span>
                <input
                  type="radio"
                  name="consultant"
                  value={ANY}
                  aria-label="First available"
                  checked={consultant === ANY}
                  onChange={() => {
                    setConsultant(ANY);
                    setSlot(null);
                    setSlots(null);
                    setError(null);
                  }}
                  className="h-5 w-5 shrink-0 accent-[var(--accent)]"
                />
              </label>

              {p.consultants.map((c) => (
                <label
                  key={c.slug}
                  className="group flex min-h-16 cursor-pointer items-center justify-between gap-4 rounded-[18px] border border-line bg-bg p-5 transition-colors hover:border-ink/40 has-[:checked]:border-accent has-[:checked]:bg-accent/5"
                >
                  <span className="flex min-w-0 flex-1 items-center gap-4">
                    <span
                      aria-hidden
                      className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-dark text-[16px] font-semibold text-white"
                    >
                      {initials(c.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[16px] font-semibold text-ink">{c.name}</span>
                        <span className="rounded-full border border-accent bg-bg px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent">
                          RCIC #{c.rcicNumber}
                        </span>
                      </span>
                      <span className="mt-1 block text-[13px] text-ink-muted">
                        {c.title} · Speaks {c.languages.join(", ")}
                      </span>
                      <a
                        href={IRCC.ciccRegister}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:underline"
                      >
                        <span>Verify on CICC public register</span>
                        <ArrowUpRight />
                      </a>
                    </span>
                  </span>
                  <input
                    type="radio"
                    name="consultant"
                    value={c.slug}
                    aria-label={`${c.name}, CICC #${c.rcicNumber}`}
                    checked={consultant === c.slug}
                    onChange={() => {
                      setConsultant(c.slug);
                      setSlot(null);
                      setSlots(null);
                      setError(null);
                    }}
                    className="h-5 w-5 shrink-0 accent-[var(--accent)]"
                  />
                </label>
              ))}
            </div>

            <p className="rounded-[14px] bg-muted p-4 text-[13px] leading-relaxed text-ink-muted">
              Case management staff assist with documents after you retain us, and do not provide immigration advice or
              take paid consultations.
            </p>
          </QuizStep>
        )}

        {i === 3 && (
          <QuizStep
            key="s"
            title="Pick a time"
            hint={`Times are shown in your time zone (${tz}) and in Toronto time.`}
            error={error}
          >
            {!slots ? (
              <p role="status" className="rounded-[14px] bg-muted p-5 text-[15px] text-ink-muted">
                Loading times…
              </p>
            ) : slots.length === 0 ? (
              <p className="rounded-[14px] bg-muted p-5 text-[15px] text-ink-muted">
                No times in the next week. Please try another consultant.
              </p>
            ) : (
              Object.entries(byDay).map(([day, list]) => (
                <fieldset key={day} className="space-y-2.5">
                  <legend className="text-[14px] font-semibold text-ink">{day}</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {list.map((s) => (
                      <label
                        key={s.startsAt + s.consultantSlug}
                        className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-line bg-bg px-4 py-3 transition-colors hover:border-ink/40 has-[:checked]:border-accent has-[:checked]:bg-accent/5"
                      >
                        <span className="min-w-0">
                          <span className="block text-[14px] font-semibold text-ink">{fmt(s.startsAt, tz)}</span>
                          <span className="mt-0.5 block font-mono text-[11px] text-ink-muted">
                            Toronto: {fmt(s.startsAt, "America/Toronto")}
                            {consultant === ANY && ` · ${p.consultants.find((c) => c.slug === s.consultantSlug)?.name}`}
                          </span>
                        </span>
                        <input
                          type="radio"
                          name="slot"
                          className="h-5 w-5 shrink-0 accent-[var(--accent)]"
                          checked={slot === s}
                          onChange={() => {
                            setSlot(s);
                            setError(null);
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))
            )}
          </QuizStep>
        )}

        {i === 4 && (
          <QuizStep key="d" title="Your details and the agreement">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="b-name"
                label="Name"
                autoComplete="name"
                required
                value={contact.name}
                onChange={(e) => setContact({ ...contact, name: e.target.value })}
              />
              <Field
                id="b-email"
                type="email"
                label="Email"
                autoComplete="email"
                required
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
              />
              <div className="sm:col-span-2">
                <Field
                  id="b-phone"
                  type="tel"
                  label="Phone or WhatsApp (optional)"
                  autoComplete="tel"
                  value={contact.phone}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="b-summary" className="text-[14px] font-medium text-ink">
                Briefly, what would you like help with? (optional)
              </label>
              <p id="b-summary-hint" className="mt-0.5 text-[13px] text-ink-muted">
                Text only. Please don&apos;t include passport or ID numbers.
              </p>
              <textarea
                id="b-summary"
                aria-describedby="b-summary-hint"
                rows={4}
                maxLength={2000}
                value={caseSummary}
                onChange={(e) => setCaseSummary(e.target.value)}
                className="mt-1.5 block w-full rounded-[12px] border border-line bg-bg px-4 py-3 text-[15px] text-ink focus:border-accent"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 id="agreement-title" className="text-[18px] font-medium text-ink">
                  Consultation agreement
                </h3>
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
                  version {p.agreement.version}
                </span>
              </div>
              <div
                role="region"
                aria-labelledby="agreement-title"
                tabIndex={0}
                data-testid="agreement"
                className="mt-2.5 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-[14px] border border-line bg-muted p-4 text-[14px] leading-relaxed text-ink"
              >
                {agreementText}
              </div>
            </div>

            <div className="space-y-3 rounded-[16px] bg-muted p-4 sm:p-5">
              <ConsentCheckbox
                id="b-agree"
                checked={accepted}
                onChange={(v) => {
                  setAccepted(v);
                  setError(null);
                }}
              >
                I have read and accept the consultation agreement.
              </ConsentCheckbox>
              <ConsentCheckbox
                id="b-privacy"
                checked={privacy}
                onChange={(v) => {
                  setPrivacy(v);
                  setError(null);
                }}
              >
                I agree that CanMerge may store my details in Canada to arrange and follow up on this consultation.
              </ConsentCheckbox>
            </div>
            <FormStatus error={error} />
          </QuizStep>
        )}

        {i === 5 && (
          <QuizStep key="p" title="Review and pay">
            <dl
              data-testid="pay-summary"
              className="divide-y divide-line rounded-[18px] border border-line bg-bg"
            >
              {[
                ["Consultation", `${p.length} minutes on ${topicLabel}`],
                ["With", `${chosen?.name}, CICC #${chosen?.rcicNumber}`],
                ["When", fmt(slot!.startsAt, tz)],
                ["Price", money(p.price)],
                [`${p.taxLabel} (${Math.round(p.taxRate * 100)}%)`, money(tax)],
                ["Total", money(total)],
              ].map(([k, v], idx) => (
                <div
                  key={k}
                  className={`flex justify-between gap-4 px-5 py-4 ${idx === 5 ? "bg-muted/70" : ""}`}
                >
                  <dt className="text-[14px] text-ink-muted">{k}</dt>
                  <dd className={`text-right font-semibold text-ink ${idx >= 3 ? "font-mono tabular-nums" : ""}`}>
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="rounded-[14px] bg-muted p-4 text-[14px] leading-relaxed text-ink">
              If you sign a service agreement within {p.creditDays} days, the <strong>{money(p.price)}</strong> fee is
              credited toward it.
            </p>
            <p className="text-[13px] text-ink-muted">Tax shown is an estimate and may change with where you live.</p>
            <FormStatus error={error} />
            <button type="button" onClick={pay} disabled={busy} className="btn btn-primary w-full sm:w-auto">
              {busy ? "Processing…" : `Pay ${money(total)}`}
            </button>
          </QuizStep>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <div>
            {i > 0 && (
              <button type="button" onClick={back} className="btn btn-secondary">
                Back
              </button>
            )}
          </div>
          {i < 5 && (
            <button type="button" onClick={next} className="btn btn-primary">
              Continue
            </button>
          )}
        </div>
      </div>

      {/* Live Session Summary & Booking Steps Sidebar */}
      <aside aria-label="Session summary and booking steps" className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
        <div className="rounded-[24px] bg-dark p-6 text-white sm:p-7">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
            Session summary
          </p>
          <dl className="mt-4 space-y-3 text-[13px]">
            <div className="flex justify-between gap-3">
              <dt className="text-white/70">Topic</dt>
              <dd className="text-right font-medium text-white">{topicLabel || "Not selected"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/70">Consultant</dt>
              <dd className="text-right font-medium text-white">
                {chosen ? chosen.name : consultant === ANY ? "First available" : "Not selected"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/70">Duration</dt>
              <dd className="text-right font-medium text-white">{p.length} minutes</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/70">Format</dt>
              <dd className="text-right font-medium text-white">Video or Brampton office</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/70">Price</dt>
              <dd className="text-right font-mono font-medium tabular-nums text-white">{money(p.price)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/70">
                {p.taxLabel} ({Math.round(p.taxRate * 100)}% est.)
              </dt>
              <dd className="text-right font-mono font-medium tabular-nums text-white">{money(tax)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-white/15 pt-4">
            <span className="text-[14px] font-medium text-white/80">Estimated total</span>
            <span className="font-mono text-[24px] font-semibold tabular-nums text-white">{money(total)}</span>
          </div>

          <p className="mt-4 rounded-[12px] border border-white/15 bg-white/[0.08] p-3.5 text-[12px] leading-relaxed text-rose-soft">
            Retain us within {p.creditDays} days and the full {money(p.price)} fee is credited toward your package.
          </p>
        </div>

        <div className="rounded-[24px] border border-line bg-bg p-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted">
            Booking steps
          </p>
          <ol className="mt-4 space-y-2.5">
            {STEPS.map((label, idx) => {
              const isCurrent = idx === i;
              const isDone = idx < i;
              return (
                <li key={label} className="flex items-center gap-3">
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
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>
    </div>
  );
}
