import { absences, dayNum, daysPresent, merge, yearsBefore, type Range } from "./days";
import { toolRules } from "./rules.config";

/**
 * Citizenship physical presence: in the 5 years before applying, PR days count 1:1 and days as a
 * temporary resident or protected person before PR count 0.5 each, up to 365. Needs 1,095.
 * Not modelled (shown as a note): time in prison, on parole or probation, refugee-claim waiting time, Crown service abroad.
 */
export function citizenshipCheck(
  input: { prDate: string; applicationDate: string; temporaryPeriods: Range[]; trips: { out: string; back: string }[] },
  r = toolRules.citizenship,
) {
  const end = dayNum(input.applicationDate);
  const pr = dayNum(input.prDate);
  if (pr > end) throw new RangeError("PR date is after the application date.");
  const start = dayNum(yearsBefore(input.applicationDate, r.windowYears));
  const away = absences(input.trips, r.travelDaysCountInCanada);

  const prDays = daysPresent([Math.max(start, pr), end], away);
  // Temporary status only counts before PR and inside the window.
  const temp = merge(input.temporaryPeriods.map((p) => [Math.max(dayNum(p.from), start), Math.min(dayNum(p.to), pr - 1)]));
  const tempDays = temp.reduce((s, span) => s + daysPresent(span, away), 0);
  const credit = Math.min(r.preprCap, Math.floor(tempDays * r.preprRate));
  const total = prDays + credit;
  return { prDays, tempDays, credit, total, required: r.requiredDays, met: total >= r.requiredDays, shortBy: Math.max(0, r.requiredDays - total) };
}
