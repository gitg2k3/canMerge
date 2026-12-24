import { absences, dayNum, daysPresent, isoOf, yearsBefore } from "./days";
import { toolRules } from "./rules.config";

/** PR residency obligation: days in Canada in the last 5 years (or since landing, if sooner) vs 730. */
export function residencyCheck(input: { landingDate: string; asOf: string; trips: { out: string; back: string }[] }, r = toolRules.residency) {
  const end = dayNum(input.asOf);
  const landing = dayNum(input.landingDate);
  if (landing > end) throw new RangeError("Landing date is after the date you're checking.");
  const start = Math.max(landing, dayNum(yearsBefore(input.asOf, r.windowYears)));
  const days = daysPresent([start, end], absences(input.trips, r.travelDaysCountInCanada));
  // PR for under 5 years: the 730 days can still be reached before the 5th anniversary of landing.
  const daysLeft = Math.max(0, dayNum(yearsBefore(input.landingDate, -r.windowYears)) - end);
  return {
    windowStart: isoOf(start),
    windowEnd: input.asOf,
    daysInCanada: days,
    required: r.requiredDays,
    met: days >= r.requiredDays,
    shortBy: Math.max(0, r.requiredDays - days),
    daysLeft,
    stillPossible: days + daysLeft >= r.requiredDays,
  };
}
