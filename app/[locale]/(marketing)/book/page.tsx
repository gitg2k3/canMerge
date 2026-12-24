import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { BookingFlow } from "@/components/tools/BookingFlow";
import { cad } from "@/components/marketing/sections";
import { getAgreement, getBookableConsultants, getGoals, getPrograms, getSettings } from "@/lib/data";
import { hasLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Book a consultation",
  description: "Book a paid consultation with a licensed Regulated Canadian Immigration Consultant.",
  alternates: { canonical: "/book" },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const afterSteps = [
  {
    n: "01 · Confirmation & link",
    title: "Instant confirmation email",
    body: "Receive your booking reference, calendar invite, and video link (or Brampton office directions).",
  },
  {
    n: "02 · Prepare your notes",
    title: "Bring questions & past letters",
    body: "Keep refusal letters or test scores nearby to refer to — never upload sensitive IDs through the website.",
  },
  {
    n: "03 · Written summary",
    title: "Pathway plan & fixed quote",
    body: "After the call you receive a written summary of options and one fixed professional fee quote.",
  },
];

export default async function BookPage({ params, searchParams }: PageProps<"/[locale]/book">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const sp = await searchParams;
  const [settings, consultants, agreement, goals, programs] = await Promise.all([
    getSettings(),
    getBookableConsultants(),
    getAgreement("consultation"),
    getGoals(),
    getPrograms(),
  ]);
  if (!agreement) throw new Error("Consultation agreement missing (C5)");
  const goalTitle = Object.fromEntries(goals.map((g) => [g.slug, g.title]));
  const topics = [
    ...programs.map((p) => ({
      value: p.slug,
      label: p.title,
      goal: p.goal,
      goalLabel: goalTitle[p.goal] ?? p.goal,
    })),
    { value: "not-sure", label: "I'm not sure yet", goal: "not-sure", goalLabel: "Not sure yet" },
  ];

  return (
    <>
      <section aria-labelledby="book-hero-title" className="container-inset panel mt-3 py-10 sm:mt-4 sm:py-14">
        <div className="container-page space-y-9">
          <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow bg-bg">Book a consultation</p>
              <h1 id="book-hero-title" className="mt-4 max-w-3xl font-normal tracking-[-0.03em]">
                Speak with a licensed RCIC —{" "}
                <span className="font-medium text-accent">{settings.consultLength} minutes</span>
              </h1>
            </div>
            <div className="space-y-3.5 lg:col-span-5 lg:pb-1">
              <p className="text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">
                {cad(settings.consultPrice)} CAD + {settings.taxLabel}, by video or in our Brampton office. Leave with a
                written summary and one fixed quote, credited within {settings.feeCreditDays} days.
              </p>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                <Check size={13} strokeWidth={2.5} aria-hidden className="shrink-0 text-success" />
                <span>
                  CICC-licensed only
                  {settings.primaryRcicNumber ? ` · RCIC #${settings.primaryRcicNumber}` : ""}
                </span>
              </p>
            </div>
          </header>

          <BookingFlow
            topics={topics}
            categories={goals.map((g) => ({ value: g.slug, label: g.title }))}
            // C6: only licensed RCICs with a CICC number can be booked.
            consultants={consultants
              .filter((c) => c.rcicNumber)
              .map((c) => ({
                slug: c.slug,
                name: c.name,
                rcicNumber: c.rcicNumber!,
                title: c.title,
                languages: c.languages,
              }))}
            agreement={{ version: agreement.version, body: agreement.body }}
            business={{
              companyName: settings.companyName,
              address: settings.address.join(", "),
              phone: settings.phone,
              email: settings.email,
            }}
            price={settings.consultPrice}
            length={settings.consultLength}
            creditDays={settings.feeCreditDays}
            taxRate={settings.taxRate}
            taxLabel={settings.taxLabel}
            initial={{ topic: one(sp.topic), consultant: one(sp.consultant), resultId: one(sp.result) }}
          />
        </div>
      </section>

      <section aria-labelledby="after-booking-title" className="container-page mt-14 sm:mt-16">
        <h2 id="after-booking-title" className="font-mono text-[12px] font-medium uppercase tracking-[0.07em] text-ink-muted">
          What happens after you book
        </h2>
        <ol className="mt-5 grid gap-5 md:grid-cols-3">
          {afterSteps.map((item) => (
            <li key={item.n} className="rounded-[20px] border border-line/60 bg-muted p-6">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">{item.n}</p>
              <h3 className="mt-2 text-[19px] font-medium tracking-[-0.015em] text-ink">{item.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
