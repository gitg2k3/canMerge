import type { Metadata, Viewport } from "next";
import { Work_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { ConsentBanner } from "@/components/marketing/ConsentBanner";
import { Footer } from "@/components/marketing/Footer";
import { Header } from "@/components/marketing/Header";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import { StickyMobileBar } from "@/components/marketing/StickyMobileBar";
import { JsonLd } from "@/components/marketing/sections";
import { getGoals, getPrograms, getSettings } from "@/lib/data";
import { getDictionary, hasLocale, localePath, locales } from "@/lib/i18n";
import "../globals.css";

const brandFont = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-brand",
});

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

// No maximum-scale / user-scalable: zoom must never be disabled (§14).
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getDictionary(locale);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://canmerge.net"),
    title: { default: t.meta.title, template: "%s · CanMerge Immigration" },
    description: t.meta.description,
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const [t, settings, goals, programs] = await Promise.all([getDictionary(locale), getSettings(), getGoals(), getPrograms()]);

  return (
    <html lang={locale} data-scroll-behavior="smooth" className={brandFont.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="sr-only z-50 rounded-[var(--radius-sm)] bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          {t.nav.skip}
        </a>
        <Header locale={locale} t={t} goals={goals} programs={programs} />
        <main id="main" className="flex-1">{children}</main>
        <Footer locale={locale} t={t} goals={goals} settings={settings} />
        <StickyMobileBar
          checkHref={localePath(locale, "/check")}
          checkLabel={t.cta.check}
          whatsapp={settings.whatsapp}
          whatsappLabel={t.cta.whatsapp}
        />
        <ScrollReveal />
        <ConsentBanner t={t.consent} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "LegalService", // a LocalBusiness subtype
            name: settings.companyName,
            url: "https://canmerge.net",
            telephone: settings.phone,
            email: settings.email,
            foundingDate: String(settings.foundedYear),
            openingHours: settings.openingHours,
            address: { "@type": "PostalAddress", streetAddress: "96 Kennedy Rd S", postalCode: "L6W 3E7", addressLocality: "Brampton", addressRegion: "ON", addressCountry: "CA" },
          }}
        />
      </body>
    </html>
  );
}
