import { IRCC } from "@/lib/data";
import type { Dictionary } from "@/lib/i18n";

export function LicenceStrip({ t, rcic }: { t: Dictionary; rcic: string | null }) {
  return (
    <div className="bg-dark text-[13px] text-white/90">
      <p className="container-page flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 py-2 text-center">
        <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-brand" />
        <span>{t.licence.text}</span>
        {rcic && <span aria-hidden className="text-white/40">·</span>}
        {rcic && <span className="font-medium text-white">{t.licence.rcic}{rcic}</span>}
        <span aria-hidden className="text-white/40">·</span>
        <a href={IRCC.ciccRegister} target="_blank" rel="noopener noreferrer" className="font-medium text-rose-soft underline hover:text-white">
          {t.licence.verify}
        </a>
      </p>
    </div>
  );
}
