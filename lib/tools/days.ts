// Day arithmetic on ISO dates (YYYY-MM-DD), in whole UTC days. Ranges are inclusive [from, to].
export type Range = { from: string; to: string };

export const dayNum = (iso: string) => {
  const n = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(n)) throw new RangeError(`Invalid date: ${iso}`);
  return Math.round(n / 86_400_000);
};
export const isoOf = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);

/** Same calendar day `years` earlier (Feb 29 → Mar 1). */
export const yearsBefore = (iso: string, years: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString().slice(0, 10);
};

type N = [number, number];
/** Merge overlapping or touching inclusive ranges. */
export function merge(ranges: N[]): N[] {
  const out: N[] = [];
  for (const [a, b] of [...ranges].filter(([a, b]) => a <= b).sort((x, y) => x[0] - y[0])) {
    const last = out.at(-1);
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}
const len = ([a, b]: N) => b - a + 1;
const clip = ([a, b]: N, [lo, hi]: N): N => [Math.max(a, lo), Math.min(b, hi)];

/** Days absent per trip: strictly between departure and return when travel days count as in Canada. */
export function absences(trips: { out: string; back: string }[], travelDaysInCanada: boolean): N[] {
  return merge(trips.map((t) => {
    const [o, b] = [dayNum(t.out), dayNum(t.back)];
    if (b < o) throw new RangeError(`Return date ${t.back} is before departure ${t.out}`);
    return travelDaysInCanada ? [o + 1, b - 1] : [o, b];
  }));
}

/** Days inside `span` that are not in any of `away`. */
export function daysPresent(span: N, away: N[]): number {
  if (span[0] > span[1]) return 0;
  const missing = away.map((r) => clip(r, span)).filter(([a, b]) => a <= b).reduce((s, r) => s + len(r), 0);
  return len(span) - missing;
}
