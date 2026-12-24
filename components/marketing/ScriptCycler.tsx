import { Noto_Sans_Devanagari, Noto_Sans_Gujarati, Noto_Sans_Gurmukhi } from "next/font/google";

// Script fonts load only where this component renders, and are not preloaded (protects LCP, §4.2).
const pa = Noto_Sans_Gurmukhi({ subsets: ["gurmukhi"], weight: "700", preload: false });
const hi = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: "700", preload: false });
const gu = Noto_Sans_Gujarati({ subsets: ["gujarati"], weight: "700", preload: false });
const fonts = { pa, hi, gu };

/** Cycles "Canada" in Punjabi/Hindi/Gujarati with CSS only; the first word is visible on first paint. */
export function ScriptCycler({ words, className = "text-accent" }: { words: { text: string; lang: "pa" | "hi" | "gu" }[]; className?: string }) {
  return (
    <span className={`script-cycler inline-grid ${className}`} aria-hidden>
      {words.map((w) => (
        <span key={w.lang} lang={w.lang} className={fonts[w.lang].className}>{w.text}</span>
      ))}
    </span>
  );
}
