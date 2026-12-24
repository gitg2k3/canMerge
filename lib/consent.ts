// First-party consent cookie (spec §5.4, C12). Client-only helpers.
export interface Consent {
  analytics: boolean;
  marketing: boolean;
}

export const CONSENT_COOKIE = "cm_consent";
export const CONSENT_EVENT = "cm-consent-change";

export function readConsent(): Consent | null {
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw.slice(CONSENT_COOKIE.length + 1)));
  } catch {
    return null;
  }
}

export function writeConsent(c: Consent) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(c))}; Path=/; Max-Age=${60 * 60 * 24 * 180}; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
}
