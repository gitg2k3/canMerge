"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CONSENT_COOKIE, CONSENT_EVENT, readConsent, writeConsent, type Consent } from "@/lib/consent";
import type { Dictionary } from "@/lib/i18n";

const OPEN_EVENT = "cm-open-consent";

/** C12: Accept and Reject carry equal weight; nothing non-essential runs until a choice is stored. */
const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
};
const hasChoice = () => document.cookie.includes(`${CONSENT_COOKIE}=`);

export function ConsentBanner({ t }: { t: Dictionary["consent"] }) {
  // Server render: no banner (choice unknown); the client decides from the cookie.
  const show = !useSyncExternalStore(subscribe, hasChoice, () => true);
  const [prefs, setPrefs] = useState<Consent>({ analytics: false, marketing: false });
  const dialog = useRef<HTMLDialogElement>(null);

  const openPrefs = () => {
    setPrefs(readConsent() ?? { analytics: false, marketing: false });
    dialog.current?.showModal();
  };

  useEffect(() => {
    window.addEventListener(OPEN_EVENT, openPrefs);
    return () => window.removeEventListener(OPEN_EVENT, openPrefs);
  }, []);

  const save = (c: Consent) => {
    writeConsent(c);
    dialog.current?.close();
  };

  const btn = "btn btn-secondary min-h-11 px-2 py-2 text-[14px] sm:text-[15px]";
  return (
    <>
      {show && (
        <section
          aria-label={t.title}
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl card p-4 sm:bottom-6 sm:p-5"
        >
          <h2 className="text-base font-semibold sm:text-lg">{t.title}</h2>
          <p className="mt-1 text-[14px] leading-snug text-ink-muted sm:text-[15px]">{t.body}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button type="button" className={btn} onClick={() => save({ analytics: true, marketing: true })}>{t.accept}</button>
            <button type="button" className={btn} onClick={() => save({ analytics: false, marketing: false })}>{t.reject}</button>
            <button type="button" className={btn} onClick={openPrefs}>{t.preferences}</button>
          </div>
        </section>
      )}

      <dialog ref={dialog} aria-labelledby="consent-title" className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-[var(--radius-lg)] p-6 backdrop:bg-black/40">
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault();
            save(prefs);
          }}
        >
          <h2 id="consent-title" className="text-xl font-semibold">{t.preferences}</h2>
          <ul className="mt-4 divide-y divide-line">
            <li className="flex items-center justify-between py-3">
              <span>{t.essential}</span>
              <input type="checkbox" role="switch" checked disabled aria-label={t.essential} className="h-5 w-5 accent-[var(--accent)]" />
            </li>
            {(["analytics", "marketing"] as const).map((k) => (
              <li key={k} className="flex items-center justify-between py-3">
                <label htmlFor={`consent-${k}`}>{t[k]}</label>
                <input
                  id={`consent-${k}`}
                  type="checkbox"
                  role="switch"
                  checked={prefs[k]}
                  onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })}
                  className="h-5 w-5 accent-[var(--accent)]"
                />
              </li>
            ))}
          </ul>
          <button type="submit" className="btn btn-primary mt-4 w-full">{t.save}</button>
        </form>
      </dialog>
    </>
  );
}

export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      {label}
    </button>
  );
}
