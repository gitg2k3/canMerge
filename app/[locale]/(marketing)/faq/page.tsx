import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqSearch } from "@/components/marketing/FaqSearch";
import { ArrowUpRight } from "@/components/marketing/icons";
import { JsonLd } from "@/components/marketing/sections";
import { getFaqs, getGoals, getPrograms } from "@/lib/data";
import { hasLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = { title: "Frequently asked questions", alternates: { canonical: "/faq" } };

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const [all, goals, programs] = await Promise.all([getFaqs(), getGoals(), getPrograms()]);
  const tagged = (...tags: string[]) => all.filter((f) => f.tags.some((t) => tags.includes(t)));
  const perGoal = goals.flatMap((g) => {
    const featured = programs.find((x) => x.goal === g.slug && x.featured);
    return featured ? [{ title: g.title, faqs: featured.faqs.slice(0, 2) }] : [];
  });
  const groups = [
    { title: "Fees and payment", faqs: tagged("fees") },
    { title: "Working with us", faqs: tagged("working-with-us") },
    ...perGoal,
    { title: "Outcomes and timelines", faqs: tagged("outcomes", "timelines") },
    { title: "Privacy", faqs: tagged("privacy") },
  ].filter((g) => g.faqs.length);
  const everything = groups.flatMap((g) => g.faqs);

  return (
    <>
      <section aria-labelledby="faq-hero-title" className="container-inset panel mt-3 py-12 sm:mt-4 sm:py-16">
        <div className="container-page">
          <p className="eyebrow bg-bg">FAQ</p>
          <h1 id="faq-hero-title" className="mt-5 font-normal tracking-[-0.03em]">
            Frequently asked <span className="font-medium text-accent">questions</span>
          </h1>
          <p className="measure mt-4 text-[17px] leading-relaxed text-ink-muted">
            Clear answers about fees, timelines, working with a licensed RCIC, and how we handle your privacy.
          </p>
        </div>
      </section>

      <div className="container-page mt-10">
        <FaqSearch groups={groups} />

        <section
          id="contact"
          aria-labelledby="faq-contact-title"
          className="mt-12 flex flex-col gap-6 rounded-[24px] bg-muted p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9"
        >
          <div>
            <h2 id="faq-contact-title" className="text-[24px] font-medium text-ink">
              Can&apos;t find your answer?
            </h2>
            <p className="mt-1.5 text-[15px] text-ink-muted">
              Ask our Brampton office or book a 45-minute RCIC strategy session.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={localePath(locale, "/contact")} className="btn btn-primary">
              <span>Contact us</span>
              <ArrowUpRight />
            </Link>
            <Link href={localePath(locale, "/book")} className="btn btn-secondary">
              Book consultation
            </Link>
          </div>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: everything.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
    </>
  );
}
