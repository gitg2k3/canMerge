import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/marketing/ContactForm";
import { WhatsAppButton } from "@/components/marketing/WhatsAppButton";
import { getGoals, getSettings } from "@/lib/data";
import { hasLocale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Contact us", alternates: { canonical: "/contact" } };

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const [settings, goals] = await Promise.all([getSettings(), getGoals()]);

  return (
    <>
      <section aria-labelledby="contact-hero-title" className="container-inset panel mt-3 py-12 sm:mt-4 sm:py-16">
        <div className="container-page">
          <p className="eyebrow bg-bg">Get in touch</p>
          <h1 id="contact-hero-title" className="mt-5 font-normal tracking-[-0.03em]">
            Contact <span className="font-medium text-accent">us</span>
          </h1>
          <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted sm:text-[18px]">
            Call, WhatsApp, or email our Brampton office. We typically reply within one business day.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="btn btn-secondary">
              {settings.phone}
            </a>
            <WhatsAppButton number={settings.whatsapp} className="btn btn-secondary">
              WhatsApp
            </WhatsAppButton>
            <a href={`mailto:${settings.email}`} className="btn btn-secondary">
              {settings.email}
            </a>
          </div>
        </div>
      </section>

      <div className="container-page mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        <section
          aria-labelledby="form-title"
          className="rounded-[28px] border border-line/60 bg-muted p-6 sm:p-10 lg:col-span-8"
        >
          <h2 id="form-title" className="text-[28px] font-medium tracking-[-0.02em] sm:text-[32px]">
            Send a message
          </h2>
          <p className="measure mt-3 mb-7 rounded-[14px] border border-line bg-bg p-4 text-[14px] leading-relaxed text-ink-muted">
            Sending a message doesn&apos;t create a client relationship. Please don&apos;t send documents through this
            website. Your consultant will tell you how to share them securely.
          </p>
          <ContactForm goals={goals.map((g) => ({ slug: g.slug, title: g.title }))} />
        </section>

        <aside
          aria-labelledby="office-title"
          className="rounded-[28px] bg-dark p-7 text-white sm:p-9 lg:col-span-4"
        >
          <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-rose-soft">
            Brampton office
          </span>
          <h2 id="office-title" className="mt-4 text-[28px] font-normal text-white">
            Visit or call us
          </h2>
          <address className="mt-4 space-y-1 not-italic text-[15px] text-white/85">
            {settings.address.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </address>
          <div className="mt-5 space-y-1 border-t border-white/15 pt-5 text-[14px] text-white/80">
            <p className="mb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-rose-soft">
              Hours (ET)
            </p>
            {settings.hoursEt.map((h) => (
              <p key={h}>{h}</p>
            ))}
          </div>
          <div className="mt-6 flex min-h-[132px] flex-col items-center justify-center rounded-[16px] border border-white/15 bg-white/[0.06] p-4 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.07em] text-white/60">
              Map · transit · parking
            </p>
            <p className="mt-1 text-[12px] text-white/55">Pending verified office map</p>
          </div>
        </aside>
      </div>
    </>
  );
}
