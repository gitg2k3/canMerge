// Locales: `en` now; `pa`, `hi`, `gu` arrive in Phase 7 (spec §2). Add the JSON file and the entry below.
export const locales = ["en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l);

const dictionaries = {
  en: () => import("@/content/messages/en.json").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
export type Dictionary = Awaited<ReturnType<typeof getDictionary>>;

/** Default locale is served without a prefix (`/pricing`), others with one (`/pa/pricing`). */
export const localePath = (locale: Locale, path: string) =>
  locale === defaultLocale ? path : `/${locale}${path === "/" ? "" : path}`;
