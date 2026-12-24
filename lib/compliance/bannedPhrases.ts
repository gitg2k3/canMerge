// C1/§13.2: phrases that breach the CICC Code or the Competition Act. Checked in CI by scripts/check-banned-phrases.ts.
export const bannedPhrases: RegExp[] = [
  /\bguarantee(s|d)?\b/i,
  /\b100\s?%/,
  /\bapproval in\b/i,
  /\bassured visa\b/i,
  /\bgovernment[- ]approved\b/i,
  /\bofficial IRCC partner\b/i,
  /\byou qualify\b/i,
  /\blowest price\b/i,
  /\bbest in Canada\b/i,
  /\bsuccess rate\b/i,
];

// Negated uses are the honest wording we want ("not ... a guarantee", "don't guarantee").
const negatedGuarantee = /\b(not|no|don't|do not|cannot|can't|doesn't|does not)\b[^.]{0,30}?\bguarantee(s|d)?\b/gi;

/** Returns the banned phrases found in `text`, ignoring negated "guarantee". */
export function findBannedPhrases(text: string): string[] {
  const cleaned = text.replace(negatedGuarantee, "");
  return bannedPhrases.flatMap((re) => {
    const m = cleaned.match(re);
    return m ? [m[0]] : [];
  });
}
