"use client";
import { usePathname, useRouter } from "next/navigation";
import { track } from "@/lib/analytics";
import { defaultLocale, localePath, locales, type Locale } from "@/lib/i18n";

// Native names, so each reader finds their own language.
const names: Record<string, string> = { en: "English", pa: "ਪੰਜਾਬੀ", hi: "हिन्दी", gu: "ગુજરાતી" };

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="flex items-center gap-2 text-[15px]">
      <span className="sr-only">{label}</span>
      <select
        value={locale}
        disabled={locales.length < 2}
        onChange={(e) => {
          const next = e.target.value as Locale;
          const bare = locale === defaultLocale ? pathname : pathname.replace(`/${locale}`, "") || "/";
          track("language_switched", { locale: next });
          router.push(localePath(next, bare));
        }}
        className="h-10 rounded-full border border-line bg-bg px-3.5 text-[14px] font-medium text-ink disabled:opacity-100"
      >
        {locales.map((l) => <option key={l} value={l}>{names[l]}</option>)}
      </select>
    </label>
  );
}
